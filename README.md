# Research Unit Hub — College of Nursing, Qassim University

Standalone website of the Scientific Research Unit. Anyone can open it; no sign-in and no Claude needed.

## How it works
- `index.html` — the site.
- `data/members.json` — faculty members (ORCID, name, department). **Edit this to add or change members.**
- `data/journals.json` — journal registry with Scopus and Web of Science quartiles. **Edit this to classify a journal.**
- `data/works.json` — papers and citations. Written automatically every day by GitHub Actions from OpenAlex. Do not edit.
- `refjournals.json` — reference list of 2,752 nursing, health and medicine journals (JCR 2025 + Scopus CiteScore 2025).
- `scripts/refresh.mjs` and `.github/workflows/refresh.yml` — the daily refresh.

## Add a member
Open `data/members.json` on GitHub, press the pencil (Edit), add a line like this inside the list, then **Commit changes**:

```json
{"orcid":"0000-0000-0000-0000","name":"Full Name","dept":"Department of Medical Surgical Nursing","title":"Assistant Professor","specialty":""},
```

Their papers appear after the next daily refresh, or straight away if you run it from **Actions → Daily refresh from OpenAlex → Run workflow**.

## Members whose OpenAlex profile is mixed with other people
In `data/members.json`, set `"orcidOnly": true` so the ORCID search is skipped, list the member's own clean OpenAlex profiles in `"openalex"`, and list any other papers of theirs by DOI in `"dois"`:

```json
"orcidOnly": true, "openalex": ["A5049821435"], "dois": ["10.1155/nuf/1656510"]
```

## Classify a journal
In `data/journals.json`, each journal is keyed by its ISSN-L:

```json
"1472-6955": {"name":"BMC Nursing","scopus":"Q1","scopusPct":87,"scopusTop":"","wos":"Q1","wosCat":"Nursing","wosRank":"5/194","wosPct":97.7,"wosTop":"Top 5%","wosSrc":"JCR 2025, SCIE/SSCI"}
```

Use `Q1`–`Q4`, or `NI` for not indexed. Top tiers: Top 1% ≥ 99, Top 5% ≥ 95, Top 10% ≥ 90 (percentile).
New journals found in `refjournals.json` are classified automatically during the daily refresh.

## Optional: OpenAlex API key
OpenAlex gives a free daily budget per network. For a dedicated budget, get a free key at https://openalex.org/settings/api and add it in GitHub: **Settings → Secrets and variables → Actions → New repository secret**, name `OPENALEX_API_KEY`.

## Note on licensed data
Quartiles, JIF ranks and percentiles come from Clarivate JCR and Elsevier Scopus, licensed to Qassim University.
