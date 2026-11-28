import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useState } from "react";
export const inputClass =
  "min-h-10 w-full rounded-lg border border-slate-700/80 bg-[#191926] px-3 py-2 text-sm text-slate-100 outline-none transition-colors duration-150 placeholder:text-slate-500 hover:border-slate-600 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 motion-reduce:transition-none";
export const buttonClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition duration-150 hover:bg-violet-500 active:scale-[.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100";
export const secondaryClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#20202e] px-3.5 py-2 text-sm font-medium text-slate-200 transition duration-150 hover:border-slate-600 hover:bg-[#292939] active:scale-[.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100";
export function Field({ label, id, children, hint }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-300">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs leading-5 text-slate-400">{hint}</p>}
    </div>
  );
}
export function PasswordInput({
  id,
  value,
  onChange,
  autoComplete = "current-password",
}) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        value={value}
        onChange={onChange}
        type={shown ? "text" : "password"}
        autoComplete={autoComplete}
        required
        className={`${inputClass} pr-12`}
      />
      <button
        type="button"
        aria-label={shown ? "Hide password" : "Show password"}
        onClick={() => setShown(!shown)}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 transition-colors hover:text-violet-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
      >
        {shown ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}
export function Spinner() {
  return (
    <LoaderCircle
      className="animate-spin motion-reduce:animate-none"
      size={18}
      aria-hidden="true"
    />
  );
}
