import re
from typing import Literal
from llm_client import generate_json, is_live_gemini_enabled
from schemas import BusinessProfile, ParseVoiceResponse

SYSTEM_INSTRUCTION = """You are UdyamSathi's Multimodal Vernacular Agent.
Extract structured Indian micro-business parameters from messy, colloquial Hindi, Hinglish, or English voice transcripts.
Return strictly valid JSON with keys:
- founder_name (string)
- gender_or_group (string: e.g. "woman", "first_time", "artisan")
- location (string: city/town, state)
- area_type ("urban" | "semi_urban" | "rural")
- business_name (string)
- sector ("food" | "tailoring" | "retail" | "services" | "manufacturing" | "artisan")
- product_description (string)
- selling_price_inr (number > 0)
- unit_name (string, e.g. "jar", "blouse", "packet", "service")
- direct_cost_inr (number >= 0)
- monthly_units (integer > 0)
- available_capital_inr (number >= 0)
- confirmation_speech (string: friendly 1-2 sentence readback in the requested language asking the user to confirm price, cost, and units)
"""


def _heuristic_parse(transcript: str, language: Literal["en", "hi"]) -> tuple[BusinessProfile, str]:
    text_lower = transcript.lower()

    # Detect sector
    sector = "food"
    unit_name = "jar"
    if any(k in text_lower for k in ["tailor", "stitch", "blouse", "suit", "silai", "सिलाई", "ब्लाउज", "कपड़"]):
        sector = "tailoring"
        unit_name = "stitching order"
    elif any(k in text_lower for k in ["repair", "mobile", "solar", "service", "salon", "parlour", "मरम्मत", "रिपेयर"]):
        sector = "services"
        unit_name = "service"
    elif any(k in text_lower for k in ["shop", "kirana", "store", "retail", "dukan", "दुकान"]):
        sector = "retail"
        unit_name = "order"
    elif any(k in text_lower for k in ["pottery", "craft", "handloom", "bangle", "कारीगर", "हस्तशिल्प"]):
        sector = "artisan"
        unit_name = "piece"

    # Extract numbers in transcript
    nums = [int(n) for n in re.findall(r"\b\d{2,6}\b", transcript)]
    selling_price = float(nums[0]) if len(nums) >= 1 else 120.0
    direct_cost = float(nums[1]) if len(nums) >= 2 else round(selling_price * 0.72, 0)
    monthly_units = int(nums[2]) if len(nums) >= 3 else 150
    capital = float(nums[3]) if len(nums) >= 4 else 15000.0

    # Ensure cost < price if user entered them swapped or weird
    if direct_cost > selling_price * 1.5 and len(nums) >= 2:
        # Probably monthly_units or capital was second
        direct_cost = round(selling_price * 0.75, 0)

    location = "Jaipur, Rajasthan"
    for city in ["jaipur", "lucknow", "gaya", "indore", "varanasi", "patna", "bhopal", "pune", "mysuru", "surat", "जयपुर", "लखनऊ", "गया"]:
        if city in text_lower:
            location = city.title() if city.isascii() else city
            break

    is_woman = any(k in text_lower for k in ["devi", "asha", "sunita", "meena", "priya", "woman", "mahila", "behan", "महिला", "बनाती", "बेचती", "हूँ"])
    founder_name = "Asha Devi" if is_woman else "Rajesh Kumar"
    for name in ["asha", "sunita", "meena", "rekha", "kavita", "priya", "ramesh", "suresh", "आशा", "सुनीता", "मीना"]:
        if name in text_lower:
            founder_name = name.title() if name.isascii() else name
            break

    business_name = f"{founder_name.split()[0]}'s {sector.title()} Venture"
    if "pickle" in text_lower or "achaar" in text_lower or "अचार" in text_lower:
        business_name = f"{founder_name.split()[0]}'s Homemade Pickles"
        unit_name = "jar"

    profile = BusinessProfile(
        founder_name=founder_name,
        gender_or_group="woman" if is_woman else "first_time",
        location=location,
        area_type="semi_urban",
        business_name=business_name,
        sector=sector,
        product_description=transcript.strip(),
        selling_price_inr=selling_price,
        unit_name=unit_name,
        direct_cost_inr=direct_cost,
        monthly_units=monthly_units,
        available_capital_inr=capital,
        language=language,
    )

    if language == "hi":
        confirm = (
            f"मैंने समझा: {profile.business_name} ({profile.location}) — "
            f"बिक्री मूल्य ₹{int(profile.selling_price_inr)} प्रति {profile.unit_name}, "
            f"कच्चे माल की लागत ₹{int(profile.direct_cost_inr)}, और महीने में {profile.monthly_units} {profile.unit_name}। "
            f"क्या यह सही है?"
        )
    else:
        confirm = (
            f"Got it: {profile.business_name} in {profile.location} — "
            f"selling at ₹{int(profile.selling_price_inr)} per {profile.unit_name}, "
            f"direct cost ₹{int(profile.direct_cost_inr)}, {profile.monthly_units} units/month. "
            f"Please confirm or edit before we stress-test it."
        )
    return profile, confirm


def run_vernacular_agent(transcript: str, language: Literal["en", "hi"]) -> ParseVoiceResponse:
    prompt = f"Language requested: {language}\nUser voice transcript:\n{transcript}"
    ai_data = generate_json(prompt, SYSTEM_INSTRUCTION)

    if ai_data and is_live_gemini_enabled():
        try:
            confirm = ai_data.pop("confirmation_speech", "")
            ai_data["language"] = language
            profile = BusinessProfile(**ai_data)
            if not confirm:
                _, confirm = _heuristic_parse(transcript, language)
            return ParseVoiceResponse(profile=profile, confirmation_speech=confirm, mode="live_gemini")
        except Exception:
            pass

    profile, confirm = _heuristic_parse(transcript, language)
    return ParseVoiceResponse(profile=profile, confirmation_speech=confirm, mode="demo_simulation")
