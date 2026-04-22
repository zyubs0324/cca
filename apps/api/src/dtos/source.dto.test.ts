import { validateIngestSource } from './source.dto';

describe('validateIngestSource', () => {
  it('should throw error if source_type is missing', () => {
    const data = { title: 'Test Title', url: 'http://example.com' };
    expect(() => validateIngestSource(data)).toThrow('source_type is required');
  });

  it('should throw error if title is missing', () => {
    const data = { source_type: 'article', url: 'http://example.com' };
    expect(() => validateIngestSource(data)).toThrow('title is required');
  });

  it('should throw error if url is missing', () => {
    const data = { source_type: 'article', title: 'Test Title' };
    expect(() => validateIngestSource(data)).toThrow('url is required');
  });

  it('should throw error if url is invalid format', () => {
    const data = { source_type: 'article', title: 'Test Title', url: 'not-a-url' };
    expect(() => validateIngestSource(data)).toThrow(); // Should fail with current manual check
  });

  it('should return validated data if all required fields are present', () => {
    const data = {
      source_type: 'article',
      title: 'Test Title',
      url: 'http://example.com',
      author: 'Author Name',
    };
    const result = validateIngestSource(data);
    expect(result).toEqual({
      source_type: 'article',
      title: 'Test Title',
      url: 'http://example.com',
      author: 'Author Name',
      raw_payload: {},
      original_language: undefined,
      published_at: undefined,
      dedup_hash: undefined,
    });
  });
});
