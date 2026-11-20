import mongoose from 'mongoose';

const AnswerSchema = new mongoose.Schema({
    itemId: { type: Number, required: true },
    value: { type: Number, required: true },
}, { _id: false });

const DriverSchema = new mongoose.Schema({
    itemId: { type: Number, required: true },
    text: { type: String, required: true },
    value: { type: Number, required: true },
}, { _id: false });

const AssessmentSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    instituteId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['student', 'teacher'], required: true },
    instrument: { type: String, enum: ['PHQ-9', 'GAD-7', 'WHO-5'], required: true },
    answers: [AnswerSchema],
    totalScore: { type: Number, required: true },
    band: {
        bandKey: { type: String, required: true },
        label: { type: String, required: true },
        color: { type: String, required: true },
    },
    item9Value: { type: Number, default: null }, // PHQ-9 safety item only
    flags: [{ type: String }], // e.g. ['self_harm_risk', 'low_wellbeing']
    drivers: [DriverSchema], // Top 3 highest-contributing items
    isSimulated: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
}, {
    // Immutable collection: submissions are recorded as historical time-series
    timestamps: false,
});

// Index for efficient timeline and trending queries
AssessmentSchema.index({ userId: 1, instrument: 1, createdAt: -1 });
AssessmentSchema.index({ instituteId: 1, instrument: 1, createdAt: -1 });

const Assessment = mongoose.models.Assessment || mongoose.model('Assessment', AssessmentSchema);
export default Assessment;
