# Planning Stage Documentation

This document describes the deterministic, rule-based planning logic implemented in Step 7 of the CCA system.

## 1. Planning Inputs
The planning service builds content briefs from structured `content_opportunity` data and related analysis metrics:
- **Opportunity Reason**: Derived from analysis scores (e.g., "High Business Fit").
- **Target Audience Hint**: Predictable placeholder based on topic keywords.
- **Content Angle**: Logical classification (Review vs. Trend vs. Tutorial) based on scoring profiles.
- **Confidence Context**: Propagation of scores from `topic_scores`.
- **Source References**: Direct links to the clustered `source_items`.

## 2. Deterministic Brief Generation
The `BriefBuilder` uses standard templates to ensure predictable output without generative risk:
- **Title Options**: 3 pre-defined variations per topic.
- **Key Message**: A standardized synthesis of the cluster's intent.
- **Supporting Points**: Top source titles used as evidence.
- **FAQ**: Standard "Risk/Benefit" questions tailored to the topic.

## 3. Risk Notes
Lightweight guidance for human operators is automatically generated:
- **Low Source Coverage**: Triggered if linked sources < 3.
- **Low Confidence**: Triggered if final score < 7.5.
- **Possible Overclaim Risk**: Standard warning for all derived briefs.
- **Factual Verification Recommended**: Mandatory operator review note.

## 4. Minimal API Path
- `POST /planning/run`: Executes the batch conversion of eligible opportunities.
- `GET /planning/briefs`: Lists all created briefs.
- `GET /planning/briefs/:id`: Shows detailed structured data for a specific brief.

## 5. Constraints
- **No Drafts**: Downstream channel draft generation is NOT implemented.
- **No Review Queue**: No automated injection into human review lists in this step.
- **Predictable**: No stochastic/random variation in generation.
