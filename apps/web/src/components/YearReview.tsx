'use client';
import { createPortal } from 'react-dom';
import { useState } from 'react';
import { ArrowRight, ChevronLeft, Sparkles, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import api from '@/lib/api';
import { useMoney } from '@/hooks/useMoney';
import { yearReview } from '@/lib/yearReview';
import type { MonthlySummaryResponse } from '@/types/api';
import { BaseModal } from './ui/BaseModal';

export function YearReview({
  year,
  currentMonth,
}: {
  year: string;
  currentMonth: string;
}) {
  const [step, setStep] = useState<number | null>(null);
  const { formatMoney } = useMoney();
  const current = year === currentMonth.slice(0, 4);
  const end = current ? currentMonth : year + '-12';
  const { data, isError, refetch } = useQuery<MonthlySummaryResponse>({
    queryKey: ['transactions', 'analytics', 'annual', end],
    enabled: step !== null,
    queryFn: async () =>
      (await api.get('/transactions/summary/monthly?months=12&endMonth=' + end))
        .data,
  });
  const { months, expenses, net, peak } = yearReview(data?.summary ?? [], end);
  const close = () => setStep(null);
  const index = step ?? 0;
  const slides = [
    {
      label: 'Tu gasto total',
      value: formatMoney(expenses),
      detail: 'Suma de gastos personales y tu parte de los gastos compartidos.',
    },
    ...(peak
      ? [
          {
            label: 'El mes con más gastos',
            value: format(parseISO(peak.month + '-01'), 'MMMM', { locale: es }),
            detail:
              'Registraste ' +
              formatMoney(peak.total_expense) +
              ' en gastos ese mes.',
          },
        ]
      : []),
    {
      label: 'Tu balance del año',
      value: formatMoney(net),
      detail: 'Ingresos menos gastos de los meses registrados.',
    },
  ];
  const slide = slides[index] ?? slides[0]!;
  const last = index >= slides.length - 1;
  const income = net + expenses;
  const palette =
    index === 0
      ? 'from-[#362469] to-[#6741ae]'
      : last
        ? 'from-[#093f38] to-[#127358]'
        : 'from-[#67244e] to-[#a73760]';
  return (
    <>
      <button
        type="button"
        onClick={() => setStep(0)}
        className="focus-ring flex w-full items-center gap-3 rounded-3xl bg-linear-to-r from-[#473387] to-[#6643b4] px-5 py-4 text-left text-white shadow-sm"
      >
        <span className="rounded-2xl bg-white/15 p-3 text-amber-200">
          <Sparkles size={22} />
        </span>
        <span className="flex-1">
          <strong className="block text-lg">Tu {year} en Seva</strong>
          <span className="text-sm text-white/85">Ver mi resumen anual</span>
        </span>
        <ArrowRight size={22} />
      </button>
      {step !== null &&
        createPortal(
          <BaseModal
            isOpen
            label="Resumen anual"
            onClose={close}
            draggable
            maxWidth="max-w-md"
          >
            <div className="p-3">
              <div
                className={
                  'relative isolate overflow-hidden rounded-3xl bg-linear-to-br p-6 text-white ' +
                  palette
                }
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-40 -right-32 -z-10 size-72 rounded-full border-[32px] border-white/10 ring-[26px] ring-white/5"
                />
                <div className="mb-5 flex gap-1" aria-hidden="true">
                  {slides.map((s, i) => (
                    <div
                      key={s.label}
                      className={
                        'h-1 flex-1 rounded-full ' +
                        (i <= index ? 'bg-amber-200' : 'bg-white/20')
                      }
                    />
                  ))}
                </div>
                <div className="mb-8 flex items-center justify-between">
                  <span className="flex items-center gap-2 font-bold">
                    <Sparkles className="text-amber-200" size={20} />
                    Seva · {year}
                  </span>
                  <button
                    aria-label="Cerrar"
                    onClick={close}
                    className="rounded-full bg-white/15 p-2"
                  >
                    <X size={20} />
                  </button>
                </div>
                {isError ? (
                  <button onClick={() => refetch()}>
                    No pudimos cargar tu año. Reintentar
                  </button>
                ) : !data ? (
                  <p>Preparando tu resumen…</p>
                ) : !months.length ? (
                  <p>Aún no hay movimientos en {year}.</p>
                ) : (
                  <>
                    <div aria-live="polite">
                      <p className="font-semibold text-white/85">
                        {slide.label}
                      </p>
                      <h2 className="my-2 text-[clamp(1.5rem,8vw,2.5rem)] font-extrabold break-all capitalize tabular-nums">
                        {slide.value}
                      </h2>
                      <p className="min-h-12 text-sm text-white/85">
                        {slide.detail}
                      </p>
                    </div>
                    {last ? (
                      <div className="mt-6 flex h-32 flex-col justify-center gap-4">
                        {[income, expenses].map((value, i) => (
                          <div key={i}>
                            <div className="mb-2 flex justify-between text-sm">
                              <span>{i ? 'Gastos' : 'Ingresos'}</span>
                              <b>{formatMoney(value)}</b>
                            </div>
                            <div className="h-3 rounded-full bg-black/15">
                              <div
                                className={
                                  'h-full rounded-full ' +
                                  (i ? 'bg-amber-200' : 'bg-emerald-200')
                                }
                                style={{
                                  width:
                                    (100 * value) /
                                      Math.max(1, income, expenses) +
                                    '%',
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div
                        className="mt-6 flex h-32 items-end gap-1.5"
                        aria-hidden="true"
                      >
                        {Array.from('EFMAMJJASOND', (label, i) => {
                          const amount =
                            months.find(
                              (r) => Number(r.month.slice(5)) === i + 1,
                            )?.total_expense ?? 0;
                          return (
                            <div
                              key={i}
                              className="flex h-full min-w-0 flex-1 flex-col justify-end gap-2 text-center text-xs"
                            >
                              <div
                                className={
                                  'rounded-t-md ' +
                                  (peak && amount === peak.total_expense
                                    ? 'bg-amber-200'
                                    : 'bg-white/50')
                                }
                                style={{
                                  height:
                                    amount && peak
                                      ? Math.max(
                                          2,
                                          (100 * amount) / peak.total_expense,
                                        )
                                      : 2,
                                  opacity: amount ? 1 : 0.2,
                                }}
                              />
                              {label}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    <p className="mt-3 text-xs text-white/80">
                      {last ? 'Balance anual' : 'Gastos por mes'}
                      {current ? ' · Incluye lo programado para este mes.' : ''}
                    </p>
                    <div className="mt-8 flex items-center justify-between">
                      <button
                        disabled={!index}
                        aria-label="Anterior"
                        className="rounded-full bg-white/15 p-3 disabled:opacity-30"
                        onClick={() => setStep(index - 1)}
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <span className="text-sm">
                        {index + 1} / {slides.length}
                      </span>
                      <button
                        className="flex items-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-bold text-violet-950"
                        onClick={() => (last ? close() : setStep(index + 1))}
                      >
                        {last ? 'Terminar' : 'Siguiente'}
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </BaseModal>,
          document.body,
        )}
    </>
  );
}
