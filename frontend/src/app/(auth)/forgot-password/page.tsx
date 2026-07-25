'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/core/api/client';

const forgotPasswordSchema = z.object({
  email: z.string().email('ایمیل معتبر وارد کنید'),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    setError(null);
    try {
      await api.post('/auth/forgot-password', data);
      setIsSubmitted(true);
    } catch (err: any) {
      const message = err.response?.data?.message || 'خطا در ارسال ایمیل';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✉️</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">ایمیل ارسال شد</h1>
          <p className="mt-2 text-sm text-gray-600">
            اگر ایمیل شما در سیستم ثبت شده باشد، لینک بازنشانی رمز عبور برای شما ارسال شده است.
          </p>
          <p className="mt-4 text-sm text-gray-500">
            ایمیل خود را بررسی کنید و روی لینک کلیک کنید.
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

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">فراموشی رمز عبور</h1>
        <p className="mt-2 text-sm text-gray-600">
          ایمیل خود را وارد کنید تا لینک بازنشانی رمز عبور برای شما ارسال شود.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            ایمیل
          </label>
          <input
            id="email"
            type="email"
            {...register('email')}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="email@example.com"
            dir="ltr"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-2 px-4 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'در حال ارسال...' : 'ارسال لینک بازنشانی'}
        </button>
      </form>

      <div className="text-center">
        <a href="/auth/login" className="text-sm text-primary-600 hover:text-primary-500">
          بازگشت به صفحه ورود
        </a>
      </div>
    </div>
  );
}
