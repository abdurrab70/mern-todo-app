import { useState } from "react";
import { Check, Copy, KeyRound, ShieldAlert } from "lucide-react";
import { buttonClass, secondaryClass } from "../common/Controls";

export default function RecoveryCodeDisplay({
  code,
  onDone,
  buttonLabel = "I saved my code",
}) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function copy() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }

      await navigator.clipboard.writeText(code);
      setCopied(true);
      setError("");
    } catch {
      setError("Could not copy automatically. Select and copy the code below.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-400/10 text-violet-300">
        <KeyRound size={22} />
      </div>

      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[#e1e6ef]">
          Save your recovery code
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#a0a9b8]">
          This code is shown only once. Store it in a password manager or
          another secure place.
        </p>
      </div>

      <div className="rounded-xl border border-violet-400/25 bg-violet-400/[.08] p-4">
        <p className="text-xs font-semibold uppercase tracking-[.16em] text-violet-300">
          Your private recovery code
        </p>

        <code className="mt-3 block select-all break-all font-mono text-sm font-semibold leading-6 text-[#e1e6ef]">
          {code}
        </code>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/[.07] p-4 text-sm leading-6 text-[#e5c58c]">
        <ShieldAlert size={18} className="mt-1 shrink-0 text-[#e5b567]" />

        <p>
          Anyone with your username and this code can reset your password. Do
          not share it. After use, create a new one in account settings.
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-rose-300">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={copy} className={secondaryClass}>
          {copied ? <Check size={17} /> : <Copy size={17} />}
          {copied ? "Copied" : "Copy recovery code"}
        </button>

        <button type="button" onClick={onDone} className={buttonClass}>
          {buttonLabel}
        </button>
      </div>
    </div>
  );
}
