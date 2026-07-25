'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useMyOrganizations, useCreateOrganization } from '@/features/organizations/hooks/use-organizations';
import { Organization } from '@/features/organizations/api/organizations.api';

export default function OrganizationsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { data: organizations, loading, error, refetch } = useMyOrganizations();
  const { create: createOrganization, loading: creating } = useCreateOrganization();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newOrg, setNewOrg] = useState({
    name: '',
    slug: '',
    type: 'FACTORY' as 'FACTORY' | 'STORE',
    description: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, authLoading, router]);

  const handleCreateOrganization = async () => {
    if (!newOrg.name || !newOrg.slug) return;

    try {
      await createOrganization(newOrg);
      setShowCreateModal(false);
      setNewOrg({ name: '', slug: '', type: 'FACTORY', description: '' });
      refetch();
    } catch (error) {
      console.error('Failed to create organization:', error);
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">در حال بارگذاری...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900">سازمان‌ها</h1>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            ایجاد سازمان جدید
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
            {error}
          </div>
        )}

        {organizations.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🏢</span>
            </div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              هنوز سازمانی ایجاد نکرده‌اید
            </h2>
            <p className="text-gray-600 mb-4">
              برای شروع، اولین سازمان خود را ایجاد کنید.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
            >
              ایجاد سازمان
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {organizations.map((org) => (
              <div
                key={org.id}
                className="bg-white shadow rounded-lg p-6 cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => router.push(`/organizations/${org.id}`)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    {org.logo ? (
                      <img
                        src={org.logo}
                        alt={org.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                        <span className="text-2xl">
                          {org.type === 'FACTORY' ? '🏭' : '🏪'}
                        </span>
                      </div>
                    )}
                    <div className="mr-3">
                      <h3 className="text-lg font-semibold text-gray-900">{org.name}</h3>
                      <p className="text-sm text-gray-500">
                        {org.type === 'FACTORY' ? 'کارخانه' : 'فروشگاه'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs rounded ${
                      org.status === 'ACTIVE'
                        ? 'bg-green-100 text-green-800'
                        : org.status === 'PENDING_REVIEW'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {org.status === 'ACTIVE'
                      ? 'فعال'
                      : org.status === 'PENDING_REVIEW'
                      ? 'در انتظار بررسی'
                      : org.status}
                  </span>
                </div>

                <div className="mb-4 text-sm text-gray-600">
                  {org.city && <p>📍 {org.city}</p>}
                </div>

                <div className="flex gap-4 text-sm text-gray-500 mb-4">
                  <span>👥 {org._count.members} عضو</span>
                  <span>🏢 {org._count.branches} شعبه</span>
                  <span>📦 {org._count.products} محصول</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    نقش شما: {org.isOwner ? 'مالک' : org.myRole}
                  </span>
                  <span className="text-primary-600 text-sm hover:text-primary-700">
                    مشاهده →
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Organization Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">ایجاد سازمان جدید</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نوع سازمان
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="FACTORY"
                      checked={newOrg.type === 'FACTORY'}
                      onChange={(e) =>
                        setNewOrg({ ...newOrg, type: e.target.value as 'FACTORY' })
                      }
                      className="ml-2"
                    />
                    <span>🏭 کارخانه</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="STORE"
                      checked={newOrg.type === 'STORE'}
                      onChange={(e) =>
                        setNewOrg({ ...newOrg, type: e.target.value as 'STORE' })
                      }
                      className="ml-2"
                    />
                    <span>🏪 فروشگاه</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نام سازمان
                </label>
                <input
                  type="text"
                  value={newOrg.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setNewOrg({
                      ...newOrg,
                      name,
                      slug: generateSlug(name),
                    });
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="نام سازمان"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نامک (Slug)
                </label>
                <input
                  type="text"
                  value={newOrg.slug}
                  onChange={(e) =>
                    setNewOrg({ ...newOrg, slug: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="my-organization"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  توضیحات
                </label>
                <textarea
                  value={newOrg.description}
                  onChange={(e) =>
                    setNewOrg({ ...newOrg, description: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="توضیحات سازمان"
                  rows={3}
                />
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  لغو
                </button>
                <button
                  onClick={handleCreateOrganization}
                  disabled={creating}
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
                >
                  {creating ? 'در حال ایجاد...' : 'ایجاد'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
