export default function Footer() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-center sm:flex-row">
      <p className="text-xs text-[#A0A9B8]">
        © {new Date().getFullYear()} Todo App. All rights reserved. | Version
        : 2.5.9
      </p>

      <p className="text-xs text-[#A0A9B8]">
        <span className="mr-1 font-semibold text-[#B9C9CD]">{"</>"}</span>
        Developed by :
        <span className="ml-1 font-medium text-[#D8DEE9]">Md. Abdur Rab</span>
      </p>
    </div>
  );
}
