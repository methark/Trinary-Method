# Como contribuir

🌐 *Read this in* [**English**](CONTRIBUTING.en.md) *·* [**Leer en español**](CONTRIBUTING.es.md)

Obrigado por considerar contribuir com o Método Trinário. O projeto se beneficia
especialmente de três tipos de contribuição.

## 1. Correções e testes de conformidade

As três implementações de referência (JavaScript, Python, Java) devem produzir resultados
numericamente idênticos (tolerância sugerida: `1e-9`) para a mesma entrada. Se você encontrar
uma divergência, abra uma *issue* com:

- [ ] Os valores de entrada exatos (evidências e opções usadas)
- [ ] A saída de cada implementação testada
- [ ] A implementação que você considera correta, e por quê

## 2. Portas para outras linguagens

Novas implementações são bem-vindas, desde que:

- [ ] Sigam a mesma assinatura conceitual: `julgar(evidencias, opcoes?)` retornando
      `{P, N, U, D, C, S, Q, R, nEff, teto, decisao, diagnostico}`
- [ ] Passem no mesmo conjunto de casos de teste das implementações existentes
- [ ] Incluam os três perfis de calibração (`PORTOES` / v3.3 Padrão, `PORTOES_V34_MEDIUM`,
      `PORTOES_V34_ADVANCED`)

> **Nota:** nomes de campos e funções permanecem em português em todas as implementações e
> idiomas deste repositório, para manter código, livro e documentação em correspondência exata.

## 3. Reproduções independentes dos benchmarks

O livro documenta uma campanha de benchmarks (Parte VII, Capítulo 8) comparando o método contra
Bayes, Dempster-Shafer, Subjective Logic, Fuzzy e Three-Way Decisions. Reproduções independentes
— especialmente com geradores de caso não usados no desenvolvimento original — são o tipo de
contribuição mais valiosa que este projeto pode receber. Se você rodar um benchmark
independente, abra uma issue ou pull request com:

- [ ] O gerador de casos usado (código, não apenas descrição)
- [ ] As sementes exatas
- [ ] Os resultados brutos, não apenas o índice agregado

## Processo

1. Abra uma *issue* descrevendo o que você pretende mudar antes de um PR grande
2. Para mudanças de código: inclua testes
3. Para mudanças de calibração (novos perfis de `PORTOES`): documente contra qual
   protocolo/objetivo o novo perfil foi otimizado — não adicione uma calibração sem justificar
   o trade-off que ela representa

## Código de conduta

Discorde da matemática, não da pessoa. Se você acha que uma alegação deste projeto está errada
ou é overclaim, isso é exatamente o tipo de correção que o método — que se declara "humildade
matemática" — deveria acolher bem.
