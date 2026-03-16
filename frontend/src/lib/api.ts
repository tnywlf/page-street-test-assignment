import axios from 'axios';
import type {
  Employee,
  Task,
  CreateTaskDto,
  UpdateTaskDto,
  CreateEmployeeDto,
} from '@/types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl: string | undefined = error.config?.url;

    // For auth endpoints, let the caller handle 401 so we can show form errors
    const isAuthEndpoint =
      requestUrl?.startsWith('/auth/login') ||
      requestUrl?.startsWith('/auth/register');

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }

    return Promise.reject(error);
  }
);

// Auth types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  access_token: string;
  user: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
  };
}

// Auth API
export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },

  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    const { data } = await api.post('/auth/register', credentials);
    return data;
  },

  getProfile: async () => {
    const { data } = await api.get('/auth/profile');
    return data;
  },
};

// Employee API
export const employeeApi = {
  getAll: async (): Promise<Employee[]> => {
    const { data } = await api.get('/employees');
    return data;
  },

  getById: async (id: number): Promise<Employee> => {
    const { data } = await api.get(`/employees/${id}`);
    return data;
  },

  create: async (employee: CreateEmployeeDto): Promise<Employee> => {
    const { data } = await api.post('/employees', employee);
    return data;
  },

  update: async (
    id: number,
    employee: Partial<CreateEmployeeDto>
  ): Promise<Employee> => {
    const { data } = await api.patch(`/employees/${id}`, employee);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/employees/${id}`);
  },
};

// Task API
export const taskApi = {
  getAll: async (employeeId?: number): Promise<Task[]> => {
    const params = employeeId ? { employeeId } : {};
    const { data } = await api.get('/tasks', { params });
    return data;
  },

  getById: async (id: number): Promise<Task> => {
    const { data } = await api.get(`/tasks/${id}`);
    return data;
  },

  create: async (task: CreateTaskDto): Promise<Task> => {
    const { data } = await api.post('/tasks', task);
    return data;
  },

  update: async (id: number, task: UpdateTaskDto): Promise<Task> => {
    const { data } = await api.patch(`/tasks/${id}`, task);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },

  toggleSubtask: async (taskId: number, subtaskId: number): Promise<void> => {
    await api.patch(`/tasks/${taskId}/subtasks/${subtaskId}/toggle`);
  },
};
