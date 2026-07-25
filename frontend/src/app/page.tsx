export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-8">پلتفرم B2B</h1>
      <p className="text-lg text-gray-600 mb-8">پلتفرم تجارت و فروش B2B</p>
      <div className="flex gap-4">
        <a
          href="/auth/login"
          className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          ورود
        </a>
        <a
          href="/auth/register"
          className="px-6 py-3 border border-primary-600 text-primary-600 rounded-lg hover:bg-primary-50 transition-colors"
        >
          ثبت نام
        </a>
      </div>
    </main>
  );
}
