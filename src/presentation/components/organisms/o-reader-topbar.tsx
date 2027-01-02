'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { Link } from '@/i18n/routing';
import { Logo } from '@/src/presentation/components/atoms/a-logo';
import { GLASS_PILL, TOPBAR_PILL_DARK } from '@/src/presentation/components/atoms/a-floating-button';
import { BookChapterSelector } from '@/src/presentation/components/molecules/m-book-chapter-selector';
import { ReferenceChips } from '@/src/presentation/components/molecules/m-reference-chips';
import { AppearanceMenu } from '@/src/presentation/components/molecules/m-appearance-menu';
import { VersionPicker } from '@/src/presentation/components/molecules/m-version-picker';
import { DoodleLogo } from '@/src/presentation/components/molecules/m-doodle-logo';
import { useDoodle } from '@/src/presentation/hooks/use-doodle';
import { useReaderPreferences } from '@/src/presentation/stores/reader-preferences.store';
import { appIconPath } from '@/src/shared/constants/brand-logos';
import type { BiblicalVerse } from '@/src/domain/entities';
import type { ReaderMode } from '@/src/presentation/lib/reader-helpers';
import type { LogoStyle } from '@/src/shared/constants/reader-preferences';

interface ReaderTopbarProps {
  mode: ReaderMode;
  /** Mode "refs" : cartes pour les chips de référence. */
  cards: BiblicalVerse[];
  activeId: string | null;
  /** Sélection d'une chip de référence (bascule actif + scroll). */
  onSelectChip: (id: string) => void;
  /** Mode "read" : navigation livre/chapitre. */
  bookId: string;
  chapter: number;
  canPrev: boolean;
  canNext: boolean;
  goPrev: () => void;
  goNext: () => void;
  navigate: (bookId: string, chapter: number) => void;
  /** Mode focus armé → la topbar se retire (lecture immersive). */
  focusMode: boolean;
  /** Pointeur tactile : en focus, le logo bascule sur le favicon (pas de survol). */
  coarse: boolean;
  /** Variante du logo en topbar (desktop uniquement). */
  logoStyle: LogoStyle;
  /** Ouvre l'aide des raccourcis clavier. */
  onOpenHelp: () => void;
}

/**
 * Barre supérieure du lecteur : logo (gauche), sélecteur livre/chapitre ou chips de référence
 * (centre), thème + aide (droite). Conteneur transparent aux clics ; seuls les éléments
 * interactifs les captent. En mode focus, le chrome se retire (translate-y + opacity).
 *
 * Doodles (spec 18) : un doodle d'occasion joue quelques secondes puis se fond dans le logo, et
 * revient à chaque chapitre (`DoodleLogo`). En focus, le logo seul.
 *
 * Porté de l'ancien `components/organisms/o-reader-topbar.tsx`.
 */
export function ReaderTopbar({
  mode,
  cards,
  activeId,
  onSelectChip,
  bookId,
  chapter,
  canPrev,
  canNext,
  goPrev,
  goNext,
  navigate,
  focusMode,
  coarse,
  logoStyle,
  onOpenHelp,
}: ReaderTopbarProps) {
  const { doodle } = useDoodle();
  // Icône-app choisie (spec 32 §5.5) : une variante nommée remplace le logo SVG themed de la
  // topbar ; `'auto'` conserve le `<Logo>` habituel. Les doodles restent prioritaires (plus bas).
  const appIcon = useReaderPreferences((s) => s.appIcon);
  const brandIconSrc = appIconPath(appIcon);
  // `useDoodle` ne retient que des occasions dessinées (cf. `resolveDoodle`).
  const art = doodle?.art;

  // Voile derrière la barre, dès qu'on a fait défiler : le texte qui passe dessous ne se mélange
  // plus aux boutons. Rien au repos, en haut de page.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div
        aria-hidden
        className={cn(
          // Part du bord de l'écran et couvre la zone sûre du téléphone (encoche, heure) en plus de la
          // barre : les éléments restent à leur place, et le texte ne passe plus au-dessus d'eux.
          'reader-topbar-veil pointer-events-none fixed inset-x-0 top-0 z-[39] h-[calc(env(safe-area-inset-top,0px)+84px)] bg-background/85 backdrop-blur-md transition-opacity duration-300 [mask-image:linear-gradient(to_bottom,black_70%,transparent)] md:h-[calc(env(safe-area-inset-top,0px)+92px)]',
          scrolled && !focusMode ? 'opacity-100' : 'opacity-0',
        )}
      />
      {/* Bandeau uni au-dessus des éléments, pour Safari sur iPhone : il y prolonge, derrière l'heure, la
          couleur de l'élément fixe du haut de l'écran ; sans lui, le texte y défile. Conditions de Safari,
          à garder toutes : élément `fixed` lui-même (pas un enfant), pleine largeur, plus de 10 px de
          haut, fond opaque sans flou, toujours affiché (un changement d'opacité n'est pas vu), et SANS
          `pointer-events-none` — la palette de recherche, calque plein écran invisible, oblige Safari à
          refaire sa recherche en ignorant les éléments non cliquables. Il ne couvre que la marge du haut. */}
      <div
        aria-hidden
        className="reader-topbar-veil fixed inset-x-0 top-0 z-[41] h-[calc(env(safe-area-inset-top,0px)+12px)] bg-background"
      />
      {/* En haut de l'écran, avec une petite marge (12 px) au-dessus de la zone sûre du téléphone, pour
          que les éléments ne soient pas collés au bord. Ils s'alignent en haut : un doodle plus haut que
          la barre déborde vers le bas. */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-[calc(env(safe-area-inset-top,0px)+12px)]">
        <div className="relative mx-auto flex max-w-[1600px] items-start justify-between">
          {/* Logo du projet — mène à `/accueil`. En mode focus, persiste sans dim et bascule sur le
              mark discret. */}
          {/* Doodle d'occasion : il joue quelques secondes puis se fond dans le logo, qui reste (cf.
              `DoodleLogo`). Il revient à chaque changement de chapitre. En mode focus : le logo seul. */}
          <DoodleLogo
            doodle={doodle && art && !focusMode ? { ...doodle, art } : null}
            className="h-10 md:h-11"
            alignTop
            replayKey={mode === 'read' ? `${bookId}:${chapter}` : 'refs'}
            logo={
              <Link
                href="/accueil"
                title="Accueil"
                className={cn(
                  'pointer-events-auto inline-block transition-opacity duration-200',
                  !focusMode && 'hover:opacity-80',
                )}
              >
                {brandIconSrc ? (
                  // Variante d'icône-app choisie (spec 32 §5.5) : PNG coloré à la place du logo themed.
                  <Image
                    src={brandIconSrc}
                    alt=""
                    width={1254}
                    height={1254}
                    className="h-9 w-9 md:h-10 md:w-10"
                  />
                ) : (
                  <Logo className="h-9 md:h-10" logoStyle={logoStyle} focus={focusMode} coarse={coarse} />
                )}
              </Link>
            }
          />

          {/* Sélecteur / chips — centré. La retraite (translate-y + opacity) vit sur la pilule interne. */}
          <div className="pointer-events-auto absolute left-1/2 top-0 flex max-w-[92vw] max-md:max-w-[calc(100vw-12rem)] -translate-x-1/2 justify-center">
            <div
              className={cn(
                'glass flex items-center rounded-full bg-foreground/[0.02] p-1 backdrop-blur-xl transition-[opacity,transform] duration-200 ease-out',
                TOPBAR_PILL_DARK,
                focusMode && '-translate-y-2 opacity-0',
              )}
            >
              {mode === 'refs' ? (
                <div className="max-w-[86vw] overflow-hidden">
                  <ReferenceChips
                    items={cards.map((c) => ({ id: c.id, reference: c.reference }))}
                    activeId={activeId}
                    onSelect={onSelectChip}
                  />
                </div>
              ) : (
                <BookChapterSelector
                  bookId={bookId}
                  chapter={chapter}
                  canPrev={canPrev}
                  canNext={canNext}
                  onPrev={goPrev}
                  onNext={goNext}
                  onSelect={navigate}
                  mobileArrows={false}
                />
              )}
            </div>
          </div>

          {/* Réglages à droite : recherche (desktop) + menu Apparence (couleur d'accent, variante du
              logo, thème, réduire les animations, questions, raccourcis clavier). En focus, se
              retirent (translate-y + opacity) ; l'indicateur + sortie vivent dans m-focus-control. */}
          <div
            className={cn(
              'flex items-center gap-2 transition-[opacity,transform] duration-200 ease-out',
              focusMode && '-translate-y-2 opacity-0',
            )}
          >
            {/* Recherche — desktop only (sur mobile, la loupe vit en fin de dock, plus accessible
                au pouce). Pastille glass avec libellé + raccourci ⌘K. Dispatche l'event
                `bym:open-search` écouté par la command palette (o-command-palette.tsx). */}
            <button
              type="button"
              title="Rechercher (⌘K)"
              aria-label="Rechercher"
              onClick={() => window.dispatchEvent(new Event('bym:open-search'))}
              className={cn(
                GLASS_PILL,
                TOPBAR_PILL_DARK,
                'pointer-events-auto hidden items-center justify-center gap-2 rounded-full text-muted-foreground transition-colors hover:text-foreground md:inline-flex',
                'md:justify-start md:py-2 md:pl-3 md:pr-2.5 md:text-sm',
              )}
            >
              <Icon icon="hugeicons:search-01" className="h-5 w-5 text-primary md:h-4 md:w-4" />
              <span className="hidden md:inline">Rechercher…</span>
              <kbd className="pointer-events-none ml-1 hidden h-5 select-none items-center gap-0.5 rounded-full border border-input bg-foreground/15 px-1.5 font-mono text-[10px] font-medium text-foreground md:inline-flex">
                <span className="text-xs">⌘</span>K
              </kbd>
            </button>
            {/* Mobile (spec 43) : la version lue remplace la roue, dont le contenu passe dans la
                feuille « Texte et affichage » du dock (spec 51). Ordinateur : roue inchangée. */}
            {mode === 'read' && (
              <div className="pointer-events-auto md:hidden">
                <VersionPicker variant="sheet" />
              </div>
            )}
            <div className="pointer-events-auto hidden md:block">
              <AppearanceMenu onOpenHelp={onOpenHelp} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ReaderTopbar;