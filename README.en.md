<div align="center">

# Método Trinário (Trinary Method)

**A decision architecture under uncertainty that answers "yes", "no", or "not yet known" — auditably.**

Author: **Arthur Braga Padilha**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Sponsor](https://img.shields.io/badge/Sponsor-PayPal-0070ba.svg?logo=paypal&logoColor=white)](https://www.paypal.com/donate/?business=methark@gmail.com&currency_code=USD)
[![Conformance](https://img.shields.io/badge/conformance-JS%20%7C%20Python%20%7C%20Java-brightgreen.svg)](#cross-implementation-conformance)

🌐 [**Ler em português**](README.md) *·* *Leer en* [**español**](README.es.md)

</div>

---

## Contents

- [Overview](#overview)
- [Where to start](#where-to-start)
- [Quick start](#quick-start)
- [The three calibrations](#the-three-calibrations)
- [Cross-implementation conformance](#cross-implementation-conformance)
- [Repository structure](#repository-structure)
- [Contributing](#contributing)
- [Support the project](#support-the-project)
- [Citation](#citation)
- [License](#license)

## Overview

The Trinary Method is an evidence-aggregation system that combines a three-valued logic
(true / false / uncertain) with a vector evidential layer (**P/N/U** — belief for, against, and
ignorance) to produce calibrated decisions from heterogeneous evidence, without inflating
confidence beyond what the evidence actually supports.

The core is small, testable, and reproducible:

```
evidence normalization
        ↓
dependency-based grouping   (immune to source repetition — algebraic proof in the book)
        ↓
P / N / U vector
        ↓
sufficiency and conflict
        ↓
final resultant
        ↓
calibrated decision gates
```

## Where to start

| If you want to... | Go to... |
|---|---|
| Read the full theory — definitions, theorems, proofs, use cases, and the method's lineage with Subjective Logic, Three-Way Decisions, and Kish sampling | the book *Método Trinário — Lógica, Ciência e Epistemologia para Decisões e Incertezas* |
| Try it interactively, no install | open `index.en.html` (or `index.pt.html` / `index.es.html`) directly in your browser — the **Decision** tab computes live |
| Use it in code | `src/trinario-v3.js`, `src/trinario_v3.py`, or `src/TrinarioV3.java` |

## Quick start

<details open>
<summary><strong>JavaScript (Node.js)</strong></summary>

```javascript
const TrinarioV3 = require("./src/trinario-v3.js");

const r = TrinarioV3.julgar([
  { texto: "It will rain tomorrow", valor: 0.80,
    confiabilidade: 0.92, discriminacao: 0.85, grupo: "weather" }
]);

console.log(r.decisao, r.R, TrinarioV3.explicar(r));
```
</details>

<details>
<summary><strong>Python</strong></summary>

```python
from src.trinario_v3 import julgar, explicar

r = julgar([
    {"texto": "It will rain tomorrow", "valor": 0.80,
     "confiabilidade": 0.92, "discriminacao": 0.85, "grupo": "weather"}
])
print(r["decisao"], r["R"], explicar(r))
```
</details>

<details>
<summary><strong>Java (21+, runs directly without compiling)</strong></summary>

```bash
java src/TrinarioV3.java
```
</details>

> **Note on naming:** the core API keeps its original Portuguese function and field names
> (`julgar`, `explicar`, `decisao`, `evidencias`...) across all three languages and all three
> localized apps, so that code, book, and documentation stay in exact correspondence. Only the
> surrounding prose and UI are translated.

## The three calibrations

| Profile | Direction floor | Ignorance limit | Recommended use |
|---|:---:|:---:|---|
| **v3.3 Standard** | 0.20 | 0.68 | General use — best balance in internal testing |
| **v3.4 Medium** | 0.18 | 0.69 | Decides slightly earlier, preserves more raw direction |
| **v3.4 Advanced** | 0.26 | 0.67 | More conservative — decides less often, errs less often |

No calibration is mathematically required — all three are engineering choices, tested against
the same protocols and documented in the book (Part VII, Chapter 8).

```javascript
TrinarioV3.julgar(evidencias, TrinarioV3.PORTOES_V34_MEDIUM);   // or PORTOES_V34_ADVANCED
```

## Cross-implementation conformance

All three languages were tested against the same input cases; results match to at least
**6 decimal places** (P, N, U, D, S, C, Q, R, and the final decision). A test with 20 randomly
generated cases confirmed a maximum difference of `8.88×10⁻¹⁶` between JavaScript and Python —
floating-point error, not a logic divergence.

## Repository structure

```
.
├── index.pt.html         # interactive app, Portuguese (engine + workbench + benchmarks)
├── index.en.html         # same application, English
├── index.es.html         # same application, Spanish
├── src/
│   ├── trinario-v3.js     # reference engine, JavaScript
│   ├── trinario_v3.py      # reference engine, Python
│   └── TrinarioV3.java     # reference engine, Java
├── Deprecated/            # earlier versions, kept for history and traceability
├── .github/
│   └── FUNDING.yml        # Sponsor button via PayPal
├── LICENSE                # MIT — source code
├── CONTRIBUTING.md        # how to propose changes, fixes, or independent reproductions
└── README.md              # this file
```

## Contributing

Fixes, additional conformance tests, ports to other languages, and independent reproductions
of the benchmarks described in the book are welcome. See [`CONTRIBUTING.md`](CONTRIBUTING.en.md).

## Support the project

<a href="https://www.paypal.com/donate/?business=methark@gmail.com&currency_code=USD">
  <img src="https://img.shields.io/badge/Support%20via-PayPal-0070ba.svg?logo=paypal&logoColor=white&style=for-the-badge" alt="Support via PayPal">
</a>

If the Trinary Method has helped you, consider supporting its continued development — every bit
of support keeps the project open and the three implementations (JS/Python/Java) in conformance.

## Citation

If you use this method in research or a product, please cite:

> Padilha, A. B. *Método Trinário — Lógica, Ciência e Epistemologia para Decisões e Incertezas*. 2026.

## License

Code under the **MIT** license — see [`LICENSE`](LICENSE). The book's text and editorial
content are handled separately by the author.
