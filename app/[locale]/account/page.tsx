'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { Link, useRouter } from '@/i18n/routing';
import { authClient } from '@/lib/auth/client';
import { useAccount } from '@/src/presentation/stores/account.store';
import { useAccountAvailability } from '@/src/presentation/components/organisms/o-account-provider';
import { deleteAccount, setSyncUser } from '@/src/presentation/lib/sync/sync-engine';
import { clearDeviceDek } from '@/src/presentation/lib/sync/device-key-store';
import { SyncStatus } from '@/src/presentation/components/molecules/m-sync-status';
import { LegacyRecoveryCard } from '@/src/presentation/components/molecules/m-legacy-recovery-card';
import { downloadBackup } from '@/src/presentation/lib/data-transfer';
import { AccountIdentityCard } from '@/src/presentation/components/molecules/m-account-summary';
import { SiteFooter } from '@/src/presentation/components/molecules/m-footer';

/**
 * Page « Compte & données » — spec 25, restylée au langage du dock ([spec 63](63-ecran-compte-style-dock.md)).
 *
 * Lieu unique de gestion d'un compte déjà authentifié : email, bascules de synchronisation
 * (source unique, spec 25 §4.4), export JSON, suppression du compte (deux temps) et déconnexion.
 * Le titre serif, les tuiles (coins 14 px, fond adaptatif), les bascules-pilules et les filets
 * reprennent le langage des feuilles du dock ; les hooks et les actions ne changent pas. La
 * feuille `m-account-summary` reste l'écran de passage ; cette page suppose une session (gated
 * par `proxy.ts` → redirect vers `/` si non authentifié).
 *
 * Spec 39 : connecté = synchronisé. Une ligne d'état montre la dernière synchronisation (ou la
 * pause / l'attente hors ligne), et une carte facultative propose de récupérer les données de
 * l'ancienne sync chiffrée tant qu'elles n'ont pas été converties.
 */
export default function AccountPage() {
  const router = useRouter();
  const { authEnabled } = useAccountAvailability();
  const session = authClient.useSession();

  const syncPaused = useAccount((s) => s.syncPaused);
  const setSyncPaused = useAccount((s) => s.setSyncPaused);
  const settingsSyncOptIn = useAccount((s) => s.settingsSyncOptIn);
  const setSettingsSyncOptIn = useAccount((s) => s.setSettingsSyncOptIn);
  const resetAccount = useAccount((s) => s.reset);

  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const user = session.data?.user;
  const loading = session.isPending;

  // La proxy garantit une session avant rendu ; reste défensif si elle est absente malgré tout.
  if (!authEnabled || loading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="mx-auto max-w-[68ch] px-4 py-16">
          <Header />
          <p className="text-sm text-muted-foreground">…</p>
        </div>
        <SiteFooter className="mx-auto max-w-[68ch]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="mx-auto max-w-[68ch] px-4 py-16">
          <Header />
          <div className="flex flex-col items-center px-4 py-20 text-center">
            <p className="text-muted-foreground">Aucune session active.</p>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('bym:open-account'))}
              className="mt-4 inline-flex h-11 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Icon icon="hugeicons:user-circle" className="h-4 w-4" />
              Se connecter
            </button>
          </div>
        </div>
        <SiteFooter className="mx-auto max-w-[68ch]" />
      </div>
    );
  }

  async function doDelete() {
    setDeleting(true);
    try {
      if (user?.id) await clearDeviceDek(user.id); // clé de l'ancienne sync chiffrée, s'il en reste une
      await deleteAccount();
      await authClient.signOut();
      resetAccount();
      router.replace('/read');
    } catch {
      // Erreur réseau / non authentifié : on laisse l'utilisateur réessayer.
    } finally {
      setDeleting(false);
      setConfirming(false);
    }
  }

  async function signOut() {
    await authClient.signOut();
    setSyncUser(null);
    router.replace('/read');
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-[68ch] px-4 py-16">
        <Header email={user.email} />

        <div className="flex flex-col gap-2">
          {/* Carte d'identité : avatar (spec 27), courriel, état de la synchronisation. */}
          <AccountIdentityCard userId={user.id} email={user.email} className="mb-2" />

          {/* Récupération facultative de l'ancienne sync chiffrée (spec 39 §4.3). */}
          <LegacyRecoveryCard userId={user.id} />

          {/* Synchronisation — les bascules vivent uniquement ici (source unique, spec 25 §4.4). */}
          <ToggleRow
            label="Synchroniser sur mes appareils"
            checked={!syncPaused}
            onChange={() => setSyncPaused(!syncPaused)}
          />
          <SyncStatus className="flex items-center gap-1.5 px-5 font-sans text-[12px] text-muted-foreground" />
          {!syncPaused && (
            <ToggleRow
              label="Synchroniser mes réglages"
              hint="Police, thème, disposition…"
              checked={settingsSyncOptIn}
              onChange={() => setSettingsSyncOptIn(!settingsSyncOptIn)}
              indent
            />
          )}

          <div className="my-3 h-px bg-foreground/10" />

          {/* Données. */}
          <ActionRow
            icon="hugeicons:download-04"
            label="Exporter mes données"
            hint="Sauvegarde JSON locale, sans compte requis."
            onClick={downloadBackup}
          />
          {confirming ? (
            <div className="my-1 rounded-[14px] bg-destructive/10 p-4">
              <p className="mb-3 font-sans text-[13px] leading-snug text-foreground">
                Vos données cloud seront supprimées définitivement. Ici, sur cet appareil, rien ne
                change. Confirmer ?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={doDelete}
                  className="h-11 flex-1 rounded-full bg-destructive px-3 text-sm font-semibold text-white transition-opacity disabled:opacity-50"
                >
                  {deleting ? '…' : 'Supprimer'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="h-11 flex-1 rounded-full border border-foreground/15 px-3 text-sm transition-colors hover:bg-foreground/5"
                >
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            <ActionRow
              icon="ph:trash"
              label="Supprimer mon compte"
              destructive
              onClick={() => setConfirming(true)}
            />
          )}
          <ActionRow
            icon="hugeicons:logout-03"
            label="Se déconnecter"
            onClick={signOut}
          />

          <p className="px-3 pt-2 font-sans text-[12px] text-muted-foreground">
            Aucun score, aucune statistique.
          </p>
        </div>
      </div>
      <SiteFooter className="mx-auto max-w-[68ch]" />
    </div>
  );
}

/** En-tête de page : titre serif + retour au lecteur (email facultatif en sous-titre). */
function Header({ email }: { email?: string }) {
  return (
    <header className="mb-10 flex items-center justify-between gap-4 pb-16 pt-24">
      <div>
        <h1 className="animate-fade-in-up font-serif text-3xl font-bold tracking-tight text-bold dark:text-white">
          Compte &amp; données
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {email ?? 'Gérez votre compte, la synchronisation et vos données.'}
        </p>
      </div>
      <Link
        href="/read"
        className="inline-flex h-10 animate-slide-in-right items-center gap-1.5 rounded-full bg-foreground/[0.06] px-4 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
      >
        <Icon icon="hugeicons:book-open-02" className="h-4 w-4" />
        Lecture
      </Link>
    </header>
  );
}

/** Bascule-pilule accessible (role="switch" + aria-checked), en tuile (spec 63). */
function ToggleRow({
  label,
  hint,
  checked,
  onChange,
  indent,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: () => void;
  indent?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        'flex min-h-12 w-full items-center justify-between gap-3 rounded-[14px] bg-foreground/[0.08] px-4 py-3 text-left transition-colors hover:bg-primary/10',
        indent && 'ml-5 w-[calc(100%-1.25rem)]',
      )}
    >
      <span>
        <span className="block text-sm text-foreground">{label}</span>
        {hint && <span className="mt-0.5 block text-[12px] text-muted-foreground">{hint}</span>}
      </span>
      <span
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-full transition-colors',
          checked ? 'bg-primary' : 'bg-foreground/20',
        )}
        aria-hidden
      >
        <span
          className={cn(
            'absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all',
            checked ? 'left-[18px]' : 'left-0.5',
          )}
        />
      </span>
    </button>
  );
}

/** Ligne d'action (export, suppression, déconnexion), en tuile (spec 63). */
function ActionRow({
  icon,
  label,
  hint,
  destructive,
  onClick,
}: {
  icon: string;
  label: string;
  hint?: string;
  destructive?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={destructive ? `${label} — irréversible, une confirmation suivra` : undefined}
      className={cn(
        'flex min-h-12 w-full items-center gap-3 rounded-[14px] bg-foreground/[0.08] px-4 py-3 text-left transition-colors',
        destructive ? 'hover:bg-destructive/10' : 'hover:bg-primary/10',
        destructive ? 'text-foreground' : 'text-foreground',
      )}
    >
      <Icon icon={icon} className={cn('h-5 w-5 shrink-0', destructive && 'text-destructive')} />
      <span>
        <span className={cn('block text-sm', destructive && 'text-destructive')}>{label}</span>
        {hint && <span className="mt-0.5 block text-[12px] text-muted-foreground">{hint}</span>}
      </span>
    </button>
  );
}
