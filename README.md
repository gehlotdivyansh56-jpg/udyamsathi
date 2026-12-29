<div align="center">

# UdyamSathi (उद्यमसाथी)
### Voice-First, Bilingual Multi-Agent GenAI Co-Founder for India’s Underserved Entrepreneurs

[![Hackathon](https://img.shields.io/badge/GHCI%2027-Round%202%20Finalist-ff6b00?style=for-the-badge)](https://mycareernet.co/events/ghci-27-hackathon-problem-statements/)
[![Problem Statement](https://img.shields.io/badge/PS1-Founder's%20Edge-0f766e?style=for-the-badge)](#1-solution-overview--key-features)
[![GenAI](https://img.shields.io/badge/GenAI-Gemini%202.5%20Flash-4285F4?style=for-the-badge&logo=google&logoColor=white)](#3-genai-models--components-used)
[![Backend](https://img.shields.io/badge/FastAPI-Python%203.11-009688?style=for-the-badge&logo=fastapi&logoColor=white)](#2-technology-stack--system-architecture)
[![Frontend](https://img.shields.io/badge/React%2018-Vite%20%2B%20Tailwind-61DAFB?style=for-the-badge&logo=react&logoColor=black)](#2-technology-stack--system-architecture)
[![Security](https://img.shields.io/badge/Privacy-PII%20Shield%20%2B%20JWT-16a34a?style=for-the-badge)](#5-security-privacy--responsible-ai-considerations)

> **"Human-Centered AI: Solving for Scale, Solving for All"**  
> Turning a 60-second Hindi or English voice note into stress-tested unit economics, verified central/state government schemes, and a live WhatsApp storefront.

</div>

---

## 1. Solution Overview & Key Features

First-time, women, and small-town entrepreneurs in India rarely have the four unfair advantages of privileged founders: **a trusted mentor, the right network, access to capital, and paperwork/compliance support**. Existing AI tools output generic, English-only, jargon-heavy text that fails founders with low digital literacy.

**UdyamSathi** solves this through a **guided 3-step, voice-first bilingual (English + हिंदी) workspace** powered by **5 coordinated GenAI agents**:

| Feature | What It Does for the Founder | Why It Matters |
| :--- | :--- | :--- |
| **Voice-First Input + Audio Confirmation Card** | Speaks in Hindi, Hinglish, or English (`hi-IN` / `en-IN`); reads back extracted numbers for **1-tap explicit confirmation** before analysis. | Prevents noisy speech-recognition errors from skewing financial advice. |
| **Adversarial Reality-Check Critic** | Refuses to be a "yes-man"—calculates hidden costs (packaging, delivery, spoilage, rework), flags negative margins, and gives **act-tomorrow fixes**. | Stops founders from losing money *before* spending capital. |
| **Interactive "What-If" Profit Lab** | Live sliders for selling price, direct cost, and monthly volume with real-time profit bar comparisons and break-even units. | Replaces complex Excel spreadsheets with visual, intuitive math. |
| **Zero-Hallucination Scheme & Compliance RAG** | Matches **11 verified Central + State schemes** (PM MUDRA, PMEGP, PM Vishwakarma, UP CM-YUVA, Rajasthan IMSHP, Bihar Udyami, Udyam, FSSAI, GST) with source links & auto-drafted loan applications. | Eliminates hallucinated subsidies and unlocks real capital. |
| **Market Intelligence & 30-Day Roadmap** | Benchmarks 3 competitor tiers, highlights winning USPs, suggests zero-cost distribution channels (SHGs, kirana consignment, ONDC), and builds a Week 1–4 plan. | Supplies the missing strategic mentor & go-to-market playbook. |
| **WhatsApp Storefront & Pitch Coach** | Generates a 3-tier digital storefront card, 1-click `wa.me` catalog share, vernacular buyer replies, and an **AI Bank Manager Q&A Coach** that scores answers out of 10. | Enables immediate revenue readiness and loan interview confidence. |

> [!IMPORTANT]
> **Quick Demo Credentials:** Launch the app and click **1-Tap Demo Founder Login** (`asha` / PIN `1234`), or register a new account in seconds with a simple 4-digit PIN.

---

## 2. Technology Stack & System Architecture

```mermaid
flowchart LR
    U["Founder (Voice / Text in HI or EN)"] --> AUTH["Auth Gate: PBKDF2-SHA256 + JWT"]
    AUTH --> PII["PII Redaction & Sanitization Shield"]
    PII --> A1["Agent 1: Multimodal Vernacular Parser"]
    A1 --> HITL["1-Tap Audio Confirmation Card (Human-in-the-Loop)"]
    HITL --> A2["Agent 2: Adversarial Reality-Check Critic"]
    A2 --> A3["Agent 3: Zero-Hallucination Scheme RAG (TF-IDF + State Boost)"]
    A2 --> A4["Agent 4: Generative Ops & wa.me Storefront"]
    A2 --> A5["Agent 5: Local Market & 30-Day Roadmap"]
    A3 --> DASH["Guided 7-Tab Action Plan + What-If Lab + Pitch Coach"]
    A4 --> DASH
    A5 --> DASH
    DASH --> VAULT["Encrypted SQLite Venture Vault (1-Click Erasure)"]
```

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, Tailwind CSS v4, Lucide Icons, Browser Web Speech API (`SpeechRecognition` & `speechSynthesis`) |
| **Backend** | Python 3.11, FastAPI, Pydantic v2, Uvicorn |
| **GenAI & Retrieval** | Google Gemini API (`google-genai`, `gemini-2.5-flash`), Scikit-learn `TfidfVectorizer` + Cosine Similarity |
| **Security & Storage** | SQLite (`udyamsathi.db`), Salted PBKDF2-SHA256 (200k iterations), HMAC-SHA256 JWT, Regex PII Redaction Shield |

---

## 3. GenAI Models & Components Used

- **Model:** `gemini-2.5-flash` via the official `google-genai` SDK with strict JSON schema prompting (`response_mime_type="application/json"`).
- **Multi-Agent Orchestration:**
  1. **Multimodal Vernacular Agent (`backend/agents/vernacular_agent.py`):** Extracts structured business parameters (`selling_price_inr`, `direct_cost_inr`, `monthly_units`, `sector`, `location`) from colloquial Hindi, Hinglish, and English transcripts.
  2. **Adversarial Reality-Check Agent (`backend/agents/critic_agent.py`):** Combines **deterministic Python unit-economics arithmetic** with Gemini reasoning to expose hidden costs and synthesize non-generic, tomorrow-ready actions.
  3. **Zero-Hallucination Scheme RAG Agent (`backend/agents/scheme_rag_agent.py`):** Performs TF-IDF + location/sector-tag retrieval over verified scheme records before calling Gemini to explain eligibility and draft localized loan applications.
  4. **Generative Ops & Storefront Agent (`backend/agents/ops_agent.py`):** Generates localized storefront taglines, 3-tier pricing bundles, `wa.me` catalog messages, and customer FAQ replies.
  5. **Local Market & Competitor Agent (`backend/agents/market_agent.py`) + Pitch Coach (`backend/agents/coach_agent.py`):** Benchmarks local competitors, builds a 30-day roadmap, and evaluates spoken/typed loan pitch answers (`score_out_of_10`).
- **Hybrid Reliability Fallback:** If `GEMINI_API_KEY` is omitted, the backend transparently runs a deterministic local hybrid engine so every workflow remains testable offline.

---

## 4. Data Sources & Processing Approach

All scheme recommendations are grounded in a curated, timestamped repository ([`backend/data/schemes.json`](backend/data/schemes.json), `verified_as_of: 2026-12-01`) covering **11 official Central & State programs**:

- **Central Credit & Subsidies:** PM MUDRA Yojana (`mudra.org.in`), PMEGP (`kviconline.gov.in`), Stand-Up India (`standupmitra.in`), PM Vishwakarma (`pmvishwakarma.gov.in`), Mahila Samriddhi Yojana (`myscheme.gov.in`)
- **State-Specific Programs:** UP Mukhyamantri Yuva Udyami Vikas Abhiyan (`diupmsme.upsdc.gov.in`), Rajasthan Indira Mahila Shakti Udyam Protsahan Yojana (`wcd.rajasthan.gov.in`), Bihar Mukhyamantri Udyami Yojana (`udyami.bihar.gov.in`)
- **Compliance & Formalization:** Udyam Registration (`udyamregistration.gov.in`), FSSAI Basic Registration (`foscos.fssai.gov.in`), GST Exemption & Composition (`gst.gov.in`)

---

## 5. Security, Privacy & Responsible AI Considerations

> [!TIP]
> You can inspect every guardrail live inside the **Privacy & Trace** tab of the application.

- **Real-Time PII Redaction Shield (`backend/security.py`):** Automatically detects and masks **12-digit Aadhaar numbers, PAN IDs, 10-digit mobile numbers, and emails** *before* any text is sent to external LLM APIs, and surfaces an audit badge in the UI.
- **Salted Password/PIN Hashing & JWT Isolation (`backend/auth.py`):** Uses PBKDF2-HMAC-SHA256 (200,000 iterations) with per-user salts and HMAC-SHA256 signed JWT tokens to isolate each founder’s Venture Vault.
- **User Data Sovereignty:** Founders can toggle **Zero-Retention Ephemeral Mode** or click **Delete All My Vault Data** (`DELETE /api/vault`) for immediate Right-to-Erasure.
- **Anti-Hallucination Math & Citations:** All rupee calculations are computed deterministically in Python, and all scheme limits/links come strictly from verified RAG records.

---

## 6. Scalability & Real-World Application

- **Modular Language & State Packs:** Adding a new Indian language (`kn`, `ta`, `mr`, `bn`) or state scheme requires only adding entries to `schemes.json` and language dictionaries—zero core pipeline rewrites.
- **B2B2C Ground Distribution:** Designed for entry-level smartphones and low bandwidth, scaling via **Women Self-Help Groups (SHGs)**, NGOs, and **Common Service Centres (CSCs)** across India’s **63M+ MSMEs**.

---

## Local Setup & Running the App

### Prerequisites
- Python **3.11+**
- Node.js **18+** (`npm.cmd` on Windows PowerShell if script execution is restricted)

### 1. Backend Setup (Terminal 1)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
copy .env.example .env
# Optional: Add your GEMINI_API_KEY in backend\.env for live Gemini 2.5 Flash inference
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

### 2. Frontend Setup (Terminal 2)
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open **http://localhost:5173** in Chrome or Edge.

### 3. Run Automated Integration Tests
```powershell
cd backend
.\.venv\Scripts\python.exe test_api.py
```

---

## Project Structure

```text
GHCI_hackathon/
├── backend/
│   ├── agents/
│   │   ├── vernacular_agent.py   # Agent 1: Multilingual speech/text -> profile
│   │   ├── critic_agent.py       # Agent 2: Deterministic math + adversarial critique
│   │   ├── scheme_rag_agent.py   # Agent 3: TF-IDF RAG over central & state schemes
│   │   ├── ops_agent.py          # Agent 4: WhatsApp catalog & vernacular replies
│   │   ├── market_agent.py       # Agent 5: Competitor benchmarks & 30-day roadmap
│   │   └── coach_agent.py        # Interactive Bank Manager Q&A evaluator
│   ├── data/schemes.json         # 11 verified Central & State schemes
│   ├── auth.py                   # PBKDF2-SHA256 + HMAC-SHA256 JWT auth
│   ├── database.py               # SQLite Venture Vault + Right to Erasure
│   ├── security.py               # PII Redaction & prompt-injection sanitizer
│   ├── llm_client.py             # Gemini 2.5 Flash client + fallback
│   ├── main.py                   # FastAPI application & API routes
│   └── test_api.py               # End-to-end integration test suite
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── LandingAuth.jsx   # Bilingual Login / Register portal
│       │   ├── WhatIfSimulator.jsx # Live sliders & profit comparison chart
│       │   └── PitchCoach.jsx    # Interactive Bank Manager Q&A coach
│       └── App.jsx               # 3-Step Guided Wizard + 7-Tab Action Plan
└── docs/
    └── PPT_AND_VIDEO_SCRIPT.md   # Round 2 PPT outline & demo script
```
