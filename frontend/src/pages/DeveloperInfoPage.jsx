import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Briefcase, Github, Globe, Mail, ShieldCheck, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import Header from "../components/layout/Header";
import { api, errorMessage } from "../services/api";

const muted = "text-[#A0A9B8]";

export default function DeveloperInfoPage() {
  const [developer, setDeveloper] = useState(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get("/developer-info")
      .then(({ data }) => { if (active) setDeveloper(data.developer); })
      .catch((error) => { if (active) toast.error(errorMessage(error)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const links = developer ? [
    { label: "Developer Portfolio", value: developer.portfolioUrl, href: developer.portfolioUrl, Icon: Globe },
    { label: "GitHub Profile", value: developer.githubUrl, href: developer.githubUrl, Icon: Github },
    { label: "Contact Email", value: developer.contactEmail, href: developer.contactEmail ? `mailto:${developer.contactEmail}` : "", Icon: Mail },
  ].filter((item) => item.value) : [];

  return (
    <div className="min-h-screen bg-[#22262e] text-[#D8DEE9]">
      <Header />
      <main className="mx-auto max-w-3xl px-4 pb-14 pt-7 sm:px-6 sm:pt-10">
        <Link to="/" className={`inline-flex items-center gap-2 text-sm ${muted} transition hover:text-[#C7D2D5]`}>
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <div className="mt-7">
          {/* <p className="text-[11px] font-semibold uppercase tracking-[.2em] text-[#9EAFB3]">About this project</p> */}
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#E1E6EF] sm:text-3xl">Developer information</h1>
          <p className={`mt-2 text-sm leading-6 ${muted}`}>The person behind the design and development of this application.</p>
        </div>

        {loading ? (
          <div className="mt-8 rounded-3xl border border-white/[.07] bg-[#292e38] p-10 text-center text-sm text-[#A0A9B8]">Loading developer profile…</div>
        ) : developer ? (
          <section className="relative mt-8 overflow-hidden rounded-3xl border border-white/[.08] bg-gradient-to-br from-[#303945] via-[#292e38] to-[#252b34] p-6 shadow-xl shadow-black/10 sm:p-9">
            <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#B9C9CD]/[.055] blur-3xl" />
            <div className="relative flex flex-col items-center text-center">
              <div className="rounded-full border border-[#B9C9CD]/25 bg-[#B9C9CD]/[.08] p-1.5 shadow-lg shadow-black/15">
                <div className="grid size-28 place-items-center overflow-hidden rounded-full bg-[#323c46] text-[#C5D1D4] sm:size-32">
                  {developer.imageUrl && !imageFailed ? (
                    <img src={developer.imageUrl} alt={developer.name} referrerPolicy="no-referrer" onError={() => setImageFailed(true)} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-4xl font-semibold">{(developer.name || "D").trim().charAt(0).toUpperCase()}</span>
                  )}
                </div>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#B9C9CD]/15 bg-[#B9C9CD]/[.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.14em] text-[#C2CED1]">
                <ShieldCheck size={13} /> Developer
              </span>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#E6EBF0] sm:text-3xl">{developer.name}</h2>
              <p className="mt-2 inline-flex items-center gap-2 text-sm text-[#B6C2C6]"><Briefcase size={15} className="text-[#AABBC0]" />{developer.designation}</p>
            </div>

            <div className="relative mt-8 border-t border-white/[.08] pt-5">
              <p className="mb-3 text-center text-[10px] font-semibold uppercase tracking-[.18em] text-[#8996A5]">Connect</p>
              {links.length ? (
                <div className="grid gap-2 sm:grid-cols-3">
                  {links.map(({ label, value, href, Icon }) => (
                    <a key={label} href={href} target={label === "Contact Email" ? undefined : "_blank"} rel={label === "Contact Email" ? undefined : "noreferrer"} className="group flex min-w-0 items-center gap-3 rounded-xl border border-white/[.07] bg-[#222831]/65 px-3 py-3 transition hover:border-[#B9C9CD]/20 hover:bg-[#303945]">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#B9C9CD]/[.07] text-[#B9C9CD]"><Icon size={17} /></span>
                      <span className="min-w-0 text-left"><span className="block text-[10px] text-[#8996A5]">{label}</span><span className="mt-0.5 block truncate text-xs font-medium text-[#D1D9E0] group-hover:text-[#E5ECEF]">{label === "Contact Email" ? value : value.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span></span>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-center text-xs text-[#8996A5]">Developer contact links will appear here.</p>
              )}
            </div>
            <div className="relative mt-6 flex items-center justify-center gap-2 text-[10px] text-[#7F8B99]"><UserRound size={13} /> Built with care for a better everyday workflow</div>
          </section>
        ) : null}
      </main>
    </div>
  );
}
