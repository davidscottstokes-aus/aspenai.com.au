---
name: judgment-calibration-trainer
description: Calibrate AI decision-making against human judgment using blind historical test cases, diagnosing mismatches, and generating updated decision rules for reuse. Use whenever training AI to match evaluation standards, screening criteria, grading rubrics, or executive judgment on nuanced tasks.
---

# Judgment Calibration Trainer

Extract undocumented tacit human expertise and align AI reasoning with nuanced organizational judgment through blind historical testing.

## When to Use
- Scribe captures record an operator clicking "Approve" or "Reject" without capturing the invisible mental model behind the click.
- Calibrating refund goodwill rules, lead scoring overrides, or discretionary bonus/tender evaluations.

## Step-by-Step Execution Protocol
1. **Request Blind Historical Inputs**: Gather 3-5 historical cases with outcomes withheld.
2. **Evaluate Independently**: Score each case blind with binary determination, confidence score, and ranked rationale.
3. **Compare Against Ground Truth**: Reveal actual human decisions and isolate judgment divergences.
4. **Diagnose the Judgment Gap**: Identify over-indexed red flags, missed contextual variables, or risk-tolerance mismatches.
5. **Generate Reusable Decision Rules**: Codify findings into explicit IF/THEN/UNLESS rules for production skills.
