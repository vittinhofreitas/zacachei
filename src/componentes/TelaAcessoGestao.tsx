import { FormEvent, useState } from 'react';
import { KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { PIN_PADRAO_GESTAO } from '../dados/itensIniciais';
import { CAMINHO_LOGO_CEZG } from './CabecalhoSistema';

interface PropriedadesTelaAcessoGestao {
  aoAutenticarComPin: (pinDigitado: string) => boolean;
  aoEntrarComoDemonstracao: () => void;
}

/**
 * Tela de proteção por PIN do Painel da Gestão (evita trotes na vitrine pública).
 * Aceita o PIN padrão "2026" e oferece um botão discreto para demonstração ao vivo
 * durante a Feira das Profissões (Dia D).
 */
export function TelaAcessoGestao({
  aoAutenticarComPin,
  aoEntrarComoDemonstracao,
}: PropriedadesTelaAcessoGestao) {
  const [pinDigitado, definirPinDigitado] = useState('');
  const [mensagemErro, definirMensagemErro] = useState('');
  const [erroLogo, definirErroLogo] = useState(false);

  function enviarPin(evento: FormEvent) {
    evento.preventDefault();
    const autenticado = aoAutenticarComPin(pinDigitado.trim());
    if (!autenticado) {
      definirMensagemErro(
        `PIN incorreto. Digite o PIN da gestão escolar (padrão: ${PIN_PADRAO_GESTAO}).`
      );
      return;
    }
    definirMensagemErro('');
  }

  return (
    <section
      aria-label="Acesso restrito ao Painel da Gestão"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
    >
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          {!erroLogo ? (
            <img
              src={CAMINHO_LOGO_CEZG}
              alt="Logo oficial do CETI Zacarias de Góis"
              onError={() => definirErroLogo(true)}
              className="h-14 w-14 rounded-xl object-contain ring-1 ring-slate-200"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2E3A87]/10 text-[#2E3A87]">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>
          )}

          <h2 className="mt-4 text-xl font-bold text-[#2E3A87]">
            Acesso ao Painel da Gestão
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Área restrita à Secretaria e Coordenação do CETI Zacarias de Góis para
            cadastrar novos itens e confirmar devoluções.
          </p>
        </div>

        <form onSubmit={enviarPin} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="campo-pin-gestao"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              PIN de acesso da escola
            </label>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="campo-pin-gestao"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={8}
                value={pinDigitado}
                onChange={(evento) => {
                  definirPinDigitado(evento.target.value);
                  if (mensagemErro) definirMensagemErro('');
                }}
                placeholder="Digite o PIN (ex.: 2026)"
                className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 font-mono text-base tracking-widest text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:text-slate-400 focus:border-[#0095DA] focus:outline-2 focus:outline-[#0095DA]/20"
              />
            </div>
          </div>

          {mensagemErro && (
            <p
              role="alert"
              className="rounded-xl border border-[#7B373D]/25 bg-[#7B373D]/8 px-3.5 py-2.5 text-xs font-medium text-[#7B373D]"
            >
              {mensagemErro}
            </p>
          )}

          <button
            type="submit"
            className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#0095DA] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#007EB8] active:scale-[0.98]"
          >
            Desbloquear Painel da Gestão
          </button>
        </form>

        {/* Botão discreto para facilitar testes ao vivo na Feira das Profissões */}
        <div className="mt-6 border-t border-slate-100 pt-5 text-center">
          <p className="text-xs text-slate-500">
            Apresentando o projeto na Feira das Profissões?
          </p>
          <button
            type="button"
            onClick={aoEntrarComoDemonstracao}
            className="mt-2 inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#2E3A87] transition-colors hover:border-[#0095DA] hover:text-[#0095DA]"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            Entrar como Demonstração (Dia D)
          </button>
        </div>
      </div>
    </section>
  );
}
