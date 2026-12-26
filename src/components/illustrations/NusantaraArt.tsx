import type { JSX } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { BilingualText } from '../../types/game';

export const AVATAR_OPTIONS: readonly {
  id: string;
  label: BilingualText;
  artKey: string;
}[] = [
  {
    id: 'orangutan',
    label: { id: 'Orangutan', en: 'Orangutan' },
    artKey: 'animal_orangutan',
  },
  {
    id: 'komodo',
    label: { id: 'Komodo', en: 'Komodo' },
    artKey: 'animal_komodo',
  },
  {
    id: 'cenderawasih',
    label: { id: 'Cenderawasih', en: 'Bird of Paradise' },
    artKey: 'animal_cenderawasih',
  },
  {
    id: 'badak',
    label: { id: 'Badak Jawa', en: 'Javan Rhino' },
    artKey: 'animal_badak',
  },
  {
    id: 'bekantan',
    label: { id: 'Bekantan', en: 'Proboscis Monkey' },
    artKey: 'animal_bekantan',
  },
  {
    id: 'jalak-bali',
    label: { id: 'Jalak Bali', en: 'Bali Starling' },
    artKey: 'animal_jalak_bali',
  },
] as const;

export function getAvatarArtKey(avatarId: string): string {
  const found = AVATAR_OPTIONS.find((opt) => opt.id === avatarId);
  return found ? found.artKey : 'animal_orangutan';
}

function renderArtContent(key: string): JSX.Element {
  switch (key) {
    // === ANIMALS ===
    case 'animal_orangutan':
    case 'orangutan':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F6E8D5" />
          {/* Ears */}
          <circle cx="28" cy="58" r="10" fill="#C96F4B" />
          <circle cx="92" cy="58" r="10" fill="#C96F4B" />
          {/* Fluffy hair head */}
          <circle cx="60" cy="60" r="34" fill="#C96F4B" />
          <path d="M32 45C36 28 84 28 88 45C92 64 82 88 60 88C38 88 28 64 32 45Z" fill="#B55B3A" />
          {/* Soft face */}
          <ellipse cx="60" cy="64" rx="22" ry="20" fill="#F2C9A0" />
          {/* Eyes */}
          <circle cx="51" cy="58" r="3.6" fill="#2F2A26" />
          <circle cx="69" cy="58" r="3.6" fill="#2F2A26" />
          <circle cx="52" cy="56.8" r="1.2" fill="#FFFDF8" />
          <circle cx="70" cy="56.8" r="1.2" fill="#FFFDF8" />
          {/* Nose & gentle smile */}
          <ellipse cx="60" cy="66" rx="5" ry="3.2" fill="#D99B6C" />
          <path d="M52 73C56 77 64 77 68 73" stroke="#2F2A26" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          {/* Leaf tuft */}
          <path d="M60 27C65 18 75 19 73 28C68 30 62 29 60 27Z" fill="#6B9080" />
        </>
      );

    case 'animal_gajah':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#E6EEF2" />
          {/* Big gentle ears */}
          <ellipse cx="28" cy="58" rx="16" ry="22" fill="#9AAEB8" />
          <ellipse cx="92" cy="58" rx="16" ry="22" fill="#9AAEB8" />
          <ellipse cx="30" cy="60" rx="10" ry="15" fill="#E8C7BE" />
          <ellipse cx="90" cy="60" rx="10" ry="15" fill="#E8C7BE" />
          {/* Head */}
          <circle cx="60" cy="56" r="27" fill="#A8BCC6" />
          {/* Trunk */}
          <path d="M54 66C54 84 64 94 74 88C78 85 75 79 70 81C66 82 64 76 65 66Z" fill="#9AAEB8" />
          {/* Tusks */}
          <path d="M46 69C44 77 48 80 51 74Z" fill="#FFFDF8" />
          <path d="M74 69C76 77 72 80 69 74Z" fill="#FFFDF8" />
          {/* Eyes */}
          <circle cx="49" cy="54" r="3.4" fill="#2F2A26" />
          <circle cx="71" cy="54" r="3.4" fill="#2F2A26" />
          <circle cx="44" cy="62" r="4" fill="#E6A99A" opacity="0.6" />
          <circle cx="76" cy="62" r="4" fill="#E6A99A" opacity="0.6" />
        </>
      );

    case 'animal_harimau':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#FBF0DC" />
          {/* Ears */}
          <circle cx="35" cy="36" r="10" fill="#E29252" />
          <circle cx="85" cy="36" r="10" fill="#E29252" />
          <circle cx="35" cy="36" r="5" fill="#FFFDF8" />
          <circle cx="85" cy="36" r="5" fill="#FFFDF8" />
          {/* Head */}
          <circle cx="60" cy="60" r="31" fill="#E69B56" />
          {/* Cheek fur */}
          <ellipse cx="60" cy="72" rx="22" ry="15" fill="#FFF7EB" />
          {/* Stripes */}
          <path d="M56 30L60 40L64 30" stroke="#5A3B28" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M31 54L41 57" stroke="#5A3B28" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M32 64L42 65" stroke="#5A3B28" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M89 54L79 57" stroke="#5A3B28" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M88 64L78 65" stroke="#5A3B28" strokeWidth="3.5" strokeLinecap="round" />
          {/* Eyes & nose */}
          <circle cx="48" cy="56" r="3.5" fill="#2F2A26" />
          <circle cx="72" cy="56" r="3.5" fill="#2F2A26" />
          <polygon points="55,64 65,64 60,70" fill="#C96F4B" />
          <path d="M54 75C57 78 63 78 66 75" stroke="#2F2A26" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      );

    case 'animal_badak':
    case 'badak':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#E7EFEA" />
          {/* Ears */}
          <ellipse cx="38" cy="37" rx="7" ry="11" fill="#8C999E" />
          <ellipse cx="82" cy="37" rx="7" ry="11" fill="#8C999E" />
          {/* Head */}
          <rect x="30" y="38" width="60" height="48" rx="24" fill="#9BA8AD" />
          {/* Armored cheek folds */}
          <path d="M34 62C40 58 46 60 48 66" stroke="#78858A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M86 62C80 58 74 60 72 66" stroke="#78858A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          {/* Iconic single Javan rhino horn */}
          <path d="M54 66L60 44L66 66Z" fill="#EAE0CE" stroke="#C5B8A1" strokeWidth="2" strokeLinejoin="round" />
          {/* Eyes & smile */}
          <circle cx="44" cy="56" r="3.4" fill="#2F2A26" />
          <circle cx="76" cy="56" r="3.4" fill="#2F2A26" />
          <path d="M51 75C56 79 64 79 69 75" stroke="#2F2A26" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </>
      );

    case 'animal_elang':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#EBF3F7" />
          {/* Wings */}
          <path d="M18 58C30 42 46 44 54 58C42 68 26 70 18 58Z" fill="#8D6447" />
          <path d="M102 58C90 42 74 44 66 58C78 68 94 70 102 58Z" fill="#8D6447" />
          {/* Body */}
          <ellipse cx="60" cy="68" rx="18" ry="22" fill="#A67A5B" />
          {/* Crown crest */}
          <path d="M54 34L60 20L64 33L70 23L68 37Z" fill="#7D5438" />
          {/* Head */}
          <circle cx="60" cy="46" r="15" fill="#F5E6D3" />
          <circle cx="54" cy="44" r="2.8" fill="#2F2A26" />
          <circle cx="66" cy="44" r="2.8" fill="#2F2A26" />
          {/* Beak */}
          <path d="M55 50H65L60 59Z" fill="#E9B85B" />
        </>
      );

    case 'animal_merak':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#E6F2EC" />
          {/* Tail fan */}
          <path d="M20 74C18 40 40 24 60 24C80 24 102 40 100 74Z" fill="#6B9080" />
          {/* Tail eyes */}
          <circle cx="36" cy="46" r="6" fill="#E9B85B" />
          <circle cx="36" cy="46" r="3" fill="#3B6F9C" />
          <circle cx="60" cy="36" r="6" fill="#E9B85B" />
          <circle cx="60" cy="36" r="3" fill="#3B6F9C" />
          <circle cx="84" cy="46" r="6" fill="#E9B85B" />
          <circle cx="84" cy="46" r="3" fill="#3B6F9C" />
          {/* Body & neck */}
          <ellipse cx="60" cy="76" rx="15" ry="18" fill="#3E8E8C" />
          <circle cx="60" cy="56" r="11" fill="#3E8E8C" />
          <circle cx="56" cy="55" r="2.3" fill="#2F2A26" />
          <circle cx="64" cy="55" r="2.3" fill="#2F2A26" />
          <polygon points="57,60 63,60 60,65" fill="#E9B85B" />
        </>
      );

    case 'animal_jalak_bali':
    case 'jalak-bali':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#E4F1F6" />
          {/* Branch */}
          <path d="M22 86C48 80 76 82 98 86" stroke="#9C7858" strokeWidth="5" strokeLinecap="round" />
          {/* Snow-white bird body */}
          <ellipse cx="60" cy="68" rx="22" ry="17" fill="#FFFDF8" stroke="#D9E2E6" strokeWidth="2" />
          {/* Wing */}
          <path d="M48 64C60 58 76 64 78 76C66 78 52 75 48 64Z" fill="#F1F5F7" />
          {/* Crest */}
          <path d="M48 40C42 28 54 24 62 34C66 26 76 30 70 42Z" fill="#FFFDF8" />
          {/* Head */}
          <circle cx="56" cy="48" r="14" fill="#FFFDF8" stroke="#D9E2E6" strokeWidth="1.5" />
          {/* Iconic blue eye mask */}
          <ellipse cx="52" cy="48" rx="6.5" ry="4.5" fill="#4BA3C7" />
          <circle cx="51" cy="48" r="2.4" fill="#2F2A26" />
          {/* Beak */}
          <polygon points="43,48 33,52 43,55" fill="#E9B85B" />
        </>
      );

    case 'animal_penyu':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#DFF0F5" />
          {/* Flippers */}
          <ellipse cx="32" cy="52" rx="14" ry="7" transform="rotate(-25 32 52)" fill="#6B9080" />
          <ellipse cx="88" cy="52" rx="14" ry="7" transform="rotate(25 88 52)" fill="#6B9080" />
          <ellipse cx="38" cy="82" rx="9" ry="5" transform="rotate(30 38 82)" fill="#6B9080" />
          <ellipse cx="82" cy="82" rx="9" ry="5" transform="rotate(-30 82 82)" fill="#6B9080" />
          {/* Head */}
          <circle cx="60" cy="33" r="11" fill="#7EA694" />
          <circle cx="56" cy="31" r="2.2" fill="#2F2A26" />
          <circle cx="64" cy="31" r="2.2" fill="#2F2A26" />
          {/* Shell */}
          <ellipse cx="60" cy="64" rx="23" ry="26" fill="#4E7D5B" />
          <polygon points="60,46 72,56 68,72 52,72 48,56" fill="#6B9080" stroke="#3F664A" strokeWidth="2" />
        </>
      );

    case 'animal_komodo':
    case 'komodo':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F6EBDC" />
          {/* Tail & body */}
          <path d="M24 76C34 86 68 88 86 74C96 66 96 52 84 48C68 42 46 48 36 62C30 68 22 70 24 76Z" fill="#7D8C6D" />
          {/* Spots */}
          <circle cx="54" cy="62" r="4" fill="#9AAA87" />
          <circle cx="68" cy="68" r="3.5" fill="#9AAA87" />
          {/* Friendly head */}
          <ellipse cx="82" cy="54" rx="18" ry="13" fill="#8C9C7A" />
          {/* Legs */}
          <rect x="46" y="76" width="8" height="12" rx="4" fill="#6B7A5C" />
          <rect x="72" y="74" width="8" height="12" rx="4" fill="#6B7A5C" />
          {/* Eye & smile */}
          <circle cx="86" cy="50" r="3" fill="#2F2A26" />
          <circle cx="87" cy="49" r="1" fill="#FFFDF8" />
          <path d="M78 58C84 61 92 60 96 57" stroke="#2F2A26" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {/* Tiny playful forked tongue */}
          <path d="M97 56L104 54M101 55L104 58" stroke="#D97757" strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case 'animal_bekantan':
    case 'bekantan':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#EBF3E8" />
          {/* Ears */}
          <circle cx="30" cy="56" r="9" fill="#D59A73" />
          <circle cx="90" cy="56" r="9" fill="#D59A73" />
          {/* Head fur */}
          <circle cx="60" cy="56" r="30" fill="#C97B4B" />
          {/* Face */}
          <ellipse cx="60" cy="60" rx="22" ry="20" fill="#F4C7A6" />
          {/* Eyes */}
          <circle cx="50" cy="54" r="3.2" fill="#2F2A26" />
          <circle cx="70" cy="54" r="3.2" fill="#2F2A26" />
          {/* Iconic gentle long nose */}
          <path d="M55 58C52 72 56 80 60 80C64 80 68 72 65 58Z" fill="#E5A27B" stroke="#C97B4B" strokeWidth="1.5" />
          <path d="M50 74C54 78 66 78 70 74" stroke="#2F2A26" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </>
      );

    case 'animal_enggang':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F3EFE4" />
          {/* Body */}
          <ellipse cx="52" cy="70" rx="20" ry="22" fill="#3B3632" />
          <path d="M40 76C48 84 60 84 68 76" stroke="#FFFDF8" strokeWidth="6" strokeLinecap="round" />
          {/* Head */}
          <circle cx="54" cy="46" r="14" fill="#3B3632" />
          <circle cx="58" cy="44" r="3" fill="#FFFDF8" />
          <circle cx="59" cy="44" r="1.5" fill="#2F2A26" />
          {/* Iconic curved hornbill casque & beak */}
          <path d="M64 40C84 36 96 44 98 54C84 54 72 52 64 52Z" fill="#E9B85B" />
          <path d="M64 38C74 28 84 30 82 40Z" fill="#D97757" />
        </>
      );

    case 'animal_anoa':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#EAF0EB" />
          {/* Horns */}
          <path d="M42 40L32 24" stroke="#5A4B41" strokeWidth="6" strokeLinecap="round" />
          <path d="M78 40L88 24" stroke="#5A4B41" strokeWidth="6" strokeLinecap="round" />
          {/* Ears */}
          <ellipse cx="32" cy="52" rx="9" ry="5" fill="#6F5E53" />
          <ellipse cx="88" cy="52" rx="9" ry="5" fill="#6F5E53" />
          {/* Head */}
          <rect x="34" y="38" width="52" height="46" rx="22" fill="#7D6B5F" />
          {/* Snout */}
          <ellipse cx="60" cy="72" rx="18" ry="12" fill="#B6A396" />
          <circle cx="54" cy="71" r="2.5" fill="#4A3E36" />
          <circle cx="66" cy="71" r="2.5" fill="#4A3E36" />
          {/* Eyes */}
          <circle cx="47" cy="54" r="3.4" fill="#2F2A26" />
          <circle cx="73" cy="54" r="3.4" fill="#2F2A26" />
        </>
      );

    case 'animal_tarsius':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#EFECE6" />
          {/* Big ears */}
          <ellipse cx="28" cy="46" rx="11" ry="15" transform="rotate(-20 28 46)" fill="#B59F8D" />
          <ellipse cx="92" cy="46" rx="11" ry="15" transform="rotate(20 92 46)" fill="#B59F8D" />
          {/* Head */}
          <circle cx="60" cy="60" r="28" fill="#A6907E" />
          {/* Iconic huge round eyes */}
          <circle cx="48" cy="56" r="11" fill="#E9B85B" stroke="#7A6555" strokeWidth="2" />
          <circle cx="72" cy="56" r="11" fill="#E9B85B" stroke="#7A6555" strokeWidth="2" />
          <circle cx="48" cy="56" r="6" fill="#2F2A26" />
          <circle cx="72" cy="56" r="6" fill="#2F2A26" />
          <circle cx="50" cy="54" r="2" fill="#FFFDF8" />
          <circle cx="74" cy="54" r="2" fill="#FFFDF8" />
          {/* Tiny smile */}
          <path d="M55 72C58 75 62 75 65 72" stroke="#2F2A26" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </>
      );

    case 'animal_nuri_raja':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#FCECE7" />
          {/* Green wing */}
          <path d="M62 56C82 54 92 70 84 88C70 88 60 76 62 56Z" fill="#5B8A68" />
          {/* Red body & head */}
          <ellipse cx="54" cy="68" rx="18" ry="22" fill="#D95F4C" />
          <circle cx="52" cy="44" r="15" fill="#D95F4C" />
          {/* Eye */}
          <circle cx="48" cy="42" r="3.4" fill="#FFFDF8" />
          <circle cx="47" cy="42" r="1.8" fill="#2F2A26" />
          {/* Curved beak */}
          <path d="M38 42C28 42 26 52 34 56C36 50 40 48 42 48Z" fill="#E9B85B" />
        </>
      );

    case 'animal_cenderawasih':
    case 'cenderawasih':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#FBF2DE" />
          {/* Flowing golden plumes */}
          <path d="M64 66C84 62 98 72 102 88" stroke="#E9B85B" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M62 72C80 74 92 84 92 96" stroke="#F2CA74" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M60 76C72 82 80 92 78 102" stroke="#D99B43" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* Body */}
          <ellipse cx="54" cy="66" rx="17" ry="14" fill="#9E5538" />
          {/* Golden crown & emerald throat */}
          <circle cx="46" cy="46" r="13" fill="#E9B85B" />
          <path d="M39 53C44 58 54 58 56 52Z" fill="#3E8E8C" />
          <circle cx="43" cy="45" r="2.6" fill="#2F2A26" />
          <polygon points="34,46 24,49 34,52" fill="#7BA7BC" />
        </>
      );

    case 'animal_kasuari':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#E8EEF3" />
          {/* Plumed dark body */}
          <ellipse cx="64" cy="74" rx="22" ry="18" fill="#3C3937" />
          {/* Blue neck & head */}
          <path d="M44 72C42 56 44 46 52 44C58 44 60 54 58 68Z" fill="#3B6F9C" />
          {/* Red wattle */}
          <ellipse cx="44" cy="58" rx="4" ry="7" fill="#D95F4C" />
          {/* Brown casque */}
          <path d="M46 42C44 26 58 24 60 38Z" fill="#8C6239" />
          <circle cx="49" cy="44" r="2.4" fill="#FFFDF8" />
          <circle cx="49" cy="44" r="1.2" fill="#2F2A26" />
          <polygon points="43,46 32,49 43,51" fill="#5E564F" />
        </>
      );

    // === FRUITS ===
    case 'fruit_pisang':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#FBF5DF" />
          <path d="M32 76C48 92 84 82 88 38C82 46 68 68 38 66Z" fill="#F2CB5B" stroke="#D4A63A" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M84 36L90 30" stroke="#7D644B" strokeWidth="4" strokeLinecap="round" />
        </>
      );

    case 'fruit_mangga':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#FCF0DE" />
          <path d="M62 28C82 32 88 58 76 80C66 94 42 92 38 76C34 60 44 26 62 28Z" fill="#EFA852" />
          <path d="M62 28C72 30 78 44 74 58" stroke="#D97757" strokeWidth="6" strokeLinecap="round" opacity="0.45" />
          <path d="M60 28C66 18 78 20 76 30C70 32 64 31 60 28Z" fill="#6B9080" />
        </>
      );

    case 'fruit_rambutan':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#FBEAE6" />
          {/* Fuzzy hairs */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="60"
              y1="60"
              x2={60 + Math.cos((deg * Math.PI) / 180) * 36}
              y2={60 + Math.sin((deg * Math.PI) / 180) * 36}
              stroke="#C95A4B"
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}
          <circle cx="60" cy="60" r="24" fill="#D96857" />
          <circle cx="52" cy="52" r="5" fill="#F4A596" opacity="0.5" />
        </>
      );

    case 'fruit_manggis':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F2EBF5" />
          <circle cx="60" cy="64" r="27" fill="#6D4678" />
          {/* Green calyx crown */}
          <path d="M44 40C50 32 58 34 60 40C62 34 70 32 76 40C70 46 50 46 44 40Z" fill="#6B9080" />
          <line x1="60" y1="36" x2="60" y2="26" stroke="#5A7A6B" strokeWidth="4" strokeLinecap="round" />
        </>
      );

    case 'fruit_salak':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F4ECE2" />
          <path d="M60 26C78 44 84 68 74 84C64 94 56 94 46 84C36 68 42 44 60 26Z" fill="#8C593B" />
          <path d="M48 56L60 66L72 56M46 70L60 80L74 70" stroke="#6E4127" strokeWidth="2.5" fill="none" />
        </>
      );

    case 'fruit_kelapa':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#E8F4EC" />
          <circle cx="60" cy="64" r="28" fill="#6B9080" />
          <ellipse cx="60" cy="48" rx="18" ry="8" fill="#FFFDF8" />
          {/* Straw */}
          <path d="M62 48L72 24L84 22" stroke="#D97757" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      );

    case 'fruit_pepaya':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#FCEEE0" />
          <ellipse cx="60" cy="62" rx="22" ry="30" fill="#E89454" />
          <ellipse cx="60" cy="62" rx="13" ry="20" fill="#F4B272" />
          <circle cx="57" cy="54" r="2.5" fill="#3B3632" />
          <circle cx="63" cy="58" r="2.5" fill="#3B3632" />
          <circle cx="58" cy="66" r="2.5" fill="#3B3632" />
          <circle cx="63" cy="70" r="2.5" fill="#3B3632" />
        </>
      );

    case 'fruit_jeruk':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F4F5E2" />
          <circle cx="60" cy="64" r="28" fill="#E9B85B" />
          <path d="M60 36C66 26 78 26 76 36C70 38 64 38 60 36Z" fill="#6B9080" />
          <circle cx="50" cy="56" r="2" fill="#D49A3A" />
          <circle cx="70" cy="62" r="2" fill="#D49A3A" />
          <circle cx="56" cy="72" r="2" fill="#D49A3A" />
        </>
      );

    case 'fruit_jambu':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#FCEAED" />
          <path d="M52 34H68L78 74C78 86 42 86 42 74Z" fill="#E07684" />
          <line x1="60" y1="34" x2="60" y2="24" stroke="#6B9080" strokeWidth="4" strokeLinecap="round" />
          <path d="M60 28C70 22 76 28 70 34Z" fill="#6B9080" />
        </>
      );

    case 'fruit_matoa':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F5EDF0" />
          <ellipse cx="48" cy="66" rx="15" ry="19" fill="#9E5B6B" />
          <ellipse cx="72" cy="62" rx="15" ry="19" fill="#B56E7D" />
          <path d="M48 47L60 30L72 43" stroke="#6B9080" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      );

    // === FOODS ===
    case 'food_bika_ambon':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#FBF3DE" />
          <rect x="28" y="48" width="64" height="36" rx="10" fill="#E9B85B" />
          <rect x="28" y="42" width="64" height="12" rx="6" fill="#C98A3A" />
          {/* Honeycomb dots */}
          <circle cx="42" cy="62" r="2.5" fill="#B8762C" />
          <circle cx="54" cy="70" r="2.5" fill="#B8762C" />
          <circle cx="66" cy="62" r="2.5" fill="#B8762C" />
          <circle cx="78" cy="70" r="2.5" fill="#B8762C" />
        </>
      );

    case 'food_rendang':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F7ECE4" />
          <ellipse cx="60" cy="72" rx="34" ry="16" fill="#FFFDF8" stroke="#D9CBB8" strokeWidth="3" />
          <ellipse cx="48" cy="64" rx="12" ry="9" fill="#7D4329" />
          <ellipse cx="70" cy="64" rx="13" ry="9" fill="#8C4D30" />
          <ellipse cx="60" cy="56" rx="11" ry="8" fill="#6E3820" />
          <path d="M44 40C46 34 50 34 48 28M60 38C62 32 66 32 64 26" stroke="#C9A88A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      );

    case 'food_pempek':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F5EFE6" />
          <ellipse cx="60" cy="72" rx="34" ry="15" fill="#FFFDF8" stroke="#D9CBB8" strokeWidth="3" />
          <ellipse cx="48" cy="64" rx="14" ry="8" fill="#EED9B7" stroke="#CFAF7E" strokeWidth="2" />
          <ellipse cx="72" cy="66" rx="14" ry="8" fill="#EED9B7" stroke="#CFAF7E" strokeWidth="2" />
          <circle cx="60" cy="52" r="10" fill="#5A3A28" />
        </>
      );

    case 'food_surabi':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F6F1E6" />
          <ellipse cx="60" cy="70" rx="32" ry="16" fill="#F2E2C4" stroke="#D4B88A" strokeWidth="3" />
          <ellipse cx="60" cy="66" rx="22" ry="10" fill="#7CB383" opacity="0.7" />
          <circle cx="52" cy="66" r="2" fill="#5A8A61" />
          <circle cx="64" cy="64" r="2" fill="#5A8A61" />
          <circle cx="70" cy="68" r="2" fill="#5A8A61" />
        </>
      );

    case 'food_klepon':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#EAF4EC" />
          <path d="M26 74C40 86 80 86 94 74L86 64H34Z" fill="#6B9080" />
          <circle cx="46" cy="62" r="13" fill="#7CB383" />
          <circle cx="74" cy="62" r="13" fill="#7CB383" />
          <circle cx="60" cy="48" r="13" fill="#89C090" />
          {/* Coconut flakes */}
          <circle cx="56" cy="44" r="1.8" fill="#FFFDF8" />
          <circle cx="64" cy="46" r="1.8" fill="#FFFDF8" />
          <circle cx="44" cy="60" r="1.8" fill="#FFFDF8" />
          <circle cx="75" cy="60" r="1.8" fill="#FFFDF8" />
        </>
      );

    case 'food_sate_lilit':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#FAF0E4" />
          {[42, 60, 78].map((x) => (
            <g key={x}>
              <line x1={x} y1="88" x2={x} y2="34" stroke="#D4B88A" strokeWidth="4" strokeLinecap="round" />
              <rect x={x - 7} y="38" width="14" height="32" rx="7" fill="#C97349" />
            </g>
          ))}
        </>
      );

    case 'food_taliwang':
    case 'food_soto_banjar':
    case 'food_coto_makassar':
    case 'food_papeda':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#FBF2E4" />
          {/* Warm Nusantara bowl */}
          <path d="M26 56H94C92 78 78 90 60 90C42 90 28 78 26 56Z" fill="#D97757" />
          <ellipse cx="60" cy="56" rx="34" ry="10" fill={key === 'food_papeda' ? '#F2D27A' : '#E8B86B'} />
          <circle cx="50" cy="56" r="5" fill="#6B9080" />
          <circle cx="68" cy="55" r="6" fill="#FFFDF8" opacity="0.85" />
          <path d="M46 38C48 32 52 32 50 26M62 36C64 30 68 30 66 24" stroke="#C9A88A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      );

    // === CULTURE, INSTRUMENTS & LANDMARKS ===
    case 'culture_ulos':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F5ECE9" />
          <rect x="34" y="24" width="52" height="72" rx="8" fill="#A64B4B" />
          <rect x="34" y="34" width="52" height="10" fill="#E9B85B" />
          <rect x="34" y="54" width="52" height="12" fill="#3B3632" />
          <rect x="34" y="74" width="52" height="8" fill="#E9B85B" />
          <path d="M38 60H82" stroke="#FFFDF8" strokeWidth="2.5" strokeDasharray="5 4" />
        </>
      );

    case 'culture_rumah_gadang':
    case 'sticker_r2':
    case 'sticker_r2_rumah_gadang':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F8ECE4" />
          {/* Iconic buffalo-horn curved roof */}
          <path d="M18 44C32 54 44 54 60 40C76 54 88 54 102 44L90 66H30Z" fill="#B85B43" />
          <path d="M26 52C38 58 48 58 60 48C72 58 82 58 94 52" stroke="#E9B85B" strokeWidth="2.5" fill="none" />
          {/* Wooden house body */}
          <rect x="34" y="66" width="52" height="22" rx="3" fill="#8C5A3C" />
          <rect x="44" y="71" width="10" height="10" rx="2" fill="#F5E6D3" />
          <rect x="66" y="71" width="10" height="10" rx="2" fill="#F5E6D3" />
          {/* Stilts */}
          <line x1="40" y1="88" x2="40" y2="96" stroke="#6E442C" strokeWidth="4" />
          <line x1="80" y1="88" x2="80" y2="96" stroke="#6E442C" strokeWidth="4" />
        </>
      );

    case 'culture_angklung':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F6F1E2" />
          {/* Frame */}
          <rect x="28" y="30" width="6" height="62" rx="3" fill="#B88B52" />
          <rect x="86" y="30" width="6" height="62" rx="3" fill="#B88B52" />
          <rect x="24" y="80" width="72" height="8" rx="4" fill="#9E7340" />
          <rect x="26" y="42" width="68" height="5" rx="2.5" fill="#9E7340" />
          {/* Bamboo chime tubes */}
          <rect x="40" y="28" width="12" height="52" rx="4" fill="#E3C07B" stroke="#B88B52" strokeWidth="2" />
          <rect x="56" y="36" width="12" height="44" rx="4" fill="#E9C98A" stroke="#B88B52" strokeWidth="2" />
          <rect x="70" y="46" width="10" height="34" rx="4" fill="#E3C07B" stroke="#B88B52" strokeWidth="2" />
        </>
      );

    case 'culture_wayang':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F9EFE0" />
          {/* Warm lantern glow */}
          <circle cx="60" cy="56" r="34" fill="#F4D799" opacity="0.65" />
          {/* Wayang silhouette */}
          <path d="M60 26L68 38L64 46L76 62L66 86H54L44 62L56 46L52 38Z" fill="#5A3E2B" />
          <line x1="60" y1="86" x2="60" y2="100" stroke="#8C6239" strokeWidth="3.5" strokeLinecap="round" />
        </>
      );

    case 'culture_penjor':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#E6F3F2" />
          {/* Graceful curving bamboo penjor */}
          <path d="M40 96C38 56 46 28 76 26C86 26 92 34 86 44" stroke="#6B9080" strokeWidth="5" strokeLinecap="round" fill="none" />
          {/* Golden janur tassels */}
          <path d="M84 44L80 58L88 58Z" fill="#E9B85B" />
          <path d="M66 32L60 44L70 44Z" fill="#F2CA74" />
          <path d="M48 48L40 58L52 58Z" fill="#E9B85B" />
        </>
      );

    case 'culture_sasando':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F8EEE3" />
          {/* Lontar palm leaf fan resonator */}
          <path d="M30 82C22 46 40 24 60 24C80 24 98 46 90 82Z" fill="#E8C992" stroke="#C9A363" strokeWidth="2.5" />
          {/* Center bamboo & strings */}
          <rect x="55" y="28" width="10" height="62" rx="5" fill="#9E6B43" />
          <line x1="46" y1="36" x2="46" y2="78" stroke="#FFFDF8" strokeWidth="2" />
          <line x1="74" y1="36" x2="74" y2="78" stroke="#FFFDF8" strokeWidth="2" />
        </>
      );

    case 'culture_klotok':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#E3F0F4" />
          {/* River waves */}
          <path d="M18 82C32 76 46 86 60 80C74 74 88 86 102 80" stroke="#7BA7BC" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* Canopy & boat hull */}
          <rect x="38" y="48" width="44" height="16" rx="4" fill="#6B9080" />
          <path d="M24 66H96L86 78H34Z" fill="#B8763C" />
        </>
      );

    case 'culture_pinisi':
    case 'pinisi':
    case 'boat_pinisi':
    case 'sticker_r8':
    case 'sticker_r8_perahu_pinisi':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#DFEEF5" />
          {/* Sun */}
          <circle cx="88" cy="32" r="9" fill="#E9B85B" />
          {/* Twin masts */}
          <line x1="48" y1="30" x2="48" y2="72" stroke="#7D5438" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="72" y1="24" x2="72" y2="72" stroke="#7D5438" strokeWidth="3.5" strokeLinecap="round" />
          {/* Billowing Pinisi sails */}
          <path d="M48 32L24 66H48Z" fill="#FFFDF8" stroke="#D9CFC1" strokeWidth="1.5" />
          <path d="M72 26L52 66H72Z" fill="#FFFDF8" stroke="#D9CFC1" strokeWidth="1.5" />
          <path d="M72 34L94 66H72Z" fill="#F8EFE2" stroke="#D9CFC1" strokeWidth="1.5" />
          {/* Wooden hull */}
          <path d="M22 70H98L88 84H32Z" fill="#B86B43" />
          <path d="M32 76H88" stroke="#E9B85B" strokeWidth="2.5" />
          {/* Gentle sea wave */}
          <path d="M16 88C30 83 46 92 60 87C74 82 90 92 104 87" stroke="#5E95B0" strokeWidth="4" strokeLinecap="round" fill="none" />
        </>
      );

    case 'culture_tifa':
    case 'sticker_r9':
    case 'sticker_r9_tifa_rempah':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F2EAF0" />
          {/* Hourglass Tifa drum */}
          <path d="M42 26H78L70 60L78 92H42L50 60Z" fill="#8B5A43" />
          <ellipse cx="60" cy="26" rx="18" ry="6" fill="#F5E6D3" stroke="#C9A882" strokeWidth="2" />
          {/* Carved motif */}
          <path d="M48 48L60 54L72 48M48 72L60 66L72 72" stroke="#E9B85B" strokeWidth="2.5" fill="none" />
          {/* Clove & nutmeg spice dots */}
          <circle cx="30" cy="68" r="6" fill="#A65E46" />
          <circle cx="90" cy="66" r="5" fill="#6B9080" />
        </>
      );

    case 'culture_honai':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#E8F2EE" />
          {/* Round thatched roof */}
          <path d="M26 62C26 32 94 32 94 62Z" fill="#D4A65A" />
          {/* Wooden walls */}
          <rect x="34" y="62" width="52" height="28" rx="4" fill="#8C5A3C" />
          {/* Cozy door */}
          <path d="M52 90V72C52 68 68 68 68 72V90Z" fill="#4A3426" />
        </>
      );

    // === LANDMARKS ===
    case 'landmark_toba':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#E4F1F4" />
          <path d="M16 70L44 38L68 64L84 44L104 70Z" fill="#6B9080" />
          <ellipse cx="60" cy="80" rx="42" ry="14" fill="#7BA7BC" />
          <circle cx="84" cy="28" r="8" fill="#E9B85B" />
        </>
      );

    case 'landmark_monas':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#FBF2E4" />
          <path d="M54 32L60 18L66 32Z" fill="#E9B85B" />
          <rect x="55" y="32" width="10" height="44" fill="#FFFDF8" stroke="#D9CFC1" strokeWidth="2" />
          <path d="M40 76H80L72 86H48Z" fill="#EAE0CE" />
          <rect x="32" y="86" width="56" height="8" rx="4" fill="#D97757" />
        </>
      );

    case 'landmark_borobudur':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F5EFE6" />
          <rect x="24" y="76" width="72" height="12" rx="3" fill="#9C8B7B" />
          <rect x="32" y="64" width="56" height="12" rx="3" fill="#A89787" />
          <rect x="40" y="52" width="40" height="12" rx="3" fill="#B5A494" />
          {/* Main bell stupa */}
          <path d="M48 52C48 36 72 36 72 52Z" fill="#8C7A6A" />
          <line x1="60" y1="36" x2="60" y2="24" stroke="#8C7A6A" strokeWidth="4" strokeLinecap="round" />
        </>
      );

    case 'landmark_kelimutu':
    case 'landmark_bromo':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#EDF3F0" />
          <path d="M14 86L46 38H74L106 86Z" fill="#7B8C74" />
          <ellipse cx="52" cy="56" rx="12" ry="6" fill="#5EA6A6" />
          <ellipse cx="72" cy="62" rx="10" ry="5" fill="#7BA7BC" />
          <circle cx="86" cy="28" r="8" fill="#E9B85B" />
        </>
      );

    // === REGION STICKER COMPOSITES ===
    case 'sticker_r1':
    case 'sticker_r1_orangutan_toba':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#E5F1EC" />
          <path d="M16 74L42 46L66 74Z" fill="#6B9080" opacity="0.65" />
          <ellipse cx="60" cy="86" rx="38" ry="10" fill="#7BA7BC" />
          <circle cx="62" cy="54" r="24" fill="#C96F4B" />
          <ellipse cx="62" cy="58" rx="16" ry="14" fill="#F2C9A0" />
          <circle cx="56" cy="54" r="2.8" fill="#2F2A26" />
          <circle cx="68" cy="54" r="2.8" fill="#2F2A26" />
          <path d="M56 64C60 67 64 67 68 64" stroke="#2F2A26" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </>
      );

    case 'sticker_r3':
    case 'sticker_r3_angklung_badak':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#FBF2DE" />
          {/* Mini Angklung left */}
          <rect x="24" y="34" width="8" height="44" rx="3" fill="#D4A65A" />
          <rect x="36" y="42" width="8" height="36" rx="3" fill="#E9C98A" />
          {/* Friendly Javan rhino right */}
          <rect x="48" y="44" width="46" height="38" rx="18" fill="#9BA8AD" />
          <path d="M67 66L71 48L75 66Z" fill="#FFFDF8" />
          <circle cx="60" cy="58" r="2.8" fill="#2F2A26" />
          <circle cx="82" cy="58" r="2.8" fill="#2F2A26" />
        </>
      );

    case 'sticker_r4':
    case 'sticker_r4_borobudur_wayang':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F6EDE2" />
          <circle cx="84" cy="34" r="10" fill="#E9B85B" opacity="0.7" />
          <rect x="24" y="76" width="72" height="12" rx="3" fill="#9C8B7B" />
          <rect x="34" y="64" width="52" height="12" rx="3" fill="#B5A494" />
          <path d="M46 64C46 44 74 44 74 64Z" fill="#8C7A6A" />
          <line x1="60" y1="44" x2="60" y2="30" stroke="#8C7A6A" strokeWidth="4" strokeLinecap="round" />
        </>
      );

    case 'sticker_r5':
    case 'sticker_r5_jalak_penjor':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#E3F2F2" />
          <path d="M84 94C84 54 78 28 54 26" stroke="#6B9080" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <path d="M54 26L48 38L58 38Z" fill="#E9B85B" />
          <ellipse cx="52" cy="70" rx="20" ry="15" fill="#FFFDF8" />
          <circle cx="48" cy="54" r="12" fill="#FFFDF8" />
          <ellipse cx="44" cy="54" rx="5" ry="3.5" fill="#4BA3C7" />
          <circle cx="43" cy="54" r="2" fill="#2F2A26" />
          <polygon points="36,54 28,57 36,60" fill="#E9B85B" />
        </>
      );

    case 'sticker_r6':
    case 'sticker_r6_komodo_sasando':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F8ECE0" />
          {/* Mini Sasando fan */}
          <path d="M24 68C20 44 32 28 46 28C58 28 66 44 62 68Z" fill="#E8C992" />
          {/* Friendly Komodo */}
          <ellipse cx="72" cy="72" rx="26" ry="14" fill="#7D8C6D" />
          <circle cx="88" cy="66" r="10" fill="#8C9C7A" />
          <circle cx="91" cy="64" r="2.2" fill="#2F2A26" />
        </>
      );

    case 'sticker_r7':
    case 'sticker_r7_bekantan_enggang':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#E8F3E8" />
          <circle cx="48" cy="62" r="22" fill="#C97B4B" />
          <ellipse cx="48" cy="64" rx="16" ry="14" fill="#F4C7A6" />
          <circle cx="42" cy="60" r="2.4" fill="#2F2A26" />
          <circle cx="54" cy="60" r="2.4" fill="#2F2A26" />
          <path d="M45 63C44 72 46 76 48 76C50 76 52 72 51 63Z" fill="#E5A27B" />
          {/* Hornbill silhouette accent */}
          <path d="M72 42C86 38 96 44 96 52C86 52 78 50 72 50Z" fill="#E9B85B" />
          <circle cx="70" cy="46" r="8" fill="#3B3632" />
        </>
      );

    case 'sticker_r10':
    case 'sticker_r10_cenderawasih_raja_ampat':
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#DFF2F3" />
          {/* Raja Ampat emerald karst islets */}
          <path d="M16 84C24 66 40 66 46 84Z" fill="#4E7D5B" />
          <path d="M72 84C80 62 98 62 104 84Z" fill="#6B9080" />
          <path d="M14 86C34 80 86 92 106 86" stroke="#3E8E8C" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* Golden Cenderawasih soaring above */}
          <path d="M58 54C74 50 86 56 92 66" stroke="#E9B85B" strokeWidth="5" strokeLinecap="round" fill="none" />
          <ellipse cx="52" cy="52" rx="14" ry="10" fill="#9E5538" />
          <circle cx="44" cy="42" r="9" fill="#E9B85B" />
          <circle cx="42" cy="41" r="2" fill="#2F2A26" />
        </>
      );

    // === COLORS ===
    case 'color_terracotta':
      return <ColorBubbleArt hex="#D87A68" />;
    case 'color_turmeric':
      return <ColorBubbleArt hex="#E8C468" />;
    case 'color_pandan':
      return <ColorBubbleArt hex="#7CB383" />;
    case 'color_ocean':
      return <ColorBubbleArt hex="#6EA8C7" />;
    case 'color_sunset':
      return <ColorBubbleArt hex="#E79B6E" />;
    case 'color_lavender':
      return <ColorBubbleArt hex="#A78BB8" />;

    // === GRACEFUL PASTEL FALLBACK ===
    default:
      return (
        <>
          <circle cx="60" cy="60" r="52" fill="#F4EDE1" />
          <circle cx="80" cy="36" r="10" fill="#E9B85B" />
          <path d="M24 74C38 56 64 56 76 74Z" fill="#6B9080" />
          <path d="M58 74C68 62 84 62 94 74Z" fill="#82A696" />
          <path
            d="M20 82C34 76 48 86 62 80C76 74 90 86 100 80"
            stroke="#7BA7BC"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
        </>
      );
  }
}

function ColorBubbleArt({ hex }: { hex: string }): JSX.Element {
  return (
    <>
      <circle cx="60" cy="60" r="46" fill={hex} opacity="0.22" />
      <circle cx="60" cy="60" r="34" fill={hex} />
      <ellipse cx="48" cy="46" rx="9" ry="5" transform="rotate(-30 48 46)" fill="#FFFDF8" opacity="0.55" />
    </>
  );
}

const ART_3D_CLAY_MAP: Record<string, string> = {
  animal_orangutan: '/art/3d/animal_orangutan.jpg',
  orangutan: '/art/3d/animal_orangutan.jpg',
  sticker_r1_orangutan_toba: '/art/3d/animal_orangutan.jpg',

  animal_komodo: '/art/3d/animal_komodo.jpg',
  komodo: '/art/3d/animal_komodo.jpg',
  sticker_r6_komodo_sasando: '/art/3d/animal_komodo.jpg',

  animal_cenderawasih: '/art/3d/animal_cenderawasih.jpg',
  cenderawasih: '/art/3d/animal_cenderawasih.jpg',
  sticker_r10_cenderawasih_raja_ampat: '/art/3d/animal_cenderawasih.jpg',

  animal_badak: '/art/3d/animal_badak.jpg',
  badak: '/art/3d/animal_badak.jpg',

  animal_bekantan: '/art/3d/animal_bekantan.jpg',
  bekantan: '/art/3d/animal_bekantan.jpg',
  sticker_r7_bekantan_enggang: '/art/3d/animal_bekantan.jpg',

  animal_jalak_bali: '/art/3d/animal_jalak_bali.jpg',
  'jalak-bali': '/art/3d/animal_jalak_bali.jpg',
  sticker_r5_jalak_penjor: '/art/3d/animal_jalak_bali.jpg',

  animal_harimau: '/art/3d/animal_harimau.jpg',
  harimau: '/art/3d/animal_harimau.jpg',

  fruit_pisang: '/art/3d/fruit_pisang.jpg',
  fruit_mangga: '/art/3d/fruit_mangga.jpg',
  food_klepon: '/art/3d/food_klepon.jpg',

  culture_pinisi: '/art/3d/culture_pinisi.jpg',
  pinisi: '/art/3d/culture_pinisi.jpg',
  landmark_pinisi: '/art/3d/culture_pinisi.jpg',
  sticker_r8_perahu_pinisi: '/art/3d/culture_pinisi.jpg',

  landmark_rumah_gadang: '/art/3d/landmark_rumah_gadang.jpg',
  culture_rumah_gadang: '/art/3d/landmark_rumah_gadang.jpg',
  sticker_r2_rumah_gadang: '/art/3d/landmark_rumah_gadang.jpg',

  culture_angklung: '/art/3d/culture_angklung.jpg',
  sticker_r3_angklung_badak: '/art/3d/culture_angklung.jpg',
};

export function NusantaraArt({
  artKey,
  className = 'w-16 h-16',
  animate = false,
}: {
  artKey: string;
  className?: string;
  animate?: boolean;
}): JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const claySrc = ART_3D_CLAY_MAP[artKey];

  const visual = claySrc ? (
    <div
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-[26%] bg-[#FFFDF8] border-2 border-[#FFFDF8] ${className}`}
      style={{
        boxShadow:
          '0 8px 18px -6px rgba(47, 42, 38, 0.22), 0 2px 6px rgba(47, 42, 38, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
      }}
      aria-hidden="true"
    >
      <img
        src={claySrc}
        alt=""
        draggable={false}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover scale-[1.06] select-none pointer-events-none"
      />
    </div>
  ) : (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {renderArtContent(artKey)}
    </svg>
  );

  if (!animate || prefersReducedMotion) {
    return visual;
  }

  return (
    <motion.div
      className="inline-flex items-center justify-center"
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      {visual}
    </motion.div>
  );
}
