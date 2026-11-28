import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { BookOpen, ChevronDown, LogOut, Settings } from "lucide-react";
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

  useEffect(() => {
    const outside = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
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
      toast.success("Signed out");
    } catch (e) {
      toast.error(e);
    } finally {
      setBusy(false);
    }
  }

  const nav = (active) =>
    `inline-flex h-9 items-center whitespace-nowrap rounded-lg px-2 sm:px-2.5 text-xs sm:text-sm font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400 motion-reduce:transition-none ${
      active
        ? "bg-violet-500/15 text-violet-300"
        : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
    }`;

  return (
    <header className="border-b border-white/[.07] bg-[#161b22]">
      <div className="mx-auto flex min-h-14 max-w-7xl items-center gap-2 px-3 sm:px-5">
        <Link
          to="/"
          className="mr-1 shrink-0 text-xl font-bold tracking-tight text-violet-400 sm:mr-6"
        >
          Todo
        </Link>

        <nav
          aria-label="Main navigation"
          className="flex min-w-0 flex-1 items-center gap-0.5 sm:gap-1"
        >
          <Link
            to="/"
            aria-current={location.pathname === "/" ? "page" : undefined}
            className={nav(location.pathname === "/")}
          >
            Dashboard
          </Link>

          <Link
            to="/guide"
            aria-current={location.pathname === "/guide" ? "page" : undefined}
            className={nav(location.pathname === "/guide")}
          >
            <span className="sm:hidden">Guide</span>
            <span className="hidden sm:inline">User Guide</span>
          </Link>
        </nav>

        <div className="relative shrink-0" ref={ref}>
          <button
            type="button"
            aria-expanded={open}
            aria-label="Open account menu"
            onClick={() => setOpen(!open)}
            className="flex h-10 items-center gap-1.5 rounded-lg px-1.5 transition-colors hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-500/20 text-sm font-bold text-violet-200">
              {user.username.charAt(0).toUpperCase()}
            </span>
            <span className="hidden max-w-28 truncate text-sm font-medium text-slate-300 md:block">
              {user.username}
            </span>
            <ChevronDown size={14} className="text-slate-500" />
          </button>

          {mounted && (
            <div
              aria-hidden={!open}
              className={`absolute right-0 z-30 mt-2 w-56 origin-top-right rounded-xl border border-slate-700/80 bg-[#20202e] p-1.5 shadow-2xl transition duration-150 ease-out motion-reduce:transition-none ${
                visible
                  ? "translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none -translate-y-1 scale-95 opacity-0"
              }`}
            >
              <div className="border-b border-white/5 px-3 py-2.5">
                <p className="text-xs text-slate-400">Signed in as</p>
                <p className="mt-0.5 truncate text-sm font-semibold text-slate-100">
                  {user.username}
                </p>
              </div>

              <Link
                to="/account"
                onClick={() => setOpen(false)}
                className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
              >
                <Settings size={16} />
                Account settings
              </Link>

              <Link
                to="/guide"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
              >
                <BookOpen size={16} />
                User guide
              </Link>

              <button
                type="button"
                disabled={busy}
                onClick={signout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-rose-300 transition-colors hover:bg-rose-400/10 disabled:opacity-50"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
