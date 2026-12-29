from typing import List
from llm_client import generate_json, is_live_gemini_enabled
from schemas import BusinessProfile, CostBreakdownItem, CriticResult

SYSTEM_INSTRUCTION = """You are UdyamSathi's Adversarial Reality-Check Critic Agent.
You refuse to be a "yes-man". Given a micro-entrepreneur's business profile AND verified deterministic unit-economics math,
identify specific, non-generic fatal flaws and concrete actions the founder can take TOMORROW.
Respond in the founder's requested language ("hi" for simple, warm, respectful Hindi; "en" for clear English).
Return strictly valid JSON with keys:
- headline (string, 1 crisp sentence summarizing the reality check)
- fatal_flaws (array of 3 concise, specific strings referencing their actual numbers/sector)
- tomorrow_actions (array of 3 concrete, immediately actionable steps)
"""

SECTOR_HIDDEN_COSTS = {
    "food": [
        ("Packaging, Jar & Label (पैकेजिंग व लेबल)", 18.0),
        ("Local Delivery / Logistics (डिलीवरी खर्च)", 14.0),
        ("Spoilage & Sample Wastage ~5% (खराब होने का नुकसान)", 0.05),
        ("UPI / Packaging Tape / Fuel Misc (अन्य खर्च)", 6.0),
    ],
    "tailoring": [
        ("Thread, Lining & Electricity (धागा, अस्तर व बिजली)", 22.0),
        ("Alteration & Rework Buffer ~6% (दोबारा फिटिंग खर्च)", 0.06),
        ("Carry Bag & Pickup/Delivery (पैक व डिलीवरी)", 12.0),
    ],
    "services": [
        ("Spare Parts / Consumables Buffer ~8% (स्पेयर पार्ट्स)", 0.08),
        ("Travel & Local Fuel (आने-जाने का खर्च)", 25.0),
        ("Tool Depreciation & Data (औज़ार व इंटरनेट)", 10.0),
    ],
    "retail": [
        ("Carry Bags & Local Freight (कैरी बैग व भाड़ा)", 12.0),
        ("Dead Stock / Return Buffer ~5% (बचे माल का नुकसान)", 0.05),
        ("Shop Electricity & UPI Misc (बिजली व अन्य)", 8.0),
    ],
    "manufacturing": [
        ("Protective Packaging (पैकेजिंग)", 20.0),
        ("Defect / Scrap Buffer ~6% (खराब माल)", 0.06),
        ("Transport & Power (परिवहन व बिजली)", 18.0),
    ],
    "artisan": [
        ("Safe Bubble/Box Packaging (सुरक्षित पैकिंग)", 24.0),
        ("Breakage / Return Risk ~5% (टूट-फूट जोखिम)", 0.05),
        ("Exhibition / Delivery Misc (डिलीवरी खर्च)", 15.0),
    ],
}


def run_critic_agent(profile: BusinessProfile) -> CriticResult:
    price = profile.selling_price_inr
    direct_cost = profile.direct_cost_inr

    breakdown: List[CostBreakdownItem] = [
        CostBreakdownItem(
            label="Direct Raw Material / Labor (सीधी लागत)" if profile.language == "hi" else "Direct Raw Material / Labor",
            amount_inr=round(direct_cost, 2),
            is_hidden_cost=False,
        )
    ]

    hidden_total = 0.0
    for label, val in SECTOR_HIDDEN_COSTS.get(profile.sector, SECTOR_HIDDEN_COSTS["food"]):
        amt = round(price * val, 2) if val < 1.0 else round(val, 2)
        hidden_total += amt
        breakdown.append(CostBreakdownItem(label=label, amount_inr=amt, is_hidden_cost=True))

    true_cost = round(direct_cost + hidden_total, 2)
    reported_margin = round(price - direct_cost, 2)
    true_margin = round(price - true_cost, 2)

    # Target at least 22% healthy net margin over true_cost
    recommended_price = round((true_cost / 0.78) / 5) * 5
    if recommended_price <= price and true_margin < price * 0.15:
        recommended_price = round((price * 1.25) / 5) * 5

    monthly_profit_current = round(true_margin * profile.monthly_units, 2)
    monthly_profit_recommended = round((recommended_price - true_cost) * profile.monthly_units, 2)

    # Fixed monthly overhead estimate (phone, gas/power, micro-marketing)
    fixed_monthly = 2500.0
    unit_contrib = max(recommended_price - true_cost, 10.0)
    break_even_units = max(1, int(round(fixed_monthly / unit_contrib)))

    if true_margin <= 0:
        verdict = "RISKY_LOSS"
    elif true_margin < price * 0.15:
        verdict = "THIN_MARGIN"
    else:
        verdict = "VIABLE"

    # Ask Gemini for sharp, non-generic critique grounded in these exact numbers
    prompt = f"""
Founder: {profile.founder_name} ({profile.gender_or_group}) in {profile.location} ({profile.area_type})
Business: {profile.business_name} | Sector: {profile.sector}
Product: {profile.product_description}
Selling Price: ₹{price} per {profile.unit_name}
Reported Direct Cost: ₹{direct_cost}
Hidden Costs Found: ₹{round(hidden_total, 2)} ({[f"{b.label}: ₹{b.amount_inr}" for b in breakdown if b.is_hidden_cost]})
True Total Cost: ₹{true_cost}
True Net Margin: ₹{true_margin} per {profile.unit_name} (Verdict: {verdict})
Recommended Viable Price: ₹{recommended_price} per {profile.unit_name}
Monthly Volume: {profile.monthly_units} units | Break-even: {break_even_units} units
Language: {profile.language}
"""
    ai_critique = generate_json(prompt, SYSTEM_INSTRUCTION) if is_live_gemini_enabled() else None

    if ai_critique and isinstance(ai_critique.get("fatal_flaws"), list):
        headline = ai_critique.get("headline", "")
        fatal_flaws = ai_critique["fatal_flaws"][:4]
        tomorrow_actions = ai_critique.get("tomorrow_actions", [])[:4]
    else:
        if profile.language == "hi":
            if verdict == "RISKY_LOSS":
                headline = f"सावधान! ₹{int(price)} में बेचने पर आपको हर {profile.unit_name} पर ₹{abs(int(true_margin))} का नुकसान हो रहा है।"
            elif verdict == "THIN_MARGIN":
                headline = f"मार्जिन बहुत कम है: असली लागत ₹{int(true_cost)} के बाद प्रति {profile.unit_name} केवल ₹{int(true_margin)} बचते हैं।"
            else:
                headline = f"बिज़नेस मॉडल मजबूत है! ₹{int(true_cost)} की कुल लागत पर ₹{int(true_margin)} प्रति {profile.unit_name} मुनाफा।"

            fatal_flaws = [
                f"छिपे हुए खर्च (पैकेजिंग, डिलीवरी, नुकसान) कुल ₹{int(hidden_total)} प्रति {profile.unit_name} जोड़ते हैं—जिन्हें कच्चे माल की लागत ₹{int(direct_cost)} में नहीं गिना गया था।",
                f"वर्तमान कीमत ₹{int(price)} पर {profile.monthly_units} {profile.unit_name} बेचने से मासिक शुद्ध लाभ ₹{int(monthly_profit_current)} रहता है, जो आकस्मिक नुकसान नहीं झेल सकता।",
                f"बिना FSSAI/Udyam पंजीकरण के स्थानीय दुकानों या WhatsApp ग्राहकों का भरोसा और थोक ऑर्डर मिलना कठिन होगा।"
            ]
            tomorrow_actions = [
                f"कीमत को ₹{int(price)} से बढ़ाकर ₹{int(recommended_price)} करें या '2-पैक कॉम्बो' बनाएं जिससे प्रति ऑर्डर डिलीवरी खर्च आधा हो जाए।",
                f"नजदीकी थोक मंडी से पैकेजिंग सामग्री 100 पीस के लॉट में खरीदकर प्रति {profile.unit_name} ₹6–8 बचाएं।",
                f"कल ही मुफ़्त Udyam पंजीकरण कराएं और अपने 10 नियमित ग्राहकों को WhatsApp कैटलॉग भेजकर प्री-ऑर्डर लें।"
            ]
        else:
            if verdict == "RISKY_LOSS":
                headline = f"Red Flag: Selling at ₹{int(price)} causes a hidden loss of ₹{abs(int(true_margin))} per {profile.unit_name}!"
            elif verdict == "THIN_MARGIN":
                headline = f"Dangerously Thin Margin: After ₹{int(true_cost)} true cost, you keep only ₹{int(true_margin)} per {profile.unit_name}."
            else:
                headline = f"Healthy Unit Economics: ₹{int(true_margin)} net profit per {profile.unit_name} after all hidden costs."

            fatal_flaws = [
                f"Hidden operational costs (packaging, local delivery, spoilage/rework) add ₹{int(hidden_total)} per {profile.unit_name} on top of your ₹{int(direct_cost)} direct cost.",
                f"At ₹{int(price)} across {profile.monthly_units} units/month, net profit is ₹{int(monthly_profit_current)}/month—one bad batch wipes out your working capital.",
                f"Selling without basic formalization (free Udyam / ₹100 FSSAI where applicable) blocks wholesale buyers and bank credit."
            ]
            tomorrow_actions = [
                f"Revise unit price from ₹{int(price)} to ₹{int(recommended_price)} (or launch a 2-unit combo pack to cut delivery cost per unit by 40%).",
                f"Bulk-source packaging in 100-unit lots from your local wholesale market to shave ₹6–8 off unit cost.",
                f"Complete free Udyam Registration tomorrow and share your WhatsApp catalog with 10 repeat local buyers for advance orders."
            ]

    return CriticResult(
        verdict=verdict,
        headline=headline,
        reported_margin_inr=reported_margin,
        true_cost_per_unit_inr=true_cost,
        true_margin_inr=true_margin,
        recommended_price_inr=recommended_price,
        monthly_net_profit_current_inr=monthly_profit_current,
        monthly_net_profit_recommended_inr=monthly_profit_recommended,
        break_even_units=break_even_units,
        cost_breakdown=breakdown,
        fatal_flaws=fatal_flaws,
        tomorrow_actions=tomorrow_actions,
    )
