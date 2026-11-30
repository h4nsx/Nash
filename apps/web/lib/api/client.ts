export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  requestId?: string;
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

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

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

function getClientToken(): string | null {
  if (typeof window === 'undefined') return null;
  const fromStorage = localStorage.getItem('nash_token');
  if (fromStorage) return fromStorage;
  const match = document.cookie.match(/(?:^|;\s*)X-Access-Token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = endpoint.startsWith('http')
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const token = getClientToken();
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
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

    // Auto logout & redirect on 401 Unauthorized in client-side navigation
    if (response.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('nash_user');
      localStorage.removeItem('nash_token');
      localStorage.removeItem('nash_token');
      // Only redirect if not already on login or register pages
      const pathname = window.location.pathname;
      if (pathname !== '/login' && pathname !== '/register' && pathname !== '/forgot-password' && pathname !== '/reset-password') {
        window.location.href = `/login?session_expired=true&redirect=${encodeURIComponent(pathname)}`;
      }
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

  return response.json();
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

  const token = getClientToken();
  const response = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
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

    if (response.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('nash_user');
      localStorage.removeItem('nash_token');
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

    throw new ApiException(errorData);
  }

  return response.json();
}
