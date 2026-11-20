import Link from 'next/link';
import { FaShieldAlt, FaLock, FaExclamationTriangle, FaCheckCircle, FaTimesCircle, FaArrowLeft, FaFileAlt } from 'react-icons/fa';

export const metadata = {
    title: 'How Sukrit Protects Your Data - Privacy & Governance',
    description: 'Data governance, role-based visibility matrix, retention policies, and crisis exceptions under UAE PDPL principles.',
};

export default function PrivacyGovernancePage() {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto space-y-12">
                {/* Navigation Back */}
                <div>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                        <FaArrowLeft className="w-3.5 h-3.5" />
                        <span>Return to Home</span>
                    </Link>
                </div>

                {/* Hero Header */}
                <div className="text-center space-y-4">
                    <div className="inline-flex p-3 rounded-2xl bg-indigo-100 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400">
                        <FaShieldAlt className="w-8 h-8" />
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                        How Sukrit Protects Your Data
                    </h1>
                    <p className="max-w-2xl mx-auto text-base text-slate-600 dark:text-slate-400">
                        Built from first principles for academic mental wellbeing. Designed in accordance with UAE Federal Decree-Law No. 45/2021 (PDPL) and Abu Dhabi Department of Health (DoH) patient confidentiality standards.
                    </p>
                </div>

                {/* Core Principles Cards */}
                <div className="grid sm:grid-cols-3 gap-6">
                    <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                            <FaLock className="text-indigo-600" /> Granular Consent
                        </h3>
                        <p className="text-xs text-slate-500 leading-relaxed">
                            Consent is never bundled. Sharing with counsellors, contributing anonymized stats, and care summaries are each toggled individually and can be revoked at any time.
                        </p>
                    </div>
                    <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                            <FaCheckCircle className="text-emerald-600" /> Small-Cell Suppression
                        </h3>
                        <p className="text-xs text-slate-500 leading-relaxed">
                            Any demographic or risk cohort with fewer than 10 students (k &lt; 10) is masked automatically on institutional dashboards to prevent identity re-identification.
                        </p>
                    </div>
                    <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                            <FaExclamationTriangle className="text-rose-600" /> Strict Crisis Exception
                        </h3>
                        <p className="text-xs text-slate-500 leading-relaxed">
                            When acute self-harm risk is detected, an alert reaches ONLY the licensed campus counsellor. Faculty, teachers, and university administrators NEVER receive crisis flags.
                        </p>
                    </div>
                </div>

                {/* Role Visibility Matrix Table */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="p-6 sm:p-8 border-b border-slate-200 dark:border-slate-800">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                            Role-Based Data Visibility Matrix
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">
                            Clear technical boundaries showing exactly what each role can and cannot access.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 font-bold text-slate-700 dark:text-slate-300">
                                    <th className="p-4">Role / Stakeholder</th>
                                    <th className="p-4">What They Can See</th>
                                    <th className="p-4">What They CANNOT See</th>
                                    <th className="p-4">Legal / Clinical Basis</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                <tr>
                                    <td className="p-4 font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                        Student (You)
                                    </td>
                                    <td className="p-4 text-emerald-700 dark:text-emerald-400">
                                        Full personal assessment history, scores, trends, referrals, consented Care Summary, and active alerts.
                                    </td>
                                    <td className="p-4 text-slate-500">
                                        Other students&apos; records, private psychologist case formulation notes.
                                    </td>
                                    <td className="p-4 text-slate-500">
                                        Data Subject Right of Access (UAE PDPL Art. 13)
                                    </td>
                                </tr>
                                <tr className="bg-slate-50/50 dark:bg-slate-850/50">
                                    <td className="p-4 font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                        Campus Counsellor
                                    </td>
                                    <td className="p-4 text-slate-700 dark:text-slate-300">
                                        Consenting students&apos; scores, referral board queue, urgent crisis alerts requiring intervention.
                                    </td>
                                    <td className="p-4 text-rose-700 dark:text-rose-400">
                                        Non-consenting students&apos; screening scores, academic exam transcripts, other universities&apos; data.
                                    </td>
                                    <td className="p-4 text-slate-500">
                                        Licensed Clinical Duty of Care &amp; Consent
                                    </td>
                                </tr>
                                <tr>
                                    <td className="p-4 font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                        Teacher / Faculty
                                    </td>
                                    <td className="p-4 text-slate-700 dark:text-slate-300">
                                        Own teaching wellbeing tools, personal check-in history, generic psychoeducation resources.
                                    </td>
                                    <td className="p-4 text-rose-700 dark:text-rose-400 font-semibold">
                                        ANY student clinical scores, diagnoses, crisis alerts, or support plan details.
                                    </td>
                                    <td className="p-4 text-slate-500">
                                        Zero-Access Wall (Strict Medical Confidentiality)
                                    </td>
                                </tr>
                                <tr className="bg-slate-50/50 dark:bg-slate-850/50">
                                    <td className="p-4 font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                        Institute Admin
                                    </td>
                                    <td className="p-4 text-slate-700 dark:text-slate-300">
                                        Aggregated population analytics only with k &ge; 10 suppression, staff roster, institution settings.
                                    </td>
                                    <td className="p-4 text-rose-700 dark:text-rose-400 font-semibold">
                                        Individual student identities, individual scores, who requested referrals, crisis alerts.
                                    </td>
                                    <td className="p-4 text-slate-500">
                                        Institutional Health Governance (Aggregated Only)
                                    </td>
                                </tr>
                                <tr>
                                    <td className="p-4 font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                        AI Service Proxy
                                    </td>
                                    <td className="p-4 text-slate-700 dark:text-slate-300">
                                        Scrubbed prompt text for real-time safety intercept and educational conversational aids.
                                    </td>
                                    <td className="p-4 text-rose-700 dark:text-rose-400">
                                        PII (names, USNs, emails are sanitized before forwarding). Zero model retention/training.
                                    </td>
                                    <td className="p-4 text-slate-500">
                                        Responsible AI &amp; Ephemeral Processing
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Retention Policies Table */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-6">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                        <FaFileAlt className="text-indigo-600" /> Data Retention &amp; Erasure Schedules
                    </h2>

                    <div className="grid sm:grid-cols-3 gap-4 text-xs">
                        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
                            <span className="font-bold text-indigo-600 block text-sm mb-1">5 Years (Clinical)</span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200 block">Assessment Records</span>
                            <p className="text-slate-500 mt-1 leading-relaxed">
                                Retained for clinical continuity or until immediate erasure requested by the student via Settings.
                            </p>
                        </div>
                        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
                            <span className="font-bold text-indigo-600 block text-sm mb-1">7 Years (Legal)</span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200 block">Security &amp; Audit Logs</span>
                            <p className="text-slate-500 mt-1 leading-relaxed">
                                Immutable logs of consent updates, referral stage changes, and crisis interventions per DoH compliance.
                            </p>
                        </div>
                        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
                            <span className="font-bold text-indigo-600 block text-sm mb-1">Indefinite (Anonymized)</span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200 block">Demographic Fairness Stats</span>
                            <p className="text-slate-500 mt-1 leading-relaxed">
                                Fully de-identified aggregate data used for four-fifths equity audits and longitudinal population health.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Clinical Disclaimer Footer */}
                <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-800 dark:text-amber-200 leading-relaxed text-center">
                    <strong>Clinical &amp; Legal Notice:</strong> Sukrit provides digital screening, self-management resources, and referral navigation. It does not provide medical diagnoses or replace licensed clinical practitioners. Alignment notes reflect design intent under UAE PDPL and Abu Dhabi DoH standards, not third-party certified compliance.
                </div>
            </div>
        </div>
    );
}
