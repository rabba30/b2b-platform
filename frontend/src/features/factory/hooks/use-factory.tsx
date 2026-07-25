'use client';

import { useState, useEffect, useCallback } from 'react';
import { factoryApi, FactoryDashboard, FactoryProfile, FactoryMember } from '../api/factory.api';

// Dashboard hook
export function useFactoryDashboard(organizationId: string) {
  const [data, setData] = useState<FactoryDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    try {
      const response = await factoryApi.getDashboard(organizationId);
      setData(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch dashboard');
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => { fetchData(); }, [fetchData]);
  return { data, loading, error, refetch: fetchData };
}

// Profile hook
export function useFactoryProfile(organizationId: string) {
  const [data, setData] = useState<FactoryProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    try {
      const response = await factoryApi.getProfile(organizationId);
      setData(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => { fetchData(); }, [fetchData]);
  return { data, loading, error, refetch: fetchData };
}

// Update profile hook
export function useUpdateFactoryProfile(organizationId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = async (data: Partial<FactoryProfile>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await factoryApi.updateProfile(organizationId, data);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { update, loading, error };
}

// Update bank info hook
export function useUpdateFactoryBankInfo(organizationId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = async (data: {
    bankName?: string;
    bankAccountNumber?: string;
    bankCardNumber?: string;
    bankShebaNumber?: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await factoryApi.updateBankInfo(organizationId, data);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update bank info');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { update, loading, error };
}

// Members hook
export function useFactoryMembers(organizationId: string) {
  const [data, setData] = useState<FactoryMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    try {
      const response = await factoryApi.getMembers(organizationId);
      setData(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch members');
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => { fetchData(); }, [fetchData]);
  return { data, loading, error, refetch: fetchData };
}

// Add member hook
export function useAddFactoryMember(organizationId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const add = async (data: { email: string; role: string }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await factoryApi.addMember(organizationId, data);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add member');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { add, loading, error };
}

// Remove member hook
export function useRemoveFactoryMember(organizationId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = async (memberId: string) => {
    setLoading(true);
    setError(null);
    try {
      await factoryApi.removeMember(organizationId, memberId);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to remove member');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { remove, loading, error };
}
