import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import {
  CAMINHO_LOGO_CEZG,
  CAMINHO_LOGO_SEDUC,
  CabecalhoSistema,
} from './componentes/CabecalhoSistema';
import { CatalogoItens } from './componentes/CatalogoItens';
import { IndicadoresResumo } from './componentes/IndicadoresResumo';
import { ModalRegistrarItem } from './componentes/ModalRegistrarItem';
import { ModalSolicitarRetirada } from './componentes/ModalSolicitarRetirada';
import { PainelGestao } from './componentes/PainelGestao';
import { TelaAcessoGestao } from './componentes/TelaAcessoGestao';
import {
  PIN_PADRAO_GESTAO,
  carregarItensSalvos,
  carregarSessaoGestao,
  criarItensDemonstracao,
  formatarDataAtual,
  formatarDataHoraAtual,
  formatarDataIsoAtual,
  gerarProximoCodigoEtiqueta,
  salvarItensNoNavegador,
  salvarSessaoGestao,
} from './dados/itensIniciais';
import {
  AbaSistema,
  AvisoInterface,
  DadosFormularioSolicitacao,
  DadosNovoItem,
  ItemEncontrado,
} from './tipos/achadosPerdidos';

/**
 * Componente raiz do sistema oficial "ZacAchei" (CETI Zacarias de Góis).
 * Controla o catálogo público, o acesso protegido por PIN ao Painel da Gestão,
 * a geração sequencial de etiquetas #AP e a persistência no localStorage.
 */
export default function App() {
  const [listaDeItens, definirListaDeItens] = useState<ItemEncontrado[]>(() =>
    carregarItensSalvos()
  );
  const [abaAtiva, definirAbaAtiva] = useState<AbaSistema>('catalogo');
  const [gestaoAutenticada, definirGestaoAutenticada] = useState<boolean>(() =>
    carregarSessaoGestao()
  );
  const [modalRegistroAberto, definirModalRegistroAberto] = useState(false);
  const [itemParaSolicitar, definirItemParaSolicitar] =
    useState<ItemEncontrado | null>(null);
  const [avisoAtual, definirAvisoAtual] = useState<AvisoInterface | null>(null);
  const [erroLogoSeduc, definirErroLogoSeduc] = useState(false);
  const [erroLogoCezgRodape, definirErroLogoCezgRodape] = useState(false);

  // Salva automaticamente qualquer mudança na lista no localStorage
  useEffect(() => {
    const salvou = salvarItensNoNavegador(listaDeItens);
    if (!salvou) {
      exibirAviso(
        'O armazenamento do navegador está quase cheio. Registre itens sem foto ou restaure os dados.',
        'alerta'
      );
    }
  }, [listaDeItens]);

  // Oculta o aviso rápido após 4 segundos
  useEffect(() => {
    if (!avisoAtual) return;
    const temporizador = window.setTimeout(() => {
      definirAvisoAtual(null);
    }, 4000);
    return () => window.clearTimeout(temporizador);
  }, [avisoAtual]);

  /** Exibe uma notificação discreta no canto inferior da tela */
  function exibirAviso(
    mensagem: string,
    tipo: AvisoInterface['tipo'] = 'sucesso'
  ) {
    definirAvisoAtual({
      id: Date.now(),
      mensagem,
      tipo,
    });
  }

  /** Valida o PIN da Secretaria/Coordenação e mantém sessão ativa na aba */
  function autenticarComPin(pinDigitado: string): boolean {
    if (pinDigitado !== PIN_PADRAO_GESTAO) {
      return false;
    }
    definirGestaoAutenticada(true);
    salvarSessaoGestao(true);
    exibirAviso('Acesso ao Painel da Gestão liberado.', 'sucesso');
    return true;
  }

  /** Libera o Painel da Gestão rapidamente para demonstrações ao vivo no Dia D */
  function entrarModoDemonstracao() {
    definirGestaoAutenticada(true);
    salvarSessaoGestao(true);
    exibirAviso('Painel aberto em Modo Demonstração (Dia D).', 'info');
  }

  /** Encerra a sessão do Painel da Gestão e bloqueia novamente com PIN */
  function sairDaGestao() {
    definirGestaoAutenticada(false);
    salvarSessaoGestao(false);
    definirModalRegistroAberto(false);
    definirAbaAtiva('catalogo');
    exibirAviso('Sessão da Gestão encerrada com segurança.', 'info');
  }

  /** Próximo código sequencial de etiqueta #AP-XXX a ser gerado no cadastro */
  const proximoCodigoEtiqueta = useMemo(
    () => gerarProximoCodigoEtiqueta(listaDeItens),
    [listaDeItens]
  );

  /** Cadastra um novo objeto (ação exclusiva do Painel da Gestão) */
  function cadastrarItem(dadosNovoItem: DadosNovoItem) {
    const codigoEtiqueta = gerarProximoCodigoEtiqueta(listaDeItens);
    const novoItem: ItemEncontrado = {
      id: `item-${Date.now()}`,
      codigoEtiqueta,
      nome: dadosNovoItem.nome,
      categoria: dadosNovoItem.categoria,
      descricao: dadosNovoItem.descricao,
      localEncontrado: dadosNovoItem.localEncontrado,
      localRetirada: dadosNovoItem.localRetirada,
      dataEncontrado: formatarDataAtual(),
      dataCadastroIso: formatarDataIsoAtual(),
      fotoUrl: dadosNovoItem.fotoUrl,
      status: 'disponivel',
    };

    definirListaDeItens((itensAtuais) => [novoItem, ...itensAtuais]);
    definirModalRegistroAberto(false);
    exibirAviso(
      `Item ${codigoEtiqueta} ("${novoItem.nome}") registrado no catálogo.`,
      'sucesso'
    );
  }

  /** Registra a solicitação "Esse item é meu!" e altera status para "em_verificacao" */
  function registrarSolicitacao(
    itemId: string,
    dadosFormulario: DadosFormularioSolicitacao
  ) {
    const itemSelecionado = listaDeItens.find((item) => item.id === itemId);

    definirListaDeItens((itensAtuais) =>
      itensAtuais.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          status: 'em_verificacao',
          solicitacao: {
            nomeSolicitante: dadosFormulario.nomeSolicitante,
            turmaOuSetor: dadosFormulario.turmaOuSetor,
            whatsappContato: dadosFormulario.whatsappContato,
            detalheConfirmacao: dadosFormulario.detalheConfirmacao,
            dataSolicitacao: formatarDataAtual(),
          },
        };
      })
    );

    if (itemSelecionado) {
      exibirAviso(
        `Solicitação registrada para a etiqueta ${itemSelecionado.codigoEtiqueta}.`,
        'info'
      );
    }
  }

  /** Confirma a devolução no Painel da Gestão gravando data/hora e responsável */
  function confirmarDevolucao(itemId: string) {
    const itemEncontrado = listaDeItens.find((item) => item.id === itemId);
    const dataHoraEntrega = formatarDataHoraAtual();

    definirListaDeItens((itensAtuais) =>
      itensAtuais.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          status: 'devolvido',
          dataHoraDevolucao: dataHoraEntrega,
          entregueParaNome: item.solicitacao?.nomeSolicitante,
          entregueParaTurma: item.solicitacao?.turmaOuSetor,
        };
      })
    );

    if (itemEncontrado) {
      exibirAviso(
        `Devolução de ${itemEncontrado.codigoEtiqueta} confirmada em ${dataHoraEntrega}.`,
        'sucesso'
      );
    }
  }

  /** Recusa a solicitação pendente e devolve o objeto ao status "disponivel" */
  function recusarSolicitacao(itemId: string) {
    const itemEncontrado = listaDeItens.find((item) => item.id === itemId);

    definirListaDeItens((itensAtuais) =>
      itensAtuais.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          status: 'disponivel',
          solicitacao: undefined,
        };
      })
    );

    if (itemEncontrado) {
      exibirAviso(
        `${itemEncontrado.codigoEtiqueta} voltou a ficar disponível no catálogo.`,
        'alerta'
      );
    }
  }

  /** Encaminha um item disponível há mais de 30 dias para doação solidária */
  function registrarDoacao(itemId: string) {
    const itemEncontrado = listaDeItens.find((item) => item.id === itemId);
    const dataHora = formatarDataHoraAtual();

    definirListaDeItens((itensAtuais) =>
      itensAtuais.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          status: 'doado',
          dataHoraDoacao: dataHora,
        };
      })
    );

    if (itemEncontrado) {
      exibirAviso(
        `${itemEncontrado.codigoEtiqueta} registrado como encaminhado para doação.`,
        'info'
      );
    }
  }

  /** Restaura os 6 itens originais de demonstração (#AP-001 a #AP-006) */
  function restaurarDadosDemonstracao() {
    definirListaDeItens(criarItensDemonstracao());
    exibirAviso('Dados de demonstração restaurados (#AP-001 a #AP-006).', 'info');
  }

  /** Contadores exibidos nos indicadores do topo */
  const indicadores = useMemo(() => {
    let totalDisponiveis = 0;
    let totalPendentes = 0;
    let totalDevolvidos = 0;

    for (const item of listaDeItens) {
      if (item.status === 'disponivel') totalDisponiveis += 1;
      else if (item.status === 'em_verificacao') totalPendentes += 1;
      else if (item.status === 'devolvido') totalDevolvidos += 1;
    }

    return { totalDisponiveis, totalPendentes, totalDevolvidos };
  }, [listaDeItens]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      {/* Cabeçalho institucional ZacAchei */}
      <CabecalhoSistema
        abaAtiva={abaAtiva}
        aoMudarAba={definirAbaAtiva}
        totalPendentes={indicadores.totalPendentes}
        gestaoAutenticada={gestaoAutenticada}
      />

      {/* Faixa institucional CEZG e indicadores numéricos */}
      <IndicadoresResumo
        totalDisponiveis={indicadores.totalDisponiveis}
        totalPendentes={indicadores.totalPendentes}
        totalDevolvidos={indicadores.totalDevolvidos}
        aoClicarPendentes={() => definirAbaAtiva('gestao')}
      />

      {/* Conteúdo principal: Vitrine Pública ou Painel da Gestão (protegido por PIN) */}
      <main className="flex-1">
        {abaAtiva === 'catalogo' ? (
          <CatalogoItens
            listaDeItens={listaDeItens}
            aoSolicitarRetirada={(item) => definirItemParaSolicitar(item)}
          />
        ) : gestaoAutenticada ? (
          <PainelGestao
            listaDeItens={listaDeItens}
            aoAbrirRegistro={() => definirModalRegistroAberto(true)}
            aoConfirmarDevolucao={confirmarDevolucao}
            aoRecusarSolicitacao={recusarSolicitacao}
            aoRegistrarDoacao={registrarDoacao}
            aoRestaurarDemonstracao={restaurarDadosDemonstracao}
            aoSairDaGestao={sairDaGestao}
          />
        ) : (
          <TelaAcessoGestao
            aoAutenticarComPin={autenticarComPin}
            aoEntrarComoDemonstracao={entrarModoDemonstracao}
          />
        )}
      </main>

      {/* Rodapé institucional oficial com as logos do CEZG e da SEDUC Piauí */}
      <footer className="mt-10 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-center sm:text-left">
            {!erroLogoCezgRodape && (
              <img
                src={CAMINHO_LOGO_CEZG}
                alt="Logo oficial do CETI Zacarias de Góis (CEZG)"
                onError={() => definirErroLogoCezgRodape(true)}
                className="h-10 w-10 rounded-lg object-contain ring-1 ring-slate-200/80 shrink-0"
              />
            )}
            <div>
              <p className="text-xs font-bold text-[#2E3A87] sm:text-sm">
                Zac<span className="text-[#0095DA]">Achei</span> • CETI Zacarias
                de Góis
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Projeto da turma 1º Ano C e D — Desenvolvimento de Sistemas •
                Etiquetas #AP
              </p>
            </div>
          </div>

          {!erroLogoSeduc ? (
            <img
              src={CAMINHO_LOGO_SEDUC}
              alt="Secretaria da Educação (SEDUC) — Governo do Piauí"
              onError={() => definirErroLogoSeduc(true)}
              className="h-10 w-auto object-contain sm:h-11 shrink-0"
            />
          ) : (
            <p className="text-xs font-semibold text-[#007A33]">
              Secretaria da Educação (SEDUC) — Governo do Piauí
            </p>
          )}
        </div>
      </footer>

      {/* Modal "+ Registrar Item Encontrado" (disponível na Gestão autenticada) */}
      <ModalRegistrarItem
        aberto={modalRegistroAberto && gestaoAutenticada}
        proximoCodigoEtiqueta={proximoCodigoEtiqueta}
        aoFechar={() => definirModalRegistroAberto(false)}
        aoCadastrarItem={cadastrarItem}
      />

      {/* Modal "Esse item é meu!" */}
      <ModalSolicitarRetirada
        item={itemParaSolicitar}
        aoFechar={() => definirItemParaSolicitar(null)}
        aoConfirmarSolicitacao={registrarSolicitacao}
      />

      {/* Notificação discreta (toast) */}
      {avisoAtual && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#2E3A87] px-4 py-3 text-sm font-medium text-white shadow-lg sm:left-auto"
        >
          <div className="flex items-center gap-2.5">
            {avisoAtual.tipo === 'sucesso' ? (
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#66D2FF]"
                aria-hidden="true"
              />
            ) : (
              <Info
                className="h-4 w-4 shrink-0 text-[#66D2FF]"
                aria-hidden="true"
              />
            )}
            <span>{avisoAtual.mensagem}</span>
          </div>
          <button
            type="button"
            onClick={() => definirAvisoAtual(null)}
            aria-label="Fechar aviso"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
