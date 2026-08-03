# How to contribute

🌐 [**Ler em português**](CONTRIBUTING.md) *·* *Leer en* [**español**](CONTRIBUTING.es.md)

Thank you for considering contributing to the Trinary Method. The project especially
benefits from three types of contribution.

## 1. Fixes and conformance tests

The three reference implementations (JavaScript, Python, Java) must produce numerically
identical results (suggested tolerance: `1e-9`) for the same input. If you find a divergence,
open an *issue* with:

- [ ] The exact input values (evidence and options used)
- [ ] The output of each implementation tested
- [ ] Which implementation you believe is correct, and why

## 2. Ports to other languages

New implementations are welcome, as long as they:

- [ ] Follow the same conceptual signature: `julgar(evidencias, opcoes?)` returning
      `{P, N, U, D, C, S, Q, R, nEff, teto, decisao, diagnostico}`
- [ ] Pass the same test suite as the existing implementations
- [ ] Include the three calibration profiles (`PORTOES` / v3.3 Standard, `PORTOES_V34_MEDIUM`,
      `PORTOES_V34_ADVANCED`)

> **Note:** field and function names stay in Portuguese across every implementation and
> language of this repository, to keep code, book, and documentation in exact correspondence.

## 3. Independent benchmark reproductions

The book documents a benchmark campaign (Part VII, Chapter 8) comparing the method against
Bayes, Dempster-Shafer, Subjective Logic, Fuzzy, and Three-Way Decisions. Independent
reproductions — especially with case generators not used in the original development — are the
single most valuable type of contribution this project can receive. If you run an independent
benchmark, open an issue or pull request with:

- [ ] The case generator used (code, not just a description)
- [ ] The exact seeds
- [ ] The raw results, not just the aggregated index

## Process

1. Open an *issue* describing what you intend to change before a large PR
2. For code changes: include tests
3. For calibration changes (new `PORTOES` profiles): document which protocol/objective the new
   profile was optimized against — do not add a calibration without justifying the trade-off it
   represents

## Code of conduct

Disagree with the math, not the person. If you believe a claim in this project is wrong or
overclaimed, that is exactly the kind of correction the method — which declares itself
"mathematical humility" — should welcome.
