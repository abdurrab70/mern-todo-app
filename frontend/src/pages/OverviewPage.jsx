import { useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ArrowLeft, ChartNoAxesColumnIncreasing, Plus } from "lucide-react";

import Header from "../components/layout/Header";
import Stats from "../components/dashboard/Stats";
import { fetchStats } from "../features/todos/todoSlice";

export default function OverviewPage() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchStats());
  }, [dispatch]);

  // This page is intended only for mobile screens.
  if (window.matchMedia("(min-width: 640px)").matches) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-[#22262e] text-[#d8dee9]">
      <Header />

      <main className="mx-auto max-w-7xl px-3 pb-8 pt-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          <Link
            to="/"
            className="mb-5 inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-[#A0A9B8] transition-colors hover:text-[#D8DEE9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
          >
            <ArrowLeft size={15} />
            Back to home
          </Link>

          <div className="mb-5 flex items-center gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#323845] text-[#A5DDE8]">
              <ChartNoAxesColumnIncreasing size={21} />
            </div>

            <div>
              <h1 className="text-lg font-semibold tracking-tight text-[#D8DEE9]">
                Task overview
              </h1>
              <p className="mt-0.5 text-xs text-[#A0A9B8]">
                A quick look at your productivity.
              </p>
            </div>
          </div>

          <section aria-label="Task statistics">
            <Stats />
          </section>

          <section className="mt-5 rounded-xl border border-white/[.06] bg-[#292E38] p-4">
            <h2 className="text-sm font-semibold text-[#D8DEE9]">
              Ready for your next task?
            </h2>
            <p className="mt-1 text-xs leading-5 text-[#A0A9B8]">
              Return to your home dashboard to create or manage your todos.
            </p>

            <Link
              to="/"
              state={{ openCreateTodo: true }}
              className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#A5DDE8] px-4 text-sm font-semibold text-[#20323A] transition-colors hover:bg-[#B9E9F0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A5DDE8]"
            >
              <Plus size={16} />
              Create todo
            </Link>
          </section>
        </div>
      </main>
    </div>
  );
}
