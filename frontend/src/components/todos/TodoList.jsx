import { useDispatch, useSelector } from "react-redux";
import {
  Search,
  X,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  RotateCcw,
} from "lucide-react";

import {
  setFilters,
  clearFilters,
  fetchTodos,
} from "../../features/todos/todoSlice";

import { inputClass, secondaryClass } from "../common/Controls";
import TodoItem from "./TodoItem";

export default function TodoList({ onEdit, onDelete, onStatus, onPriority }) {
  const dispatch = useDispatch();

  const { items, total, pages, filters, loading, error } = useSelector(
    (state) => state.todos,
  );

  const change = (key) => (e) =>
    dispatch(setFilters({ [key]: e.target.value }));

  const hasFilters = Boolean(
    filters.search || filters.priority || filters.status,
  );

  return (
    <section
      id="todos"
      className="scroll-mt-4 overflow-visible rounded-xl border border-white/[.075] bg-[#292e38] shadow-sm shadow-black/[.06]"
    >
      <div className="px-3.5 py-4 sm:px-5 sm:py-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-[#e1e6ef] sm:text-base">
              Your todos{" "}
              <span className="text-xs font-normal text-[#929dad] sm:text-sm">
                {loading ? "" : `(${total})`}
              </span>
            </h2>

            <p className="mt-0.5 text-[11px] text-[#929dad] sm:hidden">
              Search, filter and manage your tasks.
            </p>
          </div>

          <p className="hidden text-xs text-[#929dad] sm:block">
            Double-click a todo to edit
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-2.5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
          <div className="relative col-span-2 min-w-0 lg:col-span-1">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8290a2]"
            />

            <input
              type="search"
              aria-label="Search todos"
              placeholder="Search your todos..."
              value={filters.search}
              onChange={change("search")}
              className={`${inputClass} !h-10 !pl-9 !pr-9 !text-xs sm:!text-sm`}
            />

            {filters.search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => dispatch(setFilters({ search: "" }))}
                className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-[#929dad] transition-colors hover:bg-white/[.06] hover:text-[#e1e6ef]"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by priority"
            className={`${inputClass} !h-10 min-w-0 !px-2 !text-xs sm:!px-3 sm:!text-sm`}
            value={filters.priority}
            onChange={change("priority")}
          >
            <option value="">All priorities</option>
            {["Low", "Medium", "High", "Urgent"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            className={`${inputClass} !h-10 min-w-0 !px-2 !text-xs sm:!px-3 sm:!text-sm`}
            value={filters.status}
            onChange={change("status")}
          >
            <option value="">All statuses</option>
            {["Pending", "In Progress", "Done"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <select
            aria-label="Sort todos"
            className={`${inputClass} !h-10 min-w-0 !px-2 !text-xs sm:!px-3 sm:!text-sm`}
            value={filters.sort}
            onChange={change("sort")}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>

          <button
            type="button"
            disabled={!hasFilters && filters.sort === "newest"}
            onClick={() => dispatch(clearFilters())}
            className={`${secondaryClass} col-span-2 w-full !min-h-10 !py-2 text-xs sm:col-span-2 sm:text-sm lg:col-span-1 lg:w-auto`}
          >
            <RotateCcw size={14} />
            Clear
          </button>
        </div>
      </div>

      {loading ? (
        <div
          aria-label="Loading todos"
          className="space-y-4 border-t border-white/[.07] p-4 sm:p-6"
        >
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="animate-pulse space-y-3 motion-reduce:animate-none"
            >
              <div className="h-3 w-24 rounded bg-[#454c59]/70" />
              <div className="h-4 w-2/3 rounded bg-[#454c59]/70" />
              <div className="h-3 w-1/2 rounded bg-[#454c59]/70" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="border-t border-white/[.07] p-6 text-center sm:p-8"
        >
          <p className="text-sm text-rose-300">{error}</p>

          <button
            type="button"
            onClick={() => dispatch(fetchTodos())}
            className={`${secondaryClass} mt-4`}
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      ) : items.length ? (
        items.map((todo) => (
          <TodoItem
            key={todo._id}
            todo={todo}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatus={onStatus}
            onPriority={onPriority}
          />
        ))
      ) : (
        <div className="border-t border-white/[.07] px-5 py-8 text-center sm:px-6 sm:py-10">
          <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl border border-white/[.06] bg-[#323845] text-violet-300">
            <ClipboardList size={21} />
          </div>

          <h3 className="mt-3 text-sm font-semibold text-[#d8dee9]">
            {hasFilters ? "No matching todos" : "A clear slate"}
          </h3>

          <p className="mt-1.5 text-xs text-[#a0a9b8] sm:text-sm">
            {hasFilters
              ? "Try a different search or filter."
              : "Add your first todo above to get started."}
          </p>

          {hasFilters && (
            <button
              type="button"
              onClick={() => dispatch(clearFilters())}
              className="mt-3 text-sm font-semibold text-violet-300 transition-colors hover:text-violet-200"
            >
              Clear
            </button>
          )}
        </div>
      )}

      {pages > 1 && (
        <nav
          aria-label="Todo pages"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] px-3.5 py-3.5 sm:px-5 sm:py-4"
        >
          <span className="text-xs text-[#a0a9b8] sm:text-sm">
            Page {filters.page} of {pages}
          </span>

          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous page"
              disabled={filters.page <= 1 || loading}
              onClick={() => dispatch(setFilters({ page: filters.page - 1 }))}
              className={`${secondaryClass} !min-h-9 !px-2.5 !py-1 text-xs sm:!px-3 sm:text-sm`}
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <button
              type="button"
              aria-label="Next page"
              disabled={filters.page >= pages || loading}
              onClick={() => dispatch(setFilters({ page: filters.page + 1 }))}
              className={`${secondaryClass} !min-h-9 !px-2.5 !py-1 text-xs sm:!px-3 sm:text-sm`}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </nav>
      )}
    </section>
  );
}
