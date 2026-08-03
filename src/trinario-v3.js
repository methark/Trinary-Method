/* =====================================================================
   MÉTODO TRINÁRIO — Motor de referência, versão 3.3
   Autor: Arthur Braga Padilha
   Licença: ver LICENSE na raiz do repositório
   ---------------------------------------------------------------------
   Núcleo vetorial P–N–U com agrupamento de dependência (imune a eco de
   fonte, Teorema 3 do livro), portões de decisão calibrados, e três
   perfis prontos: v3.3 Padrão, v3.4 Medium, v3.4 Advanced.

   Uso básico:
     const TrinarioV33 = require("./trinario-v3.js");
     const r = TrinarioV33.julgar([
       { texto: "Vai chover amanhã", valor: 0.80,
         confiabilidade: 0.92, discriminacao: 0.85, grupo: "meteorologia" }
     ], TrinarioV33.PORTOES_V34_MEDIUM); // opcional: omitir usa v3.3 Padrão
     console.log(r.decisao, r.R, TrinarioV33.explicar(r));

   Documentação completa: ver /docs e o livro "Método Trinário" do autor.
   ===================================================================== */

const TrinarioV33 = (function () {
  "use strict";
  const AUTOR = "Arthur Braga Padilha";
  const VERSAO = "3.3";

  /* Portões de decisão — calibrados até o ponto de equilíbrio da função
     de custo (ver §Matemática). Alterá-los muda quando o método decide,
     nunca o que ele calcula. */
  const PORTOES = Object.freeze({
    pisoDirecao: 0.20,      /* |D| mínimo para sair do E? */
    limiteIgnorancia: 0.68, /* U a partir do qual declara desconhecimento */
    limiteConflito: 0.45,   /* C a partir do qual declara conflito */
    tau: 3.2,               /* escala de suficiência */
    teto: 0.95              /* nenhum conhecimento é 100% verdadeiro */
  });

  const PORTOES_V32 = Object.freeze({
    pisoDirecao: 0.08, limiteIgnorancia: 0.75, limiteConflito: 0.45,
    tau: 3.2, teto: 0.95
  });

  /* v3.4 Medium (“equilibrada”) — troca um pouco de piso por suficiencia mais rapida */
  const PORTOES_V34_MEDIUM = Object.freeze({
    pisoDirecao: 0.18, limiteIgnorancia: 0.69, limiteConflito: 0.33,
    tau: 3.3, teto: 0.95, amortecimentoPiso: 0.66
  });

  /* v3.4 Advanced (“conservadora”) — piso mais alto, decide menos, erra menos */
  const PORTOES_V34_ADVANCED = Object.freeze({
    pisoDirecao: 0.26, limiteIgnorancia: 0.67, limiteConflito: 0.29,
    tau: 2.62, teto: 0.95, amortecimentoPiso: 0.67
  });

  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

  /* -------------------------------------------------------------------
     normalizar(e) — aceita evidência em duas formas equivalentes:
       {valor: -0.95..0.95, ...}            forma direta
       {direcao: ±1, forca: 0..0.95, ...}   forma decomposta
     Campos opcionais: confiabilidade (0..1), discriminacao (0..1),
     grupo (string) e fonte (string).
     ------------------------------------------------------------------- */
  function normalizar(e) {
    const conf = e.confiabilidade === undefined ? 1 : limitar(e.confiabilidade, 0, 1);
    const disc = e.discriminacao === undefined ? 1 : limitar(e.discriminacao, 0, 1);
    let valor;
    if (e.valor !== undefined) valor = e.valor;
    else valor = (e.direcao >= 0 ? 1 : -1) * Math.abs(e.forca || 0);
    return {
      texto: e.texto || "",
      fonte: e.fonte || "",
      grupo: String(e.grupo !== undefined ? e.grupo : (e.fonte || Math.random())),
      valor: limitar(valor, -PORTOES.teto, PORTOES.teto),
      confiabilidade: conf,
      discriminacao: disc,
      peso: limitar(conf * disc, 0, 1)
    };
  }

  /* -------------------------------------------------------------------
     julgar(evidencias, opcoes) — avaliação completa.
     Devolve { P, N, U, D, C, S, R, nEff, decisao, diagnostico, grupos,
               teto, agenda }
     decisao ∈ { 1, 0, -1 }   sendo 0 o estado E?
     ------------------------------------------------------------------- */
  function julgar(evidencias, opcoes) {
    const op = Object.assign({}, PORTOES, opcoes || {});
    const evs = (evidencias || []).map(normalizar);

    if (!evs.length) {
      return {
        P: 0, N: 0, U: 1, D: 0, C: 0, S: 0, R: 0, nEff: 0, teto: 0,
        decisao: 0, diagnostico: "E? — ausência total de evidência",
        grupos: [], agenda: [], autor: AUTOR, versao: VERSAO
      };
    }

    /* 1. agrupamento de dependência: evidências do mesmo grupo formam
          uma única voz. Repetir a mesma fonte não infla a conclusão. */
    const mapa = new Map();
    for (const e of evs) {
      if (!mapa.has(e.grupo)) mapa.set(e.grupo, []);
      mapa.get(e.grupo).push(e);
    }
    const grupos = [];
    for (const [nome, itens] of mapa) {
      let sw = 0, swx = 0, sw2 = 0;
      for (const e of itens) { sw += e.peso; swx += e.peso * e.valor; sw2 += e.peso * e.peso; }
      const x = sw ? swx / sw : 0;         /* valor médio ponderado do grupo */
      const q = sw ? sw2 / sw : 0;         /* peso efetivo: imune à repetição */
      grupos.push({
        nome, n: itens.length, x, q,
        p: q * Math.max(x, 0), n_: q * Math.max(-x, 0), u: 1 - q * Math.abs(x)
      });
    }

    /* 2. vetor P–N–U: cada grupo é uma voz, P + N + U = 1 */
    const media = k => grupos.reduce((a, g) => a + g[k], 0) / grupos.length;
    const P = media("p"), N = media("n_"), U = media("u");
    const D = P - N;

    /* 3. suficiência e conflito */
    const sq = grupos.reduce((a, g) => a + g.q, 0);
    const sq2 = grupos.reduce((a, g) => a + g.q * g.q, 0);
    const nEff = sq2 ? (sq * sq) / sq2 : 0;   /* número efetivo de vozes */
    const cobertura = limitar(grupos.length / Math.max(3, op.minimoVozes || 3), 0, 1);
    const S = limitar((1 - Math.exp(-nEff / op.tau)) * cobertura, 0, 1);
    const C = (P + N) > 0 ? (2 * Math.min(P, N)) / (P + N) : 0;

    /* 4. resultante reportada */
    const amortPiso = op.amortecimentoPiso === undefined ? 0.55 : op.amortecimentoPiso;
    const Q = limitar((1 - U) * (1 - C) * (amortPiso + (1 - amortPiso) * S), 0, 1);
    const R = limitar(D * (amortPiso + (1 - amortPiso) * Q), -op.teto, op.teto);

    /* 5. teto de alcance: máximo |R| que esta base pode produzir */
    const massaMax = Math.max(
      grupos.reduce((a, g) => a + (g.x > 0 ? g.q : 0), 0),
      grupos.reduce((a, g) => a + (g.x < 0 ? g.q : 0), 0));
    const teto = grupos.length ? op.teto * (massaMax / grupos.length) : 0;

    /* 6. portões de decisão — v3.3 */
    let decisao, diagnostico;
    if (U >= op.limiteIgnorancia) {
      decisao = 0; diagnostico = "E? — desconhecimento";
    } else if ((P >= 0.28 && N >= 0.28 && Math.abs(D) <= 0.12) ||
               (C >= op.limiteConflito && (P + N) >= 0.30 && nEff >= 6)) {
      decisao = 0; diagnostico = "E? — conflito";
    } else if (Math.abs(D) < op.pisoDirecao) {
      decisao = 0; diagnostico = "E? — sem direção suficiente";
    } else if (D > 0) {
      decisao = 1; diagnostico = "POSITIVO — direção suficiente";
    } else {
      decisao = -1; diagnostico = "NEGATIVO — direção suficiente";
    }

    /* 7. agenda de investigação: quanto R se moveria levando cada voz
          ao seu limite epistemológico */
    const agenda = grupos.map(g => {
      const alvo = grupos.map(z => z.nome === g.nome
        ? Object.assign({}, z, { x: (Math.sign(z.x) || 1) * op.teto,
            p: z.q * Math.max((Math.sign(z.x) || 1) * op.teto, 0),
            n_: z.q * Math.max(-(Math.sign(z.x) || 1) * op.teto, 0) })
        : z);
      const P2 = alvo.reduce((a, z) => a + z.p, 0) / alvo.length;
      const N2 = alvo.reduce((a, z) => a + z.n_, 0) / alvo.length;
      return { grupo: g.nome, vozes: g.n, valor: g.x, peso: g.q,
               contribuicao: 100 * (g.p - g.n_) / grupos.length,
               ganho: Math.abs((P2 - N2) - D) * 100 };
    }).sort((a, b) => b.ganho - a.ganho);

    return { P, N, U, D, C, S, Q, R, nEff, teto, decisao, diagnostico,
             grupos, agenda, autor: AUTOR, versao: VERSAO };
  }

  /* -------------------------------------------------------------------
     explicar(resultado) — texto legível do veredito
     ------------------------------------------------------------------- */
  function explicar(r) {
    if (r.decisao === 0) {
      if (r.diagnostico.indexOf("desconhecimento") >= 0)
        return "Não há base suficiente: a massa de ignorância (" +
               r.U.toFixed(3) + ") supera o limite. Buscar mais evidência.";
      if (r.diagnostico.indexOf("conflito") >= 0)
        return "As evidências se opõem de forma equilibrada (conflito " +
               r.C.toFixed(3) + "). Investigar a origem da divergência.";
      return "Há direção, mas fraca demais (|D| = " + Math.abs(r.D).toFixed(3) +
             "). Buscar evidências que sustentem as premissas anteriores.";
    }
    return (r.decisao > 0 ? "Tendência positiva" : "Tendência negativa") +
           ": direção " + r.D.toFixed(3) + ", resultante " +
           (100 * r.R).toFixed(2) + "%, alcance máximo " +
           (100 * r.teto).toFixed(2) + "%.";
  }

  /* -------------------------------------------------------------------
     alcancavel(evidencias, limiar) — a base pode chegar ao limiar?
     Evita a classe de erro do limiar inalcançável.
     ------------------------------------------------------------------- */
  function alcancavel(evidencias, limiar) {
    const r = julgar(evidencias);
    return { teto: r.teto, limiar: limiar,
             possivel: r.teto >= limiar,
             aviso: r.teto < limiar
               ? "Base incapaz de atingir o limiar: teto " +
                 (100 * r.teto).toFixed(2) + "% < " + (100 * limiar).toFixed(2) + "%."
               : null };
  }

  return { julgar, explicar, alcancavel, normalizar,
           PORTOES, PORTOES_V32, PORTOES_V34_MEDIUM, PORTOES_V34_ADVANCED, AUTOR, VERSAO };
})();
if (typeof module !== "undefined" && module.exports) module.exports = TrinarioV33;
