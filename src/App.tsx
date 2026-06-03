import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import type { Session } from '@supabase/supabase-js'
import Dashboard from './Dashboard'

function App() {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => listener.subscription.unsubscribe()
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) setError('Email yoki parol noto‘g‘ri')
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  // Agar tizimga kirilgan bo'lsa - asosiy panel
if (session) {
    return <Dashboard email={session.user.email || ''} />
  }

  // Kirish sahifasi
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
      <div className="flex flex-col items-center mb-6">
        <img src="/ClinicOS_logo_clean.png" alt="ClinicOS" className="w-20 h-20 object-contain rounded-2xl shadow-lg" />
        <h1 className="text-3xl font-bold text-[#13334C] mt-4">ClinicOS</h1>
        <p className="text-gray-500 mt-1">Klinika boshqaruv tizimiga kirish</p>
      </div>

      <form onSubmit={handleLogin} className="w-full max-w-md bg-[#1B4259] rounded-2xl shadow-xl border-t-4 border-[#39A0D3] p-8">
        <div className="mb-5">
          <label className="block text-sm font-medium text-blue-100 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@example.com"
            className="w-full px-4 py-3 bg-white/10 text-white placeholder-blue-200/60 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#39A0D3]"
          />
        </div>

        <div className="mb-5">
          <label className="block text-sm font-medium text-blue-100 mb-1">Parol</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-white/10 text-white placeholder-blue-200/60 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#39A0D3]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-[#39A0D3] hover:text-white"
            >
              {showPassword ? 'Hide' : 'View'}
            </button>
          </div>
        </div>

        {error && <p className="text-red-300 text-sm mb-4">{error}</p>}

        <label className="flex items-center mb-6 text-sm text-blue-100">
          <input type="checkbox" className="mr-2 w-4 h-4 accent-[#39A0D3]" />
          Meni eslab qol
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#39A0D3] hover:bg-[#286485] text-white font-semibold py-3 rounded-lg transition disabled:opacity-60"
        >
          {loading ? 'Kirilmoqda...' : 'Tizimga kirish'}
        </button>

        <p className="text-center text-sm text-blue-200/70 mt-6">
          Muammo yuzaga kelsa, texnik yordamga murojaat qiling:<br />
          <span className="text-[#39A0D3] font-medium">+998 70 012 00 05</span>
        </p>
      </form>

      <p className="text-gray-400 text-xs mt-8">© 2026 ClinicOS. Barcha huquqlar himoyalangan.</p>
    </div>
  )
}

export default App