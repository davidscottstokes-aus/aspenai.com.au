# **AI Academy \- Trainee Diagnostic Decision Tree**

Auditing & Skill Selection Guide for Scribe Pro Personal Workflows

# **1\. Purpose & Core Rule**

The AI Consulting curriculum teaches 9 discrete operational intervention skills. When analyzing workflows captured via Scribe Pro Personal (Monthly Billing), inexperienced trainees often attempt to run every capture through all 9 skills sequentially.

**Applying all 9 consulting skills sequentially to a single workflow is strictly prohibited.**

Sequentially applying all skills produces severe cognitive overhead, excessive refactor costs, and bloated deliverable documentation. Real-world business operations demand targeted, surgical diagnosis. Trainees must execute the 3-Phase Diagnostic Framework:

* **Phase 1: Identify Primary Failure Mode.** Isolate the root systemic defect within the raw Scribe capture and assign its exact upstream diagnostic skill.  
* **Phase 2: Deploy a Targeted Skill Chain.** Execute a deliberate 1-to-3 skill chain ordered logically (clean and structure first, calibrate and verify second, enforce gates last).  
* **Phase 3: Run Boundary & Escalation Audits.** Enforce Scribe Pro Personal tier compliance (PII leak audits, export sync limits) and delineate between low-risk skill enhancement versus non-negotiable statutory human intervention.

```
[Raw Scribe Capture] 
        │
        ▼
[Phase 1: Primary Diagnosis] ───► Isolate Root Flaw (1 Core Upstream Skill)
        │
        ▼
[Phase 2: Chain Construction] ──► Select 1-to-3 Skill Pipeline (Upstream ➔ Gate)
        │
        ▼
[Phase 3: Boundary Execution] ──► Audit Tier Vulnerabilities + Human Escalation
```

# **2\. Phase 1: Primary Failure Mode Diagnostic Tree**

Examine the raw Scribe document (steps, screenshot content, side-panel notes, and cross-application jumps). Trace the symptoms through the decision tree below to identify the dominant upstream diagnostic skill.

```
                            START: Inspect Raw Scribe Capture
                                           │
         Is the process broken across duplicate spreadsheets or team trackers?
                                 ├── YES ──► [Skill 04: Workflow Portfolio Consolidator]
                                 └── NO
                                           │
         Does the workflow exceed 25 steps, loop copy-pastes, or toggle screens?
                                 ├── YES ──► [Skill 01: Process Triage & Simplifier]
                                 └── NO
                                           │
         Are there hardcoded formulas, unverified variances, or #REF!/FX cells?
                                 ├── YES ──► [Skill 07: Number Audit Reconciler]
                                 └── NO
                                           │
         Are staff manually correcting bad AI summaries or misrouted bot tasks?
                                 ├── YES ──► [Skill 03: Hybrid Loop Retrospective]
                                 └── NO
                                           │
         Are clicks made without stated criteria, or approvals highly subjective?
                                 ├── YES ──► [Skill 08: Judgment Calibration Trainer]
                                 └── NO
                                           │
         Does the Scribe AI Page invent policy, quote bad SLAs, or lack citations?
                                 ├── YES ──► [Skill 09: Source-Grounded Synthesis]
                                 └── NO
                                           │
         Is an automation failing due to unstructured inputs or <80% stability?
                                 ├── YES ──► [Skill 02: Automation Readiness Evaluator]
                                 └── NO
                                           │
         Does the step force high-stakes trade-offs (clinical, safety, spend)?
                                 └── YES ──► [Skill 06: Human-in-the-Loop Triage]
```

## **Symptom-to-Skill Diagnostic Reference**

| Primary Symptom in Scribe Capture | Root Failure Mechanism | Upstream Diagnostic Skill |
| :---- | :---- | :---- |
| \>25 discrete steps, continuous `Alt+Tab` / application switching, manual re-typing across windows | Structural Bloat & Redundant Loops | **Skill 01: Process Triage and Simplifier** |
| Multiple coordinators maintaining distinct copies of master trackers; parallel intake sheets | Portfolio Fragmentation & Siloed Ownership | **Skill 04: Workflow Portfolio Consolidator** |
| Process standardized \<80%; variable incoming document formats; automation fails on edge cases | Premature Automation of Unstable Paths | **Skill 02: Automation Readiness Evaluator** |
| Staff executing daily manual sweeps to clean hallucinated LLM text or fix failed RPA runs | Unmonitored Degradation of Hybrid Loops | **Skill 03: Hybrid Loop Retrospective** |
| Hardcoded FX rates, unverified rounding variances, broken cell references (`#REF!`), manual plug numbers | Quantitative Vulnerability & Integrity Risk | **Skill 07: Number Audit Reconciler** |
| Scribe AI Pages claiming unauthorized SLA turnaround times or inventing unbacked company policy | Ungrounded Generative Content / Hallucination | **Skill 09: Source-Grounded Synthesis** |
| Approver selects "Accept" or "Reject" based on unwritten mental models; inconsistent peer results | Tacit Operational Knowledge / Evaluator Drift | **Skill 08: Judgment Calibration Trainer** |
| Steps balancing clinical triage, non-standard enterprise spend, or severe logistical disruption | Complex Trade-offs Exceeding Algorithmic Scope | **Skill 06: Human-in-the-Loop Triage** |

# **3\. Phase 2: Multi-Skill Chaining Patterns**

Skills cannot be linked arbitrarily. Execution order dictates systemic stability. Trainees must always apply this linear principle:

```
[DIAGNOSE & CLEAN]        ➔        [VERIFY & CALIBRATE]        ➔        [ENFORCE GATE]
Skill 01, 04                       Skill 02, 03, 07, 08, 09             Skill 05, 06
```

1. **Diagnose & Clean Upstream First**: You cannot automate or calibrate a process that contains redundant screens, orphaned records, or bloated steps. Structural waste must be pruned prior to logic evaluation.  
2. **Verify & Calibrate Logic Second**: Once the workflow path is lean, audit numerical models, calibrate subjective rules, and verify reference sources.  
3. **Enforce Gating Last**: Verification filters, safety gates, and formal compliance thresholds must be applied as terminal checkpoints to prevent broken outputs from reaching production.

## **Core Chaining Architectures**

### **Pattern A: Clean & Gate**

* **Pipeline**: Skill 01 (Process Triage) ➔ Skill 05 (Binary Quality Gate)  
* **Architectural Rationale**: Strips manual copy-paste cycles and structural bloat down to a minimal standard operating path, then installs binary validation controls at terminal delivery points.  
* **Validated Curriculum Workflows**: Workflow 01, Workflow 15

### **Pattern B: Consolidate & Clean/Gate**

* **Pipeline**: Skill 04 (Portfolio Consolidator) ➔ Skill 01 (Process Triage) OR Skill 05 (Binary Quality Gate)  
* **Architectural Rationale**: Resolves multi-department spreadsheet sprawl into a single source of truth before eliminating internal task waste or establishing final verification acceptance criteria.  
* **Validated Curriculum Workflows**: Workflow 02, Workflow 07, Workflow 17

### **Pattern C: Verify & Gate**

* **Pipeline**: Skill 07 (Number Audit) OR Skill 09 (Source-Grounded Synthesis) ➔ Skill 05 (Binary Quality Gate)  
* **Architectural Rationale**: Reconciles quantitative formulas, currency conversions, and source claims against authoritative reference material before applying pass/fail publishing gates.  
* **Validated Curriculum Workflows**: Workflow 03, Workflow 08, Workflow 11, Workflow 12, Workflow 16, Workflow 18, Workflow 19, Workflow 20

### **Pattern D: Bifurcate & Escalate**

* **Pipeline**: Skill 02 (Automation Readiness) ➔ Skill 06 (HITL Triage) OR Skill 07 (Number Audit) ➔ Skill 05 (Binary Quality Gate)  
* **Architectural Rationale**: Evaluates incoming data variability to split tasks into programmatic execution versus structured human escalation paths for exception handling.  
* **Validated Curriculum Workflows**: Workflow 05, Workflow 09, Workflow 10

### **Pattern E: Calibrate & Evaluate**

* **Pipeline**: Skill 08 (Judgment Calibration) ➔ Skill 02 (Automation Readiness) OR Skill 01 (Process Triage)  
* **Architectural Rationale**: Extracts invisible, tacit mental models into explicit rubrics so the workflow can be accurately evaluated for systemic simplification or downstream tool automation.  
* **Validated Curriculum Workflows**: Workflow 04, Workflow 13

# **4\. Phase 3: Scribe Pro Personal Blind-Spot & Escalation Boundary Gate**

Because captures are recorded on **Scribe Pro Personal (\$35/seat/month)** rather than Enterprise tiers, trainees must audit captured artifacts for architectural blind spots before shipping consulting recommendations.

```
                    SCRIBE PRO PERSONAL ($35/SEAT) AUDIT
                                     │
      ┌──────────────────────────────┼──────────────────────────────┐
      ▼                              ▼                              ▼
[Redaction Check]             [History Check]               [Click Logic Check]
Scan raw capture for         Confirm whether logic         Detect missing tacit
unmasked PII/PHI/Secrets     predates the 7-day            rules behind recorded
(TFN, BSB, Med, Pass).       version history limit.        mouse interactions.
      │                              │                              │
      └──────────────────────────────┴──────────────────────────────┘
                                     │
                        CRITICAL DEFECT DETECTED?
                                     │
                  ├── YES ──► Immediate Skill 05 Intervention
                  └── NO  ──► Proceed to Boundary Classification
```

## **Mandatory Scribe Pro Personal Audit Checklist**

- [ ] **Manual Redaction Audit (PII/PHI/Credentials)**: Scribe Pro Personal lacks automated enterprise DLP redaction. Trainees must inspect every capture image for exposed Tax File Numbers (TFN), Medicare IDs, Bank-State-Branch (BSB) / Account numbers, Australian Passport numbers, and live API bearer tokens.  
  * *Violation Action*: **Mandatory immediate invocation of Skill 05: Binary Quality Gate** to enforce scrubbing and screenshot replacement before circulating the artifact.  
- [ ] **7-Day Version History Boundary Check**: The Pro Personal tier retains only a 7-day document revision history. Trainees must ensure operational baseline captures are exported to local markdown/PDF structures immediately. Edits made past the 7-day rolling window cannot be reverted via Scribe revision logs.  
- [ ] **Missing Click Logic Check**: Scribe captures *where* an operator clicked, not *why*. If an operator clicks an approval button without documented systemic validation, flag the step for tacit evaluation.

## **Boundary Thresholds: Skill Enhancement vs. Human Intervention**

Trainees must determine whether an identified defect should be solved through standard workflow refactoring (Skill Enhancement) or flagged as a hard stop requiring specialized professional escalation (Human Intervention).

```
                            CLASSIFICATION THRESHOLD
                                       │
        Is the issue a recurring operational friction or prompt error?
                                       │
            ├── YES ──► SKILL ENHANCEMENT
            │           Refactor via Skill 01, 04, 08, 09 internally.
            │
            └── NO  ──► Is it statutory, fiscal close, legal, or life-safety?
                        │
                        └── YES ──► HUMAN INTERVENTION (HARD STOP)
                                    Cease workflow design. Hand off to specialist.
```

### **Skill Enhancement Triggers (Internal Refactor)**

* Recurring tacit approval logic (e.g., standardizing goodwill refund allowances up to \$50 as seen in Workflow 04).  
* Format inconsistencies across operational pipelines (e.g., correcting MM/DD/YYYY vs DD/MM/YYYY dates in Workflow 06).  
* Documented team-level SOP updates that do not impact legal, tax, or health safety compliance.

### **Human Intervention Triggers (Statutory Hard Stops)**

When a workflow crosses legal, regulatory, health, or statutory balance sheet boundaries, trainees must halt workflow automation and route the file to the responsible role.

| Boundary Trigger | Regulatory / Operational Scope | Required Human Escalation Specialist |
| :---- | :---- | :---- |
| **EOFY Accruals & Stocktake** | June 30 balance sheet adjustments, STP finalisation, physical inventory writes | **Chartered Accountant / Certified Practicing Accountant** |
| **Statutory Lease Accounting** | Recognition of right-of-use assets and long-term liabilities under AASB 16 | **Senior Technical Financial Controller** |
| **Not-for-Profit Income** | Revenue vs capital grant recognition criteria under AASB 1058 / AASB 15 | **Specialist Audit Partner / NFP Advisor** |
| **Statutory Tax Submissions** | BAS lodgments, Fringe Benefits Tax (FBT) calculations, Division 129 caps | **Registered BAS Agent / Registered Tax Agent** |
| **Breach of Law / Dispute** | Contract repudiation, employment tribunals, statutory demands, NDAs | **Qualified Legal Counsel (In-House / External)** |
| **Credential / Data Leak** | Exposed plain-text API secrets, bulk client PII breaches, compromised networks | **Chief Information Security Officer (CISO) / SecOps Lead** |
| **Clinical Patient Safety** | Diagnostic routing, medical prescription issuance, patient triage urgency | **Registered Clinical Nurse Consultant / Medical Practitioner** |
| **Material Balance Sheet Risk** | Unhedged foreign currency exchange exposures, unverified capital write-downs | **Chief Financial Officer (CFO) / Head of Risk** |

# **5\. Quick Self-Check Verification Tip**

Before checking your diagnostic solution against the Master Answer Key, trainees should leverage the AI Academy internal assistant environment to double-check their line of reasoning.

```
   [Your Diagnostic Hypothesis]
               │
               ▼
   Execute: workflow-skill-selector
               │
               ├─► Review Suggested Skill Pipeline
               ├─► Check Boundary Escalation Warnings
               │
               ▼
   Compare vs Master Answer Key
```

Run the prompt:  
`Execute workflow-skill-selector on Workflow [XX]`

1. Compare the generated skill chain against your selected Phase 1 primary failure mode and Phase 2 chaining pattern.  
2. If your choice diverges, verify whether you diagnosed a secondary symptom (such as automated formatting) instead of the upstream structural driver (such as multi-team tracker fragmentation).  
3. Ensure your analysis identified all Phase 3 Scribe Pro Personal manual redaction triggers and Australian statutory escalation boundaries prior to final sign-off.

