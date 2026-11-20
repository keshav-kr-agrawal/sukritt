import mongoose from 'mongoose';

const AdverseEventSchema = new mongoose.Schema({
    instituteId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
        type: String,
        enum: ['near_miss', 'false_positive', 'delayed_response'],
        required: true
    },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'medium'
    },
    description: { type: String, required: true },
    resolution: { type: String, required: true },
    identifiedBy: { type: String, default: 'Clinical Audit System' },
    isResolved: { type: Boolean, default: true },
    isSimulated: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    resolvedAt: { type: Date, default: Date.now }
}, {
    timestamps: true
});

AdverseEventSchema.index({ instituteId: 1, type: 1, createdAt: -1 });

export default mongoose.models.AdverseEvent || mongoose.model('AdverseEvent', AdverseEventSchema);
