import mongoose from 'mongoose';

const SessionSchema = new mongoose.Schema({
    // ObjectId references to User model
    starterId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    }, 
    counselorId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    instituteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false
    },

    status: { type: String, enum: ['active', 'closed'], default: 'active' },
    isAnonymous: { type: Boolean, default: true },

    // Clinical Tools (Grading & Tags)
    severity: { 
        type: String, 
        enum: ['Green', 'Yellow', 'Red', 'Pending'], 
        default: 'Pending' 
    },
    problemType: { type: String, default: 'Unspecified' },
    isReported: { type: Boolean, default: false },

    // Timestamps
    isSimulated: { type: Boolean, default: false },
    startedAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// 7-Day Auto-Delete Index based on last message activity
SessionSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 604800 });

export default mongoose.models.Session || mongoose.model('Session', SessionSchema);