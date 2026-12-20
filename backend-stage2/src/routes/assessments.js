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
const BANK_DIR = path.resolve(__dirname, '../../data/assessment');
const LANGUAGES = new Set(['yoruba','igbo','hausa','pidgin','urhobo','itsekiri']);
const SKILLS = ['listening','vocabulary','sentence_construction','reading','writing'];

function readBank(language) {
  const file = path.join(BANK_DIR, language + '.json');
  if (!fs.existsSync(file)) return { version: '1', items: [] };
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
function eligibleItems(bank) {
  return (bank.items || []).filter(item =>
    item && item.id && SKILLS.includes(item.skill) && item.reviewStatus === 'verified' &&
    item.type === 'multiple_choice' && Array.isArray(item.options) &&
    item.options.length >= 2 && item.correctAnswerId &&
    item.options.some(option => option.id === item.correctAnswerId)
  );
}
function publicItem(item) {
  const { correctAnswerId, reviewStatus, reviewerId, ...safe } = item;
  return safe;
}
function pickNext(items, attempt) {
  const used = new Set(attempt.questionIds || []);
  const remaining = items.filter(item => !used.has(item.id));
  if (!remaining.length) return null;
  const counts = Object.fromEntries(SKILLS.map(skill => [skill, 0]));
  for (const answer of attempt.answers || []) if (!answer.skipped) counts[answer.skill] = (counts[answer.skill] || 0) + 1;
  return remaining.sort((a,b) => {
    const skillBalance = (counts[a.skill] || 0) - (counts[b.skill] || 0);
    if (skillBalance) return skillBalance;
    return Math.abs((a.difficulty || 1) - attempt.currentDifficulty) - Math.abs((b.difficulty || 1) - attempt.currentDifficulty);
  })[0];
}
async function completeAttempt(req, attempt, bank) {
  attempt.status = 'completed'; attempt.completedAt = new Date(); await attempt.save();
  const profile = await LearnerProfile.findOneAndUpdate(
    { userId: req.userId, profileId: req.profileId || null, language: attempt.language },
    { $setOnInsert: { userId: req.userId, profileId: req.profileId || null, language: attempt.language }, $set: { familiarity: attempt.familiarity, assessmentStatus: 'provisional' } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  const groups = {};
  for (const answer of attempt.answers) if (!answer.skipped) (groups[answer.skill] ||= []).push(answer.score);
  for (const [skill, scores] of Object.entries(groups)) {
    const score = Math.round(scores.reduce((a,b)=>a+b,0)/scores.length);
    await SkillEvidence.create({ userId:req.userId,profileId:req.profileId||null,language:attempt.language,skill,activityId:String(attempt._id),evidenceType:'assessment',score,itemCount:scores.length,contentReviewStatus:'verified',rubricVersion:attempt.bankVersion });
    const current = profile.skills[skill] || {};
    const count = current.evidenceCount || 0;
    const next = current.score == null ? score : Math.round(current.score * 0.7 + score * 0.3);
    profile.set('skills.'+skill,{score:next,confidence:count+scores.length>=8?'high':count+scores.length>=4?'medium':'low',evidenceCount:count+scores.length,lastAssessedAt:new Date(),lastEvidenceType:'assessment'});
  }
  await profile.save();
  return profile;
}

router.post('/start', async (req, res) => {
  try {
    const language = String(req.body.language || '').toLowerCase();
    if (!LANGUAGES.has(language)) return res.status(400).json({ error: 'Unsupported language' });
    const bank = readBank(language);
    const items = eligibleItems(bank);
    if (!items.length) return res.status(200).json({ sessionId: null, items: [], reason: 'no_reviewed_items' });
    const initialDifficulty = ({ none:1, hear:1, understand:2, speak:3, converse:3 })[req.body.familiarity] || 1;
    const attempt = await AssessmentAttempt.create({
      userId: req.userId, profileId: req.profileId || null, language,
      goal: req.body.goal || 'family_conversations',
      familiarity: ['none','hear','understand','speak','converse'].includes(req.body.familiarity) ? req.body.familiarity : 'none',
      currentDifficulty: initialDifficulty,
      maxQuestions: 10,
      bankVersion: bank.version || '1'
    });
    const first = pickNext(items, attempt);
    if (!first) return res.status(200).json({ sessionId: null, items: [], reason: 'no_reviewed_items' });
    attempt.questionIds.push(first.id); await attempt.save();
    res.status(201).json({ sessionId: attempt._id, bankVersion: attempt.bankVersion, maxQuestions: attempt.maxQuestions, item: publicItem(first) });
  } catch (error) { res.status(500).json({ error: 'Could not start assessment' }); }
});

router.post('/:sessionId/answer', async (req, res) => {
  try {
    const attempt = await AssessmentAttempt.findOne({ _id:req.params.sessionId,userId:req.userId,profileId:req.profileId||null,status:'in_progress' });
    if (!attempt) return res.status(404).json({ error:'Assessment session not found' });
    const bank = readBank(attempt.language);
    const item = eligibleItems(bank).find(x=>x.id===req.body.questionId && attempt.questionIds.includes(x.id));
    if (!item || attempt.answers.some(x=>x.questionId===item.id)) return res.status(400).json({ error:'Invalid or already answered question' });
    const skipped = req.body.skipped === true;
    const correct = !skipped && String(req.body.answerId||'') === item.correctAnswerId;
    attempt.answers.push({ questionId:item.id,skill:item.skill,answerId:skipped?null:String(req.body.answerId||''),skipped,correct:skipped?null:correct,score:skipped?null:(correct?100:0) });
    if (skipped) { attempt.consecutiveCorrect=0; attempt.consecutiveIncorrect=0; }
    else if (correct) { attempt.consecutiveCorrect++; attempt.consecutiveIncorrect=0; }
    else { attempt.consecutiveIncorrect++; attempt.consecutiveCorrect=0; }
    if (attempt.consecutiveCorrect >= 2) { attempt.currentDifficulty=Math.min(5,attempt.currentDifficulty+1); attempt.consecutiveCorrect=0; }
    if (attempt.consecutiveIncorrect >= 2) { attempt.currentDifficulty=Math.max(1,attempt.currentDifficulty-1); attempt.consecutiveIncorrect=0; }
    const done = attempt.answers.length >= attempt.maxQuestions;
    const next = done ? null : pickNext(eligibleItems(bank),attempt);
    if (!next || done) {
      const profile = await completeAttempt(req,attempt,bank);
      return res.json({ done:true,correct,skipped,profile,answered:attempt.answers.filter(x=>!x.skipped).length });
    }
    attempt.questionIds.push(next.id); await attempt.save();
    res.json({ done:false,correct,skipped,item:publicItem(next),questionNumber:attempt.answers.length+1,maxQuestions:attempt.maxQuestions,difficulty:attempt.currentDifficulty });
  } catch (error) { res.status(500).json({ error:'Could not save assessment answer' }); }
});

router.post('/:sessionId/finish', async (req,res) => {
  try {
    const attempt=await AssessmentAttempt.findOne({_id:req.params.sessionId,userId:req.userId,profileId:req.profileId||null,status:'in_progress'});
    if(!attempt)return res.status(404).json({error:'Assessment session not found'});
    const profile=await completeAttempt(req,attempt,readBank(attempt.language));
    res.json({done:true,profile,answered:attempt.answers.filter(x=>!x.skipped).length,skipped:attempt.answers.filter(x=>x.skipped).length});
  } catch(error){res.status(500).json({error:'Could not finish assessment'});}
});
export default router;
