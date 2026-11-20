import mongoose from 'mongoose';

const TARGET_DAYS = {
    accept: 2,   // recommended -> accepted (2 days)
    book: 5,     // accepted -> booked (5 days)
    attend: 14,  // booked -> attended (14 days)
    followup: 28 // attended -> followup_done (28 days)
};

export const ALLOWED_TRANSITIONS = {
    recommended: ['accepted', 'declined', 'cancelled'],
    accepted: ['booked', 'cancelled'],
    booked: ['attended', 'no_show', 'cancelled'],
    attended: ['followup_done'],
    followup_done: [],
    declined: [],
    cancelled: [],
    no_show: ['booked', 'cancelled'] // allow re-booking if no_show
};

/**
 * Calculates due date based on current status and transition timestamp.
 */
export function calculateDueAt(status, transitionDate = new Date()) {
    const base = new Date(transitionDate);
    switch (status) {
        case 'recommended':
            base.setDate(base.getDate() + TARGET_DAYS.accept);
            return base;
        case 'accepted':
            base.setDate(base.getDate() + TARGET_DAYS.book);
            return base;
        case 'booked':
            base.setDate(base.getDate() + TARGET_DAYS.attend);
            return base;
        case 'attended':
            base.setDate(base.getDate() + TARGET_DAYS.followup);
            return base;
        default:
            return null; // Terminal or inactive status
    }
}

const ReferralSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    instituteId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tier: { type: Number, required: true, min: 0, max: 5 },
    serviceId: { type: String, required: true },
    serviceName: { type: String, required: true },
    status: {
        type: String,
        enum: ['recommended', 'accepted', 'booked', 'attended', 'followup_done', 'declined', 'cancelled', 'no_show'],
        default: 'recommended',
        required: true
    },
    history: [
        {
            status: { type: String, required: true },
            at: { type: Date, default: Date.now },
            by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            role: { type: String },
            note: { type: String }
        }
    ],
    targetDays: {
        accept: { type: Number, default: 2 },
        book: { type: Number, default: 5 },
        attend: { type: Number, default: 14 },
        followup: { type: Number, default: 28 }
    },
    dueAt: { type: Date, default: null },
    sharedConsentSnapshot: { type: Boolean, default: false },
    outcomeNote: { type: String, default: null },
    assignedCounselorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    
    // Initial baseline scores at referral creation
    baselineScore: {
        instrument: { type: String },
        score: { type: Number },
        band: { type: String }
    },

    // Second-visit tracking: Symptom change since referral creation
    symptomChange: {
        instrument: { type: String },
        initialScore: { type: Number },
        latestScore: { type: Number },
        delta: { type: Number }, // latestScore - initialScore
        text: { type: String },
        recordedAt: { type: Date }
    },

    isSimulated: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Compound Indexes for fast institutional filtering and SLA monitoring
ReferralSchema.index({ instituteId: 1, status: 1, dueAt: 1 });
ReferralSchema.index({ userId: 1, createdAt: -1 });

// Virtual to determine if a referral is currently overdue
ReferralSchema.virtual('isOverdue').get(function () {
    const terminalStatuses = ['followup_done', 'declined', 'cancelled'];
    if (terminalStatuses.includes(this.status)) return false;
    if (!this.dueAt) return false;
    return Date.now() > new Date(this.dueAt).getTime();
});

const Referral = mongoose.models.Referral || mongoose.model('Referral', ReferralSchema);
export default Referral;
