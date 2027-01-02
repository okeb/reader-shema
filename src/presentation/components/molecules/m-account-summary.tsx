'use client';

import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { Link } from '@/i18n/routing';
import { Avatar } from '@/src/presentation/components/atoms/a-avatar';
import { useReaderPreferences } from '@/src/presentation/stores/reader-preferences.store';
import { SyncStatus } from './m-sync-status';

/**
 * Carte d'identité de l'écran Compte (spec 63) : avatar (seed = `user.id`, jamais l'e-mail),
 * courriel tronqué et ligne d'état de la synchronisation (`SyncStatus`, spec 39 §5.3). Le même
 * bloc est rendu dans la feuille/fenêtre Compte et en tête de la page `/account`.
 */
export function AccountIdentityCard({
  userId,
  email,
  className,
}: {
  userId: string;
  email: string;
  className?: string;
}) {
  const harmony = useReaderPreferences((s) => s.avatarHarmony);
  return (
    <div className={cn('flex items-center gap-3 rounded-[16px] bg-foreground/[0.08] px-4 py-3', className)}>
      <Avatar seed={userId} harmony={harmony} className="h-10 w-10 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate font-sans text-[14px] text-foreground">{email}</span>
        <SyncStatus className="flex items-center gap-1.5 font-sans text-[12px] text-muted-foreground" />
      </div>
    </div>
  );
}

export interface AccountSummaryProps {
  userId: string;
  email: string;
  /** Referme l'écran (✕, déconnexion) — la page `/account` ne passe pas par lui. */
  onClose: () => void;
  /** Lève la session (réversible, sans confirmation), referme l'écran ; les données restent. */
  onSignOut: () => void;
}

/**
 * Contenu commun de l'écran Compte (spec 63) : la carte d'identité, « Gérer mes données » (la
 * page `/account`) et « Se déconnecter ». Rendu dans la feuille du bas (téléphone) et dans la
 * fenêtre centrée (ordinateur). **Aucune bascule** ici : la source unique reste la page
 * `/account` (spec 25 §4.4) — si la sync est en pause, l'état l'écrit, l'action correctrice vit
 * derrière « Gérer mes données ».
 */
export function AccountSummary({ userId, email, onClose, onSignOut }: AccountSummaryProps) {
  return (
    <div className="flex flex-col gap-2">
      <AccountIdentityCard userId={userId} email={email} className="mb-3" />

      <Link
        href="/account"
        onClick={onClose}
        className="group flex items-center gap-2.5 rounded-[16px] bg-foreground/[0.08] px-4 py-3 transition-colors hover:bg-primary/10"
      >
        <Icon
          icon="hugeicons:settings-02"
          aria-hidden
          className="h-5 w-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
        />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-sans text-[14px] font-medium text-foreground">Gérer mes données</span>
          <span className="font-sans text-[12px] text-muted-foreground">Bascules, export, suppression</span>
        </span>
        <Icon
          icon="hugeicons:arrow-right-01"
          aria-hidden
          className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
        />
      </Link>

      <button
        type="button"
        onClick={onSignOut}
        className="flex h-11 items-center gap-2 rounded-full px-3 font-sans text-[14px] text-muted-foreground transition-colors hover:bg-foreground/[0.08] hover:text-foreground"
      >
        <Icon icon="hugeicons:logout-03" aria-hidden className="h-4 w-4 shrink-0" />
        Se déconnecter
      </button>

      <p className="px-3 pt-1 font-sans text-[12px] text-muted-foreground">Aucun score, aucune statistique.</p>
    </div>
  );
}

export default AccountSummary;
