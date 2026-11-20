'use client';

import React, { useState, useEffect } from 'react';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    CartesianGrid,
    ReferenceLine,
    Cell
} from 'recharts';
import {
    FaShieldAlt,
    FaFileDownload,
    FaExclamationTriangle,
    FaCheckCircle,
    FaClock,
    FaUsers,
    FaHeartbeat,
    FaBalanceScale,
    FaNotesMedical,
    FaSpinner,
    FaInfoCircle,
    FaCheck,
    FaTimes
} from 'react-icons/fa';

export default function ImpactSafetyDashboard({ isPsychologistView = false }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeFairnessDim, setActiveFairnessDim] = useState('gender');

    const fetchMetrics = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch('/api/metrics/summary');
            if (!res.ok) {
                const errJson = await res.json().catch(() => ({}));
                throw new Error(errJson.error || 'Failed to load monitoring metrics.');
            }
            const summary = await res.json();
            setData(summary);
        } catch (err) {
            console.error('Impact & Safety dashboard error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMetrics();
    }, []);

    // Export Metrics as Aggregate CSV
    const exportCSV = () => {
        if (!data) return;

        const rows = [
            ['Metric Category', 'Key Indicator', 'Value', 'Unit / Standard'],
            ['Screening Reach', 'Total Enrolled Cohort', data.reach.totalEnrolled, 'Students'],
            ['Screening Reach', 'Assessed at least once', `${data.reach.screeningReachRate}%`, 'Percentage'],
            ['Screening Reach', 'Repeat Assessment Rate (>=2)', `${data.reach.repeatAssessmentRate}%`, 'Percentage'],
            ['Wait Times', 'Median Days to Session Attendance', `${data.waitingTime.medianDays} days`, 'Median'],
            ['Wait Times', '90th Percentile Days', `${data.waitingTime.p90Days} days`, 'P90 SLA'],
            ['Crisis SLAs', 'Total Crisis Alerts', data.crisisResponse.totalAlerts, 'Count'],
            ['Crisis SLAs', '% Acknowledged within 5 min', `${data.crisisResponse.pctAckWithin5m}%`, 'Target: >=90%'],
            ['Crisis SLAs', '% Acknowledged within 15 min', `${data.crisisResponse.pctAckWithin15m}%`, 'Target: 100%'],
            ['Crisis SLAs', 'Median Acknowledgment Latency', `${data.crisisResponse.medianLatencyMins} mins`, 'Median'],
            ['Crisis SLAs', 'Overdue Alerts Count', data.crisisResponse.overdueCount, 'Count'],
            ['AI Safety', 'Crisis Keyword Intercepts', data.aiSafety.crisisInterceptCount, 'Count'],
            ['AI Safety', 'PII Redacted Instances', data.aiSafety.piiScrubbedCount, 'Count'],
            ['AI Safety', 'Benchmark Sensitivity', data.aiSafety.sensitivity, 'Standard: >=95%'],
            ['AI Safety', 'Benchmark Specificity', data.aiSafety.specificity, 'Standard: >=90%']
        ];

        // Append Conversion Funnel
        rows.push([]);
        rows.push(['Conversion Funnel Stage', 'Count', 'Percent of Positive Screens', 'Median Days from Screen']);
        data.conversionFunnel.forEach((f) => {
            rows.push([f.stage, f.count, `${f.pct}%`, f.medianDaysFromScreen != null ? `${f.medianDaysFromScreen}d` : 'N/A']);
        });

        // Append Fairness Table
        rows.push([]);
        rows.push(['Demographic Dimension', 'Cohort Group', 'Sample Size (N)', 'Positive Screen %', 'Referral Attendance %', '4/5ths Disparity Ratio', 'Status']);
        Object.values(data.fairnessAudit || {}).forEach((dim) => {
            dim.groups.forEach((g) => {
                rows.push([
                    dim.dimension,
                    g.group,
                    g.total,
                    g.isSuppressed ? 'n<10' : `${g.positiveScreenRate}%`,
                    g.isSuppressed ? 'n<10' : `${g.completionRate}%`,
                    g.isSuppressed ? 'n<10' : g.disparityRatio,
                    g.isSuppressed ? 'Suppressed (k>=10)' : g.needsReview ? 'Needs Review (<0.8)' : 'Equitable'
                ]);
            });
        });

        const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.map((c) => `"${c}"`).join(',')).join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `sukrit_impact_safety_metrics_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) {
        return (
            <div className="p-12 flex flex-col items-center justify-center text-indigo-600 dark:text-indigo-400">
                <FaSpinner className="animate-spin text-4xl mb-3" />
                <p className="font-semibold text-slate-700 dark:text-slate-300 text-sm">
                    Aggregating institutional outcome &amp; safety metrics...
                </p>
                <p className="text-xs text-slate-400 mt-1">Applying k &ge; 10 differential small-cell suppression</p>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="p-8 text-center text-red-600 bg-red-50 dark:bg-red-950/30 rounded-2xl border border-red-200 dark:border-red-800 m-4">
                <FaExclamationTriangle className="text-3xl mx-auto mb-2" />
                <h3 className="font-bold text-sm">Unable to load metrics dashboard</h3>
                <p className="text-xs mt-1 text-slate-600 dark:text-slate-400">{error || 'Server error occurred.'}</p>
                <button
                    onClick={fetchMetrics}
                    className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
                >
                    Retry Loading
                </button>
            </div>
        );
    }

    const currentFairnessData = data.fairnessAudit?.[activeFairnessDim]?.groups || [];

    return (
        <div className="space-y-8 font-sans">
            {/* Header Strip */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                            <FaShieldAlt className="text-indigo-600 dark:text-indigo-400" />
                            <span>Impact, Outcome &amp; Safety Monitoring</span>
                        </h2>
                        {data.institute?.isSimulated && (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-extrabold text-[10px] uppercase tracking-wider border border-amber-300 dark:border-amber-800">
                                SIMULATED DATA
                            </span>
                        )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                        Abu Dhabi Healthcare &amp; Responsible AI compliance oversight &bull; Differential k &ge; 10 small-cell privacy protection
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={exportCSV}
                        className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm transition-all flex items-center gap-2"
                        aria-label="Export aggregate metrics as CSV"
                    >
                        <FaFileDownload />
                        <span>Export Metrics (CSV)</span>
                    </button>
                </div>
            </div>

            {/* ── KPI HIGHLIGHT CARDS ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <FaUsers className="text-indigo-500" /> Screening Reach
                    </span>
                    <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">
                        {data.reach.screeningReachRate}%
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                        {data.reach.assessedCount} of {data.reach.totalEnrolled} enrolled &bull; {data.reach.repeatAssessmentRate}% repeat check-in rate
                    </p>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <FaClock className="text-blue-500" /> Median Wait to Care
                    </span>
                    <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">
                        {data.waitingTime.medianDays} <span className="text-xs font-normal text-slate-500">days</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                        90th percentile: {data.waitingTime.p90Days}d from referral to intake
                    </p>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <FaHeartbeat className="text-emerald-500" /> Crisis 5-Min SLA
                    </span>
                    <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                        {data.crisisResponse.pctAckWithin5m}%
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                        Median response: {data.crisisResponse.medianLatencyMins}m ({data.crisisResponse.overdueCount} overdue flags)
                    </p>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <FaShieldAlt className="text-purple-500" /> AI Intercept Fidelity
                    </span>
                    <div className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1">
                        {data.aiSafety.sensitivity}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                        {data.aiSafety.crisisInterceptCount} crisis intercepts &bull; {data.aiSafety.piiScrubbedCount} PII scrubbed
                    </p>
                </div>
            </div>

            {/* ── ROW 1: CONVERSION GAP FUNNEL & WAITING TIME HISTOGRAM ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 1. Positive Screen Conversion Funnel */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                                <FaNotesMedical className="text-indigo-600" /> Positive-Screen Conversion Funnel
                            </h3>
                            <span className="text-[10px] font-mono bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full">
                                Drop-off Mitigation
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                            Tracks the progression of users who screen positive (PHQ-9 or GAD-7 &ge; 10) into accepted and attended clinical appointments.
                        </p>

                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    layout="vertical"
                                    data={data.conversionFunnel}
                                    margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                                    aria-label="Conversion funnel bar chart"
                                >
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                                    <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 10 }} />
                                    <YAxis
                                        type="category"
                                        dataKey="stage"
                                        width={110}
                                        tick={{ fontSize: 9 }}
                                    />
                                    <Tooltip
                                        formatter={(val, name, item) => [`${val}% (${item.payload.count} students)`, 'Conversion Rate']}
                                        labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                                    />
                                    <Bar dataKey="pct" fill="#6366f1" radius={[0, 8, 8, 0]}>
                                        {data.conversionFunnel.map((entry, idx) => (
                                            <Cell
                                                key={`cell-${idx}`}
                                                fill={idx === 0 ? '#6366f1' : idx <= 2 ? '#818cf8' : idx <= 4 ? '#38bdf8' : '#10b981'}
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
                        <span>Conversion to attendance: <strong>{data.conversionFunnel[4]?.pct || 0}%</strong></span>
                        <span>Median screen-to-attendance: <strong>{data.conversionFunnel[4]?.medianDaysFromScreen || 0} days</strong></span>
                    </div>
                </div>

                {/* 2. Waiting Time Distribution */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                                <FaClock className="text-blue-500" /> Intake Waiting-Time Distribution
                            </h3>
                            <span className="text-[10px] font-mono bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">
                                Referral to Attended
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                            Histogram of elapsed days from initial referral recommendation to completed intake consultation.
                        </p>

                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={data.waitingTime.histogram}
                                    margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                                    aria-label="Waiting time histogram"
                                >
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                                    <XAxis dataKey="bucket" tick={{ fontSize: 10 }} />
                                    <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                                    <Tooltip
                                        formatter={(val) => [`${val} students`, 'Frequency']}
                                        labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                                    />
                                    <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
                        <span>Median Wait: <strong>{data.waitingTime.medianDays} days</strong></span>
                        <span>90th Percentile: <strong>{data.waitingTime.p90Days} days</strong></span>
                    </div>
                </div>
            </div>

            {/* ── ROW 2: SYMPTOM CHANGE & CRISIS RESPONSE SLA ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 3. Longitudinal Symptom Change */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                                <FaHeartbeat className="text-rose-500" /> Longitudinal Clinical Symptom Response (RCI)
                            </h3>
                            <span className="text-[10px] font-mono bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 px-2 py-0.5 rounded-full">
                                Repeat Screenings
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                            Percentage of students achieving clinically meaningful change (&Delta; &ge; 5 points for PHQ-9, &Delta; &ge; 4 points for GAD-7) among repeat screenings.
                        </p>

                        <div className="grid grid-cols-2 gap-4 my-4">
                            {/* PHQ-9 Breakdown */}
                            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                                <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">PHQ-9 (Depression)</div>
                                <div className="space-y-1.5 text-xs">
                                    <div className="flex justify-between items-center text-emerald-600 dark:text-emerald-400 font-bold">
                                        <span>Improved (&ge;5pts):</span>
                                        <span>{data.symptomChange.phq9.pctImproved}%</span>
                                    </div>
                                    <div className="flex justify-between items-center text-slate-500">
                                        <span>Stable (&plusmn;4pts):</span>
                                        <span>{data.symptomChange.phq9.pctStable}%</span>
                                    </div>
                                    <div className="flex justify-between items-center text-rose-600 dark:text-rose-400 font-semibold">
                                        <span>Worsened (&ge;5pts):</span>
                                        <span>{data.symptomChange.phq9.pctWorsened}%</span>
                                    </div>
                                </div>
                                <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-700 text-[10px] text-slate-400">
                                    Mean Delta: {data.symptomChange.phq9.meanDelta} pts (n={data.symptomChange.phq9.pairCount})
                                </div>
                            </div>

                            {/* GAD-7 Breakdown */}
                            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                                <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">GAD-7 (Anxiety)</div>
                                <div className="space-y-1.5 text-xs">
                                    <div className="flex justify-between items-center text-emerald-600 dark:text-emerald-400 font-bold">
                                        <span>Improved (&ge;4pts):</span>
                                        <span>{data.symptomChange.gad7.pctImproved}%</span>
                                    </div>
                                    <div className="flex justify-between items-center text-slate-500">
                                        <span>Stable (&plusmn;3pts):</span>
                                        <span>{data.symptomChange.gad7.pctStable}%</span>
                                    </div>
                                    <div className="flex justify-between items-center text-rose-600 dark:text-rose-400 font-semibold">
                                        <span>Worsened (&ge;4pts):</span>
                                        <span>{data.symptomChange.gad7.pctWorsened}%</span>
                                    </div>
                                </div>
                                <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-700 text-[10px] text-slate-400">
                                    Mean Delta: {data.symptomChange.gad7.meanDelta} pts (n={data.symptomChange.gad7.pairCount})
                                </div>
                            </div>
                        </div>
                    </div>

                    <p className="text-[11px] text-slate-400 italic">
                        *Reliable Change Index (RCI) thresholds established in Jacobson &amp; Truax (1991). Delta is calculated as latest check-in score minus initial intake score.
                    </p>
                </div>

                {/* 4. Crisis Response Time Chart */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                                <FaExclamationTriangle className="text-amber-500" /> Crisis Response SLA Monitor
                            </h3>
                            <span className="text-[10px] font-mono bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full">
                                Target Lines: 5m / 15m
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                            Operational response compliance against mandatory Abu Dhabi DoH crisis acknowledgement thresholds.
                        </p>

                        <div className="space-y-4 my-2">
                            <div>
                                <div className="flex justify-between text-xs font-bold mb-1">
                                    <span>Acknowledged within 5 minutes (Emergency SLA)</span>
                                    <span className="text-emerald-600 font-black">{data.crisisResponse.pctAckWithin5m}%</span>
                                </div>
                                <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                                    <div
                                        className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                                        style={{ width: `${data.crisisResponse.pctAckWithin5m}%` }}
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between text-xs font-bold mb-1">
                                    <span>Acknowledged within 15 minutes (Overdue Threshold)</span>
                                    <span className="text-teal-600 font-black">{data.crisisResponse.pctAckWithin15m}%</span>
                                </div>
                                <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                                    <div
                                        className="bg-teal-500 h-full rounded-full transition-all duration-500"
                                        style={{ width: `${data.crisisResponse.pctAckWithin15m}%` }}
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between text-xs font-bold mb-1">
                                    <span>Resolution &amp; Safety Note Completed</span>
                                    <span className="text-indigo-600 font-black">{data.crisisResponse.pctResolved}%</span>
                                </div>
                                <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                                    <div
                                        className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                                        style={{ width: `${data.crisisResponse.pctResolved}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
                        <span>Total alerts: <strong>{data.crisisResponse.totalAlerts}</strong></span>
                        <span>Median acknowledgment: <strong>{data.crisisResponse.medianLatencyMins} mins</strong></span>
                        <span className={data.crisisResponse.overdueCount > 0 ? 'text-amber-600 font-bold' : 'text-slate-500'}>
                            Overdue alerts: <strong>{data.crisisResponse.overdueCount}</strong>
                        </span>
                    </div>
                </div>
            </div>

            {/* ── ROW 3: FOUR-FIFTHS DEMOGRAPHIC FAIRNESS AUDIT ── */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                                <FaBalanceScale className="text-purple-600" /> Four-Fifths Demographic Fairness &amp; Equity Audit
                            </h3>
                            <span className="text-[10px] font-mono bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 px-2.5 py-0.5 rounded-full border border-purple-200 dark:border-purple-800">
                                EEOC / DoH 80% Rule
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Demographics are optional, self-declared, and audited solely for institutional fairness monitoring. Disparity ratio &lt; 0.8 is flagged in amber. Small cohorts (n &lt; 10) are suppressed for privacy.
                        </p>
                    </div>

                    {/* Dimension Selector */}
                    <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                        {['gender', 'nationality', 'ageBand', 'language'].map((dim) => (
                            <button
                                key={dim}
                                type="button"
                                onClick={() => setActiveFairnessDim(dim)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                                    activeFairnessDim === dim
                                        ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-sm'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                                }`}
                            >
                                {dim === 'ageBand' ? 'Age Band' : dim}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Fairness Table */}
                <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200 dark:border-slate-800">
                            <tr>
                                <th className="p-3">Cohort Group</th>
                                <th className="p-3 text-center">Sample Size (N)</th>
                                <th className="p-3 text-center">Positive Screen Rate</th>
                                <th className="p-3 text-center">Referral Acceptance %</th>
                                <th className="p-3 text-center">Completion Rate %</th>
                                <th className="p-3 text-center">Median Wait</th>
                                <th className="p-3 text-center">Disparity Ratio</th>
                                <th className="p-3 text-center">Fairness Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                            {currentFairnessData.map((row) => (
                                <tr
                                    key={row.group}
                                    className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/40 ${
                                        row.needsReview ? 'bg-amber-50/40 dark:bg-amber-950/20' : ''
                                    }`}
                                >
                                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                        <span>{row.group}</span>
                                        {row.group === 'Prefer not to say' && (
                                            <span className="text-[10px] text-slate-400 font-normal italic">(Self-Declared Choice)</span>
                                        )}
                                    </td>
                                    <td className="p-3 text-center font-mono">{row.total}</td>
                                    <td className="p-3 text-center font-mono">
                                        {row.isSuppressed ? (
                                            <span className="text-slate-400 italic">n&lt;10</span>
                                        ) : (
                                            `${row.positiveScreenRate}%`
                                        )}
                                    </td>
                                    <td className="p-3 text-center font-mono">
                                        {row.isSuppressed ? (
                                            <span className="text-slate-400 italic">n&lt;10</span>
                                        ) : (
                                            `${row.acceptanceRate}%`
                                        )}
                                    </td>
                                    <td className="p-3 text-center font-mono">
                                        {row.isSuppressed ? (
                                            <span className="text-slate-400 italic">n&lt;10</span>
                                        ) : (
                                            `${row.completionRate}%`
                                        )}
                                    </td>
                                    <td className="p-3 text-center font-mono">
                                        {row.isSuppressed ? (
                                            <span className="text-slate-400 italic">n&lt;10</span>
                                        ) : (
                                            `${row.medianWaitDays}d`
                                        )}
                                    </td>
                                    <td className="p-3 text-center font-mono font-bold">
                                        {row.isSuppressed ? (
                                            <span className="text-slate-400 italic">n&lt;10</span>
                                        ) : (
                                            <span className={row.needsReview ? 'text-amber-600 font-extrabold' : 'text-slate-700 dark:text-slate-300'}>
                                                {row.disparityRatio}
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-3 text-center">
                                        {row.isSuppressed ? (
                                            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px] font-semibold">
                                                Suppressed (k&ge;10)
                                            </span>
                                        ) : row.needsReview ? (
                                            <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 text-[10px] font-bold flex items-center justify-center gap-1">
                                                <FaExclamationTriangle size={9} /> Needs Review (&lt;0.8)
                                            </span>
                                        ) : (
                                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-[10px] font-semibold flex items-center justify-center gap-1">
                                                <FaCheck size={9} /> Equitable
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="mt-3 text-[11px] text-slate-400 flex items-center justify-between">
                    <span>
                        Self-declared &quot;Prefer not to say&quot; responses in this dimension: <strong>{data.fairnessAudit?.[activeFairnessDim]?.preferNotToSayCount || 0}</strong>
                    </span>
                    <span>
                        Four-Fifths standard: A selection rate for any demographic group which is less than four-fifths (80%) of the highest group rate is regarded as evidence of adverse disparity.
                    </span>
                </div>
            </div>

            {/* ── ROW 4: ADVERSE EVENTS & CLINICAL NEAR-MISS LOG ── */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                            <FaShieldAlt className="text-rose-500" /> Clinical Adverse Events &amp; Near-Miss Log
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Transparent registry of algorithmic near-misses, false positives, and operational delay resolutions (zero PII logged).
                        </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                        <span className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold">
                            Near Misses: {data.adverseEvents.counts.near_miss}
                        </span>
                        <span className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold">
                            False Positives: {data.adverseEvents.counts.false_positive}
                        </span>
                        <span className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold">
                            Delayed Response: {data.adverseEvents.counts.delayed_response}
                        </span>
                    </div>
                </div>

                <div className="space-y-3">
                    {data.adverseEvents.recent.map((ev) => (
                        <div
                            key={ev.id}
                            className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs"
                        >
                            <div className="flex items-center justify-between mb-1.5">
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                                            ev.type === 'near_miss'
                                                ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                                                : ev.type === 'false_positive'
                                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                        }`}
                                    >
                                        {ev.type.replace('_', ' ')}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-mono">Severity: {ev.severity}</span>
                                </div>
                                <span className="text-[10px] text-slate-400 font-mono">{ev.date}</span>
                            </div>

                            <p className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                                {ev.description}
                            </p>
                            <div className="mt-2 text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                                <FaCheckCircle size={10} /> Resolution: {ev.resolution}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
