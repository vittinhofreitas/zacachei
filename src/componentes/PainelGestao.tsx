import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  HeartHandshake,
  LogOut,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  Tag,
  Undo2,
  UserCheck,
} from 'lucide-react';
import {
  calcularDiasEmEspera,
  estaElegivelParaDoacao,
} from '../dados/itensIniciais';
import {
  CategoriaItem,
  ItemEncontrado,
  ItemRankingLocal,
  LISTA_CATEGORIAS,
} from '../tipos/achadosPerdidos';
import { SeloStatusItem, VisualSemFoto } from './IconeCategoria';

function MiniaturaItem({
  fotoUrl,
  nome,
  categoria,
}: {
  fotoUrl?: string;
  nome: string;
  categoria: CategoriaItem;
}) {
  const [erroImagem, definirErroImagem] = useState(false);

  if (!fotoUrl || erroImagem) {
    return <VisualSemFoto categoria={categoria} tamanho="pequeno" />;
  }

  return (
    <img
      src={fotoUrl}
      alt={nome}
      referrerPolicy="no-referrer"
      onError={() => definirErroImagem(true)}
      className="h-full w-full object-cover"
    />
  );
}

interface PropriedadesPainelGestao {
  listaDeItens: ItemEncontrado[];
  aoAbrirRegistro: () => void;
  aoConfirmarDevolucao: (itemId: string) => void;
  aoRecusarSolicitacao: (itemId: string) => void;
  aoRegistrarDoacao: (itemId: string) => void;
  aoRestaurarDemonstracao: () => void;
  aoSairDaGestao: () => void;
}

/**
 * Aba "Painel da Gestão" autenticada (Secretaria / Coordenação do CEZG).
 * Concentra o cadastro de novos itens, indicadores (taxa de devolução, categorias
 * e ranking de locais), fila de verificação, gestão de doação (+30 dias) e histórico.
 */
export function PainelGestao({
  listaDeItens,
  aoAbrirRegistro,
  aoConfirmarDevolucao,
  aoRecusarSolicitacao,
  aoRegistrarDoacao,
  aoRestaurarDemonstracao,
  aoSairDaGestao,
}: PropriedadesPainelGestao) {
  const [confirmandoRestauracao, definirConfirmandoRestauracao] =
    useState(false);

  const itensEmVerificacao = useMemo(
    () => listaDeItens.filter((item) => item.status === 'em_verificacao'),
    [listaDeItens]
  );

  const itensElegiveisDoacao = useMemo(
    () => listaDeItens.filter((item) => estaElegivelParaDoacao(item)),
    [listaDeItens]
  );

  const itensEncerrados = useMemo(
    () =>
      listaDeItens.filter(
        (item) => item.status === 'devolvido' || item.status === 'doado'
      ),
    [listaDeItens]
  );

  const totalItens = listaDeItens.length;
  const totalDisponiveis = listaDeItens.filter(
    (item) => item.status === 'disponivel'
  ).length;
  const totalDevolvidos = listaDeItens.filter(
    (item) => item.status === 'devolvido'
  ).length;
  const totalDoados = listaDeItens.filter(
    (item) => item.status === 'doado'
  ).length;

  const taxaDeDevolucao =
    totalItens > 0 ? Math.round((totalDevolvidos / totalItens) * 100) : 0;

  /** Contagem e percentual por categoria para as barras de progresso em CSS */
  const distribuicaoPorCategoria = useMemo(() => {
    return LISTA_CATEGORIAS.map((categoria) => {
      const quantidade = listaDeItens.filter(
        (item) => item.categoria === categoria
      ).length;
      const percentual =
        totalItens > 0 ? Math.round((quantidade / totalItens) * 100) : 0;

      return {
        categoria,
        quantidade,
        percentual,
      };
    });
  }, [listaDeItens, totalItens]);

  /**
   * Ranking automático de "Locais onde mais se perdem itens".
   * Agrupa todos os objetos cadastrados por localEncontrado e ordena do maior para o menor.
   */
  const rankingLocais = useMemo<ItemRankingLocal[]>(() => {
    const mapaContagem = new Map<string, number>();

    for (const item of listaDeItens) {
      const localLimpo = item.localEncontrado.trim() || 'Local não informado';
      mapaContagem.set(localLimpo, (mapaContagem.get(localLimpo) ?? 0) + 1);
    }

    const ordenado = Array.from(mapaContagem.entries()).sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR')
    );

    const maiorQuantidade = ordenado[0]?.[1] ?? 1;

    return ordenado.slice(0, 6).map(([local, quantidade]) => ({
      local,
      quantidade,
      percentual: Math.round((quantidade / maiorQuantidade) * 100),
    }));
  }, [listaDeItens]);

  function executarRestauracao() {
    aoRestaurarDemonstracao();
    definirConfirmandoRestauracao(false);
  }

  return (
    <section
      aria-label="Painel da gestão escolar ZacAchei"
      className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      {/* Cabeçalho interno da Gestão com botão principal "+ Registrar Item Encontrado" e "Sair" */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#2E3A87] sm:text-2xl">
            Painel da Gestão — Secretaria &amp; Coordenação
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Cadastre objetos encontrados com etiqueta #AP, valide solicitações e
            acompanhe os indicadores da escola.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={aoAbrirRegistro}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0095DA] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#007EB8] active:scale-[0.98] whitespace-nowrap sm:flex-none"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            Registrar Item Encontrado
          </button>

          <button
            type="button"
            onClick={aoSairDaGestao}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-[#7B373D]/40 hover:text-[#7B373D] whitespace-nowrap"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            Sair
          </button>
        </div>
      </div>

      {/* Bloco 1: Indicadores (Taxa de Devolução + Categorias + Ranking de Locais) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Card 1: Taxa de Devolução */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4">
          <div>
            <p className="text-sm font-semibold text-[#2E3A87]">
              Taxa de devolução
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Percentual de objetos já entregues aos donos
            </p>

            <div className="mt-5 flex items-baseline gap-2.5">
              <span className="font-mono text-4xl font-bold text-[#2E3A87] tabular-nums">
                {taxaDeDevolucao}%
              </span>
              <span className="text-sm text-slate-600">
                ({totalDevolvidos} de {totalItens}{' '}
                {totalItens === 1 ? 'item' : 'itens'})
              </span>
            </div>

            <div
              className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
              aria-valuenow={taxaDeDevolucao}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Taxa de devolução de itens"
            >
              <div
                className="h-full rounded-full bg-[#0095DA] transition-all duration-300"
                style={{ width: `${taxaDeDevolucao}%` }}
              />
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-center sm:grid-cols-4 lg:grid-cols-2">
            <div className="rounded-lg bg-[#F8FAFC] p-2">
              <dt className="text-[11px] text-slate-500">Disponíveis</dt>
              <dd className="mt-0.5 font-mono text-lg font-semibold text-[#2E3A87] tabular-nums">
                {totalDisponiveis}
              </dd>
            </div>
            <div className="rounded-lg bg-[#F8FAFC] p-2">
              <dt className="text-[11px] text-slate-500">Verificação</dt>
              <dd className="mt-0.5 font-mono text-lg font-semibold text-[#7B373D] tabular-nums">
                {itensEmVerificacao.length}
              </dd>
            </div>
            <div className="rounded-lg bg-[#F8FAFC] p-2">
              <dt className="text-[11px] text-slate-500">Devolvidos</dt>
              <dd className="mt-0.5 font-mono text-lg font-semibold text-emerald-700 tabular-nums">
                {totalDevolvidos}
              </dd>
            </div>
            <div className="rounded-lg bg-[#F8FAFC] p-2">
              <dt className="text-[11px] text-slate-500">Doados</dt>
              <dd className="mt-0.5 font-mono text-lg font-semibold text-slate-700 tabular-nums">
                {totalDoados}
              </dd>
            </div>
          </dl>
        </div>

        {/* Card 2: Itens por Categoria */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-[#2E3A87]">
                Itens por categoria
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Distribuição de todos os cadastros
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
              Total: {totalItens}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {distribuicaoPorCategoria.map(
              ({ categoria, quantidade, percentual }) => (
                <div key={categoria}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-slate-700">
                      {categoria}
                    </span>
                    <span className="font-mono font-semibold text-slate-600 tabular-nums shrink-0">
                      {quantidade} ({percentual}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#2E3A87] transition-all duration-300"
                      style={{ width: `${percentual}%` }}
                    />
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        {/* Card 3: Ranking de Locais onde mais se perdem itens */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-[#2E3A87]">
                Locais onde mais se perdem itens
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Ranking calculado automaticamente na escola
              </p>
            </div>
            <MapPin
              className="h-4 w-4 text-[#0095DA] shrink-0"
              aria-hidden="true"
            />
          </div>

          {rankingLocais.length > 0 ? (
            <ol className="mt-4 space-y-3">
              {rankingLocais.map((registro, indice) => (
                <li key={registro.local}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <span className="flex min-w-0 items-center gap-2 font-medium text-slate-800">
                      <span className="font-mono text-[11px] font-bold text-[#0095DA] tabular-nums">
                        {indice + 1}º
                      </span>
                      <span className="truncate">{registro.local}</span>
                    </span>
                    <span className="font-mono font-semibold text-slate-600 tabular-nums shrink-0">
                      {registro.quantidade}{' '}
                      {registro.quantidade === 1 ? 'item' : 'itens'}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        indice === 0 ? 'bg-[#0095DA]' : 'bg-[#2E3A87]/75'
                      }`}
                      style={{ width: `${registro.percentual}%` }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-6 text-xs text-slate-500">
              Cadastre objetos para gerar o ranking de locais.
            </p>
          )}
        </div>
      </div>

      {/* Bloco 2: Fila de itens com status "Em verificação" */}
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-[#2E3A87]">
              Solicitações em verificação
            </h3>
            <p className="text-xs text-slate-500 sm:text-sm">
              Localize a etiqueta #AP na caixa e confira o detalhe informado antes
              de confirmar a devolução.
            </p>
          </div>
          <span className="font-mono text-xs font-bold text-[#7B373D] tabular-nums">
            {itensEmVerificacao.length}{' '}
            {itensEmVerificacao.length === 1 ? 'pendente' : 'pendentes'}
          </span>
        </div>

        {itensEmVerificacao.length > 0 ? (
          <div className="space-y-4">
            {itensEmVerificacao.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  {/* Dados do objeto e da solicitação */}
                  <div className="flex flex-1 flex-col gap-4 sm:flex-row">
                    <div className="h-24 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 sm:h-24 sm:w-32 shrink-0">
                      <MiniaturaItem
                        fotoUrl={item.fotoUrl}
                        nome={item.nome}
                        categoria={item.categoria}
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#2E3A87]/10 px-2 py-0.5 font-mono text-xs font-bold text-[#2E3A87] tabular-nums">
                          <Tag className="h-3 w-3 text-[#0095DA]" aria-hidden="true" />
                          {item.codigoEtiqueta}
                        </span>
                        <span className="text-xs font-medium text-slate-500">
                          {item.categoria}
                        </span>
                        <span className="text-xs text-slate-400" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs font-semibold text-[#2E3A87]">
                          Guardado em {item.localRetirada}
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-[#2E3A87] sm:text-lg">
                        {item.nome}
                      </h4>

                      {item.solicitacao && (
                        <div className="space-y-2 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 text-sm">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 sm:text-sm">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                              <UserCheck
                                className="h-4 w-4 text-[#0095DA]"
                                aria-hidden="true"
                              />
                              {item.solicitacao.nomeSolicitante}
                            </span>
                            <span className="text-slate-600">
                              Turma/Setor:{' '}
                              <strong className="font-semibold text-slate-800">
                                {item.solicitacao.turmaOuSetor}
                              </strong>
                            </span>
                            {item.solicitacao.whatsappContato && (
                              <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-slate-700 tabular-nums">
                                <Phone
                                  className="h-3.5 w-3.5 text-[#0095DA]"
                                  aria-hidden="true"
                                />
                                {item.solicitacao.whatsappContato}
                              </span>
                            )}
                            <span className="font-mono text-xs text-slate-500 tabular-nums">
                              Solicitado em {item.solicitacao.dataSolicitacao}
                            </span>
                          </div>

                          <div className="border-t border-slate-200/80 pt-2">
                            <p className="text-xs font-semibold text-slate-500">
                              Detalhe de confirmação informado:
                            </p>
                            <p className="mt-0.5 text-sm leading-relaxed text-slate-800">
                              “{item.solicitacao.detalheConfirmacao}”
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Ações da Coordenação */}
                  <div className="flex flex-col gap-2.5 sm:flex-row lg:w-64 lg:flex-col shrink-0">
                    <button
                      type="button"
                      onClick={() => aoConfirmarDevolucao(item.id)}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0095DA] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#007EB8] active:scale-[0.98]"
                    >
                      <CheckCircle2
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      Confirmar Devolução
                    </button>

                    <button
                      type="button"
                      onClick={() => aoRecusarSolicitacao(item.id)}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#7B373D]/35 bg-white px-4 py-2.5 text-sm font-semibold text-[#7B373D] transition-colors hover:bg-[#7B373D]/5 active:scale-[0.98]"
                    >
                      <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Recusar / Voltar para Disponível
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <h4 className="mt-3 text-base font-bold text-[#2E3A87]">
              Nenhuma solicitação pendente no momento
            </h4>
            <p className="mt-1 text-sm text-slate-600">
              Quando alguém clicar em “Esse item é meu!” no catálogo público, a
              solicitação aparecerá aqui para conferência.
            </p>
          </div>
        )}
      </div>

      {/* Bloco 3: Sustentabilidade — Itens disponíveis há mais de 30 dias (Elegíveis para doação) */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-[#2E3A87]">
              Sustentabilidade • Elegíveis para doação (+30 dias)
            </h3>
            <p className="text-xs text-slate-500 sm:text-sm">
              Objetos disponíveis há mais de 30 dias sem procura podem ser
              encaminhados para doação solidária.
            </p>
          </div>
          <span className="font-mono text-xs font-bold text-[#7B373D] tabular-nums">
            {itensElegiveisDoacao.length}{' '}
            {itensElegiveisDoacao.length === 1 ? 'item' : 'itens'}
          </span>
        </div>

        {itensElegiveisDoacao.length > 0 ? (
          <div className="space-y-3">
            {itensElegiveisDoacao.map((item) => {
              const dias = calcularDiasEmEspera(item.dataCadastroIso);

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#7B373D]/25 bg-white p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-16 w-20 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 shrink-0">
                      <MiniaturaItem
                        fotoUrl={item.fotoUrl}
                        nome={item.nome}
                        categoria={item.categoria}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-[#2E3A87] tabular-nums">
                          {item.codigoEtiqueta}
                        </span>
                        <span className="font-semibold text-[#7B373D]">
                          Aguardando há {dias} dias • Elegível para doação
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-sm font-bold text-slate-900">
                        {item.nome}
                      </p>
                      <p className="text-xs text-slate-500">
                        Cadastrado em {item.dataEncontrado} · Guardado em{' '}
                        {item.localRetirada}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => aoRegistrarDoacao(item.id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#2E3A87] bg-[#2E3A87] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#232D6B] active:scale-[0.98] whitespace-nowrap shrink-0"
                  >
                    <HeartHandshake
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    Registrar Doação
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-6 text-sm text-slate-600">
            Nenhum item disponível ultrapassou 30 dias de espera no momento.
          </div>
        )}
      </div>

      {/* Bloco 4: Histórico de itens devolvidos e doados (com data/hora e responsável) */}
      {itensEncerrados.length > 0 && (
        <div>
          <h3 className="mb-3 text-base font-bold text-[#2E3A87]">
            Histórico de devoluções e doações
          </h3>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <ul className="divide-y divide-slate-100">
              {itensEncerrados.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#2E3A87] tabular-nums">
                        {item.codigoEtiqueta}
                      </span>
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {item.nome}
                      </p>
                      <SeloStatusItem status={item.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {item.status === 'devolvido'
                        ? item.entregueParaNome
                          ? `Retirado por ${item.entregueParaNome}${
                              item.entregueParaTurma
                                ? ` (${item.entregueParaTurma})`
                                : ''
                            }`
                          : `Entregue em ${item.localRetirada}`
                        : `Encaminhado para doação solidária (${item.localRetirada})`}
                    </p>
                  </div>

                  <span className="font-mono text-xs font-medium text-slate-600 tabular-nums shrink-0">
                    {item.status === 'devolvido'
                      ? `Entregue em ${item.dataHoraDevolucao ?? item.dataEncontrado}`
                      : `Doado em ${item.dataHoraDoacao ?? item.dataEncontrado}`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Rodapé discreto para resetar dados durante a Feira das Profissões */}
      <div className="border-t border-slate-200 pt-6">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Área de apresentação (Dia D): restaure os 6 itens iniciais (#AP-001 a
            #AP-006) para reiniciar os testes.
          </p>

          {confirmandoRestauracao ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#7B373D]">
                Restaurar os 6 itens iniciais?
              </span>
              <button
                type="button"
                onClick={executarRestauracao}
                className="min-h-[38px] rounded-lg bg-[#7B373D] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:opacity-90"
              >
                Sim, restaurar
              </button>
              <button
                type="button"
                onClick={() => definirConfirmandoRestauracao(false)}
                className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => definirConfirmandoRestauracao(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-[#7B373D]/40 hover:text-[#7B373D] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restaurar Dados de Demonstração
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
