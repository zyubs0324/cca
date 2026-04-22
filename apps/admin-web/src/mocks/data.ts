// apps/admin-web/src/mocks/data.ts

export interface Source {
  id: string;
  url: string;
  name: string;
  status: 'new' | 'analyzed' | 'archived';
}

export interface Topic {
  id: string;
  name: string;
  sourceId: string;
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface Opportunity {
  id: string;
  topicId: string;
  title: string;
  probability: number;
}

export interface Brief {
  id: string;
  opportunityId: string;
  title: string;
  audience: string;
  angle: string;
  status: 'draft' | 'ready';
}

export interface Draft {
  id: string;
  briefId: string;
  title: string;
  channel: string;
  status: 'generated' | 'reviewing';
  confidence: number;
}

export interface ReviewItem extends Draft {
  riskNotes: string;
  sourceReferences: string[];
}

// Deterministic Dataset representing the lineage
const MOCK_SOURCE: Source = {
  id: 'src-1',
  url: 'https://news.example.com/ai-trends',
  name: 'AI Trends 2026',
  status: 'analyzed',
};

const MOCK_TOPIC: Topic = {
  id: 'top-1',
  name: 'Multi-Agent Systems Synergy',
  sourceId: 'src-1',
  sentiment: 'positive',
};

const MOCK_OPPORTUNITY: Opportunity = {
  id: 'opp-1',
  topicId: 'top-1',
  title: 'Operational Efficiency via AI Agents',
  probability: 0.85,
};

const MOCK_BRIEF: Brief = {
  id: 'bri-1',
  opportunityId: 'opp-1',
  title: 'Building an Autonomous Content Stack',
  audience: 'CTOs & Tech Leads',
  angle: 'Hands-on architectural guide',
  status: 'ready',
};

const MOCK_DRAFT: Draft = {
  id: 'dra-1',
  briefId: 'bri-1',
  title: 'The Future of Content: Multi-Agent Architectures',
  channel: 'Tech Blog',
  status: 'reviewing',
  confidence: 0.92,
};

const MOCK_REVIEW: ReviewItem = {
  ...MOCK_DRAFT,
  riskNotes: 'Slight technical jargon overflow in section 3.',
  sourceReferences: ['AI Trends 2026', 'Agentic Workflows Whitepaper'],
};

export const MOCK_DATA = {
  sources: [MOCK_SOURCE],
  topics: [MOCK_TOPIC],
  opportunities: [MOCK_OPPORTUNITY],
  briefs: [MOCK_BRIEF],
  drafts: [MOCK_DRAFT],
  reviewQueue: [MOCK_REVIEW],
  promptRules: [
    { id: 'pr-1', name: 'Technical Analysis Prompt', version: '1.2.0' },
    { id: 'pr-2', name: 'Blog Post Generation Prompt', version: '2.0.1' },
  ],
  auditLogs: [
    { id: 'log-1', action: 'Topic Discovered', user: 'System', timestamp: '2026-04-13 09:12:00' },
    { id: 'log-2', action: 'Draft Created', user: 'AI Agent', timestamp: '2026-04-13 10:05:00' },
  ],
};
