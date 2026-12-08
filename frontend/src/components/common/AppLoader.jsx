import { ClipboardCheck } from "lucide-react";

export default function AppLoader() {
  return (
    <main
      role="status"
      aria-live="polite"
      aria-label="Loading Todo workspace"
      className="flex min-h-screen items-center justify-center bg-[#22262e] px-6 text-[#D8DEE9]"
    >
      <div className="flex flex-col items-center">
        <ClipboardCheck
          size={52}
          strokeWidth={1.6}
          className="text-[#B9C9CD]"
          aria-hidden="true"
        />

        <div className="mt-6 flex items-center gap-1.5" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-[#B9C9CD] animate-pulse [animation-delay:0ms] motion-reduce:animate-none" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#B9C9CD]/70 animate-pulse [animation-delay:180ms] motion-reduce:animate-none" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#B9C9CD]/40 animate-pulse [animation-delay:360ms] motion-reduce:animate-none" />
        </div>
      </div>
    </main>
  );
}
