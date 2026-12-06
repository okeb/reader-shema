import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { InfoPage } from '@/src/presentation/components/templates/t-info-page';
import { TextRevisions } from '@/src/presentation/components/organisms/o-text-revisions';

export const metadata: Metadata = {
  title: 'Révisions du texte — ShemaProject',
  description:
    'Les versets de la Bible de Yéhoshoua ha Mashiah dont le texte a été révisé, mise à jour par mise à jour.',
};

type Props = { params: Promise<{ locale: string }> };

/** Page « Révisions du texte » (spec 40) — le contenu est chargé côté client. */
export default async function RevisionsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <InfoPage title="Révisions du texte">
      <TextRevisions />
    </InfoPage>
  );
}
