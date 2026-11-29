import {
  BookOpen,
  CheckCircle2,
  CircleHelp,
  Eye,
  Filter,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  MoreHorizontal,
  Pencil,
  Plus,
} from "lucide-react";

import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Header from "../components/layout/Header";

const sections = [
  {
    id: "getting-started",
    title: "Getting started",
    icon: LayoutDashboard,
    content: (
      <>
        <p>
          Create an account with a username and password. Save the recovery code
          shown after registration in a password manager or another secure
          place, then continue to your dashboard. To return later, sign in with
          your username and password.
        </p>
        <p>
          To sign out, open your profile menu in the top-right corner and select{" "}
          <strong>Sign out</strong>.
        </p>
      </>
    ),
  },
  {
    id: "creating",
    title: "Creating a todo",
    icon: Plus,
    content: (
      <>
        <p>
          In <strong>Add a todo</strong>, enter a title and an optional
          description. Choose a priority and status, then select the plus button
          to create it.
        </p>
        <p>New items default to Medium priority and Pending status.</p>
      </>
    ),
  },
  {
    id: "priority",
    title: "Understanding priority",
    icon: ListChecks,
    content: (
      <ul>
        <li>
          <strong>Low:</strong> Tasks that are not urgent.
        </li>
        <li>
          <strong>Medium:</strong> Normal everyday tasks.
        </li>
        <li>
          <strong>High:</strong> Important tasks that need attention soon.
        </li>
        <li>
          <strong>Urgent:</strong> Tasks requiring immediate attention.
        </li>
      </ul>
    ),
  },
  {
    id: "status",
    title: "Understanding status",
    icon: CheckCircle2,
    content: (
      <ul>
        <li>
          <strong>Pending:</strong> The task has not started.
        </li>
        <li>
          <strong>In Progress:</strong> The task is currently being worked on.
        </li>
        <li>
          <strong>Done:</strong> The task has been completed.
        </li>
      </ul>
    ),
  },
  {
    id: "editing",
    title: "Editing todos",
    icon: Pencil,
    content: (
      <>
        <p>
          Double-click a todo to load its existing details into the form. Change
          any field, then select <strong>Update todo</strong>. Select{" "}
          <strong>Cancel edit</strong> to return to creating a new item.
        </p>
        <p>On touch devices, use the three-dot menu and select Edit instead.</p>
      </>
    ),
  },
  {
    id: "actions",
    title: "Todo actions",
    icon: Eye,
    content: (
      <>
        <p>
          Open the three-dot button beside a todo to access its available
          actions:
        </p>
        <ul>
          <li>
            <strong>View:</strong> Select the eye icon to open and view the
            todo's full details.
          </li>
          <li>
            <strong>Edit:</strong> Open the todo details and select Edit to
            update its title, description, priority or status.
          </li>
          <li>
            <strong>Change status or priority:</strong> Update the todo directly
            from its available actions.
          </li>
          <li>
            <strong>Delete:</strong> Remove a todo after confirmation. Deleted
            todos cannot be restored.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "three-dot-menu",
    title: "The three-dot menu",
    icon: MoreHorizontal,
    content: (
      <p>
        Open the three-dot button beside a todo to edit it, change its status or
        priority, or delete it. Deletion requires confirmation and cannot be
        undone.
      </p>
    ),
  },
  {
    id: "filters",
    title: "Search and filters",
    icon: Filter,
    content: (
      <>
        <p>
          Search by title, description or ID. Combine your search with the
          priority and status filters, then sort newest or oldest first. Select
          <strong> Total Todos</strong> to reset search, priority, status,
          sorting and the current page.
        </p>
        <p>Use the page controls at the bottom to browse longer lists.</p>
      </>
    ),
  },
  {
    id: "statistics",
    title: "Dashboard statistics",
    icon: LayoutDashboard,
    content: (
      <>
        <p>
          The eight cards show Total Todos, Pending, In Progress, Done, Low,
          Medium, High and Urgent. Counts reflect all of your todos, not just
          the current search.
        </p>
        <p>
          Counts update after creation, editing, status or priority changes and
          deletion. Select a status or priority card to filter the list; select
          Total Todos to reset those filters.
        </p>
      </>
    ),
  },
  {
    id: "account",
    title: "Account & recovery",
    icon: KeyRound,
    content: (
      <>
        <p>
          Open the profile menu and choose <strong>Account settings</strong> to
          change your password. You will need your current password. Changing it
          signs out other sessions.
        </p>

        <p>
          When you register, save your recovery code in a password manager or
          another secure place. The code is shown only once during registration.
          Anyone with your username and recovery code can reset your password,
          so never share it.
        </p>

        <p>
          If you forget your password, choose <strong>Forgot password?</strong>{" "}
          on the sign-in screen. Enter your username, recovery code and a new
          password. Your recovery code remains valid after a successful reset,
          so you can use the same code again in the future. Each reset signs out
          your existing sessions.
        </p>

        <p>
          After signing in, go to{" "}
          <strong>Account settings → Recovery code</strong> and enter your
          current password to generate a replacement. The new code is shown once
          and immediately invalidates any earlier code. If your password and
          recovery code are both lost, there is no automatic way to recover the
          account.
        </p>
      </>
    ),
  },
];

export default function GuidePage() {
  const location = useLocation();

  // Navigate to the requested section after the page has rendered.
  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "auto",
      });
      return;
    }

    const targetId = decodeURIComponent(location.hash.slice(1));

    const frameId = requestAnimationFrame(() => {
      const target = document.getElementById(targetId);

      if (!target) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });

    return () => cancelAnimationFrame(frameId);
  }, [location.pathname, location.hash]);

  return (
    <div className="min-h-screen bg-[#22262e] text-[#e1e6ef]">
      <Header />

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        {/* Page Hero */}
        <div className="rounded-2xl border border-white/[0.075] bg-[#292e38] px-6 py-8 shadow-sm sm:px-9 sm:py-10">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-500">
            <BookOpen size={16} />
            The Todo guide
          </div>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#e1e6ef] sm:text-2xl">
            A little help, right here.
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#a0a9b8]">
            Everything you need to organize your work and keep your account
            secure.
          </p>
        </div>

        {/* Guide Content */}
        <div className="mt-7 grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          {/* Sidebar Navigation */}
          <nav
            aria-label="Guide sections"
            className="rounded-2xl border border-white/[0.075] bg-[#292e38] p-4 shadow-sm lg:sticky lg:top-5"
          >
            <p className="px-3 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#858f9f]">
              On this page
            </p>

            <div className="mt-1 grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="rounded-lg px-3 py-2 text-sm text-[#a0a9b8] transition-colors duration-200 hover:bg-[#323845] hover:text-violet-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/50"
                >
                  {section.title}
                </a>
              ))}
            </div>
          </nav>

          {/* Main Sections */}
          <div className="rounded-2xl border border-white/[0.075] bg-[#292e38] px-5 shadow-sm sm:px-8">
            {sections.map(({ id, title, icon: Icon, content }) => (
              <section
                id={id}
                key={id}
                className="scroll-mt-5 border-b border-white/[0.075] py-8 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-violet-400/15 bg-violet-100/10 text-violet-300">
                    <Icon size={19} />
                  </span>

                  <h2 className="text-xl font-semibold tracking-tight text-[#e1e6ef]">
                    {title}
                  </h2>
                </div>

                <div className="mt-4 space-y-3 text-sm leading-7 text-[#a0a9b8] [&_li]:my-1 [&_strong]:font-semibold [&_strong]:text-[#d8dee9]">
                  {content}
                </div>
              </section>
            ))}

            {/* Helpful Tip */}
            <div className="mb-8 flex gap-3 rounded-xl border border-white/[0.075] bg-[#323845] p-4 text-sm leading-6 text-[#d8dee9]">
              <CircleHelp size={18} className="mt-1 shrink-0 text-violet-300" />

              <p>
                <strong className="font-semibold text-violet-300">Tip:</strong>{" "}
                Bookmark this page or open User guide from the navigation
                whenever you need a refresher.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
