import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus, Save, UserRound, Upload, X } from "lucide-react";
import { api, errorMessage } from "../../services/api";

const initial = { name: "Md. Abdur Rab", designation: "MERN Stack Developer", imageUrl: "", portfolioUrl: "", githubUrl: "", contactEmail: "" };
const inputClass = "mt-1.5 h-10 w-full rounded-xl border border-white/[.09] bg-[#222831] px-3 text-sm text-[#D8DEE9] outline-none transition placeholder:text-[#718092] focus:border-[#B9C9CD]/35";
const labelClass = "text-xs font-medium text-[#AEB9C7]";

export default function DeveloperInfoEditor() {
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [localPreview, setLocalPreview] = useState("");

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/developer-info/admin");
      setForm({ ...initial, ...(data.developer || {}) });
      setImageFailed(false);
      setSelectedImage(null);
      setLocalPreview("");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!selectedImage) { setLocalPreview(""); return; }
    const url = URL.createObjectURL(selectedImage);
    setLocalPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedImage]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    if (field === "imageUrl") { setImageFailed(false); setSelectedImage(null); }
  }

  function chooseImage(file) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { toast.error("Choose a JPG, PNG, or WebP image."); return; }
    if (file.size > 650 * 1024) { toast.error("Image must be 650 KB or smaller."); return; }
    setSelectedImage(file);
    setImageFailed(false);
    setForm((current) => ({ ...current, imageUrl: "" }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      let payload = { ...form };
      if (selectedImage) {
        const uploaded = await api.post("/developer-info/image/admin", selectedImage, {
          headers: { "Content-Type": selectedImage.type }, timeout: 30000,
        });
        payload.imageUrl = uploaded.data.imageUrl;
      }
      const { data } = await api.put("/developer-info/admin", payload);
      setForm({ ...initial, ...data.developer });
      setSelectedImage(null);
      toast.success(data.message || "Developer information saved.");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-white/[.07] bg-[#292e38] shadow-lg shadow-black/[.08]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.07] p-4 sm:p-5">
        <div><h2 className="text-sm font-semibold text-[#E1E6EF]">Developer identity card</h2><p className="mt-1 text-xs text-[#A0A9B8]">Update the profile shown under Account Settings → Developer information.</p></div>
        <button type="button" onClick={load} disabled={loading || saving} className="rounded-lg border border-white/[.09] bg-[#323845] px-3 py-2 text-xs font-semibold text-[#D8DEE9] hover:border-[#B9C9CD]/25 disabled:opacity-50">Refresh</button>
      </div>
      {loading ? <div className="p-10 text-center text-sm text-[#A0A9B8]">Loading developer profile…</div> : (
        <form onSubmit={submit} className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <label className={labelClass}>Developer name<input className={inputClass} value={form.name} onChange={e => update("name", e.target.value)} minLength={2} maxLength={80} required /></label>
            <label className={labelClass}>Designation<input className={inputClass} value={form.designation} onChange={e => update("designation", e.target.value)} minLength={2} maxLength={100} required /></label>
            <label className={labelClass}>Portfolio URL<input className={inputClass} type="url" value={form.portfolioUrl} onChange={e => update("portfolioUrl", e.target.value)} placeholder="https://your-portfolio.com" /></label>
            <label className={labelClass}>GitHub profile URL<input className={inputClass} type="url" value={form.githubUrl} onChange={e => update("githubUrl", e.target.value)} placeholder="https://github.com/username" /></label>
            <label className={`${labelClass} sm:col-span-2`}>Contact email<input className={inputClass} type="email" value={form.contactEmail} onChange={e => update("contactEmail", e.target.value)} placeholder="hello@example.com" /></label>
            <div className="sm:col-span-2">
              <label className={labelClass}>Upload profile image</label>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#B9C9CD]/20 bg-[#B9C9CD]/[.08] px-3 text-xs font-semibold text-[#D4DEE1] transition hover:bg-[#B9C9CD]/[.13]">
                  <Upload size={14} /> Choose image
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e => chooseImage(e.target.files?.[0])} />
                </label>
                {selectedImage && <span className="max-w-[190px] truncate text-xs text-[#A0A9B8]">{selectedImage.name}</span>}
                {selectedImage && <button type="button" onClick={() => setSelectedImage(null)} className="inline-flex items-center gap-1 text-xs text-[#A0A9B8] hover:text-[#D8DEE9]"><X size={13}/> Remove</button>}
              </div>
              <p className="mt-1.5 text-[11px] leading-5 text-[#8793A2]">JPG, PNG or WebP · maximum 650 KB. Uploaded image is stored in MongoDB and remains available after server restarts.</p>
              <label className={`${labelClass} mt-3 block`}>Or use an image URL<input className={inputClass} type="url" value={form.imageUrl} onChange={e => update("imageUrl", e.target.value)} placeholder="https://example.com/profile-photo.jpg" /></label>
            </div>
            <div className="sm:col-span-2"><button disabled={saving} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#B9C9CD]/20 bg-[#B9C9CD]/[.10] px-4 text-sm font-semibold text-[#D4DEE1] transition hover:bg-[#B9C9CD]/[.15] disabled:opacity-50"><Save size={15}/>{saving ? "Saving…" : "Save developer information"}</button></div>
          </div>
          <aside className="flex flex-col items-center justify-center rounded-2xl border border-white/[.06] bg-[#222831]/70 p-5 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#8793A2]">Avatar preview</p>
            <div className="mt-4 grid size-28 place-items-center overflow-hidden rounded-full border border-[#B9C9CD]/25 bg-[#323c46] text-[#C5D1D4] shadow-lg shadow-black/15">
              {(localPreview || form.imageUrl) && !imageFailed ? <img src={localPreview || form.imageUrl} alt="Developer preview" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} className="h-full w-full object-cover"/> : <span className="text-4xl font-semibold">{(form.name || "D").trim().charAt(0).toUpperCase() || <UserRound size={34}/>}</span>}
            </div>
            <p className="mt-4 text-sm font-semibold text-[#E1E6EF]">{form.name || "Developer name"}</p>
            <p className="mt-1 text-xs text-[#A0A9B8]">{form.designation || "Designation"}</p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-[10px] text-[#8793A2]"><ImagePlus size={12}/> Circular profile image</div>
          </aside>
        </form>
      )}
    </section>
  );
}
