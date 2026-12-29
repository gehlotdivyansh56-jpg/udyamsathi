import { useState } from 'react'
import { Award, MessageSquare, Send, Volume2 } from 'lucide-react'

export default function PitchCoach({ profile, critic, questions, speakText, lang = 'en' }) {
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const isHi = lang === 'hi'

  const evaluate = async () => {
    if (!answer.trim()) return
    setLoading(true)
    try {
      const res = await fetch('/api/coach-evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          question: questions[selectedIdx],
          user_answer: answer,
          recommended_price_inr: critic.recommended_price_inr,
        }),
      })
      const data = await res.json()
      setFeedback(data)
      speakText(data.winning_answer)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-indigo-200 bg-white p-5">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-indigo-600" />
          <h3 className="text-base font-bold text-slate-900">
            {isHi ? 'AI बैंक मैनेजर व निवेशक पिच कोच' : 'AI Bank Manager & Investor Pitch Coach'}
          </h3>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {isHi
            ? 'मुद्रा/PMEGP लोन के कठिन सवालों का अभ्यास करें। हमारा कोच आपके उत्तर को 10 में से अंक देगा और बेहतर जवाब बताएगा।'
            : 'Practice answering tough Mudra / PMEGP loan questions in Hindi or English. Our AI Coach scores your answer and gives you a winning script.'}
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {questions.map((q, i) => (
            <button
              key={i}
              onClick={() => {
                setSelectedIdx(i)
                setFeedback(null)
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedIdx === i
                  ? 'bg-indigo-600 text-white'
                  : 'bg-indigo-50 text-indigo-900 hover:bg-indigo-100'
              }`}
            >
              {isHi ? `सवाल ${i + 1}` : `Question ${i + 1}`}
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-start justify-between gap-2 rounded-xl bg-indigo-50/70 p-3.5">
          <p className="text-sm font-bold text-indigo-950">{questions[selectedIdx]}</p>
          <button
            onClick={() => speakText(questions[selectedIdx])}
            className="shrink-0 rounded-lg bg-white p-1.5 text-indigo-700 hover:bg-indigo-100"
            title={isHi ? 'सुनें' : 'Listen'}
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>

        <textarea
          rows={3}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder={
            isHi
              ? 'अपना उत्तर हिंदी या अंग्रेज़ी में लिखें...'
              : 'Type your answer in Hindi or English (e.g., Our studio uses quality lining with 24% net margin...)'
          }
          className="mt-3 w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-indigo-400 focus:outline-none"
        />

        <div className="mt-3 flex justify-end">
          <button
            onClick={evaluate}
            disabled={loading || !answer.trim()}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {loading
              ? isHi ? 'जाँच हो रही है...' : 'Evaluating...'
              : isHi ? 'मेरा उत्तर जाँचें' : 'Score My Answer'}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-emerald-600" />
              <h4 className="text-sm font-bold text-slate-900">
                {isHi ? 'कोच मूल्यांकन' : 'Coach Evaluation'}
              </h4>
            </div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-800">
              {isHi ? 'अंक' : 'Score'}: {feedback.score_out_of_10} / 10
            </span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3 text-sm">
              <div className="text-xs font-bold text-emerald-700">
                {isHi ? 'अच्छा क्या रहा' : 'What Worked'}
              </div>
              <p className="mt-1 text-slate-700">{feedback.strengths}</p>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3 text-sm">
              <div className="text-xs font-bold text-amber-800">
                {isHi ? 'सुधार का सुझाव' : 'How to Improve'}
              </div>
              <p className="mt-1 text-slate-700">{feedback.improvement_tip}</p>
            </div>
          </div>

          <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900">
                {isHi ? 'बेहतर आदर्श उत्तर (अभ्यास करें)' : 'Model Winning Answer (Practice This)'}
              </span>
              <button
                onClick={() => speakText(feedback.winning_answer)}
                className="flex items-center gap-1 rounded bg-white px-2 py-1 text-xs font-semibold text-emerald-800"
              >
                <Volume2 className="h-3.5 w-3.5" /> {isHi ? 'सुनें' : 'Listen'}
              </button>
            </div>
            <p className="mt-1.5 text-sm text-emerald-950">{feedback.winning_answer}</p>
          </div>
        </div>
      )}
    </div>
  )
}
