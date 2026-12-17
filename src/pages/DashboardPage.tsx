import { useAuth } from '../hooks/useAuth';

export default function DashboardPage() {
  const { logout } = useAuth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-slate-800">Authentication successful</h1>
        <p className="mt-3 text-sm text-slate-500">You are now signed in to the Crowd Management System.</p>

        <button
          onClick={logout}
          className="mt-7 rounded-lg bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Logout
        </button>
      </section>
    </main>
  );
}
