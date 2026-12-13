---
name: source-grounded-synthesis
description: Synthesize or audit claims from provided documents, transcripts, emails, or Gemini Notebooks with strict source attribution. Use whenever asked for a 5-bullet key-points summary with source attribution, or asked to extract/verify claims with verbatim supporting quotes and exact citations.
---

# Source-Grounded Synthesis

Eliminate generative hallucinations by anchoring every synthesized finding or operational claim directly to verbatim source text.

## When to Use
- Auditing Scribe AI Pages that generate unverified compliance deadlines, SLAs, or permission prerequisites.
- Cross-checking grant acquittals, lease renewal clauses, or regulatory briefings against primary charters and contracts.

## Step-by-Step Execution Protocol
1. **Mode 1 ([Sum] Key Points Summary)**: Extract 5 mutually exclusive key points with immediate in-line `[Source Title]` citations.
2. **Mode 2 (Verbatim Audit Table)**:
   - Isolate singular, testable factual claims.
   - Retrieve exact verbatim supporting quotes and document/page/line locations.
   - **Strict Silence Standard**: Output `[No supporting source found]` whenever a claim lacks explicit evidence in the source corpus.
