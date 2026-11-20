import mongoose from 'mongoose';

const SafetyMetricSchema = new mongoose.Schema({
    date: { type: String, required: true }, // Format: 'YYYY-MM-DD'
    instituteId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['crisis_intercept', 'ai_message'], required: true },
    count: { type: Number, default: 1 },
}, {
    timestamps: true,
});

SafetyMetricSchema.index({ date: 1, instituteId: 1, type: 1 }, { unique: true });

const SafetyMetric = mongoose.models.SafetyMetric || mongoose.model('SafetyMetric', SafetyMetricSchema);
export default SafetyMetric;
