import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { Plus, X, TrendingUp, TrendingDown, Wallet } from "lucide-react";

type Patient = { id: string; last_name: string; first_name: string };
type Payment = {
  id: string;
  patient_id: string | null;
  amount: number;
  type: string;
  method: string | null;
  paid_at: string;
  note: string | null;
  patients?: { last_name: string; first_name: string } | null;
};

const methods = ["Naqd", "Karta", "O'tkazma"];
const filters = [
  { key: "today", label: "Bugun" },
  { key: "month", label: "Shu oy" },
  { key: "all", label: "Hammasi" },
];

function fmt(n: number) {
  return new Intl.NumberFormat("uz-UZ").format(n) + " so'm";
}

export default function Finance() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("month");
  const [form, setForm] = useState({ patient_id: "", amount: "", type: "income", method: "Naqd", note: "" });

  async function load() {
    setLoading(true);
    const [pay, pat] = await Promise.all([
      supabase.from("payments").select("*, patients(last_name, first_name)").order("paid_at", { ascending: false }),
      supabase.from("patients").select("id, last_name, first_name"),
    ]);
    if (pay.error) setError(pay.error.message);
    else setPayments(pay.data as Payment[]);
    if (pat.data) setPatients(pat.data as Patient[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function save() {
    const amt = Number(form.amount);
    if (!amt || amt <= 0) { setError("To'g'ri summa kiriting"); return; }
    setSaving(true);
    setError("");
    const { error } = await supabase.from("payments").insert({
      patient_id: form.patient_id || null,
      amount: amt,
      type: form.type,
      method: form.method,
      note: form.note || null,
    });
    setSaving(false);
    if (error) { setError(error.message); return; }
    setForm({ patient_id: "", amount: "", type: "income", method: "Naqd", note: "" });
    setOpen(false);
    load();
  }

  const now = new Date();
  const inPeriod = (p: Payment) => {
    const d = new Date(p.paid_at);
    if (period === "today") return d.toDateString() === now.toDateString();
    if (period === "month") return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    return true;
  };

  const list = payments.filter(inPeriod);
  const income = list.filter((p) => p.type === "income").reduce((s, p) => s + Number(p.amount), 0);
  const debt = list.filter((p) => p.type === "debt").reduce((s, p) => s + Number(p.amount), 0);
  const profit = income - debt;

  return (
    <div className="p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-[#13334C]">Moliya</h1>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 rounded-lg p-1">
            {filters.map((f) => (
              <button key={f.key} onClick={() => setPeriod(f.key)} className={`px-3 py-1.5 rounded-md text-sm font-medium ${period === f.key ? "bg-white text-[#286485] shadow-sm" : "text-gray-500"}`}>
                {f.label}
              </button>
            ))}
          </div>
          <button onClick={() => { setError(""); setOpen(true); }} className="flex items-center gap-2 bg-[#39A0D3] hover:bg-[#286485] text-white px-4 py-2 rounded-lg font-medium transition">
            <Plus size={18} /> To'lov qo'shish
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-green-50 text-green-600 flex items-center justify-center"><TrendingUp size={22} /></div>
          <div><p className="text-sm text-gray-500">Daromad</p><p className="text-xl font-bold text-[#13334C]">{fmt(income)}</p></div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-red-50 text-red-500 flex items-center justify-center"><TrendingDown size={22} /></div>
          <div><p className="text-sm text-gray-500">Qarzlar</p><p className="text-xl font-bold text-[#13334C]">{fmt(debt)}</p></div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#39A0D3]/10 text-[#286485] flex items-center justify-center"><Wallet size={22} /></div>
          <div><p className="text-sm text-gray-500">Sof foyda</p><p className="text-xl font-bold text-[#13334C]">{fmt(profit)}</p></div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-xs uppercase text-gray-400 border-b border-gray-100">
              <th className="px-4 py-3">Sana</th>
              <th className="px-4 py-3">Bemor</th>
              <th className="px-4 py-3">Turi</th>
              <th className="px-4 py-3">Usul</th>
              <th className="px-4 py-3 text-right">Summa</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">Yuklanmoqda...</td></tr>
            ) : list.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">Bu davrda to'lovlar yo'q</td></tr>
            ) : (
              list.map((p) => (
                <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-600">{new Date(p.paid_at).toLocaleDateString("uz-UZ")}</td>
                  <td className="px-4 py-3 font-medium text-[#13334C]">{p.patients ? `${p.patients.last_name} ${p.patients.first_name}` : "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${p.type === "income" ? "bg-green-50 text-green-600" : "bg-red-50 text-red-500"}`}>{p.type === "income" ? "Daromad" : "Qarz"}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{p.method || "-"}</td>
                  <td className="px-4 py-3 text-right font-semibold text-[#13334C]">{fmt(Number(p.amount))}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[#13334C]">Yangi to'lov</h2>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Bemor</label>
                <select value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]">
                  <option value="">Tanlang</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.last_name} {p.first_name}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Summa (so'm) *</label>
                <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Turi</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]">
                  <option value="income">Daromad</option>
                  <option value="debt">Qarz</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">To'lov usuli</label>
                <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]">
                  {methods.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Izoh</label>
                <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={2} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50">Bekor qilish</button>
              <button onClick={save} disabled={saving} className="px-4 py-2 rounded-lg bg-[#39A0D3] hover:bg-[#286485] text-white font-medium disabled:opacity-50">{saving ? "Saqlanmoqda..." : "Saqlash"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}