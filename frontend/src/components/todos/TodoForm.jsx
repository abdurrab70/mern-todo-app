import { useEffect, useRef, useState } from "react";
import { Plus, Check, X } from "lucide-react";
import {
  Field,
  inputClass,
  buttonClass,
  secondaryClass,
  Spinner,
} from "../common/Controls";

const blank = {
  title: "",
  description: "",
  priority: "Medium",
  status: "Pending",
};

export default function TodoForm({ editing, onCancel, onSave, busy }) {
  const [values, setValues] = useState(blank);
  const input = useRef(null);

  useEffect(() => {
    if (editing) {
      setValues({
        title: editing.title,
        description: editing.description || "",
        priority: editing.priority,
        status: editing.status,
      });
      input.current?.focus();
    } else {
      setValues(blank);
    }
  }, [editing]);

  const change = (key) => (e) =>
    setValues((current) => ({ ...current, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();

    if (!values.title.trim()) {
      input.current?.focus();
      return;
    }

    const saved = await onSave({
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
    });

    if (saved) setValues(blank);
  }

  return (
    <section
      id="todo-form"
      className="scroll-mt-3 rounded-xl border border-white/[.08] bg-[#1c2633] p-3 shadow-sm sm:p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100 sm:text-base">
            {editing ? `Edit ${editing.serialId}` : "Add a todo"}
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">
            Keep your next task clear and organized.
          </p>
        </div>

        {editing && (
          <button
            type="button"
            onClick={onCancel}
            className={`${secondaryClass} !min-h-8 !px-2 !py-1`}
          >
            <X size={14} />
            Cancel
          </button>
        )}
      </div>

      <form
        onSubmit={submit}
        className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-12 lg:items-end"
      >
        <div className="col-span-2 lg:col-span-3">
          <Field label="Title" id="todo-title">
            <input
              ref={input}
              id="todo-title"
              className={inputClass}
              value={values.title}
              onChange={change("title")}
              placeholder="What needs doing?"
              maxLength={160}
              required
            />
          </Field>
        </div>

        <div className="col-span-2 lg:col-span-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="todo-description"
              className="block text-sm font-medium text-slate-300"
            >
              Description
            </label>

            <textarea
              id="todo-description"
              className={`${inputClass} h-10 min-h-10 resize-none`}
              rows={1}
              maxLength={2000}
              placeholder="Optional details"
              value={values.description}
              onChange={change("description")}
            />
          </div>
        </div>

        <div className="min-w-0 lg:col-span-2">
          <Field label="Priority" id="todo-priority">
            <select
              id="todo-priority"
              className={inputClass}
              value={values.priority}
              onChange={change("priority")}
            >
              {["Low", "Medium", "High", "Urgent"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="min-w-0 lg:col-span-2">
          <Field label="Status" id="todo-status">
            <select
              id="todo-status"
              className={inputClass}
              value={values.status}
              onChange={change("status")}
            >
              {["Pending", "In Progress", "Done"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="col-span-2 lg:col-span-2">
          <button
            type="submit"
            disabled={busy}
            aria-label={editing ? "Update todo" : "Create todo"}
            className={`${buttonClass} w-full !min-h-10`}
          >
            {busy ? (
              <Spinner />
            ) : editing ? (
              <Check size={17} />
            ) : (
              <Plus size={17} />
            )}
            <span>{editing ? "Update todo" : "Create todo"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
