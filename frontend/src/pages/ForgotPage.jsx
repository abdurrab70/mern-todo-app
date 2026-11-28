import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, KeyRound } from "lucide-react";

import {
  forgotPassword,
  resetPassword,
  forceSignedOut,
} from "../features/auth/authSlice";

import { resetTodos } from "../features/todos/todoSlice";
import { passwordError } from "../utils/password";

import {
  Field,
  PasswordInput,
  inputClass,
  Spinner,
} from "../components/common/Controls";

export default function ForgotPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");

    if (step === 2 && passwordError(newPassword)) {
      setError(passwordError(newPassword));
      return;
    }

    if (step === 2 && newPassword !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);

    try {
      if (step === 1) {
        await dispatch(forgotPassword(username)).unwrap();
        setStep(2);
      } else {
        const result = await dispatch(
          resetPassword({
            username,
            recoveryCode: code,
            newPassword,
            confirmPassword: confirm,
          }),
        ).unwrap();

        setCode("");
        setNewPassword("");
        setConfirm("");

        dispatch(forceSignedOut());
        dispatch(resetTodos());

        navigate("/login", {
          replace: true,
          state: { message: result.message },
        });
      }
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0d1117] px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-[#30363d] bg-[#161b22] p-6 text-[#e6edf3] shadow-xl shadow-black/10 sm:p-9">
        {/* Back Navigation */}
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#8b949e] transition-colors hover:text-violet-400"
        >
          <ArrowLeft size={16} />
          Back to sign in
        </Link>

        {/* Page Icon */}
        <div className="mt-8 grid h-12 w-12 place-items-center rounded-xl border border-violet-400/10 bg-violet-400/10 text-violet-400">
          <KeyRound size={22} />
        </div>

        {/* Heading */}
        <p className="mt-5 text-xs font-bold uppercase tracking-[.17em] text-violet-400">
          Account recovery
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#e6edf3]">
          {step === 1 ? "Get back to your work." : "Set a new password."}
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#8b949e]">
          {step === 1
            ? "Start with your username. You will also need the recovery code you saved."
            : `Enter the recovery code for ${username}. Each code can be used only once.`}
        </p>

        {/* Recovery Form */}
        <form onSubmit={submit} className="mt-7 space-y-5">
          {step === 1 ? (
            <Field label="Username" id="recover-username">
              <input
                id="recover-username"
                className={inputClass}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                minLength={3}
                maxLength={32}
                required
              />
            </Field>
          ) : (
            <>
              <Field label="Recovery code" id="recovery-code">
                <input
                  id="recovery-code"
                  className={inputClass}
                  value={code}
                  onChange={(e) => setCode(e.target.value.trim())}
                  autoComplete="off"
                  spellCheck={false}
                  required
                />
              </Field>

              <Field
                label="New password"
                id="new-password"
                hint="At least 6 characters."
              >
                <PasswordInput
                  id="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </Field>

              <Field label="Confirm new password" id="confirm-password">
                <PasswordInput
                  id="confirm-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                />
              </Field>
            </>
          )}

          {/* Error Message */}
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-300"
            >
              {error}
            </p>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-violet-400/20 bg-violet-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? <Spinner /> : <ArrowRight size={17} />}

            {step === 1 ? "Continue" : "Reset password"}
          </button>

          {/* Change Username */}
          {step === 2 && (
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setError("");
                setCode("");
              }}
              className="w-full text-sm font-medium text-[#8b949e] transition-colors hover:text-violet-400"
            >
              Use a different username
            </button>
          )}
        </form>

        {/* Footer */}
        <div className="mt-7 border-t border-[#30363d] pt-5">
          <p className="text-center text-xs leading-5 text-[#6e7681]">
            Keep your recovery code private and store it somewhere secure.
          </p>
        </div>
      </section>
    </main>
  );
}
