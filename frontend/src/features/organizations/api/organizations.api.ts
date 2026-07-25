import { api } from '@/core/api/client';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  type: 'FACTORY' | 'STORE';
  status: string;
  description?: string;
  logo?: string;
  website?: string;
  email?: string;
  phone?: string;
  address?: string;
  province?: string;
  city?: string;
  postalCode?: string;
  legalName?: string;
  nationalId?: string;
  economicCode?: string;
  registrationNumber?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankCardNumber?: string;
  bankShebaNumber?: string;
  settings?: any;
  owner: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  members?: Array<{
    id: string;
    role: string;
    isOwner: boolean;
    user: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
  }>;
  branches?: Array<{
    id: string;
    name: string;
    isHeadquarters: boolean;
    status: string;
  }>;
  _count?: {
    products: number;
    orders: number;
    invoices: number;
    members: number;
    branches: number;
  };
}

export interface Branch {
  id: string;
  name: string;
  code?: string;
  isHeadquarters: boolean;
  isWarehouse: boolean;
  status: string;
  phone?: string;
  address?: string;
  province?: string;
  city?: string;
  postalCode?: string;
  manager?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count?: {
    inventory: number;
  };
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

// Organizations API
export const organizationsApi = {
  getAll: (params?: {
    page?: number;
    limit?: number;
    type?: string;
    status?: string;
    search?: string;
  }) => api.get<PaginatedResponse<Organization>>('/organizations', { params }),

  getMy: () =>
    api.get<{ data: Array<Organization & { myRole: string; isOwner: boolean }> }>('/organizations/my'),

  getById: (id: string) =>
    api.get<{ data: Organization }>(`/organizations/${id}`),

  getBySlug: (slug: string) =>
    api.get<{ data: Organization }>(`/organizations/slug/${slug}`),

  create: (data: {
    name: string;
    slug: string;
    type: 'FACTORY' | 'STORE';
    description?: string;
    email?: string;
    phone?: string;
    address?: string;
    province?: string;
    city?: string;
    legalName?: string;
    nationalId?: string;
    economicCode?: string;
  }) => api.post<{ data: Organization }>('/organizations', data),

  update: (id: string, data: Partial<Organization>) =>
    api.put<{ data: Organization }>(`/organizations/${id}`, data),

  delete: (id: string) =>
    api.delete(`/organizations/${id}`),

  approve: (id: string) =>
    api.post(`/organizations/${id}/approve`),

  reject: (id: string, reason: string) =>
    api.post(`/organizations/${id}/reject`, { reason }),

  suspend: (id: string, reason: string) =>
    api.post(`/organizations/${id}/suspend`, { reason }),

  addMember: (organizationId: string, userId: string, role: string) =>
    api.post(`/organizations/${organizationId}/members`, { userId, role }),

  removeMember: (organizationId: string, userId: string) =>
    api.delete(`/organizations/${organizationId}/members/${userId}`),
};

// Branches API
export const branchesApi = {
  getAll: (organizationId: string, params?: { page?: number; limit?: number }) =>
    api.get<PaginatedResponse<Branch>>(
      `/organizations/${organizationId}/branches`,
      { params }
    ),

  getById: (organizationId: string, id: string) =>
    api.get<{ data: Branch }>(`/organizations/${organizationId}/branches/${id}`),

  create: (organizationId: string, data: {
    name: string;
    code?: string;
    isHeadquarters?: boolean;
    isWarehouse?: boolean;
    phone?: string;
    address?: string;
    province?: string;
    city?: string;
    postalCode?: string;
    managerId?: string;
  }) =>
    api.post<{ data: Branch }>(`/organizations/${organizationId}/branches`, data),

  update: (organizationId: string, id: string, data: Partial<Branch>) =>
    api.put<{ data: Branch }>(`/organizations/${organizationId}/branches/${id}`, data),

  delete: (organizationId: string, id: string) =>
    api.delete(`/organizations/${organizationId}/branches/${id}`),
};
