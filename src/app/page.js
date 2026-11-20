import Link from 'next/link';
import { FaUserGraduate, FaChalkboardTeacher, FaUserMd, FaBuilding, FaShieldAlt, FaFileContract, FaHeartbeat } from 'react-icons/fa';

export const metadata = {
  title: 'Sukrit - Earlier, Safer Mental Wellbeing Support',
  description: 'Evidence-based academic wellbeing screening, stepped-care navigation, and responsible AI safety.',
};

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-blue-100/50 flex flex-col justify-between p-6 md:p-12 text-slate-800 dark:text-slate-100">
      
      {/* Top Banner: Clinical & Simulation Transparency */}
      <div className="max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-xs font-medium text-amber-900 dark:text-amber-200">
        <div className="flex items-center gap-2">
          <FaShieldAlt className="text-amber-700 dark:text-amber-300 w-4 h-4 flex-shrink-0" />
          <span>
            <strong>Screening &amp; Stepped Navigation:</strong> Sukrit is a triage and referral coordination tool, not a diagnostic instrument or substitute for licensed clinicians.
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-bold uppercase tracking-wider">
            Simulated Demo Data
          </span>
          <Link href="/privacy-governance" className="underline hover:text-amber-950 font-semibold">
            Data Governance &rarr;
          </Link>
        </div>
      </div>

      {/* Main Hero & Role Portals */}
      <main className="max-w-7xl w-full mx-auto py-12 space-y-12">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold">
            <FaHeartbeat /> Future Health Hackathon &bull; Abu Dhabi
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Earlier, Safer Mental Wellbeing Support
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            Connecting students and faculty with validated self-checks (PHQ-9, GAD-7, WHO-5), stepped-care local directory matching, and human-in-the-loop crisis escalation.
          </p>
        </div>

        {/* 4 Role Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Student Card */}
          <Link
            href="/student/login"
            className="group bg-white p-7 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-slate-200 hover:border-orange-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-14 h-14 bg-orange-100 text-orange-700 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-inner">
                <FaUserGraduate size={26} />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">Student Portal</h2>
              <p className="text-slate-600 text-xs leading-relaxed">
                Take confidential check-ins, receive transparent stepped-care options, and export integrated physical-mental care summaries.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-orange-700">
              <span>Enter Portal</span>
              <span>&rarr;</span>
            </div>
          </Link>

          {/* Teacher Card */}
          <Link
            href="/teacher/login"
            className="group bg-white p-7 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-slate-200 hover:border-blue-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-14 h-14 bg-blue-100 text-blue-700 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-inner">
                <FaChalkboardTeacher size={26} />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">Teacher Portal</h2>
              <p className="text-slate-600 text-xs leading-relaxed">
                Staff wellbeing check-ins, psychoeducation tools, and confidential consultation. Zero access to student scores.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-700">
              <span>Enter Portal</span>
              <span>&rarr;</span>
            </div>
          </Link>

          {/* Psychologist Card */}
          <Link
            href="/psychologist/login"
            className="group bg-white p-7 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-slate-200 hover:border-purple-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-14 h-14 bg-purple-100 text-purple-700 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-inner">
                <FaUserMd size={26} />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">Counsellor Portal</h2>
              <p className="text-slate-600 text-xs leading-relaxed">
                Manage stepped-care referral lifecycles, monitor live crisis alerts, and oversee institutional clinical outcomes.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-purple-700">
              <span>Enter Portal</span>
              <span>&rarr;</span>
            </div>
          </Link>

          {/* Institute Admin Card */}
          <Link
            href="/login"
            className="group bg-white p-7 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-slate-200 hover:border-indigo-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-14 h-14 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-inner">
                <FaBuilding size={26} />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">Institute Admin</h2>
              <p className="text-slate-600 text-xs leading-relaxed">
                Institutional population dashboards, fairness audits (4/5ths rule), and aggregate clinical impact with k &ge; 10 suppression.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-700">
              <span>Enter Portal</span>
              <span>&rarr;</span>
            </div>
          </Link>

        </div>
      </main>

      {/* Honest Footer */}
      <footer className="max-w-7xl w-full mx-auto pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
        <div>
          &copy; 2026 Sukrit Wellbeing System. Built for Abu Dhabi Future Health Hackathon.
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <Link href="/privacy-governance" className="hover:text-indigo-700 font-semibold flex items-center gap-1.5">
            <FaFileContract />
            <span>How Sukrit protects your data</span>
          </Link>
          <span className="text-slate-400">&bull;</span>
          <span>UAE PDPL Aligned (Design Intent)</span>
        </div>
      </footer>
    </div>
  );
}