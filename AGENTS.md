# Adding or extending a paper

Use the cross-section workflow in [CONTRIBUTING.md](CONTRIBUTING.md#checking-every-section) for both manual and scheduled additions. Work from the current revision in an isolated checkout. Preserve other contributors’ changes and existing URLs.

Read the paper, appendices and supporting information. Use `node scripts/update-paper.cjs init` with the arXiv identifier or paper key. Review the proposed entries and every exclusion across all six sections. Keep proof dependencies, supporting citations and progress on open questions distinct from original results. Record the precise assumptions and source locations.

Run the checks in the guide. Have an independent reviewer compare the full candidate and omissions with the sources before publishing. Reconcile concurrent edits, repeat the checks and review any changed candidate. Keep draft JSON and review correspondence outside the repository.

# Finishing a change

For each change to be published in this repository, including scheduled updates, follow these steps.

1. Check the latest `main` and concurrent work. Use an isolated checkout or a unique task branch. Leave other contributors’ branches and uncommitted changes alone.
2. Review the diff and run the relevant tests. If `main` moves, reconcile concurrent changes and repeat affected checks and reviews before merging.
3. Merge only the tested changes into `main`. Verify the expected commit IDs and never force-push to `main`.
4. Confirm that GitHub Pages deployed the merged commit or a later revision containing the change. Check the relevant CI results and verify the live change when applicable.
5. Confirm cleanup of this task’s temporary branch. If GitHub already deleted it, no action is needed. Otherwise, recheck that its tip is unchanged, fully merged and unused by other work or open pull requests before deleting it. If unsure, keep the branch and report why.
