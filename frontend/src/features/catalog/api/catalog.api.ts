import { api } from '@/core/api/client';

// Types
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parentId?: string;
  sortOrder: number;
  status: string;
  isActive: boolean;
  parent?: Category;
  children?: Category[];
  _count?: { children: number; products: number };
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  website?: string;
  status: string;
  _count?: { products: number };
}

export interface Unit {
  id: string;
  name: string;
  symbol: string;
  description?: string;
  _count?: { products: number };
}

export interface Product {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  description?: string;
  sku?: string;
  barcode?: string;
  weight?: number;
  width?: number;
  height?: number;
  depth?: number;
  status: string;
  isActive: boolean;
  isPublished: boolean;
  publishedAt?: string;
  category?: Category;
  brand?: Brand;
  unit?: Unit;
  variants?: ProductVariant[];
  images?: ProductImage[];
  prices?: ProductPrice[];
  inventory?: ProductInventory[];
  _count?: { variants: number; images: number };
}

export interface ProductVariant {
  id: string;
  name: string;
  sku?: string;
  barcode?: string;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  stock: number;
  isActive: boolean;
}

export interface ProductImage {
  id: string;
  url: string;
  alt?: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductPrice {
  id: string;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  minQuantity: number;
  maxQuantity?: number;
}

export interface ProductInventory {
  id: string;
  stock: number;
  reserved: number;
  available: number;
  lowStockThreshold?: number;
  branch: { id: string; name: string; isHeadquarters: boolean };
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

// Categories API
export const categoriesApi = {
  getAll: (params?: { page?: number; limit?: number; status?: string; search?: string; parentId?: string }) =>
    api.get<PaginatedResponse<Category>>('/categories', { params }),
  getTree: () => api.get<{ data: Category[] }>('/categories/tree'),
  getById: (id: string) => api.get<{ data: Category }>(`/categories/${id}`),
  getBySlug: (slug: string) => api.get<{ data: Category }>(`/categories/slug/${slug}`),
  create: (data: Partial<Category>) => api.post<{ data: Category }>('/categories', data),
  update: (id: string, data: Partial<Category>) => api.put<{ data: Category }>(`/categories/${id}`, data),
  delete: (id: string) => api.delete(`/categories/${id}`),
  reorder: (ids: string[]) => api.post('/categories/reorder', { ids }),
};

// Brands API
export const brandsApi = {
  getAll: (params?: { page?: number; limit?: number; status?: string; search?: string }) =>
    api.get<PaginatedResponse<Brand>>('/brands', { params }),
  getById: (id: string) => api.get<{ data: Brand }>(`/brands/${id}`),
  getBySlug: (slug: string) => api.get<{ data: Brand }>(`/brands/slug/${slug}`),
  create: (data: Partial<Brand>) => api.post<{ data: Brand }>('/brands', data),
  update: (id: string, data: Partial<Brand>) => api.put<{ data: Brand }>(`/brands/${id}`, data),
  delete: (id: string) => api.delete(`/brands/${id}`),
};

// Units API
export const unitsApi = {
  getAll: () => api.get<{ data: Unit[] }>('/units'),
  getById: (id: string) => api.get<{ data: Unit }>(`/units/${id}`),
  create: (data: Partial<Unit>) => api.post<{ data: Unit }>('/units', data),
  update: (id: string, data: Partial<Unit>) => api.put<{ data: Unit }>(`/units/${id}`, data),
  delete: (id: string) => api.delete(`/units/${id}`),
};

// Products API
export const productsApi = {
  getAll: (organizationId: string, params?: {
    page?: number; limit?: number; status?: string; search?: string;
    categoryId?: string; brandId?: string;
  }) => api.get<PaginatedResponse<Product>>(`/organizations/${organizationId}/products`, { params }),
  getById: (organizationId: string, id: string) =>
    api.get<{ data: Product }>(`/organizations/${organizationId}/products/${id}`),
  getBySlug: (organizationId: string, slug: string) =>
    api.get<{ data: Product }>(`/organizations/${organizationId}/products/slug/${slug}`),
  create: (organizationId: string, data: Partial<Product>) =>
    api.post<{ data: Product }>(`/organizations/${organizationId}/products`, data),
  update: (organizationId: string, id: string, data: Partial<Product>) =>
    api.put<{ data: Product }>(`/organizations/${organizationId}/products/${id}`, data),
  delete: (organizationId: string, id: string) =>
    api.delete(`/organizations/${organizationId}/products/${id}`),
  addVariant: (organizationId: string, productId: string, data: Partial<ProductVariant>) =>
    api.post<{ data: ProductVariant }>(`/organizations/${organizationId}/products/${productId}/variants`, data),
  updateVariant: (organizationId: string, productId: string, variantId: string, data: Partial<ProductVariant>) =>
    api.put<{ data: ProductVariant }>(`/organizations/${organizationId}/products/${productId}/variants/${variantId}`, data),
  removeVariant: (organizationId: string, productId: string, variantId: string) =>
    api.delete(`/organizations/${organizationId}/products/${productId}/variants/${variantId}`),
};
