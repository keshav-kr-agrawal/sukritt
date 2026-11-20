# Sukrit Data Governance & Responsible AI Framework

> **Compliance Notice:** Statements regarding alignment with the **UAE Personal Data Protection Law (Federal Decree-Law No. 45/2021)** and **Abu Dhabi Department of Health (DoH)** patient confidentiality standards reflect **design intent and architectural safeguards**, not certified regulatory compliance.

---

## 1. Data Inventory

| Category | Specific Data Collected | Purpose of Processing | Retention Schedule | Access Boundary |
|:---|:---|:---|:---|:---|
| **Identity & Account** | Name, USN/Student ID, Institutional Email, Role, Hashed Password | Authentication, role assignment, portal access | Duration of university enrollment | Self, Institute Admin (roster only), System |
| **Clinical Assessments** | Questionnaire responses (PHQ-9, GAD-7, WHO-5), item-level scores, band classification, completion timestamps | Evidence-based self-check, stepped care calculation, longitudinal tracking | 5 years or until student erasure request | Self, Licensed Campus Counsellor (if consented) |
| **Consent & Demographics** | Voluntary age band, gender, nationality, language; granular sharing toggles | Equity & fairness audits (4/5ths rule), multi-language matching, access governance | Duration of account active status | Self, System Analytics (Anonymized & $k \ge 10$ suppressed) |
| **Referrals & Care Records** | Matched clinic, service ID, referral stage, timeline timestamps, shared summary note | Stepped-care triage, appointment coordination, wait-time analysis | 5 years from referral completion | Self, Licensed Campus Counsellor |
| **Crisis Alerts** | Alert severity, trigger source (Item 9 / Lexical), timestamp, acknowledgement timestamp, resolution note | Emergency intervention, duty of care clinical dispatch, SLA monitoring | 7 years (DoH medical audit requirements) | Assigned Licensed Campus Counsellor ONLY |
| **Audit Logs** | Actor ID, IP address hash, action type, target resource, timestamp | Security auditing, regulatory compliance, anti-tampering verification | 7 years (Immutable) | Security Auditor / Clinical Director |

---

## 2. The Consent Model

Sukrit implements **Granular, Active Opt-In Consent** (Never bundled, Never pre-checked):

1. **Share with Campus Counsellor (`consent.shareWithCounselor`):**
   - *Default: FALSE.* When disabled, campus clinical staff cannot view student screening results or names. When enabled, licensed professionals can monitor longitudinal trajectories to offer proactive support.
2. **Contribute Anonymized Statistics (`consent.shareAnonymisedStats`):**
   - *Default: FALSE.* When enabled, de-identified scores contribute to institutional population health dashboards. Small-cell suppression ($k \ge 10$) is enforced unconditionally.
3. **Physical & Mental Care Summary (`consent.shareCareSummary`):**
   - *Default: FALSE.* Controls generation of printable one-page health summaries for external physicians or primary care clinics.
4. **Revocability:**
   - Any consent toggle can be toggled OFF instantly in the Settings modal (`/student` $\to$ Privacy & Consent). Revocation takes effect immediately for all future processing.

---

## 3. The Crisis Exception (Emergency Duty of Care)

Under clinical duty of care standards and emergency medical protocols:

- **Trigger Conditions:**
  1. PHQ-9 Item 9 $\ge 1$ (reported thoughts of self-harm or being better off dead).
  2. Input of explicit crisis expressions (e.g. active suicidal intent, acute self-harm methods) in conversational interfaces.
- **Justification:** Immediate risk of fatal or catastrophic harm supercedes routine data confidentiality under emergency medical exceptions recognized by Abu Dhabi health authorities.
- **Strict Safeguard:** Crisis alerts are dispatched **exclusively to licensed campus mental health professionals**.
  - **Faculty and Teachers:** **ZERO** alert notification or access.
  - **University Administrators:** **ZERO** alert notification or access.
  - **Audit Logging:** Every crisis alert creation, acknowledgement timestamp, and resolution note is logged immutably with cryptographic timestamps.

---

## 4. Data Subject Rights (UAE PDPL Articles 13–18)

- **Right of Access & Portability (Art. 13):**
  - Any user can download a complete, machine-readable JSON copy of their personal profile, assessment history, referral records, and consent logs via `GET /api/user/export-data`.
- **Right to Erasure / Right to be Forgotten (Art. 14):**
  - Users can trigger irreversible erasure via `DELETE /api/user/delete-data`.
  - All assessment scores, referrals, chat histories, voluntary demographics, and consent records are permanently deleted. Academic institutional enrolment records remain managed by the university registrar.

---

## 5. Role-Based Access Matrix (RBAC)

| Resource | Student | Campus Counsellor | Teacher | Institute Admin | AI Proxy Service |
|:---|:---:|:---:|:---:|:---:|:---:|
| **Personal Screening History** | Full Access | Consent Gated | **NO ACCESS** | **NO ACCESS** | Ephemeral Only |
| **Referral Management Board** | Own Referrals | Assigned Cohort | **NO ACCESS** | **NO ACCESS** | **NO ACCESS** |
| **Live Crisis Alerts Queue** | Own Status | Institutional Queue | **NO ACCESS** | **NO ACCESS** | **NO ACCESS** |
| **Aggregated Wellness Stats** | **NO ACCESS** | Institute-Level | **NO ACCESS** | $k \ge 10$ Suppressed | **NO ACCESS** |
| **Demographic Fairness Audits** | **NO ACCESS** | Full Audit Table | **NO ACCESS** | Full Audit Table | **NO ACCESS** |
| **Security & Audit Logs** | **NO ACCESS** | Clinical Alerts | **NO ACCESS** | Aggregate Only | **NO ACCESS** |

---

## 6. Responsible AI & Technical Boundaries

1. **Non-Diagnostic Mandate:**
   - The AI assistant and screening modules are programmed and disclaimed never to offer medical diagnoses, prescribe medications, or replace human clinicians.
2. **PII Sanitization:**
   - Pre-processor filters scrub names, student IDs, phone numbers, and email patterns before payloads reach any external LLM endpoint.
3. **Zero Model Retraining:**
   - Prompts are processed with zero-retention parameters, ensuring user disclosures are never stored for future foundational model training.
4. **Fairness Audits:**
   - Four-fifths rule disparity tests monitor outcomes across demographic groups to detect and document potential systematic biases transparently.
