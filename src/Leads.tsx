import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { Plus, X, ChevronLeft, ChevronRight, Phone, Trash2 } from "lucide-react";

type Lead = {
  id: string;
  full_name: string;
  phone: string | null;
  source: string | null;
  status: string;
  note: string | null;
  created_at: string;
};

const stages = ["Yangi", "Bog'lanildi", "O'ylab ko'radi", "Qabulga yozildi", "Rad etdi"];
const stageColors: Record<string, string> = {
  "Yangi": "#39A0D3",
  "Bog'lanildi": "#286485",
  "O'ylab ko'radi": "#D97706",
  "Qabulga yozildi": "#059669",
  "Rad etdi": "#DC2626",
};

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ full_name: "", phone: "", source: "", note: "" });

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setLeads(data as Lead[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function save() {
    if (!form.full_name.trim()) {
      setError("Ism majburiy");
      return;
    }
    setSaving(true);
    setError("");
    const { error } = await supabase.from("leads").insert({
      full_name: form.full_name.trim(),
      phone: form.phone || null,
      source: form.source || null,
      note: form.note || null,
      status: "Yangi",
    });
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setForm({ full_name: "", phone: "", source: "", note: "" });
    setOpen(false);
    load();
  }

  async function move(lead: Lead, dir: number) {
    const idx = stages.indexOf(lead.status);
    const next = stages[idx + dir];
    if (!next) return;
    const { error } = await supabase.from("leads").update({ status: next }).eq("id", lead.id);
    if (error) alert(error.message);
    else load();
  }

  async function remove(id: string) {
    if (!confirm("Lidni o'chirmoqchimisiz?")) return;
    const { error } = await supabase.from("leads").delete().eq("id", id);
    if (error) alert(error.message);
    else load();
  }

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#13334C]">Lidlar</h1>
        <button
          onClick={() => { setError(""); setOpen(true); }}
          className="flex items-center gap-2 bg-[#39A0D3] hover:bg-[#286485] text-white px-4 py-2 rounded-lg font-medium transition"
        >
          <Plus size={18} />
          Lid qo'shish
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400">Yuklanmoqda...</p>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {stages.map((stage) => {
            const items = leads.filter((l) => l.status === stage);
            return (
              <div key={stage} className="bg-gray-50 rounded-xl p-3 min-w-[260px] w-[260px] shrink-0">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: stageColors[stage] }} />
                  <span className="font-semibold text-sm text-[#13334C]">{stage}</span>
                  <span className="ml-auto text-xs bg-white rounded-full px-2 py-0.5 text-gray-500">{items.length}</span>
                </div>
                <div className="flex flex-col gap-2">
                  {items.map((l) => {
                    const idx = stages.indexOf(l.status);
                    return (
                      <div key={l.id} className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                        <div className="flex items-start justify-between">
                          <p className="font-medium text-[#13334C]">{l.full_name}</p>
                          <button onClick={() => remove(l.id)} className="text-gray-300 hover:text-red-500"><Trash2 size={15} /></button>
                        </div>
                        {l.phone && <p className="text-xs text-gray-500 flex items-center gap-1 mt-1"><Phone size={12} /> {l.phone}</p>}
                        {l.source && <p className="text-xs text-gray-400 mt-1">Manba: {l.source}</p>}
                        {l.note && <p className="text-xs text-gray-400 mt-1">{l.note}</p>}
                        <div className="flex justify-between mt-2 pt-2 border-t border-gray-50">
                          <button onClick={() => move(l, -1)} disabled={idx === 0} className="text-gray-400 hover:text-[#39A0D3] disabled:opacity-30"><ChevronLeft size={16} /></button>
                          <button onClick={() => move(l, 1)} disabled={idx === stages.length - 1} className="text-gray-400 hover:text-[#39A0D3] disabled:opacity-30"><ChevronRight size={16} /></button>
                        </div>
                      </div>
                    );
                  })}
                  {items.length === 0 && <p className="text-xs text-gray-300 text-center py-2">Bo'sh</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[#13334C]">Yangi lid</h2>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Ism *</label>
                <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Telefon</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Manba</label>
                <input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="Instagram, Telegram, Tavsiya..." className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Izoh</label>
                <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={2} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50">Bekor qilish</button>
              <button onClick={save} disabled={saving} className="px-4 py-2 rounded-lg bg-[#39A0D3] hover:bg-[#286485] text-white font-medium disabled:opacity-50">
                {saving ? "Saqlanmoqda..." : "Saqlash"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}