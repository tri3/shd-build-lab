'use client';

import React from 'react';

/**
 * 100% original geometric tactical emblems for all 49 Exotic Weapons.
 * Used in Web-public mode (NEXT_PUBLIC_ICON_MODE=original) and whenever local PNGs are absent.
 */
export function ExoticWeaponEmblem({
  weaponId,
  className = 'h-5 w-5',
}: {
  weaponId: string;
  className?: string;
}): React.ReactElement | null {
  switch (weaponId) {
    // --- Exotic Assault Rifles ---
    case 'august':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="14" cy="14" r="9.5" opacity="0.55" />
          <path d="M14 2v5M14 21v5M2 14h5M21 14h5" />
          <polygon points="14,8.5 18.5,14 14,19.5 9.5,14" fill="currentColor" />
        </svg>
      );
    case 'st_elmos_engine':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="14" cy="14" r="10" strokeDasharray="5 2.5" opacity="0.6" />
          <path d="M16 4.5L8.5 15h5L12 23.5 19.5 13h-5L16 4.5z" fill="currentColor" fillOpacity="0.85" />
        </svg>
      );
    case 'capacitor':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" className={className}>
          <path d="M4 14h6M18 14h6" />
          <path d="M10 6v16M18 6v16" strokeWidth="2.4" />
          <path d="M13 11l2.5 3-2.5 3" />
        </svg>
      );
    case 'chameleon':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <polygon points="14,3 24,21 4,21" fill="currentColor" fillOpacity="0.16" />
          <circle cx="14" cy="15" r="4.5" fill="currentColor" fillOpacity="0.45" />
          <circle cx="14" cy="15" r="1.8" fill="currentColor" stroke="none" />
          <path d="M14 3v7M4 21l6-4M24 21l-6-4" opacity="0.65" />
        </svg>
      );
    case 'bighorn':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 10c-2-5-8-5-9 0-1 4 2 7 5 6" />
          <path d="M14 10c2-5 8-5 9 0 1 4-2 7-5 6" />
          <polygon points="14,10 18,17 14,24 10,17" fill="currentColor" fillOpacity="0.5" />
        </svg>
      );
    case 'eagle_bearer':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <path d="M3 10l8 2 3-6 3 6 8-2-6 6 3 6-8-3-8 3 3-6-6-6z" fill="currentColor" fillOpacity="0.32" />
          <circle cx="14" cy="14" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'strega':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,3 24,22 4,22" fill="currentColor" fillOpacity="0.2" />
          <circle cx="14" cy="15.5" r="3.2" fill="currentColor" />
          <path d="M14 7v4M9 19l2.5-2M19 19l-2.5-2" />
        </svg>
      );
    case 'agitator':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={className}>
          <circle cx="14" cy="14" r="4" fill="currentColor" fillOpacity="0.5" />
          <path d="M7 7l3 3M21 7l-3 3M7 21l3-3M21 21l-3-3M14 3v4M14 21v4M3 14h4M21 14h4" />
        </svg>
      );
    case 'caduceus':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 4v20" />
          <path d="M6 8c3-2 6 0 8 2 2-2 5-4 8-2" />
          <path d="M10 12c4 1.5 4 4.5 0 6M18 12c-4 1.5-4 4.5 0 6" />
          <circle cx="14" cy="5" r="1.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'ratel':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,3 24,9 21,21 14,25 7,21 4,9" fill="currentColor" fillOpacity="0.18" />
          <path d="M9 11l3 8M14 9l0 10M19 11l-3 8" strokeWidth="2.1" />
        </svg>
      );

    // --- Exotic SMGs ---
    case 'ouroboros':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 4.5a9.5 9.5 0 1 1-6.7 2.8" />
          <polygon points="7.5,4.5 11.5,6 8,9.5" fill="currentColor" />
          <circle cx="14" cy="14" r="3" fill="currentColor" fillOpacity="0.45" />
        </svg>
      );
    case 'lady_death':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="14" cy="12" r="6.5" fill="currentColor" fillOpacity="0.2" />
          <circle cx="11.5" cy="11.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="16.5" cy="11.5" r="1.4" fill="currentColor" stroke="none" />
          <path d="M10.5 18.5h7v4h-7z" fill="currentColor" fillOpacity="0.4" />
          <path d="M5 6l4 3M23 6l-4 3" />
        </svg>
      );
    case 'backfire':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 4c4 4 7 7 7 11.5a7 7 0 0 1-14 0C7 11 10 8 14 4z" fill="currentColor" fillOpacity="0.22" />
          <path d="M14 11l3 5h-2.5v4h-1v-4H11l3-5z" fill="currentColor" />
        </svg>
      );
    case 'chatterbox':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="4" y="6" width="20" height="14" rx="3" fill="currentColor" fillOpacity="0.18" />
          <path d="M8 10h12M8 14h8M10 20l-2 4 6-4" />
          <circle cx="19" cy="14" r="1.3" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'oxpecker':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 4l9 3.5v6.5c0 5-3.8 8.5-9 10.5C8.8 22.5 5 19 5 14V7.5L14 4z" fill="currentColor" fillOpacity="0.18" />
          <path d="M9.5 13l4.5-3 4.5 3-4.5 6-4.5-6z" fill="currentColor" fillOpacity="0.7" />
        </svg>
      );
    case 'underboss':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M5 17h18l-2-8-4 3-3-5-3 5-4-3-2 8z" fill="currentColor" fillOpacity="0.32" />
          <path d="M6 21h16" strokeWidth="2.2" />
        </svg>
      );

    // --- Exotic Shotguns ---
    case 'sheriff':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className={className}>
          <polygon points="14,3 17,9.5 24,9.5 19.5,14 24,18.5 17,18.5 14,25 11,18.5 4,18.5 8.5,14 4,9.5 11,9.5" fill="currentColor" fillOpacity="0.28" />
          <circle cx="14" cy="14" r="2.8" fill="currentColor" />
        </svg>
      );
    case 'scorpio':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M8 21c0-5 2-8 6-8s6 3 6 7" />
          <path d="M14 13V7c0-2 2-3.5 4.5-3.5S22 5.5 21 8l-2.5 1.5" />
          <polygon points="20.5,4 23.5,6.5 19.5,7.5" fill="currentColor" />
          <path d="M6 17h4M18 17h4" />
        </svg>
      );
    case 'overlord':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="14" cy="14" r="9.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M8 10l6 8 6-8" strokeWidth="2.2" />
          <path d="M10 19h8" />
        </svg>
      );
    case 'sweet_dreams':
    case 'lullaby':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M18.5 6.5a8.5 8.5 0 1 0 3 13.5 6.8 6.8 0 0 1-3-13.5z" fill="currentColor" fillOpacity="0.35" />
          <path d="M19 6l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'fafnir':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M6 19l4-12 4 6 4-6 4 12-8 4-8-4z" fill="currentColor" fillOpacity="0.28" />
          <circle cx="11" cy="14" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="17" cy="14" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );

    // --- Exotic LMGs ---
    case 'bluescreen':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="4" y="5" width="20" height="15" rx="2" fill="currentColor" fillOpacity="0.18" />
          <path d="M9 10l3 3m0-3l-3 3M16 10l3 3m0-3l-3 3M10 16.5h8" />
          <path d="M11 23h6M14 20v3" />
        </svg>
      );
    case 'pestilence':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <circle cx="14" cy="9.5" r="3.6" fill="currentColor" fillOpacity="0.25" />
          <circle cx="9.8" cy="17" r="3.6" fill="currentColor" fillOpacity="0.25" />
          <circle cx="18.2" cy="17" r="3.6" fill="currentColor" fillOpacity="0.25" />
          <circle cx="14" cy="14" r="2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'bullet_king':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M5 13l3-6 6 4 6-4 3 6H5z" fill="currentColor" fillOpacity="0.35" />
          <path d="M7 18c0-2 2.5-2.5 4.5-1l5 3c2 1.5 4.5 1 4.5-1s-2.5-2.5-4.5-1l-5 3C9.5 22.5 7 20 7 18z" />
        </svg>
      );
    case 'iron_lung':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 5v15" />
          <path d="M12 10c-4 0-6.5 3-6.5 7.5 0 3 2 5 4.5 5 1.5 0 2-1.5 2-3.5V10z" fill="currentColor" fillOpacity="0.28" />
          <path d="M16 10c4 0 6.5 3 6.5 7.5 0 3-2 5-4.5 5-1.5 0-2-1.5-2-3.5V10z" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );
    case 'vertigo':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 14m-2 0a2 2 0 1 0 4 0a4.5 4.5 0 1 0 -9 0a7.5 7.5 0 1 0 15 0a10 10 0 0 0 -10 -10" />
          <circle cx="14" cy="14" r="1.6" fill="currentColor" />
        </svg>
      );
    case 'pakhan':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={className}>
          <polygon points="14,3 24,8.5 24,19.5 14,25 4,19.5 4,8.5" fill="currentColor" fillOpacity="0.16" />
          <path d="M14 7v14M9 12l5-5 5 5M9 17l5 4 5-4" />
        </svg>
      );
    case 'big_alejandro':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M5 10h18M7 14h14M9 18h10" />
          <polygon points="14,4 19,9 9,9" fill="currentColor" />
          <path d="M11 22l3-3 3 3" />
        </svg>
      );

    // --- Exotic Rifles ---
    case 'sentinel':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          {/* Original crossed tactical chain links emblem */}
          <rect x="4.5" y="10.5" width="7.5" height="4.2" rx="2.1" transform="rotate(-45 8.25 12.6)" />
          <rect x="10.2" y="11.9" width="7.6" height="4.2" rx="2.1" transform="rotate(-45 14 14)" fill="currentColor" fillOpacity="0.18" />
          <rect x="16" y="13.3" width="7.5" height="4.2" rx="2.1" transform="rotate(-45 19.75 15.4)" />
          <rect x="4.5" y="13.3" width="7.5" height="4.2" rx="2.1" transform="rotate(45 8.25 15.4)" />
          <rect x="16" y="10.5" width="7.5" height="4.2" rx="2.1" transform="rotate(45 19.75 12.6)" />
        </svg>
      );
    case 'diamondback':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={className}>
          <polygon points="14,3 24,14 14,25 4,14" fill="currentColor" fillOpacity="0.22" />
          <polygon points="14,8 19,14 14,20 9,14" fill="currentColor" fillOpacity="0.7" />
        </svg>
      );
    case 'ravenous':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M5 14L12 5v18L5 14z" fill="currentColor" fillOpacity="0.3" />
          <path d="M23 14L16 5v18l7-9z" fill="currentColor" fillOpacity="0.7" />
          <path d="M12 14h4" strokeWidth="2.2" />
        </svg>
      );
    case 'doctor_home':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M4 13l10-8 10 8v10H4V13z" fill="currentColor" fillOpacity="0.18" />
          <path d="M14 11v8M10 15h8" strokeWidth="2.3" />
        </svg>
      );
    case 'steel_and_sons_acr':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M7 21l14-14M15 6l7 7M7 11l4-4 10 10-4 4L7 11z" fill="currentColor" fillOpacity="0.22" />
        </svg>
      );
    case 'bittersweet':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={className}>
          <circle cx="14" cy="14" r="9.5" fill="currentColor" fillOpacity="0.14" />
          <path d="M14 4.5a9.5 9.5 0 0 1 0 19V4.5z" fill="currentColor" fillOpacity="0.45" />
          <path d="M8.5 14h3M10 12.5v3" />
        </svg>
      );
    case 'vindicator':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="4,8 14,23 24,8 19,8 14,16 9,8" fill="currentColor" fillOpacity="0.35" />
          <circle cx="14" cy="8" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'merciless':
    case 'ruthless':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,3 16.5,10 23.5,8.5 18.5,14 23.5,19.5 16.5,18 14,25 11.5,18 4.5,19.5 9.5,14 4.5,8.5 11.5,10" fill="currentColor" fillOpacity="0.32" />
          <circle cx="14" cy="14" r="2.5" fill="currentColor" stroke="none" />
        </svg>
      );

    // --- Exotic MMRs ---
    case 'nemesis':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={className}>
          <circle cx="14" cy="14" r="9" />
          <circle cx="14" cy="14" r="4.5" fill="currentColor" fillOpacity="0.28" />
          <path d="M14 2v6M14 20v6M2 14h6M20 14h6" />
          <circle cx="14" cy="14" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'mantis':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M6 10l5-5 3 7 3-7 5 5-4 5 2 8-6-3-6 3 2-8-4-5z" fill="currentColor" fillOpacity="0.28" />
          <circle cx="11.5" cy="13.5" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="16.5" cy="13.5" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'dread_edict':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="6" y="4" width="16" height="20" rx="2" fill="currentColor" fillOpacity="0.16" />
          <path d="M10 9h8M10 13h8M10 17h5" />
          <circle cx="17.5" cy="18.5" r="2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'sacrum_imperium':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,3 23,14 14,25 5,14" fill="currentColor" fillOpacity="0.18" />
          <path d="M14 7.5c2.2 2.8 4 5 4 7.5a4 4 0 0 1-8 0c0-2.5 1.8-4.7 4-7.5z" fill="currentColor" fillOpacity="0.7" />
        </svg>
      );
    case 'shroud':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 4L23 22H5L14 4z" fill="currentColor" fillOpacity="0.2" />
          <path d="M14 9l5 10H9l5-10z" fill="currentColor" fillOpacity="0.55" />
          <circle cx="14" cy="15.5" r="1.5" fill="#0d1118" stroke="none" />
        </svg>
      );
    case 'prima_donna':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polygon points="14,3 17,11 25,14 17,17 14,25 11,17 3,14 11,11" fill="currentColor" fillOpacity="0.32" />
          <circle cx="14" cy="14" r="3" fill="currentColor" />
        </svg>
      );

    // --- Exotic Pistols ---
    case 'mosquito':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 6v16" />
          <path d="M14 11L5 7l2 6 7 1M14 11l9-4-2 6-7 1" fill="currentColor" fillOpacity="0.3" />
          <path d="M14 22l-2 3M14 22l2 3" />
        </svg>
      );
    case 'regulus':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={className}>
          <circle cx="14" cy="14" r="9.5" fill="currentColor" fillOpacity="0.16" />
          <circle cx="14" cy="14" r="2" fill="currentColor" stroke="none" />
          <circle cx="14" cy="8.5" r="1.8" />
          <circle cx="18.8" cy="11.2" r="1.8" />
          <circle cx="18.8" cy="16.8" r="1.8" />
          <circle cx="14" cy="19.5" r="1.8" />
          <circle cx="9.2" cy="16.8" r="1.8" />
          <circle cx="9.2" cy="11.2" r="1.8" />
        </svg>
      );
    case 'busy_little_bee':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <ellipse cx="14" cy="15" rx="5.5" ry="7" fill="currentColor" fillOpacity="0.26" />
          <path d="M9.5 13h9M9.5 17h9" strokeWidth="2" />
          <path d="M10 10C6 6 4 9 7 12M18 10c4-4 6-1 3 2" />
          <path d="M14 22v3" />
        </svg>
      );
    case 'whiplash':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M6 21c2-8 10-8 12-14 1-3 5-2 4 1-1 4-8 6-10 13" />
          <path d="M19 6l4-1-1 4" />
        </svg>
      );
    case 'tempest':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M5 10h16a3 3 0 1 0-3-3M4 15h19a3 3 0 1 1-3 3M7 20h10" />
          <path d="M15 9l-3 6h3l-2 5" />
        </svg>
      );
    case 'liberty':
      return (
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 5l3 6 6-3-3 6h-12l-3-6 6 3 3-6z" fill="currentColor" fillOpacity="0.32" />
          <path d="M9 14h10l-1.5 9h-7L9 14z" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );
    default:
      return null;
  }
}
