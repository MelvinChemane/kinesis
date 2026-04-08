import type {
  ApiResponse,
  PaginatedResponse,
  Event,
  EventFormData,
  Registration,
  RegistrationFormData,
  CustomField,
  Questionnaire,
  QuestionnaireResponsePayload,
  WaitlistEntry,
  FinancialSummary,
  Sponsor,
  Expense,
  Partner,
  BlogPost,
  NewsletterSubscriber,
  User,
  DashboardStats,
  AnalyticsData,
  CheckInResult,
  CheckInStats,
  SiteSettings,
  LoginPayload,
  RegisterPayload,
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

// Store token in memory (or localStorage for persistence)
let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (typeof window !== 'undefined') {
    if (token) {
      localStorage.setItem('auth_token', token);
      // Also set a cookie for middleware to read
      document.cookie = `token=${token}; path=/; max-age=86400`; // 24 hours
      console.log('Token set in cookie and localStorage');
    } else {
      localStorage.removeItem('auth_token');
      // Clear cookie
      document.cookie = 'token=; path=/; max-age=0';
      console.log('Token cleared');
    }
  }
};

export const getAuthToken = (): string | null => {
  if (!authToken && typeof window !== 'undefined') {
    authToken = localStorage.getItem('auth_token');
  }
  return authToken;
};

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  
  // Get token from storage
  const token = getAuthToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  // Add Authorization header if token exists
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (res.status === 401) {
    // Clear token on 401
    setAuthToken(null);
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    throw new ApiError(401, 'Sessão expirada. Por favor, inicie sessão novamente.');
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(
      res.status,
      body.message || body.error || 'Ocorreu um erro. Tente novamente.'
    );
  }

  if (res.status === 204) return {} as T;
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────
export const auth = {
  login: async (data: LoginPayload) => {
    // Hit the Next.js API route, not the Express server directly
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Login failed');
    }

    const response = await res.json();

    // Still store token in memory/localStorage for API calls
    // response is raw: { user, session, message }
    if (response.session?.access_token) {
      setAuthToken(response.session.access_token);
    }

    return response;
  },
  register: async (data: RegisterPayload) => {
    // Hit the Next.js API route, not the Express server directly
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Registration failed');
    }

    return res.json();
  },
  me: () => request<ApiResponse<User>>('/auth/me'),
  logout: () => {
    setAuthToken(null);
    // Clear role cookie
    if (typeof window !== 'undefined') {
      document.cookie = 'role=; path=/; max-age=0';
    }
    return request('/auth/logout', { method: 'POST' });
  },
};

// ── Events ────────────────────────────────────────────────────
export const events = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<PaginatedResponse<Event>>(`/events${qs}`);
  },
  listAll: (params?: Record<string, string>) => {
    const merged = { all: 'true', ...params };
    const qs = '?' + new URLSearchParams(merged).toString();
    return request<PaginatedResponse<Event>>(`/events${qs}`);
  },
  getBySlug: (slug: string) =>
    request<ApiResponse<Event>>(`/events/slug/${slug}`),
  getById: (id: string) =>
    request<ApiResponse<Event>>(`/events/id/${id}`),
  create: (data: EventFormData) =>
    request<ApiResponse<Event>>('/events', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<EventFormData>) =>
    request<ApiResponse<Event>>(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request(`/events/${id}`, { method: 'DELETE' }),
  register: (id: string, data: RegistrationFormData) =>
    request<ApiResponse<Registration>>(`/events/${id}/register`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ── Registrations ─────────────────────────────────────────────
export const registrations = {
  listByEvent: (eventId: string, params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams({ event_id: eventId, ...params }).toString() : `?event_id=${eventId}`;
    return request<PaginatedResponse<Registration>>(`/admin/registrations${qs}`);
  },
  userRegistrations: () =>
    request<ApiResponse<Registration[]>>('/user/registrations'),
};

// ── Custom Fields ─────────────────────────────────────────────
export const customFields = {
  listByEvent: (eventId: string) =>
    request<ApiResponse<CustomField[]>>(`/custom-fields/event/${eventId}`),
  create: (data: Omit<CustomField, 'id'>) =>
    request<ApiResponse<CustomField>>('/custom-fields', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<CustomField>) =>
    request<ApiResponse<CustomField>>(`/custom-fields/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request(`/custom-fields/${id}`, { method: 'DELETE' }),
};

// ── Questionnaires ────────────────────────────────────────────
export const questionnaires = {
  listByEvent: (eventId: string, type?: string) => {
    const qs = type ? `?type=${type}` : '';
    return request<ApiResponse<Questionnaire[]>>(`/questionnaires/event/${eventId}${qs}`);
  },
  getById: (id: string) =>
    request<ApiResponse<Questionnaire>>(`/questionnaires/${id}`),
  create: (data: Partial<Questionnaire>) =>
    request<ApiResponse<Questionnaire>>('/questionnaires', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  submitResponse: (data: {
    questionnaire_id: string;
    registration_id: string;
    responses: QuestionnaireResponsePayload[];
  }) =>
    request('/questionnaires/response', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getResponses: (id: string) =>
    request<ApiResponse<unknown[]>>(`/questionnaires/${id}/responses`),
};

// ── Waitlist ──────────────────────────────────────────────────
export const waitlist = {
  join: (data: { event_id: string; name: string; email: string; phone: string; group_size: number }) =>
    request<ApiResponse<WaitlistEntry>>('/waitlist/join', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  listByEvent: (eventId: string) =>
    request<ApiResponse<WaitlistEntry[]>>(`/waitlist/event/${eventId}`),
  promote: (id: string) =>
    request(`/waitlist/promote/${id}`, { method: 'POST' }),
  remove: (id: string) =>
    request(`/waitlist/${id}`, { method: 'DELETE' }),
};

// ── Financial ─────────────────────────────────────────────────
export const financial = {
  summary: (eventId: string) =>
    request<ApiResponse<FinancialSummary>>(`/financial/summary/${eventId}`),
  sponsors: {
    list: (eventId: string) =>
      request<ApiResponse<Sponsor[]>>(`/financial/sponsors?event_id=${eventId}`),
    create: (data: Omit<Sponsor, 'id'>) =>
      request<ApiResponse<Sponsor>>('/financial/sponsors', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<Sponsor>) =>
      request<ApiResponse<Sponsor>>(`/financial/sponsors/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request(`/financial/sponsors/${id}`, { method: 'DELETE' }),
  },
  expenses: {
    list: (eventId: string) =>
      request<ApiResponse<Expense[]>>(`/financial/expenses?event_id=${eventId}`),
    create: (data: Omit<Expense, 'id'>) =>
      request<ApiResponse<Expense>>('/financial/expenses', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<Expense>) =>
      request<ApiResponse<Expense>>(`/financial/expenses/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request(`/financial/expenses/${id}`, { method: 'DELETE' }),
  },
};

// ── Partners (Global) ────────────────────────────────────────
export const partners = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<ApiResponse<Partner[]>>(`/partners${qs}`);
  },
  getById: (id: string) =>
    request<ApiResponse<Partner>>(`/partners/${id}`),
  create: (data: Omit<Partner, 'id' | 'created_at' | 'updated_at'>) =>
    request<ApiResponse<Partner>>('/partners', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<Partner>) =>
    request<ApiResponse<Partner>>(`/partners/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request(`/partners/${id}`, { method: 'DELETE' }),
};

// ── Check-in ──────────────────────────────────────────────────
export const checkin = {
  scan: (data: { qr_code: string; event_id: string }) =>
    request<ApiResponse<CheckInResult>>('/checkin/scan', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  search: (data: { event_id: string; query: string }) =>
    request<ApiResponse<Registration[]>>('/checkin/search', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  manual: (data: { registration_id: string }) =>
    request<ApiResponse<CheckInResult>>('/checkin/manual', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  undo: (registrationId: string) =>
    request(`/checkin/undo/${registrationId}`, { method: 'POST' }),
  stats: (eventId: string) =>
    request<ApiResponse<CheckInStats>>(`/checkin/stats/${eventId}`),
};

// ── Blog ──────────────────────────────────────────────────────
export const blog = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<PaginatedResponse<BlogPost>>(`/admin/blog/posts${qs}`);
  },
  getBySlug: (slug: string) =>
    request<ApiResponse<BlogPost>>(`/blog/slug/${slug}`),
  create: (data: Partial<BlogPost>) =>
    request<ApiResponse<BlogPost>>('/blog', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<BlogPost>) =>
    request<ApiResponse<BlogPost>>(`/blog/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request(`/blog/${id}`, { method: 'DELETE' }),
};

// ── Newsletter ────────────────────────────────────────────────
export const newsletter = {
  subscribe: (data: { name: string; email: string }) =>
    request('/newsletter/subscribe', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  subscribers: () =>
    request<ApiResponse<NewsletterSubscriber[]>>('/newsletter/subscribers'),
  unsubscribe: (id: string) =>
    request(`/newsletter/unsubscribe/${id}`, { method: 'POST' }),
  send: (data: { subject: string; content: string }) =>
    request('/newsletter/send', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ── Users (Admin) ─────────────────────────────────────────────
export const users = {
  list: () => request<ApiResponse<User[]>>('/admin/users'),
  updateRole: (id: string, role: string) =>
    request(`/admin/users/${id}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    }),
  deactivate: (id: string) =>
    request(`/admin/users/${id}/deactivate`, { method: 'POST' }),
};

// ── User Profile ──────────────────────────────────────────────
export const profile = {
  get: () => request<ApiResponse<User>>('/user/profile'),
  update: (data: { name: string; email: string; phone?: string }) =>
    request<ApiResponse<User>>('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

// ── Dashboard ─────────────────────────────────────────────────
export const dashboard = {
  stats: () => request<ApiResponse<DashboardStats>>('/admin/dashboard/stats'),
  analytics: (range?: string) => {
    const qs = range ? `?range=${range}` : '';
    return request<ApiResponse<AnalyticsData>>(`/admin/analytics${qs}`);
  },
};

// ── Settings ──────────────────────────────────────────────────
export const settings = {
  get: () => request<ApiResponse<SiteSettings>>('/settings'),
  update: (data: Partial<SiteSettings>) =>
    request<ApiResponse<SiteSettings>>('/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

// ── Upload ────────────────────────────────────────────────────
export const upload = {
  image: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request<ApiResponse<{ url: string }>>('/upload', {
      method: 'POST',
      body: formData,
      headers: {}, // let browser set content-type for FormData
    });
  },
};
