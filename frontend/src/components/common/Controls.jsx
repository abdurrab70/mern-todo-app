import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useState } from "react";

export const inputClass =
  "min-h-10 w-full rounded-lg border border-[#454c59] bg-[#222730] px-3 py-2 text-sm text-[#d8dee9] outline-none transition-colors duration-150 placeholder:text-[#7e899a] hover:border-[#596272] focus:border-violet-400 focus:ring-2 focus:ring-violet-400/15 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none";

export const buttonClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-violet-400/20 bg-violet-500 px-4 py-2 text-sm font-semibold text-[#171521] transition-colors duration-150 hover:bg-violet-400 active:bg-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const secondaryClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#454c59] bg-[#323845] px-3.5 py-2 text-sm font-medium text-[#d8dee9] transition-colors duration-150 hover:border-[#596272] hover:bg-[#3a4250] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export function Field({ label, id, children, hint }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#c3cad6]">
        {label}
      </label>

      {children}

      {hint && <p className="text-xs leading-5 text-[#929dad]">{hint}</p>}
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
        onClick={() => setShown((current) => !current)}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#929dad] transition-colors hover:text-violet-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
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
