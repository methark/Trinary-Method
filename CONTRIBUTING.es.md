# Cómo contribuir

🌐 [**Ler em português**](CONTRIBUTING.md) *·* [**Read in English**](CONTRIBUTING.en.md)

Gracias por considerar contribuir al Método Trinario. El proyecto se beneficia especialmente
de tres tipos de contribución.

## 1. Correcciones y pruebas de conformidad

Las tres implementaciones de referencia (JavaScript, Python, Java) deben producir resultados
numéricamente idénticos (tolerancia sugerida: `1e-9`) para la misma entrada. Si encuentras una
divergencia, abre un *issue* con:

- [ ] Los valores de entrada exactos (evidencias y opciones usadas)
- [ ] La salida de cada implementación probada
- [ ] La implementación que consideras correcta, y por qué

## 2. Ports a otros lenguajes

Nuevas implementaciones son bienvenidas, siempre que:

- [ ] Sigan la misma firma conceptual: `julgar(evidencias, opcoes?)` devolviendo
      `{P, N, U, D, C, S, Q, R, nEff, teto, decisao, diagnostico}`
- [ ] Pasen el mismo conjunto de casos de prueba de las implementaciones existentes
- [ ] Incluyan los tres perfiles de calibración (`PORTOES` / v3.3 Estándar, `PORTOES_V34_MEDIUM`,
      `PORTOES_V34_ADVANCED`)

> **Nota:** los nombres de campos y funciones se mantienen en portugués en todas las
> implementaciones e idiomas de este repositorio, para que el código, el libro y la
> documentación conserven correspondencia exacta.

## 3. Reproducciones independientes de los benchmarks

El libro documenta una campaña de benchmarks (Parte VII, Capítulo 8) comparando el método
contra Bayes, Dempster-Shafer, Subjective Logic, Fuzzy y Three-Way Decisions. Las reproducciones
independientes —especialmente con generadores de casos no usados en el desarrollo original— son
el tipo de contribución más valiosa que este proyecto puede recibir. Si ejecutas un benchmark
independiente, abre un issue o pull request con:

- [ ] El generador de casos usado (código, no solo descripción)
- [ ] Las semillas exactas
- [ ] Los resultados brutos, no solo el índice agregado

## Proceso

1. Abre un *issue* describiendo lo que pretendes cambiar antes de un PR grande
2. Para cambios de código: incluye pruebas
3. Para cambios de calibración (nuevos perfiles de `PORTOES`): documenta contra qué
   protocolo/objetivo se optimizó el nuevo perfil — no agregues una calibración sin justificar
   el trade-off que representa

## Código de conducta

Discrepa con las matemáticas, no con la persona. Si crees que una afirmación de este proyecto
es incorrecta o exagerada, ese es exactamente el tipo de corrección que el método —que se
declara "humildad matemática"— debería recibir bien.
