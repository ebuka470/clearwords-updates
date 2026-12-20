import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { authenticateUser } from '../../src/middleware/auth.js';
import { resolveProfile } from '../../src/middleware/profile.js';
import LearnerProfile from '../models/LearnerProfile.js';
import AssessmentAttempt from '../models/AssessmentAttempt.js';
import SkillEvidence from '../models/SkillEvidence.js';

const router = express.Router();
router.use(authenticateUser, resolveProfile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BANK_DIR = path.resolve(__dirname, '../../../data/assessment');
const LANGUAGES = new Set(['yoruba','igbo','hausa','pidgin','urhobo','itsekiri']);
const SKILLS = ['listening','vocabulary','sentence_construction','speaking','reading','writing'];
function readBank(language) {
  const file = path.join(BANK_DIR, language + '.json');
  if (!fs.existsSync(file)) return { version: '1', items: [] };
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
function eligibleItems(bank) {
  return (bank.items || []).filter(item =>
    item && item.id && item.skill && item.reviewStatus === 'verified' &&
    item.type === 'multiple_choice' && Array.isArray(item.options) &&
    item.options.length >= 2 && item.correctAnswerId &&
    item.options.some(option => option.id === item.correctAnswerId)
  );
}
function chooseItems(items, limit = 8) {
  const selected = [];
  const counts = Object.fromEntries(SKILLS.map(skill => [skill, 0]));
  const ordered = [...items].sort((a,b) => (a.difficulty || 1) - (b.difficulty || 1));
  while (selected.length < limit && selected.length < ordered.length) {
    const next = ordered.find(item => !selected.includes(item) && counts[item.skill] < 2);
    if (!next) break;
    selected.push(next); counts[next.skill] = (counts[next.skill] || 0) + 1;
  }
  return selected;
}
router.post('/start', async (req, res) => {
  try {
    const language = String(req.body.language || '').toLowerCase();
    if (!LANGUAGES.has(language)) return res.status(400).json({ error: 'Unsupported language' });
    const bank = readBank(language);
    const items = chooseItems(eligibleItems(bank));
    const attempt = await AssessmentAttempt.create({
      userId: req.userId, profileId: req.profileId || null, language,
      goal: req.body.goal || 'family_conversations',
      familiarity: ['none','hear','understand','speak','converse'].includes(req.body.familiarity) ? req.body.familiarity : 'none',
      questionIds: items.map(x => x.id), bankVersion: bank.version || '1'
    });
    res.status(201).json({ sessionId: attempt._id, bankVersion: attempt.bankVersion, items: items.map(({ correctAnswerId, reviewStatus, ...safe }) => safe) });
  } catch (error) { res.status(500).json({ error: 'Could not start assessment' }); }
});
router.post('/:sessionId/submit', async (req, res) => {
  try {
    const attempt = await AssessmentAttempt.findOne({ _id: req.params.sessionId, userId: req.userId, profileId: req.profileId || null, status: 'in_progress' });
    if (!attempt) return res.status(404).json({ error: 'Assessment session not found' });
    const bank = readBank(attempt.language);
    const items = eligibleItems(bank).filter(item => attempt.questionIds.includes(item.id));
    const submitted = Array.isArray(req.body.answers) ? req.body.answers : [];
    const byId = new Map(submitted.map(answer => [answer.questionId, answer]));
    const answers = items.map(item => {
      const answer = byId.get(item.id);
      const skipped = !answer || answer.skipped === true;
      const correct = !skipped && answer.answerId === item.correctAnswerId;
      return { questionId: item.id, skill: item.skill, answerId: skipped ? null : String(answer.answerId || ''), skipped, correct: skipped ? null : correct, score: skipped ? null : (correct ? 100 : 0) };
    });
    attempt.answers = answers; attempt.status = 'completed'; attempt.completedAt = new Date(); await attempt.save();
    const profile = await LearnerProfile.findOneAndUpdate(
      { userId: req.userId, profileId: req.profileId || null, language: attempt.language },
      { $setOnInsert: { userId: req.userId, profileId: req.profileId || null, language: attempt.language }, $set: { familiarity: attempt.familiarity, assessmentStatus: 'provisional' } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    const groups = {};
    for (const answer of answers) if (!answer.skipped) (groups[answer.skill] ||= []).push(answer.score);
    for (const [skill, scores] of Object.entries(groups)) {
      const score = Math.round(scores.reduce((a,b)=>a+b,0)/scores.length);
      await SkillEvidence.create({ userId:req.userId,profileId:req.profileId||null,language:attempt.language,skill,activityId:String(attempt._id),evidenceType:'assessment',score,itemCount:scores.length,contentReviewStatus:'verified',rubricVersion:attempt.bankVersion });
      const current = profile.skills[skill] || {};
      const count = current.evidenceCount || 0;
      const next = current.score == null ? score : Math.round(current.score * 0.7 + score * 0.3);
      profile.set('skills.'+skill,{score:next,confidence:count+scores.length>=8?'high':count+scores.length>=4?'medium':'low',evidenceCount:count+scores.length,lastAssessedAt:new Date(),lastEvidenceType:'assessment'});
    }
    await profile.save();
    res.json({ saved:true, profile, answered:answers.filter(a=>!a.skipped).length, skipped:answers.filter(a=>a.skipped).length });
  } catch (error) { res.status(500).json({ error: 'Could not submit assessment' }); }
});
export default router;
