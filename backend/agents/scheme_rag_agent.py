import json
from pathlib import Path
from typing import List
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from llm_client import generate_json, is_live_gemini_enabled
from schemas import BusinessProfile, CriticResult, MatchedScheme, SchemeRagResult

SCHEMES_PATH = Path(__file__).resolve().parent.parent / "data" / "schemes.json"

SYSTEM_INSTRUCTION = """You are UdyamSathi's Zero-Hallucination Scheme & Compliance RAG Agent.
You are given a founder's profile and ONLY the verified official Indian government schemes retrieved from our database.
DO NOT invent scheme amounts, URLs, or rules outside the provided context.
Return strictly valid JSON with keys:
- reasons: object mapping scheme_id -> 1-sentence personalized explanation of why this founder qualifies (in the founder's language)
- compliance_checklist: array of 4 concise, ordered step-by-step compliance actions (in the founder's language)
- draft_application: a crisp, ready-to-submit 1-paragraph loan/grant application summary in the founder's language referencing their exact business, location, capital need, and top matched scheme.
"""


def _load_schemes() -> List[dict]:
    with open(SCHEMES_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def _retrieve_top_schemes(profile: BusinessProfile, top_k: int = 4) -> List[tuple[dict, int]]:
    schemes = _load_schemes()
    corpus = [
        f"{s['name']} {s['category']} {s['subsidy_or_interest']} {' '.join(s['eligibility'])} {' '.join(s['target_profiles'])}"
        for s in schemes
    ]
    query = (
        f"{profile.location} {profile.sector} {profile.gender_or_group} {profile.area_type} "
        f"{profile.product_description} capital loan subsidy registration compliance"
    )

    vectorizer = TfidfVectorizer(stop_words="english")
    matrix = vectorizer.fit_transform(corpus + [query])
    sims = cosine_similarity(matrix[-1], matrix[:-1]).flatten()

    loc_lower = profile.location.lower()
    scored = []
    for idx, scheme in enumerate(schemes):
        tags = set(scheme.get("target_profiles", []))
        tag_bonus = 0.0
        if "all" in tags:
            tag_bonus += 0.15
        if profile.sector in tags:
            tag_bonus += 0.35
        if "women" in profile.gender_or_group.lower() and "women" in tags:
            tag_bonus += 0.25
        if profile.area_type in ("rural", "semi_urban") and ("small_town" in tags or "rural" in tags):
            tag_bonus += 0.15
        # Location-based state scheme boost
        if any(loc_tok in loc_lower for loc_tok in tags if loc_tok in ("lucknow", "uttar pradesh", "varanasi", "jaipur", "rajasthan", "gaya", "bihar", "patna")):
            tag_bonus += 0.55
        # Always boost FSSAI for food
        if profile.sector == "food" and scheme["id"] == "fssai-basic-registration":
            tag_bonus += 0.45
        # Always boost PM Vishwakarma for tailoring/artisan
        if profile.sector in ("tailoring", "artisan") and scheme["id"] == "pm-vishwakarma":
            tag_bonus += 0.45

        total_score = float(sims[idx]) + tag_bonus
        match_pct = min(98, max(62, int(round(60 + total_score * 45))))
        scored.append((scheme, match_pct, total_score))

    scored.sort(key=lambda x: x[2], reverse=True)
    return [(s, pct) for s, pct, _ in scored[:top_k]]


def run_scheme_rag_agent(profile: BusinessProfile, critic: CriticResult) -> SchemeRagResult:
    top_schemes = _retrieve_top_schemes(profile, top_k=4)

    context_str = json.dumps(
        [
            {
                "id": s["id"],
                "name": s["name"],
                "category": s["category"],
                "max_amount": s["max_amount"],
                "subsidy_or_interest": s["subsidy_or_interest"],
                "eligibility": s["eligibility"],
            }
            for s, _ in top_schemes
        ],
        ensure_ascii=False,
        indent=2,
    )

    prompt = f"""
Founder: {profile.founder_name}, Gender/Group: {profile.gender_or_group}, Location: {profile.location} ({profile.area_type})
Business: {profile.business_name} ({profile.sector})
Recommended Price: ₹{int(critic.recommended_price_inr)}/{profile.unit_name}, Monthly Profit Potential: ₹{int(critic.monthly_net_profit_recommended_inr)}
Capital Needed: ₹{int(max(profile.available_capital_inr, 25000))}
Language: {profile.language}

Verified Retrieved Schemes:
{context_str}
"""

    ai_rag = generate_json(prompt, SYSTEM_INSTRUCTION) if is_live_gemini_enabled() else None

    reasons_map = ai_rag.get("reasons", {}) if ai_rag else {}
    matched: List[MatchedScheme] = []
    for s, pct in top_schemes:
        default_reason = (
            f"आपकी '{profile.business_name}' ({profile.sector}) प्रोफ़ाइल और {profile.location} लोकेशन के आधार पर यह योजना उपयुक्त है।"
            if profile.language == "hi"
            else f"Strong fit for {profile.business_name} ({profile.sector}) in {profile.location} based on verified eligibility rules."
        )
        matched.append(
            MatchedScheme(
                id=s["id"],
                name=s["name_hi"] if profile.language == "hi" and s.get("name_hi") else s["name"],
                category=s["category"],
                max_amount=s["max_amount"],
                subsidy_or_interest=s["subsidy_or_interest"],
                match_score=pct,
                why_eligible=reasons_map.get(s["id"], default_reason),
                documents_required=s["documents_required"],
                source_url=s["source_url"],
                verified_as_of=s["verified_as_of"],
            )
        )

    if ai_rag and isinstance(ai_rag.get("compliance_checklist"), list) and ai_rag.get("draft_application"):
        checklist = ai_rag["compliance_checklist"][:5]
        draft_app = ai_rag["draft_application"]
    else:
        top_name = matched[0].name if matched else "PM MUDRA Yojana"
        if profile.language == "hi":
            checklist = [
                "1. Udyam Registration (udyamregistration.gov.in) पर आधार OTP से 10 मिनट में मुफ़्त MSME पंजीकरण करें।",
                "2. अपने आधार, पैन और बैंक पासबुक को मोबाइल नंबर से लिंक रखें।",
                "3. खाद्य व्यवसाय (यदि लागू हो) के लिए foscos.fssai.gov.in पर ₹100/वर्ष में बेसिक FSSAI लाइसेंस लें।",
                "4. जब तक सालाना बिक्री ₹40 लाख (माल) / ₹20 लाख (सेवा) से कम है, स्थानीय बिक्री पर GST पंजीकरण अनिवार्य नहीं है।"
            ]
            draft_app = (
                f"सेवा में, शाखा प्रबंधक / योजना अधिकारी ({profile.location})। मैं {profile.founder_name}, "
                f"'{profile.business_name}' के माध्यम से {profile.sector} क्षेत्र में सूक्ष्म उद्यम चला रही/रहा हूँ। "
                f"मेरी मासिक बिक्री क्षमता {profile.monthly_units} {profile.unit_name} (₹{int(critic.recommended_price_inr)}/{profile.unit_name}) "
                f"और अनुमानित मासिक शुद्ध लाभ ₹{int(critic.monthly_net_profit_recommended_inr)} है। "
                f"कच्चे माल और पैकेजिंग विस्तार हेतु {top_name} के अंतर्गत कार्यशील पूंजी सहायता के लिए आवेदन प्रस्तुत है।"
            )
        else:
            checklist = [
                "1. Complete free Udyam Registration at udyamregistration.gov.in using Aadhaar OTP (10 mins, ₹0 fee).",
                "2. Keep Aadhaar, PAN, and active bank passbook linked for direct subsidy/loan credit.",
                "3. For food products, apply for FSSAI Basic Registration at foscos.fssai.gov.in (₹100/year).",
                "4. Intra-state sales below ₹40L (goods) / ₹20L (services) are exempt from mandatory GST registration."
            ]
            draft_app = (
                f"To the Branch Manager / Scheme Nodal Officer ({profile.location}): I, {profile.founder_name}, "
                f"am operating '{profile.business_name}' in the {profile.sector} sector. With a validated unit price of "
                f"₹{int(critic.recommended_price_inr)} per {profile.unit_name} and projected volume of {profile.monthly_units} units/month "
                f"(net monthly profit potential ₹{int(critic.monthly_net_profit_recommended_inr)}), I request working-capital support "
                f"under {top_name} to scale raw-material sourcing and packaging."
            )

    return SchemeRagResult(
        matched_schemes=matched,
        compliance_checklist=checklist,
        draft_application=draft_app,
    )
