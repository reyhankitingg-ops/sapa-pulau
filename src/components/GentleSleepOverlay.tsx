import { useEffect, useRef, useState, type JSX } from 'react';
import { motion } from 'framer-motion';
import { Lock, Moon, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioManager } from '../audio/audioManager';
import { getTodayLocalDate, isDailyLimitReached } from '../storage/progressLogic';
import {
  NusantaraArt,
  getAvatarArtKey,
} from './illustrations/NusantaraArt';

function SleepingPinisiArtwork(): JSX.Element {
  return (
    <svg
      viewBox="0 0 260 170"
      className="w-60 h-40 mx-auto"
      role="img"
      aria-label="Sleeping Pinisi boat under a calm starry sky"
    >
      {/* Pastel Twilight Sky Dome */}
      <rect x="6" y="6" width="248" height="158" rx="28" fill="#2E3F59" />
      <rect x="6" y="96" width="248" height="68" rx="22" fill="#3B5473" />

      {/* Crescent Moon */}
      <path
        d="M196 30C184 32 178 44 182 56C186 68 198 73 209 68C199 68 192 60 192 50C192 41 196 34 203 31C201 30 198 30 196 30Z"
        fill="#F4D799"
      />

      {/* Soft Pastel Stars */}
      <circle cx="48" cy="36" r="2.6" fill="#FAF0CA" />
      <circle cx="88" cy="26" r="2" fill="#E9B85B" />
      <circle cx="140" cy="34" r="2.4" fill="#FAF0CA" />
      <circle cx="222" cy="52" r="2" fill="#FAF0CA" />
      <circle cx="62" cy="64" r="1.8" fill="#F4D799" />

      {/* Gentle Floating Zzz */}
      <text
        x="156"
        y="62"
        fill="#F4D799"
        fontSize="14"
        fontWeight="700"
        fontFamily="var(--font-display)"
      >
        z
      </text>
      <text
        x="167"
        y="52"
        fill="#FAF0CA"
        fontSize="17"
        fontWeight="700"
        fontFamily="var(--font-display)"
      >
        Z
      </text>

      {/* Sleeping Pinisi Boat (folded calm sails + closed peaceful eyes on hull) */}
      {/* Twin Masts */}
      <line x1="112" y1="54" x2="112" y2="108" stroke="#D9B68C" strokeWidth="4" strokeLinecap="round" />
      <line x1="142" y1="48" x2="142" y2="108" stroke="#D9B68C" strokeWidth="4" strokeLinecap="round" />

      {/* Resting Soft Cream Sails */}
      <path d="M112 60L84 102H112Z" fill="#FAF6EE" opacity="0.92" />
      <path d="M142 54L118 102H142Z" fill="#F5EBDC" opacity="0.95" />
      <path d="M142 66L166 102H142Z" fill="#EFE2CE" opacity="0.9" />

      {/* Warm Wooden Hull */}
      <path d="M74 106H186L172 128H88Z" fill="#C97852" />
      <path d="M88 114H172" stroke="#E9B85B" strokeWidth="3" strokeLinecap="round" />

      {/* Sleeping Eyes & Peaceful Smile on Hull */}
      <path d="M114 120Q119 124 124 120" stroke="#2F2A26" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M138 120Q143 124 148 120" stroke="#2F2A26" strokeWidth="2.4" strokeLinecap="round" fill="none" />

      {/* Calm Night Waves */}
      <path
        d="M28 134Q52 126 76 134T124 134T172 134T228 134"
        stroke="#7BA7BC"
        strokeWidth="4.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M44 148Q72 142 100 148T156 148T212 148"
        stroke="#92BACD"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.7"
        fill="none"
      />
    </svg>
  );
}

export function GentleSleepOverlay({
  onOpenParentGate,
  onProfileSwitched,
}: {
  onOpenParentGate: () => void;
  onProfileSwitched?: () => void;
}): JSX.Element {
  const { state, activeProfile, language, selectProfile } = useApp();
  const [showSiblingPicker, setShowSiblingPicker] = useState(false);

  const isId = language === 'id';
  const today = getTodayLocalDate();
  const languageRef = useRef(language);
  languageRef.current = language;

  // Silence any active gameplay speech and gently narrate bedtime rest cue on mount
  useEffect(() => {
    audioManager.stopSpeech();
    const activeLang = languageRef.current;
    void audioManager.speak({
      key: 'bedtime_rest',
      text:
        activeLang === 'id'
          ? 'Waktunya istirahat dulu ya, sayang. Perahu Pinisi mau tidur dulu.'
          : 'Time to rest now, little explorer. The Pinisi boat is going to sleep.',
      lang: activeLang,
    });
  }, []);

  const handleSelectSibling = (profileId: string) => {
    audioManager.playSfx('tap');
    selectProfile(profileId);
    setShowSiblingPicker(false);
    onProfileSwitched?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gentle-sleep-title"
      data-testid="gentle-sleep-overlay"
      className="fixed inset-0 z-40 flex items-center justify-center p-4 overflow-y-auto"
      style={{
        background: 'linear-gradient(180deg, rgba(46, 63, 89, 0.94) 0%, rgba(59, 84, 115, 0.96) 100%)',
      }}
    >
      <motion.section
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="w-full max-w-lg rounded-3xl p-6 sm:p-8 border text-center space-y-5 my-auto"
        style={{
          backgroundColor: 'var(--color-card)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-ink)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold"
          style={{
            backgroundColor: 'rgba(123, 167, 188, 0.18)',
            color: '#3B6F9C',
          }}
        >
          <Moon className="w-3.5 h-3.5" />
          <span>{isId ? 'Istirahat Sejenak' : 'Calm Bedtime Pause'}</span>
        </div>

        <SleepingPinisiArtwork />

        <div className="space-y-2">
          <h1
            id="gentle-sleep-title"
            className="text-2xl sm:text-3xl font-bold leading-snug"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {isId
              ? 'Waktunya Istirahat — Perahu Pinisi mau tidur dulu'
              : 'Time to Rest — The Pinisi boat is going to sleep'}
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-ink-soft)' }}>
            {activeProfile
              ? isId
                ? `Hebat sekali petualangan ${activeProfile.name} hari ini! Ayo istirahatkan mata, besok kita berlayar lagi.`
                : `Wonderful exploring today, ${activeProfile.name}! Let's rest our eyes and sail again tomorrow.`
              : isId
                ? 'Ayo istirahatkan mata sejenak, besok kita lanjutkan petualangan Nusantara.'
                : 'Let us rest our eyes now and continue our Nusantara voyage tomorrow.'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <button
            type="button"
            data-testid="sleep-switch-profile-btn"
            onClick={() => {
              audioManager.playSfx('tap');
              setShowSiblingPicker((prev) => !prev);
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-bold cursor-pointer transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--color-success)',
              color: '#FFFDF8',
              fontFamily: 'var(--font-display)',
            }}
          >
            <Users className="w-4 h-4" />
            {isId ? 'Ganti Profil Anak' : 'Switch Child Profile'}
          </button>

          <button
            type="button"
            data-testid="sleep-parent-gate-btn"
            onClick={() => {
              audioManager.playSfx('tap');
              onOpenParentGate();
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-bold border cursor-pointer transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--color-bg)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-ink)',
            }}
          >
            <Lock className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
            {isId ? 'Sudut Orang Tua (+15 Menit)' : 'Parent Corner (+15 Min)'}
          </button>
        </div>

        {/* Inline Sibling Switcher */}
        {showSiblingPicker && (
          <div
            data-testid="sleep-sibling-picker"
            className="rounded-2xl p-4 border text-left space-y-2.5"
            style={{
              backgroundColor: 'var(--color-bg)',
              borderColor: 'var(--color-border)',
            }}
          >
            <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--color-ink-soft)' }}>
              {isId ? 'Pilih Profil Kakak / Adik:' : 'Choose a Sibling Profile:'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {state.profiles.map((profile) => {
                const reached = isDailyLimitReached(state, profile.id, today);
                const isCurrent = profile.id === activeProfile?.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    data-testid={`sleep-sibling-${profile.id}`}
                    disabled={reached}
                    onClick={() => handleSelectSibling(profile.id)}
                    className="flex items-center gap-3 p-3 rounded-2xl border text-left transition-transform active:scale-[0.98] disabled:opacity-55 cursor-pointer disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: 'var(--color-card)',
                      borderColor: !reached ? 'var(--color-success)' : 'var(--color-border)',
                    }}
                  >
                    <NusantaraArt
                      artKey={getAvatarArtKey(profile.avatarId)}
                      className="w-11 h-11 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold truncate" style={{ fontFamily: 'var(--font-display)' }}>
                        {profile.name}
                      </div>
                      <div className="text-[11px]" style={{ color: 'var(--color-ink-soft)' }}>
                        {reached
                          ? isCurrent
                            ? isId
                              ? 'Sedang istirahat'
                              : 'Resting now'
                            : isId
                              ? 'Batas hari ini tercapai'
                              : 'Daily limit reached'
                          : isId
                            ? `Siap bermain · Usia ${profile.ageTier}`
                            : `Ready to play · Ages ${profile.ageTier}`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </motion.section>
    </div>
  );
}
