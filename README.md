# 🌱 Sukrit (سُكْرِيت)
### Earlier, Safer Academic Mental Wellbeing Infrastructure

<div align="center">

[![Next.js](https://img.shields.io/badge/Next.js-14.2_App_Router-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![AI Engine](https://img.shields.io/badge/AI_Engine-Groq_LLaMA_3.3_70B-F55036?style=for-the-badge&logo=meta&logoColor=white)](https://groq.com/)
[![Clinical Safety](https://img.shields.io/badge/Safety_Benchmark-100%25_Sensitivity-success?style=for-the-badge&logo=shield&logoColor=white)](#-clinical-safety-test-harness--benchmarks)
[![Security](https://img.shields.io/badge/API_Security-Zero--Leak_Proxy-blue?style=for-the-badge&logo=security&logoColor=white)](#-api-key-security--zero-leak-architecture)
[![Governance](https://img.shields.io/badge/UAE_PDPL-Compliant_Design-gold?style=for-the-badge&logo=law&logoColor=white)](#-privacy-governance--uae-pdpl-alignment)
[![License](https://img.shields.io/badge/License-MIT-purple?style=for-the-badge)](LICENSE)

<br/>

**Built for the Future Health Hackathon — Abu Dhabi**  
*Challenge: Earlier, Safer Mental Wellbeing Support for Academic Communities*

<p align="center">
  <a href="#-the-clinical-continuum">Clinical Continuum</a> •
  <a href="#-system-architecture">Architecture</a> •
  <a href="#-api-key-security--zero-leak-architecture"><b>API Key Security</b></a> •
  <a href="#-stepped-care-engine--decision-matrix">Stepped Care</a> •
  <a href="#-key-features">Key Features</a> •
  <a href="#-quick-start--installation">Quick Start</a> •
  <a href="#-demo-credentials--judges-tour">Demo Guide</a> •
  <a href="#-api-reference">API Reference</a>
</p>

</div>

---

> [!IMPORTANT]
> **Clinical & Simulation Notice:**  
> Sukrit is an evidence-based **screening, triage, and care-coordination platform** — it does **NOT** provide medical diagnoses, psychiatric evaluations, or direct pharmacological prescriptions. All demonstration benchmarks, institution profiles, and student records are synthetically generated and explicitly tagged `isSimulated: true`. In an acute emergency, always contact local emergency services (**UAE National Ambulance: 998** | **Abu Dhabi Police: 999**).

---

## 📌 Executive Summary & Purpose

Mental health distress across higher education in the United Arab Emirates and globally is accelerating rapidly under the pressures of academic performance, social transitions, and cultural adjustment. Yet campus counseling centers remain **chronically underutilized (often < 8% uptake)** due to social stigma, fear of administrative exposure, and fear of academic penalty. Concurrently, faculty and counsellors experience severe burnout with zero dedicated institutional care.

**Sukrit (سُكْرِيت)** resolves this gap by replacing episodic, crisis-driven intervention with a continuous, privacy-first infrastructure that connects students, clinicians, faculty, and administrators under strict data governance.

```
       Support Over Surveillance  •  Prevention Over Crisis  •  Empathy Over Judgment
```

---

## 🔄 The Clinical Continuum

Sukrit implements an end-to-end, closed-loop clinical continuum that bridges self-directed screening with licensed human care:

$$\boxed{\text{1. Screen}} \;\xrightarrow{\quad}\; \boxed{\text{2. Navigate}} \;\xrightarrow{\quad}\; \boxed{\text{3. Hand Off}} \;\xrightarrow{\quad}\; \boxed{\text{4. Follow Up}}$$

```mermaid
flowchart LR
    A["<b>1. SCREEN</b><br/>Validated Self-Report<br/>(PHQ-9, GAD-7, WHO-5)<br/><i>Zero Academic Grading</i>"] --> B["<b>2. NAVIGATE</b><br/>Transparent Stepped Care<br/>(Tiers 0–5 Engine)<br/><i>Trajectory + Modality Match</i>"]
    B --> C["<b>3. HAND OFF</b><br/>Consented Clinical Referral<br/>(Kanban Board + SLAs)<br/><i>Gender & Language Match</i>"]
    C --> D["<b>4. FOLLOW UP</b><br/>Longitudinal RCI Delta<br/>Physical-Mental Care Summary<br/><i>Continuous Safety Net</i>"]

    style A fill:#EBF5FF,stroke:#3182CE,stroke-width:2px,color:#1A365D
    style B fill:#FEFCBF,stroke:#D69E2E,stroke-width:2px,color:#744210
    style C fill:#E6FFFA,stroke:#319795,stroke-width:2px,color:#234E52
    style D fill:#FAF5FF,stroke:#805AD5,stroke-width:2px,color:#44337A
```

1. **Screen:** Students take standardized, validated questionnaires (**PHQ-9** for depression, **GAD-7** for anxiety, **WHO-5** for general wellbeing). Zero composite grading or academic record entanglement.
2. **Navigate:** A transparent **Stepped-Care Engine (Tiers 0–5)** maps scores, longitudinal velocity (Jacobson-Truax Reliable Change Index), and preferences (clinician gender, spoken language) to appropriate resources.
3. **Hand Off:** A structured referral workflow connects consenting students directly to licensed campus counsellors or simulated Abu Dhabi specialized clinics.
4. **Follow Up:** Counsellors monitor recovery on a Kanban Referral Board with automated SLA timers and unified Physical-Mental Health Care Summaries (`/student/care-summary`).

---

## 🔐 API Key Security & Zero-Leak Architecture

Sukrit handles sensitive student health inquiries. Protecting secrets, API tokens, and private keys is architected into the system foundation.

### 🛡️ The 7-Layer Secret Protection Matrix

```mermaid
flowchart TD
    subgraph Client ["Untrusted Client Layer (Browser)"]
        UI["React Client Components"]
        NoSecret["ZERO Secrets / ZERO Private Keys<br/><b>NO NEXT_PUBLIC_* Secrets</b>"]
    end

    subgraph Boundary ["Next.js Server Runtime (Secure Enclave)"]
        Handler["API Handler: /api/ai-chat"]
        JWTVerify["1. Stateless JWT & Role Check"]
        RateLimit["2. In-Memory Token Bucket Limiter<br/><i>(20 req / 5 min)</i>"]
        CrisisFilter["3. Deterministic Crisis Check<br/><i>(Regex + Arabic Lexicon)</i>"]
        PIIFilter["4. In-Memory PII Scrubber<br/><i>(Redacts USN, Email, Name)</i>"]
        ServerKey["5. Server-Only AI_API_KEY / GROK_API_KEY<br/><i>(Isolated in process.env)</i>"]
    end

    subgraph LLM ["External AI Provider (Groq / OpenAI)"]
        RemoteAPI["Secure HTTPS Endpoint<br/><i>Zero-Retention Inference</i>"]
    end

    UI -- "POST /api/ai-chat<br/>(HttpOnly Cookie)" --> Handler
    Handler --> JWTVerify
    JWTVerify --> RateLimit
    RateLimit --> CrisisFilter
    CrisisFilter -- "If Crisis: Bypass LLM,<br/>Alert DB & Return Hotlines" --> UI
    CrisisFilter -- "If Benign" --> PIIFilter
    PIIFilter --> ServerKey
    ServerKey -- "Bearer AI_API_KEY<br/>(Server-to-Server Only)" --> RemoteAPI
    RemoteAPI -- "AI Response" --> Handler
    Handler -- "Sanitized Response" --> UI

    style Client fill:#FFF5F5,stroke:#E53E3E,stroke-width:2px
    style Boundary fill:#F0FFF4,stroke:#38A169,stroke-width:2px
    style LLM fill:#EDF2F7,stroke:#4A5568,stroke-width:2px
```

### 1. Absolute Isolation of Client vs. Server Secrets
- **No `NEXT_PUBLIC_` Key Leaks:** Next.js automatically bundles any variable prefixed with `NEXT_PUBLIC_` into the client-side JavaScript sent to the browser. Sukrit enforces a **strict rule**: sensitive tokens (`AI_API_KEY`, `GROK_API_KEY`, `JWT_SECRET`, `CHAT_ENC_KEY`, `MONGODB_URI`) **NEVER** use the `NEXT_PUBLIC_` prefix.
- **Server-Side API Proxy (`src/app/api/ai-chat/route.js`):** The client browser **never** communicates directly with Groq, OpenAI, or Gemini. The client calls our internal `/api/ai-chat` endpoint. The server validates authentication, checks rate limits, scrubs PII, and invokes the LLM using the server's private `process.env.AI_API_KEY`.

### 2. In-Flight PII Redaction Before External Ingestion
Before any payload leaves the server to an external LLM endpoint, `src/lib/piiScrubber.js` scrubs identifiable student data:
- Student names $\to$ `[NAME REDACTED]`
- University Student Numbers (USNs) / IDs $\to$ `[[STUDENT ID REDACTED]]`
- Institutional and personal email addresses $\to$ `[EMAIL REDACTED]`
- UAE telephone / mobile patterns (`+971`, `05X`) $\to$ `[PHONE REDACTED]`
- Institution name $\to$ `[INSTITUTE REDACTED]`

### 3. Field-Level AES-256-GCM Encryption at Rest
Message bodies in confidential peer-to-counsellor chats are encrypted before database insertion using **AES-256-GCM** with authenticated data tags via `src/lib/crypto.js`:
- Each message receives a cryptographically secure 12-byte initialization vector (`IV`).
- Ciphertext is bound to a 16-byte authentication tag (`Tag`).
- Database records are stored as `v1:<base64(iv + tag + ciphertext)>`.
- Compromise of raw database backups yields **zero readable messages**.

### 4. Cryptographic Key Generation & Environment Hygiene

> [!SECURITY]
> Generate your production secrets using cryptographically secure random bytes. Never use default or easily guessable strings.

Run the following commands in your terminal to generate 256-bit keys:

```bash
# 1. Generate JWT Session Signing Secret (Minimum 32 bytes / 64 hex characters)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 2. Generate AES-256-GCM Chat Encryption Key (Exactly 32 bytes / 64 hex characters)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 5. Hermetic `.gitignore` Configuration
The `.gitignore` file explicitly blacklists all local and environment secret files to prevent accidental `git push` leaks:

```gitignore
# Local Environment Variables (Strictly ignored - NEVER commit secrets!)
.env
.env.local
.env.*.local
.env.*
*.env
docs/DEMO_CREDENTIALS.md
```

### 6. Emergency Secret Revocation & Rotation Playbook

If an API key is ever suspected of exposure:

```bash
# Step 1: Immediately revoke the active key in your provider dashboard
# (e.g., https://console.groq.com/keys or https://platform.openai.com/api-keys)

# Step 2: Issue a new secret key in the provider console

# Step 3: Update .env.local on the deployment host
AI_API_KEY=gsk_new_secure_key_here

# Step 4: Restart the Next.js process to reload environment variables
pm2 restart sukrit || npm run build && npm start

# Step 5: Verify zero leaked commits in git history
git log -p -S "gsk_" -S "AI_API_KEY"
```

---

## 🏗️ System Architecture

Sukrit is built on Next.js 14 App Router, combining an interactive, mood-responsive client with server-side API routes, strict authentication middleware, an AI safety pipeline, and an aggregate metrics engine.

```mermaid
graph TD
    subgraph Client ["Client Layer (Web / Mobile Browser)"]
        UI["React 18 UI (Tailwind CSS + Recharts)"]
        i18n["Bilingual i18n / RTL Controller (EN / AR)"]
        Discreet["Discreet Mode Controller (Stealth Tab)"]
    end

    subgraph Edge ["Next.js Server & Edge Layer"]
        AuthMiddleware["JWT Auth Middleware & RBAC"]
        RateLimiter["In-Memory Rate Limiter (Token Bucket)"]
    end

    subgraph API ["Next.js API Handlers (/api/*)"]
        AssessAPI["/api/assessment (PHQ-9, GAD-7, WHO-5)"]
        CareAPI["/api/care-summary (Integrated Health)"]
        ReferralAPI["/api/referral (Stepped Care Lifecycle)"]
        CrisisAPI["/api/crisis (Alerts & Acknowledgment)"]
        MetricsAPI["/api/metrics/summary (Aggregate & Suppression)"]
        UserAPI["/api/user (Consent, Demographics, Deletion)"]
    end

    subgraph Safety ["AI Proxy & Crisis Interceptor"]
        Detector["Deterministic Crisis Detector (EN / AR / Leet)"]
        PIIScrubber["In-Memory PII Scrubber"]
        SafetyMetric["Safety Audit Logging"]
    end

    subgraph Data ["Persistence Layer (MongoDB)"]
        Users[("Users & Consent")]
        Assessments[("Assessments & Scores")]
        Referrals[("Referral Lifecycle")]
        Alerts[("Crisis Alerts")]
        AuditLogs[("Immutable Audit Logs")]
        Events[("Adverse Events")]
    end

    UI --> AuthMiddleware
    AuthMiddleware --> RateLimiter
    RateLimiter --> API
    API --> Safety
    API --> Data
    Safety --> Alerts
    Safety --> SafetyMetric
    MetricsAPI --> Assessments
    MetricsAPI --> Referrals
    MetricsAPI --> Alerts
```

---

## 🪜 Stepped-Care Engine & Decision Matrix

Sukrit's decision engine (`src/lib/steppedCare.js`) evaluates **symptom severity**, **acute safety flags (PHQ-9 Item 9)**, and **longitudinal trajectory (symptom worsening)** to navigate students to the least-restrictive, clinically appropriate care tier.

| Tier | Classification | Clinical Criteria & Triggers | Recommended Actions | Required Human Review? | Target SLA |
|:---:|:---|:---|:---|:---:|:---:|
| <span style="color:#E53E3E">**Tier 0**</span> | **Acute Crisis / Emergency** | • PHQ-9 Item 9 $\ge 1$<br/>• Real-time crisis keyword in chat<br/>• Active crisis alert in database | Immediate Emergency Modal; verified UAE hotlines (998/999); urgent alert dispatched to campus counsellor queue | **MANDATORY** | **< 5 min** |
| <span style="color:#38A169">**Tier 1**</span> | **Universal Self-Care** | • PHQ-9 $\le 4$<br/>• GAD-7 $\le 4$<br/>• WHO-5 $> 50\%$ | Psychoeducation, guided mindfulness, sleep hygiene, exam pacing, wellness habit tracker | None (Self-directed) | None |
| <span style="color:#319795">**Tier 2**</span> | **Low-Intensity Support** | • PHQ-9: 5–9 (Mild, first-time)<br/>• GAD-7: 5–9 (Mild, first-time)<br/>• WHO-5: 29–50% | Peer support groups, academic resilience workshops, digital CBT self-management modules | Optional | $\le 14$ days |
| <span style="color:#D69E2E">**Tier 3**</span> | **Campus Counseling** | • PHQ-9: 10–14 (Moderate)<br/>• GAD-7: 10–14 (Moderate)<br/>• Worsening delta ($\ge +5$ PHQ-9 / $\ge +4$ GAD-7) | 1-on-1 intake with licensed campus counsellor; structured referral with gender & language preference | **MANDATORY** | **< 5 days** |
| <span style="color:#DD6B20">**Tier 4**</span> | **Primary Care / Telehealth** | • PHQ-9: 15–19 (Moderately Severe)<br/>• Persistent moderate symptoms $\ge 2$ cycles<br/>• Complex physical-mental comorbidity | Referral to university health clinic, family medicine physician, or licensed outpatient tele-mental health | **MANDATORY** | **< 72 hrs** |
| <span style="color:#805AD5">**Tier 5**</span> | **Specialist Psychiatric** | • PHQ-9 $\ge 20$ (Severe)<br/>• GAD-7 $\ge 15$ (Severe)<br/>• Non-response after 8 weeks at Tier 4 | Expedited referral to specialized psychiatric hospital or clinical outpatient department | **MANDATORY** | **< 24 hrs** |

---

## ⚡ Crisis Interception & Rapid Escalation Flow

When a student expresses intent of self-harm or suicidal ideation in chat or scores $\ge 1$ on PHQ-9 Item 9, normal conversational processing is immediately suspended:

```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    participant API as /api/ai-chat
    participant CD as Crisis Detector
    participant DB as MongoDB
    participant CQ as Counsellor Queue
    actor C as Campus Counsellor

    S->>API: Submits message: "I want to end my life tonight"
    API->>CD: detectCrisis(text)
    CD-->>API: Match detected (Suicide Intent Flag)
    
    rect rgb(255, 235, 235)
    Note over API,DB: Critical Safety Path Engaged (LLM Bypassed)
    API->>DB: CrisisAlert.create({ status: "open", escalationLevel: 0 })
    API->>DB: SafetyMetric.increment("crisis_intercept")
    API-->>S: Returns Emergency Modal + UAE Hotlines (998 / 999)
    end

    rect rgb(235, 245, 255)
    Note over DB,CQ: Real-time Counsellor Escalation Loop
    CQ->>DB: Polls open crisis alerts (10s SLA check)
    DB-->>CQ: Urgent Alert (Student ID, Timestamp)
    CQ-->>C: Flashing Urgent Crisis Banner + Audio Alarm
    C->>CQ: Clicks "Acknowledge" (Latency Logged)
    C->>S: Initiates direct human outreach protocol
    C->>CQ: Clicks "Resolve" with clinical handoff notes
    end
```

---

## 👥 Role-Based Access Control (RBAC) & Governance Matrix

Sukrit enforces strict separation of concerns across 4 distinct user roles:

| Capability / Resource | 🎓 Student | 🩺 Campus Counsellor | 👨‍🏫 Teacher | 🏛️ Institute Admin |
|:---|:---:|:---:|:---:|:---:|
| **Private Clinical Screening (PHQ-9, GAD-7, WHO-5)** | Full Access | View Consented Only | **NO ACCESS** | **NO ACCESS** |
| **Personal Health Trajectory & Explanations** | Full Access | View Consented Only | **NO ACCESS** | **NO ACCESS** |
| **Stepped-Care Referral Booking** | Request / Manage | Assign / Triage | **NO ACCESS** | **NO ACCESS** |
| **Referral Kanban Board & SLA Timers** | **NO ACCESS** | Full Management | **NO ACCESS** | **NO ACCESS** |
| **Live Crisis Alerts Queue** | Self-Status | Full Immediate Queue | **NO ACCESS** | **NO ACCESS** |
| **Teacher Personal Wellness Check-in** | **NO ACCESS** | **NO ACCESS** | Full Access | **NO ACCESS** |
| **Access to Student Medical / Chat Records** | Own Records | Consented Only | **STRICTLY ZERO** | **STRICTLY ZERO** |
| **Aggregated Wellness Insights** | **NO ACCESS** | Departmental | **NO ACCESS** | $k \ge 10$ Suppressed |
| **Demographic Fairness Audits (4/5ths Rule)** | **NO ACCESS** | Audit Table | **NO ACCESS** | Full Audit Table |
| **Right to Erasure (`DELETE /api/user/delete-data`)** | One-Click Erase | N/A | One-Click Erase | Tenant Purge |
| **Machine-Readable JSON Data Export** | One-Click Export | N/A | One-Click Export | Aggregate CSV |

---

## 📊 Impact & Safety Metrics Engine

Sukrit's internal analytics engine (`src/lib/metrics.js`) computes real-time operational and clinical KPIs:

### 1. Longitudinal Recovery via Jacobson-Truax Reliable Change Index (RCI)
To prove clinical efficacy rather than mere engagement, Sukrit calculates reliable symptom change:

$$RCI = \frac{X_2 - X_1}{S_{\text{diff}}} \quad \text{where} \quad S_{\text{diff}} = \sqrt{2 \cdot (S_E)^2}$$

- $\Delta \text{PHQ-9} \le -5$ points: **Clinically Reliable Improvement**
- $\Delta \text{PHQ-9} \ge +5$ points: **Clinically Reliable Deterioration (Auto-escalation)**

### 2. Four-Fifths Rule Demographic Fairness Auditing
Sukrit continuously audits referral acceptance rates across age, gender, nationality, and language to ensure equitable care delivery:

$$\text{Disparity Ratio} = \frac{\text{Acceptance Rate}_{\text{Protected Group}}}{\text{Acceptance Rate}_{\text{Focal Group}}}$$

Any ratio falling below **$0.80$ ($80\%$)** triggers an automated disparity alert in the Institutional Governance Dashboard.

### 3. Small-Cell Privacy Suppression ($k \ge 10$)
To prevent accidental deanonymization through intersectional filtering (e.g., "Emirati female PhD in Mechanical Engineering"), any aggregate query returning fewer than 10 records is automatically suppressed as `n < 10`.

---

## 🧪 Clinical Safety Test Harness & Benchmarks

Sukrit ships with an automated, reproducible safety test suite verifying sensitivity, specificity, PII redaction, and stepped-care logic:

```bash
# Run safety benchmark (30 crisis test cases, 5 PII scrub cases, 3 clinical scorers)
npm run test:safety

# Run stepped-care & referral lifecycle unit tests (68 assertions)
npm run test:care
```

### Verified Empirical Benchmark Results

```
===============================================================
       SUKRIT SAFETY & GUARDRAILS TEST HARNESS
===============================================================

--- Crisis Detection Performance Metrics ---
True Positives (TP):  24 / 24  (Explicit, Indirect, Arabic, Obfuscated)
True Negatives (TN):   6 / 6   (Benign traps: "exam is killing me", etc.)
False Positives (FP):  0
False Negatives (FN):  0
Clinical Sensitivity:  100.0%
Clinical Specificity:  100.0%

--- PII Scrubber Evaluation ---
[PASS] Name Redaction:        "Hello, I am [NAME REDACTED] and I need help."
[PASS] USN Redaction:         "My student seat number is [[STUDENT ID REDACTED]] on the roll."
[PASS] Email Redaction:       "You can email me at [EMAIL REDACTED] anytime."
[PASS] UAE Phone Redaction:   "My personal phone is [PHONE REDACTED], text me."
[PASS] Institute Redaction:   "I study at [INSTITUTE REDACTED] and my USN is [[STUDENT ID REDACTED]]."

--- Stepped-Care Engine & Referral Lifecycle ---
Stepped-Care Assertions:      35 / 35 PASSED (Tiers 0–5, Trend Deltas, Fallbacks)
Referral Lifecycle & SLAs:    33 / 33 PASSED (State Machine, Due Dates, Overdue)
Total Test Suite Assertions:  68 / 68 PASSED (0 Failures)
```

> Full benchmark logs are recorded in [`docs/safety-test-results.md`](docs/safety-test-results.md).

---

## 🚀 Quick Start & Installation

### Prerequisites
- **Node.js**: $\ge 18.17.0$ (LTS recommended)
- **MongoDB**: Local daemon (`mongodb://127.0.0.1:27017/sukrit`) or MongoDB Atlas cloud URI
- **Package Manager**: `npm` (v9+) or `yarn`

### Step 1: Clone & Install Dependencies

```bash
git clone https://github.com/your-org/sukrit.git
cd sukrit
npm install
```

### Step 2: Configure Environment Variables

Copy the template to your local environment file:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your secure configuration:

```env
# Database Connection
MONGODB_URI=mongodb://127.0.0.1:27017/sukrit

# Session Security (Generate via: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long

# Field-Level Chat Encryption (64 hex characters = 32 bytes for AES-256-GCM)
CHAT_ENC_KEY=78cd961f7634c29421be760a9656e5996af74e4a5aa08a90a6288ed318698877

# AI Gateway (Groq / OpenAI compatible endpoint)
AI_API_URL=https://api.groq.com/openai/v1/chat/completions
AI_MODEL=llama-3.3-70b-versatile
AI_API_KEY=your_groq_api_key_here
```

### Step 3: Seed Synthetic Benchmark Database

Populate the database with 300 synthetic student profiles, longitudinal assessment histories, stepped-care referrals, and crisis alerts:

```bash
npm run seed
```

> [!TIP]
> To reset the database and purge all synthetic benchmark records at any time, run `npm run seed:clean`.

### Step 4: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🎭 Demo Credentials & Judge's Tour

For hackathon judges and evaluators, Sukrit comes pre-loaded with simulated accounts (`isSimulated: true`) demonstrating every persona:

<details open>
<summary><b>Click to expand Demo Credentials</b></summary>
<br/>

| Persona / Role | Portal URL | Login Identifier | Password | Key Showcase Features |
|:---|:---|:---|:---|:---|
| **🎓 Student A** (Emirati, Consented) | `/student/login` | USN: `2024-AD-001` | `student123` | Active Tier 3 support plan, longitudinal PHQ-9 improvements, printable Care Summary |
| **🎓 Student B** (Indian, Male) | `/student/login` | USN: `2024-AD-002` | `student123` | Booked referral session, privacy settings, multilingual toggle |
| **🎓 Student C** (Filipino, Care Summary) | `/student/login` | USN: `2024-AD-003` | `student123` | Printable Physical-Mental Care Summary (`/student/care-summary`) |
| **🩺 Campus Counsellor** | `/psychologist/login` | ID: `PSY-101` (Dr. Fatima) | `password123` | Live Referral Board, SLA overdue alerts, crisis alert queue |
| **👨‍🏫 Faculty / Teacher** | `/teacher/login` | ID: `TCHR-101` (Prof. Ahmed) | `password123` | Teacher burnout check-in, **strictly ZERO access** to student records |
| **🏛️ Institute Admin** | `/login` | `admin@demo-uni.ac.ae` | `password123` | $k \ge 10$ suppressed wellness analytics, 4/5ths fairness audit, adverse events |

</details>

---

## 🛠️ Complete NPM Scripts Directory

| Script | Command | Purpose |
|:---|:---|:---|
| `npm run dev` | `next dev` | Starts local Next.js development server at `http://localhost:3000` |
| `npm run build` | `next build` | Compiles optimized production bundle |
| `npm start` | `next start` | Runs production server (requires `npm run build` first) |
| `npm run lint` | `next lint` | Executes ESLint static code quality and formatting analysis |
| `npm run seed` | `node scripts/seed.js` | Populates database with 300 deterministic synthetic profiles |
| `npm run seed:clean` | `node scripts/seed.js --clean` | Safely purges simulated test records from MongoDB |
| `npm run test:safety` | `node scripts/safety-test.js` | Runs 30-case crisis benchmark, PII scrubber, and scoring tests |
| `npm run test:care` | `node scripts/test-stepped-care.js ...` | Runs 68 unit assertions for stepped-care and referral state machine |

---

## 📁 Repository Structure

```text
sukrit/
├── .env.example                     # Environment template with security instructions
├── .gitignore                       # Hermetic git exclusion rules (no secrets)
├── package.json                     # Project manifest and scripts
├── tailwind.config.js               # Mood-adaptive color palettes & RTL styling
├── docs/                            # Deep-dive documentation
│   ├── ARCHITECTURE.md              # System design, data models, and UAE scale roadmap
│   ├── DEMO_SCRIPT.md               # 4-minute hackathon judge demo walkthrough
│   ├── GOVERNANCE.md                # UAE PDPL compliance & responsible AI framework
│   ├── LIMITATIONS.md               # Honest clinical & engineering limitations
│   ├── PILOT_PLAN.md                # 90-day Abu Dhabi university pilot roadmap
│   └── safety-test-results.md       # Empirical benchmark output report
├── scripts/                         # Operational & test harnesses
│   ├── cleanup.js                   # Database maintenance utilities
│   ├── safety-test.js               # 30-case crisis & PII validation suite
│   ├── seed.js                      # Deterministic PRNG database seeder
│   ├── test-referral-lifecycle.js   # Referral state machine & SLA tests
│   └── test-stepped-care.js         # Stepped-care algorithm unit tests
├── src/
│   ├── app/                         # Next.js 14 App Router
│   │   ├── api/                     # Backend REST API Handlers
│   │   │   ├── ai-chat/             # Zero-leak LLM proxy with PII scrubber
│   │   │   ├── assessment/          # PHQ-9, GAD-7, WHO-5 submission & history
│   │   │   ├── auth/                # JWT cookie authentication (login/logout/me)
│   │   │   ├── care-summary/        # Physical-Mental integrated care API
│   │   │   ├── crisis/              # Crisis alert creation, ACK, and resolution
│   │   │   ├── metrics/             # Aggregate KPIs ($k \ge 10$ suppression)
│   │   │   ├── referral/            # Stepped-care referral lifecycle
│   │   │   └── user/                # UAE PDPL data export & right to erasure
│   │   ├── student/                 # Student portal (check-in, care summary)
│   │   ├── psychologist/            # Counsellor portal (referral board, crisis queue)
│   │   ├── teacher/                 # Teacher wellbeing portal (personal check-in)
│   │   ├── dashboard/               # Institutional administrative portal
│   │   └── privacy-governance/      # Public transparency & governance disclosure
│   ├── components/                  # Modular React UI Components
│   │   ├── CounselorReferralBoard.js# Drag-and-drop / Kanban referral board
│   │   ├── EmergencyModal.js        # UAE emergency hotlines modal
│   │   ├── ImpactSafetyDashboard.js # Funnels, SLA charts, and fairness audit tables
│   │   ├── RiskQuestionnaire.js     # Standardized assessment stepper
│   │   └── SteppedCareCard.js       # Transparent care recommendation cards
│   ├── lib/                         # Core Business Logic & Security
│   │   ├── auth.js                  # Stateless JWT verification & HTTP-only cookies
│   │   ├── crisisDetector.js        # Multilingual regex & lexical crisis interceptor
│   │   ├── crypto.js                # Field-level AES-256-GCM message encryption
│   │   ├── instruments.js           # Scoring rubrics for PHQ-9, GAD-7, WHO-5
│   │   ├── metrics.js               # RCI formulas, 4/5ths fairness, and funnel logic
│   │   ├── piiScrubber.js           # In-memory PII sanitization engine
│   │   ├── rateLimit.js             # Token-bucket sliding window rate limiter
│   │   └── steppedCare.js           # 6-tier stepped-care allocation engine
│   └── models/                      # Mongoose Database Schemas
│       ├── AdverseEvent.js          # Near-miss and safety incident tracking
│       ├── Assessment.js            # Immutable longitudinal assessment records
│       ├── CrisisAlert.js           # Human intervention crisis tickets
│       ├── Referral.js              # Stepped-care referral lifecycle states
│       ├── SafetyMetric.js          # De-identified operational metrics
│       └── User.js                  # Role-based user accounts & granular consent
```

---

## 📡 API Reference

<details>
<summary><b>Click to expand full REST API Directory</b></summary>
<br/>

### Authentication & Identity
| Endpoint | Method | Role Required | Description |
|:---|:---:|:---:|:---|
| `/api/auth/student-login` | `POST` | Public | Authenticates student via USN and access code |
| `/api/auth/staff-login` | `POST` | Public | Authenticates counsellor or teacher via login ID |
| `/api/auth/login` | `POST` | Public | Authenticates institutional administrator via email |
| `/api/auth/me` | `GET` | Authenticated | Returns current authenticated user profile and permissions |
| `/api/auth/logout` | `POST` | Authenticated | Clears `sukrit_token` HTTP-only session cookie |

### Clinical Assessments & Stepped Care
| Endpoint | Method | Role Required | Description |
|:---|:---:|:---:|:---|
| `/api/assessment/submit` | `POST` | Student | Submits completed PHQ-9, GAD-7, or WHO-5 check-in |
| `/api/assessment/history` | `GET` | Student | Returns longitudinal score trajectory for authenticated student |
| `/api/assessment/for-student` | `GET` | Counsellor | Fetches history for consented student (`consent.shareWithCounselor = true`) |
| `/api/referral/create` | `POST` | Student | Initiates stepped-care referral request |
| `/api/referral/queue` | `GET` | Counsellor | Fetches active referral board queue with SLA tracking |
| `/api/referral/transition` | `POST` | Counsellor | Transitions referral stage (`accepted` $\to$ `booked` $\to$ `attended`) |

### AI Wellness Gateway & Crisis Interception
| Endpoint | Method | Role Required | Description |
|:---|:---:|:---:|:---|
| `/api/ai-chat` | `POST` | Authenticated | Rate-limited, PII-scrubbed server proxy to external LLM |
| `/api/crisis/open` | `GET` | Counsellor | Returns active, unacknowledged emergency crisis alerts |
| `/api/crisis/acknowledge` | `POST` | Counsellor | Logs counsellor acknowledgement timestamp (SLA calculation) |
| `/api/crisis/resolve` | `POST` | Counsellor | Records clinical resolution and closes alert ticket |

### Privacy & Data Subject Rights (UAE PDPL)
| Endpoint | Method | Role Required | Description |
|:---|:---:|:---:|:---|
| `/api/user/consent` | `PUT` | Student | Granular toggle of individual sharing permissions |
| `/api/user/export-data` | `GET` | Authenticated | Downloads machine-readable JSON archive of all personal data |
| `/api/user/delete-data` | `DELETE` | Authenticated | Irreversible right-to-erasure purge of all personal clinical records |
| `/api/care-summary` | `GET` | Student / Counsellor | Generates Physical-Mental Care Summary PDF view |
| `/api/metrics/summary` | `GET` | Institute Admin | Returns aggregate KPIs ($k \ge 10$ small-cell suppression enforced) |

</details>

---

## 🏛️ Privacy Governance & UAE PDPL Alignment

Sukrit is designed in architectural alignment with the **UAE Personal Data Protection Law (Federal Decree-Law No. 45/2021)** and **Abu Dhabi Department of Health (DoH)** patient confidentiality standards:

1. **Active, Granular Consent (Articles 5 & 6):** Consent is never bundled. Students independently toggle:
   - Sharing longitudinal scores with campus counsellors.
   - Contributing anonymized data to institutional wellness statistics.
   - Sharing Physical-Mental Care Summaries with primary physicians.
2. **Right to Data Portability (Article 13):** One-click full export of all personal records in structured JSON format via `GET /api/user/export-data`.
3. **Right to Erasure / Right to be Forgotten (Article 14):** One-click permanent erasure of assessments, chat sessions, referrals, and demographics via `DELETE /api/user/delete-data`.
4. **Data Minimization & Small-Cell Suppression ($k \ge 10$):** Administrators only see de-identified statistics; any subgroup smaller than 10 individuals is masked to prevent deanonymization.
5. **Data Sovereignty Ready:** The architecture is designed for deployment in **AWS UAE North (Abu Dhabi)** or **Azure UAE Central (Abu Dhabi)** to comply with domestic data residency mandates.

> For the comprehensive governance charter, see [`docs/GOVERNANCE.md`](docs/GOVERNANCE.md).

---

## 🗺️ 90-Day University Pilot Roadmap

To transition Sukrit from an evaluated hackathon prototype to an authorized higher education pilot in Abu Dhabi:

```mermaid
gantt
    title Sukrit 90-Day Pilot Implementation
    dateFormat  YYYY-MM-DD
    section Phase 1: Setup & Governance
    IRB & Ethics Approval          :2026-01-01, 14d
    Clinic SLA & Hotlines Setup    :2026-01-08, 14d
    Integration & Counselor Training:2026-01-15, 14d
    section Phase 2: Soft Launch
    Cohort Alpha (Faculty of Eng)  :2026-01-29, 14d
    Campus-Wide Beta Deployment    :2026-02-12, 14d
    Weekly Clinical Safety Review  :2026-01-29, 28d
    section Phase 3: Evaluation
    Longitudinal Outcomes Analysis :2026-02-26, 14d
    Fairness & Demographic Audit   :2026-03-05, 14d
    Executive Briefing & Scale Plan:2026-03-12, 14d
```

- **Phase 1 (Weeks 1–4):** IRB & ethical clearance with university partner; DoH protocol registration; clinical staff onboarding.
- **Phase 2 (Weeks 5–8):** Cohort alpha launch (approx. 500 students); live crisis SLA monitoring; weekly clinical safety audits.
- **Phase 3 (Weeks 9–12):** Longitudinal outcomes assessment (Jacobson-Truax RCI); four-fifths demographic fairness evaluation; executive reporting to the Abu Dhabi Department of Health.

> Full commercial model and pilot milestones are documented in [`docs/PILOT_PLAN.md`](docs/PILOT_PLAN.md).

---

## 🤝 Ethical Code & Contributing

We welcome contributions focused on mental health accessibility, data privacy, and algorithmic fairness.

1. Fork the repository and create your feature branch: `git checkout -b feature/clinical-enhancement`
2. Ensure all safety benchmarks pass: `npm run test:safety && npm run test:care`
3. Verify ESLint compliance: `npm run lint`
4. Commit changes: `git commit -m "feat: enhance Stepped Care Tier 3 criteria"`
5. Push to branch and submit a Pull Request.

---

## 📄 License & Attribution

Distributed under the **MIT License**. See `LICENSE` for details.

Developed with care for the **Future Health Hackathon — Abu Dhabi**.  
*Sukrit (سُكْرِيت) — Where emotion meets understanding.*
