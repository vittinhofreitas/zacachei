import { useState } from 'react';
import { LayoutDashboard, Lock, LockOpen, Search } from 'lucide-react';
import { AbaSistema } from '../tipos/achadosPerdidos';

/** Caminho local da logo oficial do CETI Zacarias de Góis */
export const CAMINHO_LOGO_CEZG = '/assets/aistudio/image_da89f29c.png';

/** Caminho local da logo oficial da SEDUC — Governo do Piauí */
export const CAMINHO_LOGO_SEDUC = '/assets/aistudio/image_b402ad05.png';

interface PropriedadesCabecalhoSistema {
  abaAtiva: AbaSistema;
  aoMudarAba: (novaAba: AbaSistema) => void;
  totalPendentes: number;
  gestaoAutenticada: boolean;
}

/**
 * Cabeçalho institucional oficial do sistema ZacAchei (CETI Zacarias de Góis).
 * Exibe a logo oficial do CEZG, a marca "ZacAchei" (#2E3A87 + #0095DA)
 * e uma fileira sutil no topo unindo as cores institucionais do CEZG e da SEDUC Piauí.
 */
export function CabecalhoSistema({
  abaAtiva,
  aoMudarAba,
  totalPendentes,
  gestaoAutenticada,
}: PropriedadesCabecalhoSistema) {
  const [erroLogoCezg, definirErroLogoCezg] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        {/* Fileira institucional sutil (CEZG + SEDUC Piauí) */}
        <div className="grid h-1 w-full grid-cols-5" aria-hidden="true">
          <div className="bg-[#2E3A87]" />
          <div className="bg-[#0095DA]" />
          <div className="bg-[#007A33]" />
          <div className="bg-[#F5B800]" />
          <div className="bg-[#7B373D]" />
        </div>

        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* Zona 1: Logo oficial do CEZG + Marca ZacAchei */}
          <button
            type="button"
            onClick={() => aoMudarAba('catalogo')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0095DA] shrink-0"
          >
            {!erroLogoCezg ? (
              <img
                src={CAMINHO_LOGO_CEZG}
                alt="Logo oficial do CETI Zacarias de Góis (CEZG)"
                onError={() => definirErroLogoCezg(true)}
                className="h-9 w-9 rounded-lg object-contain ring-1 ring-slate-200/80 shrink-0"
              />
            ) : (
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2E3A87] font-display text-xs font-extrabold tracking-tight text-white shrink-0"
                aria-hidden="true"
              >
                CEZG
              </span>
            )}
            <span className="font-display text-xl font-extrabold tracking-tight whitespace-nowrap sm:text-2xl">
              <span className="text-[#2E3A87]">Zac</span>
              <span className="text-[#0095DA]">Achei</span>
            </span>
          </button>

          {/* Zona 2: Navegação em 2 abas (Desktop) */}
          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-8 md:flex"
          >
            <button
              type="button"
              onClick={() => aoMudarAba('catalogo')}
              aria-current={abaAtiva === 'catalogo' ? 'page' : undefined}
              className={`relative flex h-16 items-center gap-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0095DA] ${
                abaAtiva === 'catalogo'
                  ? 'text-[#2E3A87]'
                  : 'text-slate-500 hover:text-[#2E3A87]'
              }`}
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              Catálogo de Itens
              {abaAtiva === 'catalogo' && (
                <span
                  className="absolute right-0 bottom-0 left-0 h-0.5 bg-[#0095DA]"
                  aria-hidden="true"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => aoMudarAba('gestao')}
              aria-current={abaAtiva === 'gestao' ? 'page' : undefined}
              className={`relative flex h-16 items-center gap-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0095DA] ${
                abaAtiva === 'gestao'
                  ? 'text-[#2E3A87]'
                  : 'text-slate-500 hover:text-[#2E3A87]'
              }`}
            >
              {gestaoAutenticada ? (
                <LockOpen
                  className="h-4 w-4 shrink-0 text-[#007A33]"
                  aria-hidden="true"
                />
              ) : (
                <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              Painel da Gestão
              {totalPendentes > 0 && (
                <span className="font-mono text-xs font-bold text-[#7B373D] tabular-nums">
                  ({totalPendentes})
                </span>
              )}
              {abaAtiva === 'gestao' && (
                <span
                  className="absolute right-0 bottom-0 left-0 h-0.5 bg-[#0095DA]"
                  aria-hidden="true"
                />
              )}
            </button>
          </nav>

          {/* Zona 3: Identificação curta da escola (desktop) ou atalho da gestão (mobile) */}
          <div className="flex items-center shrink-0">
            <span className="hidden text-xs font-semibold text-[#2E3A87]/80 whitespace-nowrap md:inline">
              CETI Zacarias de Góis • SEDUC-PI
            </span>
            <button
              type="button"
              onClick={() => aoMudarAba('gestao')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#2E3A87] transition-colors hover:border-[#0095DA] hover:text-[#0095DA] whitespace-nowrap md:hidden"
            >
              {gestaoAutenticada ? (
                <LockOpen
                  className="h-3.5 w-3.5 text-[#007A33]"
                  aria-hidden="true"
                />
              ) : (
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Gestão
              {totalPendentes > 0 && (
                <span className="font-mono font-bold text-[#7B373D] tabular-nums">
                  ({totalPendentes})
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Barra de abas mobile */}
      <nav
        aria-label="Navegação principal mobile"
        className="border-b border-slate-200 bg-white md:hidden"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-4">
          <button
            type="button"
            onClick={() => aoMudarAba('catalogo')}
            aria-current={abaAtiva === 'catalogo' ? 'page' : undefined}
            className={`relative flex min-h-[48px] items-center justify-center gap-2 text-sm font-semibold whitespace-nowrap transition-colors ${
              abaAtiva === 'catalogo'
                ? 'text-[#2E3A87]'
                : 'text-slate-500 hover:text-[#2E3A87]'
            }`}
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            Catálogo de Itens
            {abaAtiva === 'catalogo' && (
              <span
                className="absolute right-4 bottom-0 left-4 h-0.5 bg-[#0095DA]"
                aria-hidden="true"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => aoMudarAba('gestao')}
            aria-current={abaAtiva === 'gestao' ? 'page' : undefined}
            className={`relative flex min-h-[48px] items-center justify-center gap-2 text-sm font-semibold whitespace-nowrap transition-colors ${
              abaAtiva === 'gestao'
                ? 'text-[#2E3A87]'
                : 'text-slate-500 hover:text-[#2E3A87]'
            }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
            Painel da Gestão
            {totalPendentes > 0 && (
              <span className="font-mono text-xs font-bold text-[#7B373D] tabular-nums">
                ({totalPendentes})
              </span>
            )}
            {abaAtiva === 'gestao' && (
              <span
                className="absolute right-4 bottom-0 left-4 h-0.5 bg-[#0095DA]"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </nav>
    </>
  );
}
