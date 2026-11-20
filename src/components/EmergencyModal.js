'use client';

import React from 'react';
import { FaPhoneAlt, FaComments, FaTimes, FaShieldAlt, FaHeart } from 'react-icons/fa';
import { EMERGENCY_CONTACTS, EMERGENCY_GUIDANCE } from '@/lib/emergency';

export default function EmergencyModal({ isOpen, onClose, onOpenCounselorChat }) {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="emergency-modal-title"
        >
            <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-rose-200 dark:border-rose-900/50 overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200">
                {/* Header banner */}
                <div className="bg-gradient-to-r from-rose-500 via-rose-600 to-amber-600 px-6 py-8 text-white text-center relative">
                    <button
                        onClick={onClose}
                        aria-label="Close emergency panel"
                        className="absolute top-4 right-4 p-2 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors"
                    >
                        <FaTimes className="w-5 h-5" />
                    </button>

                    <div className="inline-flex p-3 bg-white/20 rounded-full mb-3 backdrop-blur-sm">
                        <FaHeart className="w-8 h-8 text-rose-100 animate-pulse" />
                    </div>
                    <h2 id="emergency-modal-title" className="text-2xl md:text-3xl font-bold tracking-tight">
                        {EMERGENCY_GUIDANCE.title}
                    </h2>
                    <p className="mt-2 text-sm md:text-base text-rose-100 max-w-lg mx-auto">
                        {EMERGENCY_GUIDANCE.subtitle}
                    </p>
                </div>

                {/* Counselor Notice */}
                <div className="bg-rose-50 dark:bg-rose-950/40 border-b border-rose-100 dark:border-rose-900/40 px-6 py-4 flex items-center gap-3 text-rose-800 dark:text-rose-200">
                    <FaShieldAlt className="w-5 h-5 flex-shrink-0 text-rose-600 dark:text-rose-400" />
                    <p className="text-sm font-medium">
                        {EMERGENCY_GUIDANCE.counselorNotice}
                    </p>
                </div>

                {/* Body content */}
                <div className="p-6 md:p-8 space-y-6">
                    <div>
                        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                            Direct UAE Support Helplines
                        </h3>
                        <div className="grid gap-3 sm:grid-cols-2">
                            {EMERGENCY_CONTACTS.map((contact, idx) => (
                                <a
                                    key={idx}
                                    href={contact.number === 'TODO_VERIFY' ? '#emergency-verify' : `tel:${contact.number}`}
                                    className="flex flex-col justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-rose-400 dark:hover:border-rose-600 bg-slate-50 dark:bg-slate-800/50 hover:bg-rose-50/50 dark:hover:bg-rose-950/20 transition-all group"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300">
                                                {contact.category === 'emergency' ? 'Emergency' : 'Support Line'}
                                            </span>
                                            <FaPhoneAlt className="w-3.5 h-3.5 text-slate-400 group-hover:text-rose-500 transition-colors" />
                                        </div>
                                        <h4 className="mt-2 font-semibold text-slate-900 dark:text-slate-100 text-sm">
                                            {contact.label}
                                        </h4>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                            {contact.note}
                                        </p>
                                    </div>
                                    <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                                        <span className="text-xs font-mono font-medium text-rose-600 dark:text-rose-400">
                                            {contact.number}
                                        </span>
                                        <span className="text-xs text-slate-500 group-hover:underline">
                                            Tap to call &rarr;
                                        </span>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-2 flex flex-col sm:flex-row gap-3">
                        {onOpenCounselorChat && (
                            <button
                                type="button"
                                onClick={() => {
                                    onClose();
                                    onOpenCounselorChat();
                                }}
                                className="flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white font-medium shadow-lg shadow-rose-500/20 transition-all"
                            >
                                <FaComments className="w-4 h-4" />
                                <span>Talk to a Counsellor Now</span>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium transition-colors text-center"
                        >
                            Continue to Portal
                        </button>
                    </div>

                    <p className="text-xs text-center text-slate-400 dark:text-slate-500">
                        Sukrit provides screening and connection tools, not emergency medical diagnosis. If in immediate danger, please dial local emergency services.
                    </p>
                </div>
            </div>
        </div>
    );
}
