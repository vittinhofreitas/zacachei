/**
 * Tipos e interfaces principais do sistema "ZacAchei" (CETI Zacarias de Góis).
 * Toda a estrutura está escrita em português de forma clara e didática
 * para apresentação das turmas de 1º Ano C e D de Desenvolvimento de Sistemas.
 */

/** Categorias aceitas para classificar os objetos encontrados na escola */
export type CategoriaItem =
  | 'Garrafas e Marmitas'
  | 'Roupas e Acessórios'
  | 'Material Escolar'
  | 'Eletrônicos'
  | 'Chaves e Documentos'
  | 'Outros';

/** Opções do filtro de categoria na vitrine pública (inclui "Todos") */
export type FiltroCategoria = 'Todos' | CategoriaItem;

/** Ciclo de vida completo de um objeto no sistema */
export type StatusItem =
  | 'disponivel'
  | 'em_verificacao'
  | 'devolvido'
  | 'doado';

/** Filtro de visualização por situação no catálogo público */
export type FiltroStatus = 'disponiveis' | 'devolvidos';

/** Abas principais de navegação do sistema */
export type AbaSistema = 'catalogo' | 'gestao';

/** Dados informados pelo aluno ou visitante ao clicar em "Esse item é meu!" */
export interface SolicitacaoRetirada {
  /** Nome completo de quem afirma ser o dono do objeto */
  nomeSolicitante: string;
  /** Turma do aluno ou setor da escola (ex.: 1º Ano C, Professor) */
  turmaOuSetor: string;
  /** Número de WhatsApp opcional para a secretaria entrar em contato */
  whatsappContato?: string;
  /** Detalhe específico que ajuda a gestão a comprovar a posse */
  detalheConfirmacao: string;
  /** Data em que a solicitação foi registrada (DD/MM/AAAA) */
  dataSolicitacao: string;
}

/** Estrutura completa de um objeto cadastrado no ZacAchei */
export interface ItemEncontrado {
  id: string;
  /** Etiqueta físico-digital sequencial (ex.: #AP-001, #AP-002) */
  codigoEtiqueta: string;
  nome: string;
  categoria: CategoriaItem;
  descricao: string;
  /** Local da escola onde o item foi encontrado */
  localEncontrado: string;
  /** Setor onde o objeto está guardado aguardando retirada */
  localRetirada: string;
  /** Data formatada para exibição (DD/MM/AAAA) */
  dataEncontrado: string;
  /** Data padronizada (AAAA-MM-DD) usada para calcular os 30 dias de espera */
  dataCadastroIso: string;
  /** Caminho da foto ou imagem convertida em base64 (opcional) */
  fotoUrl?: string;
  status: StatusItem;
  /** Preenchido quando alguém solicita a retirada do objeto */
  solicitacao?: SolicitacaoRetirada;
  /** Data e hora exatas em que a gestão confirmou a devolução */
  dataHoraDevolucao?: string;
  /** Nome de quem retirou o item (mantido no histórico de devolução) */
  entregueParaNome?: string;
  /** Turma ou setor de quem retirou o item */
  entregueParaTurma?: string;
  /** Data e hora em que o item (+30 dias) foi encaminhado para doação */
  dataHoraDoacao?: string;
}

/** Dados enviados pelo formulário "+ Registrar Item Encontrado" */
export interface DadosNovoItem {
  nome: string;
  categoria: CategoriaItem;
  descricao: string;
  localEncontrado: string;
  localRetirada: string;
  fotoUrl?: string;
}

/** Dados enviados pelo formulário "Esse item é meu!" */
export interface DadosFormularioSolicitacao {
  nomeSolicitante: string;
  turmaOuSetor: string;
  whatsappContato?: string;
  detalheConfirmacao: string;
}

/** Item do ranking de locais onde mais se perdem objetos na escola */
export interface ItemRankingLocal {
  local: string;
  quantidade: number;
  percentual: number;
}

/** Estrutura das mensagens rápidas (toasts) exibidas no rodapé */
export interface AvisoInterface {
  id: number;
  mensagem: string;
  tipo: 'sucesso' | 'alerta' | 'info';
}

/** Lista fixa das 6 categorias escolares */
export const LISTA_CATEGORIAS: CategoriaItem[] = [
  'Garrafas e Marmitas',
  'Roupas e Acessórios',
  'Material Escolar',
  'Eletrônicos',
  'Chaves e Documentos',
  'Outros',
];

/** Opções exibidas nos botões de filtro do catálogo */
export const OPCOES_FILTRO_CATEGORIA: FiltroCategoria[] = [
  'Todos',
  ...LISTA_CATEGORIAS,
];
