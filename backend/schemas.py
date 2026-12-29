from typing import List, Optional, Literal
from pydantic import BaseModel, Field


class RegisterRequest(BaseModel):
    username: str = Field(min_length=3, max_length=40)
    full_name: str = Field(min_length=2, max_length=80)
    password: str = Field(min_length=4, max_length=64)
    preferred_lang: Literal["en", "hi"] = "hi"


class LoginRequest(BaseModel):
    username: str
    password: str


class AuthResponse(BaseModel):
    token: str
    user: dict


class BusinessProfile(BaseModel):
    founder_name: str = Field(default="Asha Devi")
    gender_or_group: str = Field(default="woman")
    location: str = Field(default="Jaipur, Rajasthan")
    area_type: Literal["urban", "semi_urban", "rural"] = "semi_urban"
    business_name: str = Field(default="Asha's Homemade Pickles")
    sector: Literal["food", "tailoring", "retail", "services", "manufacturing", "artisan"] = "food"
    product_description: str
    selling_price_inr: float = Field(gt=0)
    unit_name: str = Field(default="jar")
    direct_cost_inr: float = Field(ge=0)
    monthly_units: int = Field(gt=0, default=150)
    available_capital_inr: float = Field(ge=0, default=15000)
    language: Literal["en", "hi"] = "hi"
    save_to_vault: bool = True


class ParseVoiceRequest(BaseModel):
    transcript: str
    language: Literal["en", "hi"] = "hi"


class ParseVoiceResponse(BaseModel):
    profile: BusinessProfile
    confirmation_speech: str
    mode: Literal["live_gemini", "demo_simulation"]
    pii_redactions: List[str] = []


class CostBreakdownItem(BaseModel):
    label: str
    amount_inr: float
    is_hidden_cost: bool = False


class CriticResult(BaseModel):
    verdict: Literal["RISKY_LOSS", "THIN_MARGIN", "VIABLE"]
    headline: str
    reported_margin_inr: float
    true_cost_per_unit_inr: float
    true_margin_inr: float
    recommended_price_inr: float
    monthly_net_profit_current_inr: float
    monthly_net_profit_recommended_inr: float
    break_even_units: int
    cost_breakdown: List[CostBreakdownItem]
    fatal_flaws: List[str]
    tomorrow_actions: List[str]


class MatchedScheme(BaseModel):
    id: str
    name: str
    category: str
    max_amount: str
    subsidy_or_interest: str
    match_score: int
    why_eligible: str
    documents_required: List[str]
    source_url: str
    verified_as_of: str


class SchemeRagResult(BaseModel):
    matched_schemes: List[MatchedScheme]
    compliance_checklist: List[str]
    draft_application: str


class OpsResult(BaseModel):
    storefront_tagline: str
    product_pitch: str
    pricing_tiers: List[str]
    whatsapp_catalog_message: str
    whatsapp_share_url: str
    customer_replies: List[dict]


class CompetitorBenchmark(BaseModel):
    segment: str
    typical_price_inr: float
    weakness: str


class MarketIntelResult(BaseModel):
    competitors: List[CompetitorBenchmark]
    unique_selling_points: List[str]
    distribution_channels: List[str]
    thirty_day_roadmap: List[dict]


class ReadinessBreakdown(BaseModel):
    total_score: int
    unit_economics_score: int
    scheme_capital_score: int
    compliance_score: int
    market_digital_score: int


class AgentTraceStep(BaseModel):
    agent_name: str
    role: str
    status: str
    duration_ms: int
    summary: str


class CoachEvalRequest(BaseModel):
    profile: BusinessProfile
    question: str
    user_answer: str
    recommended_price_inr: float


class CoachEvalResponse(BaseModel):
    score_out_of_10: int
    strengths: str
    improvement_tip: str
    winning_answer: str


class FullAnalysisResponse(BaseModel):
    mode: Literal["live_gemini", "demo_simulation"]
    model_used: str
    saved_venture_id: Optional[int] = None
    pii_redactions: List[str] = []
    readiness: ReadinessBreakdown
    profile: BusinessProfile
    critic: CriticResult
    schemes: SchemeRagResult
    ops: OpsResult
    market: MarketIntelResult
    coach_questions: List[str]
    agent_trace: List[AgentTraceStep]
    responsible_ai: dict
