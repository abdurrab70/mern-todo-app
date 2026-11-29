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
        ? "bg-violet-400/10 text-violet-200"
        : "text-[#a0a9b8] hover:bg-white/[.045] hover:text-[#e1e6ef]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/[.07] bg-[#1f232b]/95 shadow-sm shadow-black/10 backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center gap-x-2 gap-y-1.5 px-3 py-2 sm:flex-nowrap sm:gap-4 sm:px-5 sm:py-0 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          aria-label="ClearList home"
          className="group order-1 mr-1 flex shrink-0 items-center gap-2 sm:mr-2"
        >
          <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl border border-violet-300/20 bg-gradient-to-br from-violet-500 to-violet-700 text-white shadow-sm shadow-violet-950/20 transition-colors duration-200 group-hover:from-violet-400 group-hover:to-violet-600 motion-reduce:transition-none">
            <ClipboardCheck size={21} strokeWidth={2.2} />
          </span>

          <span className="text-[17px] font-bold tracking-tight text-[#e1e6ef] sm:text-xl">
            Clear<span className="text-violet-300">List</span>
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
                ? "border-violet-400/25 bg-violet-400/10"
                : "border-transparent hover:border-white/[.07] hover:bg-white/[.04]"
            }`}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-violet-300/15 bg-violet-400/10 text-sm font-bold text-violet-200">
              {initial}
            </span>

            <span className="hidden max-w-28 truncate text-sm font-medium text-[#c3cad6] md:block">
              {username}
            </span>

            <ChevronDown
              size={15}
              className={`text-[#929dad] transition-transform duration-200 ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>

          {mounted && (
            <div
              aria-hidden={!open}
              className={`absolute right-0 top-full z-50 mt-2 w-[min(248px,calc(100vw-24px))] origin-top-right rounded-xl border border-[#454c59] bg-[#323845] p-1.5 shadow-xl shadow-black/20 transition-all duration-150 ease-out motion-reduce:transition-none ${
                visible
                  ? "translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none -translate-y-1 scale-95 opacity-0"
              }`}
            >
              <div className="flex items-center gap-3 border-b border-white/[.07] px-3 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-violet-300/15 bg-violet-400/10 text-sm font-bold text-violet-200">
                  {initial}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-[#929dad]">Signed in as</p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-[#e1e6ef]">
                    {username}
                  </p>
                </div>
              </div>

              <div className="space-y-0.5 pt-1">
                <Link
                  to="/account"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#c3cad6] transition-colors hover:bg-white/[.055] hover:text-[#e1e6ef]"
                >
                  <Settings size={16} className="shrink-0 text-[#929dad]" />
                  Account settings
                </Link>

                <Link
                  to="/guide"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#c3cad6] transition-colors hover:bg-white/[.055] hover:text-[#e1e6ef]"
                >
                  <BookOpen size={16} className="shrink-0 text-[#929dad]" />
                  User guide
                </Link>
              </div>

              <div className="my-1 border-t border-white/[.07]" />

              <button
                type="button"
                disabled={busy}
                onClick={signout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-rose-300 transition-colors hover:bg-rose-400/[.08] disabled:cursor-not-allowed disabled:opacity-50"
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
