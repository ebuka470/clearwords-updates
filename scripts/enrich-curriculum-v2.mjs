import fs from 'node:fs/promises';
import path from 'node:path';

const inputDir = path.resolve(process.argv[2] || 'data');
const outputDir = path.resolve(process.argv[3] || 'data/v2');
const languages = ['yoruba','igbo','hausa','pidgin','urhobo','itsekiri'];
const pad = n => String(n).padStart(3, '0');

function reviewedState(item) {
  return item.reviewStatus === 'verified' ? 'verified' : 'needs_review';
}
function enrich(language, source) {
  const result = structuredClone(source);
  result.schemaVersion = 2;
  result.curriculumMeta = {
    language,
    version: source.version || '1.0.0',
    migrationVersion: 1,
    generatedAt: new Date().toISOString(),
    reviewPolicy: 'Only explicitly verified content may contribute to official assessment estimates.'
  };
  result.levels = (source.levels || []).map((level, li) => {
    const levelNo = Number(level.level || li + 1);
    const prefix = language + '-l' + pad(levelNo);
    const difficulty = Math.max(1, Math.min(5, Number(level.difficulty) || Math.ceil(levelNo / 10)));
    const addItems = (items, type, skillTags, prefixLetter) => (items || []).map((item, i) => ({
      ...item,
      id: item.id || item.audioId || prefix + '-' + prefixLetter + pad(i + 1),
      contentType: type,
      skillTags: item.skillTags || skillTags,
      difficulty: Number(item.difficulty) || difficulty,
      reviewStatus: reviewedState(item),
      acceptedResponses: Array.isArray(item.acceptedResponses) ? item.acceptedResponses : []
    }));
    return {
      ...level,
      id: level.id || prefix,
      levelId: prefix,
      difficulty,
      skillTags: level.skillTags || ['vocabulary','listening','sentence_construction'],
      vocabulary: addItems(level.vocabulary, 'vocabulary', ['vocabulary','listening','reading'], 'v'),
      dialogue: addItems(level.dialogue, 'dialogue', ['listening','speaking','reading'], 'd'),
      grammarPoints: addItems(level.grammarPoints, 'grammar', ['sentence_construction','reading'], 'g'),
      practiceExercises: addItems(level.practiceExercises, 'exercise', ['vocabulary','sentence_construction'], 'x')
    };
  });
  return result;
}
await fs.mkdir(outputDir, { recursive: true });
for (const language of languages) {
  const sourcePath = path.join(inputDir, language + '.json');
  try {
    const source = JSON.parse(await fs.readFile(sourcePath, 'utf8'));
    const output = enrich(language, source);
    await fs.writeFile(path.join(outputDir, language + '.json'), JSON.stringify(output, null, 2) + '\n');
    console.log(language + ': ' + output.levels.length + ' levels enriched');
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.log(language + ': source not present; skipped (no content invented)');
      continue;
    }
    throw error;
  }
}
