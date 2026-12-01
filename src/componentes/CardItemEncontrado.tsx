import { useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Hand,
  HeartHandshake,
  MapPin,
  Tag,
} from 'lucide-react';
import {
  calcularDiasEmEspera,
  estaElegivelParaDoacao,
} from '../dados/itensIniciais';
import { ItemEncontrado } from '../tipos/achadosPerdidos';
import { SeloStatusItem, VisualSemFoto } from './IconeCategoria';

interface PropriedadesCardItemEncontrado {
  item: ItemEncontrado;
  aoSolicitarRetirada: (item: ItemEncontrado) => void;
}

/**
 * Cartão individual de um objeto na vitrine pública do ZacAchei.
 * Destaca a etiqueta físico-digital (#AP-00X) no topo, selo de sustentabilidade
 * para itens aguardando há mais de 30 dias e histórico de entrega nos devolvidos.
 */
export function CardItemEncontrado({
  item,
  aoSolicitarRetirada,
}: PropriedadesCardItemEncontrado) {
  const [erroNaFoto, definirErroNaFoto] = useState(false);

  const exibirFotoReal = Boolean(item.fotoUrl) && !erroNaFoto;
  const elegivelParaDoacao = estaElegivelParaDoacao(item);
  const diasEmEspera = calcularDiasEmEspera(item.dataCadastroIso);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors duration-150 hover:border-slate-300">
      {/* Barra superior do card com a etiqueta físico-digital (#AP) e o selo de status */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-[#F8FAFC] px-4 py-2.5">
        <span
          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-tight text-[#2E3A87] tabular-nums"
          title="Código da etiqueta físico-digital"
        >
          <Tag className="h-3.5 w-3.5 text-[#0095DA]" aria-hidden="true" />
          {item.codigoEtiqueta}
        </span>
        <SeloStatusItem status={item.status} />
      </div>

      {/* Área visual 4:3 com foto do objeto ou cartão ilustrado da categoria */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-slate-50">
        {exibirFotoReal ? (
          <img
            src={item.fotoUrl}
            alt={`Foto do item ${item.codigoEtiqueta}: ${item.nome}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => definirErroNaFoto(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <VisualSemFoto categoria={item.categoria} />
        )}
      </div>

      {/* Corpo do cartão */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Categoria em tipografia limpa */}
        <p className="text-xs font-medium text-slate-500">{item.categoria}</p>

        {/* Nome do item */}
        <h2 className="mt-1.5 text-lg font-bold leading-snug text-[#2E3A87]">
          {item.nome}
        </h2>

        {/* Selo discreto da regra de sustentabilidade (+30 dias aguardando retirada) */}
        {elegivelParaDoacao && (
          <div className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-[#7B373D]/20 bg-[#7B373D]/6 px-2.5 py-1.5 text-xs font-medium text-[#7B373D]">
            <HeartHandshake className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              Aguardando há +30 dias • Elegível para doação ({diasEmEspera}d)
            </span>
          </div>
        )}

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {item.descricao}
        </p>

        {/* Metadados objetivos de localização, data e ponto de retirada */}
        <dl className="mt-4 space-y-2 border-t border-slate-100 pt-3.5 text-xs text-slate-600">
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-slate-500">
              <MapPin
                className="h-3.5 w-3.5 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              Encontrado em
            </dt>
            <dd className="truncate font-medium text-slate-800">
              {item.localEncontrado}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-slate-500">
              <Calendar
                className="h-3.5 w-3.5 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              Registrado em
            </dt>
            <dd className="font-mono font-medium text-slate-800 tabular-nums">
              {item.dataEncontrado}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-slate-500">
              <Building2
                className="h-3.5 w-3.5 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              Retirada em
            </dt>
            <dd className="truncate font-semibold text-[#2E3A87]">
              {item.localRetirada}
            </dd>
          </div>
        </dl>

        {/* Rodapé de ação do cartão */}
        <div className="mt-5 pt-1">
          {item.status === 'disponivel' && (
            <button
              type="button"
              onClick={() => aoSolicitarRetirada(item)}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0095DA] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#007EB8] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E3A87]"
            >
              <Hand className="h-4 w-4 shrink-0" aria-hidden="true" />
              Esse item é meu!
            </button>
          )}

          {item.status === 'em_verificacao' && (
            <div className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-[#7B373D]/25 bg-[#7B373D]/6 px-3.5 py-2 text-xs text-[#7B373D]">
              <span className="flex items-center gap-1.5 font-semibold">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Aguardando conferência
              </span>
              <span className="font-mono font-bold tabular-nums">
                {item.codigoEtiqueta}
              </span>
            </div>
          )}

          {item.status === 'devolvido' && (
            <div className="rounded-xl border border-[#007A33]/25 bg-[#007A33]/6 px-3.5 py-2.5 text-xs text-[#005C26]">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-semibold text-[#007A33]">
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0 text-[#007A33]"
                    aria-hidden="true"
                  />
                  Devolvido ao dono
                </span>
                {item.dataHoraDevolucao && (
                  <span className="font-mono text-[11px] font-medium text-[#007A33] tabular-nums">
                    {item.dataHoraDevolucao}
                  </span>
                )}
              </div>
              {item.entregueParaNome && (
                <p className="mt-1 truncate text-[11px] text-[#005C26]/90">
                  Retirado por {item.entregueParaNome}
                  {item.entregueParaTurma ? ` (${item.entregueParaTurma})` : ''}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
