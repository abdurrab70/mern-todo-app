import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { Link, useLocation } from "react-router-dom";
import { Plus, X, ChartNoAxesColumnIncreasing } from "lucide-react";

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
  const createRequestHandled = useRef(false);

  const user = useSelector((s) => s.auth.user);
  const filters = useSelector((s) => s.todos.filters);
  const pages = useSelector((s) => s.todos.pages);
  const loading = useSelector((s) => s.todos.loading);

  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [mobileFormOpen, setMobileFormOpen] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const [viewportHeight, setViewportHeight] = useState(
    () => window.visualViewport?.height || window.innerHeight,
  );

  // Track the visible viewport, including mobile keyboard changes.
  useEffect(() => {
    const viewport = window.visualViewport;

    if (!viewport) return;

    const updateViewport = () => {
      setViewportHeight(viewport.height);
    };

    updateViewport();

    viewport.addEventListener("resize", updateViewport);
    viewport.addEventListener("scroll", updateViewport);

    return () => {
      viewport.removeEventListener("resize", updateViewport);
      viewport.removeEventListener("scroll", updateViewport);
    };
  }, []);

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

  // Open modal animation.
  const showMobileModal = useCallback(() => {
    setMobileFormOpen(true);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setModalVisible(true);
      });
    });
  }, []);

  // Close modal after its exit animation.
  const hideMobileModal = useCallback(() => {
    if (busy) return;

    setModalVisible(false);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    setTimeout(
      () => {
        setMobileFormOpen(false);
        setEditing(null);
      },
      reducedMotion ? 0 : 200,
    );
  }, [busy]);

  // Close modal with Escape.
  useEffect(() => {
    if (!mobileFormOpen) return;

    function handleEscape(event) {
      if (event.key === "Escape") {
        hideMobileModal();
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [mobileFormOpen, hideMobileModal]);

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

      if (mobileFormOpen) {
        setModalVisible(false);

        const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;

        setTimeout(
          () => {
            setMobileFormOpen(false);
          },
          reducedMotion ? 0 : 200,
        );
      }

      refresh();

      return true;
    } catch (e) {
      toast.error(e);
      return false;
    } finally {
      setBusy(false);
    }
  }

  function openMobileCreate() {
    setEditing(null);
    showMobileModal();
  }

  // Open the create modal when navigating here from Task Overview.
  useEffect(() => {
    if (!location.state?.openCreateTodo || createRequestHandled.current) return;

    createRequestHandled.current = true;
    openMobileCreate();
  }, [location.state]);

  function edit(todo) {
    const isMobile = window.matchMedia("(max-width: 639px)").matches;

    setEditing(todo);

    if (isMobile) {
      showMobileModal();
      return;
    }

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

        if (mobileFormOpen) {
          setModalVisible(false);
          setMobileFormOpen(false);
        }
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
          <button
            type="button"
            onClick={openMobileCreate}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#A5DDE8] px-3 text-xs font-semibold text-[#20323A] transition-colors hover:bg-[#B9E9F0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A5DDE8]"
          >
            <Plus size={16} />
            Create todo
          </button>

          <Link
            to="/overview"
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#323845] px-3 text-xs font-semibold text-[#D8DEE9] transition-colors hover:bg-[#3A4351] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
          >
            <ChartNoAxesColumnIncreasing size={16} className="text-[#A5DDE8]" />
            Task overview
          </Link>
        </div>

        <section aria-label="Todo statistics" className="hidden sm:block">
          <Stats />
        </section>

        {/* Desktop form only */}
        <section aria-label="Todo form" className="hidden sm:block">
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

      {/* Keyboard-aware centered mobile modal */}
      {mobileFormOpen && (
        <div
          style={{
            height: `${viewportHeight}px`,
            top: 0,
            bottom: "auto",
          }}
          className={`fixed inset-x-0 z-[60] flex items-center justify-center overflow-hidden bg-[#111820]/75 px-4 py-2 backdrop-blur-sm transition-opacity duration-200 ease-out motion-reduce:transition-none ${
            modalVisible ? "opacity-100" : "opacity-0"
          }`}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              hideMobileModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-todo-modal-title"
            className={`max-h-[calc(100%-4px)] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-white/[.08] bg-[#292e38] p-4 shadow-2xl shadow-black/30 transition-all duration-200 ease-out motion-reduce:transition-none ${
              modalVisible
                ? "translate-y-0 scale-100 opacity-100"
                : "translate-y-3 scale-[0.96] opacity-0"
            }`}
          >
            {/* Modal header */}
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2
                  id="mobile-todo-modal-title"
                  className="text-base font-semibold text-[#D8DEE9]"
                >
                  {editing ? "Edit todo" : "Create a todo"}
                </h2>

                <p className="mt-1 text-xs text-[#A0A9B8]">
                  {editing
                    ? "Update your task details."
                    : "Add a new task to your list."}
                </p>
              </div>

              <button
                type="button"
                onClick={hideMobileModal}
                disabled={busy}
                aria-label="Close todo form"
                className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#323845] text-[#A0A9B8] transition-colors hover:bg-[#3A4351] hover:text-[#D8DEE9] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <TodoForm
              idPrefix="mobile-todo"
              editing={editing}
              onCancel={hideMobileModal}
              onSave={save}
              busy={busy}
              modal
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        todo={deleting}
        onCancel={() => setDeleting(null)}
        onConfirm={remove}
        busy={deletingBusy}
      />
    </div>
  );
}
