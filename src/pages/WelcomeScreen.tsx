import { useState, type FormEvent, type JSX } from 'react';
import { motion } from 'framer-motion';
import { Plus, Sparkles, ArrowRight } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { InstallAppButton } from '../components/InstallAppButton';
import { NusantaraBackdrop } from '../components/NusantaraBackdrop';
import {
  AVATAR_OPTIONS,
  NusantaraArt,
  getAvatarArtKey,
} from '../components/illustrations/NusantaraArt';
import { useApp } from '../context/AppContext';
import { audioManager } from '../audio/audioManager';
import type { AgeTier, BilingualText } from '../types/game';

const AGE_TIERS: readonly {
  tier: AgeTier;
  badge: BilingualText;
  subtitle: BilingualText;
}[] = [
  {
    tier: '1-2',
    badge: { id: '1-2 Tahun', en: 'Ages 1-2' },
    subtitle: { id: 'Sapa & Suara', en: 'Tap & Sound' },
  },
  {
    tier: '3-4',
    badge: { id: '3-4 Tahun', en: 'Ages 3-4' },
    subtitle: { id: 'Hewan & Musik', en: 'Animals & Music' },
  },
  {
    tier: '5-6',
    badge: { id: '5-6 Tahun', en: 'Ages 5-6' },
    subtitle: { id: 'Hitung & Huruf', en: 'Count & Letters' },
  },
  {
    tier: '7-8',
    badge: { id: '7-8 Tahun', en: 'Ages 7-8' },
    subtitle: { id: 'Berlayar & Warung', en: 'Sail & Market' },
  },
  {
    tier: '9-10',
    badge: { id: '9-10 Tahun', en: 'Ages 9-10' },
    subtitle: { id: 'Logika & Pecahan', en: 'Logic & Fractions' },
  },
] as const;

export function WelcomeScreen({
  onEnterMap,
}: {
  onEnterMap: () => void;
}): JSX.Element {
  const { state, language, setLanguage, addProfile, selectProfile } = useApp();
  const hasProfiles = state.profiles.length > 0;
  const [showCreator, setShowCreator] = useState<boolean>(!hasProfiles);
  const [name, setName] = useState<string>('');
  const [avatarId, setAvatarId] = useState<string>(AVATAR_OPTIONS[0].id);
  const [ageTier, setAgeTier] = useState<AgeTier>('3-4');

  const isId = language === 'id';

  const handleSelectExisting = (profileId: string) => {
    audioManager.unlock();
    audioManager.playSfx('tap');
    selectProfile(profileId);
    onEnterMap();
  };

  const handleCreateProfile = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    audioManager.unlock();
    audioManager.playSfx('success');
    addProfile({ name: trimmed, avatarId, ageTier });
    onEnterMap();
  };

  return (
    <main
      className="relative min-h-[100dvh] w-full flex flex-col items-center justify-between px-4 py-5 sm:px-6 overflow-x-hidden overflow-y-auto"
      style={{
        background:
          'linear-gradient(180deg, #5CC8FF 0%, #9EE2FF 42%, #47C5D6 72%, #1CA3BE 100%)',
        color: 'var(--color-ink)',
      }}
    >
      {/* Rich Nusantara Cultural Scenery (Rumah Gadang, Borobudur, Pura Bali, Perahu Pinisi, Batik) */}
      <NusantaraBackdrop scene="archipelago-hub" className="fixed inset-0 w-full h-full pointer-events-none" />

      {/* Top Bar: Glossy Bilingual Pill */}
      <header className="relative z-10 w-full max-w-2xl flex items-center justify-between">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 shadow-md text-xs font-bold text-[#0E7994]">
          <Sparkles className="w-4 h-4 text-[#FF6E42]" />
          <span>{isId ? 'Petualangan Cerdas Anak Indonesia' : 'Smart Indonesian Kids Adventure'}</span>
        </div>

        <div
          className="inline-flex items-center rounded-full p-1 bg-white/95 shadow-md border-2 border-white"
          role="group"
          aria-label={isId ? 'Pilih Bahasa' : 'Choose Language'}
        >
          <button
            type="button"
            data-testid="lang-toggle-id"
            onClick={() => {
              audioManager.unlock();
              audioManager.playSfx('tap');
              setLanguage('id');
            }}
            className="px-3.5 py-1.5 rounded-full text-sm font-bold transition-colors cursor-pointer"
            style={{
              backgroundColor: isId ? 'var(--color-accent)' : 'transparent',
              color: isId ? '#FFFFFF' : 'var(--color-ink-soft)',
            }}
          >
            ID
          </button>
          <button
            type="button"
            data-testid="lang-toggle-en"
            onClick={() => {
              audioManager.unlock();
              audioManager.playSfx('tap');
              setLanguage('en');
            }}
            className="px-3.5 py-1.5 rounded-full text-sm font-bold transition-colors cursor-pointer"
            style={{
              backgroundColor: !isId ? 'var(--color-accent)' : 'transparent',
              color: !isId ? '#FFFFFF' : 'var(--color-ink-soft)',
            }}
          >
            EN
          </button>
        </div>
      </header>

      {/* Floating Hero Mascots + Main Storybook Game Card */}
      <motion.section
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="surface-storybook relative z-10 w-full max-w-2xl my-4 rounded-[34px] p-5 sm:p-8 border-4 border-white"
      >
        <div className="flex flex-col items-center text-center mb-5">
          <div className="flex items-center justify-center gap-3 mb-2">
            <NusantaraArt artKey="animal_orangutan" className="w-16 h-16 sm:w-20 sm:h-20" animate />
            <NusantaraArt artKey="culture_pinisi" className="w-20 h-20 sm:w-24 sm:h-24" animate />
            <NusantaraArt artKey="animal_komodo" className="w-16 h-16 sm:w-20 sm:h-20" animate />
          </div>
          <BrandLogo size="md" showTagline language={language} />
        </div>

        {hasProfiles && !showCreator ? (
          <div className="space-y-5">
            <div className="text-center">
              <h1
                className="text-2xl font-bold text-[#1F2E3D]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isId ? 'Siapa yang bermain hari ini?' : 'Who is playing today?'}
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {state.profiles.map((profile) => (
                <button
                  key={profile.id}
                  type="button"
                  data-testid={`profile-card-${profile.id}`}
                  onClick={() => handleSelectExisting(profile.id)}
                  className="btn-toy-cloud flex items-center gap-3.5 p-3.5 rounded-3xl border-2 border-[#D7EEF9] text-left cursor-pointer"
                >
                  <NusantaraArt
                    artKey={getAvatarArtKey(profile.avatarId)}
                    className="w-16 h-16 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-lg font-bold truncate text-[#1F2E3D]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {profile.name}
                    </div>
                    <div className="text-xs font-bold mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#DCF9EB] text-[#198457]">
                      {isId ? `Usia ${profile.ageTier} Tahun` : `Ages ${profile.ageTier}`}
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-[#FF6E42] text-white flex items-center justify-center shrink-0">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </button>
              ))}
            </div>

            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('tap');
                  setShowCreator(true);
                }}
                className="btn-toy-sun inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {isId ? 'Tambah Profil Anak' : 'Add Child Profile'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreateProfile} className="space-y-5">
            <div className="text-center">
              <h1
                className="text-2xl font-bold text-[#1F2E3D]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isId ? 'Ayo Mulai Petualangan!' : "Let's Start Playing!"}
              </h1>
              <p className="text-sm font-semibold text-[#4F657A] mt-0.5">
                {isId
                  ? 'Tanpa login, tanpa iklan — pilih teman satwa Nusantara favoritmu!'
                  : 'No login, no ads — pick your favorite Nusantara animal friend!'}
              </p>
            </div>

            <div>
              <label
                htmlFor="child-nickname-input"
                className="block text-sm font-bold mb-1.5 text-[#1F2E3D]"
              >
                {isId ? 'Nama Panggilan Anak' : 'Child Nickname'}
              </label>
              <input
                id="child-nickname-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isId ? 'Contoh: Bima, Nara, Rafa...' : 'e.g., Bima, Nara, Rafa...'}
                maxLength={24}
                required
                className="w-full px-4 py-3.5 rounded-2xl border-2 text-base font-bold bg-[#F3FAFF] border-[#BCE3F7] focus:border-[#FF6E42] outline-none"
              />
            </div>

            <div>
              <div className="text-sm font-bold mb-2 text-[#1F2E3D]">
                {isId ? 'Pilih Teman Satwa Nusantara' : 'Pick a Nusantara Animal Friend'}
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {AVATAR_OPTIONS.map((opt) => {
                  const selected = avatarId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        audioManager.playSfx('tap');
                        setAvatarId(opt.id);
                      }}
                      aria-pressed={selected}
                      className="flex flex-col items-center p-2 rounded-2xl border-2 transition-transform active:scale-95 cursor-pointer"
                      style={{
                        backgroundColor: selected ? '#FFF5D6' : '#F4FAFF',
                        borderColor: selected ? '#FF6E42' : '#D4EAF7',
                        transform: selected ? 'scale(1.05)' : undefined,
                      }}
                    >
                      <NusantaraArt artKey={opt.artKey} className="w-14 h-14" />
                      <span className="text-[11px] font-bold mt-1 text-center leading-tight text-[#1F2E3D]">
                        {opt.label[language]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-sm font-bold mb-2 text-[#1F2E3D]">
                {isId ? 'Pilih Usia Anak' : 'Choose Age Group'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {AGE_TIERS.map((item) => {
                  const selected = ageTier === item.tier;
                  return (
                    <button
                      key={item.tier}
                      type="button"
                      data-testid={`age-tier-${item.tier}`}
                      aria-pressed={selected}
                      onClick={() => {
                        audioManager.playSfx('tap');
                        setAgeTier(item.tier);
                      }}
                      className="p-2.5 rounded-2xl border-2 text-center transition-transform active:scale-95 cursor-pointer"
                      style={{
                        backgroundColor: selected ? '#2CB67D' : '#F4FAFF',
                        borderColor: selected ? '#198457' : '#D4EAF7',
                        color: selected ? '#FFFFFF' : '#1F2E3D',
                      }}
                    >
                      <div className="text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                        {item.badge[language]}
                      </div>
                      <div className="text-[11px] opacity-90">{item.subtitle[language]}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
              {hasProfiles && (
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('tap');
                    setShowCreator(false);
                  }}
                  className="btn-toy-cloud w-full sm:w-auto px-5 py-3.5 rounded-2xl text-sm font-bold cursor-pointer"
                >
                  {isId ? 'Kembali' : 'Back'}
                </button>
              )}
              <button
                type="submit"
                disabled={!name.trim()}
                className="btn-toy-coral w-full flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl text-lg font-bold disabled:opacity-45 cursor-pointer"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                <Sparkles className="w-5 h-5" />
                <span>{isId ? 'Mulai Bermain!' : 'Start Playing!'}</span>
              </button>
            </div>
          </form>
        )}
      </motion.section>

      <footer className="relative z-10 flex flex-col items-center gap-2 text-xs font-bold text-white/95 drop-shadow">
        <InstallAppButton language={language} variant="pill" />
        <span>
          {isId
            ? 'Sapa Pulau · 100% Offline & Bebas Iklan'
            : 'Sapa Pulau · 100% Offline & Ad-Free'}
        </span>
      </footer>
    </main>
  );
}
