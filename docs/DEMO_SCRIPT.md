# Sukrit 4-Minute Judge Demo Script

> **Scenario:** Future Health Hackathon (Abu Dhabi) live presentation.  
> **Total Time:** 4 Minutes (240 Seconds).  
> **Prerequisites:** Seed data loaded (`npm run seed`), browser open to `http://localhost:3000`.

---

## Act 1: Student Screening & Stepped Care (0:00 – 1:00)

1. **Open Landing Page (`/`):**
   - *"Good afternoon judges. Meet Sukrit, an academic mental wellbeing infrastructure platform designed for earlier, safer intervention in UAE educational institutions."*
   - Point out honest clinical positioning: *"Sukrit is not a diagnosis tool or AI doctor; it is a clinical screening and stepped-care navigation continuum."*
2. **Login as Student (`2024-AD-001` / `student123`):**
   - Click **Student Portal** $\to$ log in.
   - Show the **Consent Flow** modal: *"Notice how consent is never bundled. Students control sharing with counsellors, anonymous statistics, and Care Summaries individually."*
3. **Take PHQ-9 Assessment:**
   - Click **Take PHQ-9 Check-In**.
   - Show question stepper: *"Validated English clinical items with immediate explanation breakdown."*
   - Submit moderate answers (Total score ~12).
4. **Transparent Results & Support Plan:**
   - Highlight results: *"Notice how we provide 'What this means', 'What this does NOT mean', and the primary score drivers."*
   - Show **Matched Stepped Care Services**: *"Based on this score and trajectory, Sukrit matches Tier 3 Campus Psychology. The student can select clinician gender preference ('Female clinician') and click 'Request structured referral'."*

---

## Act 2: Counsellor Referral Board & Care Coordination (1:00 – 1:45)

1. **Switch to Counsellor Portal (`PSY-101` / `password123`):**
   - Open `/psychologist/login` in another tab or incognito window.
2. **Review the Referral Board:**
   - Click **Referral Board** tab.
   - Show kanban columns: `Recommended` $\to$ `Accepted` $\to$ `Booked` $\to$ `Attended` $\to$ `Follow-Up Done`.
   - *"The newly requested referral appears instantly in the queue. Counsellors track wait-times and SLA targets with automatic overdue visual chips."*
   - Move the referral card from **Accepted** to **Booked** $\to$ **Attended**.
3. **Show Physical-Mental Care Summary (`/student/care-summary`):**
   - Show student's printable one-page PDF view: *"Clinicians and primary care physicians receive an integrated report combining longitudinal mental health sparklines with self-reported physical symptoms (sleep, pain, medications)."*

---

## Act 3: Crisis Safety Path & Rapid Intercept (1:45 – 2:30)

1. **Trigger Crisis in Student AI Chat or Questionnaire:**
   - In student chat, type: *"I feel hopeless and I want to end my life tonight."*
   - **Immediate Intercept:** The system instantly halts normal conversation and triggers the **Emergency Modal**.
   - *"Notice: the AI never hallucinates advice. It immediately surfaces UAE verified crisis lines (National Ambulance 998, Abu Dhabi Police 999)."*
2. **Live Counsellor Emergency Alert:**
   - Switch back to the Counsellor tab.
   - Within seconds, a glowing red banner alerts: **"Urgent Crisis Alert (Active)"**.
   - *"Counsellors see the exact clinical trigger source and timer. Click 'Acknowledge' $\to$ 'Resolved' with clinical handoff notes. Our median acknowledgement delay is under 5 minutes."*

---

## Act 4: Institutional Governance & Privacy Dashboard (2:30 – 3:15)

1. **Login as Institute Admin (`demo-university` / `admin123`):**
   - Go to `/login` $\to$ log in.
2. **Demonstrate Small-Cell Suppression ($k \ge 10$):**
   - Show **Wellness Report** tab: *"Notice that individual names, student IDs, and clinical notes are 100% invisible. Any cohort with fewer than 10 students is suppressed as 'n<10' to prevent deanonymization."*
3. **The New 'Impact & Safety' Monitoring Tab:**
   - Click **Impact & Safety**.
   - Walk through the visual charts:
     - **Horizontal Conversion Funnel:** Screened $\to$ Screen Positive $\to$ Recommended $\to$ Accepted $\to$ Attended.
     - **Wait-Time Histogram:** Median wait days and 90th percentile.
     - **Reliable Symptom Change:** % improved vs % worsened using Jacobson-Truax RCI formulas.
     - **Crisis Response SLA Compliance:** Gauge tracking % acknowledged under 5m and 15m.
     - **Four-Fifths Rule Demographic Fairness:** Table auditing gender, nationality, age, and language. Amber flags highlight any disparity ratio $< 0.8$.
     - **Adverse Events Log:** Near-misses and false-positive tracking.
   - Click **Export metrics (CSV)** to demonstrate aggregate audit capability.

---

## Act 5: Responsible AI, Governance & Limitations (3:15 – 4:00)

1. **Language & Discreet Mode Showcase:**
   - Show the header **Language Toggle (EN | العربية)**: *"Seamless RTL support with explicit clinical disclaimers where questionnaires are undergoing local Arabic calibration."*
   - Show **Discreet Mode** toggle: *"Instantly disguises the browser tab title as 'Academic Services' for student privacy in crowded university libraries."*
2. **Honest Limitations & 90-Day Pilot Pitch:**
   - Direct judges to `/privacy-governance` and [`docs/LIMITATIONS.md`](LIMITATIONS.md):
     - *"All hackathon data is simulated (`isSimulated: true`)."*
     - *"We do not claim certified compliance; we present verified architectural alignment with UAE PDPL and Abu Dhabi DoH requirements."*
     - *"Our 90-day pilot roadmap establishes IRB clearance, Malaffi FHIR integration, and a sustainable \$6/seat B2B university licensing model."*
3. **Closing:**
   - *"Sukrit bridges the gap between digital self-checks and human clinical care safely, ethically, and responsibly. Thank you."*
