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
  "Total Todos": "text-[#D0DADD]",
  Pending: "text-[#AEBBC0]",
  "In Progress": "text-[#B9C9CD]",
  Done: "text-[#D0DADD]",
  Low: "text-[#AEBBC0]",
  Medium: "text-[#B9C9CD]",
  High: "text-[#C4D0D3]",
  Urgent: "text-[#D0DADD]",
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
              className={`flex min-h-[62px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl border px-0.5 py-2 text-center transition-colors duration-150 hover:border-[#B9C9CD]/30 hover:bg-[#323845] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B9C9CD] motion-reduce:transition-none sm:min-h-[76px] sm:gap-1 sm:px-2 ${
                active
                  ? "border-[#B9C9CD]/40 bg-[#B9C9CD]/[.09]"
                  : "border-white/[.07] bg-[#292e38]"
              }`}
            >
              <span className="break-words text-[9px] font-medium leading-3 text-[#a0a9b8] sm:text-xs sm:leading-4">
                {label}
              </span>

              <span
                className={`text-base font-semibold leading-5 tabular-nums sm:text-xl sm:leading-6 ${cardAccent[label]}`}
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
