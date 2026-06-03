import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { Plus, X, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";

type Doctor = { id: string; full_name: string; color: string };
type Patient = { id: string; last_name: string; first_name: string };
type Service = { id: string; name: string; price: number };
type Appt = {
  id: string;
  patient_id: string | null;
  doctor_id: string | null;
  service_id: string | null;
  starts_at: string | null;
  status: string;
  notes: string | null;
  patients?: { last_name: string; first_name: string } | null;
  doctors?: { full_name: string; color: string } | null;
  services?: { name: string } | null;
};

const statuses = ["Kutilmoqda", "Tasdiqlangan", "Keldi", "Kelmadi", "Yakunlandi"];

function startOfWeek(d: Date) {
  const x = new Date(d);
  const day = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - day);
  x.setHours(0, 0, 0, 0);
  return x;
}

const dayNames = ["Dush", "Sesh", "Chor", "Pay", "Jum", "Shan", "Yak"];

export default function CalendarView() {
  const [appts, setAppts] = useState<Appt[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date()));
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    patient_id: "",
    doctor_id: "",
    service_id: "",
    date: "",
    time: "",
    status: "Kutilmoqda",
    notes: "",
  });
  // Tanlangan (tahrirlanayotgan) qabul
  const [selected, setSelected] = useState<Appt | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editNotes, setEditNotes] = useState("");

  async function loadRefs() {
    const [d, p, s] = await Promise.all([
      supabase.from("doctors").select("id, full_name, color"),
      supabase.from("patients").select("id, last_name, first_name"),
      supabase.from("services").select("id, name, price"),
    ]);
    if (d.data) setDoctors(d.data as Doctor[]);
    if (p.data) setPatients(p.data as Patient[]);
    if (s.data) setServices(s.data as Service[]);
  }

  async function loadAppts() {
    const end = new Date(weekStart);
    end.setDate(end.getDate() + 7);
    const { data, error } = await supabase
      .from("appointments")
      .select("*, patients(last_name, first_name), doctors(full_name, color), services(name)")
      .gte("starts_at", weekStart.toISOString())
      .lt("starts_at", end.toISOString())
      .order("starts_at", { ascending: true });
    if (error) setError(error.message);
    else setAppts(data as Appt[]);
  }

  useEffect(() => {
    loadRefs();
  }, []);

  useEffect(() => {
    loadAppts();
  }, [weekStart]);

  function openNew(date?: Date) {
    setError("");
    setForm({
      patient_id: "",
      doctor_id: "",
      service_id: "",
      date: date ? date.toISOString().slice(0, 10) : "",
      time: "09:00",
      status: "Kutilmoqda",
      notes: "",
    });
    setOpen(true);
  }

  async function save() {
    if (!form.patient_id || !form.date || !form.time) {
      setError("Bemor, sana va vaqt majburiy");
      return;
    }
    setSaving(true);
    setError("");
    const starts = new Date(`${form.date}T${form.time}:00`);
    const ends = new Date(starts.getTime() + 30 * 60000);
    const { error } = await supabase.from("appointments").insert({
      patient_id: form.patient_id,
      doctor_id: form.doctor_id || null,
      service_id: form.service_id || null,
      starts_at: starts.toISOString(),
      ends_at: ends.toISOString(),
      status: form.status,
      notes: form.notes || null,
    });
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setOpen(false);
    loadAppts();
  }

  function openSelected(a: Appt) {
    setSelected(a);
    setEditStatus(a.status);
    setEditNotes(a.notes || "");
  }

  async function saveSelected() {
    if (!selected) return;
    const { error } = await supabase
      .from("appointments")
      .update({ status: editStatus, notes: editNotes || null })
      .eq("id", selected.id);
    if (error) { alert(error.message); return; }
    setSelected(null);
    loadAppts();
  }

  async function removeSelected() {
    if (!selected) return;
    if (!confirm("Qabulni o'chirmoqchimisiz?")) return;
    const { error } = await supabase.from("appointments").delete().eq("id", selected.id);
    if (error) { alert(error.message); return; }
    setSelected(null);
    loadAppts();
  }

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  function apptsForDay(d: Date) {
    return appts.filter((a) => {
      if (!a.starts_at) return false;
      const ad = new Date(a.starts_at);
      return ad.toDateString() === d.toDateString();
    });
  }

  const weekLabel = `${weekStart.toLocaleDateString("uz-UZ", { day: "numeric", month: "long" })} - ${days[6].toLocaleDateString("uz-UZ", { day: "numeric", month: "long", year: "numeric" })}`;

  function shiftWeek(dir: number) {
    const x = new Date(weekStart);
    x.setDate(x.getDate() + dir * 7);
    setWeekStart(x);
  }

  return (
    <div className="p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-[#13334C]">Kalendar</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => shiftWeek(-1)} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50"><ChevronLeft size={18} /></button>
          <span className="text-sm font-medium text-gray-600 min-w-[180px] text-center">{weekLabel}</span>
          <button onClick={() => shiftWeek(1)} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50"><ChevronRight size={18} /></button>
          <button onClick={() => openNew()} className="flex items-center gap-2 bg-[#39A0D3] hover:bg-[#286485] text-white px-4 py-2 rounded-lg font-medium ml-2">
            <Plus size={18} /> Qabul
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
        {days.map((d, i) => {
          const isToday = d.toDateString() === new Date().toDateString();
          return (
            <div key={i} className="bg-white rounded-xl border border-gray-100 min-h-[160px] flex flex-col">
              <div className={`px-3 py-2 border-b border-gray-100 flex items-center justify-between ${isToday ? "bg-[#39A0D3]/10" : ""}`}>
                <span className="text-sm font-medium text-[#13334C]">{dayNames[i]} {d.getDate()}</span>
                <button onClick={() => openNew(d)} className="text-gray-300 hover:text-[#39A0D3]"><Plus size={16} /></button>
              </div>
              <div className="p-2 flex flex-col gap-2">
                {apptsForDay(d).map((a) => (
                  <button
                    key={a.id}
                    onClick={() => openSelected(a)}
                    className="rounded-lg p-2 text-xs text-white text-left hover:opacity-90"
                    style={{ backgroundColor: a.doctors?.color || "#286485" }}
                  >
                    <p className="font-semibold">
                      {a.starts_at ? new Date(a.starts_at).toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" }) : ""}
                    </p>
                    <p>{a.patients ? `${a.patients.last_name} ${a.patients.first_name}` : "Bemor"}</p>
                    <p className="opacity-80">{a.services?.name || ""}</p>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Yangi qabul modal */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[#13334C]">Yangi qabul</h2>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Bemor *</label>
                <select value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]">
                  <option value="">Tanlang</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.last_name} {p.first_name}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Shifokor</label>
                <select value={form.doctor_id} onChange={(e) => setForm({ ...form, doctor_id: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]">
                  <option value="">Tanlang</option>
                  {doctors.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Xizmat</label>
                <select value={form.service_id} onChange={(e) => setForm({ ...form, service_id: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]">
                  <option value="">Tanlang</option>
                  {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-[#13334C]">Sana *</label>
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-[#13334C]">Vaqt *</label>
                  <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Holat</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]">
                  {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Izoh</label>
                <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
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

      {/* Tanlangan qabulni tahrirlash modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[#13334C]">Qabul</h2>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <div className="flex flex-col gap-2 text-sm mb-4">
              <p className="text-gray-700"><b>Bemor:</b> {selected.patients ? `${selected.patients.last_name} ${selected.patients.first_name}` : "-"}</p>
              <p className="text-gray-700"><b>Shifokor:</b> {selected.doctors?.full_name || "-"}</p>
              <p className="text-gray-700"><b>Xizmat:</b> {selected.services?.name || "-"}</p>
              <p className="text-gray-700"><b>Vaqt:</b> {selected.starts_at ? new Date(selected.starts_at).toLocaleString("uz-UZ", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "-"}</p>
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Holat</label>
                <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]">
                  {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#13334C]">Izoh</label>
                <textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} rows={2} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#39A0D3]" />
              </div>
            </div>
            <div className="flex justify-between items-center mt-6">
              <button onClick={removeSelected} className="flex items-center gap-1 text-red-500 hover:text-red-600 text-sm">
                <Trash2 size={16} /> O'chirish
              </button>
              <div className="flex gap-3">
                <button onClick={() => setSelected(null)} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50">Yopish</button>
                <button onClick={saveSelected} className="px-4 py-2 rounded-lg bg-[#39A0D3] hover:bg-[#286485] text-white font-medium">Saqlash</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}