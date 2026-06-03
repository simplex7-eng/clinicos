import { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, X, User } from 'lucide-react';

const COLORS = ['#39A0D3', '#13334C', '#286485', '#E57373', '#81C784', '#BA68C8', '#FFB74D', '#4DB6AC', '#F06292', '#9575CD'];

type Patient = {
  id: string;
  name: string;
  last_name: string | null;
  middle_name: string | null;
  phone: string | null;
  gender: string | null;
  birth_date: string | null;
  discount: number | null;
  source: string | null;
  language: string | null;
  balance: number | null;
  color: string | null;
  email: string | null;
  address: string | null;
  doctor_id: string | null;
  created_at: string;
};

type Doctor = { id: string; name: string };

export default function Patients() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: '', last_name: '', middle_name: '', phone: '', gender: 'male',
    birth_date: '', discount: '0', source: '', language: 'uz', email: '',
    address: '', doctor_id: '', color: COLORS[0],
  });

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    const { data: pts } = await supabase.from('patients').select('*').order('created_at', { ascending: false });
    setPatients(pts || []);
    const { data: docs } = await supabase.from('doctors').select('id, name');
    setDoctors(docs || []);
  }

  function resetForm() {
    setForm({ name: '', last_name: '', middle_name: '', phone: '', gender: 'male',
      birth_date: '', discount: '0', source: '', language: 'uz', email: '',
      address: '', doctor_id: '', color: COLORS[0] });
  }

  async function handleSave() {
    if (!form.name.trim()) { alert('Ism kiritilishi shart'); return; }
    setLoading(true);
    const { error } = await supabase.from('patients').insert([{
      name: form.name.trim(),
      last_name: form.last_name.trim() || null,
      middle_name: form.middle_name.trim() || null,
      phone: form.phone.trim() || null,
      gender: form.gender,
      birth_date: form.birth_date || null,
      discount: Number(form.discount) || 0,
      source: form.source.trim() || null,
      language: form.language,
      email: form.email.trim() || null,
      address: form.address.trim() || null,
      doctor_id: form.doctor_id || null,
      color: form.color,
    }]);
    setLoading(false);
    if (error) { alert('Xatolik: ' + error.message); return; }
    setShowModal(false);
    resetForm();
    loadData();
  }

  function age(birth: string | null) {
    if (!birth) return '-';
    const d = new Date(birth);
    return Math.floor((Date.now() - d.getTime()) / 31557600000);
  }

  function initials(p: Patient) {
    const a = (p.name || '').charAt(0);
    const b = (p.last_name || '').charAt(0);
    return (a + b).toUpperCase() || 'B';
  }

  const filtered = patients.filter(p => {
    const full = `${p.name} ${p.last_name || ''} ${p.phone || ''}`.toLowerCase();
    return full.includes(search.toLowerCase());
  });

  const genderLabel = (g: string | null) => g === 'female' ? 'Ayol' : g === 'male' ? 'Erkak' : '-';
  const langLabel = (l: string | null) => l === 'ru' ? 'Rus' : l === 'en' ? 'Ingliz' : 'O\'zbek';

  return (
    <div style={{ padding: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#13334C', margin: 0 }}>Bemorlar</h1>
        <button onClick={() => setShowModal(true)} style={btnPrimary}>
          <Plus size={18} /> Yangi bemor
        </button>
      </div>

      <div style={{ position: 'relative', marginBottom: 20, maxWidth: 400 }}>
        <Search size={18} style={{ position: 'absolute', left: 12, top: 11, color: '#9CA3AF' }} />
        <input placeholder="Qidirish..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ width: '100%', padding: '10px 12px 10px 40px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 14 }} />
      </div>

      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #E5E7EB', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F9FAFB', textAlign: 'left', color: '#6B7280', fontSize: 12, textTransform: 'uppercase' }}>
              <th style={th}>Bemor</th>
              <th style={th}>Telefon</th>
              <th style={th}>Jins</th>
              <th style={th}>Yosh</th>
              <th style={th}>Chegirma</th>
              <th style={th}>Balans</th>
              <th style={th}>Shifokor</th>
              <th style={th}>Til</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id} onClick={() => navigate(`/patient/${p.id}`)}
                style={{ borderTop: '1px solid #F3F4F6', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#F9FAFB')}
                onMouseLeave={e => (e.currentTarget.style.background = '#fff')}>
                <td style={td}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 38, height: 38, borderRadius: '50%', background: p.color || '#39A0D3',
                      color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 13 }}>
                      {initials(p)}
                    </div>
                    <span style={{ fontWeight: 600, color: '#13334C' }}>{p.last_name || ''} {p.name}</span>
                  </div>
                </td>
                <td style={td}>{p.phone || '-'}</td>
                <td style={td}>{genderLabel(p.gender)}</td>
                <td style={td}>{age(p.birth_date)}</td>
                <td style={td}>{p.discount || 0}%</td>
                <td style={td}>{(p.balance || 0).toLocaleString()} so'm</td>
                <td style={td}>{doctors.find(d => d.id === p.doctor_id)?.name || '-'}</td>
                <td style={td}>{langLabel(p.language)}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} style={{ padding: 40, textAlign: 'center', color: '#9CA3AF' }}>Bemorlar yo'q</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div style={overlay} onClick={() => setShowModal(false)}>
          <div style={modal} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ margin: 0, fontSize: 20, color: '#13334C' }}>Yangi bemor</h2>
              <button onClick={() => setShowModal(false)} style={iconBtn}><X size={20} /></button>
            </div>

            <div style={grid2}>
              <Field label="Familiya"><input style={input} value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} placeholder="Aliyev" /></Field>
              <Field label="Ism *"><input style={input} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Sardor" /></Field>
              <Field label="Otasining ismi"><input style={input} value={form.middle_name} onChange={e => setForm({ ...form, middle_name: e.target.value })} placeholder="Akmalovich" /></Field>
              <Field label="Telefon"><input style={input} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+998 90 123 45 67" /></Field>
              <Field label="Tug'ilgan sana"><input type="date" style={input} value={form.birth_date} onChange={e => setForm({ ...form, birth_date: e.target.value })} /></Field>
              <Field label="Jins">
                <select style={input} value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                  <option value="male">Erkak</option>
                  <option value="female">Ayol</option>
                </select>
              </Field>
              <Field label="Chegirma (%)"><input type="number" style={input} value={form.discount} onChange={e => setForm({ ...form, discount: e.target.value })} /></Field>
              <Field label="Manba"><input style={input} value={form.source} onChange={e => setForm({ ...form, source: e.target.value })} placeholder="Instagram, tavsiya..." /></Field>
              <Field label="Email"><input style={input} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></Field>
              <Field label="Xizmat tili">
                <select style={input} value={form.language} onChange={e => setForm({ ...form, language: e.target.value })}>
                  <option value="uz">O'zbek</option>
                  <option value="ru">Rus</option>
                  <option value="en">Ingliz</option>
                </select>
              </Field>
              <Field label="Shifokor">
                <select style={input} value={form.doctor_id} onChange={e => setForm({ ...form, doctor_id: e.target.value })}>
                  <option value="">Tanlanmagan</option>
                  {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </Field>
              <Field label="Manzil"><input style={input} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></Field>
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={{ fontSize: 13, color: '#6B7280', display: 'block', marginBottom: 8 }}>Rang</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {COLORS.map(c => (
                  <div key={c} onClick={() => setForm({ ...form, color: c })}
                    style={{ width: 32, height: 32, borderRadius: 8, background: c, cursor: 'pointer',
                      border: form.color === c ? '3px solid #13334C' : '3px solid transparent' }} />
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
              <button onClick={() => setShowModal(false)} style={btnSecondary}>Bekor qilish</button>
              <button onClick={handleSave} disabled={loading} style={btnPrimary}>{loading ? 'Saqlanmoqda...' : 'Saqlash'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ fontSize: 13, color: '#6B7280', display: 'block', marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}

const th: React.CSSProperties = { padding: '12px 16px', fontWeight: 600 };
const td: React.CSSProperties = { padding: '12px 16px', fontSize: 14, color: '#374151' };
const btnPrimary: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 8, background: '#39A0D3', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' };
const btnSecondary: React.CSSProperties = { background: '#F3F4F6', color: '#374151', border: 'none', padding: '10px 18px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' };
const iconBtn: React.CSSProperties = { background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280' };
const input: React.CSSProperties = { width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 14, boxSizing: 'border-box' };
const overlay: React.CSSProperties = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 };
const modal: React.CSSProperties = { background: '#fff', borderRadius: 16, padding: 28, width: 640, maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto' };
const grid2: React.CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 };