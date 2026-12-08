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
        <div className="relative grid h-24 w-24 place-items-center">
          <div className="absolute inset-1 rounded-[28px] border border-[#B9C9CD]/10 bg-[#292E38] shadow-[0_18px_55px_rgba(0,0,0,0.22)]" />

          <div className="absolute inset-0 rounded-[32px] border-[3px] border-[#B9C9CD]/10 border-t-[#B9C9CD] border-r-[#B9C9CD]/45 animate-spin motion-reduce:animate-none" />

          <div className="relative grid h-14 w-14 place-items-center rounded-2xl bg-[#323845] text-[#B9C9CD] shadow-inner shadow-black/10">
            <ClipboardCheck size={30} strokeWidth={1.8} />
          </div>

          <span className="absolute -right-0.5 top-2 h-2.5 w-2.5 rounded-full bg-[#7CCBA2] shadow-[0_0_14px_rgba(124,203,162,0.55)] animate-pulse motion-reduce:animate-none" />
        </div>

        <h1 className="mt-6 text-lg font-semibold tracking-wide text-[#D8DEE9]">
          Todo
        </h1>

        <p className="mt-2 text-sm text-[#A0A9B8]">
          Getting your workspace ready
        </p>

        <div className="mt-5 flex items-center gap-1.5" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-[#B9C9CD] animate-pulse [animation-delay:0ms] motion-reduce:animate-none" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#B9C9CD]/70 animate-pulse [animation-delay:180ms] motion-reduce:animate-none" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#B9C9CD]/40 animate-pulse [animation-delay:360ms] motion-reduce:animate-none" />
        </div>
      </div>
    </main>
  );
}
