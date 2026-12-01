export interface PaginationMeta {
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  requestId?: string;
  pagination?: PaginationMeta;
}

export interface ApiError {
  statusCode: number;
  code: string;
  message: string;
  requestId?: string;
  errors?: Record<string, string[]>;
}

export class ApiException extends Error {
  constructor(
    public readonly error: ApiError,
    message?: string
  ) {
    super(message || error.message);
    this.name = 'ApiException';
  }
}

const BACKEND_ORIGIN = (
  process.env.BACKEND_API_ORIGIN ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:5000/api/v1'
).replace(/\/api\/v1\/?$/, '');

const API_BASE_URL =
  typeof window !== 'undefined' ? '/api/v1' : `${BACKEND_ORIGIN}/api/v1`;

const inflightGet = new Map<string, Promise<ApiResponse<unknown>>>();
const swrMemoryCache = new Map<string, { data: ApiResponse<unknown>; fetchedAt: number }>();

export function invalidateApiCache(prefix?: string): void {
  if (!prefix) {
    swrMemoryCache.clear();
    return;
  }
  for (const key of swrMemoryCache.keys()) {
    if (key.startsWith(prefix)) {
      swrMemoryCache.delete(key);
    }
  }
}

export function clearAllClientCaches(): void {
  swrMemoryCache.clear();
  inflightGet.clear();
  if (typeof window !== 'undefined') {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith('nash_swr:')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => sessionStorage.removeItem(k));
    } catch {
      // Ignore storage errors
    }
  }
}

async function handleUnauthorized(): Promise<void> {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('nash_user');
  clearAllClientCaches();
  try {
    await fetch('/api/v1/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-Requested-With': 'NashWeb' },
    });
  } catch {
    // Ignore logout cleanup failure
  }
  const pathname = window.location.pathname;
  if (
    pathname !== '/login' &&
    pathname !== '/register' &&
    pathname !== '/forgot-password' &&
    pathname !== '/reset-password'
  ) {
    window.location.href = `/login?session_expired=true&redirect=${encodeURIComponent(pathname)}`;
  }
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = endpoint.startsWith('http')
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Requested-With': 'NashWeb',
  };

  const response = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  if (!response.ok) {
    let errorData: ApiError;
    try {
      errorData = await response.json();
    } catch {
      errorData = {
        statusCode: response.status,
        code: response.status === 401 ? 'UNAUTHORIZED' : 'HTTP_ERROR',
        message: response.status === 401 ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' : (response.statusText || 'An unexpected error occurred.'),
      };
    }

    if (response.status === 401) {
      await handleUnauthorized();
    }

    throw new ApiException(errorData);
  }

  const method = (options.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    const resourcePrefix = '/' + endpoint.replace(/^\/+/, '').split('/')[0].split('?')[0];
    invalidateApiCache(resourcePrefix);
  }

  if (response.status === 204) {
    return { success: true } as ApiResponse<T>;
  }

  const payload = (await response.json()) as ApiResponse<T>;
  const totalCountHeader = response.headers.get('X-Total-Count');
  if (totalCountHeader !== null) {
    const totalCount = Number(totalCountHeader);
    const page = Number(response.headers.get('X-Page') ?? '1');
    const pageSize = Number(response.headers.get('X-Page-Size') ?? '100');
    const totalPages = Number(response.headers.get('X-Total-Pages') ?? '1');
    if (Number.isFinite(totalCount)) {
      payload.pagination = {
        totalCount,
        page: Number.isFinite(page) && page > 0 ? page : 1,
        pageSize: Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 100,
        totalPages: Number.isFinite(totalPages) && totalPages > 0 ? totalPages : 1,
      };
    }
  }

  return payload;
}

export async function apiGetCached<T>(
  endpoint: string,
  ttlMs = 30_000,
  options: { staleWhileRevalidate?: boolean; persistPublic?: boolean } = {}
): Promise<ApiResponse<T>> {
  const now = Date.now();
  let cached = swrMemoryCache.get(endpoint) as { data: ApiResponse<T>; fetchedAt: number } | undefined;

  if (!cached && options.persistPublic && typeof window !== 'undefined') {
    try {
      const raw = sessionStorage.getItem(`nash_swr:${endpoint}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { data: ApiResponse<T>; fetchedAt: number };
        swrMemoryCache.set(endpoint, parsed as { data: ApiResponse<unknown>; fetchedAt: number });
        cached = parsed;
      }
    } catch {
      // Ignore storage errors
    }
  }

  if (cached && now - cached.fetchedAt < ttlMs) {
    return cached.data;
  }

  const existing = inflightGet.get(endpoint);
  const fetchPromise =
    existing ??
    apiClient<T>(endpoint)
      .then((res) => {
        if (res.success) {
          const entry = { data: res, fetchedAt: Date.now() };
          swrMemoryCache.set(endpoint, entry as { data: ApiResponse<unknown>; fetchedAt: number });
          if (options.persistPublic && typeof window !== 'undefined') {
            try {
              sessionStorage.setItem(`nash_swr:${endpoint}`, JSON.stringify(entry));
            } catch {
              // Ignore quota errors
            }
          }
        }
        return res;
      })
      .finally(() => {
        inflightGet.delete(endpoint);
      });

  if (!existing) {
    inflightGet.set(endpoint, fetchPromise as Promise<ApiResponse<unknown>>);
  }

  if (cached && options.staleWhileRevalidate) {
    void fetchPromise.catch(() => {});
    return cached.data;
  }

  return fetchPromise as Promise<ApiResponse<T>>;
}

export async function apiUploadFile<T>(
  endpoint: string,
  formData: FormData
): Promise<ApiResponse<T>> {
  const url = endpoint.startsWith('http')
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const response = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'X-Requested-With': 'NashWeb',
    },
    body: formData,
  });

  if (!response.ok) {
    let errorData: ApiError;
    try {
      errorData = await response.json();
    } catch {
      errorData = {
        statusCode: response.status,
        code: response.status === 401 ? 'UNAUTHORIZED' : 'HTTP_ERROR',
        message:
          response.status === 401
            ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
            : response.statusText || 'Upload failed.',
      };
    }

    if (response.status === 401) {
      await handleUnauthorized();
    }

    throw new ApiException(errorData);
  }

  const resourcePrefix = '/' + endpoint.replace(/^\/+/, '').split('/')[0].split('?')[0];
  invalidateApiCache(resourcePrefix);
  return response.json();
}
