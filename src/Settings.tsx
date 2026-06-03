import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { Plus, X, Pencil, Trash2 } from "lucide-react";

type Service = {
  id: string;
  name: string;
  category: string | null;
  price: number;
  created_at: string;
};

const empty = { name: "", category: "", price: "" };

function fmt(n: number) {
  return new Intl.NumberFormat("uz-UZ").format(n) + " so'm";
}

export default function Settings() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...empty });
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("name", { ascending: true });
    if (error) setError(error.message);
    else setServices(data as Service[]);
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

  function openEdit(s: Service) {
    setEditId(s.id);
    setForm({ name: s.name, category: s.category || "", price: String(s.price) });
    setError("");
    setOpen(true);
  }

  async function save() {
    if (!form.name.trim()) {
      setError("Xizmat nomi majburiy");
      return;
    }
    setSaving(true);
    setError("");
    const payload = {
      name: form.name.trim(),
      category: form.category || null,
      price: Number(form.price) || 0,
    };
    const { error } = editId
      ? await supabase.from("services").update(payload).eq("id", editId)
      : await supabase.from("services").insert(payload);
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    if (!confirm("Xizmatni o'chirmoqchimisiz?")) return;
    const { error } = await supabase.from("services").delete().eq("id", id);
    if (error) alert(error.message);
    else load();
  }

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-bold text-[#13334C] mb-6">Sozlamalar</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-[#13334C]">Xizmatlar va narxlar</h2>
          <button
            onClick={openNew}
            className="flex items-center gap-2 bg-[#39A0D3] hover:bg-[#286485] text-white px-4 py-2 rounded-lg font-medium transition"
          >
            <Plus size={18} />
            Xizmat qo'shish
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs uppercase text-gray-400 border-b border-gray-100">
                <th className="px-4 py-3">Xizmat</th>
                <th className="px-4 py-3">Kategoriya</th>
                <th className="px-4 py-3 text-right">Narx</th>
                <th className="px-4 py-3 text-right">Amal</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400">Yuklanmoqda...</td></tr>
              ) : services.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400">Xizmatlar yo'q</td></tr>
              ) : (
                services.map((s) => (
                  <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-[#13334C]">{s.name}</td>
                    <td className="px-4 py-3 text-gray-600">{s.category || "-"}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{fmt(s.price)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-3">
                        <button onClick={() => openEdit(s)} className="text-gray-400 hover:text-[#39A0D3]"><Pencil size={17} /></button>
                        <button onClick={() => remove(s.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={17} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[#13334C]">{editId ? "Xizmatni tahrirlash" : "Yangi xizmat"}</h2>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Xizmat nomi *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Kategoriya</label>
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Ortodontiya, Implantatsiya..." className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Narx (so'm)</label>
                <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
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