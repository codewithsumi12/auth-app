"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getCurrentUser, updateProfile, UserInfo } from "@/lib/auth";

function ProfileContent() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getCurrentUser()
      .then((data) => {
        setUser(data);
        setName(data.name);
      })
      .catch(() => setError("Could not load your profile. Please log in again."));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    if (name.trim() === "") {
      setError("Name cannot be empty");
      return;
    }
    setSaving(true);
    try {
      const data = await updateProfile(name);
      setUser({ ...user, name: data.user.name } as UserInfo);
      setMessage("Profile updated successfully");
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Could not update profile");
      }
    }
    setSaving(false);
  }

  function formatDate(dateString?: string): string {
    if (!dateString) {
      return "-";
    }
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-14">
      <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-3xl font-bold text-slate-900">Your Profile</h1>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </p>
        )}
        {message && (
          <p className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
            {message}
          </p>
        )}

        {user === null && !error && <p className="mt-4 text-slate-500">Loading...</p>}

        {user && (
          <>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between border-b border-slate-100 pb-3">
                <dt className="font-medium text-slate-500">Name</dt>
                <dd className="font-semibold text-slate-900">{user.name}</dd>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-3">
                <dt className="font-medium text-slate-500">Email</dt>
                <dd className="font-semibold text-slate-900">{user.email}</dd>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-3">
                <dt className="font-medium text-slate-500">Account created</dt>
                <dd className="font-semibold text-slate-900">{formatDate(user.createdAt)}</dd>
              </div>
            </dl>

            <form onSubmit={handleSubmit} className="mt-8">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Update your name
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}
