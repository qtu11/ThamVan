'use client';
import { useEffect, useState } from 'react';
import type { Profile } from '@/lib/journey';
import MascotArt, { type Pose } from './MascotArt';
import s from './Mascot.module.css';
export type { Pose };

export default function Companion({
  profile,
  pose = 'stand',
  onTap,
  title,
  home = false,
}: {
  profile: Profile;
  pose?: Pose;
  onTap?: () => void;
  title?: string;
  home?: boolean;
}) {
  const [pop, setPop] = useState(false);
  useEffect(() => {
    if (!pop) return;
    const timer = setTimeout(() => setPop(false), 1100);
    return () => clearTimeout(timer);
  }, [pop]);
  const graphic = (
    <span className={s.buddy} data-active={profile.motion === 'lively' && !!onTap}>
      <MascotArt profile={profile} pose={pop ? 'jump' : pose} />
    </span>
  );
  // A home is an in-flow sizing reference for the single travelling character.
  // It doubles as the inline illustration when the traveller is hidden.
  if (home && profile.motion !== 'hidden')
    return <span aria-hidden className="companion" data-perch={pose} />;
  return onTap ? (
    <button
      type="button"
      className="companion"
      aria-label={title || profile.name}
      onClick={() => {
        setPop(true);
        onTap();
      }}
    >
      {graphic}
    </button>
  ) : (
    <span className="companion" role="img" aria-label={profile.name}>
      {graphic}
    </span>
  );
}
