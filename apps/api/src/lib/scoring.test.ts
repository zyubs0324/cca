// apps/api/src/lib/scoring.test.ts
import { ScoringUtil, ScoringInput } from './scoring';

const recentDate = () => new Date();
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

describe('ScoringUtil.calculate', () => {
  describe('empty input', () => {
    it('returns all-zero scores for empty source array', () => {
      expect(ScoringUtil.calculate([])).toEqual({
        freshness: 0,
        popularity: 0,
        questionIntent: 0,
        businessFit: 0,
        confidence: 0,
        final: 0,
      });
    });
  });

  describe('freshness', () => {
    it('gives 10 for a source created within the last 24 hours', () => {
      const source: ScoringInput = { title: 'New Article', createdAt: recentDate(), rawPayload: {} };
      expect(ScoringUtil.calculate([source]).freshness).toBe(10);
    });

    it('gives 0 for a source older than 7 days', () => {
      const source: ScoringInput = { title: 'Old Article', createdAt: daysAgo(8), rawPayload: {} };
      expect(ScoringUtil.calculate([source]).freshness).toBe(0);
    });

    it('gives a score between 0 and 10 for a source 3 days old', () => {
      const source: ScoringInput = { title: 'Mid Article', createdAt: daysAgo(3), rawPayload: {} };
      const { freshness } = ScoringUtil.calculate([source]);
      expect(freshness).toBeGreaterThan(0);
      expect(freshness).toBeLessThan(10);
    });
  });

  describe('popularity', () => {
    it('gives 0 when rawPayload has no engagement fields', () => {
      const source: ScoringInput = { title: 'No Engagement', createdAt: recentDate(), rawPayload: {} };
      expect(ScoringUtil.calculate([source]).popularity).toBe(0);
    });

    it('caps popularity at 10 for very high engagement', () => {
      const source: ScoringInput = {
        title: 'Viral Post',
        createdAt: recentDate(),
        rawPayload: { likes: 5000, views: 100000, comments: 500 },
      };
      expect(ScoringUtil.calculate([source]).popularity).toBe(10);
    });

    it('calculates partial popularity for moderate engagement', () => {
      // likes:100 → 100, views:1000/100 → 10, comments:0 → 0 | total=110, avg=110, score=min(10, 11)=10
      // Try smaller values: likes:10, views:100, comments:0 → 10+1+0=11, avg=11, score=min(10,1.1)=1.1
      const source: ScoringInput = {
        title: 'Moderate Post',
        createdAt: recentDate(),
        rawPayload: { likes: 10, views: 100 },
      };
      const { popularity } = ScoringUtil.calculate([source]);
      expect(popularity).toBeGreaterThan(0);
      expect(popularity).toBeLessThanOrEqual(10);
    });
  });

  describe('questionIntent', () => {
    it('gives 0 for titles with no question patterns', () => {
      const source: ScoringInput = { title: 'Enterprise Software Report', createdAt: recentDate(), rawPayload: {} };
      expect(ScoringUtil.calculate([source]).questionIntent).toBe(0);
    });

    it('gives 10 when all sources have question patterns', () => {
      const sources: ScoringInput[] = [
        { title: 'How to use AI?', createdAt: recentDate(), rawPayload: {} },
        { title: 'Why automation matters?', createdAt: recentDate(), rawPayload: {} },
      ];
      expect(ScoringUtil.calculate(sources).questionIntent).toBe(10);
    });

    it('gives proportional score when only some sources have question patterns', () => {
      const sources: ScoringInput[] = [
        { title: 'How to use AI?', createdAt: recentDate(), rawPayload: {} },
        { title: 'Enterprise Software Report', createdAt: recentDate(), rawPayload: {} },
      ];
      // 1 of 2 match → 0.5 * 10 = 5
      expect(ScoringUtil.calculate(sources).questionIntent).toBe(5);
    });

    it('detects Korean question patterns (어떻게, 왜, 방법)', () => {
      const sources: ScoringInput[] = [
        { title: 'AI 어떻게 활용할까', createdAt: recentDate(), rawPayload: {} },
        { title: '왜 자동화가 필요한가', createdAt: recentDate(), rawPayload: {} },
      ];
      expect(ScoringUtil.calculate(sources).questionIntent).toBe(10);
    });
  });

  describe('businessFit', () => {
    it('gives 0 when no business keywords match', () => {
      const source: ScoringInput = { title: 'Cooking Recipes for Beginners', createdAt: recentDate(), rawPayload: {} };
      expect(ScoringUtil.calculate([source]).businessFit).toBe(0);
    });

    it('gives score proportional to keyword matches', () => {
      // "AI Automation" → 2 matches → (2/2)*10 = 10
      const source: ScoringInput = {
        title: 'AI Automation in the Enterprise',
        createdAt: recentDate(),
        rawPayload: {},
      };
      expect(ScoringUtil.calculate([source]).businessFit).toBeGreaterThan(0);
    });

    it('caps businessFit at 10', () => {
      // All 5 keywords in title
      const source: ScoringInput = {
        title: 'AI Automation Workflow Integration Efficiency',
        createdAt: recentDate(),
        rawPayload: {},
      };
      expect(ScoringUtil.calculate([source]).businessFit).toBeLessThanOrEqual(10);
    });
  });

  describe('confidence', () => {
    it('gives 2 for a single source', () => {
      const source: ScoringInput = { title: 'Article', createdAt: recentDate(), rawPayload: {} };
      expect(ScoringUtil.calculate([source]).confidence).toBe(2);
    });

    it('gives 10 for 5 or more sources', () => {
      const sources: ScoringInput[] = Array.from({ length: 5 }, (_, i) => ({
        title: `Source ${i}`,
        createdAt: recentDate(),
        rawPayload: {},
      }));
      expect(ScoringUtil.calculate(sources).confidence).toBe(10);
    });

    it('caps confidence at 10 even for 10+ sources', () => {
      const sources: ScoringInput[] = Array.from({ length: 10 }, (_, i) => ({
        title: `Source ${i}`,
        createdAt: recentDate(),
        rawPayload: {},
      }));
      expect(ScoringUtil.calculate(sources).confidence).toBe(10);
    });
  });

  describe('final score', () => {
    it('is always between 0 and 10', () => {
      const sources: ScoringInput[] = [
        { title: 'How to use AI Automation Workflow?', createdAt: recentDate(), rawPayload: { likes: 500, views: 10000 } },
      ];
      const { final } = ScoringUtil.calculate(sources);
      expect(final).toBeGreaterThanOrEqual(0);
      expect(final).toBeLessThanOrEqual(10);
    });

    it('returns scores rounded to 2 decimal places', () => {
      const source: ScoringInput = { title: 'Test Article', createdAt: recentDate(), rawPayload: { likes: 33 } };
      const result = ScoringUtil.calculate([source]);
      const hasMaxTwoDecimals = (n: number) => Number(n.toFixed(2)) === n;

      expect(hasMaxTwoDecimals(result.freshness)).toBe(true);
      expect(hasMaxTwoDecimals(result.popularity)).toBe(true);
      expect(hasMaxTwoDecimals(result.questionIntent)).toBe(true);
      expect(hasMaxTwoDecimals(result.businessFit)).toBe(true);
      expect(hasMaxTwoDecimals(result.confidence)).toBe(true);
      expect(hasMaxTwoDecimals(result.final)).toBe(true);
    });

    it('weights are applied correctly (total weight = 1.0)', () => {
      // A source with all-max inputs should yield final close to 10
      const source: ScoringInput = {
        title: 'How to use AI Automation Workflow Integration?',
        createdAt: recentDate(),
        rawPayload: { likes: 10000, views: 1000000, comments: 2000 },
      };
      const { final } = ScoringUtil.calculate(Array.from({ length: 5 }, () => source));
      expect(final).toBe(10);
    });
  });
});
