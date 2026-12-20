import express from 'express';
import { authenticateUser } from '../../src/middleware/auth.js';
import { resolveProfile } from '../../src/middleware/profile.js';
import LearnerProfile from '../models/LearnerProfile.js';
import SkillEvidence from '../models/SkillEvidence.js';

const router = express.Router();
router.use(authenticateUser, resolveProfile);
const LANGUAGES = new Set(['yoruba','igbo','hausa','pidgin','urhobo','itsekiri']);
const SKILLS = new Set(['listening','vocabulary','sentence_construction','speaking','reading','writing']);

async function getOrCreate(req, language) {
  if (!LANGUAGES.has(language)) throw Object.assign(new Error('Unsupported language'), { status: 400 });
  return LearnerProfile.findOneAndUpdate(
    { userId: req.userId, profileId: req.profileId || null, language },
    { $setOnInsert: { userId: req.userId, profileId: req.profileId || null, language } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
}

router.get('/profile', async (req, res) => {
  try {
    const profile = await getOrCreate(req, String(req.query.language || '').toLowerCase());
    res.json(profile);
  } catch (error) { res.status(error.status || 500).json({ error: error.message }); }
});

router.patch('/profile', async (req, res) => {
  try {
    const language = String(req.body.language || '').toLowerCase();
    const profile = await getOrCreate(req, language);
    if (Array.isArray(req.body.goals)) {
      const allowed = new Set(['family_conversations','everyday_conversation','confidence','listening','curiosity']);
      profile.goals = [...new Set(req.body.goals.filter(x => allowed.has(x)))].slice(0, 3);
    }
    if (req.body.familiarity && ['none','hear','understand','speak','converse'].includes(req.body.familiarity)) profile.familiarity = req.body.familiarity;
    await profile.save();
    res.json(profile);
  } catch (error) { res.status(error.status || 500).json({ error: error.message }); }
});

router.post('/evidence', async (req, res) => {
  try {
    const { language, skill, activityId, evidenceType, score, itemCount = 1, contentReviewStatus = 'provisional' } = req.body;
    if (!LANGUAGES.has(language) || !SKILLS.has(skill) || !activityId || !['assessment','lesson','review','practice'].includes(evidenceType) || !Number.isFinite(score) || score < 0 || score > 100) {
      return res.status(400).json({ error: 'Invalid evidence payload' });
    }
    const profile = await getOrCreate(req, language);
    const evidence = await SkillEvidence.create({
      userId: req.userId, profileId: req.profileId || null, language, skill, activityId,
      evidenceType, score, itemCount: Math.max(1, Math.min(100, Number(itemCount) || 1)),
      contentReviewStatus: contentReviewStatus === 'verified' ? 'verified' : 'provisional'
    });
    // Provisional content is stored for traceability but never changes the official skill estimate.
    if (evidence.contentReviewStatus === 'verified') {
      const current = profile.skills.get ? profile.skills.get(skill) : profile.skills[skill];
      const count = current?.evidenceCount || 0;
      const prior = current?.score;
      const next = prior == null ? score : Math.round(prior * 0.7 + score * 0.3);
      profile.set('skills.' + skill, {
        score: next,
        confidence: count + 1 >= 8 ? 'high' : count + 1 >= 4 ? 'medium' : 'low',
        evidenceCount: count + 1,
        lastAssessedAt: new Date(),
        lastEvidenceType: evidenceType
      });
      profile.assessmentStatus = 'provisional';
      await profile.save();
    }
    res.status(201).json({ saved: true, profile, evidenceId: evidence._id });
  } catch (error) { res.status(500).json({ error: 'Could not save skill evidence' }); }
});

router.get('/recommendations', async (req, res) => {
  try {
    const profile = await getOrCreate(req, String(req.query.language || '').toLowerCase());
    const candidates = Object.entries(profile.skills.toObject ? profile.skills.toObject() : profile.skills)
      .filter(([, value]) => value?.score != null)
      .sort((a,b) => a[1].score - b[1].score);
    const weakest = candidates[0]?.[0] || null;
    const reason = weakest ? 'This skill currently has the clearest opportunity for improvement.' : 'We need a little more evidence before recommending a skill focus.';
    res.json({ language: profile.language, goal: profile.goals[0] || 'family_conversations', focusSkill: weakest, reason, confidence: weakest ? profile.skills[weakest].confidence : 'unassessed', recommendationType: weakest ? 'targeted_practice' : 'gather_evidence' });
  } catch (error) { res.status(error.status || 500).json({ error: error.message }); }
});
export default router;
