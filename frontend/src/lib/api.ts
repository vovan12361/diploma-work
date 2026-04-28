import axios, { AxiosInstance } from 'axios';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const formData = new URLSearchParams();
    formData.append('username', email); // OAuth2 uses 'username' field
    formData.append('password', password);
    
    const response = await apiClient.post('/login/access-token', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  },

  register: async (data: {
    email: string;
    password: string;
    full_name?: string;
    first_name?: string;
    last_name?: string;
    bio?: string;
    location?: string;
    experience_years?: number;
    phone?: string;
    github_url?: string;
    gitlab_url?: string;
    portfolio_url?: string;
    company_name?: string;
    role: 'student' | 'company' | 'mentor';
  }) => {
    const response = await apiClient.post('/users/signup', data);
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await apiClient.get('/users/me');
    return response.data;
  },
};

// Users API
export const usersAPI = {
  getById: async (id: string) => {
    const response = await apiClient.get(`/users/${id}`);
    return response.data;
  },

  updateMe: async (data: {
    full_name?: string;
    first_name?: string;
    last_name?: string;
    email?: string;
    bio?: string;
    location?: string;
    experience_years?: number;
    phone?: string;
    github_url?: string;
    gitlab_url?: string;
    portfolio_url?: string;
    company_name?: string;
  }) => {
    const response = await apiClient.patch('/users/me', data);
    return response.data;
  },

  updateMyPassword: async (data: {
    current_password: string;
    new_password: string;
  }) => {
    const response = await apiClient.patch('/users/me/password', data);
    return response.data;
  },
};

// Organizations API
export const organizationsAPI = {
  getAll: async (params?: { skip?: number; limit?: number }) => {
    const response = await apiClient.get('/organizations/', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get(`/organizations/${id}`);
    return response.data;
  },

  create: async (data: {
    name: string;
    industry?: string;
    location?: string;
    size?: string;
    description?: string;
    verified?: boolean;
  }) => {
    const response = await apiClient.post('/organizations/', data);
    return response.data;
  },

  update: async (
    id: string,
    data: {
      name?: string;
      industry?: string;
      location?: string;
      size?: string;
      description?: string;
      verified?: boolean;
    },
  ) => {
    const response = await apiClient.patch(`/organizations/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await apiClient.delete(`/organizations/${id}`);
    return response.data;
  },
};

// Projects API
export const projectsAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    type?: 'startup' | 'outsource';
    status?: string;
    owner_id?: string;
  }) => {
    const response = await apiClient.get('/projects/', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get(`/projects/${id}`);
    return response.data;
  },

  create: async (data: {
    name: string;
    description?: string;
    type: 'startup' | 'outsource';
    status?: string;
    budget?: string;
    deadline?: string;
    tech_stack?: string[];
    progress?: number;
  }) => {
    const response = await apiClient.post('/projects/', data);
    return response.data;
  },

  update: async (id: string, data: any) => {
    const response = await apiClient.patch(`/projects/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await apiClient.delete(`/projects/${id}`);
    return response.data;
  },
};

// Teams API
export const teamsAPI = {
  getMembers: async (projectId: string) => {
    const response = await apiClient.get(`/projects/${projectId}/team/`);
    return response.data;
  },

  addMember: async (projectId: string, userId: string, role: string) => {
    const response = await apiClient.post(
      `/projects/${projectId}/team/?user_id=${userId}&role=${role}`
    );
    return response.data;
  },

  updateRole: async (projectId: string, userId: string, role: string) => {
    const response = await apiClient.patch(
      `/projects/${projectId}/team/${userId}?role=${role}`
    );
    return response.data;
  },

  removeMember: async (projectId: string, userId: string) => {
    const response = await apiClient.delete(`/projects/${projectId}/team/${userId}`);
    return response.data;
  },
};

// Tasks API
export const tasksAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    project_id?: string;
    status?: string;
    assignee_id?: string;
  }) => {
    const response = await apiClient.get('/tasks/', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get(`/tasks/${id}`);
    return response.data;
  },

  create: async (data: {
    title: string;
    description?: string;
    status?: string;
    priority?: string;
    project_id: string;
    assignee_id?: string;
    labels?: string[];
  }) => {
    const response = await apiClient.post('/tasks/', data);
    return response.data;
  },

  update: async (id: string, data: any) => {
    const response = await apiClient.patch(`/tasks/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await apiClient.delete(`/tasks/${id}`);
    return response.data;
  },
};

// Notifications API
export const notificationsAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    read?: boolean;
  }) => {
    const response = await apiClient.get('/notifications/', { params });
    return response.data;
  },

  markAsRead: async (id: string) => {
    const response = await apiClient.patch(`/notifications/${id}/read`);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await apiClient.delete(`/notifications/${id}`);
    return response.data;
  },
};

// Applications API
export const applicationsAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    status?: string;
    project_id?: string;
  }) => {
    const response = await apiClient.get('/applications/', { params });
    return response.data;
  },

  getForProject: async (projectId: string, params?: {
    skip?: number;
    limit?: number;
    status?: string;
  }) => {
    const response = await apiClient.get(`/applications/project/${projectId}`, { params });
    return response.data;
  },

  create: async (data: {
    project_id: string;
    message?: string;
  }) => {
    const response = await apiClient.post('/applications/', data);
    return response.data;
  },

  update: async (id: string, data: { status: string; message?: string }) => {
    const response = await apiClient.patch(`/applications/${id}`, data);
    return response.data;
  },
};

// Search API
export const searchAPI = {
  users: async (params?: {
    skip?: number;
    limit?: number;
    role?: string;
    keyword?: string;
  }) => {
    const response = await apiClient.get('/search/users', { params });
    return response.data;
  },

  projects: async (params?: {
    skip?: number;
    limit?: number;
    type?: string;
    status?: string;
    keyword?: string;
  }) => {
    const response = await apiClient.get('/search/projects', { params });
    return response.data;
  },
};

// Invites API
export const invitesAPI = {
  create: async (projectId: string, data: { invitee_id: string; role: string; message?: string }) => {
    const response = await apiClient.post(`/projects/${projectId}/invites`, data);
    return response.data;
  },

  getMyInvites: async (params?: { status?: string; skip?: number; limit?: number }) => {
    const response = await apiClient.get('/invites', { params });
    return response.data;
  },

  getById: async (inviteId: string) => {
    const response = await apiClient.get(`/invites/${inviteId}`);
    return response.data;
  },

  respond: async (inviteId: string, status: 'accepted' | 'rejected') => {
    const response = await apiClient.patch(`/invites/${inviteId}`, { status });
    return response.data;
  },
};

// Chat API
export const chatAPI = {
  getConversations: async (params?: {
    skip?: number;
    limit?: number;
  }) => {
    const response = await apiClient.get('/chat/conversations', { params });
    return response.data;
  },

  getOrCreateDirect: async (participantId: string) => {
    const response = await apiClient.post('/chat/conversations/direct', {
      participant_id: participantId,
    });
    return response.data;
  },

  getMessages: async (conversationId: string, params?: {
    skip?: number;
    limit?: number;
  }) => {
    const response = await apiClient.get(
      `/chat/conversations/${conversationId}/messages`,
      { params },
    );
    return response.data;
  },

  sendMessage: async (conversationId: string, content: string) => {
    const response = await apiClient.post(
      `/chat/conversations/${conversationId}/messages`,
      { content },
    );
    return response.data;
  },

  getSafety: async (conversationId: string) => {
    const response = await apiClient.get(
      `/chat/conversations/${conversationId}/safety`,
    );
    return response.data;
  },
};

// Admin API
export const adminAPI = {
  getUsersAnalytics: async () => {
    const response = await apiClient.get('/admin/analytics/users');
    return response.data;
  },

  getProjectsAnalytics: async () => {
    const response = await apiClient.get('/admin/analytics/projects');
    return response.data;
  },

  moderateProject: async (id: string, status: 'approved' | 'rejected') => {
    const response = await apiClient.patch(`/admin/projects/${id}/moderate?status=${status}`);
    return response.data;
  },

  banUser: async (id: string, banned: boolean) => {
    const response = await apiClient.patch(`/admin/users/${id}/ban?banned=${banned}`);
    return response.data;
  },
};

export default apiClient;
