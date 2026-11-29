import { useEffect, useRef } from "react";
import { buttonClass, secondaryClass, Spinner } from "./Controls";
import { usePresence } from "../../hooks/usePresence";

export default function ConfirmDialog({ todo, onCancel, onConfirm, busy }) {
  const cancelRef = useRef(null);
  const lastTodo = useRef(todo);
  const previousFocus = useRef(null);

  if (todo) lastTodo.current = todo;

  const open = !!todo;
  const { mounted, visible } = usePresence(open);

  useEffect(() => {
    if (!open) return;

    previousFocus.current = document.activeElement;
    cancelRef.current?.focus();

    const key = (e) => {
      if (e.key === "Escape" && !busy) onCancel();

      if (e.key === "Tab") {
        const nodes = Array.from(
          document.querySelectorAll("[data-dialog] button:not([disabled])"),
        );

        if (!nodes.length) return;

        if (e.shiftKey && document.activeElement === nodes[0]) {
          e.preventDefault();
          nodes.at(-1).focus();
        } else if (!e.shiftKey && document.activeElement === nodes.at(-1)) {
          e.preventDefault();
          nodes[0].focus();
        }
      }
    };

    document.addEventListener("keydown", key);

    return () => {
      document.removeEventListener("keydown", key);
      previousFocus.current?.focus?.();
    };
  }, [open, busy, onCancel]);

  if (!mounted || !lastTodo.current) return null;

  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#151820]/75 p-4 backdrop-blur-[2px] transition-opacity duration-150 motion-reduce:transition-none ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel();
      }}
    >
      <section
        data-dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        className={`w-full max-w-md rounded-2xl border border-[#454c59] bg-[#323845] p-5 shadow-2xl shadow-black/25 transition duration-150 ease-out motion-reduce:transition-none sm:p-6 ${
          visible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        <h2 id="delete-title" className="text-xl font-semibold text-[#e1e6ef]">
          Delete this todo?
        </h2>

        <p className="mt-3 break-words text-sm leading-6 text-[#a0a9b8]">
          <span className="font-semibold text-[#e1e6ef]">
            {lastTodo.current.title}
          </span>{" "}
          will be permanently deleted. This cannot be undone.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            ref={cancelRef}
            type="button"
            disabled={busy}
            onClick={onCancel}
            className={secondaryClass}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`${buttonClass} !border-rose-400/20 !bg-rose-500 !text-white hover:!bg-rose-400`}
          >
            {busy && <Spinner />}
            Delete todo
          </button>
        </div>
      </section>
    </div>
  );
}
