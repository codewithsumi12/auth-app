"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getCurrentUser, removeToken, UserInfo } from "@/lib/auth";
import { createCheckoutSession } from "@/lib/tasks";

function DashboardContent() {
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [error, setError] = useState("");
  const [upgrading, setUpgrading] = useState(false);

  useEffect(() => {
    getCurrentUser()
      .then((data) => setUser(data))
      .catch(() => setError("Could not load your details. Please log in again."));
  }, []);

  function handleLogout() {
    removeToken();
    router.push("/login");
  }

  // sends the user to the Stripe hosted checkout page for the Pro plan
  async function handleUpgrade() {
    setUpgrading(true);
    try {
      const url = await createCheckoutSession();
      window.location.href = url;
    } catch {
      setError("Could not start the payment. Please try again.");
      setUpgrading(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        {error && <p className="mt-4 text-sm font-medium text-red-600">{error}</p>}
        {user === null && !error && (
          // skeleton shown while the user details are loading
          <div className="mt-6 animate-pulse">
            <div className="h-5 w-1/2 rounded bg-slate-200"></div>
            <div className="mt-3 h-4 w-2/3 rounded bg-slate-200"></div>
            <div className="mt-3 h-6 w-32 rounded-full bg-slate-200"></div>
            <div className="mt-8 flex gap-4">
              <div className="h-11 w-28 rounded-full bg-slate-200"></div>
              <div className="h-11 w-28 rounded-full bg-slate-200"></div>
            </div>
          </div>
        )}
        {user && (
          <>
            <p className="mt-4 text-lg text-slate-700">
              Welcome, <span className="font-semibold text-slate-900">{user.name}</span>
            </p>
            <p className="mt-1 text-slate-500">
              You are logged in as <span className="font-medium">{user.email}</span>
            </p>
            <p className="mt-3">
              <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                Current plan: {user.plan || "Free"}
              </span>
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/tasks"
                className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700"
              >
                My Tasks
              </Link>
              <Link
                href="/profile"
                className="rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                View Profile
              </Link>
              {user.plan !== "Pro" && (
                <button
                  onClick={handleUpgrade}
                  disabled={upgrading}
                  className="rounded-full bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-500 disabled:opacity-60"
                >
                  {upgrading ? "Opening payment..." : "Upgrade to Pro ($9)"}
                </button>
              )}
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
