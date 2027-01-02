'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';
import { authClient } from '@/lib/auth/client';
import {
  DOCK_FIELD,
  DOCK_PILL,
  DOCK_PILL_IDLE,
  DOCK_SHEET,
} from '@/src/presentation/components/atoms/a-floating-button';
import { DockPanel } from './m-dock-panel';
import { BottomSheet } from './m-bottom-sheet';
import { AccountSummary } from './m-account-summary';
import { usePhoneLayout } from '@/src/presentation/hooks/use-phone-layout';
import { dockAway } from '@/src/presentation/lib/dock-away';
import { convertLegacy, migrate, setSyncUser } from '@/src/presentation/lib/sync/sync-engine';

type Step =
  | 'email' // saisie email → mot de passe
  | 'password' // saisie mot de passe (sign in / sign up)
  | 'forgot-password' // saisie email → envoi du reset (spec 26)
  | 'forgot-password-sent' // confirmation envoi reset
  | 'done'; // compte ouvert + sync active

interface AccountDialogProps {
  open: boolean;
  onClose: () => void;
}

const EMAIL_PLACEHOLDER = 'vous@exemple.com';

/**
 * Fenêtre de connexion au style du dock (spec 62), sur `DockPanel` comme la fenêtre de note
 * (spec 60) : surface toujours sombre et opaque, titre serif, croix de 44 px, champs de 44 px en
 * texte 16 px, pied fixe sous filet pour le bouton de l'étape. Téléphone : ancrée en haut (le
 * clavier la cache à peine) ; ordinateur : centrée à 10 vh, 28 rem de large au plus.
 *
 * Modale de compte custom (pas de composants AuthView pré-construits) — spec 22 §7, spec 39.
 *
 * Connecté = synchronisé (spec 39) : e-mail → mot de passe → terminé. Après la connexion, le mot
 * de passe (en mémoire le temps de la fenêtre) sert une seule fois, en silence, à convertir
 * l'archive chiffrée d'avant la spec 39 si elle existe ; puis le local est rapproché du cloud.
 * Les bascules de sync restent sur la page `/account` (spec 25) — l'étape « done » n'est que le
 * point d'entrée (elle devient l'écran Compte dans la spec 63).
 *
 * @see specs/62-ecran-connexion-style-dock.md
 */
export function AccountDialog({ open, onClose }: AccountDialogProps) {
  const session = authClient.useSession();
  const locale = useLocale();
  const phone = usePhoneLayout();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pwMode, setPwMode] = useState<'in' | 'up'>('in');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // Mot de passe validé par le serveur à la connexion (mémoire, le temps de la fenêtre) : ouvre
  // l'archive chiffrée d'avant la spec 39 pour la convertir.
  const loginPasswordRef = useRef('');
  // Garde contre un double déclenchement de `finishSignIn` (la session peut se rafraîchir).
  const finishingRef = useRef(false);

  // L'écran Compte (spec 63) : session ouverte — feuille du bas au téléphone, fenêtre à
  // l'ordinateur. Sans session, c'est la fenêtre de connexion (spec 62).
  const user = session.data?.user ?? null;
  const accountOpen = open && step === 'done' && user != null;

  // Rituel du dock (specs 57–63) : la feuille Compte fait descendre le dock en montant —
  // asserté à 300 ms pour survivre au « dock remonte » (`onExited`) de la feuille appelante
  // qui se referme — et le dock remonte quand la feuille a fini de sortir.
  useEffect(() => {
    if (!accountOpen || !phone) return;
    dockAway(true);
    const t = window.setTimeout(() => dockAway(true), 300);
    return () => window.clearTimeout(t);
  }, [accountOpen, phone]);

  // Callbacks localisés pour les flux e-mail (Better Auth appends le token à l'URL). (spec 26)
  const resetCallbackURL = `/${locale}/reinitialiser`;
  const accountCallbackURL = `/${locale}/account`;

  // Initialisation à l'ouverture de la fenêtre selon la session courante : chaque ouverture
  // repart de l'étape e-mail (« done » si une session est déjà ouverte).
  useEffect(() => {
    if (!open) return;
    setError('');
    setStep(session.data?.user ? 'done' : 'email');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Session confirmée pendant l'étape mot de passe → on synchronise puis on termine.
  useEffect(() => {
    if (!open || session.isPending) return;
    if (session.data?.user && step === 'password') {
      void finishSignIn(session.data.user.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.data, session.isPending, open]);

  // Déconnexion détectée (depuis un autre onglet, ou après signOut) → retour à l'email.
  useEffect(() => {
    if (!open) return;
    if (!session.data?.user && !session.isPending && step !== 'email') {
      setStep('email');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.data, session.isPending, open]);

  /**
   * Après connexion / inscription : conversion silencieuse de l'archive chiffrée avec le mot de
   * passe (si elle existe et qu'il l'ouvre), puis rapprochement local ↔ cloud. Ne bloque jamais :
   * en cas d'échec, la carte de récupération de `/account` prend le relais.
   */
  async function finishSignIn(userId: string) {
    if (finishingRef.current) return;
    finishingRef.current = true;
    setBusy(true);
    setError('');
    setSyncUser(userId);
    const pw = loginPasswordRef.current;
    loginPasswordRef.current = '';
    setPassword('');
    try {
      if (pw) await convertLegacy({ password: pw });
    } catch (err) {
      console.warn('sync: conversion de l’archive à la connexion échouée', err);
    }
    try {
      await migrate();
    } catch {
      // La file offline reprendra (réseau).
      console.warn('sync: migration partielle');
    }
    setBusy(false);
    setStep('done');
    finishingRef.current = false;
  }

  async function submitPassword() {
    if (!email.trim() || !password) return;
    setBusy(true);
    setError('');
    const trimmed = email.trim();
    if (pwMode === 'up') {
      const { error } = await authClient.signUp.email({
        email: trimmed,
        password,
        name: trimmed.split('@')[0],
      });
      setBusy(false);
      if (error) {
        setError(error.message ?? 'Un compte existe déjà pour cet email.');
        return;
      }
      // Best-effort : on demande l'envoi de l'e-mail de vérification (Resend). Ne bloque
      // pas l'inscription — swallow si Resend absent (no-op) ou si l'envoi échoue. (spec 26)
      void authClient
        .sendVerificationEmail({ email: trimmed, callbackURL: accountCallbackURL })
        .catch(() => {});
    } else {
      const { error } = await authClient.signIn.email({ email: trimmed, password });
      setBusy(false);
      if (error) {
        setError(error.message ?? 'Email ou mot de passe incorrect.');
        return;
      }
    }
    loginPasswordRef.current = password;
    // Le succès déclenche la suite via l'effet sur `session.data`.
  }

  // --- Flux e-mail (spec 26 : Better Auth raw + Resend) ---

  async function submitForgotPassword() {
    if (!email.trim()) return;
    setBusy(true);
    setError('');
    try {
      // Même message quel que soit le résultat : on ne fuite pas l'existence du compte.
      // 1.4.18 : l'endpoint `/request-password-reset` expose `redirectTo` (pas `callbackURL`) ;
      // le serveur construit `${baseURL}/reset-password/${token}?callbackURL=${redirectTo}`.
      await authClient.requestPasswordReset({ email: email.trim(), redirectTo: resetCallbackURL });
      setStep('forgot-password-sent');
    } catch {
      setStep('forgot-password-sent');
    } finally {
      setBusy(false);
    }
  }

  // L'étape qui affiche un bouton ‹ de retour dans l'en-tête.
  const canGoBack = step === 'password' || step === 'forgot-password';
  const goBack = () => {
    setError('');
    setStep(step === 'forgot-password' ? 'password' : 'email');
  };

  // Libellé du bouton du pied : « Connexion réussie · récupération de vos notes… » le temps du
  // rapprochement (doctrine 00 : décrit, ne célèbre pas), « Envoi… » à l'envoi du lien.
  const footerLabel =
    step === 'email'
      ? 'Continuer'
      : step === 'password'
        ? busy
          ? session.data?.user
            ? 'Connexion réussie · récupération de vos notes…'
            : pwMode === 'up'
              ? 'Création…'
              : 'Connexion…'
          : pwMode === 'up'
            ? 'Créer mon compte'
            : 'Se connecter'
        : busy
          ? 'Envoi…'
          : 'Envoyer le lien de connexion';

  const primary =
    step !== 'done' && step !== 'forgot-password-sent' ? footerLabel : undefined;

  // Déconnexion depuis l'écran Compte (spec 63 §4.1) : session levée (la crypto verrouillée
  // suit dans sync-engine), écran refermé — le dock remonte à la sortie de la feuille.
  async function signOutFromAccount() {
    await authClient.signOut();
    setSyncUser(null);
    setStep('email');
    setPassword('');
    loginPasswordRef.current = '';
    onClose();
  }

  return (
    <>
      {/* Écran Compte (spec 63) : feuille du bas au téléphone — rituel du dock —, fenêtre
          centrée à l'ordinateur. Le même contenu commun (`AccountSummary`) est rendu. */}
      {phone ? (
        <BottomSheet
          open={accountOpen}
          onClose={onClose}
          onExited={() => dockAway(false)}
          title="Compte"
          className={cn(DOCK_SHEET, 'px-5')}
        >
          {user && accountOpen && (
            <AccountSummary userId={user.id} email={user.email} onClose={onClose} onSignOut={signOutFromAccount} />
          )}
        </BottomSheet>
      ) : (
        <DockPanel open={accountOpen} title="Compte" maxWidth="max-w-[24rem]" onClose={onClose}>
          {user && accountOpen && (
            <AccountSummary userId={user.id} email={user.email} onClose={onClose} onSignOut={signOutFromAccount} />
          )}
        </DockPanel>
      )}

      <DockPanel
        open={open && !accountOpen}
        title="Connexion"
        onClose={onClose}
        maxWidth="max-w-[28rem]"
        onBack={canGoBack ? goBack : undefined}
        subtitle={
          step === 'email'
            ? 'Retrouvez vos notes, signets et votre position de lecture sur tous vos appareils.'
            : undefined
        }
        footer={
          primary && (
            <button
              type="button"
              disabled={
                busy ||
                !email.trim() ||
                (step === 'password' && !password)
              }
              onClick={() => {
                if (step === 'email') {
                  setError('');
                  setPwMode('in');
                  setStep('password');
                } else if (step === 'password') {
                  void submitPassword();
                } else if (step === 'forgot-password') {
                  void submitForgotPassword();
                }
              }}
              className={cn(
                DOCK_PILL,
                'w-full bg-primary font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-40',
              )}
            >
              {primary}
            </button>
          )
        }
      >
      {/* Étape : saisie email → mot de passe. */}
      {step === 'email' && (
        <div className="flex flex-col gap-4 pt-2">
          <label htmlFor="account-email" className="sr-only">
            Adresse e-mail
          </label>
          <input
            id="account-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && email.trim() && !busy) {
                setError('');
                setPwMode('in');
                setStep('password');
              }
            }}
            placeholder={EMAIL_PLACEHOLDER}
            className={DOCK_FIELD}
          />
          {error && (
            <p role="alert" className="font-sans text-[13px] text-destructive">
              {error}
            </p>
          )}
          <p className="font-sans text-[13px] text-muted-foreground">Aucun score, aucune statistique.</p>
        </div>
      )}

      {/* Étape : mot de passe (sign in / sign up), segmenté « Se connecter / Créer un compte ». */}
      {step === 'password' && (
        <div className="flex flex-col gap-3 pt-1">
          <div role="tablist" aria-label="Connexion ou création de compte" className="flex gap-1 rounded-[14px] bg-black/40 p-1">
            {(['in', 'up'] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={pwMode === m}
                onClick={() => {
                  setPwMode(m);
                  setError('');
                }}
                className={cn(
                  'flex h-10 flex-1 items-center justify-center rounded-[10px] px-2 font-sans text-[14px] transition-colors duration-200',
                  pwMode === m
                    ? 'bg-white/[0.12] font-semibold text-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {m === 'in' ? 'Se connecter' : 'Créer un compte'}
              </button>
            ))}
          </div>
          <label htmlFor="account-email-pw" className="sr-only">
            Adresse e-mail
          </label>
          <input
            id="account-email-pw"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={EMAIL_PLACEHOLDER}
            className={DOCK_FIELD}
          />
          <label htmlFor="account-password" className="sr-only">
            Mot de passe
          </label>
          <input
            id="account-password"
            type="password"
            autoComplete={pwMode === 'up' ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && email.trim() && password && !busy) void submitPassword();
            }}
            placeholder="Mot de passe"
            className={DOCK_FIELD}
          />
          {pwMode === 'in' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setError('');
                setStep('forgot-password');
              }}
              className="self-end font-sans text-[13px] text-muted-foreground transition-colors hover:text-primary disabled:opacity-50"
            >
              Mot de passe oublié&nbsp;?
            </button>
          )}
          {error && (
            <p role="alert" className="font-sans text-[13px] text-destructive">
              {error}
            </p>
          )}
        </div>
      )}

      {/* Étape : mot de passe oublié — saisie email → envoi du reset (spec 26). */}
      {step === 'forgot-password' && (
        <div className="flex flex-col gap-3 pt-1">
          <h3 className="font-sans text-[15px] font-semibold text-foreground">Mot de passe oublié ?</h3>
          <p className="font-sans text-[13px] leading-snug text-muted-foreground">
            Si un compte existe, un lien arrive par e-mail.
          </p>
          <label htmlFor="account-forgot-email" className="sr-only">
            Adresse e-mail
          </label>
          <input
            id="account-forgot-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && email.trim() && !busy) void submitForgotPassword();
            }}
            placeholder={EMAIL_PLACEHOLDER}
            className={DOCK_FIELD}
          />
          {error && (
            <p role="alert" className="font-sans text-[13px] text-destructive">
              {error}
            </p>
          )}
        </div>
      )}

      {/* Étape : confirmation envoi reset — message identique, le compte existe ou non. */}
      {step === 'forgot-password-sent' && (
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <span aria-hidden className="grid h-14 w-14 place-items-center rounded-full bg-primary/10 text-primary">
            <Icon icon="hugeicons:mail-send-02" className="h-7 w-7" />
          </span>
          <p className="max-w-[32ch] font-sans text-[14px] leading-relaxed text-muted-foreground">
            Si un compte existe pour{' '}
            <span className="font-semibold text-foreground">{email || 'cette adresse'}</span>, un
            lien arrive. Lisez votre boîte (et les spams). Le lien expire vite.
          </p>
          <button
            type="button"
            onClick={() => {
              setError('');
              setStep('email');
            }}
            className={cn(DOCK_PILL, DOCK_PILL_IDLE)}
          >
            Retour à la connexion
          </button>
        </div>
      )}

      {/* Étape : compte ouvert → l'écran Compte (spec 63) est rendu au-dessus ; ce corps
          n'est jamais montré (session perdue → retour immédiat à l'e-mail). */}
    </DockPanel>
    </>
  );
}

export default AccountDialog;
