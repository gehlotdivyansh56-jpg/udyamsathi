import { useState } from 'react'
import { KeyRound, Languages, Lock, ShieldCheck, Sparkles, UserPlus } from 'lucide-react'

export default function LandingAuth({ onAuthSuccess, lang, onToggleLang }) {
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const body =
        mode === 'login'
          ? { username, password }
          : { username, full_name: fullName, password, preferred_lang: lang }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Authentication failed')
      onAuthSuccess(data.token, data.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const demoLogin = async () => {
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'asha', password: '1234' }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Demo login failed')
      onAuthSuccess(data.token, data.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-gradient-to-br from-amber-50 via-white to-orange-50 px-4 py-6">
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">UdyamSathi</h1>
            <p className="text-xs text-slate-500">
              {lang === 'hi'
                ? 'आपका सुरक्षित, आवाज़-आधारित GenAI सह-संस्थापक'
                : 'Your Secure, Voice-First GenAI Co-Founder'}
            </p>
          </div>
        </div>

        <button
          onClick={onToggleLang}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Languages className="h-4 w-4 text-orange-600" />
          {lang === 'hi' ? 'English' : 'हिंदी'}
        </button>
      </div>

      {/* Main Auth Card */}
      <div className="mx-auto my-8 grid w-full max-w-5xl grid-cols-1 items-center gap-8 md:grid-cols-2">
        {/* Left: Value Proposition & Privacy Promises */}
        <div className="space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-900">
            <ShieldCheck className="h-3.5 w-3.5 text-orange-700" />
            {lang === 'hi' ? 'GHCI 27 • प्रॉब्लम स्टेटमेंट 1' : 'GHCI 27 • Founder’s Edge'}
          </span>

          <h2 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
            {lang === 'hi'
              ? 'अपने 60-सेकंड के आइडिया को एक सुरक्षित, मुनाफेदार बिज़नेस में बदलें।'
              : 'Turn a 60-second voice note into a viable, funded micro-venture.'}
          </h2>

          <p className="text-sm leading-relaxed text-slate-600">
            {lang === 'hi'
              ? 'सही कीमत जानें, सरकारी योजनाओं (Mudra, PMEGP, Udyam) से जुड़ें, और एक क्लिक में अपनी WhatsApp दुकान शुरू करें।'
              : 'Catch hidden unit-economics losses before spending money, match verified government schemes, and launch your WhatsApp storefront in minutes.'}
          </p>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {[
              lang === 'hi' ? 'ऑटोमैटिक PII शील्ड (फ़ोन/आधार सुरक्षा)' : 'Auto PII Shield (Masks Phone/Aadhaar/PAN)',
              lang === 'hi' ? '4-अंकीय PIN व JWT सुरक्षित लॉगिन' : '4-Digit PIN & JWT Vault Isolation',
              lang === 'hi' ? '5-एजेंट GenAI रियलिटी चेक' : '5-Agent GenAI Reality Check & Coach',
              lang === 'hi' ? '1-क्लिक डेटा डिलीट (Right to Erasure)' : '1-Click Ephemeral Mode & Data Erasure',
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 rounded-xl border border-amber-200/80 bg-white/80 p-2.5 text-xs font-semibold text-slate-700">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Login / Register Box */}
        <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-lg">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-orange-600" />
            <h3 className="text-lg font-bold text-slate-900">
              {mode === 'login'
                ? lang === 'hi'
                  ? 'उद्यमी पोर्टल लॉगिन'
                  : 'Founder Portal Login'
                : lang === 'hi'
                ? 'नया उद्यमी खाता बनाएं'
                : 'Create Founder Account'}
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {lang === 'hi'
              ? 'अपने सुरक्षित वेंचर वॉल्ट में प्रवेश करने के लिए लॉगिन करें।'
              : 'Sign in to access your private Venture Vault and 5-Agent Co-Founder.'}
          </p>

          {error && (
            <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="mt-4 space-y-3.5">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  {lang === 'hi' ? 'पूरा नाम' : 'Full Name'}
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Sunita Sharma"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-orange-400 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                {lang === 'hi' ? 'यूज़रनेम या फ़ोन आईडी' : 'Username / Phone ID'}
              </label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. asha"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-orange-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                {lang === 'hi' ? '4-अंकीय PIN या पासवर्ड' : '4-Digit PIN or Password'}
              </label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-orange-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {mode === 'login' ? <Lock className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? lang === 'hi'
                  ? 'लॉगिन करें और आगे बढ़ें'
                  : 'Sign In & Enter Portal'
                : lang === 'hi'
                ? 'खाता बनाएं और शुरू करें'
                : 'Register & Enter Portal'}
            </button>
          </form>

          <div className="mt-4 border-t border-slate-100 pt-3.5">
            <button
              onClick={demoLogin}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 py-2.5 text-xs font-bold text-orange-900 hover:bg-orange-100"
            >
              <KeyRound className="h-4 w-4" />
              {lang === 'hi'
                ? '1-टैप डेमो लॉगिन (asha / PIN: 1234)'
                : '1-Tap Demo Founder Login (asha / PIN: 1234)'}
            </button>
          </div>

          <div className="mt-3 text-center text-xs text-slate-600">
            {mode === 'login' ? (
              <>
                {lang === 'hi' ? 'नए उद्यमी हैं? ' : 'New founder? '}
                <button
                  onClick={() => {
                    setMode('register')
                    setError('')
                  }}
                  className="font-bold text-orange-700 hover:underline"
                >
                  {lang === 'hi' ? 'मुफ़्त खाता बनाएं' : 'Create free account'}
                </button>
              </>
            ) : (
              <>
                {lang === 'hi' ? 'पहले से खाता है? ' : 'Already registered? '}
                <button
                  onClick={() => {
                    setMode('login')
                    setError('')
                  }}
                  className="font-bold text-orange-700 hover:underline"
                >
                  {lang === 'hi' ? 'लॉगिन करें' : 'Sign in'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <footer className="mx-auto w-full max-w-5xl text-center text-[11px] text-slate-400">
        UdyamSathi • Protected with PBKDF2-SHA256, HMAC-SHA256 JWT & Live PII Redaction
      </footer>
    </div>
  )
}
