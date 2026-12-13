---
name: workflow-skill-selector
description: Diagnose a workflow, Scribe capture, or operational process to select the optimal 1-to-3 AI consulting skill chain and verify a trainee's initial diagnostic conclusion. Use whenever a trainee, facilitator, or consultant asks which consulting skills apply to a workflow, wants to check or validate their initial skill selection against a Scribe workflow, or needs a diagnostic triage routing plan with mandatory escalation boundaries.
---

# Workflow Skill Selector

Diagnose operational defects in a workflow or Scribe capture, recommend the optimal 1-to-3 consulting skill chain, and verify a trainee's initial conclusion.

## Core Diagnostic Rules
1. **Never Recommend All 9 Skills Sequentially**: Map each workflow to a targeted **1-to-3 skill chain** based on primary failure modes. Flag over-engineering if irrelevant skills are selected.
2. **Respect Upstream-to-Downstream Order**: Structural cleanup skills (`process-triage-and-simplifier`, `workflow-portfolio-consolidator`, `automation-readiness-evaluator`, `hybrid-loop-retrospective`) run **first**. Verification, calibration, and control gates (`number-audit-reconciler`, `source-grounded-synthesis`, `judgment-calibration-trainer`, `human-in-the-loop-triage`, `binary-quality-gate`) run **second or third**.
3. **Check Boundary & Escalation Triggers**: Identify hard stops (June 30 year-end close, AASB standards, BAS/FBT/Div 129 tax rules, legal disputes, unredacted PII/secrets, clinical safety) requiring **Skill Enhancement** or **Human Intervention**.

## Step-by-Step Verification & Selection Workflow
1. **Inspect Workflow & Trainee Hypothesis**: Identify primary operational defects and evaluate the trainee's proposed skills, sequence, and escalation boundary.
2. **Map Defects to Consulting Skills**: Match only defects actually present in the capture.
3. **Check Sequence & Chaining Pattern**: Verify Clean & Gate, Consolidate & Gate, Verify & Gate, Bifurcate & Escalate, or Calibrate & Evaluate ordering.
4. **Deliver Structured Feedback**: Provide Verdict on Initial Conclusion, Primary Defects Identified, Recommended Skill Chain (1-3 Skills), and Governance & Escalation Boundary.
