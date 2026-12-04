"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getToken, removeToken } from "@/lib/auth";

// Top navigation bar - shows different links for guests and logged-in users.
// On mobile the links move into a hamburger menu.
export default function Navbar() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // check the token again every time the page changes,
  // and close the mobile menu on navigation
  useEffect(() => {
    setLoggedIn(getToken() !== null);
    setMenuOpen(false);
  }, [pathname]);

  function handleLogout() {
    removeToken();
    setLoggedIn(false);
    setMenuOpen(false);
    router.push("/login");
  }

  const linkClass = "rounded-md px-2 py-1 hover:bg-slate-700";
  const mobileLinkClass = "block rounded-md px-3 py-2 hover:bg-slate-700";

  return (
    <nav className="bg-slate-900 text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Auth App
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-2 text-sm font-medium sm:flex sm:gap-4">
          {loggedIn ? (
            <>
              <Link href="/dashboard" className={linkClass}>
                Dashboard
              </Link>
              <Link href="/tasks" className={linkClass}>
                My Tasks
              </Link>
              <Link href="/profile" className={linkClass}>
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
              <Link href="/login" className={linkClass}>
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

        {/* Hamburger button - only visible on mobile */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-md px-3 py-2 text-xl leading-none hover:bg-slate-700 sm:hidden"
          aria-label="Toggle menu"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile menu - shown when the hamburger is tapped */}
      {menuOpen && (
        <div className="border-t border-slate-700 px-4 pb-4 pt-2 text-sm font-medium sm:hidden">
          {loggedIn ? (
            <>
              <Link href="/dashboard" className={mobileLinkClass}>
                Dashboard
              </Link>
              <Link href="/tasks" className={mobileLinkClass}>
                My Tasks
              </Link>
              <Link href="/profile" className={mobileLinkClass}>
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="mt-2 w-full rounded-md bg-red-500 px-3 py-2 text-left font-semibold hover:bg-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={mobileLinkClass}>
                Login
              </Link>
              <Link
                href="/register"
                className="mt-1 block rounded-md bg-indigo-500 px-3 py-2 font-semibold hover:bg-indigo-600"
              >
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
