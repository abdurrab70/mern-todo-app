import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useLocation } from "react-router-dom";
import { Plus, ListTodo } from "lucide-react";

import Header from "../components/layout/Header";
import Stats from "../components/dashboard/Stats";
import TodoForm from "../components/todos/TodoForm";
import TodoList from "../components/todos/TodoList";
import ConfirmDialog from "../components/common/ConfirmDialog";

import {
  fetchTodos,
  fetchStats,
  createTodo,
  updateTodo,
  updateStatus,
  updatePriority,
  deleteTodo,
  setFilters,
} from "../features/todos/todoSlice";

export default function DashboardPage() {
  const location = useLocation();
  const dispatch = useDispatch();

  const user = useSelector((s) => s.auth.user);
  const filters = useSelector((s) => s.todos.filters);
  const pages = useSelector((s) => s.todos.pages);
  const loading = useSelector((s) => s.todos.loading);

  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deletingBusy, setDeletingBusy] = useState(false);

  useEffect(() => {
    if (location.hash === "#todos" || location.hash === "#todo-form") {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    }
  }, [location.hash]);

  useEffect(() => {
    dispatch(fetchStats());
  }, [dispatch]);

  useEffect(() => {
    const timer = setTimeout(
      () => dispatch(fetchTodos()),
      filters.search ? 300 : 0,
    );

    return () => clearTimeout(timer);
  }, [
    dispatch,
    filters.search,
    filters.priority,
    filters.status,
    filters.sort,
    filters.page,
  ]);

  useEffect(() => {
    if (!loading && filters.page > pages) {
      dispatch(setFilters({ page: pages }));
    }
  }, [dispatch, filters.page, pages, loading]);

  const refresh = useCallback(() => {
    dispatch(fetchTodos());
    dispatch(fetchStats());
  }, [dispatch]);

  async function save(data) {
    setBusy(true);

    try {
      if (editing) {
        await dispatch(updateTodo({ id: editing._id, data })).unwrap();
      } else {
        await dispatch(createTodo(data)).unwrap();
      }

      toast.success(editing ? "Todo updated" : "Todo created");
      setEditing(null);
      refresh();

      return true;
    } catch (e) {
      toast.error(e);
      return false;
    } finally {
      setBusy(false);
    }
  }

  function edit(todo) {
    setEditing(todo);

    document.getElementById("todo-form")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }

  async function quick(thunk, todo, value) {
    try {
      await dispatch(thunk({ id: todo._id, value })).unwrap();
      toast.success("Todo updated");
      refresh();
    } catch (e) {
      toast.error(e);
    }
  }

  async function remove() {
    setDeletingBusy(true);

    try {
      await dispatch(deleteTodo(deleting._id)).unwrap();

      if (editing?._id === deleting._id) {
        setEditing(null);
      }

      setDeleting(null);
      toast.success("Todo deleted");
      refresh();
    } catch (e) {
      toast.error(e);
    } finally {
      setDeletingBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#22262e] text-[#d8dee9]">
      <Header />

      <main className="mx-auto max-w-7xl space-y-4 px-3 pb-8 pt-4 sm:space-y-5 sm:px-6 sm:pb-12 sm:pt-7 lg:px-8">
        {/* Welcome section */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-medium text-[#c3cad6] sm:text-base">
              Welcome back, {user.username} 👋
            </p>
            <p className="mt-1 text-xs text-[#929dad]">
              Keep your tasks organized and moving forward.
            </p>
          </div>

          <p className="text-[10px] font-medium text-[#929dad] sm:text-xs">
            {new Date().toLocaleDateString(undefined, {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Mobile shortcuts */}
        <div className="flex gap-2 sm:hidden">
          <a
            href="#todo-form"
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-violet-400/20 bg-violet-400/10 px-3 text-xs font-semibold text-violet-200 transition-colors hover:bg-violet-400/[.15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            <Plus size={15} />
            Create todo
          </a>

          <a
            href="#todos"
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/[.08] bg-[#292e38] px-3 text-xs font-semibold text-[#c3cad6] transition-colors hover:bg-[#323845] focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            <ListTodo size={15} />
            View todos
          </a>
        </div>

        <section aria-label="Todo statistics">
          <Stats />
        </section>

        <section aria-label="Todo form">
          <TodoForm
            editing={editing}
            onCancel={() => setEditing(null)}
            onSave={save}
            busy={busy}
          />
        </section>

        <section aria-label="Todo list">
          <TodoList
            onEdit={edit}
            onDelete={setDeleting}
            onStatus={(todo, value) => quick(updateStatus, todo, value)}
            onPriority={(todo, value) => quick(updatePriority, todo, value)}
          />
        </section>
      </main>

      <ConfirmDialog
        todo={deleting}
        onCancel={() => setDeleting(null)}
        onConfirm={remove}
        busy={deletingBusy}
      />
    </div>
  );
}
