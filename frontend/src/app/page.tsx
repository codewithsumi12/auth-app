import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6">
      <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
        Welcome to Auth App
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-slate-600">
        A simple and secure authentication system. Create an account, log in with a
        JWT token, and access your protected dashboard and profile.
      </p>
      <div className="mt-8 flex items-center justify-center gap-4">
        <Link
          href="/register"
          className="rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Create an account
        </Link>
        <Link
          href="/login"
          className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
        >
          Login
        </Link>
      </div>
    </main>
  );
}
