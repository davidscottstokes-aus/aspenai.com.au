---
name: process-triage-and-simplifier
description: Audit a messy or existing workflow before automating it, separating the true end-to-end outcome from legacy steps and classifying every step into Delete, Combine, Fix Upstream, or Automate. Use whenever asked to simplify a process, triage a workflow before building an automation or skill, eliminate redundant steps, or stop automating broken workflows.
---

# Process Triage and Simplifier

Audit existing workflows, identify structural waste, delete obsolete gates, and unify disconnected steps prior to system configuration or automation.

## When to Use
- Reviewing raw Standard Operating Procedures (SOPs), rough process checklists, or team handoff memos.
- Evaluating auto-generated screen recordings, click traces, and Scribe Pro Personal captures (>25 steps, tab-switching, copy-paste loops).
- Interrogating legacy authorization gates, duplicate supervisor sign-offs, and manual status tracking checkpoints.

## Step-by-Step Execution Protocol
1. **Define the End-to-End Outcome**: State the single job to be done and the terminal state change in one declarative sentence.
2. **Map the Lightweight Current State**: Document Trigger, Inputs, Decision Points, Handoffs, and Outputs.
3. **Classify Every Step**: Assign each step to exactly one category:
   - **Delete**: Yields no measurable value, reflects outdated oversight, or creates redundant trails.
   - **Combine**: Shares context, uses identical source data, or occurs consecutively across artificial UI silos.
   - **Fix Upstream**: Exists solely to validate, clean, reformat, or chase missing data caused by broken input hygiene.
   - **Automate**: Contains structured logic, clear inputs, and deterministic routing suitable for system execution.
4. **Deliver Target-State Redesign**: Output a Classification Summary Table and a streamlined Target-State Sequence.
