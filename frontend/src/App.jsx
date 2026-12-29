import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Database,
  ExternalLink,
  FileText,
  IndianRupee,
  Languages,
  Lock,
  LogOut,
  MessageSquare,
  Mic,
  MicOff,
  PlusCircle,
  Printer,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Store,
  Target,
  Trash2,
  TrendingUp,
  UserCheck,
  Volume2,
} from 'lucide-react'
import AuthModal from './components/AuthModal'
import LandingAuth from './components/LandingAuth'
import PitchCoach from './components/PitchCoach'
import WhatIfSimulator from './components/WhatIfSimulator'

const UI_TEXT = {
  en: {
    subtitle: 'Simple, Voice-First GenAI Co-Founder for Every Entrepreneur',
    wizard1: '1. Share Idea',
    wizard2: '2. Confirm Details',
    wizard3: '3. Action Plan',
    step1Title: 'Tell Us About Your Business',
    step1Hint: 'Tap the mic and speak naturally, or pick an example below.',
    micStart: 'Tap to Speak',
    micStop: 'Listening... Tap to Stop',
    micUnsupported: 'Voice mic requires Chrome/Edge; type or pick an example below.',
    analyzeVoiceBtn: 'Next: Check My Numbers',
    confirmTitle: 'Please Confirm Your Business Numbers',
    confirmHint: 'Listen or check these numbers before we run the stress test.',
    listenBtn: 'Listen in Voice',
    confirmCheckboxBtn: 'Yes, These Numbers Are Correct',
    confirmedBadge: 'Confirmed! Ready for Stress Test',
    runAgentsBtn: 'Start Stress Test & Analysis',
    backBtn: 'Back',
    newIdeaBtn: 'New Idea',
    printBtn: 'Save / Print PDF',
  },
  hi: {
    subtitle: 'हर उद्यमी के लिए सरल, आवाज़-आधारित GenAI सह-संस्थापक',
    wizard1: '1. आइडिया बताएं',
    wizard2: '2. विवरण कन्फर्म करें',
    wizard3: '3. कार्य योजना',
    step1Title: 'अपने बिज़नेस के बारे में बताएं',
    step1Hint: 'माइक दबाकर बोलें या नीचे दिया गया कोई उदाहरण चुनें।',
    micStart: 'बोलने के लिए दबाएँ',
    micStop: 'सुन रहा हूँ... रोकें',
    micUnsupported: 'माइक के लिए Chrome/Edge उपयोग करें; या नीचे टाइप/उदाहरण चुनें।',
    analyzeVoiceBtn: 'आगे बढ़ें: विवरण जाँचें',
    confirmTitle: 'कृपया अपने बिज़नेस के आँकड़े कन्फर्म करें',
    confirmHint: 'स्ट्रेस टेस्ट चलाने से पहले इन नंबरों की जाँच करें या सुनें।',
    listenBtn: 'आवाज़ में सुनें',
    confirmCheckboxBtn: 'हाँ, ये सभी नंबर सही हैं',
    confirmedBadge: 'कन्फर्म हो गया! अब स्ट्रेस टेस्ट चलाएं',
    runAgentsBtn: 'स्ट्रेस टेस्ट और विश्लेषण शुरू करें',
    backBtn: 'पीछे जाएं',
    newIdeaBtn: 'नया आइडिया',
    printBtn: 'PDF / प्रिंट',
  },
}

const RESULT_TABS = [
  { id: 'critic', label_en: 'Reality Check', label_hi: 'रियलिटी चेक', icon: TrendingUp },
  { id: 'whatif', label_en: 'What-If Lab', label_hi: 'What-If लैब', icon: Sliders },
  { id: 'market', label_en: 'Market & Plan', label_hi: 'बाज़ार व 30-दिन प्लान', icon: Target },
  { id: 'schemes', label_en: 'Govt Schemes', label_hi: 'सरकारी योजनाएँ', icon: FileText },
  { id: 'ops', label_en: 'WhatsApp Shop', label_hi: 'WhatsApp दुकान', icon: Store },
  { id: 'coach', label_en: 'Pitch Coach', label_hi: 'पिच कोच', icon: MessageSquare },
  { id: 'rai', label_en: 'Privacy & Trace', label_hi: 'प्राइवेसी व ट्रेस', icon: ShieldCheck },
]

export default function App() {
  const [lang, setLang] = useState('en')
  const [health, setHealth] = useState({ mode: 'demo_simulation', model: 'gemini-2.5-flash' })
  const [presets, setPresets] = useState([])
  const [activePresetId, setActivePresetId] = useState('pickle_jaipur')
  const [transcript, setTranscript] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [loadingParse, setLoadingParse] = useState(false)
  const [loadingAnalyze, setLoadingAnalyze] = useState(false)
  const [error, setError] = useState('')

  // Wizard step: 1 (Input) -> 2 (Confirm) -> 3 (Results)
  const [wizardStep, setWizardStep] = useState(1)
  const [detailsConfirmed, setDetailsConfirmed] = useState(false)

  // Auth & Privacy Vault state
  const [token, setToken] = useState(() => localStorage.getItem('udyam_token') || '')
  const [user, setUser] = useState(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [ephemeralMode, setEphemeralMode] = useState(false)
  const [vaultItems, setVaultItems] = useState([])

  // Pipeline state
  const [parsedData, setParsedData] = useState(null)
  const [editableProfile, setEditableProfile] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [activeTab, setActiveTab] = useState('critic')
  const [copiedId, setCopiedId] = useState('')

  const t = UI_TEXT[lang]

  const fetchVault = (authToken) => {
    if (!authToken) return
    fetch('/api/vault', { headers: { Authorization: `Bearer ${authToken}` } })
      .then((r) => (r.ok ? r.json() : { ventures: [] }))
      .then((d) => setVaultItems(d.ventures || []))
      .catch(() => {})
  }

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setHealth(d))
      .catch(() => {})

    fetch('/api/presets')
      .then((r) => r.json())
      .then((d) => {
        const list = d.presets || []
        setPresets(list)
        if (list.length) {
          setActivePresetId(list[0].id)
          setTranscript(lang === 'hi' ? list[0].transcript_hi : list[0].transcript_en)
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!token) {
      setUser(null)
      setVaultItems([])
      return
    }
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => {
        if (!r.ok) throw new Error('expired')
        return r.json()
      })
      .then((d) => {
        setUser(d.user)
        fetchVault(token)
      })
      .catch(() => {
        localStorage.removeItem('udyam_token')
        setToken('')
        setUser(null)
      })
  }, [token])

  const handleToggleLanguage = () => {
    const nextLang = lang === 'hi' ? 'en' : 'hi'
    setLang(nextLang)
    // Keep current preset in the newly selected language if user hasn't typed custom text
    if (activePresetId && presets.length) {
      const found = presets.find((p) => p.id === activePresetId)
      if (found) {
        setTranscript(nextLang === 'hi' ? found.transcript_hi : found.transcript_en)
      }
    }
  }

  const handleSelectPreset = (p) => {
    setActivePresetId(p.id)
    setTranscript(lang === 'hi' ? p.transcript_hi : p.transcript_en)
    setParsedData(null)
    setDetailsConfirmed(false)
    setAnalysis(null)
  }

  const handleAuthSuccess = (newToken, userObj) => {
    localStorage.setItem('udyam_token', newToken)
    setToken(newToken)
    setUser(userObj)
    fetchVault(newToken)
  }

  const handleLogout = () => {
    localStorage.removeItem('udyam_token')
    setToken('')
    setUser(null)
    setVaultItems([])
    setWizardStep(1)
    setParsedData(null)
    setEditableProfile(null)
    setAnalysis(null)
  }

  const speakText = (text) => {
    if (!('speechSynthesis' in window) || !text) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    utter.rate = 0.95
    window.speechSynthesis.speak(utter)
  }

  const toggleMic = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setError(t.micUnsupported)
      return
    }
    if (isListening && window._udyamRecognition) {
      window._udyamRecognition.stop()
      setIsListening(false)
      return
    }
    setError('')
    const recognition = new SpeechRecognition()
    recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    recognition.interimResults = true
    recognition.continuous = false
    recognition.onresult = (event) => {
      let text = ''
      for (let i = 0; i < event.results.length; i++) {
        text += event.results[i][0].transcript + ' '
      }
      setActivePresetId('')
      setTranscript(text.trim())
    }
    recognition.onerror = () => setIsListening(false)
    recognition.onend = () => setIsListening(false)
    window._udyamRecognition = recognition
    recognition.start()
    setIsListening(true)
  }

  const handleParseVoice = async () => {
    if (!transcript.trim()) return
    setError('')
    setLoadingParse(true)
    setDetailsConfirmed(false)
    setAnalysis(null)
    try {
      const res = await fetch('/api/parse-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, language: lang }),
      })
      if (!res.ok) throw new Error('Failed to parse voice input')
      const data = await res.json()
      setParsedData(data)
      setEditableProfile(data.profile)
      setWizardStep(2)
      speakText(data.confirmation_speech)
    } catch (e) {
      setError(e.message || 'Backend error. Make sure FastAPI server is running.')
    } finally {
      setLoadingParse(false)
    }
  }

  const handleRunAnalysis = async () => {
    if (!editableProfile || !detailsConfirmed) return
    setError('')
    setLoadingAnalyze(true)
    try {
      const headers = { 'Content-Type': 'application/json' }
      if (token) headers.Authorization = `Bearer ${token}`
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...editableProfile,
          language: lang,
          save_to_vault: Boolean(token && !ephemeralMode),
        }),
      })
      if (!res.ok) throw new Error('Analysis failed')
      const data = await res.json()
      setAnalysis(data)
      setActiveTab('critic')
      setWizardStep(3)
      speakText(data.critic.headline)
      if (token && !ephemeralMode) fetchVault(token)
    } catch (e) {
      setError(e.message || 'Analysis error')
    } finally {
      setLoadingAnalyze(false)
    }
  }

  const loadFromVault = async (vid) => {
    if (!token) return
    const res = await fetch(`/api/vault/${vid}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      const data = await res.json()
      setEditableProfile(data.profile)
      setDetailsConfirmed(true)
      setAnalysis(data.analysis)
      setActiveTab('critic')
      setWizardStep(3)
    }
  }

  const eraseAllVaultData = async () => {
    if (!token) return
    const res = await fetch('/api/vault', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) setVaultItems([])
  }

  const copyText = (text, id) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(''), 1800)
  }

  const updateProfileField = (field, value) => {
    setEditableProfile((prev) => ({ ...prev, [field]: value }))
    setDetailsConfirmed(false)
  }

  const currentTabIndex = RESULT_TABS.findIndex((tb) => tb.id === activeTab)

  const verdictStyles = {
    RISKY_LOSS: 'bg-red-50 border-red-300 text-red-900',
    THIN_MARGIN: 'bg-amber-50 border-amber-300 text-amber-900',
    VIABLE: 'bg-emerald-50 border-emerald-300 text-emerald-900',
  }

  if (!user) {
    return (
      <LandingAuth
        onAuthSuccess={handleAuthSuccess}
        lang={lang}
        onToggleLang={handleToggleLanguage}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/70 via-white to-orange-50/40 pb-16">
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        lang={lang}
      />

      {/* Header */}
      <header className="no-print sticky top-0 z-20 border-b border-amber-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900">UdyamSathi</h1>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    health.mode === 'live_gemini'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {health.mode === 'live_gemini' ? `Gemini (${health.model})` : 'Local Hybrid Engine'}
                </span>
                <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                  <ShieldCheck className="h-3 w-3 text-emerald-600" /> PII Shield
                </span>
              </div>
              <p className="text-xs text-slate-600">{t.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs">
                <UserCheck className="h-4 w-4 text-emerald-700" />
                <span className="font-semibold text-emerald-950">{user.full_name}</span>
                <button
                  onClick={() => setEphemeralMode(!ephemeralMode)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    ephemeralMode ? 'bg-amber-200 text-amber-900' : 'bg-emerald-200 text-emerald-900'
                  }`}
                >
                  {ephemeralMode ? 'Ephemeral' : `Vault (${vaultItems.length})`}
                </button>
                <button onClick={handleLogout} className="text-slate-500 hover:text-red-600" title="Logout">
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="flex items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-900 hover:bg-orange-100"
              >
                <Lock className="h-3.5 w-3.5" />
                Founder Login
              </button>
            )}

            <button
              onClick={handleToggleLanguage}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Languages className="h-4 w-4 text-orange-600" />
              {lang === 'hi' ? 'English' : 'हिंदी'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-5 max-w-5xl space-y-5 px-4">
        {/* Clean 3-Step Progress Stepper */}
        <nav className="no-print flex items-center justify-between rounded-2xl border border-amber-200/80 bg-white p-3 shadow-xs">
          {[
            { num: 1, label: t.wizard1, canClick: true },
            { num: 2, label: t.wizard2, canClick: Boolean(editableProfile) },
            { num: 3, label: t.wizard3, canClick: Boolean(analysis) },
          ].map((step, idx) => (
            <div key={step.num} className="flex flex-1 items-center">
              <button
                disabled={!step.canClick}
                onClick={() => step.canClick && setWizardStep(step.num)}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition sm:text-sm ${
                  wizardStep === step.num
                    ? 'bg-orange-600 text-white shadow-xs'
                    : step.canClick
                    ? 'bg-orange-50 text-orange-900 hover:bg-orange-100'
                    : 'cursor-not-allowed text-slate-400'
                }`}
              >
                {step.label}
              </button>
              {idx < 2 && <div className="mx-1 hidden h-0.5 w-6 bg-amber-200 sm:block" />}
            </div>
          ))}
        </nav>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {/* STEP 1: Voice Input & Presets */}
        {wizardStep === 1 && (
          <div className="space-y-4">
            <section className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{t.step1Title}</h2>
                  <p className="text-xs text-slate-500">{t.step1Hint}</p>
                </div>
                <button
                  onClick={toggleMic}
                  className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition ${
                    isListening ? 'animate-pulse bg-red-600 hover:bg-red-700' : 'bg-orange-600 hover:bg-orange-700'
                  }`}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  {isListening ? t.micStop : t.micStart}
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {presets.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleSelectPreset(p)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      activePresetId === p.id
                        ? 'border-orange-500 bg-orange-100 text-orange-950'
                        : 'border-orange-200 bg-orange-50/60 text-orange-900 hover:bg-orange-100'
                    }`}
                  >
                    {lang === 'hi' ? p.title_hi : p.title_en}
                  </button>
                ))}
              </div>

              <textarea
                rows={4}
                value={transcript}
                onChange={(e) => {
                  setActivePresetId('')
                  setTranscript(e.target.value)
                }}
                placeholder="Describe your business idea, selling price, cost, and monthly units..."
                className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-sm text-slate-800 focus:border-orange-400 focus:bg-white focus:outline-none"
              />

              <div className="mt-4 flex items-center justify-end">
                <button
                  onClick={handleParseVoice}
                  disabled={loadingParse || !transcript.trim()}
                  className="flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  <Bot className="h-4 w-4 text-amber-400" />
                  {loadingParse ? 'Understanding...' : t.analyzeVoiceBtn}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>
          </div>
        )}

        {/* STEP 2: Audio Confirmation Card + Explicit Confirm Button */}
        {wizardStep === 2 && editableProfile && (
          <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{t.confirmTitle}</h2>
                <p className="text-xs text-slate-500">{t.confirmHint}</p>
              </div>
              {parsedData?.confirmation_speech && (
                <button
                  onClick={() => speakText(parsedData.confirmation_speech)}
                  className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  <Volume2 className="h-4 w-4" />
                  {t.listenBtn}
                </button>
              )}
            </div>

            {parsedData?.pii_redactions?.length > 0 && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
                <ShieldAlert className="h-4 w-4 text-emerald-600" />
                PII Shield Active: {parsedData.pii_redactions.join(' • ')}
              </div>
            )}

            {parsedData?.confirmation_speech && (
              <p className="mt-3 rounded-xl bg-emerald-50/70 p-3.5 text-sm text-emerald-950">
                "{parsedData.confirmation_speech}"
              </p>
            )}

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-5">
              <div>
                <label className="block text-xs font-medium text-slate-500">
                  {lang === 'hi' ? 'व्यवसाय का नाम' : 'Business Name'}
                </label>
                <input
                  value={editableProfile.business_name}
                  onChange={(e) => updateProfileField('business_name', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500">
                  {lang === 'hi' ? 'स्थान / शहर' : 'Location'}
                </label>
                <input
                  value={editableProfile.location}
                  onChange={(e) => updateProfileField('location', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500">
                  {lang === 'hi' ? `बिक्री मूल्य (₹/${editableProfile.unit_name})` : `Selling Price (₹/${editableProfile.unit_name})`}
                </label>
                <input
                  type="number"
                  value={editableProfile.selling_price_inr}
                  onChange={(e) => updateProfileField('selling_price_inr', Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500">
                  {lang === 'hi' ? 'सीधी लागत (₹)' : 'Direct Cost (₹)'}
                </label>
                <input
                  type="number"
                  value={editableProfile.direct_cost_inr}
                  onChange={(e) => updateProfileField('direct_cost_inr', Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500">
                  {lang === 'hi' ? 'मासिक ऑर्डर' : 'Monthly Units'}
                </label>
                <input
                  type="number"
                  value={editableProfile.monthly_units}
                  onChange={(e) => updateProfileField('monthly_units', Number(e.target.value) || 1)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold"
                />
              </div>
            </div>

            {/* Explicit Human-in-the-Loop Confirmation Button */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={() => setWizardStep(1)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                {t.backBtn}
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setDetailsConfirmed(true)}
                  className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                    detailsConfirmed
                      ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                      : 'border-orange-300 bg-orange-50 text-orange-900 hover:bg-orange-100'
                  }`}
                >
                  <Check className="h-4 w-4" />
                  {detailsConfirmed ? t.confirmedBadge : t.confirmCheckboxBtn}
                </button>

                <button
                  onClick={handleRunAnalysis}
                  disabled={!detailsConfirmed || loadingAnalyze}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-orange-700 hover:to-amber-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Sparkles className="h-4 w-4" />
                  {loadingAnalyze ? 'Running Stress Test...' : t.runAgentsBtn}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* STEP 3: Guided Results Navigation (One Clean Section at a Time) */}
        {wizardStep === 3 && analysis && (
          <div className="space-y-4">
            {/* Compact Top Summary + Actions */}
            <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-white px-4 py-3 shadow-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-bold text-slate-900">{analysis.profile.business_name}</span>
                <span className="rounded-full bg-orange-100 px-3 py-0.5 text-xs font-bold text-orange-900">
                  {lang === 'hi' ? 'तैयारी स्कोर' : 'Readiness'}: {analysis.readiness.total_score}/100
                </span>
                <span className="text-xs text-slate-500">
                  {lang === 'hi' ? '5-चरणीय विश्लेषण पूर्ण' : '5-Stage Analysis Complete'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setWizardStep(1)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  {t.newIdeaBtn}
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Printer className="h-3.5 w-3.5" />
                  {t.printBtn}
                </button>
              </div>
            </div>

            {/* Clean Navigation Pills */}
            <div className="no-print flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-2">
              {RESULT_TABS.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      activeTab === tab.id
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {lang === 'hi' ? tab.label_hi : tab.label_en}
                  </button>
                )
              })}
            </div>

            {/* TAB 1: Reality Check ONLY (Clean, Focused) */}
            {activeTab === 'critic' && (
              <div className="space-y-4">
                <div className={`flex items-start justify-between gap-3 rounded-2xl border p-4 ${verdictStyles[analysis.critic.verdict]}`}>
                  <div className="flex items-start gap-3">
                    {analysis.critic.verdict === 'VIABLE' ? (
                      <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0" />
                    )}
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Verdict: {analysis.critic.verdict.replace('_', ' ')}
                      </span>
                      <p className="mt-1 text-base font-bold">{analysis.critic.headline}</p>
                    </div>
                  </div>
                  <button onClick={() => speakText(analysis.critic.headline)} className="no-print rounded-lg bg-white/80 p-2 hover:bg-white">
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="text-xs text-slate-500">{lang === 'hi' ? 'अनुमानित मार्जिन' : 'Assumed Margin'}</div>
                    <div className="mt-1 flex items-center text-xl font-bold text-slate-800">
                      <IndianRupee className="h-4 w-4" />
                      {analysis.critic.reported_margin_inr}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="text-xs text-slate-500">{lang === 'hi' ? 'असली कुल लागत' : 'True Total Cost'}</div>
                    <div className="mt-1 flex items-center text-xl font-bold text-red-600">
                      <IndianRupee className="h-4 w-4" />
                      {analysis.critic.true_cost_per_unit_inr}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="text-xs text-slate-500">{lang === 'hi' ? 'असली शुद्ध मार्जिन' : 'True Net Margin'}</div>
                    <div className={`mt-1 flex items-center text-xl font-bold ${analysis.critic.true_margin_inr <= 0 ? 'text-red-600' : 'text-amber-600'}`}>
                      <IndianRupee className="h-4 w-4" />
                      {analysis.critic.true_margin_inr}
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                    <div className="text-xs font-medium text-emerald-800">{lang === 'hi' ? 'सुझाई गई कीमत' : 'Recommended Price'}</div>
                    <div className="mt-1 flex items-center text-xl font-bold text-emerald-700">
                      <IndianRupee className="h-4 w-4" />
                      {analysis.critic.recommended_price_inr}
                    </div>
                    <div className="text-[11px] text-emerald-700">
                      {lang === 'hi' ? 'अनुमानित लाभ' : 'Est. Profit'}: ₹{analysis.critic.monthly_net_profit_recommended_inr}/{lang === 'hi' ? 'माह' : 'mo'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <h3 className="text-sm font-bold text-slate-900">
                      {lang === 'hi' ? `असली लागत विवरण (प्रति ${analysis.profile.unit_name})` : `True Cost Breakdown (Per ${analysis.profile.unit_name})`}
                    </h3>
                    <div className="mt-3 space-y-2.5">
                      {analysis.critic.cost_breakdown.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2 text-slate-700">
                            <span className={`h-2.5 w-2.5 rounded-full ${item.is_hidden_cost ? 'bg-amber-500' : 'bg-slate-500'}`} />
                            {item.label}
                          </span>
                          <span className="font-semibold text-slate-900">₹{item.amount_inr}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-2xl border border-red-200 bg-white p-4">
                      <h3 className="text-sm font-bold text-red-900">
                        {lang === 'hi' ? 'पकड़ी गई मुख्य कमियाँ' : 'Fatal Flaws Caught'}
                      </h3>
                      <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-slate-700">
                        {analysis.critic.fatal_flaws.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-2xl border border-emerald-200 bg-white p-4">
                      <h3 className="text-sm font-bold text-emerald-900">
                        {lang === 'hi' ? 'कल से करने योग्य सुधार' : 'Act-Tomorrow Fixes'}
                      </h3>
                      <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-slate-700">
                        {analysis.critic.tomorrow_actions.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Interactive What-If Lab */}
            {activeTab === 'whatif' && <WhatIfSimulator profile={analysis.profile} critic={analysis.critic} lang={lang} />}

            {/* TAB 3: Market Intelligence & 30-Day Roadmap */}
            {activeTab === 'market' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {analysis.market.competitors.map((c, i) => (
                    <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4">
                      <span className="text-xs font-bold uppercase text-orange-700">Competitor {i + 1}</span>
                      <h3 className="mt-1 text-sm font-bold text-slate-900">{c.segment}</h3>
                      <p className="mt-1 text-lg font-extrabold text-slate-800">₹{c.typical_price_inr}</p>
                      <p className="mt-1.5 rounded-lg bg-red-50 p-2 text-xs text-red-900">
                        <strong>{lang === 'hi' ? 'आपका फायदा:' : 'Gap you can beat:'}</strong> {c.weakness}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <h3 className="text-sm font-bold text-slate-900">{lang === 'hi' ? 'आपकी मुख्य खासियतें (USPs)' : 'Your Winning USPs'}</h3>
                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-slate-700">
                      {analysis.market.unique_selling_points.map((u, i) => (
                        <li key={i}>{u}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <h3 className="text-sm font-bold text-slate-900">{lang === 'hi' ? 'कम लागत बिक्री चैनल' : 'Zero-Cost Distribution Channels'}</h3>
                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-slate-700">
                      {analysis.market.distribution_channels.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-5 w-5 text-orange-600" />
                    <h3 className="text-base font-bold text-slate-900">{lang === 'hi' ? '30-दिन का लॉन्च रोडमैप' : '30-Day Launch Roadmap'}</h3>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {analysis.market.thirty_day_roadmap.map((w, i) => (
                      <div key={i} className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
                        <div className="text-xs font-bold text-orange-700">{w.week}</div>
                        <div className="mt-0.5 text-sm font-bold text-slate-900">{w.focus}</div>
                        <p className="mt-1 text-xs text-slate-700">{w.task}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Schemes & Compliance */}
            {activeTab === 'schemes' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {analysis.schemes.matched_schemes.map((s) => (
                    <div key={s.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-800">{s.category}</span>
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">{s.match_score}% Match</span>
                        </div>
                        <h3 className="mt-2 text-base font-bold text-slate-900">{s.name}</h3>
                        <p className="mt-1 text-sm font-semibold text-orange-700">{s.max_amount}</p>
                        <p className="mt-1 text-xs text-slate-600">{s.subsidy_or_interest}</p>
                        <p className="mt-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-700">{s.why_eligible}</p>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                        <span>Verified: {s.verified_as_of}</span>
                        <a href={s.source_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-semibold text-orange-700 hover:underline">
                          Official Portal <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <h3 className="text-sm font-bold text-slate-900">{lang === 'hi' ? 'नियम व पंजीकरण सूची' : 'Step-by-Step Compliance Checklist'}</h3>
                    <ul className="mt-2 space-y-2 text-sm text-slate-700">
                      {analysis.schemes.compliance_checklist.map((step, i) => (
                        <li key={i} className="rounded-lg bg-slate-50 p-2">{step}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900">{lang === 'hi' ? 'तैयार लोन / योजना आवेदन' : 'Auto-Drafted Grant / Loan Application'}</h3>
                      <button
                        onClick={() => copyText(analysis.schemes.draft_application, 'draft')}
                        className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                      >
                        <ClipboardCopy className="h-3.5 w-3.5" />
                        {copiedId === 'draft' ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                    <p className="mt-2 rounded-xl bg-amber-50/70 p-3 text-sm leading-relaxed text-slate-800">
                      {analysis.schemes.draft_application}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: WhatsApp Storefront */}
            {activeTab === 'ops' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-emerald-200 bg-white p-5">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">Live Digital Storefront Card</span>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">{analysis.profile.business_name}</h3>
                  <p className="text-xs font-medium text-orange-700">{analysis.ops.storefront_tagline}</p>
                  <p className="mt-2 text-sm text-slate-700">{analysis.ops.product_pitch}</p>

                  <div className="mt-4 space-y-2">
                    {analysis.ops.pricing_tiers.map((tier, i) => (
                      <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800">
                        {tier}
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <a
                      href={analysis.ops.whatsapp_share_url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      <Send className="h-4 w-4" />
                      {lang === 'hi' ? 'WhatsApp पर शेयर करें' : 'Share on WhatsApp (wa.me)'}
                    </a>
                    <button
                      onClick={() => copyText(analysis.ops.whatsapp_catalog_message, 'wa')}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <ClipboardCopy className="h-4 w-4" />
                      {copiedId === 'wa' ? 'Copied!' : 'Copy Catalog'}
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <h3 className="text-sm font-bold text-slate-900">WhatsApp Catalog Preview</h3>
                    <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-emerald-50/70 p-3 font-sans text-sm text-slate-800">
                      {analysis.ops.whatsapp_catalog_message}
                    </pre>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <h3 className="text-sm font-bold text-slate-900">Vernacular Customer Reply Templates</h3>
                    <div className="mt-2 space-y-2.5">
                      {analysis.ops.customer_replies.map((item, i) => (
                        <div key={i} className="rounded-xl bg-slate-50 p-3 text-sm">
                          <div className="font-semibold text-slate-900">Q: {item.question}</div>
                          <div className="mt-1 text-slate-700">A: {item.reply}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: AI Pitch Coach */}
            {activeTab === 'coach' && (
              <PitchCoach
                profile={analysis.profile}
                critic={analysis.critic}
                questions={analysis.coach_questions}
                speakText={speakText}
                lang={lang}
              />
            )}

            {/* TAB 7: Security, Privacy, Readiness Breakdown & Agent Trace */}
            {activeTab === 'rai' && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">Security, Privacy & Responsible AI</h3>
                      <p className="mt-0.5 text-xs text-slate-500">Active Engine: <span className="font-semibold">{analysis.model_used}</span></p>
                    </div>
                    {user && (
                      <button
                        onClick={eraseAllVaultData}
                        className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete All My Vault Data
                      </button>
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {Object.entries(analysis.responsible_ai).map(([key, val]) => (
                      <div key={key} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                        <div className="text-xs font-bold uppercase tracking-wider text-orange-700">{key.replaceAll('_', ' ')}</div>
                        <p className="mt-1 text-sm text-slate-700">{val}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="text-sm font-bold text-slate-900">5-Agent Execution Trace</h3>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {analysis.agent_trace.map((step, i) => (
                      <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-orange-700">{step.agent_name}</span>
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800">{step.duration_ms}ms</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{step.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Guided Previous / Next Tab Bar at Bottom */}
            <div className="no-print flex items-center justify-between pt-2">
              <button
                disabled={currentTabIndex <= 0}
                onClick={() => setActiveTab(RESULT_TABS[currentTabIndex - 1].id)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'पिछला भाग' : 'Previous Section'}
              </button>
              <button
                disabled={currentTabIndex >= RESULT_TABS.length - 1}
                onClick={() => setActiveTab(RESULT_TABS[currentTabIndex + 1].id)}
                className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
              >
                {lang === 'hi' ? 'अगला भाग' : 'Next Section'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
