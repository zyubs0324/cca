# Review Workflow: Content Operations System

This document defines the formal state machine and operational standards for the **Review (검수) Stage** in the CCA platform.

## 1. State Machine

The workflow follows a strict state transition model to ensure traceability:

| From State | Action | To State | Target Table |
| :--- | :--- | :--- | :--- |
| `draft` | **Submit to Review** | `in_review` | `channel_drafts` status updated |
| `in_review` | **Approve** (Checklist) | `ready` | Ready for publishing |
| `in_review` | **Reject** (Reason) | `draft` | Returned to content generator |
| `in_review` | **Edit & Approve** | `ready` | Content updated; **-20% Penalty** |

## 2. Review Quality Gates

### A. Mandatory Checklist
Approval is blocked unless the operator verifies all 5 quality dimensions:
1. **Fact Accuracy**: Verified against source data.
2. **Source Grounding**: All claims have valid references.
3. **Risk Profile**: No policy, brand, or legal risks identified.
4. **Structure**: Meets channel-specific formatting (e.g., YT scene breakdown).
5. **Tone & Style**: Adheres to the requested persona and brand voice.

### B. Safe-Editing Protocol
To prevent "Grounding Drift" (where human edits remove AI-calculated fact-checking boundaries), any manual edit triggers:
- **Confidence Penalty**: `-0.2` (20%) deduction from the AI confidence score.
- **Audit Flag**: `MANUALLY_EDITED` flag added to risk notes.
- **Traceability**: Both original and edited content are preserved in audit logs.

## 3. Rejection Reason Codes
Standardized reasons for operation analytics:
- `FACT_ERROR`: Factual inaccuracies found.
- `LOW_QUALITY`: Poor writing or AI hallucinations.
- `POLICY_RISK`: Potential brand or compliance violation.
- `DUPLICATION`: Highly similar to existing published content.

## 4. Audit Logging
Every action in the review queue generates an `audit_logs` entry:
- **`entity_type`**: `REVIEW`
- **`action`**: `SUBMIT`, `APPROVE`, `REJECT`, `EDIT_AND_APPROVE`
- **`payload`**: Includes checklist JSON, reason codes, and confidence deltas.
