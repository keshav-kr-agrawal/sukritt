# Technical & Clinical Limitations of the Sukrit Prototype

This document provides a transparent accounting of the current prototype's operational and clinical boundaries, technical trade-offs, and risk mitigations.

---

## 1. Simulated Environment & Synthetic Data
- **Synthetic Records:** All 300 student accounts, assessments, referrals, crisis alerts, and adverse events were deterministically generated using PRNG (`mulberry32`) for hackathon evaluation and marked `isSimulated: true`.
- **Not Real Clinical Patients:** No actual patients or sensitive institutional student health records were accessed or processed.
- **Fairness Demonstrator:** The four-fifths demographic fairness analysis reflects synthetic distributions engineered to demonstrate the audit methodology, not real-world institutional disparities.

---

## 2. Clinical Scope & Questionnaire Validation
- **Screening $\ne$ Diagnosis:** Sukrit provides standardized self-report screening (PHQ-9, GAD-7, WHO-5). These instruments measure symptom frequency over the prior two weeks and cannot establish formal clinical diagnoses, differential diagnoses, or risk assessments.
- **Literature Cutoffs vs. Local UAE Norms:** Score thresholds (e.g., PHQ-9 $\ge 10$ for moderate depression) are drawn from published Western epidemiological literature (Kroenke et al., Spitzer et al.). They have not yet been calibrated or psychometrically validated for UAE higher education cohorts.
- **Arabic Translation Validation:** Arabic questionnaire versions displayed in this prototype are based on standard clinical translations but have not completed formal local psychometric cross-cultural validation. The system clearly displays a clinical disclaimer banner when Arabic is selected.

---

## 3. Safety Interception Boundaries
- **Keyword & Regex Detection:** The real-time crisis interceptor uses pattern-matching rules and curated lexicons.
- **Known Limitations:**
  - Cannot reliably capture subtle metaphorical distress, sarcasm, poetic expressions of despair, or obfuscated phonetic slang.
  - See [`docs/safety-test-results.md`](safety-test-results.md) for empirical sensitivity and specificity benchmark scores.
- **Human-in-the-Loop Dependency:** Software alerts rely completely on timely triage by human clinical staff. If campus counsellors fail to acknowledge alerts, the software cannot independently execute physical emergency response.

---

## 4. Technical & Architectural Trade-offs
- **In-Memory Rate Limiting:** The current rate limiter uses process memory token buckets. Horizontal scaling across multiple container instances requires migration to a shared Redis cluster.
- **Server-Side vs. End-to-End Encryption:** Messages and assessments are encrypted in transit (TLS) and at rest in the database, but are decrypted server-side for processing and stepped-care matching. True End-to-End Encryption (E2EE) between student and counsellor is not implemented in this prototype.
- **HTTP Polling:** Real-time updates for counsellor inboxes and crisis alerts operate via 10-second client-side polling rather than persistent WebSockets or Server-Sent Events (SSE).
- **Simulated Community Directory:** The Abu Dhabi health services directory is a curated synthetic demonstration dataset. It does not reflect live clinic slot availability, insurance pre-authorization APIs, or direct integration with Malaffi (Abu Dhabi Health Information Exchange).

---

## 5. What We Would Do in a 90-Day Clinical Pilot

To transition from prototype to an authorized university pilot in Abu Dhabi:

1. **IRB & Ethical Oversight:** Secure Institutional Review Board (IRB) approval with participating university leadership and the Abu Dhabi Department of Health (DoH).
2. **Local Psychometric Calibration:** Validate bilingual Arabic-English questionnaire items with UAE bilingual clinical psychologists.
3. **Malaffi Handoff Integration:** Establish structured HL7 FHIR interfaces to securely hand off accepted referrals to authorized Abu Dhabi health facilities.
4. **WebSocket & Alert Infrastructure:** Implement SMS/push notification fallbacks (Twilio/AWS SNS) when counselor web sessions do not acknowledge crisis alerts within 5 minutes.
5. **Independent Algorithmic Bias Audit:** Commission a third-party clinical fairness review on real, anonymized cohort data.
