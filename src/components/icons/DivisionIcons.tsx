'use client';

import React from 'react';
import { GearRarity, GearSlot, PrototypeAugmentId, WeaponCategory } from '@/types/build';
import { BrandEmblem } from './BrandEmblems';
import { ExoticWeaponEmblem } from './ExoticWeaponEmblems';
import { useIconAsset } from './IconAssetContext';

export { BrandEmblem };

interface IconProps {
  className?: string;
}

function MaskedPngIcon({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  return (
    <span
      role="img"
      aria-label={alt}
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
      }}
    />
  );
}

/* =========================================================
 * 1. GEAR SLOT ICONS (防具6部位シルエット)
 * ========================================================= */
export function GearSlotIcon({ slot, className = 'h-5 w-5' }: { slot: GearSlot; className?: string }) {
  const customSrc = useIconAsset(`slots/${slot}`);
  if (customSrc) {
    return <MaskedPngIcon src={customSrc} alt={slot} className={className} />;
  }
  switch (slot) {
    case 'mask':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M5 10c0-3.5 3-6 7-6s7 2.5 7 6v3c0 3.2-2.8 6-7 6s-7-2.8-7-6v-3z" />
          <path d="M7.5 10.5h3.5v2H7.5zM13 10.5h3.5v2H13z" fill="currentColor" opacity="0.25" />
          <circle cx="9.2" cy="15.5" r="1.6" />
          <circle cx="14.8" cy="15.5" r="1.6" />
          <path d="M10.8 15.5h2.4" />
        </svg>
      );
    case 'backpack':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M9 5V4a3 3 0 0 1 6 0v1" />
          <rect x="5" y="6" width="14" height="15" rx="3" />
          <path d="M5 12h14" />
          <rect x="8" y="14.5" width="8" height="4" rx="1" fill="currentColor" opacity="0.2" />
          <path d="M9 9h6" />
        </svg>
      );
    case 'chest':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M7 4h3l2 2.5L14 4h3l2 4-2 2v10H7V10L5 8l2-4z" />
          <rect x="9" y="10" width="6" height="4.5" rx="0.8" fill="currentColor" opacity="0.22" />
          <path d="M8.5 17h7" />
        </svg>
      );
    case 'gloves':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M8 11V5.5a1 1 0 0 1 2 0V10" />
          <path d="M10 10V4.5a1 1 0 0 1 2 0V10" />
          <path d="M12 10V5.2a1 1 0 0 1 2 0V10" />
          <path d="M14 10V6.8a1 1 0 0 1 2 0V13c0 3.5-2 6-5.5 6H9.5c-2.5 0-4.2-1.8-4.5-4.2L4.2 11a1.1 1.1 0 0 1 2-.5L8 12.5" />
          <path d="M7.5 16h8" opacity="0.5" />
        </svg>
      );
    case 'holster':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M4 6h16" />
          <path d="M8 6v3l-1.5 9.5A1.5 1.5 0 0 0 8 20h4.2a2 2 0 0 0 1.9-1.4L16 12l2-2V6" />
          <path d="M7 13h8" opacity="0.55" />
          <circle cx="11.5" cy="9.5" r="1" fill="currentColor" />
        </svg>
      );
    case 'kneepads':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M4 8.5h3M17 8.5h3M4 15.5h3M17 15.5h3" />
          <path d="M7.5 6.5c0-1.4 1.8-2.5 4.5-2.5s4.5 1.1 4.5 2.5v11c0 1.4-1.8 2.5-4.5 2.5s-4.5-1.1-4.5-2.5v-11z" />
          <path d="M9.5 9h5v6h-5z" fill="currentColor" opacity="0.22" />
        </svg>
      );
  }
}

/* =========================================================
 * 2. WEAPON CATEGORY ICONS (武器カテゴリー7種シルエット)
 * ========================================================= */
export function WeaponCategoryIcon({
  category,
  weaponId,
  className = 'h-5 w-8',
}: {
  category: WeaponCategory;
  weaponId?: string;
  className?: string;
}) {
  const weaponSrc = useIconAsset(weaponId ? `weapons/${weaponId}` : '');
  const catSrc = useIconAsset(`weapons/${category}`);
  if (weaponSrc) {
    return <MaskedPngIcon src={weaponSrc} alt={weaponId || category} className={className} />;
  }
  if (weaponId) {
    const exoticSvg = ExoticWeaponEmblem({ weaponId, className });
    if (exoticSvg) return exoticSvg;
  }
  if (catSrc) {
    return <MaskedPngIcon src={catSrc} alt={weaponId || category} className={className} />;
  }
  switch (category) {
    case 'ar':
      return (
        <svg viewBox="0 0 36 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M2 7h4l1.5 1.2H24l1.5-1h7.5v1.6h-6.5l-1 1.2H18l1 5h-2.3l-1-4.5h-2.5l-1 3.8H10l.8-3.8H7.5L4 12H2V7z" fill="currentColor" fillOpacity="0.18" />
          <path d="M13 6h6" />
          <path d="M31 6.2v1" />
        </svg>
      );
    case 'smg':
      return (
        <svg viewBox="0 0 36 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M5 7h19v1.2h5v1.6h-5V11h-3.5l-.8 5.2H17.5l.8-5.2h-4.5l-1 4.2h-2.4l1-4.2H7.5L5 12V7z" fill="currentColor" fillOpacity="0.18" />
          <path d="M12 5.5h5" />
        </svg>
      );
    case 'shotgun':
      return (
        <svg viewBox="0 0 36 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M2 12l4-3.2h27v1.8H24v1.6h-8l-2 1.2H8.5L5 14.5H2V12z" fill="currentColor" fillOpacity="0.18" />
          <path d="M18 11.5h7" strokeWidth="2.2" />
        </svg>
      );
    case 'lmg':
      return (
        <svg viewBox="0 0 36 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M2 7h5l1.5 1H26v1h7.5v1.5H26l-1 1h-3v4h-6.5v-4H11l-1 3.5H7.8l1-3.5H6L3 13H2V7z" fill="currentColor" fillOpacity="0.18" />
          <path d="M26 11.5l3 4.5M26 11.5l-1 4.5" />
          <rect x="15.5" y="11.5" width="6.5" height="4" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );
    case 'rifle':
      return (
        <svg viewBox="0 0 36 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M2 11.5l4.5-2.5H26v-.8h8v1.6h-8.5l-1.2 1.2h-6.5l-.4 3h-2.2l.4-3H11l-4 2.5H2v-2z" fill="currentColor" fillOpacity="0.18" />
          <path d="M13 7.2h6" />
        </svg>
      );
    case 'mmr':
      return (
        <svg viewBox="0 0 36 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M1.5 11l5-2H24v-.6h10.5v1.4H24l-1.5 1.2h-5.5l-.5 3.5h-2l.5-3.5h-4l-4.5 2.5h-5V11z" fill="currentColor" fillOpacity="0.18" />
          <rect x="11" y="4.8" width="9.5" height="2.4" rx="1" fill="currentColor" fillOpacity="0.35" />
          <path d="M13 7.2v1.8M18.5 7.2v1.8" />
        </svg>
      );
    case 'pistol':
      return (
        <svg viewBox="0 0 36 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M8 6h18v3.2h-8.5l-1 1.8h-2.5l-1.5 4.8H9.2l1.8-6.6H8V6z" fill="currentColor" fillOpacity="0.22" />
          <path d="M15.5 9.2c0 1.4.8 2.2 2 2.2" />
        </svg>
      );
  }
}

/* =========================================================
 * 3. SPECIALIZATION EMBLEMS (スペシャリゼーション6種)
 * ========================================================= */
export function SpecializationIcon({ specId, className = 'h-6 w-6' }: { specId: string; className?: string }) {
  const customSrc = useIconAsset(`specs/${specId}`);
  if (customSrc) {
    return (
      <MaskedPngIcon
        src={customSrc}
        alt={specId}
        className={`${className} drop-shadow-[0_0_6px_rgba(255,107,0,0.45)]`}
      />
    );
  }
  switch (specId) {
    case 'gunner':
      // Bold stencil rotary minigun + crossed ammo belts (matches official spec emblem style)
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <circle cx="16" cy="16" r="12.5" stroke="currentColor" strokeWidth="2.2" strokeDasharray="16 3" />
          <circle cx="16" cy="16" r="8.2" fill="currentColor" fillOpacity="0.88" />
          <circle cx="16" cy="16" r="2" fill="#0d1118" />
          <circle cx="16" cy="11" r="1.8" fill="#0d1118" />
          <circle cx="20.3" cy="13.5" r="1.8" fill="#0d1118" />
          <circle cx="20.3" cy="18.5" r="1.8" fill="#0d1118" />
          <circle cx="16" cy="21" r="1.8" fill="#0d1118" />
          <circle cx="11.7" cy="18.5" r="1.8" fill="#0d1118" />
          <circle cx="11.7" cy="13.5" r="1.8" fill="#0d1118" />
          <path d="M5 25l4-3M27 25l-4-3M5 7l4 3M27 7l-4 3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'technician':
      // Bold stencil P-017 multi-missile launcher + target lock hex
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2.5 28,9.2 28,22.8 16,29.5 4,22.8 4,9.2" stroke="currentColor" strokeWidth="2.1" fill="currentColor" fillOpacity="0.12" />
          <path d="M16 6.5l4.2 6.5h-2.2v8.5h-4V13h-2.2L16 6.5z" fill="currentColor" />
          <path d="M9.5 14l2.5 3.5v4.5H9.5V14zM22.5 14l-2.5 3.5v4.5h2.5V14z" fill="currentColor" fillOpacity="0.85" />
          <path d="M11 24.5h10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'firewall':
      // Bold stencil scorched Striker Shield + roaring flame
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M16 2.5L27 7v9.5c0 6.5-4.5 11-11 13.2C9.5 27.5 5 23 5 16.5V7l11-4.5z" stroke="currentColor" strokeWidth="2.1" fill="currentColor" fillOpacity="0.12" />
          <path d="M16.8 6.8c2.8 3.2 5 5.8 5 9.2 0 3.5-2.6 6.3-5.8 6.3s-5.8-2.8-5.8-6.3c0-1.9.9-3.9 2.3-5.5.2 1.8 1.2 2.7 2 2.7.2-2.6.8-4.5 2.3-6.4z" fill="currentColor" />
          <path d="M16 14.5c1.3 1.4 2.1 2.7 2.1 4.1a2.1 2.1 0 0 1-4.2 0c0-1.4.8-2.7 2.1-4.1z" fill="#0d1118" />
        </svg>
      );
    case 'sharpshooter':
      // Tactical sniper reticle
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className={className}>
          <circle cx="12" cy="12" r="7.5" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" fillOpacity="0.35" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
          <path d="M9 12h1.5M13.5 12H15M12 9v1.5M12 13.5V15" />
        </svg>
      );
    case 'demolitionist':
      // Blast starburst / grenade
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="12,2.5 14.4,8.2 20.5,6.8 16.4,11.6 21,16.5 14.8,15.8 12,21.5 9.2,15.8 3,16.5 7.6,11.6 3.5,6.8 9.6,8.2" fill="currentColor" fillOpacity="0.18" />
          <circle cx="12" cy="12" r="2.4" fill="currentColor" />
        </svg>
      );
    case 'survivalist':
      // Crossbow
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M5 10.5C7 6.5 17 6.5 19 10.5" />
          <path d="M5 10.5L12 15l7-4.5" opacity="0.6" />
          <path d="M12 3.5v17" />
          <path d="M9.5 6L12 3.5 14.5 6" />
          <path d="M9.5 18.5h5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" fill="currentColor" />
        </svg>
      );
  }
}

/* =========================================================
 * 4. SKILL FAMILY ICONS (スキル系統アイコン)
 * ========================================================= */
export function SkillIcon({
  familyEn,
  skillId,
  className = 'h-6 w-6',
}: {
  familyEn: string;
  skillId?: string;
  className?: string;
}) {
  const customSrc = useIconAsset(skillId ? `skills/${skillId}` : '');
  if (customSrc) {
    return <MaskedPngIcon src={customSrc} alt={skillId || familyEn} className={className} />;
  }
  switch (familyEn) {
    case 'Ballistic Shield':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M6 4h12l1.5 3v8.5L12 21 4.5 15.5V7L6 4z" fill="currentColor" fillOpacity="0.16" />
          <rect x="8" y="8" width="8" height="2.6" rx="0.6" fill="currentColor" fillOpacity="0.55" />
          <path d="M12 13v4.5" />
        </svg>
      );
    case 'Hive':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="12,4 18,7.5 18,14.5 12,18 6,14.5 6,7.5" fill="currentColor" fillOpacity="0.18" />
          <circle cx="12" cy="11" r="2.2" fill="currentColor" />
          <path d="M6 19.5h12" />
          <circle cx="5" cy="5" r="1" fill="currentColor" />
          <circle cx="19.5" cy="5.5" r="1" fill="currentColor" />
          <circle cx="20.5" cy="12" r="0.9" fill="currentColor" />
        </svg>
      );
    case 'Turret':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="6" y="6.5" width="9.5" height="6" rx="1.2" fill="currentColor" fillOpacity="0.2" />
          <path d="M15.5 8.5H21M15.5 10.8H19.5" />
          <path d="M10.5 12.5v3.5M10.5 16l-5 4.5M10.5 16l5 4.5M10.5 16v4.5" />
        </svg>
      );
    case 'Drone':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M4 8.5h6M14 8.5h6" />
          <path d="M7 8.5v2.5M17 8.5v2.5" />
          <path d="M6 11h12l-2 4.5H8L6 11z" fill="currentColor" fillOpacity="0.2" />
          <circle cx="12" cy="13.2" r="1.3" fill="currentColor" />
          <path d="M10 15.5l-1 3M14 15.5l1 3" />
        </svg>
      );
    case 'Pulse':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={className}>
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          <path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4" />
          <path d="M4.8 4.8a10.2 10.2 0 0 0 0 14.4M19.2 4.8a10.2 10.2 0 0 1 0 14.4" opacity="0.6" />
        </svg>
      );
    case 'Chem Launcher':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M9.5 4h5M10.5 4v4.5L6 17a2.2 2.2 0 0 0 2 3h8a2.2 2.2 0 0 0 2-3l-4.5-8.5V4" fill="currentColor" fillOpacity="0.16" />
          <path d="M7.8 14h8.4" />
          <circle cx="10.5" cy="16.8" r="0.9" fill="currentColor" />
          <circle cx="13.8" cy="16.2" r="0.7" fill="currentColor" />
        </svg>
      );
    case 'Decoy':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="12" cy="6.5" r="2.5" fill="currentColor" fillOpacity="0.25" />
          <path d="M7.5 17.5v-4.2A3.3 3.3 0 0 1 10.8 10h2.4a3.3 3.3 0 0 1 3.3 3.3v4.2" strokeDasharray="2 1.8" />
          <path d="M5 20h14" />
          <path d="M9 17.5l3 2.5 3-2.5" opacity="0.6" />
        </svg>
      );
    case 'Sticky Bomb':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="12" cy="12" r="6.5" fill="currentColor" fillOpacity="0.18" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21" />
          <path d="M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" opacity="0.65" />
        </svg>
      );
    case 'Smart Cover':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M4 18V10l8-5 8 5v8" fill="currentColor" fillOpacity="0.16" />
          <path d="M4 18h16" />
          <path d="M8.5 14.5l3.5-3 3.5 3" />
          <circle cx="12" cy="9" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'Seeker Mine':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="12" cy="13" r="6.5" fill="currentColor" fillOpacity="0.18" />
          <path d="M12 6.5v13M8.5 8.5c2 3 2 6 0 9M15.5 8.5c-2 3-2 6 0 9" opacity="0.75" />
          <circle cx="12" cy="13" r="1.8" fill="currentColor" stroke="none" />
          <path d="M9 4.5l3-1.5 3 1.5" />
        </svg>
      );
    case 'Firefly':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 4l8 8-8 8-8-8 8-8z" fill="currentColor" fillOpacity="0.16" />
          <path d="M4 12h6M14 12h6M12 4v6M12 14v6" opacity="0.65" />
          <circle cx="12" cy="12" r="2.5" fill="currentColor" />
        </svg>
      );
    case 'Trap':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="12,5 19,9 19,17 12,21 5,17 5,9" fill="currentColor" fillOpacity="0.18" />
          <path d="M12 5v16M5 9l14 8M19 9L5 17" opacity="0.6" />
          <circle cx="12" cy="13" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" fill="currentColor" fillOpacity="0.15" />
          <circle cx="12" cy="12" r="2.5" fill="currentColor" />
        </svg>
      );
  }
}

/* =========================================================
 * 5. GEAR SET EMBLEMS (ギアセット紋章)
 * ========================================================= */

export function GearSetEmblem({ setId, className = 'h-7 w-7' }: { setId: string; className?: string }) {
  const customSrc = useIconAsset(`gearsets/${setId}`);
  if (customSrc) {
    return <MaskedPngIcon src={customSrc} alt={setId} className={className} />;
  }
  switch (setId) {
    case 'striker':
      // Triple upward chevrons in hex frame
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M8.5 11.5L14 7l5.5 4.5" />
          <path d="M8.5 16L14 11.5l5.5 4.5" />
          <path d="M8.5 20.5L14 16l5.5 4.5" />
        </svg>
      );
    case 'hunters_fury':
      // Crossed hunter hatchets
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M8 20L20 8M20 20L8 8" />
          <path d="M16 7.5c2 0 4 1.2 4.5 3.5l-3.5 1" fill="currentColor" fillOpacity="0.4" />
          <path d="M12 7.5c-2 0-4 1.2-4.5 3.5l3.5 1" fill="currentColor" fillOpacity="0.4" />
        </svg>
      );
    case 'heartbreaker':
      // Heart + ECG pulse
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M14 21.5s-6.5-4.1-6.5-8.5a3.6 3.6 0 0 1 6.5-2.1A3.6 3.6 0 0 1 20.5 13c0 4.4-6.5 8.5-6.5 8.5z" fill="currentColor" fillOpacity="0.22" />
          <path d="M8.5 13.5h2.5l1.3-2.5 2 5 1.5-2.5h3.7" />
        </svg>
      );
    case 'hotshot':
      // Precision crosshair + bullet flame
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <circle cx="14" cy="14" r="5.5" />
          <circle cx="14" cy="14" r="1.8" fill="currentColor" />
          <path d="M14 6v3M14 19v3M6 14h3M19 14h3" />
        </svg>
      );
    case 'negotiators':
      // Triple connected diamonds (mark propagation)
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <polygon points="14,7 17,10.5 14,14 11,10.5" fill="currentColor" fillOpacity="0.45" />
          <polygon points="9.5,14.5 12.2,17.5 9.5,20.5 6.8,17.5" fill="currentColor" fillOpacity="0.3" />
          <polygon points="18.5,14.5 21.2,17.5 18.5,20.5 15.8,17.5" fill="currentColor" fillOpacity="0.3" />
          <path d="M12.5 13L10.5 15.5M15.5 13l2 2.5" />
        </svg>
      );
    case 'umbra':
      // Crescent eclipse shadow/light
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <circle cx="14" cy="14" r="6" />
          <path d="M14 8a6 6 0 0 1 0 12 4.2 4.2 0 0 0 0-12z" fill="currentColor" fillOpacity="0.65" />
        </svg>
      );
    case 'eclipse':
      // Bio-contagion radiating rings
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <circle cx="14" cy="14" r="2.2" fill="currentColor" />
          <circle cx="14" cy="9" r="2.6" />
          <circle cx="9.8" cy="16.5" r="2.6" />
          <circle cx="18.2" cy="16.5" r="2.6" />
        </svg>
      );
    case 'future_initiative':
      // Tactical medical cross + orbit
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M14 8v12M8 14h12" strokeWidth="3.2" />
        </svg>
      );
    case 'foundry':
      // Fortress shield + hammer bar
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M14 6.5l6 2.5v5c0 3.5-2.5 6-6 7.5-3.5-1.5-6-4-6-7.5V9l6-2.5z" fill="currentColor" fillOpacity="0.28" />
          <path d="M11 13h6M14 10v6" />
        </svg>
      );
    case 'field_general':
      // Command stars + tactical shield
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.16" />
          <polygon points="14,6.5 15.8,11 20.5,11.3 16.8,14.3 18,19 14,16.4 10,19 11.2,14.3 7.5,11.3 12.2,11" fill="currentColor" fillOpacity="0.45" />
          <path d="M8 21h12" />
        </svg>
      );
    case 'tipping_scales':
      // Balance scales + heavy bullet weight
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.16" />
          <path d="M14 7v13M9.5 20h9M7.5 11.5l13-2" />
          <path d="M7.5 11.5l-2 4h4l-2-4zM20.5 9.5l-2 4h4l-2-4z" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );
    case 'refactor':
      // Recycling/feedback energy arrows + medical diamond
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.16" />
          <path d="M9 11a5.5 5.5 0 0 1 9.5-1.5M19 17a5.5 5.5 0 0 1-9.5 1.5" />
          <path d="M18.5 7v3h-3M9.5 21v-3h3" />
          <path d="M14 11.5v5M11.5 14h5" />
        </svg>
      );
    case 'apex_protocol':
      // Twin apex triangles (gun + skill synergy)
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.16" />
          <polygon points="14,6.5 21,19.5 7,19.5" fill="currentColor" fillOpacity="0.22" />
          <polygon points="14,11 17.5,17.5 10.5,17.5" fill="currentColor" fillOpacity="0.55" />
        </svg>
      );
    case 'aegis':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M14 6l7 2.8v5.5c0 4-3 6.8-7 8.2-4-1.4-7-4.2-7-8.2V8.8L14 6z" fill="currentColor" fillOpacity="0.3" />
          <circle cx="14" cy="13.5" r="2.5" fill="currentColor" />
        </svg>
      );
    case 'ongoing':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M14 7c3 4 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5 5-9z" fill="currentColor" fillOpacity="0.4" />
          <path d="M11 16h6" />
        </svg>
      );
    case 'true_patriot':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <polygon points="14,6.5 16,11.5 21,11.8 17,15 18.2,20 14,17.2 9.8,20 11,15 7,11.8 12,11.5" fill="currentColor" fillOpacity="0.55" />
        </svg>
      );
    case 'breaking_point':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M8 14h4l2-5 2 10 2-5h4" />
        </svg>
      );
    case 'hard_wired':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M9 9h4v4H9zM15 15h4v4h-4z" fill="currentColor" fillOpacity="0.45" />
          <path d="M13 11h4v4M11 13v4h4" />
        </svg>
      );
    case 'concentrated_company':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <circle cx="14" cy="14" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="9.5" cy="10" r="1.8" />
          <circle cx="18.5" cy="10" r="1.8" />
          <circle cx="14" cy="19.5" r="1.8" />
          <path d="M10.8 11.2L13 13M17.2 11.2L15 13M14 17.7V16" />
        </svg>
      );
    case 'tip_of_the_spear':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M14 6l5 8-5 8-5-8 5-8z" fill="currentColor" fillOpacity="0.35" />
          <path d="M14 6v16" />
        </svg>
      );
    case 'aces_eights':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M14 7c-2.5 3.5-5.5 5-5.5 8a3 3 0 0 0 5.5 1.6A3 3 0 0 0 19.5 15c0-3-3-4.5-5.5-8z" fill="currentColor" fillOpacity="0.55" />
          <path d="M14 17v4M11.5 21h5" />
        </svg>
      );
    case 'system_corruption':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M8 10h9M11 14h9M8 18h7" strokeWidth="2.2" />
          <path d="M19 10h1M8 14h1M17 18h3" />
        </svg>
      );
    case 'rigger':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <circle cx="14" cy="14" r="5" strokeDasharray="3 2" />
          <circle cx="14" cy="14" r="2" fill="currentColor" stroke="none" />
          <path d="M14 6v3M14 19v3" />
        </svg>
      );
    case 'cavalier':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M10 19l1-7 4-4 4 3-2 3 2 5h-9z" fill="currentColor" fillOpacity="0.38" />
        </svg>
      );
    case 'ortiz_exuro':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M14 7c3 3 5 5.2 5 8a5 5 0 0 1-10 0c0-1.8.8-3.3 2-4.8.4 1.4 1.3 2 2 2 .2-2 .7-3.6 1-5.2z" fill="currentColor" fillOpacity="0.65" />
        </svg>
      );
    case 'virtuoso':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <path d="M9 19V11l10-3v8" />
          <circle cx="8" cy="19" r="1.8" fill="currentColor" />
          <circle cx="18" cy="16" r="1.8" fill="currentColor" />
        </svg>
      );
    case 'measured_assembly':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <rect x="8" y="8" width="12" height="12" rx="1.5" fill="currentColor" fillOpacity="0.22" />
          <path d="M8 14h12M14 8v12" />
        </svg>
      );
    case 'core_strength':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <circle cx="14" cy="10" r="2.3" fill="currentColor" fillOpacity="0.7" />
          <circle cx="10" cy="17.5" r="2.3" fill="currentColor" fillOpacity="0.7" />
          <circle cx="18" cy="17.5" r="2.3" fill="currentColor" fillOpacity="0.7" />
        </svg>
      );
    case 'ortiz_reficere':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <circle cx="14" cy="14" r="6" fill="currentColor" fillOpacity="0.2" />
          <path d="M14 10v8M10 14h8" strokeWidth="2.4" />
        </svg>
      );
    case 'ember_engine':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.14" />
          <polygon points="14,6.5 18.5,14 14,21.5 9.5,14" fill="currentColor" fillOpacity="0.45" />
          <path d="M7 14h3M18 14h3" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="currentColor" fillOpacity="0.18" />
          <circle cx="14" cy="14" r="3.5" fill="currentColor" />
        </svg>
      );
  }
}

/* =========================================================
 * 5. EXOTIC EMBLEMS (エキゾチック防具専用紋章)
 *    BrandEmblem is imported from ./BrandEmblems.tsx
 * ========================================================= */

export function ExoticEmblem({ exoticId, className = 'h-7 w-7' }: { exoticId: string; className?: string }) {
  const customSrc = useIconAsset(`exotics/${exoticId}`);
  if (customSrc) {
    return <MaskedPngIcon src={customSrc} alt={exoticId} className={className} />;
  }
  switch (exoticId) {
    case 'ninjabike_bp':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <polygon points="16,2 30,16 16,30 2,16" fill="currentColor" fillOpacity="0.16" />
          <path d="M16 6.5l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5 2.5-7z" fill="currentColor" fillOpacity="0.85" />
          <circle cx="16" cy="16" r="2" fill="#0d1118" stroke="none" />
        </svg>
      );
    case 'memento':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <circle cx="16" cy="16" r="6.2" strokeDasharray="3.5 1.8" />
          <circle cx="16" cy="9.8" r="2.2" fill="#f87171" stroke="none" />
          <circle cx="10.6" cy="19.2" r="2.2" fill="#38bdf8" stroke="none" />
          <circle cx="21.4" cy="19.2" r="2.2" fill="#fbbf24" stroke="none" />
        </svg>
      );
    case 'coyotes_mask':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M9 10l3.2 4h7.6L23 10l-1.5 10L16 24.5 10.5 20 9 10z" fill="currentColor" fillOpacity="0.8" />
          <path d="M12.5 16l2 1-2 .8zM19.5 16l-2 1 2 .8z" fill="#0d1118" stroke="none" />
        </svg>
      );
    case 'beacon':
      // Radiant tactical beacon lighthouse/aura waves
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <circle cx="16" cy="16" r="3" fill="currentColor" />
          <circle cx="16" cy="16" r="6.5" strokeDasharray="5 2.5" />
          <path d="M16 5.5v3M16 23.5v3M5.5 16h3M23.5 16h3" />
        </svg>
      );
    case 'forward_observer':
      // Recon targeting optic + strike laser chevron
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M8.5 16c2.2-3.8 12.8-3.8 15 0-2.2 3.8-12.8 3.8-15 0z" fill="currentColor" fillOpacity="0.3" />
          <circle cx="16" cy="16" r="2.6" fill="currentColor" />
          <path d="M16 7v4M16 21v4" />
        </svg>
      );
    case 'waveform':
      // Alternating AC sine wave
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M7 16c2-6 4.5-6 6.5 0s4.5 6 6.5 0 4-6 5-3" />
          <path d="M7 19.5h18" opacity="0.35" strokeWidth="1.2" />
        </svg>
      );
    case 'catharsis':
      // Respirator cloud & healing core
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <circle cx="16" cy="15" r="6" fill="currentColor" fillOpacity="0.28" />
          <path d="M16 11.5v7M12.5 15h7" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="11" cy="21" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="21" cy="21" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'vile':
      // Toxic biohazard mask trefoil
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <circle cx="16" cy="11.5" r="3.4" />
          <circle cx="11.8" cy="18.8" r="3.4" />
          <circle cx="20.2" cy="18.8" r="3.4" />
          <circle cx="16" cy="16" r="2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'tardigrade':
      // Heavy interlocking armor plates
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M16 7l7 3v6.5c0 4-3 7-7 8.5-4-1.5-7-4.5-7-8.5V10l7-3z" fill="currentColor" fillOpacity="0.35" />
          <path d="M10.5 14h11M11 18h10" strokeWidth="2" />
        </svg>
      );
    case 'btsu_gloves':
      // Black Tusk overclocked lightning hand
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M18 7l-7.5 10h5.5l-2 8 7.5-10H16l2-8z" fill="currentColor" fillOpacity="0.85" />
        </svg>
      );
    case 'centurions_scabbard':
      // Standard Issue: twin weapon swap arrows + Roman crest
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M9 12h13l-3-3M23 20H10l3 3" />
          <circle cx="16" cy="16" r="2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'sawyers_kneepads':
      // Stand Your Ground: anchored shield wall + blast deflection
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M8 22h16M16 9v13M11 14l5-5 5 5" />
          <path d="M10 22l2-4h8l2 4" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );
    case 'tinkerer':
      // Abstraction: interlocking dual gears / dual talent link
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <circle cx="12.5" cy="14" r="4" fill="currentColor" fillOpacity="0.3" />
          <circle cx="19.5" cy="18" r="4" fill="currentColor" fillOpacity="0.3" />
          <circle cx="12.5" cy="14" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="19.5" cy="18" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'catalyst':
      // Catalyst: chemical reaction flask + chain sparks
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M13 8h6M14 8v5l-4.5 8.5A1.5 1.5 0 0 0 10.8 23.5h10.4a1.5 1.5 0 0 0 1.3-2L18 13V8" fill="currentColor" fillOpacity="0.28" />
          <path d="M12 18h8" />
        </svg>
      );
    case 'overdog':
      // Overdog: apex fang crown
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M8 20l2-9 6 4 6-4 2 9H8z" fill="currentColor" fillOpacity="0.55" />
          <path d="M10 23h12" strokeWidth="2" />
        </svg>
      );
    case 'exodus_gloves':
      // Smokescreen: billowing tactical smoke plume
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M10 21h12a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6-1.5A4 4 0 0 0 10 21z" fill="currentColor" fillOpacity="0.38" />
          <path d="M13 24h6" opacity="0.7" />
        </svg>
      );
    case 'nimble_holster':
      // Tactical Advance: cover-to-cover sprint chevrons + repair cross
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M8 16l4-4M8 16l4 4M14 16l4-4M14 16l4 4" />
          <path d="M22 12v8M18 16h8" opacity="0.9" />
        </svg>
      );
    case 'dodge_city':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <polygon points="16,7 18.5,13 24.5,13.3 19.8,17.2 21.3,23 16,19.6 10.7,23 12.2,17.2 7.5,13.3 13.5,13" fill="currentColor" fillOpacity="0.55" />
        </svg>
      );
    case 'investor':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <rect x="8.5" y="10" width="4" height="12" rx="1" fill="currentColor" fillOpacity="0.55" />
          <rect x="14" y="10" width="4" height="12" rx="1" fill="currentColor" fillOpacity="0.55" />
          <rect x="19.5" y="10" width="4" height="12" rx="1" fill="currentColor" fillOpacity="0.55" />
        </svg>
      );
    case 'acostas_go_bag':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <rect x="10" y="10" width="12" height="13" rx="2.5" fill="currentColor" fillOpacity="0.28" />
          <path d="M13 10V8.5a3 3 0 0 1 6 0V10M13 16h6M16 13v6" />
        </svg>
      );
    case 'saru':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <circle cx="16" cy="16" r="6.5" fill="currentColor" fillOpacity="0.25" />
          <path d="M19 10.5a6 6 0 1 0 0 11 4.6 4.6 0 0 1 0-11z" fill="currentColor" fillOpacity="0.8" />
        </svg>
      );
    case 'harrier_pride':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M9 12l7-4 7 4M9 20l7 4 7-4M16 8v16" />
          <circle cx="16" cy="16" r="2.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'birdies_quick_fix':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M16 9v14M9 16h14" strokeWidth="3" />
          <circle cx="16" cy="16" r="7.5" strokeDasharray="4 2.5" />
        </svg>
      );
    case 'iron_will':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <circle cx="16" cy="16" r="6.5" />
          <polygon points="16,10.5 19.5,16 16,21.5 12.5,16" fill="currentColor" fillOpacity="0.7" />
        </svg>
      );
    case 'collector':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <polygon points="16,7 18.5,12.5 24,11.5 20,16 24,20.5 18.5,19.5 16,25 13.5,19.5 8,20.5 12,16 8,11.5 13.5,12.5" fill="currentColor" fillOpacity="0.45" />
        </svg>
      );
    case 'provocator':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M9 11l7 4 7-4v8l-7 4-7-4v-8z" fill="currentColor" fillOpacity="0.32" />
          <path d="M16 15v8" />
        </svg>
      );
    case 'ridgeways_pride':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M16 8c3.5 4.5 6 7.5 6 10.5a6 6 0 0 1-12 0c0-3 2.5-6 6-10.5z" fill="currentColor" fillOpacity="0.45" />
          <path d="M16 14v6M13 17h6" strokeWidth="2.1" />
        </svg>
      );
    case 'bloody_knuckles':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <rect x="9" y="12" width="14" height="9" rx="2.5" fill="currentColor" fillOpacity="0.35" />
          <path d="M12.5 12v4M16 12v4M19.5 12v4" />
        </svg>
      );
    case 'rugged_gauntlets':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M10 19V11h3v6m0-7h3v7m0-6h3v6m0-4h3v7c0 3-2 5-6 5h-2c-2.5 0-4-1.5-4-4z" fill="currentColor" fillOpacity="0.3" />
        </svg>
      );
    case 'load_for_bear':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M10 21l3-11M16 22V9M22 21l-3-11" strokeWidth="2.4" />
        </svg>
      );
    case 'imperial_dynasty':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M16 7c3.2 3.5 5.5 6 5.5 9.5a5.5 5.5 0 0 1-11 0c0-2 1-4 2.3-5.6.4 1.6 1.4 2.4 2.2 2.4.2-2.2.6-4.2 1-6.3z" fill="currentColor" fillOpacity="0.72" />
        </svg>
      );
    case 'shocker_punch':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M18 7l-6.5 9.5h5L14 25l6.5-9.5h-5L18 7z" fill="currentColor" fillOpacity="0.82" />
          <circle cx="16" cy="16" r="8" strokeDasharray="3 3" opacity="0.55" />
        </svg>
      );
    case 'acostas_kneepads':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M9 12l5 4-5 4M15 12l5 4-5 4M21 12l3 4-3 4" />
        </svg>
      );
    case 'ninjabike_kneepads':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M8 21l4-9h6l5 9" />
          <path d="M14 9l4 3-4 3" />
        </svg>
      );
    case 'blacklister':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M10 11h12M10 16h12M10 21h8" />
          <path d="M9 22L23 10" strokeWidth="2.1" />
        </svg>
      );
    case 'nurses_kneepads':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="currentColor" fillOpacity="0.16" />
          <path d="M16 9l6 2.5v4.5c0 3.5-2.5 6-6 7.5-3.5-1.5-6-4-6-7.5v-4.5L16 9z" fill="currentColor" fillOpacity="0.26" />
          <path d="M16 12.5v6M13 15.5h6" strokeWidth="2.2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <polygon points="16,2 30,16 16,30 2,16" fill="currentColor" fillOpacity="0.18" />
          <polygon points="16,7 18.8,13.2 25,16 18.8,18.8 16,25 13.2,18.8 7,16 13.2,13.2" fill="currentColor" fillOpacity="0.55" />
        </svg>
      );
  }
}

/** Unified emblem renderer for any equipped gear item */
export function GearItemEmblem({
  rarity,
  itemId,
  className = 'h-8 w-8',
}: {
  rarity: GearRarity;
  itemId: string;
  className?: string;
}) {
  if (rarity === 'exotic') {
    return <ExoticEmblem exoticId={itemId} className={`${className} text-orange-400`} />;
  }
  if (rarity === 'gearset') {
    return <GearSetEmblem setId={itemId} className={`${className} text-emerald-400`} />;
  }
  if (rarity === 'named') {
    return <BrandEmblem brandId={itemId} className={`${className} text-yellow-300`} />;
  }
  return <BrandEmblem brandId={itemId} className={`${className} text-amber-300`} />;
}

export function ShdPhoenixLogo({ className = 'h-6 w-6' }: IconProps) {
  const phoenixSrc = useIconAsset('logo/smoke_phoenix');
  if (phoenixSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={phoenixSrc}
        alt="SHD Phoenix"
        className="h-full w-full object-cover"
      />
    );
  }
  return (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="14" cy="14" r="11" strokeDasharray="14 3 6 3" />
      <circle cx="14" cy="14" r="6.8" opacity="0.65" />
      <path d="M14 7.5l2.8 4.2L20 10.5l-2.8 5.2L14 19.5l-3.2-3.8L8 10.5l3.2 1.2L14 7.5z" fill="currentColor" fillOpacity="0.45" />
    </svg>
  );
}

export function PrototypeEmblem({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="currentColor" fillOpacity="0.2" />
      <polygon points="12,6.5 16.8,12 12,17.5 7.2,12" fill="currentColor" fillOpacity="0.55" />
      <circle cx="12" cy="12" r="1.5" fill="#ffffff" stroke="none" />
    </svg>
  );
}

export function GrenadeIcon({
  grenadeId,
  className = 'h-6 w-6',
}: {
  grenadeId?: string;
  className?: string;
}) {
  switch (grenadeId) {
    case 'riot_foam_grenade':
      // Foam canister with sticky splash rings
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M10 3h4v2.5h-4z" fill="currentColor" fillOpacity="0.4" />
          <rect x="6.5" y="7" width="11" height="13.5" rx="4.5" fill="currentColor" fillOpacity="0.18" />
          <circle cx="10.5" cy="13" r="1.8" fill="currentColor" fillOpacity="0.65" />
          <circle cx="14.2" cy="15.5" r="1.4" fill="currentColor" fillOpacity="0.65" />
          <circle cx="13.5" cy="11" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'emp_grenade':
      // EMP lightning pulse grenade
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M10 3h4v2.5h-4z" fill="currentColor" fillOpacity="0.4" />
          <rect x="6.5" y="7" width="11" height="13.5" rx="4.5" fill="currentColor" fillOpacity="0.18" />
          <path d="M13.2 9.5L9.8 14h2.5l-1.5 4.5 3.6-4.8h-2.5l1.3-4.2z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'cluster_grenade':
      // Multi-submunition cluster grenade
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M10 3h4v2h-4z" fill="currentColor" fillOpacity="0.4" />
          <circle cx="12" cy="10.5" r="3.2" fill="currentColor" fillOpacity="0.25" />
          <circle cx="8.5" cy="16.5" r="3.2" fill="currentColor" fillOpacity="0.25" />
          <circle cx="15.5" cy="16.5" r="3.2" fill="currentColor" fillOpacity="0.25" />
        </svg>
      );
    case 'flashbang_grenade':
      // Cylindrical stun canister with radiant flash burst
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M10 3h4v2.5h-4z" fill="currentColor" fillOpacity="0.4" />
          <rect x="7" y="6.5" width="10" height="14" rx="2" fill="currentColor" fillOpacity="0.18" />
          <polygon points="12,9.5 13.2,12.3 16,13.5 13.2,14.7 12,17.5 10.8,14.7 8,13.5 10.8,12.3" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'frag_grenade':
      // Fragmentation shrapnel grenade
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M10 3h4v2.5h-4z" fill="currentColor" fillOpacity="0.4" />
          <circle cx="12" cy="14" r="6.5" fill="currentColor" fillOpacity="0.18" />
          <path d="M12 7.5v13M5.5 14h13M7.5 9.5l9 9M16.5 9.5l-9 9" opacity="0.65" />
        </svg>
      );
    case 'incendiary_grenade':
      // Incendiary flame canister
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M10 3h4v2.5h-4z" fill="currentColor" fillOpacity="0.4" />
          <rect x="6.5" y="7" width="11" height="13.5" rx="3" fill="currentColor" fillOpacity="0.18" />
          <path d="M12 10c1.8 2 3 3.4 3 5.2a3 3 0 0 1-6 0c0-1.8 1.2-3.2 3-5.2z" fill="currentColor" fillOpacity="0.8" />
        </svg>
      );
    case 'concussion':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M10 3h4v2.5h-4z" fill="currentColor" fillOpacity="0.4" />
          <path d="M14 4h2.5c1.2 0 2 .9 2 2.2v3" />
          <circle cx="8" cy="4.8" r="1.5" />
          <rect x="6.5" y="7" width="11" height="13.5" rx="4.5" fill="currentColor" fillOpacity="0.18" />
          <path d="M7 11.5h10M7 15.5h10M12 7v13.5" opacity="0.7" />
        </svg>
      );
  }
}

/* =========================================================
 * 7. PROTOTYPE AUGMENT ICONS (全9種プロトタイプ・オーグメント)
 * ========================================================= */
export function PrototypeAugmentIcon({
  augmentId,
  className = 'h-5 w-5',
}: {
  augmentId: PrototypeAugmentId;
  className?: string;
}) {
  const customSrc = useIconAsset(`augments/${augmentId}`);
  if (customSrc) {
    return <MaskedPngIcon src={customSrc} alt={augmentId} className={className} />;
  }

  switch (augmentId) {
    case 'echo':
      // Twin echoing impact / double-strike chevrons & shockwaves
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="9.5" cy="12" r="4.5" fill="currentColor" fillOpacity="0.28" />
          <circle cx="14.8" cy="12" r="4.5" strokeDasharray="3 1.5" />
          <path d="M19.5 7.5a6.8 6.8 0 0 1 0 9" opacity="0.75" />
          <circle cx="9.5" cy="12" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'paradox':
      // Infinite ammo loop / magazine refill cycle
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M7.5 16.5C5 16.5 3.5 14.5 3.5 12S5 7.5 7.5 7.5c2.8 0 4.5 4.5 9 4.5 2.5 0 4 2 4 4.5S19 16.5 16.5 16.5c-2.8 0-4.5-4.5-9-4.5" />
          <path d="M16.5 7.5c2.5 0 4 2 4 4.5" opacity="0.55" />
          <path d="M16 5.5l2.5 2-2.5 2" />
          <path d="M8 14.5l-2.5 2 2.5 2" />
        </svg>
      );
    case 'amalgam':
      // Multi-status triad (spark + flame + contagion nodes)
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="12,2.5 20.5,7.2 20.5,16.8 12,21.5 3.5,16.8 3.5,7.2" fill="currentColor" fillOpacity="0.14" />
          <circle cx="12" cy="8.2" r="2.2" fill="currentColor" fillOpacity="0.75" />
          <circle cx="8.5" cy="14.8" r="2.2" fill="currentColor" fillOpacity="0.45" />
          <circle cx="15.5" cy="14.8" r="2.2" fill="currentColor" fillOpacity="0.45" />
          <path d="M12 10.4v2.2M10.4 13.7l1.6-1.1 1.6 1.1" />
        </svg>
      );
    case 'trapper':
      // Tactical snare jaws + extended duration lock
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M4.5 14.5C4.5 9.5 7.8 6 12 6s7.5 3.5 7.5 8.5" />
          <path d="M4.5 14.5l2.5-2.2 2.2 2.2L12 12l2.8 2.5 2.2-2.2 2.5 2.2" />
          <path d="M6 18.5h12" strokeWidth="2.1" />
          <circle cx="12" cy="9.5" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'quantum':
      // Quantum orbital phase-shield (70% damage immunity)
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
          <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(30 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-30 12 12)" />
          <ellipse cx="12" cy="12" rx="4" ry="9" opacity="0.65" />
          <circle cx="12" cy="12" r="2.4" fill="currentColor" />
        </svg>
      );
    case 'anomaly':
      // Skill energy healing cross inside hex
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="12,2.5 20.5,7.2 20.5,16.8 12,21.5 3.5,16.8 3.5,7.2" fill="currentColor" fillOpacity="0.16" />
          <path d="M12 7.5v9M7.5 12h9" strokeWidth="2.6" />
          <circle cx="12" cy="12" r="1.2" fill="#0d1118" stroke="none" />
        </svg>
      );
    case 'synesthesia':
      // High-speed lightning cooldown acceleration
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M4.5 12a7.5 7.5 0 1 1 2.2 5.3" />
          <path d="M4.5 16.5v-4.5h4.5" />
          <path d="M13.2 7.5L9.8 12.5h3l-1.5 4.2 3.8-5.2h-3l1.1-4z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'atomize':
      // Expanding grenade blast radius starburst
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="12" cy="12" r="8.5" strokeDasharray="3.5 2.2" opacity="0.7" />
          <polygon points="12,4.5 14,9.5 19.2,8.5 15.6,12.2 18.8,16.5 13.6,15.4 12,19.8 10.4,15.4 5.2,16.5 8.4,12.2 4.8,8.5 10,9.5" fill="currentColor" fillOpacity="0.45" />
          <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'entropy':
      // Armor-to-HP conversion shield & heartbeat
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 3l7.5 3v6c0 4.5-3.2 7.8-7.5 9-4.3-1.2-7.5-4.5-7.5-9V6L12 3z" fill="currentColor" fillOpacity="0.16" />
          <path d="M7.5 12.2h2.2l1.3-2.8 2 5.4 1.4-2.6h2.1" />
        </svg>
      );
  }
}
