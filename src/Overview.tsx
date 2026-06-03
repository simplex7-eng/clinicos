import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { UserRound, Calendar, DollarSign, Users } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid,
} from "recharts";

type Appt = {
  id: string;
  starts_at: string | null;
  status: string;
  patients?: { last_name: string; first_name: string } | null;
  doctors?: { full_name: string; color: string } | null;
};

function fmt(n: number) {
  return new Intl.NumberFormat("uz-UZ").format(n) + " so'm";
}

const statusColors: Record<string, string> = {
  "Kutilmoqda": "#D97706",
  "Tasdiqlangan": "#39A0D3",
  "Keldi": "#286485",
  "Kelmadi": "#DC2626",
  "Yakunlandi": "#059669",
};

const monthNames = ["Yan", "Fev", "Mar", "Apr", "May", "Iyun", "Iyul", "Avg", "Sen", "Okt", "Noy", "Dek"];

export default function Overview() {
  const [stats, setStats] = useState({ patients: 0, todayAppts: 0, income: 0, leads: 0 });
  const [today, setToday] = useState<Appt[]>([]);
  const [monthly, setMonthly] = useState<{ name: string; daromad: number }[]>([]);
  const [statusData, setStatusData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const [pat, todayA, pay, lds, allAppts] = await Promise.all([
      supabase.from("patients").select("id", { count: "exact", head: true }),
      supabase
        .from("appointments")
        .select("*, patients(last_name, first_name), doctors(full_name, color)")
        .gte("starts_at", start.toISOString())
        .lt("starts_at", end.toISOString())
        .order("starts_at", { ascending: true }),
      supabase.from("payments").select("amount, type, paid_at"),
      supabase.from("leads").select("id", { count: "exact", head: true }),
      supabase.from("appointments").select("status"),
    ]);

    const payData = (pay.data || []) as { amount: number; type: string; paid_at: string }[];
    const income = payData.filter((p) => p.type === "income").reduce((s, p) => s + Number(p.amount), 0);

    setStats({
      patients: pat.count || 0,
      todayAppts: (todayA.data || []).length,
      income,
      leads: lds.count || 0,
    });
    setToday((todayA.data as Appt[]) || []);

    // Oxirgi 6 oy daromadi
    const now = new Date();
    const months: { name: string; daromad: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const m = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const sum = payData
        .filter((p) => p.type === "income" && p.paid_at)
        .filter((p) => {
          const d = new Date(p.paid_at);
          return d.getMonth() === m.getMonth() && d.getFullYear() === m.getFullYear();
        })
        .reduce((s, p) => s + Number(p.amount), 0);
      months.push({ name: monthNames[m.getMonth()], daromad: sum });
    }
    setMonthly(months);

    // Qabullar holati
    const statusCount: Record<string, number> = {};
    ((allAppts.data || []) as { status: string }[]).forEach((a) => {
      statusCount[a.status] = (statusCount[a.status] || 0) + 1;
    });
    setStatusData(Object.entries(statusCount).map(([name, value]) => ({ name, value })));

    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const cards = [
    { label: "Jami bemorlar", value: stats.patients, icon: UserRound, color: "#39A0D3" },
    { label: "Bugungi qabullar", value: stats.todayAppts, icon: Calendar, color: "#286485" },
    { label: "Jami daromad", value: fmt(stats.income), icon: DollarSign, color: "#059669" },
    { label: "Lidlar", value: stats.leads, icon: Users, color: "#D97706" },
  ];

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-bold text-[#13334C] mb-6">Boshqaruv Paneli</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center gap-3">
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-white shrink-0" style={{ backgroundColor: c.color }}>
                <Icon size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">{c.label}</p>
                <p className="text-xl font-bold text-[#13334C]">{loading ? "..." : c.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-semibold text-[#13334C] mb-4">Oxirgi 6 oy daromadi</h2>
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => new Intl.NumberFormat("uz-UZ", { notation: "compact" }).format(v)} />
                <Tooltip formatter={(v: number) => fmt(v)} />
                <Bar dataKey="daromad" fill="#39A0D3" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-semibold text-[#13334C] mb-4">Qabullar holati</h2>
          {statusData.length === 0 ? (
            <p className="text-sm text-gray-400">Ma'lumot yo'q</p>
          ) : (
            <div style={{ width: "100%", height: 280 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="45%" outerRadius={80} label>
                    {statusData.map((entry, i) => (
                      <Cell key={i} fill={statusColors[entry.name] || "#94a3b8"} />
                    ))}
                  </Pie>
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <h2 className="font-semibold text-[#13334C] mb-3">Bugungi qabullar</h2>
        {loading ? (
          <p className="text-gray-400 text-sm">Yuklanmoqda...</p>
        ) : today.length === 0 ? (
          <p className="text-gray-400 text-sm">Bugun qabullar yo'q</p>
        ) : (
          <div className="flex flex-col divide-y divide-gray-50">
            {today.map((a) => (
              <div key={a.id} className="flex items-center gap-3 py-2.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: a.doctors?.color || "#286485" }} />
                <span className="text-sm font-medium text-[#13334C] w-16">
                  {a.starts_at ? new Date(a.starts_at).toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" }) : ""}
                </span>
                <span className="text-sm text-gray-700 flex-1">{a.patients ? `${a.patients.last_name} ${a.patients.first_name}` : "Bemor"}</span>
                <span className="text-sm text-gray-400 hidden sm:block">{a.doctors?.full_name || ""}</span>
                <span className="text-xs px-2 py-1 rounded-full bg-gray-50 text-gray-500">{a.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}