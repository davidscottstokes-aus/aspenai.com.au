# Aspen AI Academy — 20 Scribe Workflow Sample Cases Reference

Use these 20 real-world case profiles to test your installed DIY Consulting Skills (`workflow-skill-selector` + Skills 1–9). Remember the core rule: **diagnose the root defect first, apply a focused 1-to-3 skill chain in upstream-to-downstream order, never run all 9 sequentially, and enforce strict APP Privacy / PII redaction before sending live client data to any model.**

| Workflow ID | Domain | Title | Risk | Case Context | Expected Chain (Portal IDs) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `WF-SCRIBE-01` | CLINICAL | GP Audio Dictation & Referral Scribe | CRITICAL | Bayside GP clinic capturing 15-min consult export with unredacted Medicare numbers and ambiguous medication dosing. | `1,7,8` |
| `WF-SCRIBE-02` | ALLIED HEALTH | Physio 6-Week Rehab Plan Capture | HIGH | Mordialloc physiotherapy clinic exporting 34-step patient intake with duplicate tab switches and NDIS codes. | `1,4,7` |
| `WF-SCRIBE-03` | FINANCIAL | June 30 Year-End Close & BAS Prep | CRITICAL | Melbourne accounting practice Scribe showing hardcoded FX rates, #REF! plugs, and unverified GST variances. | `6,7,8` |
| `WF-SCRIBE-04` | OPERATIONS | Multi-Team Client Onboarding Sync | MEDIUM | Three separate Scribe captures across Sales, Ops, and Xero billing creating duplicate client trackers. | `3,1,2` |
| `WF-SCRIBE-05` | LEGAL | Commercial Lease & SLA Review | HIGH | Law firm paralegal using Scribe AI summary that invents statutory cooling-off periods without Victorian Act citations. | `4,7,8` |
| `WF-SCRIBE-06` | FINANCIAL | Accounts Payable Disputed Invoices | MEDIUM | Staff manually overriding an OCR invoice bot every Friday for supplier bills under $1,000 AUD. | `9,6,2` |
| `WF-SCRIBE-07` | CLINICAL | Mental Health Intake & Triage | CRITICAL | Psychology practice capture containing sensitive psychiatric notes, IHI numbers, and subjective triage clicks. | `5,7,8` |
| `WF-SCRIBE-08` | OPERATIONS | Legacy CRM Copy-Paste Loop | LOW | 42-step Scribe capture of admin staff copying CSV rows manually into a web portal with 12 redundant backtracks. | `1,2` |
| `WF-SCRIBE-09` | FINANCIAL | Payroll STP Finalization & Bonus Pool | CRITICAL | Annual Single Touch Payroll finalization capture with unredacted TFNs, BSBs, and executive bonus formulas. | `6,7,8` |
| `WF-SCRIBE-10` | OPERATIONS | Vendor & Software Shortlist Evaluation | LOW | Procurement officer comparing 18 SaaS proposals across spreadsheets without structured tradeoff criteria. | `3,8` |
| `WF-SCRIBE-11` | CLINICAL | Post-Op Surgical Discharge Summary | CRITICAL | Hospital discharge Scribe workflow translating surgeon notes into patient instructions with phonetic drug risks. | `4,7,8` |
| `WF-SCRIBE-12` | LEGAL | Medico-Legal MBS Billing Audit | HIGH | Specialist clinic matching TAC/WorkCover reports against Medicare Benefits Schedule item numbers and fee caps. | `4,6,7` |
| `WF-SCRIBE-13` | OPERATIONS | Broken Support Ticket Auto-Router | MEDIUM | Customer support team maintaining a shadow spreadsheet to fix misclassified AI helpdesk tickets. | `9,5,2` |
| `WF-SCRIBE-14` | FINANCIAL | Property Management Bond & Rent Rec | HIGH | Bayside real estate trust account reconciliation capture with manual spreadsheet adjustments and tenant PII. | `6,7` |
| `WF-SCRIBE-15` | OPERATIONS | Municipal Council Permit Enquiry | MEDIUM | Local business permit submission capture jumping across 4 Kingston Council portals with unstated approval rules. | `1,5,4` |
| `WF-SCRIBE-16` | CLINICAL | Pathology Lab Result Escalation | CRITICAL | Automated inbox triage script failing on scanned handwritten fax referrals (<65% OCR stability). | `2,8,7` |
| `WF-SCRIBE-17` | FINANCIAL | Fixed Asset Disposal & Depreciation | HIGH | Year-end asset register Scribe missing depreciation schedules for disposed fleet vehicles prior to GL posting. | `6,8` |
| `WF-SCRIBE-18` | OPERATIONS | Unstructured Sales Quote Generator | MEDIUM | Account managers discounting enterprise quotes ad-hoc based on undocumented gut feel. | `5,6,7` |
| `WF-SCRIBE-19` | LEGAL | APP Privacy & Data Breach Audit | CRITICAL | Compliance officer exporting Scribe captures containing live API keys and customer mobile numbers. | `7,8` |
| `WF-SCRIBE-20` | OPERATIONS | Cross-Branch Inventory Stocktake | HIGH | Retail chain consolidating 5 branch stocktake sheets into Xero with manual variance plugs. | `3,6,7` |
