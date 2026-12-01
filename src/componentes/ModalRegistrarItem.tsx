import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, Loader2, Tag, Trash2, X } from 'lucide-react';
import {
  CategoriaItem,
  DadosNovoItem,
  LISTA_CATEGORIAS,
} from '../tipos/achadosPerdidos';
import { redimensionarImagemParaBase64 } from '../utilitarios/processarImagem';

interface PropriedadesModalRegistrarItem {
  aberto: boolean;
  proximoCodigoEtiqueta: string;
  aoFechar: () => void;
  aoCadastrarItem: (dados: DadosNovoItem) => void;
}

/** Sugestões rápidas de setores escolares onde o item ficará guardado */
const LOCAIS_RETIRADA_SUGERIDOS = [
  'Coordenação',
  'Secretaria',
  'Estande 1º C/D',
];

/**
 * Modal "+ Registrar Item Encontrado" (acessível exclusivamente pelo Painel da Gestão).
 * Exibe previamente o código #AP que será gerado para colar na etiqueta do objeto físico
 * e redimensiona a foto em base64 antes de salvar no localStorage.
 */
export function ModalRegistrarItem({
  aberto,
  proximoCodigoEtiqueta,
  aoFechar,
  aoCadastrarItem,
}: PropriedadesModalRegistrarItem) {
  const [nome, definirNome] = useState('');
  const [categoria, definirCategoria] = useState<CategoriaItem>(
    'Material Escolar'
  );
  const [localEncontrado, definirLocalEncontrado] = useState('');
  const [localRetirada, definirLocalRetirada] = useState('Coordenação');
  const [descricao, definirDescricao] = useState('');
  const [fotoBase64, definirFotoBase64] = useState<string | undefined>(
    undefined
  );
  const [processandoFoto, definirProcessandoFoto] = useState(false);
  const [mensagemErro, definirMensagemErro] = useState('');

  const referenciaInputArquivo = useRef<HTMLInputElement | null>(null);

  // Limpa os campos quando o modal é fechado
  useEffect(() => {
    if (!aberto) {
      definirNome('');
      definirCategoria('Material Escolar');
      definirLocalEncontrado('');
      definirLocalRetirada('Coordenação');
      definirDescricao('');
      definirFotoBase64(undefined);
      definirProcessandoFoto(false);
      definirMensagemErro('');
    }
  }, [aberto]);

  // Fecha o modal com a tecla Esc
  useEffect(() => {
    if (!aberto) return;

    function lidarComTeclaEsc(evento: KeyboardEvent) {
      if (evento.key === 'Escape') {
        aoFechar();
      }
    }

    window.addEventListener('keydown', lidarComTeclaEsc);
    return () => window.removeEventListener('keydown', lidarComTeclaEsc);
  }, [aberto, aoFechar]);

  if (!aberto) {
    return null;
  }

  /** Redimensiona a foto selecionada da câmera ou galeria para caber no localStorage */
  async function aoSelecionarFoto(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;

    definirMensagemErro('');
    definirProcessandoFoto(true);

    try {
      const imagemOtimizada = await redimensionarImagemParaBase64(arquivo);
      definirFotoBase64(imagemOtimizada);
    } catch (erro) {
      const textoErro =
        erro instanceof Error
          ? erro.message
          : 'Não foi possível processar a imagem escolhida.';
      definirMensagemErro(textoErro);
    } finally {
      definirProcessandoFoto(false);
      if (referenciaInputArquivo.current) {
        referenciaInputArquivo.current.value = '';
      }
    }
  }

  function removerFotoSelecionada() {
    definirFotoBase64(undefined);
    if (referenciaInputArquivo.current) {
      referenciaInputArquivo.current.value = '';
    }
  }

  /** Valida e envia o formulário de novo objeto */
  function enviarFormulario(evento: FormEvent) {
    evento.preventDefault();

    const nomeLimpo = nome.trim();
    const localEncontradoLimpo = localEncontrado.trim();
    const localRetiradaLimpo = localRetirada.trim();
    const descricaoLimpa = descricao.trim();

    if (nomeLimpo.length < 2) {
      definirMensagemErro('Informe o nome do item encontrado.');
      return;
    }

    if (localEncontradoLimpo.length < 2) {
      definirMensagemErro('Informe onde o objeto foi encontrado na escola.');
      return;
    }

    if (localRetiradaLimpo.length < 2) {
      definirMensagemErro('Informe em qual setor o item ficará guardado.');
      return;
    }

    if (descricaoLimpa.length < 5) {
      definirMensagemErro('Escreva uma breve descrição do objeto encontrado.');
      return;
    }

    aoCadastrarItem({
      nome: nomeLimpo,
      categoria,
      localEncontrado: localEncontradoLimpo,
      localRetirada: localRetiradaLimpo,
      descricao: descricaoLimpa,
      fotoUrl: fotoBase64,
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-registro"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) {
          aoFechar();
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-xl sm:rounded-2xl">
        {/* Cabeçalho com prévia do código #AP que será gerado */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="titulo-modal-registro"
                className="text-lg font-bold text-[#2E3A87]"
              >
                Registrar Item Encontrado
              </h2>
              <span className="inline-flex items-center gap-1 rounded-md bg-[#0095DA]/10 px-2 py-0.5 font-mono text-xs font-bold text-[#0073A8] tabular-nums">
                <Tag className="h-3 w-3" aria-hidden="true" />
                {proximoCodigoEtiqueta}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Anote o código {proximoCodigoEtiqueta} numa fita no objeto físico para facilitar a busca na caixa.
            </p>
          </div>
          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar janela de cadastro"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Formulário com rolagem interna */}
        <form
          onSubmit={enviarFormulario}
          className="overflow-y-auto px-5 py-5 sm:px-6"
        >
          <div className="space-y-4">
            {/* Nome do item */}
            <div>
              <label
                htmlFor="campo-nome-item"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                Nome do item
              </label>
              <input
                id="campo-nome-item"
                type="text"
                required
                value={nome}
                onChange={(evento) => definirNome(evento.target.value)}
                placeholder="Ex.: Estojo azul com zíper duplo"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0095DA] focus:outline-2 focus:outline-[#0095DA]/20"
              />
            </div>

            {/* Categoria e Local encontrado */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="campo-categoria-item"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Categoria
                </label>
                <select
                  id="campo-categoria-item"
                  value={categoria}
                  onChange={(evento) =>
                    definirCategoria(evento.target.value as CategoriaItem)
                  }
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0095DA] focus:outline-2 focus:outline-[#0095DA]/20"
                >
                  {LISTA_CATEGORIAS.map((opcaoCategoria) => (
                    <option key={opcaoCategoria} value={opcaoCategoria}>
                      {opcaoCategoria}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="campo-local-encontrado"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Onde foi encontrado
                </label>
                <input
                  id="campo-local-encontrado"
                  type="text"
                  required
                  value={localEncontrado}
                  onChange={(evento) =>
                    definirLocalEncontrado(evento.target.value)
                  }
                  placeholder="Ex.: Quadra Poliesportiva, Pátio Central"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0095DA] focus:outline-2 focus:outline-[#0095DA]/20"
                />
              </div>
            </div>

            {/* Local onde está guardado + atalhos rápidos */}
            <div>
              <label
                htmlFor="campo-local-retirada"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                Onde o item está guardado (local de retirada)
              </label>
              <input
                id="campo-local-retirada"
                type="text"
                required
                value={localRetirada}
                onChange={(evento) => definirLocalRetirada(evento.target.value)}
                placeholder="Ex.: Secretaria, Coordenação, Estande 1º C/D"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0095DA] focus:outline-2 focus:outline-[#0095DA]/20"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {LOCAIS_RETIRADA_SUGERIDOS.map((sugestao) => (
                  <button
                    key={sugestao}
                    type="button"
                    onClick={() => definirLocalRetirada(sugestao)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      localRetirada === sugestao
                        ? 'border-[#0095DA] bg-[#0095DA]/10 text-[#0073A8]'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-800'
                    }`}
                  >
                    {sugestao}
                  </button>
                ))}
              </div>
            </div>

            {/* Descrição breve */}
            <div>
              <label
                htmlFor="campo-descricao-item"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                Descrição breve
              </label>
              <textarea
                id="campo-descricao-item"
                rows={3}
                required
                value={descricao}
                onChange={(evento) => definirDescricao(evento.target.value)}
                placeholder="Informe cor, tamanho ou características gerais (evite revelar detalhes secretos usados na validação do dono)..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0095DA] focus:outline-2 focus:outline-[#0095DA]/20"
              />
            </div>

            {/* Upload de foto com câmera do celular e pré-visualização */}
            <div>
              <span className="mb-1.5 block text-sm font-semibold text-slate-800">
                Foto do item{' '}
                <span className="font-normal text-slate-500">(opcional)</span>
              </span>

              <input
                ref={referenciaInputArquivo}
                id="campo-foto-item"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={aoSelecionarFoto}
                className="sr-only"
              />

              {fotoBase64 ? (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC]">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <img
                      src={fotoBase64}
                      alt="Pré-visualização do item encontrado"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                    <label
                      htmlFor="campo-foto-item"
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#0095DA] hover:text-[#2E3A87]"
                    >
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      Trocar foto
                    </label>
                    <button
                      type="button"
                      onClick={removerFotoSelecionada}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7B373D] hover:opacity-80"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remover foto
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor="campo-foto-item"
                  className="flex min-h-[116px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] px-4 py-5 text-center transition-colors hover:border-[#0095DA] hover:bg-sky-50/40"
                >
                  {processandoFoto ? (
                    <>
                      <Loader2
                        className="h-6 w-6 animate-spin text-[#0095DA]"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-medium text-slate-600">
                        Otimizando foto para o catálogo...
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#0095DA] shadow-xs ring-1 ring-slate-200">
                        <ImagePlus className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#2E3A87]">
                          Tirar foto ou escolher da galeria
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Sem foto? O sistema cria automaticamente um cartão
                          ilustrado da categoria.
                        </p>
                      </div>
                    </>
                  )}
                </label>
              )}
            </div>

            {mensagemErro && (
              <p
                role="alert"
                className="rounded-xl border border-[#7B373D]/25 bg-[#7B373D]/8 px-3.5 py-2.5 text-xs font-medium text-[#7B373D]"
              >
                {mensagemErro}
              </p>
            )}
          </div>

          {/* Rodapé de ações */}
          <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={aoFechar}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={processandoFoto}
              className="min-h-[44px] rounded-xl bg-[#0095DA] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#007EB8] disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]"
            >
              Salvar com etiqueta {proximoCodigoEtiqueta}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
