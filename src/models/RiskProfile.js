/**
 * src/models/RiskProfile.js
 * 
 * @deprecated DEPRECATED as of Task B (Validated Clinical Instruments Architecture).
 * 
 * RATIONALE:
 * The legacy composite scoring formula blended academic marks and attendance with
 * psychological questionnaire answers into an arbitrary 0-100 composite index.
 * This practice lacks clinical validation and poses data governance risks.
 * 
 * CURRENT ARCHITECTURE:
 * - Validated, standardized screening instruments (PHQ-9, GAD-7, WHO-5) are tracked
 *   immutably in `src/models/Assessment.js`.
 * - Academic performance and attendance records remain available to students and
 *   designated counselors strictly as separate academic context (via `AcademicRecord.js`),
 *   and are never mixed into any clinical score or algorithmic risk level.
 */

import mongoose from 'mongoose';

const AnswerSchema = new mongoose.Schema({
    questionId: { type: Number, required: true },
    score: { type: Number, required: true, min: 0, max: 5 },
}, { _id: false });

const RiskProfileSchema = new mongoose.Schema({
    studentId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    instituteId:{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    questionnaireAnswers: [AnswerSchema],
    questionnaireScore:   { type: Number, default: 0 },
    academicScore:        { type: Number, default: 0 },
    attendanceScore:      { type: Number, default: 0 },
    totalRiskScore:       { type: Number, default: 0 },

    riskLevel:  { type: String, enum: ['Low', 'Moderate', 'High', 'Crisis'], default: 'Low' },
    crisisFlag: { type: Boolean, default: false },

    completedAt:       { type: Date, default: Date.now },
    lastRecalculated:  { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.models.RiskProfile || mongoose.model('RiskProfile', RiskProfileSchema);
