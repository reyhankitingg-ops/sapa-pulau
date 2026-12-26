import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import { AppProvider } from '../../context/AppContext';
import { ParentGateModal } from '../../components/ParentGateModal';
import { GentleSleepOverlay } from '../../components/GentleSleepOverlay';
import {
  ParentCornerPage,
  loadGoogleIdentityScript,
} from '../ParentCornerPage';
import { audioManager } from '../../audio/audioManager';
import {
  addChildProfile,
  completeLevel,
  createInitialAppState,
  getTodayLocalDate,
  recordPlaySeconds,
} from '../../storage/progressLogic';
import type { AppState } from '../../types/game';

function parseMultiplicationAnswer(questionText: string): number {
  const match = questionText.match(/(\d+)\s*[×x*]\s*(\d+)/);
  if (!match) {
    throw new Error(`Could not parse multiplication question: "${questionText}"`);
  }
  return Number(match[1]) * Number(match[2]);
}

function buildTwoSiblingStateWithChildALimitReached(): AppState {
  const today = getTodayLocalDate();
  let state = createInitialAppState('2026-12-25T08:00:00.000Z');
  state = addChildProfile(state, {
    id: 'child-a',
    name: 'Alya',
    avatarId: 'orangutan',
    ageTier: '3-4',
  });
  state = addChildProfile(state, {
    id: 'child-b',
    name: 'Bima',
    avatarId: 'komodo',
    ageTier: '5-6',
  });
  // Make Child A active and set 15-minute daily limit
  state = {
    ...state,
    activeProfileId: 'child-a',
    settings: {
      ...state.settings,
      dailyLimitMinutes: 15,
    },
  };
  // Child A used all 15 minutes (900 seconds); Child B used 2 minutes (120 seconds)
  state = recordPlaySeconds(state, 'child-a', 900, today);
  state = recordPlaySeconds(state, 'child-b', 120, today);
  return state;
}

describe('Task 11: ParentGateModal, GentleSleepOverlay & ParentCornerPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            authenticated: false,
            googleAuthConfigured: false,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('ParentGateModal blocks wrong multiplication answer with a gentle message and calls onPass on correct answer', async () => {
    const user = userEvent.setup();
    const onPass = vi.fn();
    const onCancel = vi.fn();

    render(
      <ParentGateModal
        open
        language="id"
        onPass={onPass}
        onCancel={onCancel}
      />,
    );

    const questionEl = screen.getByTestId('parent-gate-question');
    const correctAnswer = parseMultiplicationAnswer(questionEl.textContent ?? '');
    const wrongAnswer = correctAnswer + 5;

    const input = screen.getByTestId('parent-gate-input');
    const submitBtn = screen.getByRole('button', { name: /^Masuk$|^Enter$/i });

    await user.type(input, String(wrongAnswer));
    await user.click(submitBtn);

    expect(onPass).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/belum tepat|coba lagi/i);

    await user.clear(input);
    await user.type(input, String(correctAnswer));
    await user.click(submitBtn);

    expect(onPass).toHaveBeenCalledTimes(1);
  });

  it('ParentGateModal unlocks after holding the hold-for-3-seconds button', () => {
    vi.useFakeTimers();
    const onPass = vi.fn();

    render(
      <ParentGateModal
        open
        language="id"
        onPass={onPass}
        onCancel={vi.fn()}
      />,
    );

    const holdBtn = screen.getByTestId('parent-gate-hold-btn');
    fireEvent.pointerDown(holdBtn);

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(onPass).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1600);
    });
    expect(onPass).toHaveBeenCalledTimes(1);
  });

  it('Review Focus #5: GentleSleepOverlay appears when Child A hits daily limit, lets Child B switch in, and Parent Corner +15 Menit / Reset Hari Ini unlocks Child A', async () => {
    const user = userEvent.setup();
    const state = buildTwoSiblingStateWithChildALimitReached();

    render(<App initialState={state} />);

    // Sleep overlay appears automatically for Child A with exact gentle copy
    const overlay = screen.getByTestId('gentle-sleep-overlay');
    expect(overlay).toBeInTheDocument();
    expect(
      within(overlay).getByText(/Waktunya Istirahat — Perahu Pinisi mau tidur dulu/i),
    ).toBeInTheDocument();

    // Clicking "Ganti Profil Anak" and selecting Child B (under limit) switches profile & dismisses overlay
    await user.click(within(overlay).getByRole('button', { name: /Ganti Profil Anak/i }));
    await user.click(within(overlay).getByTestId('sleep-sibling-child-b'));

    expect(screen.queryByTestId('gentle-sleep-overlay')).not.toBeInTheDocument();
    expect(screen.getByText('Bima')).toBeInTheDocument();

    // Switch back to Child A via top profile switch -> WelcomeScreen -> Child A -> sleep overlay reappears
    await user.click(screen.getByRole('button', { name: /Ganti Profil Anak/i }));
    await user.click(screen.getByTestId('profile-card-child-a'));
    expect(screen.getByTestId('gentle-sleep-overlay')).toBeInTheDocument();

    // Open Parent Gate from Sleep Overlay, solve multiplication, enter Parent Corner
    await user.click(screen.getByTestId('sleep-parent-gate-btn'));
    const questionEl = screen.getByTestId('parent-gate-question');
    const answer = parseMultiplicationAnswer(questionEl.textContent ?? '');
    await user.type(screen.getByTestId('parent-gate-input'), String(answer));
    await user.click(screen.getByRole('button', { name: /^Masuk$|^Enter$/i }));

    // Now inside Parent Corner -> click "+15 Menit" for Child A
    expect(screen.getByTestId('parent-corner-page')).toBeInTheDocument();
    const childATimerCard = screen.getByTestId('timer-card-child-a');
    await user.click(within(childATimerCard).getByRole('button', { name: /\+15 Menit/i }));

    // Return to map -> Child A is now unlocked (overlay dismissed!)
    await user.click(screen.getByRole('button', { name: /Kembali ke Peta|Back to Map/i }));
    expect(screen.queryByTestId('gentle-sleep-overlay')).not.toBeInTheDocument();
    expect(screen.getByText('Alya')).toBeInTheDocument();
  });

  it('ParentCornerPage shows per-(profileId, ageTier) progress summary, manages profiles, toggles Mode Bebas & audio channels, resets daily timer, and displays non-blocking local mode status', async () => {
    const user = userEvent.setup();
    const today = getTodayLocalDate();

    let state = createInitialAppState('2026-12-25T08:00:00.000Z');
    state = addChildProfile(state, {
      id: 'child-nadya',
      name: 'Nadya',
      avatarId: 'cenderawasih',
      ageTier: '3-4',
    });
    // Complete all 5 levels in Region 1 for tier 3-4 (unlocks Region 1 sticker + Region 2)
    for (let lvl = 1; lvl <= 5; lvl++) {
      state = completeLevel(state, 'child-nadya', '3-4', 1, lvl).nextState;
    }
    // Complete 2 levels in Region 1 for tier 5-6 (isolated from 3-4)
    state = completeLevel(state, 'child-nadya', '5-6', 1, 1).nextState;
    state = completeLevel(state, 'child-nadya', '5-6', 1, 2).nextState;
    state = {
      ...state,
      settings: {
        ...state.settings,
        dailyLimitMinutes: 15,
      },
    };
    state = recordPlaySeconds(state, 'child-nadya', 900, today);

    render(
      <AppProvider initialState={state}>
        <ParentCornerPage onBack={vi.fn()} />
      </AppProvider>,
    );

    // Per-(profileId, ageTier) summary for 3-4: 5/50 levels, 2/10 regions, 1/10 stickers
    const summarySection = screen.getByTestId('progress-summary-section');
    expect(within(summarySection).getByTestId('summary-levels-count')).toHaveTextContent('5/50');
    expect(within(summarySection).getByTestId('summary-regions-count')).toHaveTextContent('2/10');
    expect(within(summarySection).getByTestId('summary-stickers-count')).toHaveTextContent('1/10');

    // Switch summary tier tab to 5-6 -> 2/100 levels, 1/10 regions, 0/10 stickers
    await user.click(within(summarySection).getByTestId('summary-tier-tab-5-6'));
    expect(within(summarySection).getByTestId('summary-levels-count')).toHaveTextContent('2/100');
    expect(within(summarySection).getByTestId('summary-regions-count')).toHaveTextContent('1/10');
    expect(within(summarySection).getByTestId('summary-stickers-count')).toHaveTextContent('0/10');

    // Add a new child profile ("Raka")
    await user.type(screen.getByTestId('parent-add-name-input'), 'Raka');
    await user.click(screen.getByTestId('parent-add-submit-btn'));
    expect(screen.getByTestId('profile-row-name-Raka')).toBeInTheDocument();

    // Edit Nadya's name to "Nadya Putri"
    await user.click(screen.getByTestId('edit-profile-child-nadya'));
    const editInput = screen.getByTestId('edit-name-input-child-nadya');
    await user.clear(editInput);
    await user.type(editInput, 'Nadya Putri');
    await user.click(screen.getByTestId('save-profile-child-nadya'));
    expect(screen.getByTestId('profile-row-name-Nadya Putri')).toBeInTheDocument();

    // Delete newly added Raka profile
    const deleteButtons = screen.getAllByTestId(/^delete-profile-/);
    const rakaDeleteBtn = deleteButtons.find(
      (btn) => btn.getAttribute('data-testid') !== 'delete-profile-child-nadya',
    );
    expect(rakaDeleteBtn).toBeDefined();
    await user.click(rakaDeleteBtn!);
    expect(screen.queryByTestId('profile-row-name-Raka')).not.toBeInTheDocument();

    // Reset Hari Ini unlocks Nadya's daily timer
    const timerCard = screen.getByTestId('timer-card-child-nadya');
    await user.click(within(timerCard).getByRole('button', { name: /Reset Hari Ini/i }));
    expect(within(timerCard)).toBeDefined();
    expect(timerCard).toHaveTextContent(/0\s*mnt|0\s*min/i);

    // Toggle Mode Bebas (unlockAllRegions) -> unlocked regions in summary becomes 10/10
    const modeBebasToggle = screen.getByTestId('toggle-mode-bebas');
    expect(modeBebasToggle).toHaveAttribute('aria-pressed', 'false');
    await user.click(modeBebasToggle);
    expect(modeBebasToggle).toHaveAttribute('aria-pressed', 'true');
    expect(within(summarySection).getByTestId('summary-regions-count')).toHaveTextContent('10/10');

    // Toggle all 3 audio channels
    const voiceToggle = screen.getByTestId('toggle-audio-voice');
    const bgmToggle = screen.getByTestId('toggle-audio-bgm');
    const sfxToggle = screen.getByTestId('toggle-audio-sfx');
    expect(voiceToggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(voiceToggle);
    expect(voiceToggle).toHaveAttribute('aria-pressed', 'false');
    await user.click(bgmToggle);
    expect(bgmToggle).toHaveAttribute('aria-pressed', 'false');
    await user.click(sfxToggle);
    expect(sfxToggle).toHaveAttribute('aria-pressed', 'false');

    // Non-blocking cloud sync card displays Offline / Local Mode when googleAuthConfigured is false
    const syncCard = await screen.findByTestId('cloud-sync-card');
    expect(syncCard).toHaveTextContent(/Mode Lokal|Offline \/ Local Mode/i);
    // Zero GIS script tags injected when googleAuthConfigured is false
    expect(
      document.querySelector('script[src="https://accounts.google.com/gsi/client"]'),
    ).toBeNull();
  });

  it('Critical Finding #1: switching from an older sibling (5-6) on level 8 to a younger sibling (3-4) via GentleSleepOverlay lands cleanly on the map without crashing', () => {
    vi.useFakeTimers();
    const today = getTodayLocalDate();

    let state = createInitialAppState('2026-12-25T08:00:00.000Z');
    state = addChildProfile(state, {
      id: 'child-older',
      name: 'Kakak Bima',
      avatarId: 'komodo',
      ageTier: '5-6',
    });
    state = addChildProfile(state, {
      id: 'child-younger',
      name: 'Adik Alya',
      avatarId: 'orangutan',
      ageTier: '3-4',
    });
    state = {
      ...state,
      activeProfileId: 'child-older',
      settings: {
        ...state.settings,
        dailyLimitMinutes: 15,
      },
    };
    // Older sibling is 1 second away from daily limit (899 / 900s); younger sibling has 0s used
    state = recordPlaySeconds(state, 'child-older', 899, today);

    render(<App initialState={state} />);

    // Open Region 1 and launch Level 8 (valid for 5-6, invalid for 3-4 which has max 5 levels)
    fireEvent.click(screen.getByTestId('region-node-1'));
    fireEvent.click(screen.getByTestId('level-btn-8'));

    // Tick 1 second -> older sibling hits daily limit while actively playing Level 8
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    const overlay = screen.getByTestId('gentle-sleep-overlay');
    expect(overlay).toBeInTheDocument();

    // Switch to younger sibling (3-4) from GentleSleepOverlay -> must NOT crash
    fireEvent.click(within(overlay).getByRole('button', { name: /Ganti Profil Anak/i }));
    fireEvent.click(within(overlay).getByTestId('sleep-sibling-child-younger'));

    // Overlay dismissed, younger sibling active, and cleanly back on the Island Map
    expect(screen.queryByTestId('gentle-sleep-overlay')).not.toBeInTheDocument();
    expect(screen.getByText('Adik Alya')).toBeInTheDocument();
    expect(screen.getByTestId('region-node-1')).toBeInTheDocument();
  });

  it('Important Finding #4: ParentCornerPage uses official Google Identity Services button (no manual JWT paste input) when googleAuthConfigured is true', async () => {
    const initializeSpy = vi.fn();
    const renderButtonSpy = vi.fn();
    (window as unknown as { google?: unknown }).google = {
      accounts: {
        id: {
          initialize: initializeSpy,
          renderButton: renderButtonSpy,
        },
      },
    };

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            authenticated: false,
            googleAuthConfigured: true,
            googleClientId: 'test-client.apps.googleusercontent.com',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    const state = addChildProfile(createInitialAppState('2026-12-25T08:00:00.000Z'), {
      id: 'child-1',
      name: 'Bima',
      avatarId: 'orangutan',
      ageTier: '3-4',
    });

    try {
      render(
        <AppProvider initialState={state}>
          <ParentCornerPage onBack={vi.fn()} />
        </AppProvider>,
      );

      const gsiContainer = await screen.findByTestId('google-signin-button-container');
      expect(gsiContainer).toBeInTheDocument();
      expect(screen.queryByPlaceholderText(/token/i)).not.toBeInTheDocument();
      expect(initializeSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          client_id: 'test-client.apps.googleusercontent.com',
        }),
      );
      expect(renderButtonSpy).toHaveBeenCalledWith(
        gsiContainer,
        expect.objectContaining({ shape: 'pill' }),
      );
    } finally {
      delete (window as unknown as { google?: unknown }).google;
    }
  });

  it('pauses the daily play timer inside Parent Corner and resumes it when back on the Island Map', async () => {
    vi.useFakeTimers();
    let state = createInitialAppState('2026-12-25T08:00:00.000Z');
    state = addChildProfile(state, {
      id: 'child-timer',
      name: 'Raka',
      avatarId: 'orangutan',
      ageTier: '3-4',
    });
    state = {
      ...state,
      settings: {
        ...state.settings,
        dailyLimitMinutes: 15,
      },
    };

    render(<App initialState={state} />);

    // On IslandMapPage -> timer runs for 3 seconds
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    const afterMap = JSON.parse(
      window.localStorage.getItem('sapa_pulau_state_v1') ?? '{}',
    ) as AppState;
    expect(afterMap.dailyUsageByProfile['child-timer']?.secondsUsed).toBe(3);

    // Open Parent Gate -> timer pauses while Parent Gate is open
    fireEvent.click(screen.getByRole('button', { name: /Zona Orang Tua|Parents/i }));
    const questionEl = screen.getByTestId('parent-gate-question');
    const answer = parseMultiplicationAnswer(questionEl.textContent ?? '');
    fireEvent.change(screen.getByTestId('parent-gate-input'), {
      target: { value: String(answer) },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Masuk$|^Enter$/i }));

    expect(screen.getByTestId('parent-corner-page')).toBeInTheDocument();

    // Advance 5 seconds inside Parent Corner -> secondsUsed must remain 3 (paused!)
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    const duringParent = JSON.parse(
      window.localStorage.getItem('sapa_pulau_state_v1') ?? '{}',
    ) as AppState;
    expect(duringParent.dailyUsageByProfile['child-timer']?.secondsUsed).toBe(3);

    // Return to Map -> timer resumes and counts 2 more seconds
    fireEvent.click(screen.getByRole('button', { name: /Kembali ke Peta|Back to Map/i }));
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    const afterReturn = JSON.parse(
      window.localStorage.getItem('sapa_pulau_state_v1') ?? '{}',
    ) as AppState;
    expect(afterReturn.dailyUsageByProfile['child-timer']?.secondsUsed).toBe(5);
  });

  it('Final Fix #2: App starts calm BGM on first pointer interaction and reactively stops/starts BGM when toggled in Parent Corner', async () => {
    const user = userEvent.setup();
    const unlockSpy = vi.spyOn(audioManager, 'unlock').mockImplementation(() => {});
    const startBgmSpy = vi.spyOn(audioManager, 'startBgm').mockImplementation(() => {});
    const stopBgmSpy = vi.spyOn(audioManager, 'stopBgm').mockImplementation(() => {});

    const state = addChildProfile(createInitialAppState('2026-12-25T08:00:00.000Z'), {
      id: 'child-bgm',
      name: 'Nala',
      avatarId: 'orangutan',
      ageTier: '3-4',
    });

    render(<App initialState={state} />);

    expect(startBgmSpy).not.toHaveBeenCalled();

    // First pointer interaction unlocks audio and starts calm BGM
    fireEvent.pointerDown(window);
    expect(unlockSpy).toHaveBeenCalledTimes(1);
    expect(startBgmSpy).toHaveBeenCalledTimes(1);

    // Navigate into Parent Corner and toggle BGM off, then back on
    await user.click(screen.getByRole('button', { name: /Zona Orang Tua|Parents/i }));
    const questionEl = screen.getByTestId('parent-gate-question');
    const answer = parseMultiplicationAnswer(questionEl.textContent ?? '');
    await user.type(screen.getByTestId('parent-gate-input'), String(answer));
    await user.click(screen.getByRole('button', { name: /^Masuk$|^Enter$/i }));

    const bgmToggle = screen.getByTestId('toggle-audio-bgm');
    await user.click(bgmToggle);
    expect(stopBgmSpy).toHaveBeenCalled();

    startBgmSpy.mockClear();
    await user.click(bgmToggle);
    expect(startBgmSpy).toHaveBeenCalledTimes(1);
  });

  it('Final Fix #2: GentleSleepOverlay silences active gameplay speech and speaks calm bedtime_rest cue on mount', () => {
    const stopSpeechSpy = vi.spyOn(audioManager, 'stopSpeech').mockImplementation(() => {});
    const speakSpy = vi.spyOn(audioManager, 'speak').mockResolvedValue(undefined);

    const state = buildTwoSiblingStateWithChildALimitReached();

    render(
      <AppProvider initialState={state}>
        <GentleSleepOverlay onOpenParentGate={vi.fn()} />
      </AppProvider>,
    );

    expect(stopSpeechSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        key: 'bedtime_rest',
        lang: 'id',
        text: expect.stringMatching(/Waktunya istirahat/i),
      }),
    );
  });

  it('Final Fix #7: loadGoogleIdentityScript removes failed <script> on error so a subsequent retry can cleanly re-insert and load GIS', async () => {
    const gsiSelector = 'script[src="https://accounts.google.com/gsi/client"]';
    document.querySelectorAll(gsiSelector).forEach((el) => el.remove());
    delete (window as unknown as { google?: unknown }).google;

    try {
      // First attempt fails (e.g. offline)
      const firstAttempt = loadGoogleIdentityScript();
      const firstScript = document.querySelector<HTMLScriptElement>(gsiSelector);
      expect(firstScript).not.toBeNull();

      firstScript!.dispatchEvent(new Event('error'));
      await expect(firstAttempt).rejects.toThrow(/GIS load failed/i);

      // Failed script MUST be removed from DOM so retry is not blocked
      expect(document.querySelector(gsiSelector)).toBeNull();

      // Second attempt (back online) inserts a fresh <script> and resolves on load
      const secondAttempt = loadGoogleIdentityScript();
      const secondScript = document.querySelector<HTMLScriptElement>(gsiSelector);
      expect(secondScript).not.toBeNull();
      expect(secondScript).not.toBe(firstScript);

      secondScript!.dispatchEvent(new Event('load'));
      await expect(secondAttempt).resolves.toBeUndefined();
    } finally {
      document.querySelectorAll(gsiSelector).forEach((el) => el.remove());
      delete (window as unknown as { google?: unknown }).google;
    }
  });
});
