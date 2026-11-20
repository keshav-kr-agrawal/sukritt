# Sukrit System Architecture & Scalability Roadmap

## 1. High-Level Architecture

The system is built on Next.js 14 App Router, combining an interactive, mood-responsive client with server-side API routes, strict authentication middleware, an AI safety pipeline, and an aggregate metrics engine.

```mermaid
graph TD
    subgraph Client ["Client Layer (Web / Mobile Browser)"]
        UI["React 18 UI (Tailwind + Recharts)"]
        i18n["Bilingual i18n / RTL Controller"]
        Discreet["Discreet Mode Controller"]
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
        Detector["Keyword & Regex Crisis Detector"]
        PIIScrubber["PII Scrubber (Names, Emails, Phones)"]
        SafetyMetric["Safety Audit Logging"]
    end

    subgraph Data ["Persistence Layer (MongoDB)"]
        Users[(Users & Consent)]
        Assessments[(Assessments & Scores)]
        Referrals[(Referral Lifecycle)]
        Alerts[(Crisis Alerts)]
        AuditLogs[(Immutable Audit Logs)]
        Events[(Adverse Events)]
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

## 2. Core Subsystems

### 2.1 Screening & Stepped Care Engine (`src/lib/steppedCare.js`)
- Translates standardized scores (PHQ-9, GAD-7, WHO-5) into 6 distinct tiers (Tier 0: Crisis to Tier 5: Specialist Inpatient/Outpatient).
- Incorporates longitudinal trends (RCI change formulas) and acute safety flags (Item 9 $\ge 1$).
- Filters community services by proximity, language, cost, and clinician gender preference.

### 2.2 AI Safety Proxy & PII Scrubber (`src/lib/crisisDetector.js`, `src/lib/piiScrubber.js`)
- **Crisis Detector:** Dual-layer lexical pattern matching across active self-harm, suicidal ideation, intent, and acute distress keywords.
- **PII Scrubber:** RegEx and NLP heuristic sanitization masking emails, phone numbers, UAE USN patterns, and full names prior to external AI invocation.
- **Safety Benchmark:** Tested against synthetic safe and crisis datasets (`docs/safety-test-results.md`).

### 2.3 Metrics Engine (`src/lib/metrics.js`)
- Computes population health and operational KPIs:
  1. Screening Reach (% enrolled screened, repeat rate).
  2. Conversion Funnel (Positive Screen $\to$ Recommended $\to$ Accepted $\to$ Attended).
  3. Waiting Time Distribution (Median and 90th percentile).
  4. Symptom Change ($\Delta$ PHQ-9 / GAD-7, Reliable Improvement/Worsening).
  5. Crisis SLA Performance (% acknowledged $\le 5$m / $\le 15$m, median acknowledgment latency).
  6. Four-Fifths Rule Fairness Audit ($k \ge 10$ small-cell privacy suppression).

---

## 3. Data Model Summary

| Model | Purpose | Key Fields | Privacy & Governance Notes |
|:---|:---|:---|:---|
| `User` | Authentication, roles, preferences | `email`, `password`, `role`, `consent`, `demographics`, `careSummaryNotes`, `isSimulated` | Role-based; consent toggles default to `false`; voluntary demographics default to `Prefer not to say`. |
| `Assessment` | Clinical check-in submissions | `userId`, `instrument`, `answers`, `score`, `band`, `item9Value`, `isSimulated` | Immutable longitudinal records; erased upon user deletion request. |
| `Referral` | Stepped-care referral lifecycle | `studentId`, `counselorId`, `tier`, `serviceName`, `status`, `history`, `isOverdue` | Tracks stage progression (recommended $\to$ accepted $\to$ booked $\to$ attended). |
| `CrisisAlert` | Urgent human-intervention alerts | `userId`, `severity`, `triggerSource`, `status`, `acknowledgedAt`, `latencySeconds` | Strictly visible only to assigned licensed counsellors; zero admin access. |
| `AuditLog` | Legal audit trail | `actorId`, `action`, `targetType`, `metadata`, `createdAt` | Immutable log; 7-year retention schedule for DoH compliance. |
| `AdverseEvent` | Safety & incident monitoring | `type`, `description`, `severity`, `resolution`, `isSimulated` | Anonymized near-miss and delayed-response tracking; zero personal data. |

---

## 4. Scalability & Production Roadmap

In a production deployment supporting academic institutions across the UAE, the prototype architecture scales through the following phases:

### 4.1 Real-Time Communication (Replace Polling)
- **Current:** 10-second client-side polling for crisis alerts and counselor chat inbox.
- **Scale Roadmap:** Transition to **Server-Sent Events (SSE)** or authenticated **WebSockets (Socket.io / AWS API Gateway WebSockets)** for instantaneous, sub-second crisis alert dispatch with minimal server overhead.

### 4.2 Distributed Rate Limiting & Session Cache
- **Current:** In-memory token bucket rate limiting per Node.js process.
- **Scale Roadmap:** Migrate to **Redis Cluster (Upstash / AWS ElastiCache)** with atomic sliding-window Lua scripts for consistent rate limiting across auto-scaling serverless containers.

### 4.3 Multi-Tenant Database Partitioning & Indexing
- **Current:** Single MongoDB database with compound indexes (`instituteId + role`, `userId + createdAt`).
- **Scale Roadmap:** Implement tenant-isolated document collections or database-level sharding by `instituteId`, ensuring complete data isolation between university systems.

### 4.4 Asynchronous Worker Queues
- **Current:** Synchronous referral creation and crisis alert insertion.
- **Scale Roadmap:** Decouple alert notification and metric aggregation via **BullMQ / AWS SQS**, guaranteeing delivery even during traffic spikes.

### 4.5 KMS Encryption & UAE Data Residency
- **Current:** Environment-variable JWT secret; server-side database storage.
- **Scale Roadmap:**
  - Enforce envelope encryption using **AWS KMS / Azure Key Vault (UAE North / Dubai Regions)**.
  - Region-pinned cloud infrastructure strictly within the United Arab Emirates to guarantee full compliance with **UAE PDPL (Federal Decree-Law No. 45/2021)** data sovereignty mandates.
