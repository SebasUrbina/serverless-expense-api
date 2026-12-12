'use client';
import { Star, X } from 'lucide-react';
import { useLocalSetting } from '@/hooks/useLocalSetting';
import { useAuth } from '@/lib/AuthProvider';
import { useTransactionModal } from '@/store/useTransactionModal';
import type { Transaction } from '@/types/api';

function useFavorites() {
  const id = useAuth().session?.user.id;
  const [raw, set] = useLocalSetting('seva:favorites:' + id);
  let items: Transaction[] = [];
  if (id && raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed))
        items = parsed.filter(
          (t) => typeof t?.title === 'string' && Number.isFinite(t.amount),
        );
    } catch {
      /* Ignore invalid browser data. */
    }
  }
  function toggle(tx: Transaction) {
    if (!id) return;
    const next = items.some((t) => t.id === tx.id)
      ? items.filter((t) => t.id !== tx.id)
      : [tx, ...items];
    set(JSON.stringify(next));
  }
  return { items, toggle };
}

export function FavoriteButton({
  transaction,
  disabled,
}: {
  transaction: Transaction;
  disabled: boolean;
}) {
  const { items, toggle } = useFavorites();
  const active = items.some((t) => t.id === transaction.id);
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={() => toggle(transaction)}
      className="focus-ring bg-accent-soft text-accent flex min-h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold disabled:opacity-50"
    >
      <Star size={16} fill={active ? 'currentColor' : 'none'} />
      {active ? 'Quitar de favoritos' : 'Guardar en favoritos'}
    </button>
  );
}

export function Favorites() {
  const { items, toggle } = useFavorites();
  const repeat = useTransactionModal((s) => s.openRepeat);
  if (!items.length) return null;
  return (
    <section
      aria-label="Favoritos"
      className="bg-card border-border rounded-3xl border p-5 shadow-sm sm:p-6"
    >
      <h2 className="text-primary flex items-center gap-2 text-base font-bold">
        <Star className="text-accent" size={18} fill="currentColor" />
        Favoritos
      </h2>
      <p className="text-secondary mt-1 text-xs">
        Repite hoy un movimiento guardado en este dispositivo.
      </p>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {items.map((tx) => (
          <div
            key={tx.id}
            className="bg-accent-soft text-accent flex shrink-0 items-center rounded-2xl"
          >
            <button
              type="button"
              className="focus-ring flex min-h-11 items-center gap-2 rounded-xl pl-3 text-sm font-bold"
              onClick={() => repeat(tx)}
            >
              {tx.category_icon}
              <span className="max-w-40 truncate">{tx.title}</span>
            </button>
            <button
              type="button"
              aria-label={'Quitar de favoritos: ' + tx.title}
              onClick={() => toggle(tx)}
              className="focus-ring grid size-10 place-items-center rounded-xl"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
