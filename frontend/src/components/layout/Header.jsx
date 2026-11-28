{
  /* Account menu */
}
<div className="relative order-2 ml-auto shrink-0 sm:order-3" ref={ref}>
  <button
    type="button"
    aria-expanded={open}
    aria-haspopup="true"
    aria-label="Open account menu"
    onClick={() => setOpen((prev) => !prev)}
    className={`group flex h-10 items-center gap-2 rounded-xl px-1.5 sm:px-2 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
      open ? "bg-white/[.06]" : "hover:bg-white/[.05]"
    }`}
  >
    <span className="relative grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 text-sm font-bold text-violet-200 ring-1 ring-inset ring-violet-400/15 transition-colors group-hover:from-violet-500/30 group-hover:to-indigo-500/30">
      {initial}
      <span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-[#161b22] bg-emerald-400" />
    </span>

    <span className="hidden max-w-28 truncate text-sm font-semibold text-slate-300 transition-colors group-hover:text-white md:block">
      {username}
    </span>

    <ChevronDown
      size={15}
      className={`hidden text-slate-500 transition-transform duration-200 group-hover:text-slate-300 sm:block ${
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
      <div className="flex items-center gap-3 rounded-lg px-3 py-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-500/25 to-indigo-500/20 text-base font-bold text-violet-200 ring-1 ring-inset ring-violet-400/15">
          {initial}
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium text-slate-500">Signed in as</p>
          <p className="mt-0.5 truncate text-sm font-semibold text-slate-100">
            {username}
          </p>
        </div>

        <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-[10px] font-semibold text-emerald-400">
          Active
        </span>
      </div>

      <div className="my-1 border-t border-white/[.07]" />

      <div className="space-y-0.5">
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
</div>;
