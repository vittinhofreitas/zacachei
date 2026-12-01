import {
  BookOpen,
  CheckCircle2,
  Clock,
  CupSoda,
  Headphones,
  HeartHandshake,
  KeyRound,
  Package,
  Shirt,
  Tag,
  type LucideIcon,
} from 'lucide-react';
import { CategoriaItem, StatusItem } from '../tipos/achadosPerdidos';

/** Configuração visual associada a cada categoria do catálogo escolar */
export interface ConfiguracaoCategoria {
  Icone: LucideIcon;
  fundoSuave: string;
  corIcone: string;
  corTexto: string;
}

/**
 * Retorna o ícone e a paleta suave correspondentes à categoria do objeto.
 * Usado nos cartões sem foto, filtros e estatísticas do Painel da Gestão.
 */
export function obterConfiguracaoCategoria(
  categoria: CategoriaItem
): ConfiguracaoCategoria {
  switch (categoria) {
    case 'Garrafas e Marmitas':
      return {
        Icone: CupSoda,
        fundoSuave: 'bg-sky-50',
        corIcone: 'text-[#0095DA]',
        corTexto: 'text-[#0073A8]',
      };
    case 'Roupas e Acessórios':
      return {
        Icone: Shirt,
        fundoSuave: 'bg-indigo-50',
        corIcone: 'text-[#2E3A87]',
        corTexto: 'text-[#2E3A87]',
      };
    case 'Material Escolar':
      return {
        Icone: BookOpen,
        fundoSuave: 'bg-slate-100',
        corIcone: 'text-slate-700',
        corTexto: 'text-slate-700',
      };
    case 'Eletrônicos':
      return {
        Icone: Headphones,
        fundoSuave: 'bg-cyan-50',
        corIcone: 'text-[#0095DA]',
        corTexto: 'text-[#0073A8]',
      };
    case 'Chaves e Documentos':
      return {
        Icone: KeyRound,
        fundoSuave: 'bg-rose-50',
        corIcone: 'text-[#7B373D]',
        corTexto: 'text-[#7B373D]',
      };
    case 'Outros':
    default:
      return {
        Icone: Package,
        fundoSuave: 'bg-slate-100',
        corIcone: 'text-slate-600',
        corTexto: 'text-slate-600',
      };
  }
}

interface PropriedadesVisualSemFoto {
  categoria: CategoriaItem;
  tamanho?: 'normal' | 'pequeno';
}

/**
 * Cartão ilustrativo exibido quando um item é cadastrado sem foto
 * ou caso a imagem não possa ser carregada.
 */
export function VisualSemFoto({
  categoria,
  tamanho = 'normal',
}: PropriedadesVisualSemFoto) {
  const { Icone, fundoSuave, corIcone, corTexto } =
    obterConfiguracaoCategoria(categoria);

  if (tamanho === 'pequeno') {
    return (
      <div
        className={`flex h-full w-full items-center justify-center ${fundoSuave}`}
        aria-hidden="true"
      >
        <Icone className={`h-6 w-6 ${corIcone}`} strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center ${fundoSuave}`}
      aria-label={`Ilustração da categoria ${categoria}`}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/90 shadow-xs ring-1 ring-slate-200/70">
        <Icone className={`h-8 w-8 ${corIcone}`} strokeWidth={1.75} />
      </div>
      <span className={`text-xs font-medium ${corTexto}`}>
        {categoria} · Sem foto cadastrada
      </span>
    </div>
  );
}

interface PropriedadesSeloStatus {
  status: StatusItem;
}

/**
 * Selo semântico de status que combina cor, ícone e texto claro
 * para garantir acessibilidade e fácil leitura.
 */
export function SeloStatusItem({ status }: PropriedadesSeloStatus) {
  if (status === 'em_verificacao') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#7B373D]/10 px-2.5 py-1 text-xs font-semibold text-[#7B373D] whitespace-nowrap shrink-0">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        Em verificação
      </span>
    );
  }

  if (status === 'devolvido') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Devolvido
      </span>
    );
  }

  if (status === 'doado') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#2E3A87]/10 px-2.5 py-1 text-xs font-semibold text-[#2E3A87] whitespace-nowrap shrink-0">
        <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
        Encaminhado p/ doação
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0095DA]/10 px-2.5 py-1 text-xs font-semibold text-[#0073A8] whitespace-nowrap shrink-0">
      <Tag className="h-3.5 w-3.5" aria-hidden="true" />
      Disponível
    </span>
  );
}
