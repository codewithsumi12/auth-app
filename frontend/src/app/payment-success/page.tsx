"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { confirmPayment } from "@/lib/tasks";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [message, setMessage] = useState("Checking your payment...");
  const [done, setDone] = useState(false);

  // ask the backend to verify the Stripe session and upgrade the plan
  useEffect(() => {
    if (!sessionId) {
      setMessage("No payment session found.");
      return;
    }
    confirmPayment(sessionId)
      .then((data) => {
        setMessage(data.message + ". Your plan is now " + data.plan + ".");
        setDone(true);
      })
      .catch(() => setMessage("We could not confirm your payment yet."));
  }, [sessionId]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <h1 className="text-3xl font-bold text-slate-900">
          {done ? "Payment Successful!" : "Payment Status"}
        </h1>
        <p className="mt-4 text-slate-600">{message}</p>
        <Link
          href="/dashboard"
          className="mt-8 inline-block rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Go to Dashboard
        </Link>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <ProtectedRoute>
      <Suspense>
        <PaymentSuccessContent />
      </Suspense>
    </ProtectedRoute>
  );
}
