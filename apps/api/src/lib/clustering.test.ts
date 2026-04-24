// apps/api/src/lib/clustering.test.ts
import { ClusteringUtil, ClusterSource } from './clustering';

describe('ClusteringUtil.groupItems', () => {
  it('returns empty array for empty input', () => {
    expect(ClusteringUtil.groupItems([])).toEqual([]);
  });

  it('puts a single item into its own cluster', () => {
    const items: ClusterSource[] = [{ id: 'a', title: 'hello world' }];
    expect(ClusteringUtil.groupItems(items)).toEqual([['a']]);
  });

  it('groups items whose titles share >30% token overlap', () => {
    // overlap: ["AI","automation","workflow"] / max(4,4) = 0.75 ≥ 0.3
    const items: ClusterSource[] = [
      { id: 'a', title: 'AI automation workflow tools' },
      { id: 'b', title: 'AI automation workflow guide' },
    ];
    const clusters = ClusteringUtil.groupItems(items);
    expect(clusters).toHaveLength(1);
    expect(clusters[0]).toContain('a');
    expect(clusters[0]).toContain('b');
  });

  it('separates items whose titles share <30% token overlap', () => {
    // overlap: 0 / max(3,3) = 0 < 0.3
    const items: ClusterSource[] = [
      { id: 'a', title: 'machine learning algorithms' },
      { id: 'b', title: 'cooking recipes pasta' },
    ];
    const clusters = ClusteringUtil.groupItems(items);
    expect(clusters).toHaveLength(2);
  });

  it('groups items that share keyword overlap even with dissimilar titles', () => {
    // title overlap: ["title"] / max(4,4) = 0.25 < 0.3 — NOT similar by title
    // keyword overlap: ["AI","automation"] / max(2,2) = 1.0 ≥ 0.3 — SIMILAR
    const items: ClusterSource[] = [
      { id: 'a', title: 'completely different title one', keywords: ['AI', 'automation'] },
      { id: 'b', title: 'another unrelated title here', keywords: ['AI', 'automation'] },
    ];
    const clusters = ClusteringUtil.groupItems(items);
    expect(clusters).toHaveLength(1);
    expect(clusters[0]).toContain('a');
    expect(clusters[0]).toContain('b');
  });

  it('does not group items with keywords present on one side only', () => {
    // Titles share 0 tokens; b has no keywords → keyword branch is skipped → separate clusters
    const items: ClusterSource[] = [
      { id: 'a', title: 'quantum computing laboratory research', keywords: ['AI'] },
      { id: 'b', title: 'marine biology coral reef study' },
    ];
    const clusters = ClusteringUtil.groupItems(items);
    expect(clusters).toHaveLength(2);
  });

  it('ensures every id appears in exactly one cluster (no duplicates)', () => {
    const items: ClusterSource[] = [
      { id: 'a', title: 'AI automation workflow tools' },
      { id: 'b', title: 'AI automation workflow guide' },
      { id: 'c', title: 'completely different cooking topic' },
    ];
    const clusters = ClusteringUtil.groupItems(items);
    const allIds = clusters.flat();

    expect(allIds).toHaveLength(3);
    expect(new Set(allIds).size).toBe(3);
  });

  it('returns one cluster per item when none are similar', () => {
    // Each title uses entirely distinct vocabulary → no token overlap ≥ 0.3
    const items: ClusterSource[] = [
      { id: 'id-0', title: 'quantum computing breakthrough experiment' },
      { id: 'id-1', title: 'marine biology coral reef research' },
      { id: 'id-2', title: 'vintage car restoration mechanics guide' },
      { id: 'id-3', title: 'astronomical telescope observation results' },
    ];
    const clusters = ClusteringUtil.groupItems(items);
    expect(clusters).toHaveLength(4);
  });

  it('handles items with empty keywords gracefully', () => {
    const items: ClusterSource[] = [
      { id: 'a', title: 'some topic', keywords: [] },
      { id: 'b', title: 'other topic', keywords: [] },
    ];
    expect(() => ClusteringUtil.groupItems(items)).not.toThrow();
  });

  it('is case-insensitive when matching title tokens', () => {
    const items: ClusterSource[] = [
      { id: 'a', title: 'Artificial Intelligence Workflow Guide' },
      { id: 'b', title: 'artificial intelligence workflow tools' },
    ];
    const clusters = ClusteringUtil.groupItems(items);
    expect(clusters).toHaveLength(1);
  });
});
