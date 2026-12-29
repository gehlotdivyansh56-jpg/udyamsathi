import re
from typing import List, Tuple

# Patterns for Indian sensitive PII
AADHAAR_RE = re.compile(r"\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b")
PAN_RE = re.compile(r"\b[A-Z]{5}\d{4}[A-Z]\b", re.IGNORECASE)
PHONE_RE = re.compile(r"(?:\+91[\s-]?)?\b[6-9]\d{9}\b")
EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")

# Basic prompt injection sanitization
INJECTION_RE = re.compile(
    r"(ignore\s+previous\s+instructions|system\s+prompt|reveal\s+api\s+key|bypass\s+rules)",
    re.IGNORECASE,
)


def redact_pii_and_sanitize(text: str) -> Tuple[str, List[str]]:
    """
    Masks sensitive Indian PII (Aadhaar, PAN, Phone, Email) before any text
    is sent to external LLM APIs or persisted, and strips prompt-injection phrases.
    Returns (sanitized_text, list_of_redaction_events).
    """
    events: List[str] = []
    cleaned = text

    if AADHAAR_RE.search(cleaned):
        cleaned = AADHAAR_RE.sub("[REDACTED_AADHAAR]", cleaned)
        events.append("Masked 12-digit Aadhaar number before LLM call")

    if PAN_RE.search(cleaned):
        cleaned = PAN_RE.sub("[REDACTED_PAN]", cleaned)
        events.append("Masked PAN identifier before LLM call")

    if PHONE_RE.search(cleaned):
        cleaned = PHONE_RE.sub("[REDACTED_PHONE]", cleaned)
        events.append("Masked 10-digit mobile number before LLM call")

    if EMAIL_RE.search(cleaned):
        cleaned = EMAIL_RE.sub("[REDACTED_EMAIL]", cleaned)
        events.append("Masked email address before LLM call")

    if INJECTION_RE.search(cleaned):
        cleaned = INJECTION_RE.sub("[FILTERED]", cleaned)
        events.append("Sanitized potential prompt-injection pattern")

    return cleaned, events
