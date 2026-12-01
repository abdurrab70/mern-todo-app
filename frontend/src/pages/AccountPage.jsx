import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { BookOpen, KeyRound, ShieldCheck, MonitorSmartphone, LogOut, Trash2, MessageSquareWarning, Phone, LockKeyhole, UserRound } from "lucide-react";

import {
  changePassword,
  generateRecoveryCode,
  saveRecoveryPhone,
  getRecoveryPhone,
  forceSignedOut,
} from "../features/auth/authSlice";
import { resetTodos } from "../features/todos/todoSlice";
import { api, errorMessage } from "../services/api";

import { passwordError } from "../utils/password";
import {
  Field,
  PasswordInput,
  buttonClass,
  secondaryClass,
  inputClass,
  Spinner,
} from "../components/common/Controls";

import Header from "../components/layout/Header";
import RecoveryCodeDisplay from "../components/auth/RecoveryCodeDisplay";

const cardClass =
  "rounded-2xl border border-white/[.075] bg-[#292e38] p-5 shadow-sm shadow-black/[.06] sm:p-6";

const iconBoxClass =
  "grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#B9C9CD]/15 bg-[#B9C9CD]/[.09] text-[#B9C9CD]";

const headingClass = "text-base font-semibold text-[#e1e6ef]";

const descriptionClass = "mt-1 text-sm leading-6 text-[#a0a9b8]";

export default function AccountPage() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const [confirm, setConfirm] = useState("");

  const [recoveryPassword, setRecoveryPassword] = useState("");
  const [recoveryPhone, setRecoveryPhone] = useState("");
  const [phonePassword, setPhonePassword] = useState("");
  const [phoneBusy, setPhoneBusy] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [savedPhone, setSavedPhone] = useState("");
  const [sessions, setSessions] = useState([]);
  const [sessionBusy, setSessionBusy] = useState(false);
  const [reportCategory, setReportCategory] = useState("Bug Report");
  const [reportSubject, setReportSubject] = useState("");
  const [reportMessage, setReportMessage] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [myReports, setMyReports] = useState([]);
  const [deletePassword, setDeletePassword] = useState("");
  const [activeSection, setActiveSection] = useState("report");
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    dispatch(getRecoveryPhone()).unwrap()
      .then((result) => setSavedPhone(result.maskedPhone || ""))
      .catch(() => {});
  }, [dispatch]);
  useEffect(() => {
    api.get("/auth/sessions").then(({data}) => setSessions(data.items || [])).catch(() => {});
    api.get("/reports/mine").then(({data}) => setMyReports(data.items || [])).catch(() => {});
  }, []);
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


  async function savePhone(e) {
    e.preventDefault();
    setPhoneError("");
    setPhoneBusy(true);
    try {
      const result = await dispatch(saveRecoveryPhone({ phoneNumber: recoveryPhone, currentPassword: phonePassword })).unwrap();
      setSavedPhone(result.maskedPhone);
      setRecoveryPhone("");
      setPhonePassword("");
      toast.success(result.message);
    } catch (err) {
      setPhoneError(err);
    } finally {
      setPhoneBusy(false);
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

  async function logoutOthers() {
    setSessionBusy(true);
    try { await api.post("/auth/sessions/logout-others"); const {data}=await api.get("/auth/sessions"); setSessions(data.items || []); toast.success("All other devices have been signed out."); }
    catch(e) { toast.error(errorMessage(e)); } finally { setSessionBusy(false); }
  }

  async function submitReport(e) {
    e.preventDefault(); setReportBusy(true);
    try { await api.post("/reports", { category: reportCategory, subject: reportSubject, message: reportMessage }); setReportSubject(""); setReportMessage(""); const {data}=await api.get("/reports/mine"); setMyReports(data.items || []); toast.success("Your report has been submitted."); }
    catch(e) { toast.error(errorMessage(e)); } finally { setReportBusy(false); }
  }

  async function deleteAccount(e) {
    e.preventDefault();
    if (!window.confirm("Permanently delete your account and all your todos and reports? This cannot be undone.")) return;
    setDeleteBusy(true);
    try { await api.delete("/auth/account", { data: { currentPassword: deletePassword } }); dispatch(forceSignedOut()); dispatch(resetTodos()); navigate("/register", { replace: true, state: { message: "Your account has been permanently deleted." } }); }
    catch(e) { toast.error(errorMessage(e)); } finally { setDeleteBusy(false); }
  }

  return (
    <div className="min-h-screen bg-[#22262e] text-[#d8dee9]">
      <Header />

      <main className="mx-auto max-w-5xl px-4 pb-14 pt-8 sm:px-6">
        {/* Page heading */}
        <div className="border-b border-[#30363d] pb-6">
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Account & security
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#8b949e]">
            Manage your sign-in details and keep your account protected.
          </p>
        </div>

        <div className="mt-7 grid items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="space-y-4">
            <section className={cardClass}>
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#30363d] bg-[#21262d] text-lg font-semibold text-[#c0cfd2]">
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#8b949e]">Signed in as</p>
                  <p className="mt-1 break-all text-sm font-semibold text-[#e6edf3]">{user.username}</p>
                </div>
              </div>
            </section>
            <nav aria-label="Account settings" className="grid grid-cols-1 gap-1 rounded-2xl border border-white/[.06] bg-[#252a33] p-2 sm:grid-cols-2 lg:grid-cols-1">
              {[
                { id: "report", label: "Report a problem", Icon: MessageSquareWarning },
                { id: "recovery", label: "Recovery code", Icon: KeyRound },
                { id: "phone", label: "Recovery phone number", Icon: Phone },
                { id: "password", label: "Change password", Icon: LockKeyhole },
                { id: "devices", label: "Signed-in devices", Icon: MonitorSmartphone },
                { id: "delete", label: "Delete account permanently", Icon: Trash2 },
              ].map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSection(id)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm transition-colors ${activeSection === id ? "border-[#B9C9CD]/20 bg-[#B9C9CD]/[.07] text-[#cbd7da]" : "border-transparent text-[#a0a9b8] hover:border-white/[.06] hover:bg-white/[.025] hover:text-[#d8dee9]"}`}
                >
                  <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${activeSection === id ? "bg-[#B9C9CD]/[.10] text-[#cbd7da]" : "bg-[#323845] text-[#9eafb3]"}`}>
                    <Icon size={17} />
                  </span>
                  <span className="min-w-0 flex-1">{label}</span>
                  <span className="text-xs text-[#77818e]">›</span>
                </button>
              ))}
            </nav>
            <Link to="/guide" className="group flex items-center gap-3 rounded-xl border border-[#30363d] bg-[#292e38] p-3 text-sm font-medium text-[#b7c0cc] transition-colors hover:border-[#B9C9CD]/20 hover:bg-[#303641]">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#323845] text-[#b9c8cc]"><BookOpen size={17} /></span>
              <span className="flex-1">Read the user guide</span>
              <span className="text-[#77818e]">→</span>
            </Link>
            {/* <Link to="/about-developer" className="group flex items-center gap-3 rounded-xl border border-[#30363d] bg-[#292e38] p-3 text-sm font-medium text-[#b7c0cc] transition-colors hover:border-[#B9C9CD]/20 hover:bg-[#303641]">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#B9C9CD]/[.07] text-[#B9C9CD]"><UserRound size={17} /></span>
              <span className="flex-1">Developer information</span>
              <span className="text-[#77818e]">→</span>
            </Link> */}
          </aside>
          <div className="min-w-0">
            {activeSection === "report" && (
<section className={cardClass}>
              <div className="flex items-center gap-3"><div className={iconBoxClass}><MessageSquareWarning size={19}/></div><div><h2 className={headingClass}>Report a problem</h2><p className={descriptionClass}>Tell us when something is not working as expected.</p></div></div>
              <div className="my-5 border-t border-white/[.07]"/>
              <form onSubmit={submitReport} className="space-y-3"><Field label="Category" id="report-category"><select id="report-category" className={inputClass} value={reportCategory} onChange={e=>setReportCategory(e.target.value)}>{["Bug Report","Account Issue","Todo Issue","Feature Request","Other"].map(x=><option key={x}>{x}</option>)}</select></Field><Field label="Subject" id="report-subject"><input id="report-subject" className={inputClass} value={reportSubject} onChange={e=>setReportSubject(e.target.value)} minLength={3} maxLength={120} required placeholder="Briefly describe the issue"/></Field><Field label="Details" id="report-message" hint="At least 10 characters. Please include steps to reproduce the problem."><textarea id="report-message" className={`${inputClass} min-h-28 resize-y`} value={reportMessage} onChange={e=>setReportMessage(e.target.value)} minLength={10} maxLength={5000} required placeholder="What happened? What did you expect?"/></Field><button disabled={reportBusy} className={secondaryClass}>{reportBusy?"Submitting…":"Submit report"}</button></form>
              {myReports.length>0&&<div className="mt-5 border-t border-white/[.07] pt-4"><h3 className="mb-2 text-sm font-semibold">Your report history</h3><div className="space-y-2">{myReports.map(report=><div key={report._id} className="rounded-xl bg-[#323845] p-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-medium">{report.subject}</p><span className="rounded-full bg-[#B9C9CD]/10 px-2 py-1 text-[10px] text-[#B9C9CD]">{report.status}</span></div><p className="mt-1 text-[11px] text-[#A0A9B8]">{report.category} · {new Date(report.createdAt).toLocaleDateString()}</p>{report.adminReply&&<p className="mt-2 rounded-lg border border-[#B9C9CD]/10 bg-[#B9C9CD]/[.05] p-2 text-xs leading-5 text-[#C5DDE2]">Admin reply: {report.adminReply}</p>}</div>)}</div></div>}
            </section>
            )}
            {activeSection === "recovery" && (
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
            )}
            {activeSection === "phone" && (
<section className={cardClass}>
              <div className="flex items-center gap-3">
                <div className={iconBoxClass}><ShieldCheck size={19} /></div>
                <div>
                  <h2 className={headingClass}>Recovery phone number</h2>
                  <p className={descriptionClass}>Used to recover your account if you forget your password.</p>
                </div>
              </div>
              <div className="my-5 border-t border-[#30363d]" />
              {savedPhone && <p className="mb-4 rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-sm text-emerald-300">Saved recovery number: {savedPhone}</p>}
              <form onSubmit={savePhone} className="space-y-4">
                <Field label="Phone number" id="recovery-phone-settings" hint="Use the same format when recovering your account, including country code.">
                  <input id="recovery-phone-settings" type="tel" className={inputClass} value={recoveryPhone} onChange={e => setRecoveryPhone(e.target.value)} placeholder="+8801XXXXXXXXX" autoComplete="tel" required />
                </Field>
                <Field label="Current password" id="recovery-phone-current-password">
                  <PasswordInput id="recovery-phone-current-password" value={phonePassword} onChange={e => setPhonePassword(e.target.value)} autoComplete="current-password" />
                </Field>
                {phoneError && <p role="alert" className="rounded-lg border border-[#f85149]/25 bg-[#f85149]/10 px-3 py-2.5 text-sm text-[#ff7b72]">{phoneError}</p>}
                <button type="submit" disabled={phoneBusy} className={secondaryClass}>{phoneBusy ? <Spinner /> : <ShieldCheck size={16} />} Save recovery number</button>
              </form>
              <p className="mt-3 text-xs leading-5 text-[#8b949e]">Your number is stored as a secure hash. This recovery method does not use OTP and cannot prove phone ownership.</p>
            </section>
            )}
            {activeSection === "password" && (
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
            )}
            {activeSection === "devices" && (
<section className={cardClass}>
              <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><div className={iconBoxClass}><MonitorSmartphone size={19}/></div><div><h2 className={headingClass}>Signed-in devices</h2><p className={descriptionClass}>Up to 3 devices can stay signed in at the same time.</p></div></div><span className="rounded-full bg-[#B9C9CD]/10 px-2.5 py-1 text-xs text-[#B9C9CD]">{sessions.length}/3</span></div>
              <div className="my-5 border-t border-white/[.07]"/>
              <div className="space-y-2">{sessions.map(session=><div key={session.id} className="flex items-center justify-between gap-3 rounded-xl bg-[#323845] p-3"><div className="flex min-w-0 items-center gap-3"><MonitorSmartphone size={17} className="shrink-0 text-[#B9C9CD]"/><div className="min-w-0"><p className="truncate text-sm font-medium">{session.deviceName} {session.current && <span className="ml-1 text-[#B9C9CD]">· This device</span>}</p><p className="mt-1 text-[11px] text-[#A0A9B8]">Signed in {new Date(session.createdAt).toLocaleString()}</p></div></div></div>)}{!sessions.length&&<p className="text-sm text-[#A0A9B8]">No active sessions found.</p>}</div>
              <button type="button" disabled={sessionBusy || sessions.length <= 1} onClick={logoutOthers} className={`${secondaryClass} mt-4`}><LogOut size={16}/>{sessionBusy?"Signing out…":"Log out all other devices"}</button>
            </section>
            )}
            {activeSection === "delete" && (
<section className="rounded-2xl border border-rose-400/20 bg-[#292e38] p-5 sm:p-6">
              <div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl border border-rose-400/20 bg-rose-400/10 text-rose-300"><Trash2 size={19}/></div><div><h2 className="text-base font-semibold text-rose-200">Delete account permanently</h2><p className={descriptionClass}>This permanently deletes your account, todos, sessions and submitted reports.</p></div></div>
              <form onSubmit={deleteAccount} className="mt-4 space-y-3"><Field label="Confirm with your current password" id="delete-account-password"><PasswordInput id="delete-account-password" value={deletePassword} onChange={e=>setDeletePassword(e.target.value)} autoComplete="current-password"/></Field><button disabled={deleteBusy || !deletePassword} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-rose-400/20 bg-rose-500/10 px-4 text-sm font-semibold text-rose-200 hover:bg-rose-500/15 disabled:opacity-50">{deleteBusy?"Deleting…":"Permanently delete my account"}</button></form>
            </section>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
