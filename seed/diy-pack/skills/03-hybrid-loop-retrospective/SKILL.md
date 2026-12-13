---
name: hybrid-loop-retrospective
description: Run a post-build retrospective after creating workflows or skills to capture lessons, diagnose upstream friction, and refactor system boundaries before scaling further. Use whenever reviewing recently built skills or automations, turning manual workarounds into permanent fixes, or running a hybrid loop retrospective.
---

# Hybrid Loop Retrospective

Diagnose systemic breakdowns where human operators manually patch or clean up after automated steps or AI agents.

## When to Use
- Staff perform daily manual cleanups of bad AI formatting, date errors, or misrouted tasks.
- High exception rates or recurring manual overrides appear in post-deployment Scribe captures.

## Step-by-Step Execution Protocol
1. **Audit Human-AI Handoff Friction**: Catalog every manual edit, reformat, or override made after the AI/bot executes.
2. **Identify Root Upstream Defect**: Distinguish prompt/rule ambiguity from upstream data schema drift or missing guardrails.
3. **Refactor System Boundaries**: Update upstream prompt rules, add deterministic formatting checks, or halt automation during crisis/statutory policy shifts.
