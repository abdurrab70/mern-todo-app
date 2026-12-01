
export default function Footer() {
  return (
    <footer className="w-full border-t border-white/[0.06] bg-[#1F232B] px-4 py-4">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-center sm:flex-row">
        <p className="text-xs text-[#A0A9B8]">
          © {new Date().getFullYear()} Todo App. All rights reserved. | Version
          : 2.5.9
        </p>

        {/* <p className="flex items-center gap-1.5 text-xs text-[#A0A9B8]">
          Develop by :
          <Heart size={13} className="fill-rose-400 text-rose-400" />
          <span className="font-medium text-[#D8DEE9]">Abdur Rab</span>
        </p> */}
        <p className="text-xs text-[#A0A9B8]">
          <span className="mr-1 font-semibold text-[#B9C9CD]">{"</>"}</span>
          Developed by :<span className="ml-1 font-medium">Md. Abdur Rab</span>
        </p>
      </div>
    </footer>
  );
}
