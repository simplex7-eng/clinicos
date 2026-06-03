import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { ArrowLeft, Pencil, Trash2, X, Phone, Calendar, DollarSign } from "lucide-react";

type Doctor = { id: string; full_name: string };
type Patient = {
  id: string;
  last_name: string;
  first_name: string;
  pinfl: string | null;
  phone: string | null;
  phone2: string | null;
  birth_date: string | null;
  address: string | null;
  gender: string | null;
  medical_history: string | null;
  doctor_id: string | null;
};
type Appt = { id: string; starts_at: string | null; status: string; services?: { name: string } | null };
type Payment = { id: string; amount: number; type: string; method: string | null; paid_at: string };

function fmt(n: number) {
  return new Intl.NumberFormat("uz-UZ").format(n) + " so'm";
}

export default function PatientDetail({ patientId, onBack }: { patientId: string; onBack: () => void }) {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appts, setAppts] = useState<Appt[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<Patient | null>(null);

  async function load() {
    setLoading(true);
    const [p, d, a, pay] = await Promise.all([
      supabase.from("patients").select("*").eq("id", patientId).single(),
      supabase.from("doctors").select("id, full_name"),
      supabase.from("appointments").select("*, services(name)").eq("patient_id", patientId).order("starts_at", { ascending: false }),
      supabase.from("payments").select("*").eq("patient_id", patientId).order("paid_at", { ascending: false }),
    ]);
    if (p.error) setError(p.error.message);
    else { setPatient(p.data as Patient); setForm(p.data as Patient); }
    if (d.data) setDoctors(d.data as Doctor[]);
    if (a.data) setAppts(a.data as Appt[]);
    if (pay.data) setPayments(pay.data as Payment[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [patientId]);

  async function saveEdit() {
    if (!form) return;
    if (!form.last_name.trim() || !form.first_name.trim()) {
      setError("Familiya va Ism majburiy");
      return;
    }
    setSaving(true);
    setError("");
    const { error } = await supabase
      .from("patients")
      .update({
        last_name: form.last_name.trim(),
        first_name: form.first_name.trim(),
        pinfl: form.pinfl || null,
        phone: form.phone || null,
        phone2: form.phone2 || null,
        birth_date: form.birth_date || null,
        address: form.address || null,
        gender: form.gender || null,
        medical_history: form.medical_history || null,
        doctor_id: form.doctor_id || null,
      })
      .eq("id", patientId);
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setEdit(false);
    load();
  }

  async function remove() {
    if (!confirm("Bemorni o'chirmoqchimisiz? Bu amalni qaytarib bo'lmaydi.")) return;
    const { error } = await supabase.from("patients").delete().eq("id", patientId);
    if (error) { alert(error.message); return; }
    onBack();
  }

  if (loading) return <div className="p-6 text-gray-400">Yuklanmoqda...</div>;
  if (!patient) return <div className="p-6 text-gray-400">Bemor topilmadi</div>;

  const doctorName = doctors.find((d) => d.id === patient.doctor_id)?.full_name || "Biriktirilmagan";
  const totalPaid = payments.filter((p) => p.type === "income").reduce((s, p) => s + Number(p.amount), 0);

  const editField = (label: string, key: keyof Patient, type = "text") => (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-[#13334C]">{label}</label>
      <input
        type={type}
        value={(form?.[key] as string) || ""}
        onChange={(e) => form && setForm({ ...form, [key]: e.target.value })}
        className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]"
      />
    </div>
  );

  return (
    <div className="p-4 md:p-6">
      <button onClick={onBack} className="flex items-center gap-1 text-gray-500 hover:text-[#13334C] mb-4">
        <ArrowLeft size={18} /> Bemorlar ro'yxatiga qaytish
      </button>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Chap: bemor kartasi */}
        <div className="lg:w-1/3">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-bold text-[#13334C]">{patient.last_name} {patient.first_name}</h1>
              <div className="flex gap-2">
                <button onClick={() => { setForm(patient); setError(""); setEdit(true); }} className="text-gray-400 hover:text-[#39A0D3]"><Pencil size={18} /></button>
                <button onClick={remove} className="text-gray-400 hover:text-red-500"><Trash2 size={18} /></button>
              </div>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <p className="flex items-center gap-2 text-gray-600"><Phone size={15} /> {patient.phone || "-"}</p>
              <Row label="Qo'shimcha tel" value={patient.phone2} />
              <Row label="JSHSHIR" value={patient.pinfl} />
              <Row label="Tug'ilgan sana" value={patient.birth_date} />
              <Row label="Jins" value={patient.gender} />
              <Row label="Manzil" value={patient.address} />
              <Row label="Shifokor" value={doctorName} />
              <Row label="Tibbiy tarix" value={patient.medical_history} />
            </div>
          </div>
        </div>

        {/* O'ng: qabullar va to'lovlar */}
        <div className="flex-1 flex flex-col gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h2 className="flex items-center gap-2 font-semibold text-[#13334C] mb-3"><Calendar size={18} /> Qabullar ({appts.length})</h2>
            {appts.length === 0 ? (
              <p className="text-sm text-gray-400">Qabullar yo'q</p>
            ) : (
              <div className="flex flex-col divide-y divide-gray-50">
                {appts.map((a) => (
                  <div key={a.id} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="text-gray-600">{a.starts_at ? new Date(a.starts_at).toLocaleString("uz-UZ", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "-"}</span>
                    <span className="text-gray-700">{a.services?.name || "-"}</span>
                    <span className="text-xs px-2 py-1 rounded-full bg-gray-50 text-gray-500">{a.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="flex items-center gap-2 font-semibold text-[#13334C]"><DollarSign size={18} /> To'lovlar</h2>
              <span className="text-sm text-gray-500">Jami to'langan: <b className="text-[#13334C]">{fmt(totalPaid)}</b></span>
            </div>
            {payments.length === 0 ? (
              <p className="text-sm text-gray-400">To'lovlar yo'q</p>
            ) : (
              <div className="flex flex-col divide-y divide-gray-50">
                {payments.map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="text-gray-600">{new Date(p.paid_at).toLocaleDateString("uz-UZ")}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${p.type === "income" ? "bg-green-50 text-green-600" : "bg-red-50 text-red-500"}`}>{p.type === "income" ? "Daromad" : "Qarz"}</span>
                    <span className="text-gray-500">{p.method || "-"}</span>
                    <span className="font-semibold text-[#13334C]">{fmt(Number(p.amount))}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {edit && form && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[#13334C]">Bemorni tahrirlash</h2>
              <button onClick={() => setEdit(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {editField("Familiya *", "last_name")}
              {editField("Ism *", "first_name")}
              {editField("JSHSHIR (PINFL)", "pinfl")}
              {editField("Asosiy telefon", "phone")}
              {editField("Qo'shimcha telefon", "phone2")}
              {editField("Tug'ilgan sana", "birth_date", "date")}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Jins</label>
                <select value={form.gender || ""} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]">
                  <option value="">Tanlang</option>
                  <option value="Erkak">Erkak</option>
                  <option value="Ayol">Ayol</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Shifokor</label>
                <select value={form.doctor_id || ""} onChange={(e) => setForm({ ...form, doctor_id: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]">
                  <option value="">Biriktirilmagan</option>
                  {doctors.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}
                </select>
              </div>
              {editField("Manzil", "address")}
            </div>
            <div className="flex flex-col gap-1 mt-4">
              <label className="text-sm font-medium text-[#13334C]">Tibbiy tarix</label>
              <textarea value={form.medical_history || ""} onChange={(e) => setForm({ ...form, medical_history: e.target.value })} rows={3} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setEdit(false)} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50">Bekor qilish</button>
              <button onClick={saveEdit} disabled={saving} className="px-4 py-2 rounded-lg bg-[#39A0D3] hover:bg-[#286485] text-white font-medium disabled:opacity-50">{saving ? "Saqlanmoqda..." : "Saqlash"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-gray-400">{label}</span>
      <span className="text-gray-700 text-right">{value || "-"}</span>
    </div>
  );
}