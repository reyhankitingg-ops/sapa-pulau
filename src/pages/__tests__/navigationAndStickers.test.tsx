import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import { AppProvider } from '../../context/AppContext';
import { IslandMapPage } from '../IslandMapPage';
import { StickerBookPage } from '../StickerBookPage';
import { audioManager } from '../../audio/audioManager';
import { REGIONS } from '../../data/regions';
import {
  addChildProfile,
  completeLevel,
  createInitialAppState,
} from '../../storage/progressLogic';
import type { AgeTier, AppState } from '../../types/game';

function buildStateWithProfile(ageTier: AgeTier, name = 'Bima'): AppState {
  let state = createInitialAppState('2026-01-01T00:00:00.000Z');
  state = addChildProfile(state, {
    id: 'child-bima',
    name,
    avatarId: 'orangutan',
    ageTier,
  });
  return state;
}

describe('Task 5: Welcome Flow, 10-Region Island Map & Buku Stiker Nusantara', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates a child profile ("Bima", age tier "3-4") on WelcomeScreen and transitions directly to IslandMapPage with zero login prompt', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Brand and Indonesian tagline visible on WelcomeScreen
    expect(screen.getByText('Sapa Pulau')).toBeInTheDocument();
    expect(screen.getByText(/Main Tenang, Kenal Indonesia/i)).toBeInTheDocument();

    // Zero login wall
    expect(screen.queryByLabelText(/password/i)).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/email/i)).not.toBeInTheDocument();

    // Fill child name and select 3-4 age tier
    const nameInput = screen.getByLabelText(/Nama Panggilan Anak|Child Nickname/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Bima');

    const tierBtn = screen.getByRole('button', { name: /3-4/i });
    await user.click(tierBtn);

    const startBtn = screen.getByRole('button', { name: /Mulai Bermain|Start Playing/i });
    await user.click(startBtn);

    // Immediately lands on IslandMapPage showing Bima and all 10 Nusantara regions
    expect(screen.getByText('Bima')).toBeInTheDocument();
    for (const region of REGIONS) {
      expect(screen.getByTestId(`region-node-${region.id}`)).toBeInTheDocument();
    }
  });

  it('renders all 10 Nusantara regions and shows 5 level buttons for age 3-4 vs 10 level buttons for age 5-6', async () => {
    const user = userEvent.setup();
    const onPlayLevel = vi.fn();

    // Age 3-4 -> 5 level buttons
    const state34 = buildStateWithProfile('3-4');
    const { unmount } = render(
      <AppProvider initialState={state34}>
        <IslandMapPage
          onPlayLevel={onPlayLevel}
          onOpenStickers={vi.fn()}
          onOpenParent={vi.fn()}
          onSwitchProfile={vi.fn()}
        />
      </AppProvider>,
    );

    const regionNodes = screen.getAllByTestId(/^region-node-\d+$/);
    expect(regionNodes).toHaveLength(10);

    await user.click(screen.getByTestId('region-node-1'));
    const levelDrawer34 = screen.getByTestId('region-level-panel');
    const levelButtons34 = within(levelDrawer34).getAllByTestId(/^level-btn-\d+$/);
    expect(levelButtons34).toHaveLength(5);

    await user.click(levelButtons34[0]);
    expect(onPlayLevel).toHaveBeenCalledWith(1, 1);

    unmount();

    // Age 5-6 -> 10 level buttons
    const state56 = buildStateWithProfile('5-6');
    render(
      <AppProvider initialState={state56}>
        <IslandMapPage
          onPlayLevel={vi.fn()}
          onOpenStickers={vi.fn()}
          onOpenParent={vi.fn()}
          onSwitchProfile={vi.fn()}
        />
      </AppProvider>,
    );

    await user.click(screen.getByTestId('region-node-1'));
    const levelDrawer56 = screen.getByTestId('region-level-panel');
    const levelButtons56 = within(levelDrawer56).getAllByTestId(/^level-btn-\d+$/);
    expect(levelButtons56).toHaveLength(10);
  });

  it('switches headings and region labels immediately when clicking the ID | EN toggle on IslandMapPage', async () => {
    const user = userEvent.setup();
    const state = buildStateWithProfile('3-4');

    render(
      <AppProvider initialState={state}>
        <IslandMapPage
          onPlayLevel={vi.fn()}
          onOpenStickers={vi.fn()}
          onOpenParent={vi.fn()}
          onSwitchProfile={vi.fn()}
        />
      </AppProvider>,
    );

    // Indonesian by default
    expect(screen.getByText('Aceh & Sumatra Utara')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Buku Stiker/i })).toBeInTheDocument();

    // Toggle to English
    await user.click(screen.getByTestId('lang-toggle-en'));

    expect(screen.getByText('Aceh & North Sumatra')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sticker Book/i })).toBeInTheDocument();

    // Toggle back to Indonesian
    await user.click(screen.getByTestId('lang-toggle-id'));
    expect(screen.getByText('Aceh & Sumatra Utara')).toBeInTheDocument();
  });

  it('updates locked island notice immediately when toggling ID | EN', async () => {
    const user = userEvent.setup();
    const state = buildStateWithProfile('3-4');

    render(
      <AppProvider initialState={state}>
        <IslandMapPage
          onPlayLevel={vi.fn()}
          onOpenStickers={vi.fn()}
          onOpenParent={vi.fn()}
          onSwitchProfile={vi.fn()}
        />
      </AppProvider>,
    );

    // Region 2 is locked initially -> shows Indonesian notice
    await user.click(screen.getByTestId('region-node-2'));
    expect(screen.getByRole('status')).toHaveTextContent(
      /Selesaikan pulau sebelumnya untuk berlayar ke Sumatra Barat & Selatan!/i,
    );

    // Toggle to English -> notice immediately updates to English
    await user.click(screen.getByTestId('lang-toggle-en'));
    expect(screen.getByRole('status')).toHaveTextContent(
      /Complete the previous island to sail to West & South Sumatra!/i,
    );
  });

  it('renders 10 sticker slots, speaks bilingual cultural fact on unlocked tap, places sticker on Free-Play Canvas, and switches tier tabs', async () => {
    const user = userEvent.setup();
    const speakSpy = vi.spyOn(audioManager, 'speak').mockResolvedValue(undefined);

    let state = buildStateWithProfile('3-4');
    // Complete all 5 levels in Region 1 for tier 3-4 to unlock Region 1 sticker
    for (let lvl = 1; lvl <= 5; lvl++) {
      state = completeLevel(state, 'child-bima', '3-4', 1, lvl).nextState;
    }
    // Complete all 10 levels in Region 2 for tier 5-6 to unlock Region 2 sticker in 5-6 only
    for (let lvl = 1; lvl <= 10; lvl++) {
      state = completeLevel(state, 'child-bima', '5-6', 2, lvl).nextState;
    }

    render(
      <AppProvider initialState={state}>
        <StickerBookPage onBack={vi.fn()} />
      </AppProvider>,
    );

    // 10 sticker slots for active tier (3-4)
    const slots = screen.getAllByTestId(/^sticker-slot-\d+$/);
    expect(slots).toHaveLength(10);

    // Region 1 is unlocked in 3-4; Region 2 is locked in 3-4
    expect(screen.getByTestId('sticker-slot-1')).toHaveAttribute('data-unlocked', 'true');
    expect(screen.getByTestId('sticker-slot-2')).toHaveAttribute('data-unlocked', 'false');

    // Tapping unlocked sticker 1 speaks its bilingual cultural fact
    await user.click(screen.getByTestId('sticker-slot-1'));
    expect(speakSpy).toHaveBeenCalledWith({
      key: REGIONS[0].stickerAudioKey,
      text: REGIONS[0].stickerFact.id,
      lang: 'id',
    });

    // Place unlocked sticker 1 on Free-Play Nusantara Canvas
    const placeBtn = screen.getByTestId('place-sticker-1');
    await user.click(placeBtn);
    expect(screen.getByTestId('canvas-sticker-1')).toBeInTheDocument();

    // Switch tier tab to 5-6 to inspect that age tier's isolated album
    await user.click(screen.getByTestId('tier-tab-5-6'));
    expect(screen.getByTestId('sticker-slot-1')).toHaveAttribute('data-unlocked', 'false');
    expect(screen.getByTestId('sticker-slot-2')).toHaveAttribute('data-unlocked', 'true');
  });
});
