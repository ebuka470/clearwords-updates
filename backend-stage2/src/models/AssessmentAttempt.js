import mongoose from 'mongoose';

const AnswerSchema = new mongoose.Schema({
  questionId: { type: String, required: true },
  skill: { type: String, required: true },
  answerId: { type: String, default: null },
  skipped: { type: Boolean, default: false },
  correct: { type: Boolean, default: null },
  score: { type: Number, min: 0, max: 100, default: null },
  answeredAt: { type: Date, default: Date.now }
}, { _id: false });

const AssessmentAttemptSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  profileId: { type: mongoose.Schema.Types.ObjectId, default: null, index: true },
  language: { type: String, required: true },
  goal: { type: String, default: 'family_conversations' },
  familiarity: { type: String, default: 'none' },
  questionIds: [{ type: String }],
  currentDifficulty: { type: Number, min: 1, max: 5, default: 1 },
  consecutiveCorrect: { type: Number, min: 0, default: 0 },
  consecutiveIncorrect: { type: Number, min: 0, default: 0 },
  maxQuestions: { type: Number, min: 1, max: 12, default: 10 },
  answers: { type: [AnswerSchema], default: [] },
  status: { type: String, enum: ['in_progress','completed','expired'], default: 'in_progress' },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null },
  bankVersion: { type: String, default: '1' }
}, { timestamps: true });

AssessmentAttemptSchema.index({ userId: 1, profileId: 1, language: 1, startedAt: -1 });
export default mongoose.model('AssessmentAttempt', AssessmentAttemptSchema);
