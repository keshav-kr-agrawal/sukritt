import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },

    email: { 
        type: String, 
        required: false,
        trim: true,
        lowercase: true
    },

    // Staff Login ID (Teachers/Psychologists, e.g. TCHR-123456)
    loginId: { 
        type: String, 
        unique: true, 
        sparse: true,
        trim: true
    },

    // Student USN (e.g. 1BI21CS001)
    usn: { 
        type: String, 
        unique: true, 
        sparse: true,
        trim: true,
        uppercase: true
    },

    // Bcrypt-hashed password (for institute, staff, and student access code)
    password: { type: String, select: false },
    
    role: { 
        type: String, 
        enum: ['institute', 'student', 'teacher', 'psychologist'], 
        required: true 
    },

    // Tenant reference: points to the institute Admin user
    instituteId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, default: 'active' },

    // Granular Clinical & Wellbeing Consent
    consent: {
        shareWithCounselor: { type: Boolean, default: false },
        shareAnonymisedStats: { type: Boolean, default: false },
        shareCareSummary: { type: Boolean, default: false },
        consentVersion: { type: String, default: '1.0' },
        updatedAt: { type: Date, default: Date.now },
        history: [{
            at: { type: Date, default: Date.now },
            changes: { type: Object }
        }],
    },

    // Optional self-declared demographics (for anonymized fairness monitoring only)
    demographics: {
        ageBand: { type: String, default: 'Prefer not to say' },
        gender: { type: String, default: 'Prefer not to say' },
        nationality: { type: String, default: 'Prefer not to say' },
        language: { type: String, default: 'Prefer not to say' },
    },

    // Self-reported health notes for integrated care summary (unverified)
    careSummaryNotes: {
        displayName: { type: String, default: '' },
        sleepNotes: { type: String, default: '' },
        painNotes: { type: String, default: '' },
        chronicConditions: { type: String, default: '' },
        medications: { type: String, default: '' },
        updatedAt: { type: Date, default: Date.now }
    },

    // Whether the initial mandatory consent flow has been completed
    consentCompleted: { type: Boolean, default: false },

    // Synthetic data flag for reproducible benchmarking and cleanups
    isSimulated: { type: Boolean, default: false },

    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.models.User || mongoose.model('User', UserSchema);
export default User;