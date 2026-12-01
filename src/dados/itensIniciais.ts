import { ItemEncontrado } from '../tipos/achadosPerdidos';

/**
 * Chave versionada do localStorage para salvar os itens do ZacAchei.
 * Mantém todos os cadastros e testes intactos ao atualizar a página.
 */
export const CHAVE_ARMAZENAMENTO_LOCAL = 'zacachei_cezg_itens_v2';

/**
 * Chave do sessionStorage para manter o Painel da Gestão desbloqueado
 * apenas enquanto a aba atual do navegador estiver aberta (até clicar em Sair).
 */
export const CHAVE_SESSAO_GESTAO = 'zacachei_cezg_sessao_gestao_v1';

/** PIN padrão de acesso da Secretaria/Coordenação para uso escolar e demonstração */
export const PIN_PADRAO_GESTAO = '2026';

/** Prazo de sustentabilidade em dias para alertar itens elegíveis para doação */
export const PRAZO_DIAS_DOACAO = 30;

/** Formata um objeto Date para o padrão brasileiro (DD/MM/AAAA) */
function formatarDataBr(data: Date): string {
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const ano = data.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

/** Formata um objeto Date para o padrão ISO curto local (AAAA-MM-DD) */
function formatarDataIso(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

/** Gera data formatada (BR e ISO) subtraindo uma quantidade de dias a partir de hoje */
function criarDataRelativa(diasAtras: number): {
  dataBr: string;
  dataIso: string;
} {
  const data = new Date();
  data.setHours(12, 0, 0, 0);
  data.setDate(data.getDate() - diasAtras);
  return {
    dataBr: formatarDataBr(data),
    dataIso: formatarDataIso(data),
  };
}

/** Retorna a data atual no formato brasileiro (DD/MM/AAAA) */
export function formatarDataAtual(): string {
  return formatarDataBr(new Date());
}

/** Retorna a data atual no formato ISO local (AAAA-MM-DD) */
export function formatarDataIsoAtual(): string {
  return formatarDataIso(new Date());
}

/** Retorna a data e hora atuais formatadas (ex.: 30/11/2026 às 14:35) */
export function formatarDataHoraAtual(): string {
  const agora = new Date();
  const data = formatarDataBr(agora);
  const horas = String(agora.getHours()).padStart(2, '0');
  const minutos = String(agora.getMinutes()).padStart(2, '0');
  return `${data} às ${horas}:${minutos}`;
}

/**
 * Calcula quantos dias se passaram desde o cadastro do item.
 * Usado pela regra de sustentabilidade (alerta após 30 dias aguardando retirada).
 */
export function calcularDiasEmEspera(dataCadastroIso: string): number {
  const partes = dataCadastroIso.split('-').map(Number);
  if (partes.length !== 3 || partes.some((numero) => Number.isNaN(numero))) {
    return 0;
  }

  const dataCadastro = new Date(partes[0], partes[1] - 1, partes[2], 12, 0, 0);
  const hoje = new Date();
  hoje.setHours(12, 0, 0, 0);

  const diferencaMs = hoje.getTime() - dataCadastro.getTime();
  return Math.max(0, Math.floor(diferencaMs / (1000 * 60 * 60 * 24)));
}

/**
 * Verifica se o item está disponível há mais de 30 dias
 * e, portanto, elegível para encaminhamento à doação.
 */
export function estaElegivelParaDoacao(item: ItemEncontrado): boolean {
  if (item.status !== 'disponivel') {
    return false;
  }
  return calcularDiasEmEspera(item.dataCadastroIso) > PRAZO_DIAS_DOACAO;
}

/**
 * Gera os 6 itens realistas de demonstração com códigos sequenciais #AP-001 a #AP-006:
 * - 4 disponíveis (sendo #AP-002 cadastrado há 38 dias para demonstrar a regra de +30 dias)
 * - 1 em verificação (#AP-004, já com WhatsApp e detalhe para testar o Painel da Gestão)
 * - 1 devolvido (#AP-006, com data/hora da entrega e nome/turma de quem retirou)
 */
export function criarItensDemonstracao(): ItemEncontrado[] {
  const ha2Dias = criarDataRelativa(2);
  const ha38Dias = criarDataRelativa(38);
  const ha1Dia = criarDataRelativa(1);
  const ha3Dias = criarDataRelativa(3);
  const ha4Dias = criarDataRelativa(4);
  const ha5Dias = criarDataRelativa(5);

  return [
    {
      id: 'item-01',
      codigoEtiqueta: '#AP-001',
      nome: 'Garrafa térmica preta fosca',
      categoria: 'Garrafas e Marmitas',
      descricao:
        'Garrafa térmica de inox 500 ml com tampa de rosca e alça lateral preta. Encontrada próximo à arquibancada após a aula de Educação Física.',
      localEncontrado: 'Quadra Poliesportiva',
      localRetirada: 'Coordenação',
      dataEncontrado: ha2Dias.dataBr,
      dataCadastroIso: ha2Dias.dataIso,
      fotoUrl: '/src/assets/images/garrafa_termica_preta_1796058870705.jpg',
      status: 'disponivel',
    },
    {
      id: 'item-02',
      codigoEtiqueta: '#AP-002',
      nome: 'Casaco de moletom azul-marinho',
      categoria: 'Roupas e Acessórios',
      descricao:
        'Moletom canguru azul-marinho tamanho M com capuz e cordão da mesma cor. Esquecido em um dos bancos do pátio no intervalo da manhã.',
      localEncontrado: 'Pátio Central',
      localRetirada: 'Secretaria',
      dataEncontrado: ha38Dias.dataBr,
      dataCadastroIso: ha38Dias.dataIso,
      fotoUrl: '/src/assets/images/casaco_moletom_azul_1796058871300.jpg',
      status: 'disponivel',
    },
    {
      id: 'item-03',
      codigoEtiqueta: '#AP-003',
      nome: 'Calculadora científica Casio',
      categoria: 'Material Escolar',
      descricao:
        'Calculadora científica cinza-escura modelo escolar, em perfeito estado. Deixada sobre a terceira carteira da fileira da janela.',
      localEncontrado: 'Sala 1º Ano C',
      localRetirada: 'Estande 1º C/D',
      dataEncontrado: ha1Dia.dataBr,
      dataCadastroIso: ha1Dia.dataIso,
      fotoUrl: '/src/assets/images/calculadora_cientifica_1796058872189.jpg',
      status: 'disponivel',
    },
    {
      id: 'item-04',
      codigoEtiqueta: '#AP-004',
      nome: 'Fone de ouvido sem fio branco',
      categoria: 'Eletrônicos',
      descricao:
        'Par de fones Bluetooth intra-auriculares brancos dentro do estojo carregador original. Encontrado sobre a mesa de estudos ao fundo.',
      localEncontrado: 'Biblioteca',
      localRetirada: 'Coordenação',
      dataEncontrado: ha3Dias.dataBr,
      dataCadastroIso: ha3Dias.dataIso,
      fotoUrl: '/src/assets/images/fone_ouvido_branco_1796058873918.jpg',
      status: 'em_verificacao',
      solicitacao: {
        nomeSolicitante: 'Lucas Mendes Ferreira',
        turmaOuSetor: '2º Ano B',
        whatsappContato: '(86) 99912-3456',
        detalheConfirmacao:
          'A caixinha tem um pequeno arranhão perto da dobradiça traseira e o fone esquerdo está com a borrachinha tamanho P.',
        dataSolicitacao: ha1Dia.dataBr,
      },
    },
    {
      id: 'item-05',
      codigoEtiqueta: '#AP-005',
      nome: 'Caderno universitário capa preta',
      categoria: 'Material Escolar',
      descricao:
        'Caderno espiral capa dura preta fosca com anotações de Lógica de Programação e Matemática nas primeiras páginas.',
      localEncontrado: 'Biblioteca',
      localRetirada: 'Coordenação',
      dataEncontrado: ha4Dias.dataBr,
      dataCadastroIso: ha4Dias.dataIso,
      fotoUrl: '/src/assets/images/caderno_capa_preta_1796058873511.jpg',
      status: 'disponivel',
    },
    {
      id: 'item-06',
      codigoEtiqueta: '#AP-006',
      nome: 'Chaveiro metálico com 2 chaves',
      categoria: 'Chaves e Documentos',
      descricao:
        'Argola metálica prateada contendo duas chaves residenciais e etiqueta de tecido azul-marinho bordada.',
      localEncontrado: 'Quadra Poliesportiva',
      localRetirada: 'Secretaria',
      dataEncontrado: ha5Dias.dataBr,
      dataCadastroIso: ha5Dias.dataIso,
      fotoUrl: '/src/assets/images/chaveiro_duas_chaves_1796058874212.jpg',
      status: 'devolvido',
      solicitacao: {
        nomeSolicitante: 'Mariana Silva Costa',
        turmaOuSetor: '1º Ano D',
        whatsappContato: '(86) 99844-1020',
        detalheConfirmacao:
          'Etiqueta azul bordada com a palavra HOME em branco e uma chave com a marca Master.',
        dataSolicitacao: ha4Dias.dataBr,
      },
      dataHoraDevolucao: `${ha3Dias.dataBr} às 10:42`,
      entregueParaNome: 'Mariana Silva Costa',
      entregueParaTurma: '1º Ano D',
    },
  ];
}

/**
 * Gera o próximo código sequencial de etiqueta físico-digital (#AP-007, #AP-008...).
 * Garante sempre 3 dígitos para fácil escrita em fita adesiva na caixa da secretaria.
 */
export function gerarProximoCodigoEtiqueta(
  listaDeItens: ItemEncontrado[]
): string {
  let maiorNumero = 0;

  for (const item of listaDeItens) {
    const correspondencia = item.codigoEtiqueta?.match(/(\d+)$/);
    if (correspondencia) {
      const numero = Number.parseInt(correspondencia[1], 10);
      if (!Number.isNaN(numero) && numero > maiorNumero) {
        maiorNumero = numero;
      }
    }
  }

  return `#AP-${String(maiorNumero + 1).padStart(3, '0')}`;
}

/**
 * Lê os itens salvos no localStorage.
 * Se for a primeira abertura ou houver dados inválidos, carrega os 6 itens iniciais.
 */
export function carregarItensSalvos(): ItemEncontrado[] {
  try {
    const dadosSalvos = window.localStorage.getItem(CHAVE_ARMAZENAMENTO_LOCAL);
    if (!dadosSalvos) {
      return criarItensDemonstracao();
    }

    const listaConvertida = JSON.parse(dadosSalvos);
    if (Array.isArray(listaConvertida) && listaConvertida.length > 0) {
      return listaConvertida as ItemEncontrado[];
    }
  } catch {
    // Em caso de falha na leitura, inicia com os dados de demonstração
  }

  return criarItensDemonstracao();
}

/** Salva a lista atualizada no localStorage do navegador */
export function salvarItensNoNavegador(listaDeItens: ItemEncontrado[]): boolean {
  try {
    window.localStorage.setItem(
      CHAVE_ARMAZENAMENTO_LOCAL,
      JSON.stringify(listaDeItens)
    );
    return true;
  } catch {
    return false;
  }
}

/** Verifica na sessionStorage se a gestão já desbloqueou o painel nesta aba */
export function carregarSessaoGestao(): boolean {
  try {
    return window.sessionStorage.getItem(CHAVE_SESSAO_GESTAO) === 'ativo';
  } catch {
    return false;
  }
}

/** Atualiza o estado de autenticação da gestão na sessionStorage */
export function salvarSessaoGestao(autenticado: boolean): void {
  try {
    if (autenticado) {
      window.sessionStorage.setItem(CHAVE_SESSAO_GESTAO, 'ativo');
    } else {
      window.sessionStorage.removeItem(CHAVE_SESSAO_GESTAO);
    }
  } catch {
    // Ignora falhas de sessionStorage em ambientes restritos
  }
}
