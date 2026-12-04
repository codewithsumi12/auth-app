"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import ProtectedRoute from "@/components/ProtectedRoute";
import {
  createTask,
  deleteTask,
  getTasks,
  summarizeText,
  Task,
  updateTask,
} from "@/lib/tasks";

function TasksContent() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // add form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [adding, setAdding] = useState(false);

  // edit modal state - holds the task being edited, or null
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStatus, setEditStatus] = useState("Pending");
  const [saving, setSaving] = useState(false);

  // AI summary state - one summary text per task id
  const [summaries, setSummaries] = useState<{ [id: string]: string }>({});
  const [summarizingId, setSummarizingId] = useState("");

  // load the current user's tasks from the backend
  useEffect(() => {
    getTasks()
      .then((data) => setTasks(data))
      .catch(() => setError("Could not load your tasks."))
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim() === "") {
      setError("Please enter a task title.");
      return;
    }
    setError("");
    setAdding(true);
    try {
      const newTask = await createTask(title, description);
      // add the new task to the top of the list without a page refresh
      setTasks((prev) => [newTask, ...prev]);
      setTitle("");
      setDescription("");
      toast.success("Task created successfully");
    } catch {
      setError("Could not create the task. Please try again.");
      toast.error("Could not create the task");
    } finally {
      setAdding(false);
    }
  }

  function openEdit(task: Task) {
    setEditTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description);
    setEditStatus(task.status);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editTask) {
      return;
    }
    setSaving(true);
    try {
      const updated = await updateTask(editTask._id, {
        title: editTitle,
        description: editDescription,
        status: editStatus,
      });
      setTasks((prev) =>
        prev.map((task) => (task._id === updated._id ? updated : task))
      );
      setEditTask(null);
      toast.success("Task updated successfully");
    } catch {
      setError("Could not update the task. Please try again.");
      toast.error("Could not update the task");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(task: Task) {
    // Optimistic UI: remove the task from the screen right away,
    // then call the backend. If the call fails, put the task back.
    const oldTasks = tasks;
    setTasks((prev) => prev.filter((item) => item._id !== task._id));
    try {
      await deleteTask(task._id);
      toast.success("Task successfully deleted");
    } catch {
      setTasks(oldTasks);
      setError("Could not delete the task. Please try again.");
      toast.error("Could not delete the task");
    }
  }

  // asks the backend AI route for a one-line summary of the task
  async function handleSummarize(task: Task) {
    setSummarizingId(task._id);
    try {
      const text = task.title + (task.description ? ". " + task.description : "");
      const summary = await summarizeText(text);
      setSummaries((prev) => ({ ...prev, [task._id]: summary }));
    } catch {
      toast.error("Could not generate the summary");
    } finally {
      setSummarizingId("");
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">My Tasks</h1>
      <p className="mt-1 text-slate-500">
        Add, edit and delete your tasks. Only you can see your tasks.
      </p>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600">
          {error}
        </p>
      )}

      {/* Add task form */}
      <form
        onSubmit={handleAdd}
        className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
      >
        <h2 className="text-lg font-semibold text-slate-900">Add a task</h2>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title"
          className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optional)"
          rows={2}
          className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={adding}
          className="mt-4 rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
        >
          {adding ? "Adding..." : "Add Task"}
        </button>
      </form>

      {/* Task list */}
      <div className="mt-8">
        {loading && (
          // skeleton cards shown while the tasks are loading
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="animate-pulse rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
              >
                <div className="h-4 w-2/3 rounded bg-slate-200"></div>
                <div className="mt-3 h-3 w-full rounded bg-slate-200"></div>
                <div className="mt-2 h-3 w-1/2 rounded bg-slate-200"></div>
                <div className="mt-4 h-6 w-24 rounded-full bg-slate-200"></div>
              </div>
            ))}
          </div>
        )}
        {!loading && tasks.length === 0 && (
          <p className="text-slate-500">
            No tasks yet. Add your first task above.
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {tasks.map((task) => (
            <div
              key={task._id}
              className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold text-slate-900">{task.title}</h3>
                <span
                  className={
                    task.status === "Completed"
                      ? "rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700"
                      : "rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700"
                  }
                >
                  {task.status}
                </span>
              </div>
              {task.description && (
                <p className="mt-2 text-sm text-slate-500">{task.description}</p>
              )}
              {summaries[task._id] && (
                <p className="mt-3 rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-900">
                  <span className="font-semibold">AI Summary: </span>
                  {summaries[task._id]}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  onClick={() => openEdit(task)}
                  className="rounded-full bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleSummarize(task)}
                  disabled={summarizingId === task._id}
                  className="rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
                >
                  {summarizingId === task._id ? "Summarizing..." : "AI Summary"}
                </button>
                <button
                  onClick={() => handleDelete(task)}
                  className="rounded-full bg-red-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit modal - opens with the task's existing data filled in */}
      {editTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg"
          >
            <h2 className="text-lg font-semibold text-slate-900">Edit task</h2>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500"
            />
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              rows={3}
              className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500"
            />
            <select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
              className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500"
            >
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
            <div className="mt-5 flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => setEditTask(null)}
                className="rounded-full bg-slate-200 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

export default function TasksPage() {
  return (
    <ProtectedRoute>
      <TasksContent />
    </ProtectedRoute>
  );
}
