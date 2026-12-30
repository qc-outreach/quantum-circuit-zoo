# Adding or extending a paper

Use the cross-section workflow in [CONTRIBUTING.md](CONTRIBUTING.md#checking-every-section) for both manual and scheduled additions. Work from the current revision in an isolated checkout. Preserve other contributors’ changes and existing URLs.

Read the paper, appendices and supporting information. Use `node scripts/update-paper.cjs init` with the arXiv identifier or paper key. Review the proposed entries and every exclusion across all six sections. Keep proof dependencies, supporting citations and progress on open questions distinct from original results. Record the precise assumptions and source locations.

Run the checks in the guide. Have an independent reviewer compare the full candidate and omissions with the sources before publishing. Reconcile concurrent edits, repeat the checks and review any changed candidate. Keep draft JSON and review correspondence outside the repository.
