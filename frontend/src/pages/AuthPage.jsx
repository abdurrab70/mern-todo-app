import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";

import {
  login,
  register,
  todoAuthError,
  finishRegistration,
} from "../features/auth/authSlice";

import {
  Field,
  PasswordInput,
  inputClass,
  buttonClass,
  Spinner,
} from "../components/common/Controls";

import RecoveryCodeDisplay from "../components/auth/RecoveryCodeDisplay";
import { api, errorMessage } from "../services/api";
import { normalizeUsername, usernameError } from "../utils/username";
import { passwordError } from "../utils/password";

export default function AuthPage({ mode }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, loading, error } = useSelector((s) => s.auth);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [remember, setRemember] = useState(
    () => localStorage.getItem("clearlist_remember") === "true",
  );
  const [localError, setLocalError] = useState("");
  const [registration, setRegistration] = useState(null);
  const [deviceLimit, setDeviceLimit] = useState(null);
  const [deviceOverrideBusy, setDeviceOverrideBusy] = useState(false);

  const [availability, setAvailability] = useState({
    key: "",
    status: "idle",
    message: "",
  });

  const key = normalizeUsername(username);
  const invalid = username ? usernameError(username) : null;

  // todo previous errors
  useEffect(() => {
    dispatch(todoAuthError());
    setLocalError("");
  }, [mode, dispatch]);

  // Username availability check
  useEffect(() => {
    if (mode !== "register" || !username || usernameError(username)) {
      setAvailability({
        key: "",
        status: "idle",
        message: "",
      });
      return;
    }

    const controller = new AbortController();

    setAvailability({
      key,
      status: "checking",
      message: "Checking availability…",
    });

    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get("/auth/username-availability", {
          params: { username: key },
          signal: controller.signal,
        });

        setAvailability({
          key,
          status: data.available ? "available" : "taken",
          message: data.message,
        });
      } catch (err) {
        if (controller.signal.aborted) return;

        setAvailability({
          key,
          status: "error",
          message: errorMessage(err),
        });
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [mode, key, username]);

  if (user && !registration) {
    return <Navigate to={location.state?.from || "/"} replace />;
  }

  const current =
    availability.key === key
      ? availability
      : {
          status: "checking",
          message: "Checking availability…",
        };

  // Submit authentication form
  async function submit(e) {
    e.preventDefault();
    setLocalError("");

    if (mode === "register") {
      const issue = usernameError(username) || passwordError(password);

      if (issue) {
        setLocalError(issue);
        return;
      }

      if (password !== confirm) {
        setLocalError("Passwords do not match.");
        return;
      }

      if (current.status === "taken") {
        setLocalError("Ivalid Username.");
        return;
      }

      if (current.status === "checking") {
        setLocalError("Please wait for the username check.");
        return;
      }
    }

    try {
      if (mode === "register") {
        const data = await dispatch(
          register({
            username: key,
            password,
            confirmPassword: confirm,
          }),
        ).unwrap();

        setPassword("");
        setConfirm("");
        setRegistration(data);
      } else {
        await dispatch(login({ username, password, remember })).unwrap();
        setDeviceLimit(null);
        navigate(location.state?.from || "/", { replace: true });
      }
    } catch (err) {
      if (err?.code === "DEVICE_LIMIT") { setDeviceLimit(err); setLocalError(err.message); }
      else if (err?.message) setLocalError(err.message);
    }
  }

  async function signOutOtherDevicesAndContinue() {
    if (!deviceLimit?.deviceToken) return;
    setDeviceOverrideBusy(true);
    try {
      await api.post("/auth/login/force-other-devices", { deviceToken: deviceLimit.deviceToken });
      window.location.assign(location.state?.from || "/");
    } catch (err) { setLocalError(errorMessage(err)); setDeviceLimit(null); }
    finally { setDeviceOverrideBusy(false); }
  }

  // Complete registration
  function done() {
    const registered = registration.user;

    setRegistration(null);
    dispatch(finishRegistration(registered));

    navigate("/", { replace: true });
  }

  return (
    // Main
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#22262e] px-4 py-8 text-[#d8dee9]">
      <div className="relative w-full max-w-[440px]">
        {/* Authentication Card */}
        <section className="rounded-2xl bg-[#292e38] p-5 shadow-[0_18px_50px_rgba(0,0,0,0.18)] sm:p-7">
          {registration ? (
            <RecoveryCodeDisplay
              code={registration.recoveryCode}
              onDone={done}
              buttonLabel="Continue to dashboard"
            />
          ) : (
            <>
              {/* Heading */}
              <p className="text-xs font-semibold uppercase tracking-[.15em] text-[#B9C9CD] text-center">
                Your work, in focus
              </p>

              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#e6edf3] text-center">
                {mode === "login" ? "Welcome back" : "Create your account"}
              </h1>

              {/* Success Message */}
              {location.state?.message && (
                <p className="mt-4 rounded-lg bg-emerald-500/[0.09] p-3 text-sm text-emerald-300">
                  {location.state.message}
                </p>
              )}

              {/* Form */}
              <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
                {/* Username */}
                <Field label="Username" id="username">
                  <div className="relative">
                    <input
                      id="username"
                      className={`${inputClass} border-0 bg-[#222730] pr-10 focus:ring-2 focus:ring-[#B9C9CD]/20`}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                      maxLength={32}
                      required
                      aria-invalid={
                        mode === "register" &&
                        (!!invalid || current.status === "taken")
                      }
                      aria-describedby={
                        mode === "register" ? "username-feedback" : undefined
                      }
                    />

                    {mode === "register" &&
                      !invalid &&
                      username &&
                      (current.status === "available" ? (
                        <CheckCircle2
                          aria-label="Username available"
                          size={18}
                          className="absolute right-3 top-2.5 text-emerald-400"
                        />
                      ) : current.status === "checking" ? (
                        <LoaderCircle
                          aria-label="Checking username"
                          size={18}
                          className="absolute right-3 top-2.5 animate-spin text-[#8b949e] motion-reduce:animate-none"
                        />
                      ) : null)}
                  </div>

                  {mode === "register" && (
                    <p
                      id="username-feedback"
                      role="status"
                      aria-live="polite"
                      className={`mt-1.5 min-h-5 text-xs ${
                        invalid ||
                        current.status === "taken" ||
                        current.status === "error"
                          ? "text-rose-300"
                          : current.status === "available"
                            ? "text-emerald-400"
                            : "text-[#8b949e]"
                      }`}
                    >
                      {username
                        ? invalid || current.message
                        : "4 to 32 characters. Letters, numbers, dots, underscores or hyphens."}
                    </p>
                  )}
                </Field>

                {/* Password */}
                <Field
                  label="Password"
                  id="password"
                  hint={
                    mode === "register" ? "At least 6 characters." : undefined
                  }
                >
                  <PasswordInput
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={
                      mode === "register" ? "new-password" : "current-password"
                    }
                  />
                </Field>

                {/* Confirm Password */}
                {mode === "register" && (
                  <Field label="Confirm password" id="confirm">
                    <PasswordInput
                      id="confirm"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      autoComplete="new-password"
                    />
                  </Field>
                )}

                {/* Remember Me */}
                {mode === "login" && (
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <label
                      htmlFor="remember"
                      className="flex cursor-pointer select-none items-center gap-2 text-[#a0a9b8]"
                    >
                      <input
                        id="remember"
                        name="remember"
                        type="checkbox"
                        checked={remember}
                        // onChange={(e) => setRemember(e.target.checked)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setRemember(checked);
                          localStorage.setItem(
                            "clearlist_remember",
                            String(checked),
                          );
                        }}
                        className="h-4 w-4 shrink-0 cursor-pointer rounded accent-[#B9C9CD]"
                      />
                      Remember me
                    </label>

                    <Link
                      className="font-medium text-[#B9C9CD] transition-color hover:underline"
                      to="/forgot-password"
                    >
                      Forgot password?
                    </Link>
                  </div>
                )}

                {/* Error Message */}
                {(error || localError) && (
                  <p
                    role="alert"
                    className="rounded-lg bg-rose-500/[0.09] px-3 py-2.5 text-sm text-rose-300"
                  >
                    {localError || error}
                  </p>
                )}

                {deviceLimit?.deviceToken && (
                  <button type="button" onClick={signOutOtherDevicesAndContinue} disabled={deviceOverrideBusy} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#B9C9CD]/25 bg-[#B9C9CD]/10 px-4 py-2.5 text-sm font-semibold text-[#B9C9CD] hover:bg-[#B9C9CD]/15 disabled:opacity-50">
                    {deviceOverrideBusy ? <Spinner /> : "Log out all other devices & sign in here"}
                  </button>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className={`${buttonClass} w-full border-0 shadow-sm shadow-[#B9C9CD]/5`}
                >
                  {loading ? <Spinner /> : <ArrowRight size={16} />}

                  {mode === "login" ? "Sign in" : "Create account"}
                </button>
              </form>

              {/* Authentication Switch */}
              <p className="mt-5 text-center text-sm text-[#8b949e]">
                {mode === "login" ? (
                  <span className="inline-flex items-center justify-center gap-1">
                    New here?
                    <Link
                      className="font-semibold text-[#B9C9CD] transition-colors hover:text-[#D0DADD] hover:underline"
                      to="/register"
                    >
                      Create an account
                    </Link>
                  </span>
                ) : (
                  <>
                    Already have an account?{" "}
                    <Link
                      className="font-semibold text-[#B9C9CD] transition-colors hover:text-[#D0DADD] hover:underline"
                      to="/login"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </p>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
