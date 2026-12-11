'use client';

import React from 'react';
import { useIconAsset } from './IconAssetContext';

/**
 * High-craft Division 2 inspired tactical manufacturer emblems for all 26 Brand Sets.
 * Automatically prefers any PNG/WebP placed in public/icons/brands/{brandId}.png.
 */
export function BrandEmblem({
  brandId,
  className = 'h-7 w-7',
}: {
  brandId: string;
  className?: string;
}) {
  const customSrc = useIconAsset(`brands/${brandId}`);
  if (customSrc) {
    return (
      <span
        role="img"
        aria-label={brandId}
        className={`inline-block shrink-0 bg-current ${className}`}
        style={{
          WebkitMaskImage: `url(${customSrc})`,
          maskImage: `url(${customSrc})`,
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

  switch (brandId) {
    case 'fenris':
      // Fenrir wolf head silhouette in angular shield
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M16 2.5L27 7v9.5c0 6.2-4.6 10.7-11 13-6.4-2.3-11-6.8-11-13V7l11-4.5z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <path d="M9.5 11.5L11.5 7.5l3 3.5h3l3-3.5 2 4-1.5 3 1 2.5-3 2.5L16 24l-3-4.5-3-2.5 1-2.5-1.5-3z" fill="currentColor" fillOpacity="0.82" />
          <path d="M12.5 14.5l2 1-2 .8zM19.5 14.5l-2 1 2 .8z" fill="#0d1118" />
          <path d="M14.2 19.5h3.6L16 21.8z" fill="#0d1118" />
        </svg>
      );

    case 'sokolov':
      // Swooping Falcon / Eagle crest
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2 28,8.5 28,23.5 16,30 4,23.5 4,8.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <path d="M6.5 12.5L14 14l2-4.5 2 4.5 7.5-1.5-5.5 5 3.5 3.5-7.5-1.5-7.5 1.5 3.5-3.5-5.5-5z" fill="currentColor" fillOpacity="0.86" />
          <path d="M14.5 21.5L16 25l1.5-3.5z" fill="currentColor" />
        </svg>
      );

    case 'ceska':
      // Bohemian Crown + Heraldic Lion-Stripe Shield
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M6 6.5h20v10.5c0 6.2-4.2 10-10 12.5C10.2 27 6 23.2 6 17V6.5z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
          <path d="M9.5 13.5l2-4 2.5 2.5L16 8.5l2 3.5 2.5-2.5 2 4h-13z" fill="currentColor" fillOpacity="0.88" />
          <path d="M10 16.5h12M11 20h10M13 23.5h6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );

    case 'grupo':
      // Eclipsed Shadow Sun + Sharp Diagonal Crest
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2.5 29.5,16 16,29.5 2.5,16" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="16" cy="16" r="6.8" fill="currentColor" fillOpacity="0.85" />
          <circle cx="19" cy="14" r="5.5" fill="#0e131b" />
          <path d="M8.5 22.5L23.5 9.5" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );

    case 'providence':
      // All-Seeing Pyramid / Precision Eye in Crest
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M16 2.5L27 7v9.5c0 6.2-4.6 10.7-11 13-6.4-2.3-11-6.8-11-13V7l11-4.5z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <polygon points="16,7 24.5,22 7.5,22" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M11.8 17c1.8-2.2 6.6-2.2 8.4 0-1.8 2.2-6.6 2.2-8.4 0z" fill="currentColor" />
          <circle cx="16" cy="17" r="1.3" fill="#0d1118" />
        </svg>
      );

    case 'walker':
      // Bold Tactical W-Chevron & Star Shield
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2 28,8.5 28,23.5 16,30 4,23.5 4,8.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8 10.5l3.2 11.5L16 14l4.8 8 3.2-11.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="16" cy="8" r="1.4" fill="currentColor" />
        </svg>
      );

    case 'petrov':
      // Heavy Industrial Bear-Star Shield
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2 28,8.5 28,23.5 16,30 4,23.5 4,8.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
          <polygon points="16,6.5 18.4,12.2 24.5,12.6 19.8,16.5 21.3,22.5 16,19.1 10.7,22.5 12.2,16.5 7.5,12.6 13.6,12.2" fill="currentColor" fillOpacity="0.82" />
          <circle cx="16" cy="15.5" r="2.2" fill="#0d1118" />
        </svg>
      );

    case 'overlord':
      // Armored Spartan Helmet / Heavy Chevron Crown
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M6 6h20v11c0 6-4.2 10-10 12.5C10.2 27 6 23 6 17V6z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10 10.5h12l-1.5 11.5L16 24.5 11.5 22 10 10.5z" fill="currentColor" fillOpacity="0.85" />
          <path d="M12.2 14.5h7.6v2.2h-2.8v5h-2v-5h-2.8v-2.2z" fill="#0d1118" />
        </svg>
      );

    case 'airaldi':
      // Precision Crosshair + Winged Eagle
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2.5 29.5,16 16,29.5 2.5,16" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="16" cy="16" r="5.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16 7v4M16 21v4M7 16h4M21 16h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="16" cy="16" r="1.8" fill="currentColor" />
        </svg>
      );

    case 'habsburg':
      // Imperial Double-Winged Crown Shield
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M16 2.5L27 7v9.5c0 6.2-4.6 10.7-11 13-6.4-2.3-11-6.8-11-13V7l11-4.5z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8.5 12l4.5 2 3-4.5 3 4.5 4.5-2-2.5 7.5-5 3.5-5-3.5L8.5 12z" fill="currentColor" fillOpacity="0.82" />
          <path d="M14 14.5h4v4h-4z" fill="#0d1118" />
        </svg>
      );

    case 'badger':
      // Fierce Claw-Slashed Badger Shield
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M16 2.5L27 7v9.5c0 6.2-4.6 10.7-11 13-6.4-2.3-11-6.8-11-13V7l11-4.5z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10 9.5L21 21.5M14 8.5L23.5 18.8M8.5 13.5L17.5 23.2" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'douglas':
      // Crossed Tactical Pistols / Twin Diamond Crest
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2.5 29.5,16 16,29.5 2.5,16" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10 12h12l-2 3h-3.5l-1 6h-2.5l1-6H10v-3z" fill="currentColor" fillOpacity="0.85" />
          <path d="M11 22h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'palisade':
      // Palisade Steel Spikes & Bastion Wall
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2 28,8.5 28,23.5 16,30 4,23.5 4,8.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
          <path d="M9 22V12l2-3 2 3v10M14 22V10.5l2-3 2 3V22M19 22V12l2-3 2 3v10" fill="currentColor" fillOpacity="0.78" />
          <path d="M7.5 18h17" stroke="#0d1118" strokeWidth="1.8" />
        </svg>
      );

    case 'belstone':
      // Fortress Battlement Tower & Cross
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M16 2.5L27 7v9.5c0 6.2-4.6 10.7-11 13-6.4-2.3-11-6.8-11-13V7l11-4.5z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10 9h3v2.5h2V9h2v2.5h2V9h3v4.5l-1.5 1.5v7.5h-9V15L10 13.5V9z" fill="currentColor" fillOpacity="0.85" />
          <rect x="14.5" y="17.5" width="3" height="5" fill="#0d1118" />
        </svg>
      );

    case 'gila':
      // Gila Lizard / Armored Hex Scales
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2 28,8.5 28,23.5 16,30 4,23.5 4,8.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 7.5c2.2 0 3.8 1.8 3.2 4l-1.4 3.5 3.7 1.8-1.2 2-2.8-1-.8 4.7-1.4 2.5-1.4-2.5-.8-4.7-2.8 1-1.2-2 3.7-1.8-1.4-3.5c-.6-2.2 1-4 3.2-4z" fill="currentColor" fillOpacity="0.88" />
        </svg>
      );

    case 'brazos':
      // Crossed Arquebus Barrels & Shield
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M6 6h20v11c0 6-4.2 10-10 12.5C10.2 27 6 23 6 17V6z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
          <path d="M9.5 22.5L22.5 9.5M22.5 22.5L9.5 9.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="16" cy="16" r="3.2" fill="currentColor" />
          <circle cx="16" cy="16" r="1.2" fill="#0d1118" />
        </svg>
      );

    case 'yaahl':
      // Dark Zone Biohazard / Respirator Skull Crest
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2.5 29.5,16 16,29.5 2.5,16" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="16" cy="14" r="5" fill="currentColor" fillOpacity="0.85" />
          <rect x="13" y="18" width="6" height="4.5" rx="1" fill="currentColor" fillOpacity="0.85" />
          <circle cx="14.2" cy="13.8" r="1.2" fill="#0d1118" />
          <circle cx="17.8" cy="13.8" r="1.2" fill="#0d1118" />
          <path d="M14.5 20.5v2M17.5 20.5v2" stroke="#0d1118" strokeWidth="1.2" />
        </svg>
      );

    case 'empress':
      // Imperial Empress Crown + Radiant Star
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <circle cx="16" cy="16" r="13" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8.5 19.5L10.5 11l3.5 4.2L16 9.5l2 5.7 3.5-4.2 2 8.5h-15z" fill="currentColor" fillOpacity="0.88" />
          <rect x="9.5" y="21" width="13" height="2.2" rx="1" fill="currentColor" />
        </svg>
      );

    case 'hana_u':
      // Hana-U 5-Petal Sakura Blossom + Circuit Core
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <circle cx="16" cy="16" r="13" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="16" cy="10" r="3" fill="currentColor" fillOpacity="0.82" />
          <circle cx="21.7" cy="14.1" r="3" fill="currentColor" fillOpacity="0.82" />
          <circle cx="19.5" cy="20.8" r="3" fill="currentColor" fillOpacity="0.82" />
          <circle cx="12.5" cy="20.8" r="3" fill="currentColor" fillOpacity="0.82" />
          <circle cx="10.3" cy="14.1" r="3" fill="currentColor" fillOpacity="0.82" />
          <circle cx="16" cy="16" r="2.6" fill="#0d1118" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );

    case 'wyvern':
      // Winged Wyvern Dragon Crest
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M6 6h20v11c0 6-4.2 10-10 12.5C10.2 27 6 23 6 17V6z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8.5 10.5c3.5 0 6 2 7.5 4.8 1.5-2.8 4-4.8 7.5-4.8-1 4-2.5 6.8-5.2 8.5l2.2 3.5-4.5-1.5-4.5 1.5 2.2-3.5c-2.7-1.7-4.2-4.5-5.2-8.5z" fill="currentColor" fillOpacity="0.88" />
        </svg>
      );

    case 'china_light':
      // Explosive Burst Star
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2.5 29.5,16 16,29.5 2.5,16" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <polygon points="16,6 18.5,12.5 25.5,10.5 20.5,16 25.5,21.5 18.5,19.5 16,26 13.5,19.5 6.5,21.5 11.5,16 6.5,10.5 13.5,12.5" fill="currentColor" fillOpacity="0.85" />
          <circle cx="16" cy="16" r="2.3" fill="#0d1118" />
        </svg>
      );

    case 'alps':
      // Alpine Twin Mountain Peaks
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M6 6h20v11c0 6-4.2 10-10 12.5C10.2 27 6 23 6 17V6z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <path d="M7.5 21.5L13.5 10l4 6.5 2.5-3.8 4.5 8.8H7.5z" fill="currentColor" fillOpacity="0.85" />
          <path d="M11.6 13.8l1.9-3.8 1.9 3.8-1.9-1-1.9 1z" fill="#0d1118" />
        </svg>
      );

    case 'golan':
      // Armored Scorpion / Hex Shield
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2 28,8.5 28,23.5 16,30 4,23.5 4,8.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 8c3.5 0 6 2.5 6 6v5.5l-6 4.5-6-4.5V14c0-3.5 2.5-6 6-6z" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12.5 14h7M12.5 17.5h7M16 10.5v10.5" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );

    case 'uzina':
      // Industrial Gear Cog + Shield
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M16 2.5L27 7v9.5c0 6.2-4.6 10.7-11 13-6.4-2.3-11-6.8-11-13V7l11-4.5z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="16" cy="15.5" r="5" stroke="currentColor" strokeWidth="2.4" strokeDasharray="3.2 2" />
          <circle cx="16" cy="15.5" r="2.2" fill="currentColor" />
        </svg>
      );

    case '511':
      // Iconic 5.11 Tactical Crosshair Emblem
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <rect x="4" y="4" width="24" height="24" rx="4" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.7" />
          <path d="M16 2v4M16 26v4M2 16h4M26 16h4" stroke="currentColor" strokeWidth="1.8" />
          <text
            x="16"
            y="19.5"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10"
            fontWeight="900"
            fontFamily="Bahnschrift, Segoe UI, sans-serif"
          >
            5.11
          </text>
        </svg>
      );

    case 'unit_alloys':
      // Unit Alloys Interlocking Hex Ingots
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2 28,8.5 28,23.5 16,30 4,23.5 4,8.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
          <polygon points="16,7 22,10.5 22,17.5 16,21 10,17.5 10,10.5" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12.5 14l3.5-2 3.5 2v4l-3.5 2-3.5-2v-4z" fill="currentColor" fillOpacity="0.88" />
          <path d="M10 23h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'lengmo':
      // Cold crystalline diamond prism & angular Eastern frame
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2 29,16 16,30 3,16" fill="currentColor" fillOpacity="0.13" stroke="currentColor" strokeWidth="1.6" />
          <polygon points="16,7 22.5,16 16,25 9.5,16" fill="currentColor" fillOpacity="0.32" stroke="currentColor" strokeWidth="1.5" />
          <path d="M16 7v18M9.5 16h13" stroke="currentColor" strokeWidth="1.4" opacity="0.85" />
          <circle cx="16" cy="16" r="2.2" fill="currentColor" />
        </svg>
      );

    case 'electrique':
      // High-voltage twin arcs & lightning core
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <circle cx="16" cy="16" r="12.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <path d="M18 6.5L10.5 17h5.2L14 25.5 21.5 15h-5.2L18 6.5z" fill="currentColor" fillOpacity="0.88" />
          <path d="M7.5 11.5a9.5 9.5 0 0 0 0 9M24.5 11.5a9.5 9.5 0 0 1 0 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
        </svg>
      );

    case 'zwiadowka':
      // Scout compass rose & chevron
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2.5 28,9 28,23 16,29.5 4,23 4,9" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <polygon points="16,6 19,14 26,16 19,18 16,26 13,18 6,16 13,14" fill="currentColor" fillOpacity="0.78" />
          <circle cx="16" cy="16" r="2.2" fill="#0d1118" />
        </svg>
      );

    case 'legatus':
      // Roman centurion crest & laurel bar
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M6 6h20v11c0 6-4.2 10-10 12.5C10.2 27 6 23 6 17V6z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10 12c1.5-3 10.5-3 12 0l-1.5 2H11.5L10 12z" fill="currentColor" fillOpacity="0.88" />
          <path d="M12.5 14v9h7v-9M16 14v9" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );

    case 'richter':
      // German precision shield + balanced blast cross
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <rect x="4" y="4" width="24" height="24" rx="5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 7.5v17M7.5 16h17" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="16,11 21,16 16,21 11,16" fill="currentColor" fillOpacity="0.85" />
          <circle cx="16" cy="16" r="1.8" fill="#0d1118" />
        </svg>
      );

    case 'murakami':
      // Geometric mon crest with concentric power cells
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <circle cx="16" cy="16" r="12.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="16" cy="16" r="7.2" stroke="currentColor" strokeWidth="1.7" strokeDasharray="8 3" />
          <path d="M11 20V11.5l5 5 5-5V20" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'urban_lookout':
      // Rooftop skyline towers + sniper reticle
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <rect x="4" y="4" width="24" height="24" rx="3" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <path d="M7 24v-7h4v7M13 24V11h6v13M21 24v-9h4v9" fill="currentColor" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="16" cy="10" r="3" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 5.5v2M16 12.5v2M11.5 10h2M18.5 10h2" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );

    case 'shiny_monkey':
      // Stylized geometric emblem with energetic twin spark arcs
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <circle cx="16" cy="16" r="12.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="9.2" cy="15.5" r="2.6" fill="currentColor" fillOpacity="0.7" />
          <circle cx="22.8" cy="15.5" r="2.6" fill="currentColor" fillOpacity="0.7" />
          <circle cx="16" cy="16" r="6" fill="currentColor" fillOpacity="0.85" />
          <circle cx="13.8" cy="14.5" r="1.2" fill="#0d1118" />
          <circle cx="18.2" cy="14.5" r="1.2" fill="#0d1118" />
          <path d="M13.5 18.5c1.5 1.4 3.5 1.4 5 0" stroke="#0d1118" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'imminence':
      // Urgent forward-thrusting triple spearhead
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <polygon points="16,2 28,8.5 28,23.5 16,30 4,23.5 4,8.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 6.5l7 11h-4.5v7h-5v-7H9l7-11z" fill="currentColor" fillOpacity="0.86" />
          <path d="M9.5 23.5h13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'royal_works':
      // Crowned precision gearwheel
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M16 2.5L27 7v9.5c0 6.2-4.6 10.7-11 13-6.4-2.3-11-6.8-11-13V7l11-4.5z" fill="currentColor" fillOpacity="0.13" stroke="currentColor" strokeWidth="1.6" />
          <path d="M9.5 14l2-5 4.5 3.5L20.5 9l2 5h-13z" fill="currentColor" fillOpacity="0.88" />
          <circle cx="16" cy="20.5" r="3.6" stroke="currentColor" strokeWidth="2" />
          <circle cx="16" cy="20.5" r="1.3" fill="currentColor" />
        </svg>
      );

    case 'edelweiss':
      // Six-petal alpine star blossom
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <circle cx="16" cy="16" r="12.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
          <polygon points="16,5.5 18.4,12.2 25,10.8 20.4,16 25,21.2 18.4,19.8 16,26.5 13.6,19.8 7,21.2 11.6,16 7,10.8 13.6,12.2" fill="currentColor" fillOpacity="0.82" />
          <circle cx="16" cy="16" r="2.6" fill="#0d1118" />
          <circle cx="16" cy="16" r="1.2" fill="currentColor" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M16 2.5L27 7v9.5c0 6.2-4.6 10.7-11 13-6.4-2.3-11-6.8-11-13V7l11-4.5z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="16" cy="15.5" r="4" fill="currentColor" />
        </svg>
      );
  }
}
