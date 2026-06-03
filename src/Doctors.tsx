import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { Stethoscope, Plus, X, Pencil, Trash2 } from "lucide-react";

type Doctor = {
  id: string;
  full_name: string;
  specialty: string | null;
  phone: string | null;
  color: string;
  created_at: string;
};

const empty = { full_name: "", specialty: "", phone: "", color: "#39A0D3" };

const colors = ["#39A0D3", "#286485", "#1B4259", "#13334C", "#7C3AED", "#059669", "#DC2626", "#D97706"];

export default function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...empty });
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("doctors")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setDoctors(data as Doctor[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openNew() {
    setEditId(null);
    setForm({ ...empty });
    setError("");
    setOpen(true);
  }

  function openEdit(d: Doctor) {
    setEditId(d.id);
    setForm({
      full_name: d.full_name,
      specialty: d.specialty || "",
      phone: d.phone || "",
      color: d.color || "#39A0D3",
    });
    setError("");
    setOpen(true);
  }

  async function save() {
    if (!form.full_name.trim()) {
      setError("Shifokor F.I.O majburiy");
      return;
    }
    setSaving(true);
    setError("");
    const payload = {
      full_name: form.full_name.trim(),
      specialty: form.specialty || null,
      phone: form.phone || null,
      color: form.color,
    };
    const { error } = editId
      ? await supabase.from("doctors").update(payload).eq("id", editId)
      : await supabase.from("doctors").insert(payload);
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    if (!confirm("Shifokorni o'chirmoqchimisiz?")) return;
    const { error } = await supabase.from("doctors").delete().eq("id", id);
    if (error) alert(error.message);
    else load();
  }

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#13334C]">Shifokorlar</h1>
        <button
          onClick={openNew}
          className="flex items-center gap-2 bg-[#39A0D3] hover:bg-[#286485] text-white px-4 py-2 rounded-lg font-medium transition"
        >
          <Plus size={18} />
          Shifokor qo'shish
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400">Yuklanmoqda...</p>
      ) : doctors.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-10 text-center text-gray-400">
          Hali shifokor qo'shilmagan
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {doctors.map((d) => (
            <div key={d.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-start gap-3">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: d.color }}
              >
                <Stethoscope size={22} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[#13334C] truncate">{d.full_name}</p>
                <p className="text-sm text-gray-500">{d.specialty || "Mutaxassislik ko'rsatilmagan"}</p>
                <p className="text-sm text-gray-400">{d.phone || "-"}</p>
              </div>
              <div className="flex flex-col gap-2">
                <button onClick={() => openEdit(d)} className="text-gray-400 hover:text-[#39A0D3]" title="Tahrirlash">
                  <Pencil size={18} />
                </button>
                <button onClick={() => remove(d.id)} className="text-gray-400 hover:text-red-500" title="O'chirish">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[#13334C]">
                {editId ? "Shifokorni tahrirlash" : "Yangi shifokor"}
              </h2>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">F.I.O *</label>
                <input
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Mutaxassislik</label>
                <input
                  value={form.specialty}
                  onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                  placeholder="Masalan: Terapevt, Ortodont..."
                  className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Telefon</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Rang (kalendarda)</label>
                <div className="flex gap-2 flex-wrap">
                  {colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => setForm({ ...form, color: c })}
                      className={`w-8 h-8 rounded-full border-2 ${form.color === c ? "border-[#13334C]" : "border-transparent"}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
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