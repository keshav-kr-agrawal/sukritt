import mongoose from 'mongoose';

const AuditLogSchema = new mongoose.Schema({
    actorId: { type: String, required: true },
    actorRole: { type: String, required: true },
    instituteId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    targetType: { type: String, default: null },
    targetId: { type: String, default: null },
    ip: { type: String, default: null },
    isSimulated: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

// TTL index: automatically delete audit records after 180 days (180 * 24 * 60 * 60 = 15,552,000s)
AuditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 15552000 });

export default mongoose.models.AuditLog || mongoose.model('AuditLog', AuditLogSchema);
