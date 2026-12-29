import { useState } from 'react'
import { Sliders } from 'lucide-react'

export default function WhatIfSimulator({ profile, critic, lang = 'en' }) {
  const hiddenPerUnit = Math.max(0, critic.true_cost_per_unit_inr - profile.direct_cost_inr)
  const [simPrice, setSimPrice] = useState(critic.recommended_price_inr)
  const [simDirectCost, setSimDirectCost] = useState(profile.direct_cost_inr)
  const [simUnits, setSimUnits] = useState(profile.monthly_units)

  const simTrueCost = simDirectCost + hiddenPerUnit
  const simMargin = simPrice - simTrueCost
  const simMonthlyProfit = Math.round(simMargin * simUnits)
  const simBreakEven = simMargin > 0 ? Math.max(1, Math.round(2500 / simMargin)) : 999

  const isHi = lang === 'hi'

  const bars = [
    {
      label: isHi ? 'वर्तमान योजना' : 'Current Plan',
      profit: critic.monthly_net_profit_current_inr,
      color: critic.monthly_net_profit_current_inr <= 0 ? 'bg-red-500' : 'bg-amber-500',
    },
    {
      label: isHi ? 'अनुशंसित योजना' : 'Recommended Plan',
      profit: critic.monthly_net_profit_recommended_inr,
      color: 'bg-emerald-500',
    },
    {
      label: isHi ? 'आपका What-If' : 'Your What-If',
      profit: simMonthlyProfit,
      color: simMonthlyProfit <= 0 ? 'bg-red-500' : 'bg-orange-500',
    },
  ]

  const maxAbs = Math.max(1000, ...bars.map((b) => Math.abs(b.profit)))

  return (
    <div className="rounded-2xl border border-orange-200 bg-white p-5 shadow-xs">
      <div className="flex items-center gap-2">
        <Sliders className="h-5 w-5 text-orange-600" />
        <h3 className="text-base font-bold text-slate-900">
          {isHi ? 'इंटरैक्टिव "What-If" मुनाफा व ब्रेक-ईवन लैब' : 'Interactive "What-If" Profit & Break-Even Simulator'}
        </h3>
      </div>
      <p className="mt-0.5 text-xs text-slate-500">
        {isHi
          ? `कीमत, कच्चे माल की लागत या मासिक ऑर्डर बदलकर तुरंत मुनाफा देखें (छिपा खर्च ₹${Math.round(hiddenPerUnit)}/${profile.unit_name} अपने-आप जुड़ा है)।`
          : `Slide price, direct cost, or monthly volume to test scenarios (hidden cost ₹${Math.round(hiddenPerUnit)}/${profile.unit_name} included automatically).`}
      </p>

      <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold">
              <span>{isHi ? `बिक्री मूल्य (₹/${profile.unit_name})` : `Selling Price (₹/${profile.unit_name})`}</span>
              <span className="text-orange-700">₹{simPrice}</span>
            </div>
            <input
              type="range"
              min={Math.max(20, Math.round(profile.selling_price_inr * 0.5))}
              max={Math.round(critic.recommended_price_inr * 2)}
              step={5}
              value={simPrice}
              onChange={(e) => setSimPrice(Number(e.target.value))}
              className="mt-1 w-full accent-orange-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold">
              <span>{isHi ? 'सीधी कच्चे माल की लागत (₹)' : 'Direct Raw Material Cost (₹)'}</span>
              <span className="text-slate-800">₹{simDirectCost}</span>
            </div>
            <input
              type="range"
              min={Math.max(10, Math.round(profile.direct_cost_inr * 0.5))}
              max={Math.round(profile.direct_cost_inr * 1.6)}
              step={5}
              value={simDirectCost}
              onChange={(e) => setSimDirectCost(Number(e.target.value))}
              className="mt-1 w-full accent-slate-700"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold">
              <span>{isHi ? 'मासिक बिक्री संख्या' : `Monthly Sales Volume (${profile.unit_name}s)`}</span>
              <span className="text-emerald-700">{simUnits} / {isHi ? 'माह' : 'mo'}</span>
            </div>
            <input
              type="range"
              min={20}
              max={Math.max(500, profile.monthly_units * 3)}
              step={10}
              value={simUnits}
              onChange={(e) => setSimUnits(Number(e.target.value))}
              className="mt-1 w-full accent-emerald-600"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
            <div>
              <div className="text-[11px] text-slate-500">{isHi ? 'शुद्ध मार्जिन' : 'Net Margin'}</div>
              <div className={`text-sm font-bold ${simMargin <= 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                ₹{Math.round(simMargin)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">{isHi ? 'मासिक मुनाफा' : 'Monthly Profit'}</div>
              <div className={`text-sm font-bold ${simMonthlyProfit <= 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                ₹{simMonthlyProfit}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">{isHi ? 'ब्रेक-ईवन' : 'Break-Even'}</div>
              <div className="text-sm font-bold text-slate-800">
                {simMargin > 0 ? `${simBreakEven} ${isHi ? 'यूनिट' : 'units'}` : isHi ? 'नुकसान' : 'Never (Loss)'}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4">
          <div className="text-xs font-bold text-slate-700">
            {isHi ? 'मासिक शुद्ध मुनाफा तुलना' : 'Monthly Net Profit Comparison'}
          </div>
          <div className="mt-4 space-y-3">
            {bars.map((b, i) => {
              const pct = Math.min(100, Math.max(6, Math.round((Math.abs(b.profit) / maxAbs) * 100)))
              return (
                <div key={i}>
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>{b.label}</span>
                    <span className={b.profit <= 0 ? 'font-bold text-red-600' : 'font-bold text-emerald-700'}>
                      ₹{b.profit}
                    </span>
                  </div>
                  <div className="mt-1 h-3.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className={`h-full rounded-full transition-all ${b.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
          <p className="mt-3 text-[11px] text-slate-500">
            {isHi
              ? `सुझाव: पैकेजिंग/लागत में केवल ₹10/यूनिट बचाने से हर महीने ₹${simUnits * 10} सीधा मुनाफा बढ़ता है।`
              : `Tip: Reducing packaging/raw material cost by just ₹10/unit adds ₹${simUnits * 10}/month straight to your profit.`}
          </p>
        </div>
      </div>
    </div>
  )
}
