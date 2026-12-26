import { useEffect, useMemo, useRef, useState, type JSX } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Home, Star, Volume2, Sparkles } from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import type { AgeTier, Language } from '../../types/game';

interface SailQuestion {
  prompt: { id: string; en: string };
  lanes: [string, string, string];
  correctLane: 0 | 1 | 2;
}

function buildSailQuestions(ageTier: AgeTier): SailQuestion[] {
  if (ageTier === '1-2' || ageTier === '3-4') {
    return [
      { prompt: { id: 'Cari angka 1!', en: 'Sail to number 1!' }, lanes: ['1', '3', '5'], correctLane: 0 },
      { prompt: { id: 'Cari angka 2!', en: 'Sail to number 2!' }, lanes: ['4', '2', '1'], correctLane: 1 },
      { prompt: { id: 'Cari angka 3!', en: 'Sail to number 3!' }, lanes: ['2', '5', '3'], correctLane: 2 },
      { prompt: { id: 'Cari angka 4!', en: 'Sail to number 4!' }, lanes: ['4', '1', '3'], correctLane: 0 },
      { prompt: { id: 'Cari angka 5!', en: 'Sail to number 5!' }, lanes: ['2', '5', '4'], correctLane: 1 },
    ];
  }
  if (ageTier === '5-6') {
    return [
      { prompt: { id: '2 + 1 = ?', en: '2 + 1 = ?' }, lanes: ['2', '3', '5'], correctLane: 1 },
      { prompt: { id: '3 + 2 = ?', en: '3 + 2 = ?' }, lanes: ['5', '4', '6'], correctLane: 0 },
      { prompt: { id: '4 + 2 = ?', en: '4 + 2 = ?' }, lanes: ['5', '7', '6'], correctLane: 2 },
      { prompt: { id: '3 + 4 = ?', en: '3 + 4 = ?' }, lanes: ['6', '7', '8'], correctLane: 1 },
      { prompt: { id: '5 + 3 = ?', en: '5 + 3 = ?' }, lanes: ['8', '7', '9'], correctLane: 0 },
    ];
  }
  if (ageTier === '7-8') {
    return [
      { prompt: { id: '3 × 4 = ?', en: '3 × 4 = ?' }, lanes: ['10', '12', '14'], correctLane: 1 },
      { prompt: { id: '15 - 6 = ?', en: '15 - 6 = ?' }, lanes: ['9', '8', '11'], correctLane: 0 },
      { prompt: { id: '5 × 4 = ?', en: '5 × 4 = ?' }, lanes: ['18', '25', '20'], correctLane: 2 },
      { prompt: { id: 'Rp2.000 + Rp3.000', en: 'Rp2,000 + Rp3,000' }, lanes: ['Rp4rb', 'Rp5rb', 'Rp6rb'], correctLane: 1 },
      { prompt: { id: '6 × 3 = ?', en: '6 × 3 = ?' }, lanes: ['18', '15', '21'], correctLane: 0 },
    ];
  }
  return [
    { prompt: { id: 'Setengah sama dengan?', en: 'Half equals?' }, lanes: ['1/3', '2/4', '3/4'], correctLane: 1 },
    { prompt: { id: '7 × 6 = ?', en: '7 × 6 = ?' }, lanes: ['42', '36', '48'], correctLane: 0 },
    { prompt: { id: '3/4 = ? / 8', en: '3/4 = ? / 8' }, lanes: ['4/8', '5/8', '6/8'], correctLane: 2 },
    { prompt: { id: '48 ÷ 6 = ?', en: '48 ÷ 6 = ?' }, lanes: ['7', '8', '9'], correctLane: 1 },
    { prompt: { id: 'Pulau Komodo di?', en: 'Komodo Island is in?' }, lanes: ['NTT', 'Bali', 'Papua'], correctLane: 0 },
  ];
}

function makeLabelTexture(text: string, bgColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(8, 8, 240, 112, 32);
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    ctx.fillStyle = '#1F2E3D';
    ctx.font = 'bold 54px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 68);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const LANE_X = [-3.1, 0, 3.1] as const;

export function PinisiSail3DGame({
  ageTier,
  language,
  onExit,
  onVictory,
}: {
  ageTier: AgeTier;
  language: Language;
  onExit: () => void;
  onVictory: () => void;
}): JSX.Element {
  const isId = language === 'id';
  const questions = useMemo(() => buildSailQuestions(ageTier), [ageTier]);

  const [roundIndex, setRoundIndex] = useState(0);
  const [stars, setStars] = useState(0);
  const [lane, setLane] = useState<0 | 1 | 2>(1);
  const [feedback, setFeedback] = useState<'none' | 'yay' | 'bump'>('none');
  const [finished, setFinished] = useState(false);

  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const laneRef = useRef<0 | 1 | 2>(1);
  laneRef.current = lane;
  const roundRef = useRef(0);
  roundRef.current = roundIndex;
  const finishedRef = useRef(false);
  finishedRef.current = finished;
  const questionsRef = useRef(questions);
  questionsRef.current = questions;

  const currentQuestion = questions[Math.min(roundIndex, questions.length - 1)];

  // Speak question prompt on round change
  useEffect(() => {
    if (finished) return;
    const q = questions[roundIndex];
    if (!q) return;
    void audioManager.speak({ text: q.prompt[language], lang: language });
  }, [roundIndex, language, finished, questions]);

  // Keyboard arrow controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finishedRef.current) return;
      if (e.key === 'ArrowLeft' || e.key === 'a') {
        setLane((prev) => (prev > 0 ? ((prev - 1) as 0 | 1 | 2) : prev));
        audioManager.playSfx('tap');
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        setLane((prev) => (prev < 2 ? ((prev + 1) as 0 | 1 | 2) : prev));
        audioManager.playSfx('tap');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Full-screen 3D Three.js Sailing World
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const test = document.createElement('canvas');
      if (!test.getContext('webgl2') && !test.getContext('webgl')) return;
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      return;
    }

    const w = host.clientWidth || window.innerWidth;
    const h = host.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    host.innerHTML = '';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x7fd8ff);
    scene.fog = new THREE.Fog(0x7fd8ff, 22, 58);

    const camera = new THREE.PerspectiveCamera(52, w / h, 0.1, 100);
    camera.position.set(0, 6.2, 10.5);
    camera.lookAt(0, 0.8, -5);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x169db5, 1.2));
    const sun = new THREE.DirectionalLight(0xfff4d2, 1.5);
    sun.position.set(10, 20, 12);
    sun.castShadow = true;
    scene.add(sun);

    // Animated tropical ocean
    const seaGeo = new THREE.PlaneGeometry(54, 90, 32, 42);
    seaGeo.rotateX(-Math.PI / 2);
    const seaBaseY = new Float32Array(seaGeo.attributes.position.count);
    for (let i = 0; i < seaBaseY.length; i++) seaBaseY[i] = seaGeo.attributes.position.getY(i);
    const seaMesh = new THREE.Mesh(
      seaGeo,
      new THREE.MeshStandardMaterial({
        color: 0x1ab4cd,
        roughness: 0.25,
        metalness: 0.14,
        flatShading: true,
      })
    );
    seaMesh.position.z = -18;
    seaMesh.receiveShadow = true;
    scene.add(seaMesh);

    // Lane foam stripes
    for (const lx of [-1.55, 1.55]) {
      const line = new THREE.Mesh(
        new THREE.PlaneGeometry(0.14, 60),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.24 })
      );
      line.rotation.x = -Math.PI / 2;
      line.position.set(lx, 0.08, -16);
      scene.add(line);
    }

    // Passing lush Indonesian side islands (scenery!)
    const sceneryIslands: THREE.Group[] = [];
    for (let i = 0; i < 8; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const isl = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 3.2, 0.7, 9),
        new THREE.MeshStandardMaterial({ color: 0xffe29a, roughness: 0.8 })
      );
      const hill = new THREE.Mesh(
        new THREE.ConeGeometry(2.2, 2.4 + (i % 3) * 0.7, 7),
        new THREE.MeshStandardMaterial({ color: 0x54c65a, roughness: 0.75, flatShading: true })
      );
      hill.position.y = 1.4;
      isl.add(base, hill);
      isl.position.set(side * (9.5 + (i % 2) * 2.5), 0.1, -i * 9 - 2);
      scene.add(isl);
      sceneryIslands.push(isl);
    }

    // Player 3D Wooden Pinisi Sailboat (facing forward into -Z)
    const boat = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: 0xc97b3e, roughness: 0.5 });
    const sailMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.65,
      side: THREE.DoubleSide,
    });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 2.5), hullMat);
    hull.position.y = 0.28;
    hull.castShadow = true;
    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.0, 4), hullMat);
    bow.rotation.x = -Math.PI / 2;
    bow.rotation.z = Math.PI / 4;
    bow.position.set(0, 0.3, -1.7);
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 2.6, 8),
      new THREE.MeshStandardMaterial({ color: 0x7c4a21 })
    );
    mast.position.set(0, 1.55, -0.2);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.85), sailMat);
    sail.position.set(0, 1.65, -0.25);
    const flagRed = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.16, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xe63946 })
    );
    flagRed.position.set(0.28, 2.82, -0.2);
    const flagWhite = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.16, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xffffff })
    );
    flagWhite.position.set(0.28, 2.66, -0.2);
    boat.add(hull, bow, mast, sail, flagRed, flagWhite);
    boat.position.set(0, 0.1, 3.6);
    scene.add(boat);

    // Buoy gate group (3 floating wooden buoy gates approaching the Pinisi!)
    const gateGroup = new THREE.Group();
    const buoySprites: THREE.Sprite[] = [];
    const buoyColors = ['#FFE066', '#8EF6E4', '#FFB399'];

    for (let i = 0; i < 3; i++) {
      const col = new THREE.Group();
      col.position.set(LANE_X[i], 0, 0);

      const floatBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 1.05, 0.38, 16),
        new THREE.MeshStandardMaterial({ color: 0xffca3a, roughness: 0.45 })
      );
      floatBase.position.y = 0.2;
      floatBase.castShadow = true;

      const spriteMat = new THREE.SpriteMaterial({
        map: makeLabelTexture(questionsRef.current[0].lanes[i], buoyColors[i]),
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.scale.set(2.3, 1.15, 1);
      sprite.position.y = 1.45;
      buoySprites.push(sprite);

      col.add(floatBase, sprite);
      gateGroup.add(col);
    }

    let gateZ = -26;
    gateGroup.position.z = gateZ;
    scene.add(gateGroup);

    const refreshBuoyTextures = (rIdx: number) => {
      const q = questionsRef.current[Math.min(rIdx, questionsRef.current.length - 1)];
      for (let i = 0; i < 3; i++) {
        const oldMap = buoySprites[i].material.map;
        buoySprites[i].material.map = makeLabelTexture(q.lanes[i], buoyColors[i]);
        buoySprites[i].material.needsUpdate = true;
        oldMap?.dispose();
      }
    };

    // Splash burst particles
    const splashGroup = new THREE.Group();
    const droplets: { mesh: THREE.Mesh; vx: number; vy: number; vz: number }[] = [];
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), dropMat);
      m.visible = false;
      splashGroup.add(m);
      droplets.push({ mesh: m, vx: 0, vy: 0, vz: 0 });
    }
    scene.add(splashGroup);

    let splashLife = 0;
    const triggerSplash = (x: number) => {
      splashLife = 1;
      for (const d of droplets) {
        d.mesh.visible = true;
        d.mesh.position.set(x, 0.7, 3.2);
        d.vx = (Math.random() - 0.5) * 0.25;
        d.vy = 0.16 + Math.random() * 0.18;
        d.vz = (Math.random() - 0.5) * 0.2;
      }
    };

    let boatBoost = 0;
    let boatWobble = 0;
    let feedbackTimeout: number | null = null;

    const handleResize = () => {
      if (!host) return;
      const nw = host.clientWidth || window.innerWidth;
      const nh = host.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      // Animate sea waves
      const posAttr = seaGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        posAttr.setY(i, seaBaseY[i] + Math.sin(vx * 0.35 + t * 2.2) * 0.11 + Math.cos(vz * 0.28 + t * 3.1) * 0.11);
      }
      posAttr.needsUpdate = true;

      // Scroll side islands
      const speed = finishedRef.current ? 2.5 : 8.5 + boatBoost * 8;
      for (const isl of sceneryIslands) {
        isl.position.z += speed * dt;
        if (isl.position.z > 14) isl.position.z = -56;
      }

      // Smooth boat steering + tilt
      const targetX = LANE_X[laneRef.current];
      const dx = targetX - boat.position.x;
      boat.position.x += dx * Math.min(1, dt * 11);
      boat.rotation.z = -dx * 0.14 + Math.sin(t * 2.5) * 0.04 + Math.sin(t * 28) * boatWobble * 0.25;
      boat.position.y = 0.12 + Math.sin(t * 3.2) * 0.07 + boatBoost * 0.55;
      boatBoost = Math.max(0, boatBoost - dt * 1.8);
      boatWobble = Math.max(0, boatWobble - dt * 2.4);

      // Approach buoy gates
      if (!finishedRef.current) {
        gateZ += (7.6 + roundRef.current * 0.45) * dt;
        gateGroup.position.z = gateZ;
        gateGroup.position.y = Math.sin(t * 2.8) * 0.08;

        // Collision check at Pinisi bow (z ~ 3.2)
        if (gateZ >= 2.8) {
          const activeQ = questionsRef.current[roundRef.current];
          if (laneRef.current === activeQ.correctLane) {
            audioManager.playSfx('success');
            boatBoost = 1;
            triggerSplash(boat.position.x);
            setFeedback('yay');
            const nextStars = roundRef.current + 1;
            setStars(nextStars);

            if (nextStars >= questionsRef.current.length) {
              setFinished(true);
              audioManager.playSfx('celebrate');
              onVictory();
            } else {
              setRoundIndex(nextStars);
              refreshBuoyTextures(nextStars);
              gateZ = -28;
            }
          } else {
            audioManager.playSfx('gentle-nudge');
            boatWobble = 1;
            setFeedback('bump');
            // Gently respawn buoys further ahead so child tries again with zero stress!
            gateZ = -24;
          }

          if (feedbackTimeout !== null) window.clearTimeout(feedbackTimeout);
          feedbackTimeout = window.setTimeout(() => setFeedback('none'), 900);
        }
      }

      // Splash droplets
      if (splashLife > 0) {
        splashLife -= dt * 1.5;
        for (const d of droplets) {
          d.mesh.position.x += d.vx;
          d.mesh.position.y += d.vy;
          d.mesh.position.z += d.vz;
          d.vy -= 0.014;
          d.mesh.visible = splashLife > 0;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      if (feedbackTimeout !== null) window.clearTimeout(feedbackTimeout);
      window.removeEventListener('resize', handleResize);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
      for (const s of buoySprites) {
        s.material.map?.dispose();
        s.material.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [onVictory]);

  // Swipe left/right steering anywhere on screen
  const touchStartXRef = useRef<number | null>(null);

  return (
    <div
      className="relative w-full h-[100dvh] overflow-hidden select-none"
      style={{ background: 'linear-gradient(180deg, #7FD8FF 0%, #1AB4CD 100%)' }}
      onPointerDown={(e) => {
        touchStartXRef.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (touchStartXRef.current === null || finished) return;
        const dx = e.clientX - touchStartXRef.current;
        touchStartXRef.current = null;
        if (Math.abs(dx) > 36) {
          if (dx < 0) setLane((p) => (p > 0 ? ((p - 1) as 0 | 1 | 2) : p));
          else setLane((p) => (p < 2 ? ((p + 1) as 0 | 1 | 2) : p));
          audioManager.playSfx('tap');
        }
      }}
    >
      {/* Full-Screen 3D Ocean Canvas */}
      <div ref={canvasHostRef} className="absolute inset-0 w-full h-full" />

      {/* Top Game HUD */}
      <div className="absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2 max-w-3xl mx-auto">
        <button
          type="button"
          onClick={() => {
            audioManager.playSfx('tap');
            onExit();
          }}
          className="btn-toy-cloud w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer"
          aria-label={isId ? 'Kembali ke Peta' : 'Back to Map'}
        >
          <Home className="w-6 h-6 text-[#18A4BC]" />
        </button>

        {/* Big Floating Prompt Banner */}
        <div
          className="flex-1 max-w-md px-4 py-2.5 rounded-3xl text-center shadow-lg border-4 border-white"
          style={{ background: 'linear-gradient(180deg, #FFFDF5 0%, #FFF3C4 100%)' }}
        >
          <div
            className="text-lg sm:text-2xl font-bold leading-tight text-[#1F2E3D]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {currentQuestion.prompt[language]}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            audioManager.playSfx('tap');
            void audioManager.speak({ text: currentQuestion.prompt[language], lang: language });
          }}
          className="btn-toy-sun w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer"
          aria-label={isId ? 'Dengarkan lagi' : 'Listen again'}
        >
          <Volume2 className="w-6 h-6" />
        </button>
      </div>

      {/* Star Progress Bar */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/85 shadow-md">
        {questions.map((_, i) => (
          <Star
            key={i}
            className="w-5 h-5 transition-transform"
            fill={i < stars ? '#FFCA3A' : '#E2EEF4'}
            color={i < stars ? '#D99B00' : '#B5CBD8'}
          />
        ))}
      </div>

      {/* Feedback Pop */}
      <AnimatePresence>
        {feedback !== 'none' && (
          <motion.div
            initial={{ scale: 0.6, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.7, opacity: 0 }}
            className="pointer-events-none absolute top-32 left-1/2 -translate-x-1/2 z-30 px-5 py-2 rounded-full text-lg font-bold shadow-lg"
            style={{
              backgroundColor: feedback === 'yay' ? '#2CB67D' : '#FF885E',
              color: '#FFFFFF',
              fontFamily: 'var(--font-display)',
            }}
          >
            {feedback === 'yay'
              ? isId
                ? 'Hebat! +1 Bintang!'
                : 'Awesome! +1 Star!'
              : isId
                ? 'Ups! Coba jalur lain!'
                : 'Oops! Try another lane!'}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chunky 3D Steering Controls at Bottom */}
      {!finished && (
        <div className="absolute inset-x-4 bottom-6 z-20 flex items-center justify-between max-w-md mx-auto gap-4">
          <button
            type="button"
            onClick={() => {
              setLane((p) => (p > 0 ? ((p - 1) as 0 | 1 | 2) : p));
              audioManager.playSfx('tap');
            }}
            disabled={lane === 0}
            className="btn-toy-coral w-20 h-20 rounded-3xl flex items-center justify-center disabled:opacity-45 cursor-pointer"
            aria-label={isId ? 'Belok Kiri' : 'Steer Left'}
          >
            <ChevronLeft className="w-10 h-10" />
          </button>

          <div className="px-4 py-2 rounded-full bg-white/85 text-xs sm:text-sm font-bold text-[#1F2E3D] shadow-sm text-center">
            {isId ? 'Belokkan Perahu Pinisi!' : 'Steer the Pinisi Boat!'}
          </div>

          <button
            type="button"
            onClick={() => {
              setLane((p) => (p < 2 ? ((p + 1) as 0 | 1 | 2) : p));
              audioManager.playSfx('tap');
            }}
            disabled={lane === 2}
            className="btn-toy-coral w-20 h-20 rounded-3xl flex items-center justify-center disabled:opacity-45 cursor-pointer"
            aria-label={isId ? 'Belok Kanan' : 'Steer Right'}
          >
            <ChevronRight className="w-10 h-10" />
          </button>
        </div>
      )}

      {/* Victory Modal */}
      <AnimatePresence>
        {finished && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-40 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(14, 73, 94, 0.55)', backdropFilter: 'blur(6px)' }}
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-sm rounded-[32px] bg-white p-7 text-center shadow-2xl border-4 border-[#FFE066] space-y-4"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#FFF3C4] text-[#D99B00] mx-auto">
                <Sparkles className="w-9 h-9" />
              </div>
              <h2
                className="text-3xl font-bold text-[#1F2E3D]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isId ? 'Pelayaran Hebat!' : 'Awesome Voyage!'}
              </h2>
              <p className="text-sm font-semibold text-[#4F657A]">
                {isId
                  ? 'Perahu Pinisi berhasil mengumpulkan semua bintang Nusantara!'
                  : 'Your Pinisi sailboat collected all the Nusantara stars!'}
              </p>
              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('tap');
                  onExit();
                }}
                className="btn-toy-mint w-full py-4 rounded-2xl text-lg font-bold cursor-pointer"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isId ? 'Kembali ke Peta 3D' : 'Back to 3D Map'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
