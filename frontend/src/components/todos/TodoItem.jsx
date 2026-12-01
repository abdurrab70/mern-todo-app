import { useEffect, useRef, useState } from "react";
import { usePresence } from "../../hooks/usePresence";

import {
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  X,
  CalendarDays,
  Clock3,
} from "lucide-react";

const priorityStyle = {
  Low: "border-[#B9C9CD]/10 bg-[#B9C9CD]/[.035] text-[#AEBBC0]",
  Medium: "border-[#B9C9CD]/15 bg-[#B9C9CD]/[.055] text-[#B9C9CD]",
  High: "border-[#B9C9CD]/20 bg-[#B9C9CD]/[.075] text-[#C4D0D3]",
  Urgent: "border-[#B9C9CD]/25 bg-[#B9C9CD]/[.095] text-[#D0DADD]",
};

const statusStyle = {
  Pending: "border-[#B9C9CD]/10 bg-[#B9C9CD]/[.035] text-[#AEBBC0]",
  "In Progress": "border-[#B9C9CD]/17 bg-[#B9C9CD]/[.06] text-[#B9C9CD]",
  Done: "border-[#B9C9CD]/22 bg-[#B9C9CD]/[.08] text-[#D0DADD]",
};

export default function TodoItem({
  todo,
  onEdit,
  onDelete,
  onStatus,
  onPriority,
}) {
  const [open, setOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [busy, setBusy] = useState(false);
  const [placement, setPlacement] = useState("bottom");
  const [alignLeft, setAlignLeft] = useState(false);

  const ref = useRef(null);
  const menuRef = useRef(null);

  const { mounted, visible } = usePresence(open);

  // Keep the dropdown inside the visible screen.
  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const trigger = ref.current?.getBoundingClientRect();

      if (!trigger) return;

      const menuHeight = menuRef.current?.offsetHeight || 300;
      const menuWidth = menuRef.current?.offsetWidth || 224;

      const viewportHeight = window.innerHeight;
      const viewportWidth = window.innerWidth;

      const spaceBelow = viewportHeight - trigger.bottom;
      const spaceAbove = trigger.top;

      const shouldOpenAbove =
        spaceBelow < Math.min(menuHeight + 12, 320) && spaceAbove > spaceBelow;

      const shouldAlignLeft = trigger.right < menuWidth + 12;

      setPlacement(shouldOpenAbove ? "top" : "bottom");
      setAlignLeft(shouldAlignLeft);
    };

    updatePosition();

    const resizeObserver = new ResizeObserver(updatePosition);

    if (ref.current) resizeObserver.observe(ref.current);
    if (menuRef.current) resizeObserver.observe(menuRef.current);

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  // Close menu on outside click or Escape.
  useEffect(() => {
    if (!open) return;

    const outside = (e) => {
      if (
        !ref.current?.contains(e.target) &&
        !menuRef.current?.contains(e.target)
      ) {
        setOpen(false);
      }
    };

    const key = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key);

    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  // Close the details dialog with Escape.
  useEffect(() => {
    if (!showDetails) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setShowDetails(false);
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showDetails]);

  async function change(fn, value) {
    setBusy(true);

    try {
      await fn(todo, value);
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article
      onDoubleClick={(e) => {
        if (!e.target.closest("[data-action-menu]")) {
          onEdit(todo);
        }
      }}
      className="group flex min-w-0 gap-2.5 border-t border-white/[.065] px-3.5 py-3.5 transition-colors hover:bg-white/[.018] sm:gap-3.5 sm:px-5 sm:py-4"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold sm:px-2.5 sm:py-1 sm:text-xs ${priorityStyle[todo.priority]}`}
          >
            {todo.priority}
          </span>

          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold sm:px-2.5 sm:py-1 sm:text-xs ${statusStyle[todo.status]}`}
          >
            {todo.status}
          </span>
        </div>

        <h3 className="mt-2 line-clamp-2 [overflow-wrap:anywhere] text-sm font-semibold leading-5 text-[#e1e6ef] sm:text-base sm:leading-6">
          {todo.title}
        </h3>

        {todo.description && (
          <p className="mt-1 line-clamp-2 whitespace-pre-wrap [overflow-wrap:anywhere] text-xs leading-5 text-[#a0a9b8] sm:text-sm sm:leading-6">
            {todo.description}
          </p>
        )}

        <p className="mt-2 text-[10px] text-[#858f9f] sm:text-xs">
          Created{" "}
          {new Date(todo.createdAt).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Quick view + action menu */}
      <div className="flex shrink-0 items-start gap-1">
        <button
          type="button"
          aria-label={`View details for ${todo.title}`}
          onClick={() => setShowDetails(true)}
          className="grid h-9 w-9 place-items-center rounded-lg text-[#929dad] transition-colors hover:bg-[#323845] hover:text-[#B9C9CD] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B9C9CD] sm:h-10 sm:w-10"
        >
          <Eye size={18} />
        </button>

        <div
          data-action-menu
          ref={ref}
          className="relative shrink-0"
          onDoubleClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            aria-label={`Actions for ${todo.title}`}
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="grid h-9 w-9 place-items-center rounded-lg text-[#929dad] transition-colors hover:bg-[#323845] hover:text-[#e1e6ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B9C9CD] sm:h-10 sm:w-10"
          >
            <MoreHorizontal size={20} />
          </button>

          {mounted && (
            <div
              ref={menuRef}
              aria-hidden={!open}
              className={`
                absolute z-50 w-56 max-h-[min(420px,calc(100dvh-24px))]
                overflow-y-auto overscroll-contain
                rounded-xl border border-[#454c59]
                bg-[#323845] p-2 shadow-xl shadow-black/25
                transition duration-150 ease-out
                motion-reduce:transition-none
                ${alignLeft ? "left-0" : "right-0"}
                ${
                  placement === "top"
                    ? "bottom-11 origin-bottom-right"
                    : "top-11 origin-top-right"
                }
                ${
                  visible
                    ? "translate-y-0 scale-100 opacity-100"
                    : `pointer-events-none ${
                        placement === "top" ? "translate-y-1" : "-translate-y-1"
                      } scale-95 opacity-0`
                }
              `}
            >
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onEdit(todo);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-[#d8dee9] transition-colors hover:bg-white/[.06]"
              >
                <Pencil size={15} className="text-[#a0a9b8]" />
                Edit todo
              </button>

              <label
                className="block px-3 pt-2 text-xs font-semibold text-[#a0a9b8]"
                htmlFor={`status-${todo._id}`}
              >
                Change status
              </label>

              <select
                disabled={busy}
                id={`status-${todo._id}`}
                value={todo.status}
                onChange={(e) => change(onStatus, e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#454c59] bg-[#222730] px-2 py-2 text-sm text-[#d8dee9] outline-none focus:border-[#B9C9CD]"
              >
                {["Pending", "In Progress", "Done"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>

              <label
                className="block px-3 pt-3 text-xs font-semibold text-[#a0a9b8]"
                htmlFor={`priority-${todo._id}`}
              >
                Change priority
              </label>

              <select
                disabled={busy}
                id={`priority-${todo._id}`}
                value={todo.priority}
                onChange={(e) => change(onPriority, e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#454c59] bg-[#222730] px-2 py-2 text-sm text-[#d8dee9] outline-none focus:border-[#B9C9CD]"
              >
                {["Low", "Medium", "High", "Urgent"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onDelete(todo);
                }}
                className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-rose-300 transition-colors hover:bg-rose-400/[.08]"
              >
                <Trash2 size={15} />
                Delete todo
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Details modal */}
      {showDetails && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#151820]/75 p-3 backdrop-blur-[3px] sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowDetails(false);
          }}
          onDoubleClick={(e) => e.stopPropagation()}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`todo-details-title-${todo._id}`}
            className="flex max-h-[min(88dvh,760px)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#454c59] bg-[#323845] shadow-2xl shadow-black/30"
          >
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-white/[.075] px-4 py-4 sm:px-5">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[.14em] text-[#B9C9CD]">
                  Todo details
                </p>

                <h2
                  id={`todo-details-title-${todo._id}`}
                  className="mt-1.5 [overflow-wrap:anywhere] text-base font-semibold leading-6 text-[#e1e6ef] sm:text-lg"
                >
                  {todo.title}
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close todo details"
                onClick={() => setShowDetails(false)}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[#a0a9b8] transition-colors hover:bg-white/[.06] hover:text-[#e1e6ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B9C9CD]"
              >
                <X size={19} />
              </button>
            </header>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5 sm:py-5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${priorityStyle[todo.priority]}`}
                >
                  {todo.priority} priority
                </span>

                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyle[todo.status]}`}
                >
                  {todo.status}
                </span>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#a0a9b8]">
                  Description
                </h3>

                {todo.description ? (
                  <p className="whitespace-pre-wrap [overflow-wrap:anywhere] text-sm leading-6 text-[#d8dee9]">
                    {todo.description}
                  </p>
                ) : (
                  <p className="text-sm italic text-[#858f9f]">
                    No description added.
                  </p>
                )}
              </div>

              <div className="grid gap-3 border-t border-white/[.075] pt-4 text-xs text-[#c7cbd1] sm:grid-cols-2">
                <div className="flex min-w-0 items-start gap-2">
                  <CalendarDays
                    size={15}
                    className="mt-0.5 shrink-0 text-[#bac1ce]"
                  />

                  <div className="min-w-0">
                    <p className="font-medium text-[#c3cad6]">Created</p>
                    <p className="mt-0.5 break-words">
                      {todo.createdAt
                        ? new Date(todo.createdAt).toLocaleString()
                        : "Not available"}
                    </p>
                  </div>
                </div>

                <div className="flex min-w-0 items-start gap-2">
                  <Clock3
                    size={15}
                    className="mt-0.5 shrink-0 text-[#858f9f]"
                  />

                  <div className="min-w-0">
                    <p className="font-medium text-[#c3cad6]">Last updated</p>
                    <p className="mt-0.5 break-words">
                      {todo.updatedAt
                        ? new Date(todo.updatedAt).toLocaleString()
                        : "Not available"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <footer className="flex shrink-0 justify-end gap-2 border-t border-white/[.075] px-4 py-3 sm:px-5">
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                className="inline-flex min-h-9 items-center justify-center rounded-lg border border-[#596272] px-3.5 py-2 text-sm font-medium text-[#d8dee9] transition-colors hover:bg-white/[.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B9C9CD]"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowDetails(false);
                  onEdit(todo);
                }}
                className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-[#B9C9CD]/20 bg-[#B9C9CD] px-3.5 py-2 text-sm font-semibold text-[#263238] hover:bg-[#D0DADD] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B9C9CD]"
              >
                <Pencil size={14} />
                Edit todo
              </button>
            </footer>
          </section>
        </div>
      )}
    </article>
  );
}
