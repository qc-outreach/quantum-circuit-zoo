# Quantum Circuit Zoo

The [Quantum Circuit Zoo](https://qc-outreach.github.io/quantum-circuit-zoo/) collects results on quantum circuit synthesis and rewriting, organised by [circuit family](https://qc-outreach.github.io/quantum-circuit-zoo/#families/forest).

- **[Synthesis](https://qc-outreach.github.io/quantum-circuit-zoo/#synthesis)** — Which unitaries can we implement with a given gate set, and at what cost?
- **[Completeness](https://qc-outreach.github.io/quantum-circuit-zoo/#map)** — Which rewrite rules suffice to prove every valid equality between circuits over that gate set?

For example, [Bian, Li et al.](https://qc-outreach.github.io/quantum-circuit-zoo/#papers/prime) give a complete set of [16 rewrite rules](https://qc-outreach.github.io/quantum-circuit-zoo/#set/prime) for Clifford circuits in every odd prime dimension. Whenever two such circuits implement the same unitary, we can use these rules to rewrite one into the other. The circuits may act on any number of qudits, but each rule involves at most three.

The Zoo also lists [normal forms](https://qc-outreach.github.io/quantum-circuit-zoo/#normal-forms) and [open problems](https://qc-outreach.github.io/quantum-circuit-zoo/#open). Each result links to its source and, where available, a machine-checked proof.

## Contributing

- **[Open an issue](https://github.com/qc-outreach/quantum-circuit-zoo/issues/new/choose)** to suggest a paper, share a proof, report a correction or propose an improvement.
- **[Submit a pull request](https://github.com/qc-outreach/quantum-circuit-zoo/compare)** to contribute directly. See our [contributing guidelines](CONTRIBUTING.md).

---

Curated by [Sarah Meng Li](https://sarahmengli.com/), with input from [John van de Wetering](https://vdwetering.name/) and [Xiaoning Bian](https://www.mathstat.dal.ca/~xbian/). Inspired by the [ZX Rewrite Zoo](https://zx-outreach.github.io/rewrite-zoo/).
