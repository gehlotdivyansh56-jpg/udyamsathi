# UdyamSathi — Voice-First Multi-Agent GenAI Co-Founder for Underserved Entrepreneurs

> **GHCI 27 Hackathon — Round 2 Prototype Submission**  
> **Problem Statement 1:** *Founder’s Edge — GenAI for Equitable Entrepreneurship*  
> **Theme:** *"Human-Centered AI: Solving for Scale, Solving for All"*

---

## 1. Solution Overview & Key Features
**UdyamSathi** is a voice-first, vernacular **multi-agent GenAI co-founder** built for first-time, women, and small-town Indian entrepreneurs with low digital literacy. Rather than a generic chatbot, it orchestrates **four specialized GenAI agents** to turn a 60-second voice note into a stress-tested business plan, matched government capital, and day-one operational tools:

- **Voice-First Vernacular Input & Audio Confirmation Card:** Supports Hindi & English voice/text input (`hi-IN` / `en-IN`) and reads back extracted business parameters for 1-tap human confirmation before running calculations.
- **Adversarial Reality-Check Critic:** Refuses to be a "yes-man"—surfaces hidden unit-economics costs (packaging, local delivery, spoilage/rework), flags negative margins *before* money is spent, and recommends concrete next-day price & cost fixes.
- **Zero-Hallucination Government Scheme & Compliance RAG:** Retrieves from a curated, timestamped repository of official Indian schemes (PM MUDRA, PMEGP, Stand-Up India, PM Vishwakarma, Mahila Samriddhi, Udyam, FSSAI, GST) with source URLs, match scores, compliance checklists, and auto-drafted localized applications.
- **Generative WhatsApp Storefront & Ops:** Produces 3-tier pricing cards, a 1-click `wa.me` shareable WhatsApp catalog, vernacular customer FAQ replies, and a 1-tap printable PDF business plan.

---

## 2. Technology Stack & System Architecture
- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, Browser Web Speech API (`SpeechRecognition` + `speechSynthesis`)
- **Backend:** Python 3.11, FastAPI, Pydantic v2, Uvicorn
- **GenAI & Retrieval:** Google Gemini API (`google-genai`, `gemini-2.5-flash`) + Scikit-learn TF-IDF Vectorizer & Cosine Similarity for grounded scheme retrieval
- **Architecture Flow:**
  ```
  [Voice / Text (HI/EN)]
         │
         ▼
  [Agent 1: Multimodal Vernacular Agent] ──► [1-Tap Audio Confirmation Card (Human-in-the-Loop)]
                                                     │
                                                     ▼
                                     [Agent 2: Adversarial Reality-Check Critic]
                                       (Deterministic Math + Gemini Reasoning)
                                                     │
                                                     ▼
                                     [Agent 3: Zero-Hallucination Scheme RAG]
                                       (TF-IDF over Verified Govt Schemes + Citations)
                                                     │
                                                     ▼
                                     [Agent 4: Generative Ops & Storefront]
                                       (wa.me Catalog + Pricing Tiers + Vernacular Replies)
  ```

---

## 3. GenAI Models & Components Used
- **`gemini-2.5-flash` (via `google-genai` SDK):** Used with structured JSON output (`response_mime_type="application/json"`) across all four agent roles:
  1. Colloquial Hindi/Hinglish/English entity extraction.
  2. Adversarial unit-economics critique & next-day action synthesis.
  3. Grounded scheme eligibility explanation & localized application drafting.
  4. Vernacular storefront copy & customer reply generation.
- **Hybrid Deterministic + GenAI Design:** All rupee arithmetic (true cost, net margin, break-even units) is computed deterministically in Python so the LLM never hallucinates math.
- **Demo Simulation Fallback:** If `GEMINI_API_KEY` is not set, the backend automatically runs a transparent local simulation mode (badged in the UI) so judges can test the full workflow offline.

---

## 4. Data Sources & Processing Approach
- **Curated Official Scheme Repository (`backend/data/schemes.json`):** Contains 8 verified central/MSME schemes and compliance rules (`mudra.org.in`, `kviconline.gov.in`, `standupmitra.in`, `udyamregistration.gov.in`, `foscos.fssai.gov.in`, `gst.gov.in`, `pmvishwakarma.gov.in`, `myscheme.gov.in`), each tagged with `verified_as_of` timestamps and official URLs.
- **Retrieval Pipeline:** Sector, founder profile (`women`, `rural`, `semi_urban`), and product description are vectorized via TF-IDF + profile-tag boosting to retrieve the top 4 relevant schemes prior to LLM synthesis.

---

## 5. Security, Privacy & Responsible AI Considerations
- **Zero Persistent PII Storage:** Voice transcripts and business profiles are processed ephemerally in-session and never written to a third-party database.
- **Anti-Hallucination Guardrails:** Deterministic math engine + strict RAG grounding (LLM is instructed never to invent scheme caps or URLs outside retrieved documents).
- **Human-in-the-Loop Verification:** Mandatory **Audio Confirmation Card** prevents speech-recognition errors from propagating into financial advice.
- **Fairness & Accessibility:** Audio-first Hindi/English UX eliminates typing barriers and business-school jargon.

---

## 6. Scalability & Real-World Application
- **Technical Modularity:** Language packs (`hi`, `en`, extensible to `kn`, `ta`, `mr`, etc.) and state-specific scheme JSONs plug into the pipeline without changing core agent code.
- **Ground Distribution (B2B2C):** Designed for entry-level smartphones and low bandwidth, scaling through Women Self-Help Groups (SHGs), NGOs, and Common Service Centres (CSCs) to serve India’s 63M+ MSMEs.

---

## Local Setup & Run Instructions

### 1. Backend (FastAPI)
```powershell
cd backend
copy .env.example .env
# Optional: Add your GEMINI_API_KEY in backend\.env for live Gemini inference
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

### 2. Frontend (React + Vite)
```powershell
cd frontend
npm.cmd run dev
```
Open **http://localhost:5173** in Chrome or Edge.
