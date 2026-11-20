"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaUserGraduate, FaIdCard, FaSpinner, FaArrowLeft, FaKey } from "react-icons/fa";
import InstituteSearch from "@/components/InstituteSearch"; 

export default function StudentLogin() {
    const router = useRouter();
    const [formData, setFormData] = useState({ instituteId: '', usn: '', accessCode: '' });
    const [status, setStatus] = useState({ loading: false, error: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.instituteId) {
            setStatus({ loading: false, error: "Please select an institution." });
            return;
        }

        if (!formData.accessCode || formData.accessCode.trim().length === 0) {
            setStatus({ loading: false, error: "Please enter your 8-character student access code." });
            return;
        }

        setStatus({ loading: true, error: '' });

        try {
            const res = await fetch("/api/auth/student-login", {
                method: "POST", 
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });
            
            const data = await res.json();
            
            if (res.ok) {
                // Store non-sensitive display details in localStorage; authentication relies on HTTP-only cookie
                localStorage.setItem("studentUser", JSON.stringify({
                    name: data.user?.name || "Student",
                    role: data.user?.role || "student",
                    usn: data.user?.usn || "",
                }));
                router.push("/student");
            } else {
                setStatus({ loading: false, error: data.message || "Login failed. Check your USN and Access Code." });
            }
        } catch (err) { 
            setStatus({ loading: false, error: "Network error. Please check your connection." }); 
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4 font-sans">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-100 p-8">
                
                <div className="mb-6">
                    <Link href="/" className="text-gray-400 hover:text-blue-600 flex items-center gap-2 text-sm font-medium transition-colors">
                        <FaArrowLeft/> Back to Home
                    </Link>
                </div>
                
                <div className="text-center mb-8">
                     <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 text-blue-600 mb-4 ring-4 ring-blue-50/50 shadow-sm">
                        <FaUserGraduate size={28}/>
                     </div>
                     <h2 className="text-2xl font-bold text-gray-800">Student Portal</h2>
                     <p className="text-sm text-gray-500 mt-2">Log in with your institution-issued Access Code</p>
                </div>

                {status.error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm text-center border border-red-100 font-medium">
                        {status.error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    
                    {/* 1. Institute Search */}
                    <InstituteSearch onSelect={(id) => setFormData({...formData, instituteId: id})} />

                    {/* 2. USN Input */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 tracking-wider">USN / Roll Number</label>
                        <div className="relative">
                            <FaIdCard className="absolute top-4 left-4 text-gray-400"/>
                            <input 
                                className="w-full pl-11 p-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none uppercase font-bold text-gray-700 placeholder-gray-400 transition-all" 
                                placeholder="e.g. 1XY23CS001" 
                                value={formData.usn} 
                                onChange={e => setFormData({...formData, usn: e.target.value})} 
                                required
                            />
                        </div>
                    </div>

                    {/* 3. Access Code Input */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 tracking-wider">Student Access Code</label>
                        <div className="relative">
                            <FaKey className="absolute top-4 left-4 text-gray-400"/>
                            <input 
                                type="password"
                                className="w-full pl-11 p-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none font-mono text-gray-700 placeholder-gray-400 transition-all" 
                                placeholder="8-character access code" 
                                value={formData.accessCode} 
                                onChange={e => setFormData({...formData, accessCode: e.target.value})} 
                                required
                            />
                        </div>
                        <p className="text-xs text-gray-400 mt-1">Obtain your confidential access code from your institution dashboard.</p>
                    </div>

                    <button 
                        disabled={status.loading} 
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all disabled:opacity-70 mt-4 flex justify-center items-center gap-2"
                    >
                        {status.loading ? <FaSpinner className="animate-spin text-xl"/> : "Access Portal"}
                    </button>
                </form>
            </div>
        </div>
    );
}