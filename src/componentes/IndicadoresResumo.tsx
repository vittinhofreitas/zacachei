interface PropriedadesIndicadoresResumo {
  totalDisponiveis: number;
  totalPendentes: number;
  totalDevolvidos: number;
  aoClicarPendentes: () => void;
}

/**
 * Faixa superior com o subtítulo institucional oficial do CETI Zacarias de Góis
 * e os 3 mini cards de resumo (Disponíveis, Em verificação e Devolvidos).
 */
export function IndicadoresResumo({
  totalDisponiveis,
  totalPendentes,
  totalDevolvidos,
  aoClicarPendentes,
}: PropriedadesIndicadoresResumo) {
  return (
    <section
      aria-label="Resumo geral do ZacAchei"
      className="border-b border-slate-200/80 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Identificação oficial da escola e das turmas desenvolvedoras */}
        <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#0095DA]">
              Achados e Perdidos Digital • CETI Zacarias de Góis (1º Ano C e D —
              Desenvolvimento de Sistemas)
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#2E3A87] sm:text-3xl">
              Perdeu algo na escola? Consulte o catálogo oficial
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-right">
            Encontrou um objeto? Entregue na Secretaria ou Coordenação.
          </p>
        </div>

        {/* 3 mini cards de indicadores numéricos */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 sm:p-4">
            <p className="text-xs font-medium text-slate-600 sm:text-sm">
              Itens disponíveis
            </p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-[#2E3A87] tabular-nums sm:text-3xl">
              {totalDisponiveis}
            </p>
            <p className="mt-1 hidden text-xs text-slate-500 sm:block">
              Guardados e aguardando o dono
            </p>
          </div>

          <button
            type="button"
            onClick={aoClicarPendentes}
            className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-left transition-colors duration-150 hover:border-[#7B373D]/40 hover:bg-rose-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B373D] sm:p-4"
            title="Acessar solicitações pendentes no Painel da Gestão"
          >
            <p className="text-xs font-medium text-slate-600 sm:text-sm">
              Solicitações pendentes
            </p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-[#7B373D] tabular-nums sm:text-3xl">
              {totalPendentes}
            </p>
            <p className="mt-1 hidden text-xs text-[#7B373D]/80 sm:block">
              Em conferência na gestão
            </p>
          </button>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 sm:p-4">
            <p className="text-xs font-medium text-slate-600 sm:text-sm">
              Itens devolvidos
            </p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-emerald-700 tabular-nums sm:text-3xl">
              {totalDevolvidos}
            </p>
            <p className="mt-1 hidden text-xs text-slate-500 sm:block">
              Entregues com sucesso aos donos
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
