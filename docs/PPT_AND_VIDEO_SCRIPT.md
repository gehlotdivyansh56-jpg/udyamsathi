# Round 2 Submission Kit: PPT Deck Outline & 3–5 Min Demo Video Script

## Part A: Presentation (PPT) Slide-by-Slide Outline (8–10 Slides)

1. **Slide 1 — Title Slide**
   - **Title:** UdyamSathi: Multi-Agent, Voice-First GenAI Co-Founder for Underserved Entrepreneurs
   - **Track:** Problem Statement 1 — Founder’s Edge | GHCI 27 Hackathon
   - **Team Name & Members**

2. **Slide 2 — Problem Understanding (The 4 Unfair Advantages)**
   - First-time, women, and small-town founders lack: *Network, Mentor, Capital, Paperwork support*.
   - Why existing AI fails them: English-only, text-heavy, generic "yes-man" outputs.

3. **Slide 3 — Solution Overview: Meet UdyamSathi**
   - 60-second Hindi/English voice note → Stress-tested unit economics + Verified schemes + Live WhatsApp storefront.
   - Screenshot of the UdyamSathi UI.

4. **Slide 4 — Innovation: Why 4 Coordinated Agents > 1 Chatbot**
   - Visual of the 4-agent pipeline:
     1. *Multimodal Vernacular Agent* + **1-Tap Audio Confirmation Card**
     2. *Adversarial Reality-Check Critic* (catches hidden ₹120 → ₹165 pickle jar loss!)
     3. *Zero-Hallucination Scheme RAG* (timestamped official citations)
     4. *Generative Ops & `wa.me` Storefront*

5. **Slide 5 — Technology Stack & System Architecture**
   - Frontend: React 18, Vite, Tailwind CSS, Web Speech API (`hi-IN` / `en-IN`).
   - Backend: Python 3.11, FastAPI, Pydantic, Scikit-learn TF-IDF RAG.
   - GenAI: Google Gemini (`gemini-2.5-flash`) with structured JSON outputs + deterministic math verification.

6. **Slide 6 — Data Sources & Processing Approach**
   - Curated `schemes.json` grounded in official portals (`mudra.org.in`, `kviconline.gov.in`, `udyamregistration.gov.in`, `foscos.fssai.gov.in`, `pmvishwakarma.gov.in`).
   - TF-IDF + profile-tag retrieval + grounded synthesis.

7. **Slide 7 — Security, Privacy & Responsible AI**
   - Zero persistent PII storage.
   - Deterministic Python math (zero math hallucinations).
   - Mandatory Human-in-the-Loop Audio Confirmation Card.
   - Verified-as-of timestamps + official URLs on every scheme card.

8. **Slide 8 — Impact, Scalability & Future Roadmap**
   - Modular language/state-scheme packs (easy expansion to Kannada, Tamil, Marathi, Bengali).
   - B2B2C distribution via Women SHGs, NGOs, and CSCs across India's 63M+ MSMEs.

---

## Part B: Prototype Demo Video Script (3.5 – 4.5 Minutes, MP4 < 100 MB)

- **[0:00 – 0:40] Hook & Problem:**
  - *"Meet Asha Devi in Jaipur. She makes homemade mango pickles and sells each jar for ₹120, thinking she makes ₹35 profit. Existing AI tools give her generic English business plans—nobody warns her she's actually losing money."*
  - Show Slide 1–2 briefly, then switch to the live **UdyamSathi** app at `http://localhost:5173`.

- **[0:40 – 1:25] Step 1 & 2: Voice Input + Audio Confirmation Card (Hindi):**
  - Click the **Jaipur Home Pickle** preset (or speak into the mic in Hindi).
  - Click **"मेरा बिज़नेस समझें" (Understand My Business)**.
  - Show the **Audio Confirmation Card** reading back ₹120 price, ₹85 direct cost, 150 jars/month—explain how this solves noisy Indic ASR errors before any calculation runs.

- **[1:25 – 2:20] Step 3: Adversarial Reality-Check Critic (The "Aha!" Moment):**
  - Click **"4-एजेंट GenAI सह-संस्थापक चलाएँ"**.
  - Point out the **4-Agent Execution Trace** at the top with live timings.
  - Show the **Red Flag Verdict**: True cost is ₹139/jar (including ₹18 jar/packaging, ₹14 local delivery, ₹6 spoilage, ₹6 misc) → **₹19 loss per jar!**
  - Show the **Recommended ₹165 price** and **Act-Tomorrow Fixes**.

- **[2:20 – 3:10] Step 4: Zero-Hallucination Schemes & Compliance:**
  - Click **"सरकारी योजनाएँ व नियम" (Schemes & Compliance)** tab.
  - Show **PM MUDRA Yojana**, **PMEGP (35% women subsidy)**, **FSSAI Basic (₹100/yr)**, and **Udyam Registration (₹0)**—point out the **Verified Date & Official Portal links**.
  - Click **Copy** on the auto-drafted Hindi loan application.

- **[3:10 – 4:00] Step 5: Generative WhatsApp Storefront & Responsible AI:**
  - Click **"WhatsApp दुकान व ऑप्स"** tab → show the 3 pricing tiers, vernacular customer replies, and click **"Share on WhatsApp (`wa.me`)"**.
  - Briefly show the **Responsible AI & Trace** tab and **Print / Save PDF Plan** button.
  - Wrap up: *"UdyamSathi turns a 60-second voice note into a viable, funded, revenue-ready micro-venture—built for all of Bharat."*
