'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  organizationsApi,
  Organization,
  PaginatedResponse,
} from '../api/organizations.api';

export function useOrganizations(params?: {
  page?: number;
  limit?: number;
  type?: string;
  status?: string;
  search?: string;
}) {
  const [data, setData] = useState<Organization[]>([]);
  const [meta, setMeta] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await organizationsApi.getAll(params);
      setData(response.data.data);
      setMeta(response.data.meta);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch organizations');
    } finally {
      setLoading(false);
    }
  }, [params?.page, params?.limit, params?.type, params?.status, params?.search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, meta, loading, error, refetch: fetchData };
}

export function useMyOrganizations() {
  const [data, setData] = useState<
    Array<Organization & { myRole: string; isOwner: boolean }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await organizationsApi.getMy();
      setData(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch organizations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

export function useOrganization(id: string) {
  const [data, setData] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await organizationsApi.getById(id);
      setData(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch organization');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

export function useCreateOrganization() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (data: {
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
  }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await organizationsApi.create(data);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create organization');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { create, loading, error };
}

export function useUpdateOrganization() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = async (id: string, data: Partial<Organization>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await organizationsApi.update(id, data);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update organization');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { update, loading, error };
}

export function useOrganizationMembers(organizationId: string) {
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await organizationsApi.getById(organizationId);
      setOrganization(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch organization');
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addMember = async (userId: string, role: string) => {
    try {
      await organizationsApi.addMember(organizationId, userId, role);
      await fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add member');
      throw err;
    }
  };

  const removeMember = async (userId: string) => {
    try {
      await organizationsApi.removeMember(organizationId, userId);
      await fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to remove member');
      throw err;
    }
  };

  return {
    organization,
    members: organization?.members || [],
    loading,
    error,
    addMember,
    removeMember,
    refetch: fetchData,
  };
}
