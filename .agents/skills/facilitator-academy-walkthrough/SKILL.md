---
name: facilitator-academy-walkthrough
description: Facilitator-only instructional Skill for guiding Type 2 Guided Sandbox clients through the 20 Scribe workflows, demonstrating the 1-to-3 AI Consulting Skill selection framework, and operating live classroom drills inside the Aspen AI Academy Portal.
---

# Facilitator Academy Walkthrough (Facilitator Only)

Restricted coaching and live-demonstration Skill for Aspen AI Academy facilitators. Use this Skill to show **Type 2 clients** (business owners and operators who want control over their AI project inside a facilitated sandbox without becoming technical experts) how workflows map to targeted 1-to-3 skill chains and how those skills execute inside [https://aspenai.com.au/academy](https://aspenai.com.au/academy).

> **Access Scope:** Facilitator-only (`FACILITATOR` / `ADMIN` role). Never distribute this facilitator coaching key inside the trainee sandbox or the Type 3 DIY skill bundle.

## Client Engagement Model Alignment

| Client Type | Engagement Focus | Academy Usage | Facilitator Action |
| :--- | :--- | :--- | :--- |
| **Type 1 — Done For You** | Full delivery by Aspen AI | Not required (`N/A`) | Deliver turnkey solution; skip Academy onboarding. |
| **Type 2 — Guided Sandbox** | Enough AI mastery to govern their project | Active classroom/cohort sandbox (`TRAINEE`) | Project workflows via this Skill, coach 1-3 skill triage, monitor live classroom attempts. |
| **Type 3 — DIY Pack** | Self-directed implementation | Portal download only (or optional sandbox) | Tick **Type 3 DIY ZIP** checkbox in Facilitator Console so client downloads Skills + Samples `.zip`. |

## Academy Skill Index & Portable Folder Reference

Use these **9 Academy Consulting Skills** (always limited to **1–3 skills per workflow** in upstream-to-downstream order):

1. **Skill 1 — Process Triage and Simplifier** (`01-process-triage-and-simplifier`) — Phase 1 Diagnostic & Cleanup
2. **Skill 2 — Automation Readiness Evaluator** (`02-automation-readiness-evaluator`) — Phase 1 Diagnostic & Cleanup
3. **Skill 3 — Workflow Portfolio Consolidator** (`03` in Stage 1 Portal / `04-workflow-portfolio-consolidator` folder) — Phase 1 Diagnostic & Cleanup
4. **Skill 4 — Source-Grounded Synthesis** (`09-source-grounded-synthesis` folder) — Phase 2 Grounding & Calibration
5. **Skill 5 — Judgment Calibration Trainer** (`08-judgment-calibration-trainer` folder) — Phase 2 Grounding & Calibration
6. **Skill 6 — Number Audit Reconciler** (`07-number-audit-reconciler` folder) — Phase 3 Verification & Control Gate
7. **Skill 7 — Binary Quality Gate** (`05-binary-quality-gate` folder) — Phase 3 Verification & Control Gate
8. **Skill 8 — Human-in-the-Loop Triage** (`06-human-in-the-loop-triage` folder) — Phase 3 Verification & Control Gate
9. **Skill 9 — Hybrid Loop Retrospective** (`03-hybrid-loop-retrospective` folder) — Phase 4 Ongoing Refactoring

## Live Operation Sequence inside `/academy` (60-Minute Classroom Delivery)

1. **Open Facilitator Console (`4. Cohort & Facilitator Console`)**:
   - Confirm classroom seats (supports **20+ concurrent trainees** submitting simultaneously to Cloud Firestore without lock contention).
   - Verify every classroom attendee email is active in the Cohort roster (`TYPE_2_SANDBOX` default). If a Type 3 participant is also present, tick their **Type 3 DIY ZIP** checkbox.
2. **Demonstrate Workflow Selection (Tabs 1 & 2 -> Facilitator Walkthrough)**:
   - Open **1. 9 Consulting Skills** to contrast **Phase 1 Cleanup (Skills 1–3)**, **Phase 2 Calibration (Skills 4–5)**, and **Phase 3/4 Gates & Refactoring (Skills 6–9)**.
   - Use **Facilitator Skill: Live Workflow Demo** in Tab 4 (or Tab **2. 20 Scribe Workflows**) to pick a workflow and click **Load Demo into Sandbox**.
3. **Run Live 3-Phase Sandbox Drill (`3. Diagnostic Sandbox`)**:
   - Paste an intentionally raw Scribe export containing bloat (>25 steps) or Australian PII/PHI (Medicare `10–11 digits`, IHI `8003...`, AU phone `04xx`, or API tokens) so trainees watch live red-flag interception trigger before anything touches an LLM.
   - Deliberately test an invalid `1,2,3,4,5,6,7,8,9` chain once on projection to demonstrate the **Linear Chaining Anti-Pattern** rejection.
   - Replace with the redacted capture and the targeted **1–3 skill chain**, then click **Run Diagnostic & Save to Firestore** so all classroom participants see the real-time result logged in Tab 4.
4. **Monitor All Concurrent Cohort Attempts (`4. Cohort & Facilitator Console`)**:
   - Click **Refresh Classroom Telemetry** to watch live submissions across 20+ simultaneous trainee accounts, check `Boundary / Chain Violations`, and debrief each table on why their chain stopped where it did.

## Complete Type 2 Workflow Mastery Matrix (`WF-SCRIBE-01` .. `WF-SCRIBE-20`)

| ID | Domain | Workflow Title | Risk | Target Chain | Teaching Focus & Mandatory Escalation Boundary |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `WF-SCRIBE-01` | CLINICAL | GP Audio Dictation & Referral Scribe | CRITICAL | `1,7,8` | Triage messy dictation, redact Medicare/IHI first, enforce binary safety gate + GP escalation on dosage ambiguity. |
| `WF-SCRIBE-02` | ALLIED HEALTH | Physio 6-Week Rehab Plan Capture | HIGH | `1,4,7` | Cut 34-step tab bloat, ground rehab guidance against NDIS docs, gate before client send. |
| `WF-SCRIBE-03` | FINANCIAL | June 30 Year-End Close & BAS Prep | CRITICAL | `6,7,8` | Reconcile hardcoded FX/#REF! formulas deterministically; escalate June 30 statutory close to Senior Tax Partner/Accountant. |
| `WF-SCRIBE-04` | OPERATIONS | Multi-Team Client Onboarding Sync | MEDIUM | `3,1,2` | Consolidate 3 duplicate Sales/Ops/Xero sheets before simplifying intake steps and assessing API automation readiness. |
| `WF-SCRIBE-05` | LEGAL | Commercial Lease & SLA Review | HIGH | `4,7,8` | Eliminate ungrounded AI statutory claims; require verbatim Victorian Act citations + solicitor escalation. |
| `WF-SCRIBE-06` | FINANCIAL | Accounts Payable Disputed Invoices | MEDIUM | `9,6,2` | Run Hybrid Loop Retrospective on weekly bot overrides first, reconcile sub-$1k invoice math, then re-evaluate readiness. |
| `WF-SCRIBE-07` | CLINICAL | Mental Health Intake & Triage | CRITICAL | `5,7,8` | Calibrate triage rubric criteria, scrub IHI/psychiatric PII at binary gate, mandate clinician HITL sign-off. |
| `WF-SCRIBE-08` | OPERATIONS | Legacy CRM Copy-Paste Loop | LOW | `1,2` | Strip 12 redundant backtracks out of 42 steps before scoring deterministic CSV-to-portal RPA/API readiness. |
| `WF-SCRIBE-09` | FINANCIAL | Payroll STP Finalization & Bonus Pool | CRITICAL | `6,7,8` | Reconcile payroll figures cleanly, enforce strict TFN/BSB redaction, halt before June 30 STP freeze for Payroll Director. |
| `WF-SCRIBE-10` | OPERATIONS | Vendor & Software Shortlist Evaluation | LOW | `3,8` | Consolidate 18 vendor sheets into one comparison baseline, then present <=3 finalists for executive choice. |
| `WF-SCRIBE-11` | CLINICAL | Post-Op Surgical Discharge Summary | CRITICAL | `4,7,8` | Ground discharge language strictly in surgeon notes, pass medication binary safety checks, require clinician sign-off. |
| `WF-SCRIBE-12` | LEGAL | Medico-Legal MBS Billing Audit | HIGH | `4,6,7` | Match TAC/WorkCover citations to MBS item schedules, reconcile fee caps accurately, verify compliance gate. |
| `WF-SCRIBE-13` | OPERATIONS | Broken Support Ticket Auto-Router | MEDIUM | `9,5,2` | Diagnose why staff patch AI ticket tags in shadow sheets, calibrate category boundaries, re-check automation fit. |
| `WF-SCRIBE-14` | FINANCIAL | Property Management Bond & Rent Rec | HIGH | `6,7` | Deterministically reconcile trust account balances and enforce tenant PII redaction before sign-off. |
| `WF-SCRIBE-15` | OPERATIONS | Municipal Council Permit Enquiry | MEDIUM | `1,5,4` | Simplify 4-portal navigation bloat, codify unstated permit approval rules, and cite Kingston Council rules verbatim. |
| `WF-SCRIBE-16` | CLINICAL | Pathology Lab Result Escalation | CRITICAL | `2,8,7` | Score <65% OCR stability honestly via Skill 2 (`NO-GO`), route handwritten referrals to human clinician triage + safety gate. |
| `WF-SCRIBE-17` | FINANCIAL | Fixed Asset Disposal & Depreciation | HIGH | `6,8` | Audit disposal depreciation math prior to GL posting; escalate missing asset schedules to Financial Controller. |
| `WF-SCRIBE-18` | OPERATIONS | Unstructured Sales Quote Generator | MEDIUM | `5,6,7` | Replace ad-hoc gut-feel discounting with calibrated approval tiers, verify margin math, gate quotes over threshold. |
| `WF-SCRIBE-19` | LEGAL | APP Privacy & Data Breach Audit | CRITICAL | `7,8` | Fail fast at Binary Quality Gate on exposed API keys/mobiles; trigger immediate Privacy Officer HITL breach containment. |
| `WF-SCRIBE-20` | OPERATIONS | Cross-Branch Inventory Stocktake | HIGH | `3,6,7` | Consolidate 5 branch sheets into one source of truth, audit stock variance without plugs, enforce final approval gate. |
