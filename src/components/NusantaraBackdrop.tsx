import type { JSX } from 'react';
import type { RegionId } from '../types/game';

export type NusantaraSceneId =
  | 'archipelago-hub'
  | 'danau-toba'
  | 'rumah-gadang'
  | 'monas-sunda'
  | 'borobudur-bromo'
  | 'bali-pura'
  | 'komodo-kelimutu'
  | 'kalimantan-river'
  | 'sulawesi-pinisi'
  | 'maluku-ora'
  | 'papua-raja-ampat';

export function getSceneForRegion(regionId: RegionId): NusantaraSceneId {
  switch (regionId) {
    case 1:
      return 'danau-toba';
    case 2:
      return 'rumah-gadang';
    case 3:
      return 'monas-sunda';
    case 4:
      return 'borobudur-bromo';
    case 5:
      return 'bali-pura';
    case 6:
      return 'komodo-kelimutu';
    case 7:
      return 'kalimantan-river';
    case 8:
      return 'sulawesi-pinisi';
    case 9:
      return 'maluku-ora';
    case 10:
      return 'papua-raja-ampat';
  }
}

interface ScenePalette {
  skyTop: string;
  skyMid: string;
  skyLow: string;
  sun: string;
  hillBack: string;
  hillFront: string;
  water: string;
  batikTint: string;
}

const SCENE_PALETTES: Record<NusantaraSceneId, ScenePalette> = {
  'archipelago-hub': {
    skyTop: '#3DB8F5',
    skyMid: '#8EE0FF',
    skyLow: '#E6F8EC',
    sun: '#FFE066',
    hillBack: '#3DA867',
    hillFront: '#2E8F56',
    water: '#1696B8',
    batikTint: '#FFFFFF',
  },
  'danau-toba': {
    skyTop: '#41B3E6',
    skyMid: '#A4E4FA',
    skyLow: '#DCF5E6',
    sun: '#FFE17D',
    hillBack: '#3C8C5E',
    hillFront: '#2A7249',
    water: '#1888AD',
    batikTint: '#E9F8FF',
  },
  'rumah-gadang': {
    skyTop: '#F79D5C',
    skyMid: '#FFD68A',
    skyLow: '#F4F1C9',
    sun: '#FFF2A6',
    hillBack: '#4C9B5A',
    hillFront: '#337D43',
    water: '#2498A8',
    batikTint: '#FFF6DC',
  },
  'monas-sunda': {
    skyTop: '#4CB9F0',
    skyMid: '#A5E3FF',
    skyLow: '#E5F7DC',
    sun: '#FFE066',
    hillBack: '#4BA462',
    hillFront: '#36874B',
    water: '#269BB5',
    batikTint: '#FFFFFF',
  },
  'borobudur-bromo': {
    skyTop: '#EE8A5B',
    skyMid: '#F9C784',
    skyLow: '#F7E7C4',
    sun: '#FFF0A8',
    hillBack: '#6E7A56',
    hillFront: '#4F6944',
    water: '#3E828E',
    batikTint: '#FFF3D6',
  },
  'bali-pura': {
    skyTop: '#36B5E8',
    skyMid: '#9BE5FA',
    skyLow: '#E3F7DF',
    sun: '#FFE270',
    hillBack: '#46A65B',
    hillFront: '#2E8A47',
    water: '#1593B2',
    batikTint: '#FFFFFF',
  },
  'komodo-kelimutu': {
    skyTop: '#3EB5E5',
    skyMid: '#AEE8F5',
    skyLow: '#F6E8BE',
    sun: '#FFE066',
    hillBack: '#A89B4D',
    hillFront: '#7B8C3E',
    water: '#1696B4',
    batikTint: '#FFF9E6',
  },
  'kalimantan-river': {
    skyTop: '#4FC0E8',
    skyMid: '#A6E8DC',
    skyLow: '#DCF5C9',
    sun: '#FFE175',
    hillBack: '#398F54',
    hillFront: '#287240',
    water: '#258DA3',
    batikTint: '#F1FFF7',
  },
  'sulawesi-pinisi': {
    skyTop: '#2FA7E0',
    skyMid: '#8FD9FA',
    skyLow: '#DDF6FA',
    sun: '#FFE066',
    hillBack: '#469A6B',
    hillFront: '#307E56',
    water: '#1382A8',
    batikTint: '#FFFFFF',
  },
  'maluku-ora': {
    skyTop: '#32B3E6',
    skyMid: '#8AE4F2',
    skyLow: '#DDF8F2',
    sun: '#FFE47A',
    hillBack: '#3A9A69',
    hillFront: '#297D55',
    water: '#119CB5',
    batikTint: '#FFFFFF',
  },
  'papua-raja-ampat': {
    skyTop: '#2DAFE6',
    skyMid: '#7BE1F0',
    skyLow: '#D9F8EA',
    sun: '#FFE066',
    hillBack: '#2F9460',
    hillFront: '#207549',
    water: '#0F95B5',
    batikTint: '#FFFFFF',
  },
};

/**
 * Rich, clean, animated 2D Indonesian cultural backdrop (NO generic rainbows!).
 * Features Batik Mega Mendung clouds, subtle Batik Kawung framing, Rumah Adat
 * (Rumah Gadang, Tongkonan, Honai, Bolon), Wisata Nusantara (Borobudur, Pura Bali,
 * Raja Ampat, Monas, Perahu Pinisi), and cute Baju Adat details.
 */
export function NusantaraBackdrop({
  scene = 'archipelago-hub',
  className = 'fixed inset-0 w-full h-full pointer-events-none',
}: {
  scene?: NusantaraSceneId;
  className?: string;
}): JSX.Element {
  const p = SCENE_PALETTES[scene];
  const gradId = `sky-${scene}`;
  const kawungId = `kawung-${scene}`;
  const seaId = `sea-${scene}`;

  return (
    <svg
      viewBox="0 0 1200 760"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="56%" stopColor={p.skyMid} />
          <stop offset="100%" stopColor={p.skyLow} />
        </linearGradient>

        <linearGradient id={seaId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.water} />
          <stop offset="100%" stopColor="#0D6380" />
        </linearGradient>

        {/* Subtle traditional Batik Kawung ornamental pattern */}
        <pattern id={kawungId} width="56" height="56" patternUnits="userSpaceOnUse">
          <g fill="none" stroke={p.batikTint} strokeWidth="1.4" opacity="0.16">
            <ellipse cx="28" cy="14" rx="7" ry="12" />
            <ellipse cx="28" cy="42" rx="7" ry="12" />
            <ellipse cx="14" cy="28" rx="12" ry="7" />
            <ellipse cx="42" cy="28" rx="12" ry="7" />
            <circle cx="28" cy="28" r="3" fill={p.batikTint} />
          </g>
        </pattern>
      </defs>

      {/* Sunlit Warm Tropical Haze + Batik Kawung Air Texture */}
      <rect width="1200" height="760" fill={`url(#${gradId})`} />
      <rect width="1200" height="440" fill={`url(#${kawungId})`} />

      {/* Warm Tropical Sun with soft atmospheric rays & shimmering scalloped halo */}
      <g transform="translate(1030, 108)">
        <circle r="118" fill={p.sun} opacity="0.12" />
        <circle r="86" fill={p.sun} opacity="0.2" />
        <circle r="58" fill={p.sun} opacity="0.38" />
        <circle r="38" fill={p.sun} />
      </g>

      {/* Soaring Tropical Sea Birds (Cenderawasih / Walet silhouette) */}
      <g fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.72">
        <path d="M290 165 Q300 153 310 165 Q320 153 330 165">
          <animateTransform attributeName="transform" type="translate" values="0 0; 28 -10; 0 0" dur="9s" repeatCount="indefinite" />
        </path>
        <path d="M342 182 Q349 173 356 182 Q363 173 370 182">
          <animateTransform attributeName="transform" type="translate" values="0 0; 24 -8; 0 0" dur="10.5s" repeatCount="indefinite" />
        </path>
        <path d="M845 152 Q854 142 863 152 Q872 142 881 152">
          <animateTransform attributeName="transform" type="translate" values="0 0; -22 -6; 0 0" dur="11s" repeatCount="indefinite" />
        </path>
      </g>

      {/* Stylized Cirebon Batik Mega Mendung Clouds (drifting softly via CSS-free SVG animateTransform) */}
      <g opacity="0.82">
        <g transform="translate(110, 96)">
          <path
            d="M0 32 Q12 6 44 10 Q66 -12 104 4 Q138 -6 164 14 Q192 14 196 32 Q158 42 104 38 Q48 44 0 32 Z"
            fill="#FFFFFF"
          />
          <path
            d="M20 26 Q42 12 72 16 Q96 4 128 16 Q152 10 174 26"
            fill="none"
            stroke="#BAE7FF"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <animateTransform
            attributeName="transform"
            type="translate"
            values="95 96; 145 96; 95 96"
            dur="18s"
            repeatCount="indefinite"
          />
        </g>

        <g transform="translate(560, 68) scale(0.85)">
          <path
            d="M0 30 Q14 4 48 8 Q74 -12 114 6 Q146 -4 172 16 Q196 18 198 32 Q152 40 98 36 Q42 42 0 30 Z"
            fill="#FFFFFF"
          />
          <path
            d="M22 24 Q48 10 82 14 Q108 4 142 16"
            fill="none"
            stroke="#C7ECFF"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <animateTransform
            attributeName="transform"
            type="translate"
            values="540 68; 595 68; 540 68"
            dur="22s"
            repeatCount="indefinite"
          />
        </g>
      </g>

      {/* Distant Indonesian Volcanoes (Bromo / Rinjani / Merapi silhouette) */}
      <g opacity="0.42">
        <path
          d="M-30 520 L180 350 L360 520 Z"
          fill="#4A899C"
        />
        <path
          d="M150 374 Q180 390 210 374 L180 350 Z"
          fill="#FFFFFF"
          opacity="0.4"
        />
        <path
          d="M720 520 L920 330 L1140 520 Z"
          fill="#4A899C"
        />
        <path
          d="M420 520 L590 385 L770 520 Z"
          fill="#5C9BA8"
        />
      </g>

      {/* Sparkling Nusantara Sea Band with golden sun reflection shimmer */}
      <rect x="0" y="510" width="1200" height="250" fill={`url(#${seaId})`} />
      <g fill={p.sun} opacity="0.22">
        <ellipse cx="1030" cy="530" rx="68" ry="6" />
        <ellipse cx="1030" cy="548" rx="48" ry="5" />
        <ellipse cx="1030" cy="566" rx="30" ry="4" />
      </g>
      {/* Gentle animated sea wave ripples */}
      <g stroke="#8EE8FF" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.45">
        <path d="M60 560 Q105 550 150 560 T240 560">
          <animateTransform attributeName="transform" type="translate" values="0 0; 22 0; 0 0" dur="6s" repeatCount="indefinite" />
        </path>
        <path d="M480 578 Q525 568 570 578 T660 578">
          <animateTransform attributeName="transform" type="translate" values="0 0; -24 0; 0 0" dur="7s" repeatCount="indefinite" />
        </path>
        <path d="M890 554 Q935 544 980 554 T1070 554">
          <animateTransform attributeName="transform" type="translate" values="0 0; 18 0; 0 0" dur="5.5s" repeatCount="indefinite" />
        </path>
      </g>

      {/* Left Lush Indonesian Island with Rumah Gadang + Palm Trees */}
      <g>
        <path
          d="M-40 545 Q90 455 245 480 Q365 498 430 565 L430 620 L-40 620 Z"
          fill={p.hillBack}
        />
        <path
          d="M-40 585 Q160 520 360 580 Q440 600 470 645 L-40 645 Z"
          fill={p.hillFront}
        />

        {/* Iconic Rumah Gadang (Minangkabau curved horned roof) */}
        <g transform="translate(88, 392) scale(0.95)">
          {/* Stilts */}
          <rect x="28" y="106" width="10" height="28" rx="3" fill="#6E3B1F" />
          <rect x="74" y="106" width="10" height="28" rx="3" fill="#6E3B1F" />
          <rect x="122" y="106" width="10" height="28" rx="3" fill="#6E3B1F" />
          {/* Carved wooden body with gold Songket trim */}
          <rect x="22" y="64" width="116" height="46" rx="6" fill="#9E4A29" stroke="#5C2812" strokeWidth="3" />
          <rect x="22" y="64" width="116" height="9" fill="#F2B93B" />
          {/* Windows */}
          <rect x="38" y="79" width="18" height="20" rx="3" fill="#FFE8A3" stroke="#5C2812" strokeWidth="2.5" />
          <rect x="71" y="79" width="18" height="26" rx="3" fill="#632E17" stroke="#F2B93B" strokeWidth="2.5" />
          <rect x="104" y="79" width="18" height="20" rx="3" fill="#FFE8A3" stroke="#5C2812" strokeWidth="2.5" />
          {/* Iconic Sweeping Gonjong Horned Roof */}
          <path
            d="M-6 26 Q34 56 80 34 Q126 56 166 26 Q142 66 138 68 L22 68 Q18 66 -6 26 Z"
            fill="#3B231A"
            stroke="#F2B93B"
            strokeWidth="3"
          />
          {/* Inner central spire */}
          <path d="M52 46 Q80 12 108 46 Z" fill="#4A2C21" stroke="#F2B93B" strokeWidth="2.5" />
        </g>

        {/* Tropical Coconut Palm */}
        <g transform="translate(310, 442)">
          <path d="M12 85 Q6 42 18 10" stroke="#7A4924" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M18 10 Q-12 2 -26 22" stroke="#2D9B4E" strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M18 10 Q-6 -14 -24 -4" stroke="#3BB55D" strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M18 10 Q48 0 60 22" stroke="#2D9B4E" strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M18 10 Q42 -14 58 -2" stroke="#3BB55D" strokeWidth="8" strokeLinecap="round" fill="none" />
        </g>
      </g>

      {/* Center Cultural Island: Candi Borobudur + Pura Ulun Danu / Raja Ampat Karsts */}
      {scene === 'papua-raja-ampat' ? (
        <g transform="translate(460, 468)">
          {/* Iconic Raja Ampat emerald karst islets */}
          <path d="M0 78 Q35 20 82 28 Q125 36 140 78 Z" fill="#2A8E59" />
          <path d="M120 82 Q165 10 220 20 Q272 28 292 82 Z" fill="#237A4C" />
          <path d="M260 80 Q298 34 345 40 Q382 46 400 80 Z" fill="#329F63" />
          {/* Rumah Honai Papua */}
          <g transform="translate(172, 26)">
            <rect x="14" y="28" width="44" height="28" rx="4" fill="#A66B3B" />
            <path d="M6 32 Q36 -10 66 32 Z" fill="#D9A05B" stroke="#7D4C22" strokeWidth="3" />
            <rect x="29" y="38" width="14" height="18" rx="7" fill="#4F2D14" />
          </g>
        </g>
      ) : (
        <g transform="translate(490, 446)">
          {/* Lush center island hill */}
          <path d="M-30 112 Q85 48 210 60 Q315 70 375 112 Z" fill={p.hillBack} />
          {/* Candi Borobudur stepped stone terrace + stupas */}
          <g transform="translate(65, 16) scale(0.9)">
            <rect x="16" y="64" width="168" height="22" rx="4" fill="#8C837A" stroke="#5E564E" strokeWidth="2.5" />
            <rect x="34" y="46" width="132" height="20" rx="4" fill="#9E958C" stroke="#5E564E" strokeWidth="2.5" />
            <rect x="54" y="30" width="92" height="18" rx="4" fill="#B0A79E" stroke="#5E564E" strokeWidth="2.5" />
            {/* Side stupas */}
            <path d="M46 46 Q54 26 62 46 Z" fill="#7D746B" />
            <path d="M138 46 Q146 26 154 46 Z" fill="#7D746B" />
            {/* Main Great Stupa */}
            <path d="M78 30 Q100 -4 122 30 Z" fill="#7D746B" stroke="#5E564E" strokeWidth="2.5" />
            <rect x="97" y="-8" width="6" height="14" rx="2" fill="#5E564E" />
          </g>
        </g>
      )}

      {/* Right Scenic Island: Pura Ulun Danu Bali + Penjor + Sailing Perahu Pinisi */}
      <g>
        <path
          d="M800 562 Q920 468 1065 482 Q1155 490 1240 545 L1240 640 L780 640 Z"
          fill={p.hillBack}
        />
        <path
          d="M830 595 Q1020 538 1240 590 L1240 655 L810 655 Z"
          fill={p.hillFront}
        />

        {/* Pura Ulun Danu Tiered Meru Pagoda (Bali) */}
        <g transform="translate(965, 368)">
          <rect x="26" y="114" width="68" height="26" rx="4" fill="#C9734B" stroke="#7A3C22" strokeWidth="2.5" />
          <rect x="48" y="120" width="24" height="20" rx="3" fill="#4F2615" />
          {/* 5-tier Meru thatched roof */}
          <path d="M10 116 L60 88 L110 116 Z" fill="#2E2623" stroke="#E8B948" strokeWidth="2" />
          <path d="M18 94 L60 68 L102 94 Z" fill="#382E2A" stroke="#E8B948" strokeWidth="2" />
          <path d="M26 74 L60 50 L94 74 Z" fill="#2E2623" stroke="#E8B948" strokeWidth="2" />
          <path d="M35 55 L60 35 L85 55 Z" fill="#382E2A" stroke="#E8B948" strokeWidth="2" />
          <path d="M44 39 L60 18 L76 39 Z" fill="#2E2623" stroke="#E8B948" strokeWidth="2" />
          <line x1="60" y1="8" x2="60" y2="20" stroke="#F2C94C" strokeWidth="3.5" strokeLinecap="round" />
        </g>

        {/* Swaying Balinese Penjor Bamboo Pole */}
        <g transform="translate(920, 412)">
          <path d="M16 112 Q8 42 42 12" stroke="#D9A441" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="42" cy="14" r="5" fill="#FFF3B0" />
          <path d="M34 22 L42 36 L28 34 Z" fill="#FFE066" />
        </g>

        {/* Gently bobbing Perahu Pinisi on the Nusantara Sea! */}
        <g transform="translate(760, 514)">
          <g>
            {/* Hull */}
            <path d="M8 46 Q48 64 98 46 L88 32 L18 32 Z" fill="#8C4A22" stroke="#4D250E" strokeWidth="2.5" />
            <path d="M14 40 L92 40" stroke="#F5C242" strokeWidth="3" />
            {/* Masts & Cream Pinisi Sails */}
            <line x1="38" y1="32" x2="38" y2="-16" stroke="#5C3016" strokeWidth="3" />
            <line x1="64" y1="32" x2="64" y2="-24" stroke="#5C3016" strokeWidth="3" />
            <path d="M36 -12 Q14 6 36 28 Z" fill="#FFF7E2" stroke="#D9B982" strokeWidth="1.5" />
            <path d="M62 -20 Q42 2 62 28 Z" fill="#FFFDF5" stroke="#D9B982" strokeWidth="1.5" />
            <path d="M66 -18 Q86 2 88 26 L66 26 Z" fill="#FFECC4" stroke="#D9B982" strokeWidth="1.5" />
            {/* Red-White Indonesian Pennant Flag */}
            <rect x="64" y="-26" width="14" height="5" fill="#E63946" />
            <rect x="64" y="-21" width="14" height="5" fill="#FFFFFF" />
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0 0; 8 -4; 0 0"
              dur="5s"
              repeatCount="indefinite"
            />
          </g>
        </g>
      </g>

      {/* Foreground Warm Woven Batik Tumpal & Songket Gold Bottom Strip */}
      <g transform="translate(0, 686)">
        <rect width="1200" height="74" fill="#185B45" />
        <rect width="1200" height="6" fill="#F5C84C" opacity="0.82" />
        <path
          d="M0 12 L30 34 L60 12 L90 34 L120 12 L150 34 L180 12 L210 34 L240 12 L270 34 L300 12 L330 34 L360 12 L390 34 L420 12 L450 34 L480 12 L510 34 L540 12 L570 34 L600 12 L630 34 L660 12 L690 34 L720 12 L750 34 L780 12 L810 34 L840 12 L870 34 L900 12 L930 34 L960 12 L990 34 L1020 12 L1050 34 L1080 12 L1110 34 L1140 12 L1170 34 L1200 12"
          fill="none"
          stroke="#F5C84C"
          strokeWidth="4"
          opacity="0.72"
        />
        <g fill="#FFE066" opacity="0.32">
          <circle cx="30" cy="52" r="4" />
          <circle cx="90" cy="52" r="4" />
          <circle cx="150" cy="52" r="4" />
          <circle cx="210" cy="52" r="4" />
          <circle cx="270" cy="52" r="4" />
          <circle cx="330" cy="52" r="4" />
          <circle cx="390" cy="52" r="4" />
          <circle cx="450" cy="52" r="4" />
          <circle cx="510" cy="52" r="4" />
          <circle cx="570" cy="52" r="4" />
          <circle cx="630" cy="52" r="4" />
          <circle cx="690" cy="52" r="4" />
          <circle cx="750" cy="52" r="4" />
          <circle cx="810" cy="52" r="4" />
          <circle cx="870" cy="52" r="4" />
          <circle cx="930" cy="52" r="4" />
          <circle cx="990" cy="52" r="4" />
          <circle cx="1050" cy="52" r="4" />
          <circle cx="1110" cy="52" r="4" />
          <circle cx="1170" cy="52" r="4" />
        </g>
      </g>
    </svg>
  );
}
