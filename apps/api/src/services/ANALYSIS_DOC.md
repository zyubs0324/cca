# Analysis Stage Documentation

This document describes the clustering and scoring logic implemented in Step 6 of the CCA system.

## 1. Batch Clustering Logic
The system uses a **deterministic token-based clustering** algorithm located in `ClusteringUtil`.

- **Scope**: Clusters only within the current analysis run (batch).
- **Rule 1: Token Overlap**:
    - Titles are normalized (lowercase, punctuation removed).
    - Intersection of unique tokens is calculated.
    - Match if `overlap / max_length >= 0.3`.
- **Rule 2: Keyword Overlap**:
    - If `raw_payload` contains keywords, match if keyword overlap >= 0.3.

## 2. Scoring Metrics
Six metrics are calculated for each cluster, normalized on a scale of 0.0 to 10.0.

| Metric | Logic | Weight |
| :--- | :--- | :--- |
| **Freshness** | 10.0 if newest source < 24h old. Decays to 0 over 7 days. | 15% |
| **Popularity** | Aggregate engagement (likes, views, comments) from `raw_payload`. | 25% |
| **Question Intent** | Detects "?" or "how to" patterns in titles. | 20% |
| **Business Fit** | Match count against "AI", "Automation", "Workflow", "Integration", "Efficiency". | 30% |
| **Confidence** | Proportional to cluster size (1 source = 2.0, 5+ sources = 10.0). | 10% |
| **Final Score** | Weighted sum of the above. | 100% |

## 3. Content Opportunity Creation
- **Rule**: If a cluster's `final_score` exceeds **7.0**, a new `content_opportunity` record is created with status `draft`.

## 4. Intentionally NOT Implemented
- **No Historical Match**: New items are not matched against existing clusters.
- **No NLP/LLM**: Clustering and scoring are purely deterministic (regex/token matching).
- **No Refactoring**: Cleanup was restricted to syntax restoration of corrupted files.
