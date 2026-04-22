// apps/api/src/services/generation/generation.test.ts
// Step 8: Content Generation Stage Tests
// 5 categories: Contract, Transformation, Propagation, Channel Compliance, Quality Gate

import type { MasterContent, ChannelDraft } from '../../lib/generation.types';
import { QualityGate } from '../../lib/quality-gate';
import { DraftSchemaValidator } from '../../lib/draft-schema-validator';
import { GenerationService } from './generation.service';
import { YouTubeTransformer } from './transformers/youtube.transformer';
import { InstagramTransformer } from './transformers/instagram.transformer';
import { BlogTransformer } from './transformers/blog.transformer';
import { WebsiteTransformer } from './transformers/website.transformer';

// ─────────────────────────────────────────────
// Test Fixtures
// ─────────────────────────────────────────────
const mockMaster: MasterContent = {
  topic_id: 'test-topic-001',
  core_message: 'Agentic AI Revolution in Software Development',
  narrative: 'The emergence of agentic AI systems is transforming how software teams approach coding, testing, and deployment workflows.',
  supporting_points: [
    'AI Agent Trends 2026',
    'Agentic AI in Coding',
    'Automation efficiency gains measured at 40%',
  ],
  counterpoints: [
    'Historical dependency on Agentic patterns may not predict future shifts.',
    'Alternative viewpoints suggest a more conservative adoption rate.',
  ],
  faq: [
    'What are the immediate benefits of Agentic AI?',
    'How does this trend compare to existing solutions?',
    'What are the implementation prerequisites?',
  ],
  tone: 'analytical and objective',
  target_audience: 'Decision makers and practitioners evaluating AI integration.',
  source_references: ['AI Agent Trends 2026', 'Agentic AI in Coding'],
  confidence_score: 8.5,
  risk_notes: ['factual verification recommended', 'possible overclaim risk'],
};

const mockBrief = {
  id: 'brief-test-001',
  title: 'The Rise of Agentic AI',
  outline: 'Overview of AI agents in development workflows',
  topic_id: 'topic-test-001',
  brief_data: JSON.stringify({
    key_message: 'This content provides a comprehensive overview of Agentic AI Revolution',
    target_audience_hint: 'Decision makers and practitioners',
    content_angle: 'Strategic overview',
    opportunity_reason: 'High market momentum',
    supporting_points: ['AI Agent Trends 2026', 'Agentic AI in Coding'],
    counterpoints: ['Historical dependency on patterns may not predict shifts.'],
    faq: ['What are the benefits?', 'What are the prerequisites?'],
    risk_notes: ['factual verification recommended'],
  }),
  confidence_context: JSON.stringify({ final: 8.5, confidence: 7.0 }),
};

// ─────────────────────────────────────────────
// Test Runner
// ─────────────────────────────────────────────
let passed = 0;
let failed = 0;
const results: { name: string; status: string; detail?: string }[] = [];

function assert(name: string, condition: boolean, detail?: string) {
  if (condition) {
    passed++;
    results.push({ name, status: '✅ PASS' });
  } else {
    failed++;
    results.push({ name, status: '❌ FAIL', detail: detail || '' });
  }
}

// ═══════════════════════════════════════════
// 1. CONTRACT TESTS
// ═══════════════════════════════════════════
console.log('\n═══ 1. CONTRACT TESTS ═══');

const transformers = [
  new YouTubeTransformer(),
  new InstagramTransformer(),
  new BlogTransformer(),
  new WebsiteTransformer(),
];

for (const t of transformers) {
  const draft = t.transform(mockMaster);

  // Required top-level fields
  assert(`${t.channelType}: has channel_type`, draft.channel_type === t.channelType);
  assert(`${t.channelType}: has title`, typeof draft.title === 'string' && draft.title.length > 0);
  assert(`${t.channelType}: has hook`, typeof draft.hook === 'string' && draft.hook.length > 0);
  assert(`${t.channelType}: has body`, typeof draft.body === 'string' && draft.body.length > 0);
  assert(`${t.channelType}: has structure`, typeof draft.structure === 'object');
  assert(`${t.channelType}: has metadata`, typeof draft.metadata === 'object');
  assert(`${t.channelType}: has estimated_length.label`, typeof draft.estimated_length.label === 'string');
  assert(`${t.channelType}: has tone_style`, typeof draft.tone_style === 'string');
  assert(`${t.channelType}: has confidence_score`, typeof draft.confidence_score === 'number');
  assert(`${t.channelType}: has source_references array`, Array.isArray(draft.source_references));
  assert(`${t.channelType}: has risk_notes array`, Array.isArray(draft.risk_notes));
}

// ═══════════════════════════════════════════
// 2. TRANSFORMATION TESTS
// ═══════════════════════════════════════════
console.log('\n═══ 2. TRANSFORMATION TESTS ═══');

const service = new GenerationService();
const master = service.generateMasterContent(mockBrief);

assert('MasterContent: has core_message', typeof master.core_message === 'string' && master.core_message.length > 0);
assert('MasterContent: has narrative', typeof master.narrative === 'string' && master.narrative.length > 0);
assert('MasterContent: has supporting_points', Array.isArray(master.supporting_points) && master.supporting_points.length > 0);
assert('MasterContent: has faq', Array.isArray(master.faq) && master.faq.length > 0);
assert('MasterContent: has source_references', Array.isArray(master.source_references) && master.source_references.length > 0);
assert('MasterContent: has risk_notes', Array.isArray(master.risk_notes));
assert('MasterContent: has confidence_score', typeof master.confidence_score === 'number');

// MasterContent → ChannelDrafts
const channelDrafts = service.generateChannelDrafts(master);
assert('generateChannelDrafts: returns 4 drafts', channelDrafts.length === 4);
assert('generateChannelDrafts: all channels covered',
  ['youtube', 'instagram', 'blog', 'website'].every(ch =>
    channelDrafts.some(d => d.channel_type === ch)
  )
);

// ═══════════════════════════════════════════
// 3. PROPAGATION TESTS
// ═══════════════════════════════════════════
console.log('\n═══ 3. PROPAGATION TESTS ═══');

for (const draft of channelDrafts) {
  assert(
    `${draft.channel_type}: source_references preserved`,
    draft.source_references.length > 0
  );
  assert(
    `${draft.channel_type}: confidence_score preserved (>= 0)`,
    draft.confidence_score >= 0
  );
  assert(
    `${draft.channel_type}: risk_notes preserved`,
    draft.risk_notes.length >= master.risk_notes.length,
    `Expected >= ${master.risk_notes.length}, got ${draft.risk_notes.length}`
  );
}

// ═══════════════════════════════════════════
// 4. CHANNEL COMPLIANCE TESTS
// ═══════════════════════════════════════════
console.log('\n═══ 4. CHANNEL COMPLIANCE TESTS ═══');

const ytDraft = channelDrafts.find(d => d.channel_type === 'youtube')!;
assert('YouTube: has scripts.short', typeof ytDraft.structure.scripts?.short === 'string');
assert('YouTube: has scripts.medium', typeof ytDraft.structure.scripts?.medium === 'string');
assert('YouTube: has scripts.long', typeof ytDraft.structure.scripts?.long === 'string');
assert('YouTube: has scene_breakdown', Array.isArray(ytDraft.structure.scene_breakdown));
assert('YouTube: has title_options (5)', Array.isArray(ytDraft.structure.title_options) && ytDraft.structure.title_options.length === 5);
assert('YouTube: has thumbnail_text (3)', Array.isArray(ytDraft.structure.thumbnail_text) && ytDraft.structure.thumbnail_text.length === 3);
assert('YouTube: estimated_length has seconds', typeof ytDraft.estimated_length.seconds === 'number');

const igDraft = channelDrafts.find(d => d.channel_type === 'instagram')!;
assert('Instagram: has hook_1s', typeof igDraft.structure.hook_1s === 'string' && igDraft.structure.hook_1s.length > 0);
assert('Instagram: has short_script', typeof igDraft.structure.short_script === 'string');
assert('Instagram: has caption', typeof igDraft.structure.caption === 'string');
assert('Instagram: has subtitles', Array.isArray(igDraft.structure.subtitles));
assert('Instagram: has hashtags', Array.isArray(igDraft.structure.hashtags) && igDraft.structure.hashtags.length >= 5);
assert('Instagram: estimated_length has seconds', typeof igDraft.estimated_length.seconds === 'number');

const blogDraft = channelDrafts.find(d => d.channel_type === 'blog')!;
assert('Blog: has seo_title', typeof blogDraft.structure.seo_title === 'string');
assert('Blog: has meta_description', typeof blogDraft.structure.meta_description === 'string');
assert('Blog: has headings.h1', typeof blogDraft.structure.headings?.h1 === 'string');
assert('Blog: has headings.h2', Array.isArray(blogDraft.structure.headings?.h2));
assert('Blog: has faq', Array.isArray(blogDraft.structure.faq) && blogDraft.structure.faq.length > 0);
assert('Blog: estimated_length has words', typeof blogDraft.estimated_length.words === 'number');

const webDraft = channelDrafts.find(d => d.channel_type === 'website')!;
assert('Website: has h1', typeof webDraft.structure.h1 === 'string');
assert('Website: has summary_box', typeof webDraft.structure.summary_box === 'string');
assert('Website: has cta', typeof webDraft.structure.cta === 'string');
assert('Website: has faq_schema', Array.isArray(webDraft.structure.faq_schema));
assert('Website: has json_ld (valid JSON)', (() => {
  try { JSON.parse(webDraft.structure.json_ld); return true; } catch { return false; }
})());

// ═══════════════════════════════════════════
// 5. QUALITY GATE TESTS
// ═══════════════════════════════════════════
console.log('\n═══ 5. QUALITY GATE TESTS ═══');

// Duplication check
assert('QualityGate: identical text fails duplication',
  !QualityGate.checkDuplication('hello world foo bar', 'hello world foo bar', 0.7)
);
assert('QualityGate: different text passes duplication',
  QualityGate.checkDuplication('hello world foo', 'completely different thing entirely', 0.7)
);
assert('QualityGate: empty inputs pass duplication',
  QualityGate.checkDuplication('', '', 0.7)
);

// Source grounding check
assert('QualityGate: grounded refs pass',
  QualityGate.checkSourceGrounding(
    ['AI Agent Trends 2026'],
    ['AI Agent Trends 2026', 'Another Source']
  )
);
assert('QualityGate: ungrounded refs fail',
  !QualityGate.checkSourceGrounding(
    ['Unknown Source'],
    ['AI Agent Trends 2026']
  )
);

// Confidence adjustment
assert('QualityGate: shallow = no change',
  QualityGate.adjustConfidence(8.5, 'shallow') === 8.5
);
assert('QualityGate: medium = -0.5',
  QualityGate.adjustConfidence(8.5, 'medium') === 8.0
);
assert('QualityGate: deep = -1.0',
  QualityGate.adjustConfidence(8.5, 'deep') === 7.5
);
assert('QualityGate: deep does not go below 0',
  QualityGate.adjustConfidence(0.5, 'deep') === 0
);

// Validate combined
const validateResult = QualityGate.validate({
  originalText: 'original text here',
  generatedText: 'completely different generated content',
  masterRefs: ['Source A'],
  briefSources: ['Source A', 'Source B'],
  originalConfidence: 8.0,
  transformationDepth: 'medium',
});
assert('QualityGate.validate: passes for valid input', validateResult.passed === true);
assert('QualityGate.validate: adjusts confidence', validateResult.adjustedConfidence === 7.5);

// DraftSchemaValidator
const schemaYT = DraftSchemaValidator.validate('youtube', ytDraft.structure);
assert('DraftSchemaValidator: YouTube structure valid', schemaYT.valid);

const schemaIG = DraftSchemaValidator.validate('instagram', igDraft.structure);
assert('DraftSchemaValidator: Instagram structure valid', schemaIG.valid);

const schemaBlog = DraftSchemaValidator.validate('blog', blogDraft.structure);
assert('DraftSchemaValidator: Blog structure valid', schemaBlog.valid);

const schemaWeb = DraftSchemaValidator.validate('website', webDraft.structure);
assert('DraftSchemaValidator: Website structure valid', schemaWeb.valid);

const schemaEmpty = DraftSchemaValidator.validate('youtube', {});
assert('DraftSchemaValidator: empty structure fails', !schemaEmpty.valid && schemaEmpty.missing.length > 0);

// ═══════════════════════════════════════════
// RESULTS
// ═══════════════════════════════════════════
console.log('\n═══════════════════════════════════════');
console.log('GENERATION STAGE TEST RESULTS');
console.log('═══════════════════════════════════════');
results.forEach(r => {
  const detail = r.detail ? ` (${r.detail})` : '';
  console.log(`${r.status} ${r.name}${detail}`);
});
console.log(`\nTotal: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
console.log(failed === 0 ? '\n🎉 ALL TESTS PASSED' : '\n⚠️  SOME TESTS FAILED');
process.exit(failed > 0 ? 1 : 0);
