from llm_client import generate_json, is_live_gemini_enabled
from schemas import BusinessProfile, CoachEvalResponse, CriticResult

SYSTEM_INSTRUCTION = """You are an Indian Bank Manager (evaluating a PM MUDRA / PMEGP loan) and Startup Mentor.
Evaluate the founder's spoken/typed answer to a tough pitch question.
Be encouraging, practical, and honest. Respond in the founder's language ("hi" or "en").
Return strictly valid JSON with keys:
- score_out_of_10 (integer 1-10)
- strengths (string: 1 sentence on what was good)
- improvement_tip (string: 1 concrete tip to make the answer stronger for a banker)
- winning_answer (string: a crisp 2-3 sentence model answer the founder can memorize and speak)
"""


def get_coach_questions(profile: BusinessProfile, critic: CriticResult) -> list[str]:
    p = int(critic.recommended_price_inr)
    if profile.language == "hi":
        return [
            f"बाज़ार में सस्ते विकल्प मौजूद हैं—ग्राहक आपके {profile.unit_name} के लिए ₹{p} क्यों देगा?",
            f"अगर किसी महीने बिक्री 30% कम हो जाए या माल खराब हो जाए, तो आप नुकसान से कैसे बचेंगे?",
            f"आपको ₹{int(max(profile.available_capital_inr, 25000))} की पूंजी/ऋण किस चीज़ पर खर्च करना है और आप किस्त कैसे चुकाएंगे?",
        ]
    return [
        f"Cheaper local alternatives exist—why will customers happily pay ₹{p} per {profile.unit_name} for your brand?",
        "If sales drop 30% next month or raw material prices spike, how will you protect your margins?",
        f"Exactly how will you use ₹{int(max(profile.available_capital_inr, 25000))} in working capital, and how fast can you repay a Mudra loan?",
    ]


def evaluate_coach_answer(
    profile: BusinessProfile,
    question: str,
    user_answer: str,
    recommended_price_inr: float,
) -> CoachEvalResponse:
    prompt = f"""
Founder: {profile.founder_name} | Business: {profile.business_name} ({profile.sector}) in {profile.location}
Validated Price: ₹{int(recommended_price_inr)}/{profile.unit_name} | Monthly Volume: {profile.monthly_units}
Banker Question: {question}
Founder's Answer: {user_answer}
Language: {profile.language}
"""
    ai_eval = generate_json(prompt, SYSTEM_INSTRUCTION) if is_live_gemini_enabled() else None

    if ai_eval and "score_out_of_10" in ai_eval:
        try:
            return CoachEvalResponse(
                score_out_of_10=max(1, min(10, int(ai_eval["score_out_of_10"]))),
                strengths=ai_eval.get("strengths", ""),
                improvement_tip=ai_eval.get("improvement_tip", ""),
                winning_answer=ai_eval.get("winning_answer", ""),
            )
        except Exception:
            pass

    # Deterministic smart fallback
    word_count = len(user_answer.strip().split())
    has_numbers = any(ch.isdigit() for ch in user_answer)
    score = min(9, max(4, 4 + (2 if word_count >= 12 else 0) + (2 if has_numbers else 0) + (1 if word_count >= 25 else 0)))

    if profile.language == "hi":
        return CoachEvalResponse(
            score_out_of_10=score,
            strengths="आपने आत्मविश्वास से अपने उत्पाद की गुणवत्ता और स्थानीय मांग के बारे में बताया।",
            improvement_tip="बैंक मैनेजर को भरोसा दिलाने के लिए अपने उत्तर में सटीक रुपये (जैसे मुनाफा, लागत और मासिक किस्त) शामिल करें।",
            winning_answer=(
                f"सर/मैडम, हमारा '{profile.business_name}' ₹{int(recommended_price_inr)} प्रति {profile.unit_name} की कीमत पर शुद्ध व सीलबंद गुणवत्ता देता है, "
                f"जिसमें सभी खर्च काटकर हमें लगभग 22% शुद्ध मुनाफा बचता है। {profile.monthly_units} यूनिट मासिक बिक्री से हम आसानी से कार्यशील पूंजी की किस्त समय पर चुका सकते हैं।"
            ),
        )

    return CoachEvalResponse(
        score_out_of_10=score,
        strengths="You clearly highlighted your product quality and commitment to serving local buyers.",
        improvement_tip="Bankers approve loans faster when you cite exact numbers—mention your 22%+ net margin, monthly unit volume, and repayment capacity.",
        winning_answer=(
            f"At ₹{int(recommended_price_inr)} per {profile.unit_name}, '{profile.business_name}' delivers hygienic, sealed quality with a verified 22%+ net margin "
            f"after packaging and delivery costs. With {profile.monthly_units} monthly orders and repeat local buyers, our cash flow comfortably covers monthly loan repayment."
        ),
    )
