# =====================================================================
# METODO TRINARIO -- Motor de referencia, versao 3.3
# Autor: Arthur Braga Padilha
# Licenca: ver LICENSE na raiz do repositorio
# ---------------------------------------------------------------------
# Nucleo vetorial P-N-U com agrupamento de dependencia (imune a eco de
# fonte, Teorema 3 do livro), portoes de decisao calibrados, e tres
# perfis prontos: v3.3 Padrao, v3.4 Medium, v3.4 Advanced.
#
# Uso basico:
#   from trinario_v3 import julgar, explicar, PORTOES_V34_MEDIUM
#   r = julgar([
#       {"texto": "Vai chover amanha", "valor": 0.80,
#        "confiabilidade": 0.92, "discriminacao": 0.85, "grupo": "meteorologia"}
#   ], PORTOES_V34_MEDIUM)  # opcional: omitir usa v3.3 Padrao
#   print(r["decisao"], r["R"], explicar(r))
# =====================================================================

import math
from dataclasses import dataclass, field
from typing import List, Dict, Optional, Any

AUTOR = "Arthur Braga Padilha"
VERSAO = "3.3"

PORTOES = {
    "pisoDirecao": 0.20,
    "limiteIgnorancia": 0.68,
    "limiteConflito": 0.45,
    "tau": 3.2,
    "teto": 0.95,
    "amortecimentoPiso": 0.55,
}

PORTOES_V32 = {
    "pisoDirecao": 0.08, "limiteIgnorancia": 0.75, "limiteConflito": 0.45,
    "tau": 3.2, "teto": 0.95, "amortecimentoPiso": 0.55,
}

# v3.4 Medium ("equilibrada") -- troca um pouco de piso por suficiencia mais rapida
PORTOES_V34_MEDIUM = {
    "pisoDirecao": 0.18, "limiteIgnorancia": 0.69, "limiteConflito": 0.33,
    "tau": 3.3, "teto": 0.95, "amortecimentoPiso": 0.66,
}

# v3.4 Advanced ("conservadora") -- piso mais alto, decide menos, erra menos
PORTOES_V34_ADVANCED = {
    "pisoDirecao": 0.26, "limiteIgnorancia": 0.67, "limiteConflito": 0.29,
    "tau": 2.62, "teto": 0.95, "amortecimentoPiso": 0.67,
}


def _limitar(v: float, a: float, b: float) -> float:
    return max(a, min(b, v))


def normalizar(e: Dict[str, Any]) -> Dict[str, Any]:
    """Aceita evidencia em duas formas equivalentes:
       {"valor": -0.95..0.95, ...}              forma direta
       {"direcao": +-1, "forca": 0..0.95, ...}   forma decomposta
    Campos opcionais: confiabilidade (0..1), discriminacao (0..1),
    grupo (str) e fonte (str)."""
    conf = _limitar(e.get("confiabilidade", 1), 0, 1)
    disc = _limitar(e.get("discriminacao", 1), 0, 1)
    if "valor" in e and e["valor"] is not None:
        valor = e["valor"]
    else:
        direcao = e.get("direcao", 1)
        forca = e.get("forca", 0)
        valor = (1 if direcao >= 0 else -1) * abs(forca)
    grupo = e.get("grupo", e.get("fonte", str(id(e))))
    return {
        "texto": e.get("texto", ""),
        "fonte": e.get("fonte", ""),
        "grupo": str(grupo),
        "valor": _limitar(valor, -PORTOES["teto"], PORTOES["teto"]),
        "confiabilidade": conf,
        "discriminacao": disc,
        "peso": _limitar(conf * disc, 0, 1),
    }


def julgar(evidencias: List[Dict[str, Any]], opcoes: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """Avaliacao completa. Devolve dict com
    P, N, U, D, C, S, Q, R, nEff, teto, decisao, diagnostico, grupos, agenda.
    decisao em {1, 0, -1}, sendo 0 o estado E?."""
    op = dict(PORTOES)
    if opcoes:
        op.update(opcoes)

    evs = [normalizar(e) for e in (evidencias or [])]

    if not evs:
        return {
            "P": 0, "N": 0, "U": 1, "D": 0, "C": 0, "S": 0, "Q": 0, "R": 0,
            "nEff": 0, "teto": 0, "decisao": 0,
            "diagnostico": "E? - ausencia total de evidencia",
            "grupos": [], "agenda": [], "autor": AUTOR, "versao": VERSAO,
        }

    # 1. agrupamento de dependencia
    mapa: Dict[str, List[Dict[str, Any]]] = {}
    for e in evs:
        mapa.setdefault(e["grupo"], []).append(e)

    grupos = []
    for nome, itens in mapa.items():
        sw = sum(e["peso"] for e in itens)
        swx = sum(e["peso"] * e["valor"] for e in itens)
        sw2 = sum(e["peso"] ** 2 for e in itens)
        x = swx / sw if sw else 0.0
        q = sw2 / sw if sw else 0.0
        grupos.append({
            "nome": nome, "n": len(itens), "x": x, "q": q,
            "p": q * max(x, 0), "n_": q * max(-x, 0), "u": 1 - q * abs(x),
        })

    # 2. vetor P-N-U
    m = len(grupos)
    P = sum(g["p"] for g in grupos) / m
    N = sum(g["n_"] for g in grupos) / m
    U = sum(g["u"] for g in grupos) / m
    D = P - N

    # 3. suficiencia e conflito
    sq = sum(g["q"] for g in grupos)
    sq2 = sum(g["q"] ** 2 for g in grupos)
    nEff = (sq * sq) / sq2 if sq2 else 0.0
    cobertura = _limitar(m / max(3, op.get("minimoVozes", 3)), 0, 1)
    S = _limitar((1 - math.exp(-nEff / op["tau"])) * cobertura, 0, 1)
    C = (2 * min(P, N)) / (P + N) if (P + N) > 0 else 0.0

    # 4. resultante
    amort_piso = op.get("amortecimentoPiso", 0.55)
    Q = _limitar((1 - U) * (1 - C) * (amort_piso + (1 - amort_piso) * S), 0, 1)
    R = _limitar(D * (amort_piso + (1 - amort_piso) * Q), -op["teto"], op["teto"])

    # 5. teto de alcance
    massa_pos = sum(g["q"] for g in grupos if g["x"] > 0)
    massa_neg = sum(g["q"] for g in grupos if g["x"] < 0)
    massa_max = max(massa_pos, massa_neg)
    teto = op["teto"] * (massa_max / m) if m else 0.0

    # 6. portoes de decisao
    if U >= op["limiteIgnorancia"]:
        decisao, diagnostico = 0, "E? - desconhecimento"
    elif (P >= 0.28 and N >= 0.28 and abs(D) <= 0.12) or \
         (C >= op["limiteConflito"] and (P + N) >= 0.30 and nEff >= 6):
        decisao, diagnostico = 0, "E? - conflito"
    elif abs(D) < op["pisoDirecao"]:
        decisao, diagnostico = 0, "E? - sem direcao suficiente"
    elif D > 0:
        decisao, diagnostico = 1, "POSITIVO - direcao suficiente"
    else:
        decisao, diagnostico = -1, "NEGATIVO - direcao suficiente"

    # 7. agenda de investigacao
    agenda = []
    for g in grupos:
        alvo = []
        for z in grupos:
            if z["nome"] == g["nome"]:
                sinal = 1 if z["x"] >= 0 else -1
                novo_x = sinal * op["teto"]
                alvo.append({
                    **z, "x": novo_x,
                    "p": z["q"] * max(novo_x, 0),
                    "n_": z["q"] * max(-novo_x, 0),
                })
            else:
                alvo.append(z)
        P2 = sum(z["p"] for z in alvo) / len(alvo)
        N2 = sum(z["n_"] for z in alvo) / len(alvo)
        agenda.append({
            "grupo": g["nome"], "vozes": g["n"], "valor": g["x"], "peso": g["q"],
            "contribuicao": 100 * (g["p"] - g["n_"]) / m,
            "ganho": abs((P2 - N2) - D) * 100,
        })
    agenda.sort(key=lambda a: a["ganho"], reverse=True)

    return {
        "P": P, "N": N, "U": U, "D": D, "C": C, "S": S, "Q": Q, "R": R,
        "nEff": nEff, "teto": teto, "decisao": decisao, "diagnostico": diagnostico,
        "grupos": grupos, "agenda": agenda, "autor": AUTOR, "versao": VERSAO,
    }


def explicar(r: Dict[str, Any]) -> str:
    """Texto legivel do veredito."""
    if r["decisao"] == 0:
        if "desconhecimento" in r["diagnostico"]:
            return (f"Nao ha base suficiente: a massa de ignorancia ({r['U']:.3f}) "
                    f"supera o limite. Buscar mais evidencia.")
        if "conflito" in r["diagnostico"]:
            return (f"As evidencias se opoem de forma equilibrada "
                    f"(conflito {r['C']:.3f}). Investigar a origem da divergencia.")
        return (f"Ha direcao, mas fraca demais (|D| = {abs(r['D']):.3f}). "
                f"Buscar evidencias que sustentem as premissas anteriores.")
    tendencia = "Tendencia positiva" if r["decisao"] > 0 else "Tendencia negativa"
    return (f"{tendencia}: direcao {r['D']:.3f}, resultante {100*r['R']:.2f}%, "
            f"alcance maximo {100*r['teto']:.2f}%.")


def alcancavel(evidencias: List[Dict[str, Any]], limiar: float) -> Dict[str, Any]:
    """A base pode chegar ao limiar? Evita a classe de erro do limiar inalcancavel."""
    r = julgar(evidencias)
    possivel = r["teto"] >= limiar
    aviso = None
    if not possivel:
        aviso = (f"Base incapaz de atingir o limiar: teto {100*r['teto']:.2f}% "
                 f"< {100*limiar:.2f}%.")
    return {"teto": r["teto"], "limiar": limiar, "possivel": possivel, "aviso": aviso}


if __name__ == "__main__":
    exemplo = [{"texto": "teste", "valor": 0.95, "confiabilidade": 0.95,
                "discriminacao": 0.95, "grupo": "unica"}]
    r = julgar(exemplo)
    print("v3.3 Padrao:", f"{100*r['R']:.2f}%", r["decisao"])
    print(explicar(r))
    r34 = julgar(exemplo, PORTOES_V34_MEDIUM)
    print("v3.4 Medium:", f"{100*r34['R']:.2f}%", r34["decisao"])
