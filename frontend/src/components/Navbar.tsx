"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getToken, removeToken } from "@/lib/auth";

// Top navigation bar - shows different links for guests and logged-in users
export default function Navbar() {
  const [loggedIn, setLoggedIn] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // check the token again every time the page changes
  useEffect(() => {
    setLoggedIn(getToken() !== null);
  }, [pathname]);

  function handleLogout() {
    removeToken();
    setLoggedIn(false);
    router.push("/login");
  }

  return (
    <nav className="bg-slate-900 text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Auth App
        </Link>
        <div className="flex items-center gap-2 text-sm font-medium sm:gap-4">
          {loggedIn ? (
            <>
              <Link href="/dashboard" className="rounded-md px-2 py-1 hover:bg-slate-700">
                Dashboard
              </Link>
              <Link href="/tasks" className="rounded-md px-2 py-1 hover:bg-slate-700">
                My Tasks
              </Link>
              <Link href="/profile" className="rounded-md px-2 py-1 hover:bg-slate-700">
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-md bg-red-500 px-3 py-1.5 font-semibold hover:bg-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-md px-2 py-1 hover:bg-slate-700">
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-indigo-500 px-3 py-1.5 font-semibold hover:bg-indigo-600"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
