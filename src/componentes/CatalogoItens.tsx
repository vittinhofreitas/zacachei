import { useMemo, useState } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import {
  FiltroCategoria,
  FiltroStatus,
  ItemEncontrado,
  OPCOES_FILTRO_CATEGORIA,
} from '../tipos/achadosPerdidos';
import { CardItemEncontrado } from './CardItemEncontrado';

interface PropriedadesCatalogoItens {
  listaDeItens: ItemEncontrado[];
  aoSolicitarRetirada: (item: ItemEncontrado) => void;
}

/**
 * Aba pública "Catálogo de Itens" (Visão do Estudante / Visitante).
 * Permite buscar por código #AP, nome, descrição ou local,
 * filtrar por categoria e alternar entre "Disponíveis" e "Devolvidos".
 */
export function CatalogoItens({
  listaDeItens,
  aoSolicitarRetirada,
}: PropriedadesCatalogoItens) {
  const [termoBusca, definirTermoBusca] = useState('');
  const [categoriaSelecionada, definirCategoriaSelecionada] =
    useState<FiltroCategoria>('Todos');
  const [filtroStatus, definirFiltroStatus] =
    useState<FiltroStatus>('disponiveis');

  /** Atualiza a categoria selecionada nos filtros rápidos */
  function filtrarPorCategoria(categoria: FiltroCategoria) {
    definirCategoriaSelecionada(categoria);
  }

  /** Limpa a caixa de pesquisa e volta a categoria para "Todos" */
  function limparFiltros() {
    definirTermoBusca('');
    definirCategoriaSelecionada('Todos');
  }

  /** Contagens para os botões de status (itens doados ficam apenas no histórico da gestão) */
  const quantidadeAtivosNaEscola = useMemo(
    () =>
      listaDeItens.filter(
        (item) =>
          item.status === 'disponivel' || item.status === 'em_verificacao'
      ).length,
    [listaDeItens]
  );

  const quantidadeDevolvidos = useMemo(
    () => listaDeItens.filter((item) => item.status === 'devolvido').length,
    [listaDeItens]
  );

  /**
   * Lista filtrada em tempo real por status, categoria e termo de busca
   * (aceita código #AP, nome do item, descrição ou local encontrado).
   */
  const itensFiltrados = useMemo(() => {
    const buscaNormalizada = termoBusca.trim().toLowerCase();
    const buscaSemCerquilha = buscaNormalizada.replace(/^#/, '');

    return listaDeItens
      .filter((item) => {
        // Itens encaminhados para doação saem da vitrine pública
        if (item.status === 'doado') {
          return false;
        }

        // 1. Filtro por situação
        if (filtroStatus === 'disponiveis' && item.status === 'devolvido') {
          return false;
        }
        if (filtroStatus === 'devolvidos' && item.status !== 'devolvido') {
          return false;
        }

        // 2. Filtro por categoria
        if (
          categoriaSelecionada !== 'Todos' &&
          item.categoria !== categoriaSelecionada
        ) {
          return false;
        }

        // 3. Busca em tempo real por código #AP, nome, descrição ou local
        if (buscaNormalizada.length > 0) {
          const codigoNormalizado = item.codigoEtiqueta.toLowerCase();
          const correspondeCodigo =
            codigoNormalizado.includes(buscaNormalizada) ||
            codigoNormalizado.replace(/^#/, '').includes(buscaSemCerquilha);
          const correspondeNome = item.nome
            .toLowerCase()
            .includes(buscaNormalizada);
          const correspondeDescricao = item.descricao
            .toLowerCase()
            .includes(buscaNormalizada);
          const correspondeLocal = item.localEncontrado
            .toLowerCase()
            .includes(buscaNormalizada);

          return (
            correspondeCodigo ||
            correspondeNome ||
            correspondeDescricao ||
            correspondeLocal
          );
        }

        return true;
      })
      .sort((itemA, itemB) => {
        // Mantém itens disponíveis no início e itens em verificação logo depois
        if (itemA.status === 'disponivel' && itemB.status === 'em_verificacao') {
          return -1;
        }
        if (itemA.status === 'em_verificacao' && itemB.status === 'disponivel') {
          return 1;
        }
        return 0;
      });
  }, [listaDeItens, termoBusca, categoriaSelecionada, filtroStatus]);

  const possuiFiltrosAtivos =
    termoBusca.trim().length > 0 || categoriaSelecionada !== 'Todos';

  return (
    <section
      aria-label="Catálogo público de itens encontrados"
      className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      {/* Barra de busca em tempo real + seletor de status */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 md:max-w-xl">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <label htmlFor="campo-busca-itens" className="sr-only">
            Buscar por código #AP, nome do item, descrição ou local
          </label>
          <input
            id="campo-busca-itens"
            type="search"
            value={termoBusca}
            onChange={(evento) => definirTermoBusca(evento.target.value)}
            placeholder="Buscar por código #AP-001, item, descrição ou local (ex: Quadra)..."
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0095DA] focus:outline-2 focus:outline-offset-0 focus:outline-[#0095DA]/20"
          />
          {termoBusca && (
            <button
              type="button"
              onClick={() => definirTermoBusca('')}
              aria-label="Limpar busca"
              className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Filtro por status: Disponíveis (padrão) e Devolvidos */}
        <div
          role="group"
          aria-label="Filtrar itens por situação"
          className="inline-grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100/80 p-1 shrink-0"
        >
          <button
            type="button"
            onClick={() => definirFiltroStatus('disponiveis')}
            aria-pressed={filtroStatus === 'disponiveis'}
            className={`min-h-[38px] rounded-lg px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors duration-150 ${
              filtroStatus === 'disponiveis'
                ? 'bg-white text-[#2E3A87] shadow-xs'
                : 'text-slate-600 hover:text-[#2E3A87]'
            }`}
          >
            Disponíveis{' '}
            <span className="ml-1 font-mono text-xs font-medium text-slate-500 tabular-nums">
              ({quantidadeAtivosNaEscola})
            </span>
          </button>

          <button
            type="button"
            onClick={() => definirFiltroStatus('devolvidos')}
            aria-pressed={filtroStatus === 'devolvidos'}
            className={`min-h-[38px] rounded-lg px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors duration-150 ${
              filtroStatus === 'devolvidos'
                ? 'bg-white text-[#2E3A87] shadow-xs'
                : 'text-slate-600 hover:text-[#2E3A87]'
            }`}
          >
            Devolvidos{' '}
            <span className="ml-1 font-mono text-xs font-medium text-slate-500 tabular-nums">
              ({quantidadeDevolvidos})
            </span>
          </button>
        </div>
      </div>

      {/* Filtros rápidos por categoria */}
      <div
        role="group"
        aria-label="Filtrar por categoria"
        className="sem-barra-rolagem mt-4 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
      >
        {OPCOES_FILTRO_CATEGORIA.map((categoria) => {
          const estaSelecionada = categoriaSelecionada === categoria;

          return (
            <button
              key={categoria}
              type="button"
              onClick={() => filtrarPorCategoria(categoria)}
              aria-pressed={estaSelecionada}
              className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0095DA] sm:text-sm ${
                estaSelecionada
                  ? 'border-[#2E3A87] bg-[#2E3A87] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#0095DA]/60 hover:text-[#2E3A87]'
              }`}
            >
              {categoria}
            </button>
          );
        })}
      </div>

      {/* Contagem de resultados e atalho para limpar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3 text-xs text-slate-500 sm:text-sm">
        <p>
          Exibindo{' '}
          <strong className="font-mono font-semibold text-slate-800 tabular-nums">
            {itensFiltrados.length}
          </strong>{' '}
          {itensFiltrados.length === 1 ? 'item' : 'itens'}
          {categoriaSelecionada !== 'Todos' && (
            <>
              {' '}
              em{' '}
              <strong className="font-semibold text-slate-700">
                {categoriaSelecionada}
              </strong>
            </>
          )}
        </p>

        {possuiFiltrosAtivos && (
          <button
            type="button"
            onClick={limparFiltros}
            className="inline-flex items-center gap-1.5 font-semibold text-[#0095DA] hover:text-[#2E3A87] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Limpar filtros
          </button>
        )}
      </div>

      {/* Grade de cards ou estado vazio */}
      {itensFiltrados.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {itensFiltrados.map((item) => (
            <CardItemEncontrado
              key={item.id}
              item={item}
              aoSolicitarRetirada={aoSolicitarRetirada}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <Search className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#2E3A87]">
            Nenhum item encontrado
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            {possuiFiltrosAtivos
              ? 'Tente buscar pelo código #AP, por uma palavra-chave mais curta ou volte para a categoria "Todos".'
              : filtroStatus === 'devolvidos'
                ? 'Ainda não há itens marcados como devolvidos neste registro.'
                : 'No momento não há objetos disponíveis aguardando retirada.'}
          </p>
          {possuiFiltrosAtivos && (
            <div className="mt-6">
              <button
                type="button"
                onClick={limparFiltros}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0095DA] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#007EB8]"
              >
                Ver todos os itens
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
