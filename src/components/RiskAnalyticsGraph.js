"use client";
import { useState, useEffect } from "react";
import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
    ResponsiveContainer, Legend, CartesianGrid
} from "recharts";
import { FaShieldAlt, FaExclamationTriangle, FaSpinner, FaUserGraduate, FaInfoCircle, FaLock } from "react-icons/fa";

const RISK_COLORS = {
    Low:      "#22c55e",   // green-500
    Moderate: "#eab308",   // yellow-500
    High:     "#f97316",   // orange-500
    Crisis:   "#ef4444",   // red-500
};

const DIST_COLORS = ["#6366f1", "#8b5cf6", "#f59e0b", "#f97316", "#ef4444"];

const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const item = payload[0];
    const val = item.value === null || item.payload?.suppressed ? "Hidden (<10)" : `${item.value} students`;
    return (
        <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-lg text-sm">
            <p className="font-bold text-gray-700">{item.name || item.dataKey}</p>
            <p className="text-indigo-600 font-bold">{val}</p>
        </div>
    );
};

export default function RiskAnalyticsGraph({ instituteId }) {
    const [data, setData]       = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError]     = useState("");

    const fetchData = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch('/api/institute/risk-analytics');
            const d   = await res.json();
            if (res.ok) setData(d);
            else setError(d.message || "Failed to load.");
        } catch {
            setError("Network error.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [instituteId]);

    if (loading) return (
        <div className="flex items-center justify-center h-60 text-gray-400">
            <FaSpinner className="animate-spin mr-2" /> Loading privacy-preserved analytics…
        </div>
    );
    if (error) return <div className="text-red-500 text-center py-10">{error}</div>;
    if (!data)  return null;

    // Privacy notice banner
    const privacyNotice = (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3 text-blue-900 text-sm">
            <FaLock className="text-blue-600 mt-0.5 flex-shrink-0" size={16} />
            <div>
                <span className="font-semibold">Privacy & Data Governance Guaranteed:</span> Individual data is never visible to the institution. Groups under 10 are hidden for anonymity (k-anonymity principle).
            </div>
        </div>
    );

    if (data.cohortSuppressed) {
        return (
            <div className="space-y-6">
                {privacyNotice}
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center space-y-3">
                    <FaInfoCircle className="text-amber-500 mx-auto" size={32} />
                    <h4 className="text-base font-bold text-amber-900">Cohort Too Small for Aggregate Reporting</h4>
                    <p className="text-sm text-amber-700 max-w-lg mx-auto">
                        To protect student confidentiality, aggregate mental wellness charts require a minimum of 10 assessed students. Current assessed count is below the privacy threshold.
                    </p>
                    <div className="inline-flex items-center gap-4 bg-white px-4 py-2 rounded-xl border border-amber-200 text-xs font-semibold text-gray-700">
                        <span>Total Students: {data.totalStudents}</span>
                        <span>Assessed: {data.assessedCount}</span>
                    </div>
                </div>
            </div>
        );
    }

    // Prepare pie data (risk levels)
    const pieData = (data.byLevel || [])
        .filter(d => !d.suppressed && d.count > 0)
        .map(d => ({
            name: d._id,
            value: d.count,
            avg: d.avgScore,
        }));

    // Prepare distribution bar data
    const barData = (data.distribution || []).map(d => ({
        range: d.range.replace("-", "–"),
        count: d.suppressed ? 0 : (d.count || 0),
        suppressed: d.suppressed,
    }));

    const coveragePct = data.totalStudents > 0 && typeof data.assessedCount === 'number'
        ? Math.round((data.assessedCount / data.totalStudents) * 100)
        : 0;

    const crisisDisplay = data.crisisSuppressed
        ? "< 10 (Hidden)"
        : (data.crisisCount !== null ? data.crisisCount : "0");

    const highRiskItem = (data.byLevel || []).find(b => b._id === "High");
    const highRiskDisplay = highRiskItem?.suppressed
        ? "< 10 (Hidden)"
        : (highRiskItem?.count ?? 0);

    return (
        <div className="space-y-6">
            {privacyNotice}

            {/* Summary stat cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: "Total Students", value: data.totalStudents, icon: <FaUserGraduate />, color: "indigo" },
                    { label: "Assessed", value: `${data.assessedCount} (${coveragePct}%)`, icon: <FaShieldAlt />, color: "blue" },
                    { label: "Crisis Flags", value: crisisDisplay, icon: <FaExclamationTriangle />, color: data.crisisCount > 0 ? "red" : "green" },
                    { label: "High Risk", value: highRiskDisplay, icon: <FaShieldAlt />, color: "orange" },
                ].map(stat => (
                    <div key={stat.label} className={`bg-${stat.color}-50 border border-${stat.color}-100 rounded-xl p-4`}>
                        <div className={`text-${stat.color}-500 mb-2 text-lg`}>{stat.icon}</div>
                        <div className={`text-2xl font-extrabold text-${stat.color}-700`}>{stat.value}</div>
                        <div className="text-xs text-gray-500 font-medium mt-0.5">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Donut — by risk level */}
                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                    <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <FaShieldAlt className="text-indigo-500" /> Students by Risk Level
                    </h4>
                    {pieData.length === 0 ? (
                        <div className="text-center text-gray-400 py-10 text-sm">
                            No reportable cohorts (groups &lt; 10 are hidden).
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%" cy="50%"
                                    innerRadius={55} outerRadius={85}
                                    paddingAngle={4}
                                    dataKey="value"
                                    label={({ name, value }) => `${name}: ${value}`}
                                    labelLine={false}>
                                    {pieData.map((entry, idx) => (
                                        <Cell key={idx} fill={RISK_COLORS[entry.name] || "#94a3b8"} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                                <Legend iconType="circle" iconSize={10} />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Bar — score distribution */}
                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                    <h4 className="font-bold text-gray-800 mb-4">Score Distribution</h4>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={barData} barSize={32}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                            <XAxis dataKey="range" tick={{ fontSize: 11 }} />
                            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="count" name="Students" radius={[6, 6, 0, 0]}>
                                {barData.map((_, idx) => (
                                    <Cell key={idx} fill={DIST_COLORS[idx]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
