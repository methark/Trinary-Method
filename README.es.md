<div align="center">

# Método Trinário (Método Trinario)

**Una arquitectura de decisión bajo incertidumbre que responde "sí", "no", o "todavía no lo sé" — de forma auditable.**

Autor: **Arthur Braga Padilha**

[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-yellow.svg)](LICENSE)
[![Sponsor](https://img.shields.io/badge/Apoyar-PayPal-0070ba.svg?logo=paypal&logoColor=white)](https://www.paypal.com/donate/?business=methark@gmail.com&currency_code=USD)
[![Conformidad](https://img.shields.io/badge/conformidad-JS%20%7C%20Python%20%7C%20Java-brightgreen.svg)](#conformidad-entre-implementaciones)

🌐 [**Ler em português**](README.md) *·* [**Read in English**](README.en.md)

</div>

---

## Contenido

- [Visión general](#visión-general)
- [Por dónde empezar](#por-dónde-empezar)
- [Inicio rápido](#inicio-rápido)
- [Las tres calibraciones](#las-tres-calibraciones)
- [Conformidad entre implementaciones](#conformidad-entre-implementaciones)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Contribuir](#contribuir)
- [Apoya el proyecto](#apoya-el-proyecto)
- [Cita](#cita)
- [Licencia](#licencia)

## Visión general

El Método Trinario es un sistema de agregación de evidencia que combina una lógica de tres
valores (verdadero / falso / incierto) con una capa evidencial vectorial (**P/N/U** — creencia
a favor, en contra, e ignorancia) para producir decisiones calibradas a partir de evidencias
heterogéneas, sin inflar la confianza más allá de lo que la evidencia realmente sostiene.

El núcleo es pequeño, testeable y reproducible:

```
normalización de evidencia
        ↓
agrupamiento por dependencia   (inmune a la repetición de fuente — prueba algebraica en el libro)
        ↓
vector P / N / U
        ↓
suficiencia y conflicto
        ↓
resultante final
        ↓
puertas de decisión calibradas
```

## Por dónde empezar

| Si quieres... | Ve a... |
|---|---|
| Leer la teoría completa — definiciones, teoremas, pruebas, casos de uso, y la relación del método con Subjective Logic, Three-Way Decisions y el muestreo de Kish | el libro *Método Trinário — Lógica, Ciência e Epistemologia para Decisões e Incertezas* |
| Probarlo interactivamente, sin instalar nada | abre `index.es.html` (o `index.pt.html` / `index.en.html`) directo en el navegador — la pestaña **Decisión** calcula en vivo |
| Usarlo en código | `src/trinario-v3.js`, `src/trinario_v3.py` o `src/TrinarioV3.java` |

## Inicio rápido

<details open>
<summary><strong>JavaScript (Node.js)</strong></summary>

```javascript
const TrinarioV3 = require("./src/trinario-v3.js");

const r = TrinarioV3.julgar([
  { texto: "Mañana lloverá", valor: 0.80,
    confiabilidade: 0.92, discriminacao: 0.85, grupo: "meteorología" }
]);

console.log(r.decisao, r.R, TrinarioV3.explicar(r));
```
</details>

<details>
<summary><strong>Python</strong></summary>

```python
from src.trinario_v3 import julgar, explicar

r = julgar([
    {"texto": "Mañana lloverá", "valor": 0.80,
     "confiabilidade": 0.92, "discriminacao": 0.85, "grupo": "meteorología"}
])
print(r["decisao"], r["R"], explicar(r))
```
</details>

<details>
<summary><strong>Java (21+, se ejecuta directo sin compilar)</strong></summary>

```bash
java src/TrinarioV3.java
```
</details>

> **Nota sobre nomenclatura:** la API del núcleo conserva sus nombres originales en portugués
> para funciones y campos (`julgar`, `explicar`, `decisao`, `evidencias`...) en los tres idiomas
> y en las tres apps localizadas, para que el código, el libro y la documentación mantengan
> correspondencia exacta. Solo se traducen el texto explicativo y la interfaz.

## Las tres calibraciones

| Perfil | Piso de dirección | Límite de ignorancia | Uso recomendado |
|---|:---:|:---:|---|
| **v3.3 Estándar** | 0,20 | 0,68 | Uso general — mejor equilibrio en pruebas internas |
| **v3.4 Medium** | 0,18 | 0,69 | Decide un poco antes, preserva más dirección cruda |
| **v3.4 Advanced** | 0,26 | 0,67 | Más conservadora — decide menos, se equivoca menos |

Ninguna calibración es matemáticamente obligatoria — las tres son decisiones de ingeniería,
probadas contra los mismos protocolos y documentadas en el libro (Parte VII, Capítulo 8).

```javascript
TrinarioV3.julgar(evidencias, TrinarioV3.PORTOES_V34_MEDIUM);   // o PORTOES_V34_ADVANCED
```

## Conformidad entre implementaciones

Los tres lenguajes fueron probados con los mismos casos de entrada; los resultados coinciden en
al menos **6 decimales** (P, N, U, D, S, C, Q, R y la decisión final). Una prueba con 20 casos
generados aleatoriamente confirmó una diferencia máxima de `8,88×10⁻¹⁶` entre JavaScript y
Python — error de punto flotante, no divergencia lógica.

## Estructura del repositorio

```
.
├── index.pt.html         # aplicación interactiva, portugués (motor + workbench + benchmarks)
├── index.en.html         # misma aplicación, inglés
├── index.es.html         # misma aplicación, español
├── src/
│   ├── trinario-v3.js     # motor de referencia, JavaScript
│   ├── trinario_v3.py      # motor de referencia, Python
│   └── TrinarioV3.java     # motor de referencia, Java
├── Deprecated/            # versiones anteriores, conservadas por historial y trazabilidad
├── .github/
│   └── FUNDING.yml        # botón de apoyo (Sponsor) vía PayPal
├── LICENSE                # MIT — código fuente
├── CONTRIBUTING.md        # cómo proponer cambios, correcciones o reproducciones independientes
└── README.md              # este archivo
```

## Contribuir

Correcciones, pruebas de conformidad adicionales, ports a otros lenguajes, y reproducciones
independientes de los benchmarks descritos en el libro son bienvenidas. Consulta [`CONTRIBUTING.md`](CONTRIBUTING.es.md).

## Apoya el proyecto

<a href="https://www.paypal.com/donate/?business=methark@gmail.com&currency_code=USD">
  <img src="https://img.shields.io/badge/Apoyar%20vía-PayPal-0070ba.svg?logo=paypal&logoColor=white&style=for-the-badge" alt="Apoyar vía PayPal">
</a>

Si el Método Trinario te ha sido útil, considera apoyar su desarrollo continuo — cada aporte
mantiene el proyecto abierto y las tres implementaciones (JS/Python/Java) en conformidad.

## Cita

Si usas este método en investigación o producto, cita:

> Padilha, A. B. *Método Trinário — Lógica, Ciência e Epistemologia para Decisões e Incertezas*. 2026.

## Licencia

Código bajo licencia **MIT** — consulta [`LICENSE`](LICENSE). El texto del libro y su contenido
editorial se manejan por separado por el autor.
