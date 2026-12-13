---
name: binary-quality-gate
description: Design or enforce 4 to 6 binary (Yes/No) quality checks on AI outputs, forcing iterative self-correction on any No before delivering the final output with a transparent verification checklist. Use whenever creating quality rubrics or auditing high-stakes deliverables before delivery.
---

# Binary Quality Gate

Replace subjective ratings with 4 to 6 rigid, deterministic pass/fail assertions (YES/NO). A deliverable must satisfy 100% of criteria simultaneously.

## When to Use
- Enforcing pre-delivery sanitization on Scribe Pro Personal exports (which lack automated Enterprise PII/PHI redaction).
- Gating high-stakes financial, legal, compliance, or operational deliverables before external release.

## Step-by-Step Execution Protocol
1. **Determine Mode**: Mode A (Rubric Builder) or Mode B (Pre-Delivery Gate).
2. **Enforce Binary Criteria (4-6 YES/NO Checks)**:
   - Target Clarity: Precise UI element names rather than vague coordinates.
   - Prerequisite Scope: Explicit permissions, browser states, and URLs listed before Step 1.
   - Data Sanitization: All PII, TFNs, Medicare IDs, BSB/account numbers, passport IDs, and API keys redacted.
   - Action Atomicity: One primary user action per numbered step.
   - Outcome Validation: Explicit system confirmation check at completion.
3. **Iterate Until All Checks Pass**: Any NO halts delivery and forces internal correction before re-auditing from scratch.
4. **Append Verification Sign-Off**: Output the compact Binary Quality Verification checklist confirming all YES results.
