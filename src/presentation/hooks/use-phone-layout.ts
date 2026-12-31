'use client';

import { useEffect, useState } from 'react';

/**
 * Vrai quand le lecteur a sa présentation de téléphone : écran tactile, ou fenêtre étroite (sous le
 * seuil `md`, là où le dock du téléphone remplace celui de l'ordinateur). `false` pendant le SSR.
 */
export function usePhoneLayout(): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse), (max-width: 767px)');
    const update = () => setPhone(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return phone;
}
