import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import {
  BookOpen,
  Check,
  ChevronDown,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Settings,
} from "lucide-react";
import toast from "react-hot-toast";

import { logout } from "../../features/auth/authSlice";
import { resetTodos } from "../../features/todos/todoSlice";
import { usePresence } from "../../hooks/usePresence";

export default function Header() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const ref = useRef(null);
  const { mounted, visible } = usePresence(open);

  const username = user?.username || "User";
  const initial = username.charAt(0).toUpperCase();

  useEffect(() => {
    const outside = (e) => {
      if (!ref.current?.contains(e.target)) {
        setOpen(false);
      }
    };

    const esc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);

    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", esc);
    };
  }, []);

  async function signout() {
    setBusy(true);

    try {
      await dispatch(logout()).unwrap();
      dispatch(resetTodos());
      setOpen(false);
      toast.success("Signed out");
    } catch (e) {
      toast.error(e);
    } finally {
      setBusy(false);
    }
  }

  const navClass = (active) =>
    `inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-2.5 sm:px-3 text-xs sm:text-sm font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 motion-reduce:transition-none ${
      active
        ? "bg-violet-500/15 text-violet-300"
        : "text-slate-400 hover:bg-white/[.06] hover:text-slate-100"
    }`;

  const dashboardActive = location.pathname === "/";
  const guideActive = location.pathname === "/guide";

  return (
    <header className="sticky top-0 z-40 border-b border-white/[.07] bg-[#161b22]/95 shadow-sm shadow-black/10 backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center gap-2 px-3 sm:gap-4 sm:px-5 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          aria-label="ClearList home"
          className="group mr-1 flex shrink-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-violet-400 sm:mr-4"
        >
          <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl border border-violet-300/20 bg-gradient-to-br from-violet-500 via-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-950/30 transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none">
            <span className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
            <ClipboardCheck size={21} strokeWidth={2.2} className="relative" />
          </span>

          <span className="text-[17px] font-bold tracking-tight text-slate-100 sm:text-xl">
            Clear<span className="text-violet-400">List</span>
          </span>
        </Link>

        {/* Navigation */}
        <nav
          aria-label="Main navigation"
          className="flex min-w-0 flex-1 items-center gap-1"
        >
          <Link
            to="/"
            aria-current={dashboardActive ? "page" : undefined}
            className={navClass(dashboardActive)}
          >
            <LayoutDashboard size={15} strokeWidth={2} />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/guide"
            aria-current={guideActive ? "page" : undefined}
            className={navClass(guideActive)}
          >
            <BookOpen size={15} strokeWidth={2} />
            <span className="hidden sm:inline">User Guide</span>
            <span className="sm:hidden">Guide</span>
          </Link>
        </nav>

        {/* Account menu */}
        <div className="relative ml-auto shrink-0" ref={ref}>
          <button
            type="button"
            aria-expanded={open}
            aria-haspopup="true"
            aria-label="Open account menu"
            onClick={() => setOpen((prev) => !prev)}
            className={`flex h-10 items-center gap-1.5 rounded-xl border px-1.5 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 sm:gap-2 sm:px-2 ${
              open
                ? "border-violet-400/30 bg-violet-500/10"
                : "border-transparent hover:border-white/[.07] hover:bg-white/[.05]"
            }`}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-violet-300/15 bg-gradient-to-br from-violet-500/25 to-indigo-500/20 text-sm font-bold text-violet-200">
              {initial}
            </span>

            <span className="hidden max-w-28 truncate text-sm font-medium text-slate-300 md:block">
              {username}
            </span>

            <ChevronDown
              size={15}
              className={`text-slate-500 transition-transform duration-200 motion-reduce:transition-none ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>

          {mounted && (
            <div
              aria-hidden={!open}
              className={`absolute right-0 top-full z-50 mt-2 w-[min(248px,calc(100vw-24px))] origin-top-right rounded-xl border border-slate-700/80 bg-[#202633] p-1.5 shadow-2xl shadow-black/30 transition-all duration-150 ease-out motion-reduce:transition-none ${
                visible
                  ? "translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none -translate-y-1 scale-95 opacity-0"
              }`}
            >
              {/* Account information */}
              <div className="flex items-center gap-3 border-b border-white/[.07] px-3 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-violet-500/15 text-sm font-bold text-violet-200">
                  {initial}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-slate-500">Signed in as</p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-slate-100">
                    {username}
                  </p>
                </div>

                <Check size={15} className="shrink-0 text-emerald-400" />
              </div>

              {/* Menu links */}
              <div className="space-y-0.5 pt-1">
                <Link
                  to="/account"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition-colors hover:bg-white/[.06] hover:text-white"
                >
                  <Settings size={16} className="text-slate-400" />
                  Account settings
                </Link>

                <Link
                  to="/guide"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition-colors hover:bg-white/[.06] hover:text-white"
                >
                  <BookOpen size={16} className="text-slate-400" />
                  User guide
                </Link>
              </div>

              <div className="my-1 border-t border-white/[.07]" />

              <button
                type="button"
                disabled={busy}
                onClick={signout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-rose-300 transition-colors hover:bg-rose-400/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogOut size={16} />
                {busy ? "Signing out..." : "Sign out"}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
