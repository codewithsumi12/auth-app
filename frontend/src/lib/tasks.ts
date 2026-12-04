// Helper functions for the tasks API and the Stripe payment API.
// Every request sends the JWT token saved in localStorage.

import { getToken } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: "Pending" | "Completed";
  authorId: string;
  createdAt: string;
}

function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`,
  };
}

export async function getTasks(): Promise<Task[]> {
  const res = await fetch(`${API_URL}/api/tasks`, {
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Could not load tasks");
  }
  return data.tasks as Task[];
}

export async function createTask(title: string, description: string) {
  const res = await fetch(`${API_URL}/api/tasks`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ title, description }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Could not create task");
  }
  return data.task as Task;
}

export async function updateTask(
  id: string,
  updates: { title?: string; description?: string; status?: string }
) {
  const res = await fetch(`${API_URL}/api/tasks/${id}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(updates),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Could not update task");
  }
  return data.task as Task;
}

export async function deleteTask(id: string) {
  const res = await fetch(`${API_URL}/api/tasks/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Could not delete task");
  }
  return data;
}

// Sends text to the backend AI route and returns a short summary
export async function summarizeText(text: string): Promise<string> {
  const res = await fetch(`${API_URL}/api/ai/summarize`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ text }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Could not generate summary");
  }
  return data.summary as string;
}

// Starts the Stripe checkout and returns the hosted payment page URL
export async function createCheckoutSession(): Promise<string> {
  const res = await fetch(`${API_URL}/api/payments/create-checkout-session`, {
    method: "POST",
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Could not start checkout");
  }
  return data.url as string;
}

// Tells the backend to check the Stripe session and upgrade the plan
export async function confirmPayment(sessionId: string) {
  const res = await fetch(`${API_URL}/api/payments/confirm`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ sessionId }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Could not confirm payment");
  }
  return data as { message: string; plan: string };
}
