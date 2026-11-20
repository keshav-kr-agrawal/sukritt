'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    FaPrint,
    FaArrowLeft,
    FaLock,
    FaHeartbeat,
    FaNotesMedical,
    FaSpinner,
    FaCheckCircle,
    FaExclamationCircle,
    FaShieldAlt,
    FaCalendarAlt,
    FaFileMedical
} from 'react-icons/fa';
import SettingsModal from '@/components/SettingsModal';

export default function CareSummaryPage() {
    const router = useRouter();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [consentRequired, setConsentRequired] = useState(false);
    const [savingNotes, setSavingNotes] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [user, setUser] = useState(null);

    // Editable form state for self-reported notes
    const [displayName, setDisplayName] = useState('');
    const [sleepNotes, setSleepNotes] = useState('');
    const [painNotes, setPainNotes] = useState('');
    const [chronicConditions, setChronicConditions] = useState('');
    const [medications, setMedications] = useState('');

    const fetchSummary = useCallback(async () => {
        setLoading(true);
        try {
            // Check auth me first
            const meRes = await fetch('/api/auth/me');
            if (!meRes.ok) {
                router.push('/student/login');
                return;
            }
            const meData = await meRes.json();
            setUser(meData.user);

            const res = await fetch('/api/care-summary');
            if (res.status === 403) {
                setConsentRequired(true);
                setLoading(false);
                return;
            }
            if (res.ok) {
                const summary = await res.json();
                setData(summary);
                setDisplayName(summary.selfReportedNotes?.displayName || summary.displayName || '');
                setSleepNotes(summary.selfReportedNotes?.sleepNotes || '');
                setPainNotes(summary.selfReportedNotes?.painNotes || '');
                setChronicConditions(summary.selfReportedNotes?.chronicConditions || '');
                setMedications(summary.selfReportedNotes?.medications || '');
                setConsentRequired(false);
            }
        } catch (err) {
            console.error('Care summary fetch error:', err);
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => {
        fetchSummary();
    }, [fetchSummary]);

    const handleSaveNotes = async (e) => {
        if (e) e.preventDefault();
        setSavingNotes(true);
        try {
            const res = await fetch('/api/care-summary', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    displayName,
                    sleepNotes,
                    painNotes,
                    chronicConditions,
                    medications
                })
            });
            if (res.ok) {
                setSaveSuccess(true);
                setTimeout(() => setSaveSuccess(false), 3000);
            }
        } catch (err) {
            console.error('Failed to save notes:', err);
        } finally {
            setSavingNotes(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-indigo-600">
                <FaSpinner className="animate-spin text-3xl mr-3" />
                <span className="font-semibold text-slate-700 dark:text-slate-300">Preparing Care Summary...</span>
            </div>
        );
    }

    if (consentRequired) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl text-center">
                    <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 mx-auto flex items-center justify-center text-2xl mb-4">
                        <FaLock />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                        Care Summary is Consent-Gated
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                        To generate an integrated care summary for your medical doctor or external therapist, you must enable <strong>&quot;Share Care Summary&quot;</strong> in your privacy settings. Your data is never exported without your explicit consent.
                    </p>
                    <div className="space-y-3">
                        <button
                            type="button"
                            onClick={() => setIsSettingsOpen(true)}
                            className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 shadow-lg shadow-indigo-200 dark:shadow-none transition-all"
                        >
                            Open Privacy &amp; Consent Settings
                        </button>
                        <button
                            type="button"
                            onClick={() => router.push('/student')}
                            className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                        >
                            Return to Portal
                        </button>
                    </div>

                    <SettingsModal
                        isOpen={isSettingsOpen}
                        onClose={() => {
                            setIsSettingsOpen(false);
                            fetchSummary();
                        }}
                        user={user}
                        onUserUpdated={(u) => {
                            setUser(u);
                            fetchSummary();
                        }}
                    />
                </div>
            </div>
        );
    }

    // Filter assessments by instrument
    const phqAssessments = (data?.assessments || []).filter((a) => a.instrument === 'PHQ-9').slice(-4);
    const gadAssessments = (data?.assessments || []).filter((a) => a.instrument === 'GAD-7').slice(-4);
    const whoAssessments = (data?.assessments || []).filter((a) => a.instrument === 'WHO-5').slice(-4);

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8 font-sans">
            {/* Top Toolbar (Hidden during Print) */}
            <div className="max-w-4xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
                <button
                    type="button"
                    onClick={() => router.push('/student')}
                    className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 transition-colors"
                >
                    <FaArrowLeft /> Return to Student Portal
                </button>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={handleSaveNotes}
                        disabled={savingNotes}
                        className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-50 transition-all flex items-center gap-2"
                    >
                        {savingNotes ? <FaSpinner className="animate-spin" /> : <FaCheckCircle className="text-emerald-500" />}
                        <span>{saveSuccess ? 'Saved!' : 'Save Self-Reported Notes'}</span>
                    </button>
                    <button
                        type="button"
                        onClick={handlePrint}
                        className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-lg shadow-indigo-200 dark:shadow-none transition-all flex items-center gap-2"
                    >
                        <FaPrint /> Print / Save as PDF
                    </button>
                </div>
            </div>

            {/* Printable Care Summary Document (8.5 x 11 Format) */}
            <div className="max-w-4xl mx-auto bg-white text-slate-900 rounded-3xl shadow-xl border border-slate-200 p-8 sm:p-12 print:p-0 print:border-none print:shadow-none print:rounded-none print:max-w-none print:m-0">
                {/* Header Section */}
                <div className="border-b-2 border-indigo-600 pb-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-indigo-700 font-extrabold text-sm uppercase tracking-wider mb-1">
                            <FaFileMedical className="text-lg" />
                            <span>Sukrit &bull; Integrated Mental &amp; Physical Wellbeing Record</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                            Personal Care Summary
                        </h1>
                        <p className="text-xs text-slate-500 mt-1">
                            Prepared for external clinical practitioners (Primary Care Doctors, Psychiatrists, Therapists)
                        </p>
                    </div>

                    <div className="text-right sm:text-right">
                        <div className="inline-block bg-indigo-50 border border-indigo-200 text-indigo-800 px-3 py-1.5 rounded-xl text-xs font-mono font-bold">
                            Date: {new Date(data?.date || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-end gap-1">
                            <FaShieldAlt className="text-emerald-500" /> Patient-Authorized Export
                        </div>
                    </div>
                </div>

                {/* Patient Profile Strip */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Chosen Display Name</span>
                        <input
                            type="text"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            placeholder="Enter your preferred name"
                            className="w-full font-bold text-slate-900 text-sm bg-transparent border-b border-transparent focus:border-indigo-500 outline-none print:border-none"
                        />
                    </div>
                    <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Context Identifier</span>
                        <span className="font-mono text-sm text-slate-700">Student &bull; Verified Academic Enrollment</span>
                    </div>
                    <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Governance Status</span>
                        <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <FaCheckCircle size={10} /> Active Consent Logged
                        </span>
                    </div>
                </div>

                {/* ── SECTION 1: VALIDATED CLINICAL SCREENING RESULTS & TRENDS ── */}
                <section className="mb-8">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-2 mb-4 flex items-center gap-2">
                        <FaHeartbeat className="text-indigo-600" /> 1. Validated Psychometric Time-Series (Last 3-4 Assessments)
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* PHQ-9 Card */}
                        <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="font-bold text-sm text-slate-900">PHQ-9 (Depression)</h3>
                                    <span className="text-[10px] bg-slate-200 px-2 py-0.5 rounded-full font-mono">0-27</span>
                                </div>
                                {phqAssessments.length > 0 ? (
                                    <>
                                        <div className="text-2xl font-black text-indigo-700">
                                            {phqAssessments[phqAssessments.length - 1].totalScore}
                                            <span className="text-xs font-medium text-slate-500 ml-1.5">
                                                ({phqAssessments[phqAssessments.length - 1].band?.label})
                                            </span>
                                        </div>

                                        {/* Sparkline Visual */}
                                        <div className="mt-3 pt-3 border-t border-slate-200/80">
                                            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">Recent Trend:</span>
                                            <div className="flex items-end gap-2 h-10">
                                                {phqAssessments.map((a, idx) => (
                                                    <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                                                        <div
                                                            className="w-full bg-indigo-500 rounded-t"
                                                            style={{ height: `${Math.max(15, (a.totalScore / 27) * 100)}%` }}
                                                        />
                                                        <span className="text-[9px] font-mono text-slate-500">{a.totalScore}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-xs text-slate-400 italic">No PHQ-9 assessments on record.</p>
                                )}
                            </div>
                        </div>

                        {/* GAD-7 Card */}
                        <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="font-bold text-sm text-slate-900">GAD-7 (Anxiety)</h3>
                                    <span className="text-[10px] bg-slate-200 px-2 py-0.5 rounded-full font-mono">0-21</span>
                                </div>
                                {gadAssessments.length > 0 ? (
                                    <>
                                        <div className="text-2xl font-black text-indigo-700">
                                            {gadAssessments[gadAssessments.length - 1].totalScore}
                                            <span className="text-xs font-medium text-slate-500 ml-1.5">
                                                ({gadAssessments[gadAssessments.length - 1].band?.label})
                                            </span>
                                        </div>

                                        {/* Sparkline Visual */}
                                        <div className="mt-3 pt-3 border-t border-slate-200/80">
                                            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">Recent Trend:</span>
                                            <div className="flex items-end gap-2 h-10">
                                                {gadAssessments.map((a, idx) => (
                                                    <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                                                        <div
                                                            className="w-full bg-purple-500 rounded-t"
                                                            style={{ height: `${Math.max(15, (a.totalScore / 21) * 100)}%` }}
                                                        />
                                                        <span className="text-[9px] font-mono text-slate-500">{a.totalScore}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-xs text-slate-400 italic">No GAD-7 assessments on record.</p>
                                )}
                            </div>
                        </div>

                        {/* WHO-5 Card */}
                        <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="font-bold text-sm text-slate-900">WHO-5 (Vitality Index)</h3>
                                    <span className="text-[10px] bg-slate-200 px-2 py-0.5 rounded-full font-mono">0-100%</span>
                                </div>
                                {whoAssessments.length > 0 ? (
                                    <>
                                        <div className="text-2xl font-black text-teal-700">
                                            {whoAssessments[whoAssessments.length - 1].totalScore}%
                                            <span className="text-xs font-medium text-slate-500 ml-1.5">
                                                ({whoAssessments[whoAssessments.length - 1].band?.label})
                                            </span>
                                        </div>

                                        {/* Sparkline Visual */}
                                        <div className="mt-3 pt-3 border-t border-slate-200/80">
                                            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">Recent Trend:</span>
                                            <div className="flex items-end gap-2 h-10">
                                                {whoAssessments.map((a, idx) => (
                                                    <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                                                        <div
                                                            className="w-full bg-teal-500 rounded-t"
                                                            style={{ height: `${Math.max(15, a.totalScore)}%` }}
                                                        />
                                                        <span className="text-[9px] font-mono text-slate-500">{a.totalScore}%</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-xs text-slate-400 italic">No WHO-5 assessments on record.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── SECTION 2: REFERRAL & STEPPED-CARE STATUS ── */}
                <section className="mb-8">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-2 mb-4 flex items-center gap-2">
                        <FaNotesMedical className="text-indigo-600" /> 2. Referral &amp; Care Pathway Status
                    </h2>

                    {data?.activeReferrals && data.activeReferrals.length > 0 ? (
                        <div className="space-y-3">
                            {data.activeReferrals.slice(0, 2).map((ref) => (
                                <div key={ref._id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                                    <div>
                                        <div className="font-bold text-slate-900 text-sm">{ref.serviceName}</div>
                                        <div className="text-slate-500 mt-0.5">Tier {ref.tier} &bull; Initiated on {new Date(ref.createdAt).toLocaleDateString()}</div>
                                        {ref.symptomChange && (
                                            <div className="mt-1 font-semibold text-emerald-700">
                                                Symptom Change: {ref.symptomChange.text} ({ref.symptomChange.delta > 0 ? `+${ref.symptomChange.delta}` : ref.symptomChange.delta} points)
                                            </div>
                                        )}
                                    </div>
                                    <span className="px-3 py-1 rounded-full font-bold uppercase tracking-wider text-[10px] bg-indigo-100 text-indigo-800 border border-indigo-200">
                                        Status: {ref.status.replace('_', ' ')}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-slate-500 italic p-4 bg-slate-50 rounded-2xl border border-slate-200">
                            No ongoing formal referrals logged. Stepped care level currently managed via self-directed psychoeducation and campus wellbeing circles.
                        </p>
                    )}
                </section>

                {/* ── SECTION 3: SELF-REPORTED PHYSICAL & LIFESTYLE NOTES (COORDINATED CARE) ── */}
                <section className="mb-8">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-4">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                            <FaCalendarAlt className="text-indigo-600" /> 3. Patient Self-Reported Context (Optional &bull; Coordinated Physical-Mental Care)
                        </h2>
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                            Self-Reported &bull; Unverified
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Sleep Patterns &amp; Disruptions</label>
                            <textarea
                                rows={2}
                                value={sleepNotes}
                                onChange={(e) => setSleepNotes(e.target.value)}
                                placeholder="e.g. Difficulty falling asleep, averaging 5 hours/night during exams"
                                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 outline-none focus:border-indigo-500 print:bg-transparent print:border-none print:p-0"
                            />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Physical Pain or Somatic Symptoms</label>
                            <textarea
                                rows={2}
                                value={painNotes}
                                onChange={(e) => setPainNotes(e.target.value)}
                                placeholder="e.g. Tension headaches, neck stiffness, stomach acidity"
                                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 outline-none focus:border-indigo-500 print:bg-transparent print:border-none print:p-0"
                            />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Chronic Conditions / Allergies</label>
                            <textarea
                                rows={2}
                                value={chronicConditions}
                                onChange={(e) => setChronicConditions(e.target.value)}
                                placeholder="e.g. Mild asthma, seasonal allergies, migraine history"
                                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 outline-none focus:border-indigo-500 print:bg-transparent print:border-none print:p-0"
                            />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Current Medications / Supplements</label>
                            <textarea
                                rows={2}
                                value={medications}
                                onChange={(e) => setMedications(e.target.value)}
                                placeholder="e.g. Vitamin D3, Melatonin as needed, Inhaler"
                                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 outline-none focus:border-indigo-500 print:bg-transparent print:border-none print:p-0"
                            />
                        </div>
                    </div>
                </section>

                {/* Footer Disclaimer */}
                <div className="mt-8 pt-6 border-t border-slate-200 text-center text-slate-500 text-[11px] leading-relaxed">
                    <p className="font-semibold text-slate-700">
                        {data?.disclaimer || 'Screening results, not a diagnosis. Prepared by the user from the Sukrit app for their clinician.'}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                        Sukrit Mental Wellbeing Platform &bull; Abu Dhabi Healthcare Compliance &bull; Data Governance Verifiable Audit ID: {user?._id?.toString()?.slice(-8)}
                    </p>
                </div>
            </div>
        </div>
    );
}
