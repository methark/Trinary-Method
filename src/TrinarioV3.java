/* =====================================================================
   METODO TRINARIO -- Motor de referencia, versao 3.3
   Autor: Arthur Braga Padilha
   Licenca: ver LICENSE na raiz do repositorio
   ---------------------------------------------------------------------
   Nucleo vetorial P-N-U com agrupamento de dependencia (imune a eco de
   fonte, Teorema 3 do livro), portoes de decisao calibrados, e tres
   perfis prontos: v3.3 Padrao, v3.4 Medium, v3.4 Advanced.

   Uso basico:
     List<Evidencia> evs = List.of(
         new Evidencia("Vai chover amanha", 0.80, 0.92, 0.85, "meteorologia"));
     Resultado r = TrinarioV3.julgar(evs, TrinarioV3.PORTOES_V34_MEDIUM);
     System.out.println(r.decisao + " " + r.R + " " + TrinarioV3.explicar(r));
   ===================================================================== */
import java.util.*;
import java.util.stream.Collectors;

public class TrinarioV3 {
    public static final String AUTOR = "Arthur Braga Padilha";
    public static final String VERSAO = "3.3";

    public static final class Portoes {
        public final double pisoDirecao, limiteIgnorancia, limiteConflito, tau, teto, amortecimentoPiso;
        public Portoes(double pisoDirecao, double limiteIgnorancia, double limiteConflito,
                       double tau, double teto, double amortecimentoPiso) {
            this.pisoDirecao = pisoDirecao; this.limiteIgnorancia = limiteIgnorancia;
            this.limiteConflito = limiteConflito; this.tau = tau; this.teto = teto;
            this.amortecimentoPiso = amortecimentoPiso;
        }
    }

    public static final Portoes PORTOES = new Portoes(0.20, 0.68, 0.45, 3.2, 0.95, 0.55);
    public static final Portoes PORTOES_V32 = new Portoes(0.08, 0.75, 0.45, 3.2, 0.95, 0.55);
    // v3.4 Medium ("equilibrada")
    public static final Portoes PORTOES_V34_MEDIUM = new Portoes(0.18, 0.69, 0.33, 3.3, 0.95, 0.66);
    // v3.4 Advanced ("conservadora")
    public static final Portoes PORTOES_V34_ADVANCED = new Portoes(0.26, 0.67, 0.29, 2.62, 0.95, 0.67);

    public static final class Evidencia {
        public final String texto, fonte, grupo;
        public final double valor, confiabilidade, discriminacao;
        public Evidencia(String texto, double valor, double confiabilidade, double discriminacao, String grupo) {
            this.texto = texto; this.valor = valor; this.confiabilidade = confiabilidade;
            this.discriminacao = discriminacao; this.grupo = grupo; this.fonte = grupo;
        }
    }

    private static final class Norm {
        String texto, fonte, grupo; double valor, confiabilidade, discriminacao, peso;
    }

    private static double limitar(double v, double a, double b) { return Math.max(a, Math.min(b, v)); }

    private static Norm normalizar(Evidencia e) {
        Norm n = new Norm();
        n.texto = e.texto; n.fonte = e.fonte; n.grupo = e.grupo;
        n.confiabilidade = limitar(e.confiabilidade, 0, 1);
        n.discriminacao = limitar(e.discriminacao, 0, 1);
        n.valor = limitar(e.valor, -PORTOES.teto, PORTOES.teto);
        n.peso = limitar(n.confiabilidade * n.discriminacao, 0, 1);
        return n;
    }

    private static final class Grupo {
        String nome; int n; double x, q, p, n_, u;
    }

    public static final class Resultado {
        public double P, N, U, D, C, S, Q, R, nEff, teto;
        public int decisao;
        public String diagnostico;
        public List<Map<String, Object>> agenda;
    }

    public static Resultado julgar(List<Evidencia> evidencias, Portoes opcoes) {
        Portoes op = opcoes == null ? PORTOES : opcoes;
        Resultado out = new Resultado();

        if (evidencias == null || evidencias.isEmpty()) {
            out.P = 0; out.N = 0; out.U = 1; out.D = 0; out.C = 0; out.S = 0; out.Q = 0; out.R = 0;
            out.nEff = 0; out.teto = 0; out.decisao = 0;
            out.diagnostico = "E? - ausencia total de evidencia";
            out.agenda = List.of();
            return out;
        }

        List<Norm> evs = evidencias.stream().map(TrinarioV3::normalizar).collect(Collectors.toList());

        LinkedHashMap<String, List<Norm>> mapa = new LinkedHashMap<>();
        for (Norm e : evs) mapa.computeIfAbsent(e.grupo, k -> new ArrayList<>()).add(e);

        List<Grupo> grupos = new ArrayList<>();
        for (var entry : mapa.entrySet()) {
            double sw = 0, swx = 0, sw2 = 0;
            for (Norm e : entry.getValue()) { sw += e.peso; swx += e.peso * e.valor; sw2 += e.peso * e.peso; }
            Grupo g = new Grupo();
            g.nome = entry.getKey(); g.n = entry.getValue().size();
            g.x = sw != 0 ? swx / sw : 0;
            g.q = sw != 0 ? sw2 / sw : 0;
            g.p = g.q * Math.max(g.x, 0);
            g.n_ = g.q * Math.max(-g.x, 0);
            g.u = 1 - g.q * Math.abs(g.x);
            grupos.add(g);
        }

        int m = grupos.size();
        double P = grupos.stream().mapToDouble(g -> g.p).sum() / m;
        double N = grupos.stream().mapToDouble(g -> g.n_).sum() / m;
        double U = grupos.stream().mapToDouble(g -> g.u).sum() / m;
        double D = P - N;

        double sq = grupos.stream().mapToDouble(g -> g.q).sum();
        double sq2 = grupos.stream().mapToDouble(g -> g.q * g.q).sum();
        double nEff = sq2 != 0 ? (sq * sq) / sq2 : 0;
        double cobertura = limitar(m / Math.max(3.0, 3.0), 0, 1);
        double S = limitar((1 - Math.exp(-nEff / op.tau)) * cobertura, 0, 1);
        double C = (P + N) > 0 ? (2 * Math.min(P, N)) / (P + N) : 0;

        double amortPiso = op.amortecimentoPiso;
        double Q = limitar((1 - U) * (1 - C) * (amortPiso + (1 - amortPiso) * S), 0, 1);
        double R = limitar(D * (amortPiso + (1 - amortPiso) * Q), -op.teto, op.teto);

        double massaPos = grupos.stream().filter(g -> g.x > 0).mapToDouble(g -> g.q).sum();
        double massaNeg = grupos.stream().filter(g -> g.x < 0).mapToDouble(g -> g.q).sum();
        double teto = m > 0 ? op.teto * (Math.max(massaPos, massaNeg) / m) : 0;

        int decisao; String diagnostico;
        if (U >= op.limiteIgnorancia) { decisao = 0; diagnostico = "E? - desconhecimento"; }
        else if ((P >= 0.28 && N >= 0.28 && Math.abs(D) <= 0.12) ||
                 (C >= op.limiteConflito && (P + N) >= 0.30 && nEff >= 6)) { decisao = 0; diagnostico = "E? - conflito"; }
        else if (Math.abs(D) < op.pisoDirecao) { decisao = 0; diagnostico = "E? - sem direcao suficiente"; }
        else if (D > 0) { decisao = 1; diagnostico = "POSITIVO - direcao suficiente"; }
        else { decisao = -1; diagnostico = "NEGATIVO - direcao suficiente"; }

        out.P = P; out.N = N; out.U = U; out.D = D; out.C = C; out.S = S; out.Q = Q; out.R = R;
        out.nEff = nEff; out.teto = teto; out.decisao = decisao; out.diagnostico = diagnostico;
        out.agenda = List.of();
        return out;
    }

    public static Resultado julgar(List<Evidencia> evidencias) { return julgar(evidencias, null); }

    public static String explicar(Resultado r) {
        if (r.decisao == 0) {
            if (r.diagnostico.contains("desconhecimento"))
                return String.format("Nao ha base suficiente: a massa de ignorancia (%.3f) supera o limite. Buscar mais evidencia.", r.U);
            if (r.diagnostico.contains("conflito"))
                return String.format("As evidencias se opoem de forma equilibrada (conflito %.3f). Investigar a origem da divergencia.", r.C);
            return String.format("Ha direcao, mas fraca demais (|D| = %.3f). Buscar evidencias que sustentem as premissas anteriores.", Math.abs(r.D));
        }
        String tendencia = r.decisao > 0 ? "Tendencia positiva" : "Tendencia negativa";
        return String.format("%s: direcao %.3f, resultante %.2f%%, alcance maximo %.2f%%.",
                tendencia, r.D, 100 * r.R, 100 * r.teto);
    }

    public static void main(String[] args) {
        List<Evidencia> exemplo = List.of(
            new Evidencia("teste", 0.95, 0.95, 0.95, "unica"));
        Resultado r = julgar(exemplo);
        System.out.printf("v3.3 Padrao: %.2f%% decisao=%d%n", 100 * r.R, r.decisao);
        System.out.println(explicar(r));
        Resultado r34 = julgar(exemplo, PORTOES_V34_MEDIUM);
        System.out.printf("v3.4 Medium: %.2f%% decisao=%d%n", 100 * r34.R, r34.decisao);
    }
}
