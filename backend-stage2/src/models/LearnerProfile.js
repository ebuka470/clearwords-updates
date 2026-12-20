import mongoose from 'mongoose';

const SkillEstimateSchema = new mongoose.Schema({
  score: { type: Number, min: 0, max: 100, default: null },
  confidence: { type: String, enum: ['unassessed','low','medium','high'], default: 'unassessed' },
  evidenceCount: { type: Number, min: 0, default: 0 },
  lastAssessedAt: { type: Date, default: null },
  lastEvidenceType: { type: String, default: null }
}, { _id: false });

const LearnerProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  profileId: { type: mongoose.Schema.Types.ObjectId, default: null, index: true },
  language: { type: String, required: true, enum: ['yoruba','igbo','hausa','pidgin','urhobo','itsekiri'] },
  goals: [{ type: String, enum: ['family_conversations','everyday_conversation','confidence','listening','curiosity'] }],
  familiarity: { type: String, enum: ['none','hear','understand','speak','converse'], default: 'none' },
  skills: {
    listening: { type: SkillEstimateSchema, default: () => ({}) },
    vocabulary: { type: SkillEstimateSchema, default: () => ({}) },
    sentence_construction: { type: SkillEstimateSchema, default: () => ({}) },
    speaking: { type: SkillEstimateSchema, default: () => ({}) },
    reading: { type: SkillEstimateSchema, default: () => ({}) },
    writing: { type: SkillEstimateSchema, default: () => ({}) }
  },
  assessmentStatus: { type: String, enum: ['not_started','provisional','complete'], default: 'not_started' },
  pathVersion: { type: Number, default: 1 },
  lastRecommendationAt: { type: Date, default: null }
}, { timestamps: true });

LearnerProfileSchema.index({ userId: 1, profileId: 1, language: 1 }, { unique: true });
export default mongoose.model('LearnerProfile', LearnerProfileSchema);
