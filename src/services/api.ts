/**
 * Centralized API Client configured for Python Flask REST Backend.
 * Endpoints use VITE_API_BASE_URL and gracefully fall back to deterministic
 * mock responses when the Flask server is not running or Demo Mode is enabled.
 */

export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || '',
  enableDemoMode: import.meta.env.VITE_ENABLE_DEMO_MODE !== 'false',
  endpoints: {
    login: '/api/auth/login',
    signup: '/api/auth/signup',
    dashboard: '/api/dashboard',
    chat: '/api/chat',
    documents: '/api/documents',
    documentsUpload: '/api/documents/upload',
    attendance: '/api/attendance',
    timetable: '/api/timetable',
    assignments: '/api/assignments',
    events: '/api/events',
    notifications: '/api/notifications',
  },
} as const;

export interface ApiResult<T> {
  data: T;
  source: 'flask-api' | 'demo-mock';
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  mockFallback: () => Promise<T> | T
): Promise<ApiResult<T>> {
  const baseUrl = API_CONFIG.baseUrl.replace(/\/$/, '');
  const shouldAttemptRemote = Boolean(baseUrl) && !API_CONFIG.enableDemoMode;

  if (shouldAttemptRemote) {
    try {
      const token = localStorage.getItem('cc_demo_token');
      const headers = new Headers(options.headers || {});
      if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }

      const response = await fetch(`${baseUrl}${endpoint}`, {
        ...options,
        headers,
      });

      if (response.ok) {
        const payload = (await response.json()) as T;
        return { data: payload, source: 'flask-api' };
      }
    } catch {
      // Flask backend unreachable; fall through to mock data cleanly
    }
  }

  const fallbackData = await mockFallback();
  return { data: fallbackData, source: 'demo-mock' };
}
