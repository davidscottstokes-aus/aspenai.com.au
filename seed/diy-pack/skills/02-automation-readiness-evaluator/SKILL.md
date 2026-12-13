---
name: automation-readiness-evaluator
description: Test whether a candidate task or recurring workflow is ready to be automated or turned into a skill versus needing upstream cleanup or simplification first. Use whenever asked if a task should be automated, wants to evaluate a skill idea before building, or needs a Build Now vs. Simplify First vs. Do Not Automate verdict.
---

# Automation Readiness Evaluator

Determine whether a target task possesses deterministic rules, structured data pipelines, and a justifiable return on effort before building automations.

## When to Use
- Pre-draft assessment before writing prompts, API connectors, or automation scripts.
- Separating the 80% standard operating path from rare 20% edge cases.
- Issuing a formal implementation verdict: **Build Now**, **Simplify First**, or **Do Not Automate**.

## Step-by-Step Execution Protocol
1. **Assess Four Readiness Dimensions**:
   - **Outcome Value**: Minimum 3-5 hours saved weekly or material elimination of high-frequency transactional errors.
   - **Input Cleanliness**: Source data must be programmatic or map directly to consistent key-value structures.
   - **Exception Frequency**: >=80% of total volume must follow the primary standard operating path.
   - **Failure Cost & Verification**: Output must be verifiable via automated rules, or error consequence must be low-risk.
2. **Separate Standard Path from Edge Cases**: Isolate the 80% deterministic baseline and quarantine irregular variants into human review queues.
3. **Issue a Clear Verdict**:
   - **Verdict A: Build Now**: Inputs structured, rule-based logic, <20% exceptions.
   - **Verdict B: Simplify First**: Logic clear, but upstream inputs are fragmented or messy.
   - **Verdict C: Do Not Automate**: Non-standardized, highly subjective, low-volume, or high catastrophic failure risk.
