import { api } from '@/core/api/client';

// Types
export interface FactoryDashboard {
  summary: {
    totalProducts: number;
    activeProducts: number;
    totalOrders: number;
    pendingOrders: number;
    totalRevenue: number;
  };
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    createdAt: string;
    store: { id: string; name: string };
  }>;
  topProducts: Array<{
    productId: string;
    _sum: { quantity: number; totalPrice: number };
    _count: number;
    product: { id: string; name: string; sku: string };
  }>;
  orderStatusBreakdown: Array<{ status: string; _count: number }>;
  monthlyRevenue: Array<{ month: string; revenue: number; orderCount: number }>;
}

export interface FactoryProfile {
  id: string;
  name: string;
  slug: string;
  type: string;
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
  settings?: Record<string, any>;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
  owner: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
  _count: {
    members: number;
    branches: number;
    products: number;
    documents: number;
  };
}

export interface FactoryMember {
  id: string;
  role: string;
  isOwner: boolean;
  joinedAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatar?: string;
    lastLoginAt?: string;
  };
}

// Factory API
export const factoryApi = {
  // Dashboard
  getDashboard: (organizationId: string) =>
    api.get<{ data: FactoryDashboard }>(`/factory/${organizationId}/dashboard`),

  // Profile
  getProfile: (organizationId: string) =>
    api.get<{ data: FactoryProfile }>(`/factory/${organizationId}/profile`),

  updateProfile: (organizationId: string, data: Partial<FactoryProfile>) =>
    api.put<{ data: FactoryProfile }>(`/factory/${organizationId}/profile`, data),

  // Legal Info
  updateLegalInfo: (organizationId: string, data: {
    legalName?: string;
    nationalId?: string;
    economicCode?: string;
    registrationNumber?: string;
  }) => api.put<{ data: any }>(`/factory/${organizationId}/legal`, data),

  // Bank Info
  updateBankInfo: (organizationId: string, data: {
    bankName?: string;
    bankAccountNumber?: string;
    bankCardNumber?: string;
    bankShebaNumber?: string;
  }) => api.put<{ data: any }>(`/factory/${organizationId}/bank`, data),

  // Settings
  updateSettings: (organizationId: string, settings: Record<string, any>) =>
    api.put<{ data: any }>(`/factory/${organizationId}/settings`, settings),

  // Members
  getMembers: (organizationId: string) =>
    api.get<{ data: FactoryMember[] }>(`/factory/${organizationId}/members`),

  addMember: (organizationId: string, data: { email: string; role: string }) =>
    api.post<{ data: FactoryMember }>(`/factory/${organizationId}/members`, data),

  updateMemberRole: (organizationId: string, memberId: string, role: string) =>
    api.put<{ data: FactoryMember }>(`/factory/${organizationId}/members/${memberId}/role`, { role }),

  removeMember: (organizationId: string, memberId: string) =>
    api.delete(`/factory/${organizationId}/members/${memberId}`),
};
