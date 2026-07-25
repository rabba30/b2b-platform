'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useOrganization, useOrganizationMembers } from '@/features/organizations/hooks/use-organizations';
import { branchesApi, Branch } from '@/features/organizations/api/organizations.api';

export default function OrganizationDetailPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const organizationId = params.id as string;

  const { data: organization, loading, error } = useOrganization(organizationId);
  const { members, loading: membersLoading, addMember, removeMember } = useOrganizationMembers(organizationId);
  const [activeTab, setActiveTab] = useState<'overview' | 'members' | 'branches'>('overview');
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showAddBranchModal, setShowAddBranchModal] = useState(false);
  const [newMember, setNewMember] = useState({ userId: '', role: 'MEMBER' });
  const [newBranch, setNewBranch] = useState({
    name: '',
    code: '',
    phone: '',
    address: '',
    city: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (activeTab === 'branches' && organizationId) {
      fetchBranches();
    }
  }, [activeTab, organizationId]);

  const fetchBranches = async () => {
    setBranchesLoading(true);
    try {
      const response = await branchesApi.getAll(organizationId);
      setBranches(response.data.data);
    } catch (error) {
      console.error('Failed to fetch branches:', error);
    } finally {
      setBranchesLoading(false);
    }
  };

  const handleAddMember = async () => {
    if (!newMember.userId) return;
    try {
      await addMember(newMember.userId, newMember.role);
      setShowAddMemberModal(false);
      setNewMember({ userId: '', role: 'MEMBER' });
    } catch (error) {
      console.error('Failed to add member:', error);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!confirm('آیا از حذف این عضو اطمینان دارید؟')) return;
    try {
      await removeMember(userId);
    } catch (error) {
      console.error('Failed to remove member:', error);
    }
  };

  const handleCreateBranch = async () => {
    if (!newBranch.name) return;
    try {
      await branchesApi.create(organizationId, newBranch);
      setShowAddBranchModal(false);
      setNewBranch({ name: '', code: '', phone: '', address: '', city: '' });
      fetchBranches();
    } catch (error) {
      console.error('Failed to create branch:', error);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">در حال بارگذاری...</div>
      </div>
    );
  }

  if (error || !organization) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-red-600">{error || 'سازمان یافت نشد'}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={() => router.push('/organizations')}
                className="ml-4 text-gray-500 hover:text-gray-700"
              >
                ← بازگشت
              </button>
              <div className="flex items-center">
                {organization.logo ? (
                  <img
                    src={organization.logo}
                    alt={organization.name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">
                      {organization.type === 'FACTORY' ? '🏭' : '🏪'}
                    </span>
                  </div>
                )}
                <div className="mr-4">
                  <h1 className="text-xl font-bold text-gray-900">
                    {organization.name}
                  </h1>
                  <p className="text-sm text-gray-500">
                    {organization.type === 'FACTORY' ? 'کارخانه' : 'فروشگاه'}
                  </p>
                </div>
              </div>
            </div>
            <span
              className={`px-3 py-1 text-sm rounded ${
                organization.status === 'ACTIVE'
                  ? 'bg-green-100 text-green-800'
                  : organization.status === 'PENDING_REVIEW'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {organization.status === 'ACTIVE'
                ? 'فعال'
                : organization.status === 'PENDING_REVIEW'
                ? 'در انتظار بررسی'
                : organization.status}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex gap-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              نمای کلی
            </button>
            <button
              onClick={() => setActiveTab('members')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'members'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              اعضا ({members.length})
            </button>
            <button
              onClick={() => setActiveTab('branches')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'branches'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              شعب ({branches.length})
            </button>
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Stats */}
            <div className="lg:col-span-2">
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-2xl font-bold text-gray-900">
                    {organization._count?.products || 0}
                  </div>
                  <div className="text-sm text-gray-500">محصولات</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-2xl font-bold text-gray-900">
                    {organization._count?.orders || 0}
                  </div>
                  <div className="text-sm text-gray-500">سفارشات</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                  <div className="text-2xl font-bold text-gray-900">
                    {organization._count?.invoices || 0}
                  </div>
                  <div className="text-sm text-gray-500">فاکتورها</div>
                </div>
              </div>

              {/* Description */}
              {organization.description && (
                <div className="bg-white p-6 rounded-lg shadow mb-6">
                  <h3 className="text-lg font-semibold mb-2">درباره سازمان</h3>
                  <p className="text-gray-600">{organization.description}</p>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-4">اطلاعات تماس</h3>
              <div className="space-y-3 text-sm">
                {organization.email && (
                  <div>
                    <span className="text-gray-500">ایمیل:</span>
                    <span className="mr-2">{organization.email}</span>
                  </div>
                )}
                {organization.phone && (
                  <div>
                    <span className="text-gray-500">تلفن:</span>
                    <span className="mr-2">{organization.phone}</span>
                  </div>
                )}
                {organization.address && (
                  <div>
                    <span className="text-gray-500">آدرس:</span>
                    <span className="mr-2">{organization.address}</span>
                  </div>
                )}
                {organization.city && (
                  <div>
                    <span className="text-gray-500">شهر:</span>
                    <span className="mr-2">{organization.city}</span>
                  </div>
                )}
                {organization.province && (
                  <div>
                    <span className="text-gray-500">استان:</span>
                    <span className="mr-2">{organization.province}</span>
                  </div>
                )}
              </div>

              {organization.legalName && (
                <div className="mt-6 pt-6 border-t">
                  <h4 className="font-semibold mb-3">اطلاعات حقوقی</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-gray-500">نام حقوقی:</span>
                      <span className="mr-2">{organization.legalName}</span>
                    </div>
                    {organization.nationalId && (
                      <div>
                        <span className="text-gray-500">شناسه ملی:</span>
                        <span className="mr-2">{organization.nationalId}</span>
                      </div>
                    )}
                    {organization.economicCode && (
                      <div>
                        <span className="text-gray-500">کد اقتصادی:</span>
                        <span className="mr-2">{organization.economicCode}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-6 pt-6 border-t">
                <h4 className="font-semibold mb-2">مالک</h4>
                <div className="text-sm">
                  <p>{organization.owner.firstName} {organization.owner.lastName}</p>
                  <p className="text-gray-500">{organization.owner.email}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Members Tab */}
        {activeTab === 'members' && (
          <div className="bg-white shadow rounded-lg">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">اعضای سازمان</h3>
                <button
                  onClick={() => setShowAddMemberModal(true)}
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                >
                  افزودن عضو
                </button>
              </div>
            </div>
            {membersLoading ? (
              <div className="p-6 text-center">در حال بارگذاری...</div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      کاربر
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      نقش
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      عملیات
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {members.map((member) => (
                    <tr key={member.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {member.user.firstName} {member.user.lastName}
                          </div>
                          <div className="text-sm text-gray-500">{member.user.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs rounded ${
                            member.isOwner
                              ? 'bg-purple-100 text-purple-800'
                              : member.role === 'ADMIN'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {member.isOwner ? 'مالک' : member.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {!member.isOwner && (
                          <button
                            onClick={() => handleRemoveMember(member.user.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            حذف
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Branches Tab */}
        {activeTab === 'branches' && (
          <div className="bg-white shadow rounded-lg">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">شعب سازمان</h3>
                <button
                  onClick={() => setShowAddBranchModal(true)}
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                >
                  افزودن شعبه
                </button>
              </div>
            </div>
            <div className="p-6">
              {branchesLoading ? (
                <div className="text-center py-8">در حال بارگذاری...</div>
              ) : branches.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">هنوز شعبه‌ای ایجاد نشده است.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {branches.map((branch) => (
                    <div
                      key={branch.id}
                      className="border rounded-lg p-4"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{branch.name}</h4>
                        {branch.isHeadquarters && (
                          <span className="px-2 py-1 text-xs bg-primary-100 text-primary-800 rounded">
                            مرکزی
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500 space-y-1">
                        {branch.phone && <p>📞 {branch.phone}</p>}
                        {branch.city && <p>📍 {branch.city}</p>}
                        <p>
                          وضعیت:{' '}
                          <span
                            className={
                              branch.status === 'ACTIVE'
                                ? 'text-green-600'
                                : 'text-gray-600'
                            }
                          >
                            {branch.status === 'ACTIVE' ? 'فعال' : 'غیرفعال'}
                          </span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Add Member Modal */}
      {showAddMemberModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">افزودن عضو جدید</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  شناسه کاربر
                </label>
                <input
                  type="text"
                  value={newMember.userId}
                  onChange={(e) =>
                    setNewMember({ ...newMember, userId: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="شناسه کاربر"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نقش
                </label>
                <select
                  value={newMember.role}
                  onChange={(e) =>
                    setNewMember({ ...newMember, role: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="MEMBER">عضو</option>
                  <option value="MANAGER">مدیر</option>
                  <option value="ADMIN">مدیر سیستم</option>
                </select>
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setShowAddMemberModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  لغو
                </button>
                <button
                  onClick={handleAddMember}
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                >
                  افزودن
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Branch Modal */}
      {showAddBranchModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">افزودن شعبه جدید</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نام شعبه
                </label>
                <input
                  type="text"
                  value={newBranch.name}
                  onChange={(e) =>
                    setNewBranch({ ...newBranch, name: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="نام شعبه"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  کد شعبه
                </label>
                <input
                  type="text"
                  value={newBranch.code}
                  onChange={(e) =>
                    setNewBranch({ ...newBranch, code: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="کد شعبه"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تلفن
                </label>
                <input
                  type="text"
                  value={newBranch.phone}
                  onChange={(e) =>
                    setNewBranch({ ...newBranch, phone: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="تلفن"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  شهر
                </label>
                <input
                  type="text"
                  value={newBranch.city}
                  onChange={(e) =>
                    setNewBranch({ ...newBranch, city: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="شهر"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  آدرس
                </label>
                <textarea
                  value={newBranch.address}
                  onChange={(e) =>
                    setNewBranch({ ...newBranch, address: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="آدرس"
                  rows={2}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setShowAddBranchModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  لغو
                </button>
                <button
                  onClick={handleCreateBranch}
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                >
                  ایجاد
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
