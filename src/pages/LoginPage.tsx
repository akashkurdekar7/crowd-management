import LoginForm from '../components/auth/LoginForm';

export default function LoginPage() {
  return (
    <main className="login-background relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10 lg:px-16">
      <div className="absolute inset-0 bg-slate-950/65" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1fr_440px] lg:gap-20">
        <section className="hidden max-w-2xl text-white lg:block">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.3em] text-teal-300">Kloudspot</p>

          <h1 className="max-w-xl text-5xl font-bold leading-tight tracking-tight xl:text-6xl">
            Welcome to the
            <span className="mt-2 block text-teal-300">Crowd Management System</span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-7 text-slate-200">
            Monitor crowd activity, understand visitor movement, and stay informed with real-time crowd insights.
          </p>
        </section>

        <section className="w-full max-w-md justify-self-center overflow-hidden rounded-2xl bg-white shadow-2xl lg:justify-self-end">
          <div className="flex h-24 items-center justify-center bg-teal-700 px-6">
            <div className="text-center">
              <p className="text-2xl font-bold tracking-[0.12em] text-white">KLOUDSPOT</p>
              <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.25em] text-teal-100">
                Crowd Intelligence
              </p>
            </div>
          </div>

          <div className="px-7 py-9 sm:px-10 sm:py-10">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-800">Welcome Back</h2>
              <p className="mt-2 text-sm text-slate-500">Please enter your credentials to continue.</p>
            </div>

            <LoginForm />

            <p className="mt-8 text-center text-xs leading-5 text-slate-400">
              © {new Date().getFullYear()} Kloudspot. All rights reserved.
            </p>
          </div>
        </section>

        <section className="text-center text-white lg:hidden">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-teal-300">Crowd Management System</p>
        </section>
      </div>
    </main>
  );
}
