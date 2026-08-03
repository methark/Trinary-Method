<div align="center">

# Método Trinário

**Uma arquitetura de decisão sob incerteza que responde "sim", "não", ou "ainda não sei" — de forma auditável.**

Autor: **Arthur Braga Padilha**

[![License: MIT](https://img.shields.io/badge/Licença-MIT-yellow.svg)](LICENSE)
[![Sponsor](https://img.shields.io/badge/Apoiar-PayPal-0070ba.svg?logo=paypal&logoColor=white)](https://www.paypal.com/donate/?business=methark@gmail.com&currency_code=USD)
[![Conformidade](https://img.shields.io/badge/conformidade-JS%20%7C%20Python%20%7C%20Java-brightgreen.svg)](#conformidade-entre-implementações)

🌐 *Read this in* [**English**](README.en.md) *·* [**Leer en español**](README.es.md)

</div>

---

## Sumário

- [Visão geral](#visão-geral)
- [Por onde começar](#por-onde-começar)
- [Início rápido](#início-rápido)
- [As três calibrações](#as-três-calibrações)
- [Conformidade entre implementações](#conformidade-entre-implementações)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Contribuindo](#contribuindo)
- [Apoie o projeto](#apoie-o-projeto)
- [Citação](#citação)
- [Licença](#licença)

## Visão geral

O Método Trinário é um sistema de agregação de evidência que combina uma lógica de três valores
(verdadeiro / falso / incerto) com uma camada evidencial vetorial (**P/N/U** — crença a favor,
contra, e ignorância) para produzir decisões calibradas a partir de evidências heterogêneas, sem
inflar confiança além do que a evidência realmente sustenta.

O núcleo é pequeno, testável e reproduzível:

```
normalização de evidência
        ↓
agrupamento por dependência   (imune a repetição de fonte — prova algébrica no livro)
        ↓
vetor P / N / U
        ↓
suficiência e conflito
        ↓
resultante final
        ↓
portões de decisão calibrados
```

## Por onde começar

| Se você quer... | Vá para... |
|---|---|
| Ler a teoria completa — definições, teoremas, provas, casos de uso, e a linhagem do método com Subjective Logic, Three-Way Decisions e amostragem de Kish | o livro *Método Trinário — Lógica, Ciência e Epistemologia para Decisões e Incertezas* |
| Testar interativamente, sem instalar nada | abra `index.pt.html` (ou `index.en.html` / `index.es.html`) direto no navegador — a aba **Decisão** calcula ao vivo |
| Usar em código | `src/trinario-v3.js`, `src/trinario_v3.py` ou `src/TrinarioV3.java` |

## Início rápido

<details open>
<summary><strong>JavaScript (Node.js)</strong></summary>

```javascript
const TrinarioV3 = require("./src/trinario-v3.js");

const r = TrinarioV3.julgar([
  { texto: "Vai chover amanhã", valor: 0.80,
    confiabilidade: 0.92, discriminacao: 0.85, grupo: "meteorologia" }
]);

console.log(r.decisao, r.R, TrinarioV3.explicar(r));
```
</details>

<details>
<summary><strong>Python</strong></summary>

```python
from src.trinario_v3 import julgar, explicar

r = julgar([
    {"texto": "Vai chover amanha", "valor": 0.80,
     "confiabilidade": 0.92, "discriminacao": 0.85, "grupo": "meteorologia"}
])
print(r["decisao"], r["R"], explicar(r))
```
</details>

<details>
<summary><strong>Java (21+, roda direto sem compilar)</strong></summary>

```bash
java src/TrinarioV3.java
```
</details>

## As três calibrações

| Perfil | Piso de direção | Limite de ignorância | Uso recomendado |
|---|:---:|:---:|---|
| **v3.3 Padrão** | 0,20 | 0,68 | Uso geral — melhor equilíbrio nos testes internos |
| **v3.4 Medium** | 0,18 | 0,69 | Decide um pouco mais cedo, preserva mais direção crua |
| **v3.4 Advanced** | 0,26 | 0,67 | Mais conservadora — decide menos, erra menos |

Nenhuma calibração é matematicamente necessária — todas são escolhas de engenharia, testadas
contra os mesmos protocolos e documentadas no livro (Parte VII, Capítulo 8).

```javascript
TrinarioV3.julgar(evidencias, TrinarioV3.PORTOES_V34_MEDIUM);   // ou PORTOES_V34_ADVANCED
```

## Conformidade entre implementações

As três linguagens foram testadas com os mesmos casos de entrada; os resultados batem em pelo
menos **6 casas decimais** (P, N, U, D, S, C, Q, R e a decisão final). Um teste com 20 casos
gerados aleatoriamente confirmou diferença máxima de `8,88×10⁻¹⁶` entre JavaScript e Python —
erro de ponto flutuante, não divergência de lógica.

## Estrutura do repositório

```
.
├── index.pt.html         # aplicativo interativo, português (motor + workbench + benchmarks)
├── index.en.html         # mesma aplicação, inglês
├── index.es.html         # mesma aplicação, espanhol
├── src/
│   ├── trinario-v3.js     # motor de referência, JavaScript
│   ├── trinario_v3.py      # motor de referência, Python
│   └── TrinarioV3.java     # motor de referência, Java
├── Deprecated/            # versões anteriores, mantidas por histórico e rastreabilidade
├── .github/
│   └── FUNDING.yml        # botão de apoio (Sponsor) via PayPal
├── LICENSE                # MIT — código-fonte
├── CONTRIBUTING.md        # como propor mudanças, correções, ou reproduções independentes
└── README.md              # este arquivo
```

## Contribuindo

Correções, testes de conformidade adicionais, portas para outras linguagens, e reproduções
independentes dos benchmarks descritos no livro são bem-vindas. Veja [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Apoie o projeto

<a href="https://www.paypal.com/donate/?business=methark@gmail.com&currency_code=USD">
  <img src="https://img.shields.io/badge/Apoiar%20via-PayPal-0070ba.svg?logo=paypal&logoColor=white&style=for-the-badge" alt="Apoiar via PayPal">
</a>

Se o Método Trinário te ajudou, considere apoiar o desenvolvimento contínuo — todo suporte
mantém o projeto aberto e as três implementações (JS/Python/Java) em conformidade.

## Citação

Se você usar este método em pesquisa ou produto, cite:

> Padilha, A. B. *Método Trinário — Lógica, Ciência e Epistemologia para Decisões e Incertezas*. 2026.

## Licença

Código sob licença **MIT** — veja [`LICENSE`](LICENSE). O texto do livro e seu conteúdo
editorial são tratados separadamente pelo autor.
