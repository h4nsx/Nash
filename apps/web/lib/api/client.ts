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

  if (response.status === 204) {
    return { success: true } as ApiResponse<T>;
  }

  return response.json();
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
