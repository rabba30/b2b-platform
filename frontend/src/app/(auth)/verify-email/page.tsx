'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/core/api/client';

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setError('توکن تأیید وجود ندارد');
        setIsLoading(false);
        return;
      }

      try {
        await api.post('/auth/verify-email', { token });
        setIsSuccess(true);
      } catch (err: any) {
        const message = err.response?.data?.message || 'خطا در تأیید ایمیل';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    verifyEmail();
  }, [token]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="text-lg">در حال تأیید ایمیل...</div>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✅</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">ایمیل تأیید شد</h1>
          <p className="mt-2 text-sm text-gray-600">
            ایمیل شما با موفقیت تأیید شد.
          </p>
          <p className="mt-4 text-sm text-gray-500">
            حالا می‌توانید از تمام امکانات پلتفرم استفاده کنید.
          </p>
        </div>
        <div className="text-center">
          <a
            href="/auth/login"
            className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            ورود به حساب کاربری
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">❌</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">خطا در تأیید ایمیل</h1>
        <p className="mt-2 text-sm text-gray-600">{error}</p>
        <p className="mt-4 text-sm text-gray-500">
          لطفاً دوباره تلاش کنید یا با پشتیبانی تماس بگیرید.
        </p>
      </div>
      <div className="text-center">
        <a href="/auth/login" className="text-primary-600 hover:text-primary-500">
          بازگشت به صفحه ورود
        </a>
      </div>
    </div>
  );
}
