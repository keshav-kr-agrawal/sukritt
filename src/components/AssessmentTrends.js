'use client';

import React, { useState, useMemo } from 'react';
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ReferenceArea,
} from 'recharts';
import { FaCalendarAlt, FaChartLine, FaInfoCircle, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import { INSTRUMENTS, calculateMeaningfulChange } from '@/lib/instruments';

const BAND_AREAS = {
    'PHQ-9': [
        { y1: 0, y2: 4, label: 'Minimal (0-4)', color: '#22c55e', fill: '#22c55e' },
        { y1: 5, y2: 9, label: 'Mild (5-9)', color: '#84cc16', fill: '#84cc16' },
        { y1: 10, y2: 14, label: 'Moderate (10-14)', color: '#eab308', fill: '#eab308' },
        { y1: 15, y2: 19, label: 'Mod. Severe (15-19)', color: '#f97316', fill: '#f97316' },
        { y1: 20, y2: 27, label: 'Severe (20-27)', color: '#ef4444', fill: '#ef4444' },
    ],
    'GAD-7': [
        { y1: 0, y2: 4, label: 'Minimal (0-4)', color: '#22c55e', fill: '#22c55e' },
        { y1: 5, y2: 9, label: 'Mild (5-9)', color: '#84cc16', fill: '#84cc16' },
        { y1: 10, y2: 14, label: 'Moderate (10-14)', color: '#eab308', fill: '#eab308' },
        { y1: 15, y2: 21, label: 'Severe (15-21)', color: '#ef4444', fill: '#ef4444' },
    ],
    'WHO-5': [
        { y1: 0, y2: 50, label: 'Low Wellbeing (0-50%)', color: '#ef4444', fill: '#ef4444' },
        { y1: 51, y2: 70, label: 'Moderate (51-70%)', color: '#eab308', fill: '#eab308' },
        { y1: 71, y2: 100, label: 'Optimal (71-100%)', color: '#22c55e', fill: '#22c55e' },
    ],
};

const INSTRUMENT_DOMAINS = {
    'PHQ-9': [0, 27],
    'GAD-7': [0, 21],
    'WHO-5': [0, 100],
};

export default function AssessmentTrends({ history = [], onTakeAssessment }) {
    const [selectedInstrument, setSelectedInstrument] = useState('PHQ-9');

    // Filter history for selected instrument
    const filteredHistory = useMemo(() => {
        return (history || [])
            .filter((item) => item.instrument === selectedInstrument)
            .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }, [history, selectedInstrument]);

    const latest = filteredHistory[filteredHistory.length - 1];
    const previous = filteredHistory.length > 1 ? filteredHistory[filteredHistory.length - 2] : null;

    // Calculate clinical meaningful change between latest and previous
    const meaningfulChange = useMemo(() => {
        if (!previous || !latest) return null;
        return calculateMeaningfulChange(selectedInstrument, previous, latest);
    }, [selectedInstrument, previous, latest]);

    // Format chart data points
    const chartData = useMemo(() => {
        return filteredHistory.map((item, idx) => {
            const d = new Date(item.createdAt);
            const dateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            return {
                id: item._id || idx,
                date: dateLabel,
                fullDate: d.toLocaleDateString(),
                score: item.totalScore,
                bandLabel: item.band?.label || '',
                bandColor: item.band?.color || '#3b82f6',
            };
        });
    }, [filteredHistory]);

    // Calculate days since last assessment
    const retakeInfo = useMemo(() => {
        if (!latest) {
            return { daysAgo: null, isOverdue: false, text: 'No assessment taken yet' };
        }
        const diffMs = Date.now() - new Date(latest.createdAt).getTime();
        const daysAgo = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const isOverdue = daysAgo >= 14;
        return {
            daysAgo,
            isOverdue,
            text: daysAgo === 0 ? 'Assessed today' : `Last assessed ${daysAgo} day${daysAgo === 1 ? '' : 's'} ago`,
        };
    }, [latest]);

    const bandAreas = BAND_AREAS[selectedInstrument] || [];
    const yDomain = INSTRUMENT_DOMAINS[selectedInstrument] || [0, 27];

    return (
        <div className="space-y-6">
            {/* Header with Instrument Selector & Retake Reminder Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 2-Week Retake Card */}
                <div className={`p-5 rounded-2xl border ${
                    retakeInfo.isOverdue
                        ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                } flex flex-col justify-between`}>
                    <div>
                        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                            <span>Assessment Cadence</span>
                            <FaCalendarAlt className="w-3.5 h-3.5" />
                        </div>
                        <p className="mt-2 text-base font-bold text-slate-800 dark:text-slate-100">
                            {retakeInfo.text}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Clinical best practice recommends retaking validated screenings every 2 weeks to track meaningful changes.
                        </p>
                    </div>
                    {onTakeAssessment && (
                        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                            <span className="text-xs text-slate-500">Ready to update?</span>
                            <button
                                onClick={() => onTakeAssessment(selectedInstrument)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow transition-all"
                            >
                                Start Assessment
                            </button>
                        </div>
                    )}
                </div>

                {/* Instrument Switcher Tabs */}
                <div className="md:col-span-2 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Select Validated Instrument
                            </span>
                            <span className="text-xs text-slate-400">Screening only</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            {Object.keys(INSTRUMENTS).map((instId) => {
                                const isSelected = selectedInstrument === instId;
                                const instConfig = INSTRUMENTS[instId];
                                return (
                                    <button
                                        key={instId}
                                        type="button"
                                        onClick={() => setSelectedInstrument(instId)}
                                        className={`p-3 rounded-xl border text-left transition-all ${
                                            isSelected
                                                ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200 shadow-sm'
                                                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 text-slate-600 dark:text-slate-400'
                                        }`}
                                    >
                                        <div className="font-bold text-sm">{instId}</div>
                                        <div className="text-xs opacity-80 truncate">{instConfig.name}</div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Meaningful Change Banner */}
                    {meaningfulChange && (
                        <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                            {meaningfulChange.isMeaningful ? (
                                <FaCheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                            ) : (
                                <FaInfoCircle className="w-4 h-4 text-slate-400 flex-shrink-0" />
                            )}
                            <span>{meaningfulChange.text}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Time Series Chart */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-2">
                    <div>
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                            <FaChartLine className="text-indigo-600 dark:text-indigo-400" />
                            <span>{selectedInstrument} Longitudinal History</span>
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Standard clinical bands shaded across time. Meaningful change threshold: &ge;
                            {INSTRUMENTS[selectedInstrument]?.meaningfulChangeThreshold}{selectedInstrument === 'WHO-5' ? '%' : ' pts'}.
                        </p>
                    </div>

                    {latest && (
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500">Latest Band:</span>
                            <span
                                className="px-2.5 py-1 rounded-full text-xs font-semibold text-white"
                                style={{ backgroundColor: latest.band?.color || '#3b82f6' }}
                            >
                                {latest.band?.label} ({latest.totalScore}{selectedInstrument === 'WHO-5' ? '%' : ''})
                            </span>
                        </div>
                    )}
                </div>

                {chartData.length === 0 ? (
                    <div className="py-16 text-center">
                        <FaInfoCircle className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            No {selectedInstrument} submissions recorded yet.
                        </p>
                        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                            Complete your initial questionnaire to establish a validated wellbeing baseline.
                        </p>
                        {onTakeAssessment && (
                            <button
                                onClick={() => onTakeAssessment(selectedInstrument)}
                                className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-all"
                            >
                                Take {selectedInstrument} Screening
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="pt-6 h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData} margin={{ top: 10, right: 30, left: -10, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />

                                {/* Clinical Band Reference Areas */}
                                {bandAreas.map((band, idx) => (
                                    <ReferenceArea
                                        key={idx}
                                        y1={band.y1}
                                        y2={band.y2}
                                        fill={band.fill}
                                        fillOpacity={0.06}
                                        stroke={band.color}
                                        strokeOpacity={0.2}
                                        strokeDasharray="2 2"
                                    />
                                ))}

                                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                                <YAxis domain={yDomain} stroke="#94a3b8" fontSize={11} />
                                <Tooltip
                                    content={({ active, payload }) => {
                                        if (active && payload && payload.length) {
                                            const item = payload[0].payload;
                                            return (
                                                <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl text-xs space-y-1 border border-slate-700">
                                                    <p className="font-bold text-slate-300">{item.fullDate}</p>
                                                    <p className="text-sm font-semibold">
                                                        Score: <span className="text-indigo-400">{item.score}</span>
                                                    </p>
                                                    <p style={{ color: item.bandColor }} className="font-medium">
                                                        {item.bandLabel}
                                                    </p>
                                                </div>
                                            );
                                        }
                                        return null;
                                    }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="score"
                                    stroke="#6366f1"
                                    strokeWidth={3}
                                    dot={{ r: 5, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }}
                                    activeDot={{ r: 7 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>

            {/* Explainable Insights: Top 3 Drivers of Latest Result */}
            {latest && latest.drivers && latest.drivers.length > 0 && (
                <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                        <FaExclamationTriangle className="text-amber-500" />
                        <span>Key Symptoms &amp; Wellbeing Drivers (Latest Submission)</span>
                    </h4>
                    <div className="grid gap-3 sm:grid-cols-3">
                        {latest.drivers.map((driver, idx) => (
                            <div
                                key={idx}
                                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60"
                            >
                                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                                    <span>Factor {idx + 1}</span>
                                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                                        Score: {driver.value}
                                    </span>
                                </div>
                                <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                                    {driver.text}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
