import { api } from '@/core/api/client';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  status: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
  roles: Array<{
    id: string;
    name: string;
    description?: string;
  }>;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  isSystem: boolean;
  permissions: Array<{
    id: string;
    name: string;
    module: string;
    action: string;
  }>;
  userCount: number;
}

export interface Permission {
  id: string;
  name: string;
  module: string;
  action: string;
  description?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Users API
export const usersApi = {
  getAll: (params?: { page?: number; limit?: number; status?: string; search?: string }) =>
    api.get<PaginatedResponse<User>>('/users', { params }),

  getById: (id: string) =>
    api.get<{ data: User }>(`/users/${id}`),

  create: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    roleIds?: string[];
  }) =>
    api.post<{ data: User }>('/users', data),

  update: (id: string, data: Partial<{
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    status: string;
  }>) =>
    api.put<{ data: User }>(`/users/${id}`, data),

  delete: (id: string) =>
    api.delete(`/users/${id}`),

  suspend: (id: string, reason: string) =>
    api.post(`/users/${id}/suspend`, { reason }),

  activate: (id: string) =>
    api.post(`/users/${id}/activate`),

  assignRole: (userId: string, roleId: string) =>
    api.post('/users/assign-role', { userId, roleId }),

  removeRole: (userId: string, roleId: string) =>
    api.delete(`/users/${userId}/roles/${roleId}`),

  getLoginHistory: (id: string, params?: { page?: number; limit?: number }) =>
    api.get(`/users/${id}/login-history`, { params }),
};

// Roles API
export const rolesApi = {
  getAll: () =>
    api.get<{ data: Role[] }>('/roles'),

  getById: (id: string) =>
    api.get<{ data: Role }>(`/roles/${id}`),

  create: (data: { name: string; description?: string; permissionIds?: string[] }) =>
    api.post<{ data: Role }>('/roles', data),

  update: (id: string, data: Partial<{ name: string; description: string }>) =>
    api.put<{ data: Role }>(`/roles/${id}`, data),

  delete: (id: string) =>
    api.delete(`/roles/${id}`),

  assignPermission: (roleId: string, permissionId: string) =>
    api.post('/roles/assign-permission', { roleId, permissionId }),

  removePermission: (roleId: string, permissionId: string) =>
    api.delete(`/roles/${roleId}/permissions/${permissionId}`),
};

// Permissions API
export const permissionsApi = {
  getAll: (module?: string) =>
    api.get<{ data: Record<string, Permission[]>; total: number }>('/permissions', {
      params: module ? { module } : undefined,
    }),

  getModules: () =>
    api.get<{ data: string[] }>('/permissions/modules'),

  getById: (id: string) =>
    api.get<{ data: Permission }>(`/permissions/${id}`),

  create: (data: { name: string; module: string; action: string; description?: string }) =>
    api.post<{ data: Permission }>('/permissions', data),

  update: (id: string, data: Partial<{ name: string; module: string; action: string; description: string }>) =>
    api.put<{ data: Permission }>(`/permissions/${id}`, data),

  delete: (id: string) =>
    api.delete(`/permissions/${id}`),
};
