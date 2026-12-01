import { FormEvent, useEffect, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  Phone,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import {
  DadosFormularioSolicitacao,
  ItemEncontrado,
} from '../tipos/achadosPerdidos';
import { VisualSemFoto } from './IconeCategoria';

interface PropriedadesModalSolicitarRetirada {
  item: ItemEncontrado | null;
  aoFechar: () => void;
  aoConfirmarSolicitacao: (
    itemId: string,
    dados: DadosFormularioSolicitacao
  ) => void;
}

/**
 * Modal "Esse item é meu!" para o dono comprovar a posse do objeto.
 * Inclui campo opcional de WhatsApp e usa o próprio código físico-digital #AP
 * do item como referência na retirada junto à secretaria/coordenação.
 */
export function ModalSolicitarRetirada({
  item,
  aoFechar,
  aoConfirmarSolicitacao,
}: PropriedadesModalSolicitarRetirada) {
  const [nomeSolicitante, definirNomeSolicitante] = useState('');
  const [turmaOuSetor, definirTurmaOuSetor] = useState('');
  const [whatsappContato, definirWhatsappContato] = useState('');
  const [detalheConfirmacao, definirDetalheConfirmacao] = useState('');
  const [mensagemErro, definirMensagemErro] = useState('');
  const [solicitacaoEnviada, definirSolicitacaoEnviada] = useState(false);
  const [codigoCopiado, definirCodigoCopiado] = useState(false);
  const [erroMiniatura, definirErroMiniatura] = useState(false);

  // Limpa os campos ao abrir um novo item
  useEffect(() => {
    definirNomeSolicitante('');
    definirTurmaOuSetor('');
    definirWhatsappContato('');
    definirDetalheConfirmacao('');
    definirMensagemErro('');
    definirSolicitacaoEnviada(false);
    definirCodigoCopiado(false);
    definirErroMiniatura(false);
  }, [item]);

  // Permite fechar o modal com a tecla Esc
  useEffect(() => {
    if (!item) return;

    function lidarComTeclaEsc(evento: KeyboardEvent) {
      if (evento.key === 'Escape') {
        aoFechar();
      }
    }

    window.addEventListener('keydown', lidarComTeclaEsc);
    return () => window.removeEventListener('keydown', lidarComTeclaEsc);
  }, [item, aoFechar]);

  if (!item) {
    return null;
  }

  /** Valida e registra a solicitação de retirada */
  function enviarSolicitacao(evento: FormEvent) {
    evento.preventDefault();
    if (!item) return;

    const nomeLimpo = nomeSolicitante.trim();
    const turmaLimpa = turmaOuSetor.trim();
    const whatsappLimpo = whatsappContato.trim();
    const detalheLimpo = detalheConfirmacao.trim();

    if (nomeLimpo.length < 3) {
      definirMensagemErro('Informe seu nome completo para continuar.');
      return;
    }

    if (turmaLimpa.length < 2) {
      definirMensagemErro('Informe sua turma ou setor (ex.: 1º Ano C, Professor).');
      return;
    }

    if (detalheLimpo.length < 8) {
      definirMensagemErro(
        'Descreva um detalhe específico que ajude a comprovar que o item é seu.'
      );
      return;
    }

    definirMensagemErro('');
    aoConfirmarSolicitacao(item.id, {
      nomeSolicitante: nomeLimpo,
      turmaOuSetor: turmaLimpa,
      whatsappContato: whatsappLimpo || undefined,
      detalheConfirmacao: detalheLimpo,
    });
    definirSolicitacaoEnviada(true);
  }

  /** Copia o código #AP-00X do item para facilitar a retirada */
  async function copiarCodigoEtiqueta() {
    if (!item) return;
    try {
      await navigator.clipboard.writeText(item.codigoEtiqueta);
      definirCodigoCopiado(true);
      window.setTimeout(() => definirCodigoCopiado(false), 2000);
    } catch {
      definirCodigoCopiado(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-retirada"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) {
          aoFechar();
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-xl sm:rounded-2xl">
        {/* Cabeçalho do modal */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="titulo-modal-retirada"
                className="text-lg font-bold text-[#2E3A87]"
              >
                {solicitacaoEnviada
                  ? 'Solicitação registrada!'
                  : 'Esse item é meu!'}
              </h2>
              <span className="rounded-md bg-[#2E3A87]/10 px-2 py-0.5 font-mono text-xs font-bold text-[#2E3A87] tabular-nums">
                {item.codigoEtiqueta}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {solicitacaoEnviada
                ? 'Apresente o código da etiqueta no setor de retirada'
                : 'Informe seus dados para comprovar a posse do objeto'}
            </p>
          </div>
          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar janela"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Conteúdo rolável */}
        <div className="overflow-y-auto px-5 py-5 sm:px-6">
          {solicitacaoEnviada ? (
            /* Tela de confirmação usando a própria etiqueta #AP do item */
            <div className="space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-[#2E3A87]">
                  Pedido enviado para verificação
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  O status de <strong>{item.nome}</strong> mudou para{' '}
                  <strong className="text-[#7B373D]">Em verificação</strong>.
                </p>
              </div>

              {/* Código #AP do item em destaque */}
              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
                <p className="text-xs font-medium text-slate-500">
                  Código da etiqueta do item para retirada
                </p>
                <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-[#2E3A87] tabular-nums">
                  {item.codigoEtiqueta}
                </p>
                <button
                  type="button"
                  onClick={copiarCodigoEtiqueta}
                  className="mt-3 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0095DA] hover:text-[#0095DA]"
                >
                  {codigoCopiado ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-emerald-600"
                        aria-hidden="true"
                      />
                      Código copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copiar código {item.codigoEtiqueta}
                    </>
                  )}
                </button>
              </div>

              {/* Orientação clara de retirada */}
              <div className="rounded-xl border border-[#0095DA]/25 bg-sky-50/60 p-4 text-left text-sm text-slate-700">
                <p className="font-semibold text-[#2E3A87]">
                  Como retirar o seu objeto:
                </p>
                <p className="mt-1 leading-relaxed">
                  Procure o setor{' '}
                  <strong className="text-[#2E3A87]">{item.localRetirada}</strong>{' '}
                  e informe o código{' '}
                  <strong className="font-mono">{item.codigoEtiqueta}</strong>{' '}
                  junto com seu nome completo para que a equipe localize o item
                  rapidamente e confirme o detalhe informado.
                </p>
              </div>

              <button
                type="button"
                onClick={aoFechar}
                className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#0095DA] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#007EB8]"
              >
                Entendi, voltar ao catálogo
              </button>
            </div>
          ) : (
            /* Formulário de solicitação */
            <form onSubmit={enviarSolicitacao} className="space-y-4">
              {/* Resumo visual do item */}
              <div className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3">
                <div className="h-16 w-20 overflow-hidden rounded-lg border border-slate-200 bg-white shrink-0">
                  {item.fotoUrl && !erroMiniatura ? (
                    <img
                      src={item.fotoUrl}
                      alt={item.nome}
                      referrerPolicy="no-referrer"
                      onError={() => definirErroMiniatura(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <VisualSemFoto categoria={item.categoria} tamanho="pequeno" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-[#2E3A87] tabular-nums">
                      <Tag className="h-3 w-3 text-[#0095DA]" aria-hidden="true" />
                      {item.codigoEtiqueta}
                    </span>
                    <span className="text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="truncate font-medium text-slate-500">
                      {item.categoria}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-sm font-bold text-[#2E3A87]">
                    {item.nome}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin
                        className="h-3 w-3 text-slate-400"
                        aria-hidden="true"
                      />
                      {item.localEncontrado}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#2E3A87]">
                      <Building2
                        className="h-3 w-3 text-slate-400"
                        aria-hidden="true"
                      />
                      {item.localRetirada}
                    </span>
                  </div>
                </div>
              </div>

              {/* Nome completo */}
              <div>
                <label
                  htmlFor="campo-nome-solicitante"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Nome completo
                </label>
                <input
                  id="campo-nome-solicitante"
                  type="text"
                  required
                  value={nomeSolicitante}
                  onChange={(evento) =>
                    definirNomeSolicitante(evento.target.value)
                  }
                  placeholder="Ex.: Ana Beatriz Oliveira"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0095DA] focus:outline-2 focus:outline-[#0095DA]/20"
                />
              </div>

              {/* Turma/Setor e WhatsApp opcional */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="campo-turma-setor"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Turma ou setor
                  </label>
                  <input
                    id="campo-turma-setor"
                    type="text"
                    required
                    value={turmaOuSetor}
                    onChange={(evento) =>
                      definirTurmaOuSetor(evento.target.value)
                    }
                    placeholder="Ex.: 1º Ano C, Professor"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0095DA] focus:outline-2 focus:outline-[#0095DA]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="campo-whatsapp-contato"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    WhatsApp para contato{' '}
                    <span className="font-normal text-slate-500">(opcional)</span>
                  </label>
                  <div className="relative">
                    <Phone
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="campo-whatsapp-contato"
                      type="tel"
                      value={whatsappContato}
                      onChange={(evento) =>
                        definirWhatsappContato(evento.target.value)
                      }
                      placeholder="(86) 99999-0000"
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3.5 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0095DA] focus:outline-2 focus:outline-[#0095DA]/20"
                    />
                  </div>
                </div>
              </div>

              {/* Detalhe de confirmação */}
              <div>
                <label
                  htmlFor="campo-detalhe-confirmacao"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Detalhe de confirmação
                </label>
                <textarea
                  id="campo-detalhe-confirmacao"
                  rows={3}
                  required
                  value={detalheConfirmacao}
                  onChange={(evento) =>
                    definirDetalheConfirmacao(evento.target.value)
                  }
                  placeholder="Descreva uma marca, adesivo, nome escrito por dentro ou detalhe que só o dono sabe..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0095DA] focus:outline-2 focus:outline-[#0095DA]/20"
                />
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <ShieldCheck
                    className="h-3.5 w-3.5 shrink-0 text-[#0095DA]"
                    aria-hidden="true"
                  />
                  A equipe da escola usa essa informação para validar o verdadeiro
                  dono.
                </p>
              </div>

              {mensagemErro && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#7B373D]/25 bg-[#7B373D]/8 px-3.5 py-2.5 text-xs font-medium text-[#7B373D]"
                >
                  {mensagemErro}
                </p>
              )}

              {/* Botões do formulário */}
              <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={aoFechar}
                  className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#0095DA] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#007EB8] active:scale-[0.98]"
                >
                  Enviar Solicitação
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
