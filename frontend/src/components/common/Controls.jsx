import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useState } from "react";

export const inputClass =
  "min-h-10 w-full rounded-lg !border-[1px] !border-[#B9C9CD]/15 rounded-lg bg-[#222730] px-3 py-2 text-sm text-[#D8DEE9] outline-none transition-colors duration-200 placeholder:text-[#7E899A] hover:!border-[#B9C9CD]/30 focus:!border-[#B9C9CD]/45 focus:!ring-1 focus:!ring-[#B9C9CD]/10 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none";
  export const buttonClass =
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#B9C9CD]/20 bg-[#B9C9CD] px-4 py-2 text-sm font-semibold text-[#263238] outline-none transition-colors duration-200 hover:bg-[#D0DADD] active:bg-[#91CCD9] focus-visible:ring-1 focus-visible:ring-[#B9C9CD]/40 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

    export const secondaryClass =
      "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#B9C9CD]/10 bg-[#323845] px-3.5 py-2 text-sm font-medium text-[#D8DEE9] outline-none transition-colors duration-200 hover:border-[#B9C9CD]/25 hover:bg-[#3A4250] hover:text-[#D0DADD] focus-visible:ring-1 focus-visible:ring-[#B9C9CD]/25 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
export function Field({ label, id, children, hint }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#C3CAD6]">
        {label}
      </label>

      {children}

      {hint && <p className="text-xs leading-5 text-[#929DAD]">{hint}</p>}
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
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-[#929DAD] outline-none transition-colors hover:text-[#B9C9CD] focus-visible:text-[#B9C9CD] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#B9C9CD]/40 motion-reduce:transition-none"
      >
        {shown ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

export function Spinner() {
  return (
    <LoaderCircle
      className="animate-spin text-[#263238] motion-reduce:animate-none"
      size={18}
      aria-hidden="true"
    />
  );
}
