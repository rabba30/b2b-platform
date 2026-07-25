'use client';

import { useState, useEffect, useCallback } from 'react';
import { categoriesApi, brandsApi, unitsApi, productsApi, Category, Brand, Unit, Product } from '../api/catalog.api';

// Categories hooks
export function useCategories(params?: { page?: number; limit?: number; status?: string; search?: string }) {
  const [data, setData] = useState<Category[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 50, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await categoriesApi.getAll(params);
      setData(response.data.data);
      setMeta(response.data.meta);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  }, [params?.page, params?.limit, params?.status, params?.search]);

  useEffect(() => { fetchData(); }, [fetchData]);
  return { data, meta, loading, error, refetch: fetchData };
}

export function useCategoryTree() {
  const [data, setData] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await categoriesApi.getTree();
      setData(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch category tree');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  return { data, loading, error, refetch: fetchData };
}

export function useCreateCategory() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (data: Partial<Category>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await categoriesApi.create(data);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create category');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { create, loading, error };
}

export function useUpdateCategory() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = async (id: string, data: Partial<Category>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await categoriesApi.update(id, data);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update category');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { update, loading, error };
}

// Brands hooks
export function useBrands(params?: { page?: number; limit?: number; status?: string; search?: string }) {
  const [data, setData] = useState<Brand[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 50, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await brandsApi.getAll(params);
      setData(response.data.data);
      setMeta(response.data.meta);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch brands');
    } finally {
      setLoading(false);
    }
  }, [params?.page, params?.limit, params?.status, params?.search]);

  useEffect(() => { fetchData(); }, [fetchData]);
  return { data, meta, loading, error, refetch: fetchData };
}

export function useCreateBrand() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (data: Partial<Brand>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await brandsApi.create(data);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create brand');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { create, loading, error };
}

// Units hooks
export function useUnits() {
  const [data, setData] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await unitsApi.getAll();
      setData(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch units');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  return { data, loading, error, refetch: fetchData };
}

export function useCreateUnit() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (data: Partial<Unit>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await unitsApi.create(data);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create unit');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { create, loading, error };
}

// Products hooks
export function useProducts(organizationId: string, params?: {
  page?: number; limit?: number; status?: string; search?: string;
  categoryId?: string; brandId?: string;
}) {
  const [data, setData] = useState<Product[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    try {
      const response = await productsApi.getAll(organizationId, params);
      setData(response.data.data);
      setMeta(response.data.meta);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  }, [organizationId, params?.page, params?.limit, params?.status, params?.search]);

  useEffect(() => { fetchData(); }, [fetchData]);
  return { data, meta, loading, error, refetch: fetchData };
}

export function useProduct(organizationId: string, id: string) {
  const [data, setData] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!organizationId || !id) return;
    setLoading(true);
    try {
      const response = await productsApi.getById(organizationId, id);
      setData(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch product');
    } finally {
      setLoading(false);
    }
  }, [organizationId, id]);

  useEffect(() => { fetchData(); }, [fetchData]);
  return { data, loading, error, refetch: fetchData };
}

export function useCreateProduct(organizationId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (data: Partial<Product>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await productsApi.create(organizationId, data);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create product');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { create, loading, error };
}

export function useUpdateProduct(organizationId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = async (id: string, data: Partial<Product>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await productsApi.update(organizationId, id, data);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update product');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { update, loading, error };
}
