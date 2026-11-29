import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error(error);
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[#22262e] p-6 text-center text-[#d8dee9]">
          <div className="max-w-md rounded-2xl border border-[#454c59] bg-[#292e38] p-7 shadow-xl shadow-black/10">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl border border-rose-400/15 bg-rose-400/[.08] text-rose-300">
              <span className="text-xl font-semibold">!</span>
            </div>

            <h1 className="mt-5 text-2xl font-semibold">
              Something went wrong
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#a0a9b8]">
              Reload the page to try again.
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-10 items-center justify-center rounded-lg border border-violet-400/20 bg-violet-500 px-5 py-2 text-sm font-semibold text-[#171521] transition-colors hover:bg-violet-400"
            >
              Reload
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
