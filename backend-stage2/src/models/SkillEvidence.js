import mongoose from 'mongoose';

const SkillEvidenceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  profileId: { type: mongoose.Schema.Types.ObjectId, default: null, index: true },
  language: { type: String, required: true },
  skill: { type: String, required: true, enum: ['listening','vocabulary','sentence_construction','speaking','reading','writing'] },
  activityId: { type: String, required: true },
  evidenceType: { type: String, required: true, enum: ['assessment','lesson','review','practice'] },
  score: { type: Number, min: 0, max: 100, required: true },
  itemCount: { type: Number, min: 1, default: 1 },
  contentReviewStatus: { type: String, enum: ['verified','provisional'], default: 'provisional' },
  rubricVersion: { type: String, default: '1' },
  occurredAt: { type: Date, default: Date.now }
}, { timestamps: true });

SkillEvidenceSchema.index({ userId: 1, profileId: 1, language: 1, skill: 1, occurredAt: -1 });
export default mongoose.model('SkillEvidence', SkillEvidenceSchema);
