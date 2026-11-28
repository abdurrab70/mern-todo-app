import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import {
  BookOpen,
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
  const user = useSelector((state) => state.auth.user);
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const ref = useRef(null);
  const { mounted, visible } = usePresence(open);

  const username = user?.username || "User";
  const initial = username.charAt(0).toUpperCase();

  const dashboardActive = location.pathname === "/";
  const guideActive = location.pathname === "/guide";

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!ref.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  async function signout() {
    if (busy) return;

    setBusy(true);

    try {
      await dispatch(logout()).unwrap();
      dispatch(resetTodos());
      setOpen(false);
      toast.success("Signed out");
    } catch (error) {
      toast.error(typeof error === "string" ? error : "Unable to sign out");
    } finally {
      setBusy(false);
    }
  }

  const navClass = (active) =>
    `inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 text-xs font-medium transition-colors duration-150 sm:px-3.5 sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 motion-reduce:transition-none ${
      active
        ? "bg-violet-500/15 text-violet-300"
        : "text-slate-400 hover:bg-white/[.06] hover:text-slate-100"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/[.07] bg-[#161b22]/95 shadow-sm shadow-black/10 backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center gap-x-2 gap-y-1.5 px-3 py-2 sm:flex-nowrap sm:gap-4 sm:px-5 sm:py-0 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          aria-label="ClearList home"
          className="group order-1 mr-1 flex shrink-0 items-center gap-2 sm:mr-2"
        >
          <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl border border-violet-300/20 bg-gradient-to-br from-violet-500 via-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-950/30 transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none">
            <span className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
            <ClipboardCheck size={21} strokeWidth={2.2} className="relative" />
          </span>

          <span className="text-[17px] font-bold tracking-tight text-slate-100 sm:text-xl">
            Clear<span className="text-violet-400">List</span>
          </span>
        </Link>

        {/* Account menu */}
        <div ref={ref} className="relative order-2 ml-auto shrink-0 sm:order-3">
          <button
            type="button"
            aria-expanded={open}
            aria-haspopup="true"
            aria-label="Open account menu"
            onClick={() => setOpen((previous) => !previous)}
            className={`flex h-10 items-center gap-2 rounded-xl border px-1.5 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 sm:px-2 ${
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
              className={`text-slate-500 transition-transform duration-200 ${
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
              {/* Profile information */}
              <div className="flex items-center gap-3 border-b border-white/[.07] px-3 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-violet-300/15 bg-violet-500/15 text-sm font-bold text-violet-200">
                  {initial}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-slate-500">Signed in as</p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-slate-100">
                    {username}
                  </p>
                </div>
              </div>

              {/* Menu links */}
              <div className="space-y-0.5 pt-1">
                <Link
                  to="/account"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition-colors hover:bg-white/[.06] hover:text-white"
                >
                  <Settings size={16} className="shrink-0 text-slate-400" />
                  Account settings
                </Link>

                <Link
                  to="/guide"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition-colors hover:bg-white/[.06] hover:text-white"
                >
                  <BookOpen size={16} className="shrink-0 text-slate-400" />
                  User guide
                </Link>
              </div>

              <div className="my-1 border-t border-white/[.07]" />

              {/* Sign out */}
              <button
                type="button"
                disabled={busy}
                onClick={signout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-rose-300 transition-colors hover:bg-rose-400/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogOut size={16} className="shrink-0" />
                {busy ? "Signing out..." : "Sign out"}
              </button>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav
          aria-label="Main navigation"
          className="order-3 flex basis-full items-center justify-center gap-1 border-t border-white/[.05] pt-1 sm:order-2 sm:ml-auto sm:basis-auto sm:justify-start sm:border-0 sm:pt-0"
        >
          <Link
            to="/"
            aria-current={dashboardActive ? "page" : undefined}
            className={navClass(dashboardActive)}
          >
            <LayoutDashboard size={15} />
            Dashboard
          </Link>

          <Link
            to="/guide"
            aria-current={guideActive ? "page" : undefined}
            className={navClass(guideActive)}
          >
            <BookOpen size={15} />
            <span className="sm:hidden">Guide</span>
            <span className="hidden sm:inline">User Guide</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
