import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, KeyRound, ShieldCheck } from "lucide-react";

import {
  forgotPassword,
  resetPassword,
  verifyRecoveryPhone,
  resetPasswordWithPhone,
  forceSignedOut,
} from "../features/auth/authSlice";
import { resetTodos } from "../features/todos/todoSlice";
import { passwordError } from "../utils/password";
import { Field, PasswordInput, inputClass, Spinner } from "../components/common/Controls";

export default function ForgotPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [maskedPhone, setMaskedPhone] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [useRecoveryCode, setUseRecoveryCode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (step === 3 || useRecoveryCode) {
      const validationError = passwordError(newPassword);
      if (validationError) return setError(validationError);
      if (newPassword !== confirm) return setError("Passwords do not match.");
    }
    setBusy(true);
    try {
      if (useRecoveryCode) {
        const result = await dispatch(resetPassword({ username: username.trim() || undefined, recoveryCode, newPassword, confirmPassword: confirm })).unwrap();
        setRecoveryCode("");
        setNewPassword("");
        setConfirm("");
        dispatch(forceSignedOut());
        dispatch(resetTodos());
        navigate("/login", { replace: true, state: { message: result.message } });
      } else if (step === 1) {
        const result = await dispatch(forgotPassword(username)).unwrap();
        setMaskedPhone(result.maskedPhone);
        setStep(2);
      } else if (step === 2) {
        const result = await dispatch(verifyRecoveryPhone({ username, phoneNumber })).unwrap();
        setResetToken(result.resetToken);
        setPhoneNumber("");
        setStep(3);
      } else {
        const result = await dispatch(resetPasswordWithPhone({ resetToken, newPassword, confirmPassword: confirm })).unwrap();
        setResetToken("");
        setNewPassword("");
        setConfirm("");
        dispatch(forceSignedOut());
        dispatch(resetTodos());
        navigate("/login", { replace: true, state: { message: result.message } });
      }
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#22262e] px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-white/[.08] bg-[#292e38] p-6 text-[#d8dee9] shadow-xl shadow-black/10 sm:p-9">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#8b949e] transition-colors hover:text-[#B9C9CD]"
        >
          <ArrowLeft size={16} /> Back to sign in
        </Link>
        <div className="mx-auto mt-8 grid h-12 w-12 place-items-center rounded-xl border border-[#B9C9CD]/10 bg-[#B9C9CD]/10 text-[#B9C9CD]">
          {step === 3 ? <ShieldCheck size={22} /> : <KeyRound size={22} />}
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[.17em] text-[#B9C9CD] text-center">
          Account recovery
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#e6edf3] text-center">
          {useRecoveryCode
            ? "Use your recovery code."
            : step === 1
              ? "Find your account."
              : step === 2
                ? "Verify your phone."
                : "Set a new password."}
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#8b949e] text-center">
          {useRecoveryCode
            ? "Enter the recovery code you saved when creating your account, then choose a new password."
            : step === 1
              ? "Enter your username to find the recovery phone number linked to your account."
              : step === 2
                ? `Enter the full phone number matching ${maskedPhone}.`
                : "Choose a new password for your account."}
        </p>
        <form onSubmit={submit} className="mt-7 space-y-5">
          {step === 1 && (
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
          )}
          {useRecoveryCode && (
            <Field label="Username (optional)" id="recover-username">
              <input
                id="recover-username"
                className={inputClass}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                maxLength={32}
                placeholder="Leave blank to use recovery code only"
              />
            </Field>
          )}
          {step === 2 && !useRecoveryCode && (
            <Field
              label="Recovery phone number"
              id="recovery-phone"
              hint="Include your country code if you used one when saving it."
            >
              <input
                id="recovery-phone"
                type="tel"
                className={inputClass}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                autoComplete="tel"
                placeholder="+8801XXXXXXXXX"
                required
              />
            </Field>
          )}
          {useRecoveryCode && (
            <Field label="Recovery code" id="recovery-code">
              <input
                id="recovery-code"
                className={inputClass}
                value={recoveryCode}
                onChange={(e) => setRecoveryCode(e.target.value.trim())}
                autoComplete="off"
                spellCheck={false}
                required
              />
            </Field>
          )}
          {(step === 3 || useRecoveryCode) && (
            <>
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
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-300"
            >
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#B9C9CD]/20 bg-[#B9C9CD] px-4 py-3 text-sm font-semibold text-[#263238] transition-colors hover:bg-[#D0DADD] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? <Spinner /> : <ArrowRight size={17} />}
            {useRecoveryCode
              ? "Reset password"
              : step === 1
                ? "Continue"
                : step === 2
                  ? "Verify phone number"
                  : "Reset password"}
          </button>
          {step > 1 && (
            <button
              type="button"
              onClick={() => {
                setStep(useRecoveryCode ? 1 : step - 1);
                setUseRecoveryCode(false);
                setError("");
                setResetToken("");
                setRecoveryCode("");
              }}
              className="w-full text-sm font-medium text-[#8b949e] transition-colors hover:text-[#B9C9CD]"
            >
              Go back
            </button>
          )}
          {step === 1 && !useRecoveryCode && (
            <button
              type="button"
              onClick={() => {
                setUseRecoveryCode(true);
                setStep(2);
                setError("");
              }}
              className="w-full text-sm font-medium text-[#8b949e] transition-colors hover:text-[#B9C9CD]"
            >
              Use recovery code instead
            </button>
          )}
        </form>
        <div className="mt-7 border-t border-[#30363d] pt-5">
          <p className="text-center text-xs leading-5 text-[#6e7681]">
            Recovery is limited to 2 attempts every 5 minutes per step.
          </p>
        </div>
      </section>
    </main>
  );
}
