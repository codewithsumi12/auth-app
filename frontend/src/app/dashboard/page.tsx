"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getCurrentUser, removeToken, UserInfo } from "@/lib/auth";

function DashboardContent() {
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getCurrentUser()
      .then((data) => setUser(data))
      .catch(() => setError("Could not load your details. Please log in again."));
  }, []);

  function handleLogout() {
    removeToken();
    router.push("/login");
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        {error && <p className="mt-4 text-sm font-medium text-red-600">{error}</p>}
        {user === null && !error && <p className="mt-4 text-slate-500">Loading...</p>}
        {user && (
          <>
            <p className="mt-4 text-lg text-slate-700">
              Welcome, <span className="font-semibold text-slate-900">{user.name}</span>
            </p>
            <p className="mt-1 text-slate-500">
              You are logged in as <span className="font-medium">{user.email}</span>
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/profile"
                className="rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                View Profile
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-full bg-red-500 px-6 py-3 text-sm font-semibold text-white hover:bg-red-600"
              >
                Logout
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
