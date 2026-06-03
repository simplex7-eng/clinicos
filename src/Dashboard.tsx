import { useState } from "react";
import { supabase } from "./supabase";
import Overview from "./Overview";
import Patients from "./Patients";
import Doctors from "./Doctors";
import CalendarView from "./CalendarView";
import Finance from "./Finance";
import Leads from "./Leads";
import Inventory from "./Inventory";
import Settings from "./Settings";
import {
  LayoutGrid,
  Users,
  UserRound,
  Calendar,
  DollarSign,
  Activity,
  Package,
  Settings as SettingsIcon,
  Search,
  LogOut,
  MoreHorizontal,
  X,
} from "lucide-react";

type Section = {
  key: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
};

const sections: Section[] = [
  { key: "dashboard", label: "Boshqaruv Paneli", icon: LayoutGrid },
  { key: "leads", label: "Lidlar", icon: Users },
  { key: "patients", label: "Bemorlar", icon: UserRound },
  { key: "calendar", label: "Kalendar", icon: Calendar },
  { key: "finance", label: "Moliya", icon: DollarSign },
  { key: "doctors", label: "Shifokorlar", icon: Activity },
  { key: "inventory", label: "Ombor", icon: Package },
  { key: "settings", label: "Sozlamalar", icon: SettingsIcon },
];

const mobileMain = ["dashboard", "patients", "calendar", "finance"];

export default function Dashboard() {
  const [active, setActive] = useState("dashboard");
  const [drawerOpen, setDrawerOpen] = useState(false);

  async function logout() {
    await supabase.auth.signOut();
  }

  function renderContent() {
    switch (active) {
      case "dashboard":
        return <Overview />;
      case "patients":
        return <Patients />;
      case "doctors":
        return <Doctors />;
      case "calendar":
        return <CalendarView />;
      case "finance":
        return <Finance />;
      case "leads":
        return <Leads />;
      case "inventory":
        return <Inventory />;
      case "settings":
        return <Settings />;
      default:
        return <Overview />;
    }
  }

  const today = new Date().toLocaleDateString("uz-UZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-30 bg-white border-b border-gray-100">
        <div className="flex items-center gap-4 px-4 md:px-6 h-16">
          <div className="flex items-center gap-2 shrink-0">
            <img src="/ClinicOS_logo_clean.png" alt="ClinicOS" className="w-9 h-9 rounded-lg object-contain" />
            <span className="font-bold text-lg text-[#13334C] hidden sm:block">ClinicOS</span>
          </div>

          <nav className="hidden md:flex items-center gap-1 flex-1 overflow-x-auto">
            {sections.map((s) => {
              const Icon = s.icon;
              const isActive = active === s.key;
              return (
                <button
                  key={s.key}
                  onClick={() => setActive(s.key)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                    isActive
                      ? "bg-[#39A0D3]/10 text-[#286485]"
                      : "text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  <Icon size={18} />
                  {s.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 ml-auto">
            <div className="hidden lg:flex items-center gap-2 text-gray-400 text-sm border border-gray-200 rounded-lg px-3 py-1.5">
              <Search size={16} />
              <span>Qidirish...</span>
            </div>
            <span className="hidden xl:block text-sm text-gray-400">{today}</span>
            <button
              onClick={logout}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-[#13334C]"
              title="Chiqish"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="pb-20 md:pb-6">{renderContent()}</main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-100 flex items-center justify-around h-16 z-30">
        {sections
          .filter((s) => mobileMain.includes(s.key))
          .map((s) => {
            const Icon = s.icon;
            const isActive = active === s.key;
            return (
              <button
                key={s.key}
                onClick={() => setActive(s.key)}
                className={`flex flex-col items-center gap-1 text-xs ${
                  isActive ? "text-[#39A0D3]" : "text-gray-400"
                }`}
              >
                <Icon size={20} />
                {s.label}
              </button>
            );
          })}
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col items-center gap-1 text-xs text-gray-400"
        >
          <MoreHorizontal size={20} />
          Barchasi
        </button>
      </nav>

      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 bg-white shadow-xl p-4 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <img src="/ClinicOS_logo_clean.png" alt="ClinicOS" className="w-8 h-8 rounded-lg object-contain" />
                <span className="font-bold text-[#13334C]">ClinicOS</span>
              </div>
              <button onClick={() => setDrawerOpen(false)} className="text-gray-400">
                <X size={22} />
              </button>
            </div>
            <div className="flex flex-col gap-1">
              {sections.map((s) => {
                const Icon = s.icon;
                const isActive = active === s.key;
                return (
                  <button
                    key={s.key}
                    onClick={() => {
                      setActive(s.key);
                      setDrawerOpen(false);
                    }}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      isActive ? "bg-[#39A0D3]/10 text-[#286485]" : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <Icon size={20} />
                    {s.label}
                  </button>
                );
              })}
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-3 px-3 py-2.5 mt-auto text-sm text-gray-500 hover:bg-gray-50 rounded-lg"
            >
              <LogOut size={20} />
              Chiqish
            </button>
          </div>
        </div>
      )}
    </div>
  );
}