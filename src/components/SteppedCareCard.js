'use client';

import React, { useState, useMemo } from 'react';
import {
    FaHeartbeat,
    FaArrowRight,
    FaCheckCircle,
    FaExclamationCircle,
    FaClock,
    FaSpinner,
    FaMapMarkerAlt,
    FaLanguage,
    FaShieldAlt,
} from 'react-icons/fa';
import { calculateSteppedCare, STEPPED_CARE_DISCLAIMER } from '@/lib/steppedCare';
import { getServicesForTier, DIRECTORY_BADGE } from '@/data/sampleServices';

export default function SteppedCareCard({
    user,
    assessments = [],
    activeReferrals = [],
    hasOpenCrisisAlert = false,
    onReferralCreated,
}) {
    const [requestingServiceId, setRequestingServiceId] = useState(null);
    const [requestNote, setRequestNote] = useState('');
    const [shareConsent, setShareConsent] = useState(Boolean(user?.consent?.shareCareSummary));
    const [genderPreference, setGenderPreference] = useState('No preference');
    const [submitting, setSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    // Organize assessments map for latest & previous
    const { latestMap, previousMap } = useMemo(() => {
        const latest = {};
        const previous = {};
        const byInstrument = {};

        (assessments || []).forEach((a) => {
            if (!byInstrument[a.instrument]) byInstrument[a.instrument] = [];
            byInstrument[a.instrument].push(a);
        });

        Object.keys(byInstrument).forEach((inst) => {
            const sorted = byInstrument[inst].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            latest[inst] = sorted[sorted.length - 1];
            if (sorted.length > 1) {
                previous[inst] = sorted[sorted.length - 2];
            }
        });

        return { latestMap: latest, previousMap: previous };
    }, [assessments]);

    // Calculate stepped care tier
    const steppedCare = useMemo(() => {
        const phq9Latest = latestMap['PHQ-9'];
        const item9Val = phq9Latest ? Number(phq9Latest.item9Value || 0) : 0;

        return calculateSteppedCare({
            latestAssessments: latestMap,
            previousAssessments: previousMap,
            historicalAssessments: assessments,
            item9Value: item9Val,
            hasOpenCrisisAlert,
            role: user?.role || 'student',
            hasActiveReferral: (activeReferrals || []).length > 0,
        });
    }, [latestMap, previousMap, assessments, hasOpenCrisisAlert, user?.role, activeReferrals]);

    // Matched services for this tier, filtered by preferred language and clinician gender preference
    const matchedServices = useMemo(() => {
        const lang = user?.demographics?.language;
        const services = getServicesForTier(steppedCare.tier, {
            language: lang && lang !== 'Prefer not to say' ? lang : 'any',
            genderPreference,
        });
        return services.slice(0, 3);
    }, [steppedCare.tier, user?.demographics?.language, genderPreference]);

    // Active pending or booked referral
    const currentActiveReferral = (activeReferrals || []).find(
        (r) => !['followup_done', 'declined', 'cancelled'].includes(r.status)
    );

    const handleCreateReferral = async (service) => {
        setSubmitting(true);
        setSuccessMessage('');

        try {
            const res = await fetch('/api/referral/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    serviceId: service.id,
                    serviceName: service.name,
                    tier: steppedCare.tier,
                    sharedConsent: shareConsent,
                    clinicianGenderPreference: genderPreference,
                    note: requestNote || `Support requested for ${service.name} (Preference: ${genderPreference})`,
                }),
            });

            const data = await res.json();
            if (res.ok) {
                setSuccessMessage(`Support referral to "${service.name}" created.`);
                setRequestingServiceId(null);
                setRequestNote('');
                if (onReferralCreated) onReferralCreated(data.referral);
            } else {
                alert(data.error || 'Failed to submit referral request.');
            }
        } catch (err) {
            console.error('Referral creation error:', err);
            alert('Network error while requesting support.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-4">
            {/* ── GENTLE NUDGE: ACTIVE REFERRAL NEXT STEP CARD ── */}
            {currentActiveReferral && (
                <div
                    className={`p-5 rounded-2xl border ${
                        currentActiveReferral.isOverdue
                            ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60'
                            : 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50'
                    } flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
                >
                    <div>
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                            <span
                                className={`px-2 py-0.5 rounded-full ${
                                    currentActiveReferral.isOverdue
                                        ? 'bg-rose-600 text-white'
                                        : 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200'
                                }`}
                            >
                                {currentActiveReferral.isOverdue ? 'Action Overdue' : 'Next Step In Progress'}
                            </span>
                            <span className="text-slate-500 font-normal">
                                Service: <strong>{currentActiveReferral.serviceName}</strong>
                            </span>
                        </div>
                        <h4 className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                            {currentActiveReferral.status === 'recommended' && 'Step 1: Confirm and accept your care recommendation.'}
                            {currentActiveReferral.status === 'accepted' && 'Step 2: Campus counseling is scheduling your intake session.'}
                            {currentActiveReferral.status === 'booked' && 'Step 3: Session confirmed. Attend your scheduled consultation.'}
                            {currentActiveReferral.status === 'attended' && 'Step 4: Post-session follow-up review scheduled.'}
                        </h4>
                        {currentActiveReferral.dueAt && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                                <FaClock size={11} />
                                Target date: {new Date(currentActiveReferral.dueAt).toLocaleDateString()}
                            </p>
                        )}
                    </div>

                    {currentActiveReferral.symptomChange && (
                        <div className="text-right sm:border-l sm:pl-4 border-slate-200 dark:border-slate-700">
                            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                                Second-Visit Outcome
                            </span>
                            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                {currentActiveReferral.symptomChange.text}
                            </span>
                        </div>
                    )}
                </div>
            )}

            {/* ── STEPPED CARE PLAN CARD ── */}
            <div className="p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xl flex-shrink-0">
                            <FaHeartbeat />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Algorithmic Stepped-Care Recommender
                            </span>
                            <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100">
                                My Personalized Support Plan
                            </h3>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                            {steppedCare.tierLabel}
                        </span>
                        <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                            {DIRECTORY_BADGE}
                        </span>
                    </div>
                </div>

                {/* Plain-Language Rationales */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                        <FaCheckCircle className="text-indigo-600 dark:text-indigo-400" />
                        Why this recommendation:
                    </h4>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                        {steppedCare.reasons.map((reason, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                                <span className="text-indigo-500 font-bold">&bull;</span>
                                <span>{reason}</span>
                            </li>
                        ))}
                    </ul>
                    <p className="text-[11px] text-slate-400 italic pt-1 border-t border-slate-200/50 dark:border-slate-700/50">
                        {STEPPED_CARE_DISCLAIMER}
                    </p>
                </div>

                {/* Recommended Next Steps */}
                <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Recommended Stepped-Care Actions
                    </h4>
                    <div className="grid gap-2 sm:grid-cols-2 text-xs">
                        {steppedCare.nextSteps.map((stepText, idx) => (
                            <div
                                key={idx}
                                className="p-3 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/60 dark:border-indigo-900/40 text-slate-800 dark:text-slate-200"
                            >
                                <strong>Action {idx + 1}:</strong> {stepText}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Matched Services from Simulated Directory */}
                <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            Matched Abu Dhabi Services (Tier {steppedCare.tier})
                        </h4>
                        <span className="text-[11px] text-slate-400">
                            Urgency: {steppedCare.urgency}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                        <label htmlFor="clinician-gender-filter" className="font-semibold text-slate-700 dark:text-slate-200">
                            Clinician Gender Preference:
                        </label>
                        <select
                            id="clinician-gender-filter"
                            value={genderPreference}
                            onChange={(e) => setGenderPreference(e.target.value)}
                            className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                            aria-label="Filter clinicians by gender preference"
                        >
                            <option value="No preference">No preference</option>
                            <option value="Female clinician">Female clinician</option>
                            <option value="Male clinician">Male clinician</option>
                        </select>
                    </div>

                    <div className="grid gap-3 md:grid-cols-3">
                        {matchedServices.map((service) => {
                            const isSelected = requestingServiceId === service.id;
                            return (
                                <div
                                    key={service.id}
                                    className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                                        isSelected
                                            ? 'border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/40 ring-2 ring-indigo-500/20'
                                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850 hover:border-slate-300'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center justify-between text-[11px] mb-1">
                                            <span className="font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                                                {service.modality === 'tele' ? 'Virtual / Telehealth' : 'In-Person'}
                                            </span>
                                            <span className="text-slate-400 font-mono">
                                                {service.typicalWaitDays === 0 ? 'Immediate' : `${service.typicalWaitDays}d wait`}
                                            </span>
                                        </div>
                                        <h5 className="font-bold text-sm text-slate-900 dark:text-slate-100 mt-2 leading-snug">
                                            {service.name}
                                        </h5>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                                            <FaMapMarkerAlt size={11} className="flex-shrink-0" />
                                            <span>{service.area}</span>
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                                            <FaLanguage size={11} className="flex-shrink-0" />
                                            <span>{service.languages.join(', ')}</span>
                                        </p>
                                        <p className="text-[11px] text-slate-400 mt-2 line-clamp-2">
                                            {service.eligibilityNotes}
                                        </p>
                                    </div>

                                    {/* Action button */}
                                    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                                        {isSelected ? (
                                            <div className="space-y-2">
                                                <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={shareConsent}
                                                        onChange={(e) => setShareConsent(e.target.checked)}
                                                        className="rounded text-indigo-600"
                                                    />
                                                    <span>Share baseline assessment summary with clinic</span>
                                                </label>
                                                <div className="flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setRequestingServiceId(null)}
                                                        className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold"
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={submitting}
                                                        onClick={() => handleCreateReferral(service)}
                                                        className="flex-1 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow transition-all flex items-center justify-center gap-1"
                                                    >
                                                        {submitting ? <FaSpinner className="animate-spin" /> : 'Confirm Request'}
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setRequestingServiceId(service.id)}
                                                className="w-full py-2 px-3 rounded-xl bg-white dark:bg-slate-800 hover:bg-indigo-600 hover:text-white border border-slate-300 dark:border-slate-700 text-indigo-600 dark:text-indigo-300 font-bold text-xs transition-all shadow-sm flex items-center justify-center gap-1.5"
                                            >
                                                <span>Request this support</span>
                                                <FaArrowRight size={10} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {successMessage && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                        <FaCheckCircle className="text-emerald-600" />
                        <span>{successMessage}</span>
                    </div>
                )}
            </div>
        </div>
    );
}
