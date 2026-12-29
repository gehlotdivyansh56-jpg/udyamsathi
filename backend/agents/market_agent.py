from llm_client import generate_json, is_live_gemini_enabled
from schemas import BusinessProfile, CompetitorBenchmark, CriticResult, MarketIntelResult

SYSTEM_INSTRUCTION = """You are UdyamSathi's Local Market & Competitor Intelligence Agent.
Given a small-town/underserved Indian founder's profile and unit economics, provide hyper-local competitive intelligence,
3 sharp USPs, 3 low-cost distribution channels, and a 4-week (30-day) launch roadmap.
Respond in the requested language ("hi" or "en").
Return strictly valid JSON with keys:
- competitors: array of 3 objects {"segment": string, "typical_price_inr": number, "weakness": string}
- unique_selling_points: array of 3 strings
- distribution_channels: array of 3 strings
- thirty_day_roadmap: array of 4 objects {"week": string, "focus": string, "task": string}
"""


def run_market_agent(profile: BusinessProfile, critic: CriticResult) -> MarketIntelResult:
    p = int(critic.recommended_price_inr)
    prompt = f"""
Business: {profile.business_name} in {profile.location} ({profile.area_type})
Sector: {profile.sector} | Product: {profile.product_description}
Recommended Price: ₹{p}/{profile.unit_name}
Language: {profile.language}
"""
    ai_market = generate_json(prompt, SYSTEM_INSTRUCTION) if is_live_gemini_enabled() else None

    if ai_market and isinstance(ai_market.get("competitors"), list) and len(ai_market["competitors"]) >= 2:
        try:
            comps = [CompetitorBenchmark(**c) for c in ai_market["competitors"][:3]]
            return MarketIntelResult(
                competitors=comps,
                unique_selling_points=ai_market.get("unique_selling_points", [])[:3],
                distribution_channels=ai_market.get("distribution_channels", [])[:3],
                thirty_day_roadmap=ai_market.get("thirty_day_roadmap", [])[:4],
            )
        except Exception:
            pass

    if profile.language == "hi":
        comps = [
            CompetitorBenchmark(
                segment="स्थानीय खुला बाज़ार / ठेला विक्रेता",
                typical_price_inr=max(40, int(round(p * 0.72))),
                weakness="स्वच्छता, सीलबंद पैकेजिंग और भरोसेमंद ब्रांडिंग की कमी",
            ),
            CompetitorBenchmark(
                segment="नजदीकी किराना ब्रांडेड पैक",
                typical_price_inr=int(round(p * 1.15)),
                weakness="अधिक प्रिजर्वेटिव और स्थानीय घर जैसा स्वाद नहीं",
            ),
            CompetitorBenchmark(
                segment="ऑनलाइन D2C / अमेज़न",
                typical_price_inr=int(round(p * 1.55)),
                weakness="बहुत महंगा और भारी डिलीवरी चार्ज",
            ),
        ]
        usps = [
            f"100% शुद्ध व घर जैसा ताज़ा निर्माण ({profile.location} का स्थानीय स्वाद)",
            "प्रीमियम सीलबंद पैकेजिंग + ₹100 FSSAI / Udyam भरोसे का बैज",
            "ऑनलाइन ब्रांड्स से 30% सस्ता और 24 घंटे में स्थानीय डिलीवरी",
        ]
        channels = [
            "मोहल्ला/सोसायटी WhatsApp ग्रुप्स में 2-पैक कॉम्बो सैंपलिंग",
            "नजदीकी 5 किराना/जनरल स्टोर्स पर 'बिक्री पर कमीशन' (Consignment) मॉडल",
            "महिला स्वयं सहायता समूह (SHG) और स्थानीय साप्ताहिक हाट/मेले",
        ]
        roadmap = [
            {"week": "सप्ताह 1", "focus": "कीमत व वैधता", "task": f"कीमत ₹{p} सेट करें और मुफ़्त Udyam पंजीकरण पूरा करें।"},
            {"week": "सप्ताह 2", "focus": "पैकेजिंग व सैंपल", "task": "100 पैकेट थोक में खरीदें और 10 पड़ोसियों को ट्रायल पैक दें।"},
            {"week": "सप्ताह 3", "focus": "किराना व WhatsApp", "task": "3 स्थानीय किराना दुकानों में माल रखें और WhatsApp कैटलॉग शेयर करें।"},
            {"week": "सप्ताह 4", "focus": "पूंजी विस्तार", "task": "बिक्री रिकॉर्ड के साथ Mudra / PMEGP आवेदन बैंक में जमा करें।"},
        ]
    else:
        comps = [
            CompetitorBenchmark(
                segment="Unorganized Local Street / Loose Sellers",
                typical_price_inr=max(40, int(round(p * 0.72))),
                weakness="Inconsistent hygiene, no sealed packaging or repeat trust",
            ),
            CompetitorBenchmark(
                segment="National FMCG / Supermarket Brands",
                typical_price_inr=int(round(p * 1.15)),
                weakness="Mass-produced with preservatives; lacks fresh homemade appeal",
            ),
            CompetitorBenchmark(
                segment="Online D2C & Marketplace Brands",
                typical_price_inr=int(round(p * 1.55)),
                weakness="High shipping fees and 4–5 day delivery wait",
            ),
        ]
        usps = [
            f"Authentic small-batch quality crafted fresh in {profile.location}",
            "Hygienic sealed packaging backed by Udyam/FSSAI compliance trust",
            "30% more affordable than online D2C brands with 24-hour local delivery",
        ]
        channels = [
            "Neighborhood & apartment WhatsApp groups with 2-pack value combos",
            "Consignment shelf placement at 5 nearby kirana / boutique stores",
            "Local SHG exhibitions, weekend haats, and ONDC micro-seller onboarding",
        ]
        roadmap = [
            {"week": "Week 1", "focus": "Pricing & Formalize", "task": f"Lock ₹{p} pricing and complete free Udyam Registration."},
            {"week": "Week 2", "focus": "Bulk Pack & Test", "task": "Source 100-unit bulk packaging and collect feedback from 10 trial buyers."},
            {"week": "Week 3", "focus": "Local Channels", "task": "Place stock in 3 local kirana shops and launch your WhatsApp catalog."},
            {"week": "Week 4", "focus": "Capital Scale-Up", "task": "Submit your Mudra/PMEGP application with 3 weeks of sales proof."},
        ]

    return MarketIntelResult(
        competitors=comps,
        unique_selling_points=usps,
        distribution_channels=channels,
        thirty_day_roadmap=roadmap,
    )
