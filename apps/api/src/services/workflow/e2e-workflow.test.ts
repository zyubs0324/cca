// apps/api/src/services/workflow/e2e-workflow.test.ts
import { WorkflowService, RunOptions } from './workflow.service';

// Mock DB and services before they get used
import { db } from '../../lib/db';
import { analysisService } from '../analysis.service';
import { planningService } from '../planning.service';
import { generationService } from '../generation/generation.service';
import { reviewService } from '../review.service';
import { auditService } from '../audit.service';

let dbQueryLog: { query: string, params: any[] }[] = [];
let dbQueryResponses: Record<string, any> = {};

// Direct mutation of the exports
db.query = async (q: string, p: any[] = []) => {
  dbQueryLog.push({ query: q, params: p });
  for (const [key, val] of Object.entries(dbQueryResponses)) {
    if (q.includes(key)) {
      if (typeof val === 'function') {
        return val();
      }
      return val;
    }
  }
  return { rows: [], rowCount: 0 };
};

analysisService.runBatchAnalysis = async () => ({ message: 'Mocked', clustersCreated: 1, opportunitiesCreated: 1, sourcesProcessed: 1 });
planningService.runBatchPlanning = async () => ({ message: 'Mocked', processedCount: 1 });
generationService.runBatchGeneration = async () => ({ message: 'Mocked', processedCount: 1, channelsPerBrief: 4, totalDrafts: 4 });
reviewService.submitDraftToReview = async () => ({});
auditService.createLog = async () => {};

// --- TEST RUNNER UTILS ---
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

async function runTests() {
  const service = new WorkflowService();

  console.log('\n═══ E2E WORKFLOW TESTS ═══');

  try {
    // 1. Dry Run Test
    console.log('\n[1] Testing Dry Run...');
    dbQueryResponses = {
      "FROM source_items WHERE status = 'new'": { rows: [], rowCount: 5 },
      "FROM content_opportunities WHERE status = 'draft'": { rows: [], rowCount: 10 },
      "NOT EXISTS": { rows: [], rowCount: 4 },
      "NOT IN": { rows: [], rowCount: 3 }
    };
    let submitCalledCount = 0;
    reviewService.submitDraftToReview = async () => { submitCalledCount++; return {}; };
    
    const dryRunReport = await service.runE2EPipeline({ dry_run: true });
    assert('Dry run returns valid execution_id', !!dryRunReport.execution_id);
    assert('Dry run sets simulated counts correctly', dryRunReport.analysis.processed === 5 && dryRunReport.review.submitted === 3);
    assert('Dry run skips calling specific actual services', submitCalledCount === 0);
    
    // 2. Full pipeline success case
    console.log('\n[2] Testing Full Pipeline...');
    dbQueryLog = [];
    submitCalledCount = 0;
    
    let analysisRunCount = 0;
    dbQueryResponses = {
      "FROM source_items WHERE status = 'new'": () => {
         analysisRunCount++;
         return analysisRunCount === 1 ? { rows: [{id: 's1'}, {id: 's2'}, {id: 's3'}], rowCount: 3 } : { rows: [], rowCount: 0 };
      },
      "FROM content_opportunities WHERE status = 'draft'": { rows: [{id:'o1'}], rowCount: 1 },
      "FROM content_briefs WHERE status = 'draft'": { rows: [{id:'b1'}, {id:'b2'}], rowCount: 2 },
      "FROM channel_drafts WHERE status = 'draft'": { rows: [{id:'d1'}, {id:'d2'}], rowCount: 2 },
      "SELECT id FROM review_queue_items WHERE draft_id = $1": { rows: [], rowCount: 0 } 
    };

    const fullReport = await service.runE2EPipeline();
    assert('Full pipeline completes with duration', fullReport.duration_ms >= 0);
    assert('Analysis processed correctly', fullReport.analysis.processed === 3 && fullReport.analysis.success === 3);
    assert('Review layer submitted 2 items', fullReport.review.submitted === 2);
    assert('Called submitDraftToReview 2 times', submitCalledCount === 2);

    // 3. Duplicate prevention test
    console.log('\n[3] Testing Duplicate Prevention...');
    submitCalledCount = 0;
    dbQueryResponses["SELECT id FROM review_queue_items WHERE draft_id = $1"] = { rows: [{id: 'existing_review'}], rowCount: 1 };
    
    const duplicateReport = await service.runE2EPipeline();
    assert('Skips items already in review queue', duplicateReport.review.skipped === 2);
    assert('Does not submit to review twice', submitCalledCount === 0);

    // 4. Partial failure case
    console.log('\n[4] Testing Partial Failure...');
    let genCount = 0;
    dbQueryResponses = {
       "FROM source_items WHERE status = 'new'": { rows: [{id:'s1'}], rowCount:1 },
       "FROM content_opportunities WHERE status = 'draft'": { rows: [{id:'o1'}], rowCount:1 },
       "FROM content_briefs WHERE status = 'draft'": () => {
         genCount++;
         if (genCount === 1) return { rows: [{id:'b1'}, {id:'failed_b2'}], rowCount: 2 };
         return { rows: [{id:'failed_b2'}], rowCount: 1 };
       },
       "FROM channel_drafts WHERE status = 'draft'": { rows: [], rowCount: 0 }
    };

    const partialFailureReport = await service.runE2EPipeline();
    assert('1 Generation success, 1 fail', partialFailureReport.generation.success === 1 && partialFailureReport.generation.failed === 1);
    assert('Identified failed ID exactly', partialFailureReport.generation.failed_ids[0] === 'failed_b2');

    // 5. Review queue insertion & Limits test
    console.log('\n[5] Testing Review Queue Safety & Limits...');
    dbQueryResponses["FROM channel_drafts WHERE status = 'draft'"] = { 
       rows: [{id:'d1'}, {id:'d2'}, {id:'d3'}, {id:'d4'}], 
       rowCount: 4 
    };
    dbQueryResponses["SELECT id FROM review_queue_items WHERE draft_id = $1"] = { rows: [], rowCount: 0 };
    
    const limitedReport = await service.runE2EPipeline({ limit: 2 });
    assert('Limit truncates processing batch correctly', limitedReport.review.submitted === 2);

  } catch (e: any) {
    console.error('Test execution error:', e);
  }

  console.log('\n═══════════════════════════════════════');
  console.log('E2E TEST RESULTS');
  console.log('═══════════════════════════════════════');
  results.forEach(r => {
    const detail = r.detail ? ` (${r.detail})` : '';
    console.log(`${r.status} ${r.name}${detail}`);
  });
  console.log(`\nTotal: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
  
  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch(e => {
  console.error(e);
  process.exit(1);
});
