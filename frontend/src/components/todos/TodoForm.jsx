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

export default function TodoForm({
  editing,
  onCancel,
  onSave,
  busy,
  idPrefix = "todo",
  modal = false,
}) {
  const [values, setValues] = useState(blank);
  const [descriptionFocused, setDescriptionFocused] = useState(false);
  const input = useRef(null);

  const ids = {
    form: `${idPrefix}-form`,
    title: `${idPrefix}-title`,
    description: `${idPrefix}-description`,
    priority: `${idPrefix}-priority`,
    status: `${idPrefix}-status`,
  };

  useEffect(() => {
    if (editing) {
      const description = editing.description || "";

      setValues({
        title: editing.title,
        description,
        priority: editing.priority,
        status: editing.status,
      });

      setDescriptionFocused(false);
      input.current?.focus();
    } else {
      setValues(blank);
      setDescriptionFocused(false);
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

    if (saved) {
      setValues(blank);
      setDescriptionFocused(false);
    }
  }

  const fieldClass = `${inputClass} !h-10 !min-h-10 !border-0 !bg-[#323845] !text-[#D8DEE9] !shadow-none !outline-none focus:!border-0 focus:!ring-0 focus:!outline-none focus:!bg-[#38414F] placeholder:!text-[#858F9F]`;

  const wrapperClass = "flex min-w-0 flex-col justify-end";

  return (
    <section
      id={ids.form}
      className={
        modal
          ? "bg-transparent p-0"
          : "scroll-mt-4 rounded-xl border border-white/[.075] bg-[#292e38] p-3.5 shadow-sm shadow-black/[.06] sm:p-5"
      }
    >
      {/* Desktop heading only */}
      {!modal && (
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#B9C9CD]/[.07] text-[#B9C9CD]">
                {editing ? <Check size={16} /> : <Plus size={17} />}
              </span>

              <h2
                id={`${idPrefix}-heading`}
                className="text-sm font-semibold text-[#D8DEE9] sm:text-base"
              >
                {editing ? "Edit todo" : "Add a todo"}
              </h2>
            </div>

            <p className="mt-1.5 text-[11px] text-[#A0A9B8] sm:text-xs">
              {editing
                ? "Update the details of your task."
                : "Keep your next task and details organized."}
            </p>
          </div>

          {editing && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              className={`${secondaryClass} !min-h-8 shrink-0 !border-0 !bg-[#323845] !px-2.5 !py-1 !text-[#D8DEE9] hover:!bg-[#3A4351] disabled:opacity-50`}
            >
              <X size={14} />
              Cancel
            </button>
          )}
        </div>
      )}

      <form
        onSubmit={submit}
        className={`${modal ? "mt-0" : "mt-4"} grid grid-cols-6 items-end gap-3 sm:gap-3.5 lg:grid-cols-12`}
      >
        {/* Title */}
        <div className="col-span-6 flex min-w-0 flex-col lg:col-span-3">
          <label
            htmlFor={ids.title}
            className="mb-1.5 text-sm font-medium text-[#C3CAD6]"
          >
            Title
          </label>

          <input
            ref={input}
            id={ids.title}
            className={fieldClass}
            value={values.title}
            onChange={change("title")}
            placeholder="What needs doing?"
            maxLength={160}
            required
          />
        </div>

        {/* Description */}
        <div className="col-span-6 flex min-w-0 flex-col lg:col-span-3">
          <label
            htmlFor={ids.description}
            className="mb-1.5 text-sm font-medium text-[#C3CAD6]"
          >
            Description
          </label>

          <textarea
            id={ids.description}
            rows={1}
            maxLength={2000}
            placeholder="Optional details"
            value={values.description}
            onChange={change("description")}
            onFocus={() => setDescriptionFocused(true)}
            onBlur={() => setDescriptionFocused(false)}
            className={`${fieldClass} resize-y overflow-y-auto !leading-5 ${
              descriptionFocused ? "!h-24 !min-h-24" : "!h-10 !min-h-10"
            }`}
          />
        </div>

        {/* Priority */}
        <div className={`col-span-2 lg:col-span-2 ${wrapperClass}`}>
          <Field label="Priority" id={ids.priority}>
            <select
              id={ids.priority}
              className={fieldClass}
              value={values.priority}
              onChange={change("priority")}
            >
              {["Low", "Medium", "High", "Urgent"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
        </div>

        {/* Status */}
        <div className={`col-span-2 lg:col-span-2 ${wrapperClass}`}>
          <Field label="Status" id={ids.status}>
            <select
              id={ids.status}
              className={fieldClass}
              value={values.status}
              onChange={change("status")}
            >
              {["Pending", "In Progress", "Done"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
        </div>

        {/* Create / Update */}
        <div className={`col-span-2 lg:col-span-2 ${wrapperClass}`}>
          <button
            type="submit"
            disabled={busy}
            aria-label={editing ? "Update todo" : "Create todo"}
            className={`${buttonClass} !h-10 !min-h-10 w-full !border-0 !bg-[#B9C9CD] !text-[#263238] !shadow-none transition-colors hover:!bg-[#D0DADD] disabled:!cursor-not-allowed disabled:!bg-[#B9C9CD]/50`}
          >
            {busy ? (
              <Spinner />
            ) : editing ? (
              <Check size={17} />
            ) : (
              <Plus size={17} />
            )}

            <span>{editing ? "Update" : "Create"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
