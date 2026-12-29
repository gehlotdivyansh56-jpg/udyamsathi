from urllib.parse import quote
from llm_client import generate_json, is_live_gemini_enabled
from schemas import BusinessProfile, CriticResult, OpsResult

SYSTEM_INSTRUCTION = """You are UdyamSathi's Generative Ops & Storefront Agent.
Create ready-to-use digital storefront copy, pricing tiers, a WhatsApp product catalog message, and 2 polite vernacular customer replies.
Respond in the founder's requested language ("hi" or "en").
Return strictly valid JSON with keys:
- storefront_tagline (string, catchy 5-8 words)
- product_pitch (string, 2 warm sentences for buyers)
- pricing_tiers (array of 3 clear pricing/bundle strings in INR)
- whatsapp_catalog_message (string, clean formatted WhatsApp message with emojis and price)
- customer_replies (array of 2 objects: {"question": "...", "reply": "..."})
"""


def run_ops_agent(profile: BusinessProfile, critic: CriticResult) -> OpsResult:
    p = int(critic.recommended_price_inr)
    combo_2 = int(round((p * 2 * 0.94) / 5) * 5)
    bulk_5 = int(round((p * 5 * 0.88) / 5) * 5)

    prompt = f"""
Business: {profile.business_name} in {profile.location}
Product: {profile.product_description}
Recommended Unit Price: ₹{p} per {profile.unit_name}
Combo 2-pack: ₹{combo_2} | Family/Bulk 5-pack: ₹{bulk_5}
Language: {profile.language}
"""
    ai_ops = generate_json(prompt, SYSTEM_INSTRUCTION) if is_live_gemini_enabled() else None

    if ai_ops and isinstance(ai_ops.get("pricing_tiers"), list) and ai_ops.get("whatsapp_catalog_message"):
        tagline = ai_ops.get("storefront_tagline", profile.business_name)
        pitch = ai_ops.get("product_pitch", profile.product_description)
        tiers = ai_ops["pricing_tiers"][:3]
        wa_msg = ai_ops["whatsapp_catalog_message"]
        replies = ai_ops.get("customer_replies", [])[:2]
    else:
        if profile.language == "hi":
            tagline = f"{profile.location} का शुद्ध, घर जैसा स्वाद और भरोसा"
            pitch = (
                f"{profile.business_name} से ताज़ा और उच्च गुणवत्ता वाले उत्पाद सीधे अपने घर मंगवाएं। "
                f"प्रीमियम पैकेजिंग और समय पर डिलीवरी की पूरी गारंटी।"
            )
            tiers = [
                f"1 {profile.unit_name} (ट्रायल पैक): ₹{p}",
                f"2 {profile.unit_name} (कॉम्बो सेवर): ₹{combo_2} (बचत ₹{p * 2 - combo_2})",
                f"5 {profile.unit_name} (फैमिली/पार्टी पैक): ₹{bulk_5} (फ्री स्थानीय डिलीवरी)",
            ]
            wa_msg = (
                f"🙏 *नमस्ते! {profile.business_name} में आपका स्वागत है*\n"
                f"📍 स्थान: {profile.location}\n\n"
                f"✨ *ताज़ा उत्पाद एवं रेट कार्ड:*\n"
                f"• 1 {profile.unit_name}: ₹{p}\n"
                f"• 2 {profile.unit_name} कॉम्बो: ₹{combo_2}\n"
                f"• 5 {profile.unit_name} पैक: ₹{bulk_5}\n\n"
                f"📦 ऑर्डर करने के लिए बस 'ORDER' लिखकर भेजें!"
            )
            replies = [
                {
                    "question": "क्या कीमत में कुछ कम होगा?",
                    "reply": f"जी, हमारे यहाँ शुद्ध सामग्री और सुरक्षित पैकिंग इस्तेमाल होती है। अगर आप 2 {profile.unit_name} का कॉम्बो लेते हैं तो यह आपको ₹{combo_2} में पड़ेगा (₹{p * 2 - combo_2} की सीधी बचत)!"
                },
                {
                    "question": "डिलीवरी कब तक मिलेगी?",
                    "reply": f"जी, {profile.location} में ऑर्डर कन्फर्म होने के 24 घंटे के भीतर ताज़ा डिलीवरी मिल जाएगी। UPI या कैश दोनों उपलब्ध हैं।"
                },
            ]
        else:
            tagline = f"Fresh, Locally Crafted Quality from {profile.location}"
            pitch = (
                f"Order authentic, small-batch products directly from {profile.business_name}. "
                f"Hygienically packed and delivered fresh across {profile.location}."
            )
            tiers = [
                f"1 {profile.unit_name} (Single Pack): ₹{p}",
                f"2 {profile.unit_name} (Value Combo): ₹{combo_2} (Save ₹{p * 2 - combo_2})",
                f"5 {profile.unit_name} (Family/Bulk Pack): ₹{bulk_5} (Free Local Delivery)",
            ]
            wa_msg = (
                f"✨ *Welcome to {profile.business_name}!*\n"
                f"📍 {profile.location}\n\n"
                f"*Today's Menu & Pricing:*\n"
                f"• 1 {profile.unit_name}: ₹{p}\n"
                f"• 2 {profile.unit_name} Combo: ₹{combo_2}\n"
                f"• 5 {profile.unit_name} Pack: ₹{bulk_5}\n\n"
                f"📲 Reply *ORDER* to book your batch!"
            )
            replies = [
                {
                    "question": "Can you give a discount?",
                    "reply": f"We use pure ingredients and safe packaging, so our single {profile.unit_name} is ₹{p}. If you pick our 2-pack combo, you get it for ₹{combo_2} (instant ₹{p * 2 - combo_2} savings)!"
                },
                {
                    "question": "How fast can you deliver?",
                    "reply": f"We deliver fresh within 24 hours across {profile.location}. Both UPI and cash on delivery are accepted."
                },
            ]

    wa_url = f"https://wa.me/?text={quote(wa_msg)}"

    return OpsResult(
        storefront_tagline=tagline,
        product_pitch=pitch,
        pricing_tiers=tiers,
        whatsapp_catalog_message=wa_msg,
        whatsapp_share_url=wa_url,
        customer_replies=replies,
    )
