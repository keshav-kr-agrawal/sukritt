import mongoose from 'mongoose';

const CrisisAlertSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    instituteId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    source: { type: String, enum: ['assessment', 'chat'], required: true },
    status: { type: String, enum: ['open', 'acknowledged', 'resolved'], default: 'open' },
    alertedAt: { type: Date, default: Date.now },
    acknowledgedAt: { type: Date, default: null },
    acknowledgedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    resolvedAt: { type: Date, default: null },
    resolutionNote: { type: String, default: null },
    escalationLevel: { type: Number, default: 0 }, // 0 = standard urgent; 1 = overdue (> 15m unacknowledged)
    isSimulated: { type: Boolean, default: false },
}, {
    timestamps: true,
});

CrisisAlertSchema.index({ instituteId: 1, status: 1, alertedAt: -1 });
CrisisAlertSchema.index({ userId: 1, status: 1 });

/**
 * Safety exception to student sharing consent:
 * Crisis alerts reveal the student's identity to counsellors of their OWN institute ONLY,
 * regardless of any sharing toggle setting.
 * 
 * @param {Object} alert CrisisAlert document
 * @param {Object} counselor Counselor User document or auth context
 * @returns {Boolean}
 */
export function shouldRevealIdentityForCrisis(alert, counselor) {
    if (!alert || !counselor) return false;
    // Counselors of the same institution are granted clinical identity reveal
    const alertInst = alert.instituteId?.toString();
    const counselorInst = (counselor.instituteId || counselor._id)?.toString();
    return Boolean(alertInst && counselorInst && alertInst === counselorInst);
}

const CrisisAlert = mongoose.models.CrisisAlert || mongoose.model('CrisisAlert', CrisisAlertSchema);
export default CrisisAlert;
