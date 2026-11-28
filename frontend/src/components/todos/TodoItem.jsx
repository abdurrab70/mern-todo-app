import { useEffect, useRef, useState } from "react";
import { usePresence } from "../../hooks/usePresence";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

const priorityStyle = {
  Low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  Medium: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  High: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  Urgent: "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
};

const statusStyle = {
  Pending: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  "In Progress": "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  Done: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
};

export default function TodoItem({
  todo,
  onEdit,
  onDelete,
  onStatus,
  onPriority,
}) {
  const [open, setOpen] = useState(false);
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
      className="group flex min-w-0 gap-3 border-t border-slate-100 px-4 py-3 transition hover:bg-slate-50/70 sm:px-6 dark:border-slate-800 dark:hover:bg-slate-800/40"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {/* <span className="text-xs font-semibold tracking-wide text-moss">
            {todo.serialId}
          </span> */}

          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${priorityStyle[todo.priority]}`}
          >
            {todo.priority}
          </span>

          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle[todo.status]}`}
          >
            {todo.status}
          </span>
        </div>

        <h3 className="mt-2 break-words text-base font-semibold text-slate-800 dark:text-slate-100">
          {todo.title}
        </h3>

        {todo.description && (
          <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-500 dark:text-slate-400">
            {todo.description}
          </p>
        )}

        <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
          Created{" "}
          {new Date(todo.createdAt).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Action menu */}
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
          className="grid h-10 w-10 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-moss dark:hover:bg-slate-800"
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
              rounded-xl border border-slate-700
              bg-[#20202e] p-2 shadow-xl
              transition duration-150 ease-out
              motion-reduce:transition-none
              ${alignLeft ? "right-0" : "right-0"}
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
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-slate-200 hover:bg-slate-800"
            >
              <Pencil size={15} />
              Edit todo
            </button>

            <label
              className="block px-3 pt-2 text-xs font-semibold text-slate-400"
              htmlFor={`status-${todo._id}`}
            >
              Change status
            </label>

            <select
              disabled={busy}
              id={`status-${todo._id}`}
              value={todo.status}
              onChange={(e) => change(onStatus, e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-2 py-2 text-sm text-slate-100"
            >
              {["Pending", "In Progress", "Done"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>

            <label
              className="block px-3 pt-3 text-xs font-semibold text-slate-400"
              htmlFor={`priority-${todo._id}`}
            >
              Change priority
            </label>

            <select
              disabled={busy}
              id={`priority-${todo._id}`}
              value={todo.priority}
              onChange={(e) => change(onPriority, e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-2 py-2 text-sm text-slate-100"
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
              className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-rose-300 hover:bg-slate-800"
            >
              <Trash2 size={15} />
              Delete todo
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
