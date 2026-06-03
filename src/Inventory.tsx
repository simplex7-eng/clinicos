import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { Plus, X, Pencil, Trash2, AlertTriangle } from "lucide-react";

type Item = {
  id: string;
  name: string;
  unit: string | null;
  quantity: number;
  min_quantity: number;
  price: number;
  created_at: string;
};

const empty = { name: "", unit: "dona", quantity: "", min_quantity: "", price: "" };

function fmt(n: number) {
  return new Intl.NumberFormat("uz-UZ").format(n);
}

export default function Inventory() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...empty });
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("inventory")
      .select("*")
      .order("name", { ascending: true });
    if (error) setError(error.message);
    else setItems(data as Item[]);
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

  function openEdit(it: Item) {
    setEditId(it.id);
    setForm({
      name: it.name,
      unit: it.unit || "dona",
      quantity: String(it.quantity),
      min_quantity: String(it.min_quantity),
      price: String(it.price),
    });
    setError("");
    setOpen(true);
  }

  async function save() {
    if (!form.name.trim()) {
      setError("Nomi majburiy");
      return;
    }
    setSaving(true);
    setError("");
    const payload = {
      name: form.name.trim(),
      unit: form.unit || null,
      quantity: Number(form.quantity) || 0,
      min_quantity: Number(form.min_quantity) || 0,
      price: Number(form.price) || 0,
    };
    const { error } = editId
      ? await supabase.from("inventory").update(payload).eq("id", editId)
      : await supabase.from("inventory").insert(payload);
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    if (!confirm("Materialni o'chirmoqchimisiz?")) return;
    const { error } = await supabase.from("inventory").delete().eq("id", id);
    if (error) alert(error.message);
    else load();
  }

  const lowCount = items.filter((i) => i.quantity <= i.min_quantity).length;

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#13334C]">Ombor</h1>
        <button
          onClick={openNew}
          className="flex items-center gap-2 bg-[#39A0D3] hover:bg-[#286485] text-white px-4 py-2 rounded-lg font-medium transition"
        >
          <Plus size={18} />
          Material qo'shish
        </button>
      </div>

      {lowCount > 0 && (
        <div className="flex items-center gap-2 bg-amber-50 text-amber-700 rounded-lg px-4 py-2 mb-4 text-sm">
          <AlertTriangle size={18} />
          {lowCount} ta material zaxirasi kam qolgan
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-xs uppercase text-gray-400 border-b border-gray-100">
              <th className="px-4 py-3">Material</th>
              <th className="px-4 py-3">Miqdor</th>
              <th className="px-4 py-3">Birlik</th>
              <th className="px-4 py-3 text-right">Narx</th>
              <th className="px-4 py-3 text-right">Amal</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">Yuklanmoqda...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">Materiallar yo'q</td></tr>
            ) : (
              items.map((it) => {
                const low = it.quantity <= it.min_quantity;
                return (
                  <tr key={it.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-[#13334C]">{it.name}</td>
                    <td className="px-4 py-3">
                      <span className={low ? "text-red-500 font-semibold" : "text-gray-600"}>{fmt(it.quantity)}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{it.unit || "-"}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{fmt(it.price)} so'm</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-3">
                        <button onClick={() => openEdit(it)} className="text-gray-400 hover:text-[#39A0D3]"><Pencil size={17} /></button>
                        <button onClick={() => remove(it.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={17} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[#13334C]">{editId ? "Materialni tahrirlash" : "Yangi material"}</h2>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Nomi *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-[#13334C]">Miqdor</label>
                  <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-[#13334C]">Birlik</label>
                  <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-[#13334C]">Minimal zaxira</label>
                  <input type="number" value={form.min_quantity} onChange={(e) => setForm({ ...form, min_quantity: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-[#13334C]">Narx (so'm)</label>
                  <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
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