# Contributing to the Quantum Circuit Zoo

[Open an issue](https://github.com/qc-outreach/quantum-circuit-zoo/issues/new/choose) to suggest a paper or result, report a correction, share a machine-checked proof or propose an improvement. For a mathematical claim, point us to the relevant theorem, figure or page.

## Submitting a pull request

You can submit a pull request directly without opening an issue first. Fork the repository, make your changes on a branch and [open a pull request](https://github.com/qc-outreach/quantum-circuit-zoo/compare) against `main`. Briefly explain what changed and how you checked it.

## Adding a result

State the result first. Explain what it means for a circuit, and give the assumptions that affect the claim. For example, a construction using two ancillas shows that two suffice. To claim that two are necessary, cite a matching lower bound.

Cite the theorem, figure or page. Reuse existing paper keys and keep published links and equation numbers stable.

| To edit | Start with |
| --- | --- |
| Papers and open problems | [references.js](src/papers/references.js), [open-problems.js](src/open-problems/open-problems.js) |
| Circuit families and completeness results | [family-results.js](src/circuit-families/family-results.js), [landscape.js](src/completeness/landscape.js) |
| Circuit diagrams and rules | [catalogue.js](src/rewrite-rules/catalogue.js), [rules.js](src/rewrite-rules/rules.js) |
| Synthesis | [synthesis.js](src/synthesis/synthesis.js) |
| Normal forms | [normal-data.js](src/normal-forms/normal-data.js) |

In `src/rewrite-rules/rules.js`, write gates in circuit order, from left to right. Wire 0 is the top wire. For example, `CX01` uses wire 0 as the control and wire 1 as the target. An empty string represents the identity. See the [matrix notation guide](docs/MATRIX-NOTATION.md) and [rule set audit](docs/RULES-AUDIT.md) for conventions and sources.

## Checking every section

Work on one paper at a time from the repository root with Node.js 20 or later. A modern arXiv ID or URL reuses the paper’s key if it exists. You can also supply a stable alphanumeric key. Use fresh paths outside the checkout for each draft.

```sh
node scripts/update-paper.cjs init 2602.16927 > ../draft.json
node scripts/update-paper.cjs report freequantum
```

Read the full paper including supplements. Fill in `locator` with theorem numbers or pages. For a new paper, complete `citation` and use the unversioned arXiv ID as `source`. For a paper without an arXiv ID, replace `citation.id` with `citation.url` and use the same HTTPS URL as `source`. Check for conference versions and changed titles.

Describe only new contributions under `add`. The [test fixture](scripts/update-paper.test.cjs) shows the complete JSON structure. Omit unused groups.

| Section | What to supply |
| --- | --- |
| Circuit families | `families` maps existing family IDs to subjects. Check the gate set, dimensions and width. |
| Rewrite rules | Each theory’s `rules` and matching `drawings` need source locations. |
| Completeness | `theories` specifies the model, semantics, status, hypotheses and limitations. Check auxiliaries and phase equivalence. |
| Synthesis | `synthesis` separates exact and approximate results. Give the target, assumptions, resource measured and bound. |
| Normal forms | Use `forms` for a new form and `relatedForms` for support. Check each guarantee separately. |
| Open problems | Use `questions` for explicit questions after checking later work. Use `progress` for subsequent theorems on existing questions. |

```sh
node scripts/update-paper.cjs plan ../draft.json > ../review.json
```

The plan computes actual catalogue IDs in memory. Compare each list against the source. If an applicable result is missing, fix the draft and regenerate the plan. Replace every remaining `null` in `sections` with a specific reason in English. Complete `audit.references` with the earlier paper keys and explain the proof dependencies in `audit.note` when requested. A bibliography entry alone cannot pass.

```sh
node scripts/update-paper.cjs apply ../review.json
node scripts/update-paper.cjs check
node tests/verify_paper_pages.cjs --audit
node --test scripts/update-paper.test.cjs
git diff --check
```

`apply` validates the candidate before writing, refreshes the affected script URLs and records the decisions in [paper-coverage.cjs](src/papers/paper-coverage.cjs). Replaying the same plan is a no-op. Use a fresh draft when extending a paper. Leave the original `legacy` IDs unchanged. They record catalogue identities only. New papers require a full `tracked` entry. The existing paper-page CI check compares both entry points, paper links, result IDs and search.

For a new circuit family, matrix presentation, width-table entry or unsupported diagram language, edit the native catalogue and its tests separately. Refresh the relevant script URLs and run the same workflow with the existing key. Preserve the dated completeness audit. Run the site checks below, inspect the diff and have an independent reviewer check both inclusions and omissions against the primary sources. The script does not judge the mathematics, set verification badges, commit or publish.

## Checking a change

Keep the script and stylesheet lists in both `index.html` and `preview/index.html` up to date. GitHub Pages uses the [bundle templates](bundles/) to combine files in the order listed in `index.html`. Keep each template’s `permalink` at the site root so existing links still work. The small `.liquid` files next to individual sources keep earlier URLs available to visitors who already have the Zoo open. Edit the source itself.

Open `index.html` in a browser. Check the affected page and its links, then run the relevant checks from the repository root with Python 3.10+ and Node.js 20+.

```sh
node tests/verify_assets.cjs
node tests/verify_guide.cjs
node tests/verify_site_search.cjs
node tests/verify_paper_pages.cjs
node tests/verify_normal_forms.cjs
node tests/verify_presentations.cjs --finite
python3 tests/verify_rules.py
```

The numerical checks compare both sides of each tested equation on basis states, including global phase. For the qudit Clifford rules, we test dimensions 3, 5 and 7. These tests can catch transcription errors. They cannot establish completeness or minimality.

## Machine-checked proofs

Link the precise claim to the proof at the checked revision. Record human review separately in [verification-data.js](src/verification/verification-data.js). The [EquaCert workflow](.github/workflows/sync-equacert.yml) generates `src/verification/verification-sync.js` from the proof index. To check a change to the integration, run `node --test scripts/sync-equacert.test.cjs` and `node tests/verify_verification.cjs`.

## Credits

The Zoo adapts [Colin Blake’s Figures 2–7](https://arxiv.org/abs/2602.09874) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with changes to labels, colours and gate groupings. The qutrit Euler scalar follows [EquaCert, Table 2](https://arxiv.org/abs/2612.27300).

Retain the MIT notice on the Agda excerpts in [ec-source.js](src/verification/ec-source.js) and the font licences in [fonts](assets/fonts/).
