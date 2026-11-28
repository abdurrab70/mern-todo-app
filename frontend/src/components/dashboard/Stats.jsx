import { useDispatch, useSelector } from "react-redux";
import { setFilters } from "../../features/todos/todoSlice";

const cards = [
  { label: "Total Todos", type: "total" },
  { label: "Pending", type: "status" },
  { label: "In Progress", type: "status" },
  { label: "Done", type: "status" },
  { label: "Low", type: "priority" },
  { label: "Medium", type: "priority" },
  { label: "High", type: "priority" },
  { label: "Urgent", type: "priority" },
];

const cardAccent = {
  "Total Todos": "text-sky-300",
  Pending: "text-amber-300",
  "In Progress": "text-blue-300",
  Done: "text-emerald-300",
  Low: "text-slate-300",
  Medium: "text-sky-300",
  High: "text-orange-300",
  Urgent: "text-rose-300",
};

export default function Stats() {
  const dispatch = useDispatch();
  const { stats, statsError, filters } = useSelector((state) => state.todos);

  return (
    <section aria-label="Todo statistics">
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5 lg:grid-cols-8">
        {cards.map(({ label, type }) => {
          const value = !stats
            ? "–"
            : type === "total"
              ? stats.total
              : stats[type][label];

          const active = type !== "total" && filters[type] === label;

          return (
            <button
              key={label}
              type="button"
              onClick={() =>
                dispatch(
                  setFilters(
                    type === "total"
                      ? { priority: "", status: "" }
                      : { [type]: active ? "" : label },
                  ),
                )
              }
              aria-pressed={
                type === "total" ? !filters.priority && !filters.status : active
              }
              className={`flex min-h-[58px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl border px-0.5 py-1.5 text-center transition duration-150 hover:border-sky-400/40 hover:bg-slate-800/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 motion-reduce:transition-none sm:min-h-[76px] sm:gap-1 sm:px-2 sm:py-2 ${
                active
                  ? "border-sky-400/60 bg-sky-400/[.08]"
                  : "border-white/[.08] bg-[#1c2633]"
              }`}
            >
              <span className="break-words text-[9px] font-medium leading-3 text-slate-400 sm:text-xs sm:leading-4">
                {label}
              </span>
              <span
                className={`text-base font-semibold leading-5 tabular-nums sm:text-xl sm:leading-6 ${
                  cardAccent[label]
                }`}
              >
                {value}
              </span>
            </button>
          );
        })}
      </div>

      {statsError && (
        <p role="alert" className="mt-2 text-xs text-rose-300 sm:text-sm">
          Could not load statistics: {statsError}
        </p>
      )}
    </section>
  );
}
