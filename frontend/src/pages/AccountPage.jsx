import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { BookOpen, KeyRound, ShieldCheck } from "lucide-react";

import {
  changePassword,
  generateRecoveryCode,
} from "../features/auth/authSlice";

import { passwordError } from "../utils/password";
import {
  Field,
  PasswordInput,
  buttonClass,
  secondaryClass,
  Spinner,
} from "../components/common/Controls";

import Header from "../components/layout/Header";
import RecoveryCodeDisplay from "../components/auth/RecoveryCodeDisplay";

const cardClass =
  "rounded-2xl border border-white/[.075] bg-[#292e38] p-5 shadow-sm shadow-black/[.06] sm:p-6";

const iconBoxClass =
  "grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-violet-400/15 bg-violet-400/[.09] text-violet-300";

const headingClass = "text-base font-semibold text-[#e1e6ef]";

const descriptionClass = "mt-1 text-sm leading-6 text-[#a0a9b8]";

export default function AccountPage() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();

  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const [confirm, setConfirm] = useState("");

  const [recoveryPassword, setRecoveryPassword] = useState("");
  const [code, setCode] = useState("");

  const [busy, setBusy] = useState(false);
  const [recoveryBusy, setRecoveryBusy] = useState(false);

  const [error, setError] = useState("");
  const [recoveryError, setRecoveryError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");

    const validationError = passwordError(newPassword);

    if (validationError) {
      setError(validationError);
      return;
    }

    if (newPassword !== confirm) {
      setError("New passwords do not match.");
      return;
    }

    setBusy(true);

    try {
      const result = await dispatch(
        changePassword({
          currentPassword,
          newPassword,
          confirmPassword: confirm,
        }),
      ).unwrap();

      setCurrent("");
      setNew("");
      setConfirm("");

      toast.success(result.message);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  async function generate(e) {
    e.preventDefault();
    setRecoveryError("");
    setRecoveryBusy(true);

    try {
      const result = await dispatch(
        generateRecoveryCode(recoveryPassword),
      ).unwrap();

      setRecoveryPassword("");
      setCode(result.recoveryCode);
    } catch (e) {
      setRecoveryError(e);
    } finally {
      setRecoveryBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#e6edf3]">
      <Header />

      <main className="mx-auto max-w-5xl px-4 pb-14 pt-8 sm:px-6">
        {/* Page heading */}
        <div className="border-b border-[#30363d] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
            Workspace / Settings
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Account & security
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#8b949e]">
            Manage your sign-in details and keep your account protected.
          </p>
        </div>

        <div className="mt-7 grid items-start gap-5 lg:grid-cols-[0.8fr_1.2fr]">
          {/* Sidebar */}
          <aside className="space-y-4">
            <section className={cardClass}>
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#30363d] bg-[#21262d] text-lg font-semibold text-violet-300">
                  {user.username.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#8b949e]">
                    Signed in as
                  </p>

                  <p className="mt-1 break-all text-sm font-semibold text-[#e6edf3]">
                    {user.username}
                  </p>
                </div>
              </div>
            </section>

            <Link
              to="/guide#account"
              className="group flex items-center gap-3 rounded-2xl border border-[#30363d] bg-[#161b22] p-4 text-sm font-medium text-[#c9d1d9] transition-colors hover:border-violet-400/40 hover:bg-[#21262d]"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#21262d] text-violet-300">
                <BookOpen size={17} />
              </span>

              <span className="flex-1">Read the account guide</span>

              <span className="text-[#6e7681] transition-colors group-hover:text-violet-300">
                →
              </span>
            </Link>
          </aside>

          {/* Main settings */}
          <div className="space-y-5">
            {/* Change password */}
            <section className={cardClass}>
              <div className="flex items-center gap-3">
                <div className={iconBoxClass}>
                  <ShieldCheck size={19} />
                </div>

                <div>
                  <h2 className={headingClass}>Change password</h2>
                  <p className={descriptionClass}>
                    Other sessions will be signed out.
                  </p>
                </div>
              </div>

              <div className="my-5 border-t border-[#30363d]" />

              <form onSubmit={submit} className="space-y-4">
                <Field label="Current password" id="current">
                  <PasswordInput
                    id="current"
                    value={currentPassword}
                    onChange={(e) => setCurrent(e.target.value)}
                  />
                </Field>

                <Field
                  label="New password"
                  id="new"
                  hint="At least 6 characters."
                >
                  <PasswordInput
                    id="new"
                    value={newPassword}
                    onChange={(e) => setNew(e.target.value)}
                    autoComplete="new-password"
                  />
                </Field>

                <Field label="Confirm new password" id="confirm">
                  <PasswordInput
                    id="confirm"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    autoComplete="new-password"
                  />
                </Field>

                {error && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#f85149]/25 bg-[#f85149]/10 px-3 py-2.5 text-sm text-[#ff7b72]"
                  >
                    {error}
                  </p>
                )}

                <div className="pt-1">
                  <button type="submit" disabled={busy} className={buttonClass}>
                    {busy && <Spinner />}
                    Update password
                  </button>
                </div>
              </form>
            </section>

            {/* Recovery code */}
            <section className={cardClass}>
              {code ? (
                <RecoveryCodeDisplay
                  code={code}
                  onDone={() => setCode("")}
                  buttonLabel="Done"
                />
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <div className={iconBoxClass}>
                      <KeyRound size={19} />
                    </div>

                    <div>
                      <h2 className={headingClass}>Recovery code</h2>
                      <p className={descriptionClass}>
                        Replace a lost or used recovery code.
                      </p>
                    </div>
                  </div>

                  <div className="my-5 border-t border-[#30363d]" />

                  <p className="text-sm leading-6 text-[#8b949e]">
                    Your old code stops working as soon as a new one is
                    generated. The new code is shown only once. Keep it
                    somewhere safe.
                  </p>

                  <form onSubmit={generate} className="mt-5 space-y-4">
                    <Field label="Current password" id="recovery-current">
                      <PasswordInput
                        id="recovery-current"
                        value={recoveryPassword}
                        onChange={(e) => setRecoveryPassword(e.target.value)}
                      />
                    </Field>

                    {recoveryError && (
                      <p
                        role="alert"
                        className="rounded-lg border border-[#f85149]/25 bg-[#f85149]/10 px-3 py-2.5 text-sm text-[#ff7b72]"
                      >
                        {recoveryError}
                      </p>
                    )}

                    <div className="pt-1">
                      <button
                        type="submit"
                        disabled={recoveryBusy}
                        className={secondaryClass}
                      >
                        {recoveryBusy ? <Spinner /> : <KeyRound size={16} />}
                        Generate new recovery code
                      </button>
                    </div>
                  </form>
                </>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
