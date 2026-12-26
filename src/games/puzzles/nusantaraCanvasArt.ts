/**
 * Shared 2D Canvas illustration & animation helpers for Sapa Pulau games.
 * Draws crisp Nusantara cultural scenery (Rumah Gadang, Candi Borobudur, Pura Bali,
 * Raja Ampat, Batik Mega Mendung clouds, Perahu Pinisi), realistic animated bellows air blowers,
 * carved wooden pins, detailed tropical fruits, and expressive satwa characters.
 */

export type CanvasNusantaraTheme = 'jungle' | 'sunset' | 'temple' | 'beach';

const PALETTES: Record<
  CanvasNusantaraTheme,
  { sky1: string; sky2: string; sky3: string; hillBack: string; hillFront: string; sea: string }
> = {
  jungle: {
    sky1: '#3EB8F0',
    sky2: '#A0E5FA',
    sky3: '#D9F7DA',
    hillBack: '#3C9E5E',
    hillFront: '#2A7F49',
    sea: '#1B94B0',
  },
  sunset: {
    sky1: '#F28B56',
    sky2: '#FFD085',
    sky3: '#F7EBC6',
    hillBack: '#4F9456',
    hillFront: '#347440',
    sea: '#278BA0',
  },
  temple: {
    sky1: '#49AEE8',
    sky2: '#BEE9FF',
    sky3: '#F4E5C2',
    hillBack: '#5D8E58',
    hillFront: '#3F7241',
    sea: '#1E8CA6',
  },
  beach: {
    sky1: '#2EAEE6',
    sky2: '#8EE4FA',
    sky3: '#E4F9EE',
    hillBack: '#349C65',
    hillFront: '#257E52',
    sea: '#1294B4',
  },
};

/** Draws a Cirebon-style Batik Mega Mendung drifting cloud */
export function drawMegaMendungCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  alpha = 0.85
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(-64, 14);
  ctx.quadraticCurveTo(-56, -10, -28, -6);
  ctx.quadraticCurveTo(-8, -24, 20, -10);
  ctx.quadraticCurveTo(48, -18, 66, 2);
  ctx.quadraticCurveTo(82, 4, 80, 16);
  ctx.quadraticCurveTo(42, 24, 6, 20);
  ctx.quadraticCurveTo(-34, 24, -64, 14);
  ctx.closePath();
  ctx.fill();

  // Inner Mega Mendung swirl accent line
  ctx.strokeStyle = '#9EDDFC';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-46, 8);
  ctx.quadraticCurveTo(-24, -4, -4, 0);
  ctx.quadraticCurveTo(18, -10, 44, 2);
  ctx.stroke();

  ctx.restore();
}

/** Draws subtle Batik Kawung ornamental watermarks in the sky */
function drawSubtleBatikKawung(ctx: CanvasRenderingContext2D, W: number, H: number): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.3;
  const step = 76;
  const maxY = H * 0.56;
  for (let y = 36; y < maxY; y += step) {
    for (let x = 36; x < W; x += step) {
      ctx.beginPath();
      ctx.ellipse(x, y - 10, 4.5, 8, 0, 0, Math.PI * 2);
      ctx.ellipse(x, y + 10, 4.5, 8, 0, 0, Math.PI * 2);
      ctx.ellipse(x - 10, y, 8, 4.5, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 10, y, 8, 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Draws iconic Rumah Gadang silhouette on the horizon */
function drawRumahGadang(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Stilts
  ctx.fillStyle = '#5E3219';
  ctx.fillRect(-38, 12, 7, 22);
  ctx.fillRect(-4, 12, 7, 22);
  ctx.fillRect(30, 12, 7, 22);
  // Body + gold Songket trim
  ctx.fillStyle = '#964526';
  ctx.strokeStyle = '#52220F';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-44, -22, 88, 36, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F2BD3E';
  ctx.fillRect(-44, -22, 88, 7);
  // Warm glowing windows
  ctx.fillStyle = '#FFE79E';
  ctx.fillRect(-32, -10, 13, 15);
  ctx.fillRect(19, -10, 13, 15);
  ctx.fillStyle = '#5E2A14';
  ctx.fillRect(-7, -10, 14, 22);
  // Sweeping Gonjong Buffalo-Horn Roof
  ctx.fillStyle = '#382118';
  ctx.strokeStyle = '#F2BD3E';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-64, -48);
  ctx.quadraticCurveTo(-30, -24, 0, -40);
  ctx.quadraticCurveTo(30, -24, 64, -48);
  ctx.quadraticCurveTo(48, -20, 44, -19);
  ctx.lineTo(-44, -19);
  ctx.quadraticCurveTo(-48, -20, -64, -48);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Center spire
  ctx.beginPath();
  ctx.moveTo(-18, -32);
  ctx.quadraticCurveTo(0, -58, 18, -32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** Draws Candi Borobudur terraced stone silhouette */
function drawBorobudur(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#575049';
  ctx.lineWidth = 2;

  ctx.fillStyle = '#8C837A';
  ctx.beginPath();
  ctx.roundRect(-64, 0, 128, 18, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#9D948B';
  ctx.beginPath();
  ctx.roundRect(-48, -16, 96, 17, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#AFA69D';
  ctx.beginPath();
  ctx.roundRect(-32, -30, 64, 15, 3);
  ctx.fill();
  ctx.stroke();

  // Side stupas
  ctx.fillStyle = '#7A7168';
  for (const sx of [-38, 38]) {
    ctx.beginPath();
    ctx.moveTo(sx - 8, -16);
    ctx.quadraticCurveTo(sx, -34, sx + 8, -16);
    ctx.closePath();
    ctx.fill();
  }
  // Central Great Stupa
  ctx.beginPath();
  ctx.moveTo(-16, -30);
  ctx.quadraticCurveTo(0, -60, 16, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(-2.5, -62, 5, 11);
  ctx.restore();
}

/** Draws Pura Ulun Danu Bali tiered Meru roof */
function drawPuraBali(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#C46C45';
  ctx.strokeStyle = '#6E351B';
  ctx.lineWidth = 2;
  ctx.fillRect(-22, 0, 44, 22);
  ctx.strokeRect(-22, 0, 44, 22);
  ctx.fillStyle = '#4A2312';
  ctx.fillRect(-8, 5, 16, 17);

  const tiers = [
    { w: 38, y: 2, h: 18 },
    { w: 32, y: -14, h: 17 },
    { w: 26, y: -29, h: 16 },
    { w: 20, y: -43, h: 15 },
    { w: 14, y: -56, h: 15 },
  ];
  for (const t of tiers) {
    ctx.fillStyle = '#302724';
    ctx.strokeStyle = '#E8BA4A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-t.w, t.y);
    ctx.lineTo(0, t.y - t.h);
    ctx.lineTo(t.w, t.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.strokeStyle = '#F2C94C';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -71);
  ctx.lineTo(0, -80);
  ctx.stroke();
  ctx.restore();
}

/** Draws bobbing Perahu Pinisi on the sea */
function drawMiniPinisi(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, time: number): void {
  ctx.save();
  const bobY = Math.sin(time * 2.2) * 3;
  const tilt = Math.sin(time * 1.6) * 0.04;
  ctx.translate(x, y + bobY);
  ctx.rotate(tilt);
  ctx.scale(s, s);

  // Hull
  ctx.fillStyle = '#8A4820';
  ctx.strokeStyle = '#4B230D';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.quadraticCurveTo(0, 16, 38, 0);
  ctx.lineTo(30, -10);
  ctx.lineTo(-28, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sails
  ctx.fillStyle = '#FFF9E8';
  ctx.strokeStyle = '#D5B57E';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.lineTo(-12, -48);
  ctx.quadraticCurveTo(-30, -30, -12, -12);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(8, -10);
  ctx.lineTo(8, -56);
  ctx.quadraticCurveTo(28, -32, 26, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Merah Putih tiny flag
  ctx.fillStyle = '#E63946';
  ctx.fillRect(8, -58, 12, 4);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(8, -54, 12, 4);

  ctx.restore();
}

/**
 * Renders a complete, crisp, non-rainbow Indonesian Nusantara cultural background
 * on any 2D Canvas game stage!
 */
export function drawNusantaraCanvasBackdrop(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  theme: CanvasNusantaraTheme,
  time: number
): void {
  const p = PALETTES[theme];
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0, p.sky1);
  skyGrad.addColorStop(0.62, p.sky2);
  skyGrad.addColorStop(1, p.sky3);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  drawSubtleBatikKawung(ctx, W, H);

  // Warm Tropical Sun
  ctx.fillStyle = 'rgba(255, 244, 178, 0.35)';
  ctx.beginPath();
  ctx.arc(W * 0.85, H * 0.14, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFE066';
  ctx.beginPath();
  ctx.arc(W * 0.85, H * 0.14, 30, 0, Math.PI * 2);
  ctx.fill();

  // Drifting Batik Mega Mendung Clouds
  const c1x = ((time * 10) % (W + 220)) - 110;
  const c2x = ((time * 7 + W * 0.52) % (W + 220)) - 110;
  drawMegaMendungCloud(ctx, c1x, H * 0.17, 0.72, 0.76);
  drawMegaMendungCloud(ctx, c2x, H * 0.27, 0.56, 0.62);

  // Distant Volcano Mountain Silhouette
  ctx.fillStyle = 'rgba(72, 134, 152, 0.25)';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.8);
  ctx.lineTo(W * 0.22, H * 0.62);
  ctx.lineTo(W * 0.45, H * 0.8);
  ctx.lineTo(W * 0.76, H * 0.58);
  ctx.lineTo(W, H * 0.8);
  ctx.closePath();
  ctx.fill();

  // Sparkling Nusantara Sea Strip (in lower 22%)
  const seaY = H * 0.79;
  ctx.fillStyle = p.sea;
  ctx.fillRect(0, seaY, W, H - seaY);
  // Animated wave lines
  ctx.strokeStyle = 'rgba(176, 240, 255, 0.38)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (let row = 0; row < 2; row++) {
    const wy = seaY + 18 + row * 24;
    const shift = Math.sin(time * 1.4 + row) * 14;
    ctx.beginPath();
    ctx.moveTo(W * 0.12 + shift, wy);
    ctx.quadraticCurveTo(W * 0.2 + shift, wy - 6, W * 0.28 + shift, wy);
    ctx.moveTo(W * 0.66 - shift, wy + 4);
    ctx.quadraticCurveTo(W * 0.74 - shift, wy - 3, W * 0.82 - shift, wy + 4);
    ctx.stroke();
  }

  // Perahu Pinisi sailing gently on beach/sunset scenes
  if (theme === 'beach' || theme === 'sunset') {
    drawMiniPinisi(ctx, W * 0.5, seaY + 4, Math.min(0.85, W / 580), time);
  }

  // Rolling Emerald Nusantara Hills
  ctx.fillStyle = p.hillBack;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.85);
  ctx.quadraticCurveTo(W * 0.24, H * 0.72, W * 0.48, H * 0.86);
  ctx.quadraticCurveTo(W * 0.78, H * 0.74, W, H * 0.83);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Cultural Landmarks perched neatly on the hills (scaled to viewport)
  const landmarkScale = Math.max(0.55, Math.min(0.9, W / 560));
  if (theme === 'jungle' || theme === 'sunset') {
    drawRumahGadang(ctx, W * 0.17, H * 0.8, landmarkScale * 0.88);
    drawPuraBali(ctx, W * 0.85, H * 0.79, landmarkScale * 0.82);
  } else if (theme === 'temple') {
    drawBorobudur(ctx, W * 0.2, H * 0.82, landmarkScale * 0.92);
    drawPuraBali(ctx, W * 0.84, H * 0.8, landmarkScale * 0.85);
  } else {
    drawRumahGadang(ctx, W * 0.16, H * 0.81, landmarkScale * 0.82);
    drawBorobudur(ctx, W * 0.84, H * 0.83, landmarkScale * 0.8);
  }

  // Foreground grass & Batik Tumpal gold border at very bottom
  ctx.fillStyle = p.hillFront;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.92);
  ctx.quadraticCurveTo(W * 0.35, H * 0.87, W * 0.65, H * 0.93);
  ctx.quadraticCurveTo(W * 0.88, H * 0.88, W, H * 0.92);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Subtle gold Batik Tumpal zigzag hem at bottom edge
  ctx.strokeStyle = 'rgba(245, 200, 76, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= W + 24; x += 24) {
    ctx.lineTo(x, x % 48 === 0 ? H - 6 : H - 14);
  }
  ctx.stroke();
}

/**
 * Draws a REALISTIC, animated accordion bellows air puffer ("Pompa Angin Bambu")!
 * Compresses & rebounds physically when squeezed, with brass nozzle, pleated rubber bellows,
 * wooden grip knob, and swirling wind ribbons + fluttering green leaves.
 */
export function drawAnimatedAirBlower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 'left' | 'right' | 'up',
  puffProgress: number, // 0 = resting, 0..1 = just squeezed & rebounding
  time: number
): void {
  ctx.save();
  ctx.translate(x, y);

  // Rotate so default orientation points RIGHT (+X)
  if (dir === 'left') ctx.rotate(Math.PI);
  else if (dir === 'up') ctx.rotate(-Math.PI / 2);

  // Squeeze compression curve: squashes hard right after tap, then springs back
  const squeeze = puffProgress > 0 ? Math.sin(puffProgress * Math.PI) * 0.34 : Math.sin(time * 3) * 0.03;
  const stretchY = 1 + squeeze * 0.45;
  const compressX = 1 - squeeze;

  // Animated swirling wind streams shooting out of nozzle while puffing!
  if (puffProgress > 0.08) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, puffProgress * 1.4);
    const travel = (1 - puffProgress) * 95;
    for (let i = -1; i <= 1; i++) {
      const wy = i * 13;
      ctx.strokeStyle = i === 0 ? '#FFFFFF' : '#C9F5FF';
      ctx.lineWidth = i === 0 ? 4 : 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(32 + travel * 0.4, wy);
      ctx.quadraticCurveTo(54 + travel * 0.7, wy - 7, 74 + travel, wy + (i === 0 ? 0 : i * 4));
      ctx.stroke();
      // Little curl at tip of wind ribbon
      ctx.beginPath();
      ctx.arc(77 + travel, wy + (i === 0 ? -4 : i * 4), 4.5, 0, Math.PI * 1.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Wooden mounting bracket behind pump
  ctx.fillStyle = '#7A431D';
  ctx.strokeStyle = '#4A250C';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-36, -12, 12, 24, 5);
  ctx.fill();
  ctx.stroke();

  // Animated Accordion Rubber / Leather Bellows Bulb
  ctx.save();
  ctx.scale(compressX, stretchY);

  // Back wooden push-plate knob
  ctx.fillStyle = '#FFCA3A';
  ctx.strokeStyle = '#B87800';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-28, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 3 Pleated Accordion Ribs (classic Cut-the-Rope air cushion feel!)
  const ribs = [
    { cx: -17, rx: 10, ry: 22, color: '#E85535' },
    { cx: -5, rx: 11, ry: 25, color: '#FF6E42' },
    { cx: 7, rx: 10, ry: 21, color: '#E85535' },
  ];
  for (const rib of ribs) {
    ctx.fillStyle = rib.color;
    ctx.strokeStyle = '#9C2D14';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(rib.cx, 0, rib.rx, rib.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gloss highlight on top of each pleat
    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.beginPath();
    ctx.ellipse(rib.cx - 2, -rib.ry * 0.48, rib.rx * 0.45, rib.ry * 0.22, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Carved Bamboo & Brass Flared Nozzle (does not squash)
  ctx.fillStyle = '#D99B2B';
  ctx.strokeStyle = '#7A4D08';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(12, -10, 10, 20, 3);
  ctx.fill();
  ctx.stroke();

  // Flared trumpet mouth
  ctx.fillStyle = '#FFE066';
  ctx.beginPath();
  ctx.moveTo(21, -8);
  ctx.lineTo(35, -14);
  ctx.lineTo(35, 14);
  ctx.lineTo(21, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark inner nozzle mouth opening
  ctx.fillStyle = '#523007';
  ctx.beginPath();
  ctx.ellipse(34, 0, 3.5, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws an expressive, detailed tropical fruit (curved Banana, glossy Mango with leaf,
 * or pandan Klepon with coconut shreds).
 */
export function drawDetailedFruit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fruitType: 'pisang' | 'mangga' | 'klepon',
  inBubble = false
): void {
  ctx.save();
  ctx.translate(x, y);

  // Subtle warm drop glow
  ctx.fillStyle = 'rgba(31, 46, 61, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.92, r * 0.72, r * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  if (fruitType === 'pisang') {
    // Rich golden orb with embossed smiling crescent banana
    const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    grad.addColorStop(0, '#FFF5A6');
    grad.addColorStop(0.6, '#FFD23F');
    grad.addColorStop(1, '#E69F00');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#9C6200';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Curved crescent banana silhouette inside
    ctx.fillStyle = '#FFFDF0';
    ctx.beginPath();
    ctx.arc(-2, -1, r * 0.56, 0.25 * Math.PI, 1.35 * Math.PI);
    ctx.quadraticCurveTo(-r * 0.08, r * 0.1, r * 0.36, r * 0.36);
    ctx.closePath();
    ctx.fill();

    // Stem + green leaf
    ctx.strokeStyle = '#6E3F18';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -r + 1);
    ctx.lineTo(4, -r - 8);
    ctx.stroke();
    ctx.fillStyle = '#38C97E';
    ctx.beginPath();
    ctx.ellipse(10, -r - 2, 8, 4.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (fruitType === 'mangga') {
    const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.35, 3, 0, 0, r);
    grad.addColorStop(0, '#FFF18A');
    grad.addColorStop(0.55, '#FF933B');
    grad.addColorStop(1, '#E0462B');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#9E2B14';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, 1, r * 0.94, r * 1.04, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gloss highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.34, -r * 0.34, r * 0.28, r * 0.15, -0.65, 0, Math.PI * 2);
    ctx.fill();

    // Vibrant mango leaf
    ctx.fillStyle = '#2EC46D';
    ctx.strokeStyle = '#187842';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r * 0.35, -r * 0.95, 11, 5.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Pandan Klepon with grated coconut flakes
    const grad = ctx.createRadialGradient(-r * 0.28, -r * 0.32, 3, 0, 0, r);
    grad.addColorStop(0, '#7CF0A8');
    grad.addColorStop(0.65, '#2EC473');
    grad.addColorStop(1, '#198A4E');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#105E34';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    for (const [dx, dy, rot] of [
      [-9, -6, 0.3],
      [7, -5, -0.5],
      [-5, 8, 0.8],
      [8, 6, -0.2],
      [0, -11, 0.1],
      [-10, 2, -0.7],
    ]) {
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(rot);
      ctx.fillRect(-3, -1.5, 6, 3);
      ctx.restore();
    }
  }

  // Iridescent soap bubble shell around fruit
  if (inBubble) {
    const bubGrad = ctx.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.2, 0, 0, r * 1.58);
    bubGrad.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
    bubGrad.addColorStop(0.7, 'rgba(130, 232, 255, 0.34)');
    bubGrad.addColorStop(1, 'rgba(255, 255, 255, 0.72)');
    ctx.fillStyle = bubGrad;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.58, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.62, -r * 0.65, 10, 5.5, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws an unmistakable, adorable Baby Orangutan (shaggy burnt-orange primate fur tufts,
 * cupped tan ape ears, signature tan snout/muzzle with cute upturned nostrils, big sparkling
 * dark-brown eyes tracking the fruit, and fluffy raised arms!).
 */
export function drawBabyOrangutan(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  lookTargetX: number,
  lookTargetY: number,
  state: {
    excited: boolean;
    chewTimer: number;
    sadTimer: number;
    blinkTimer: number;
    time: number;
  }
): void {
  const bob = Math.sin(state.time * 3.2) * 2.5;
  const scaleY = state.chewTimer > 0 ? 1 + Math.sin(state.time * 24) * 0.08 : 1;

  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(1 / scaleY, scaleY);

  // Wooden rainforest branch perch + tropical leaf
  ctx.fillStyle = '#6A3D1A';
  ctx.strokeStyle = '#3E210B';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-62, 34, 124, 15, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2F9E4C';
  ctx.beginPath();
  ctx.ellipse(-48, 35, 16, 7, -0.3, 0, Math.PI * 2);
  ctx.ellipse(48, 35, 16, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Fluffy reddish-orange sitting body & belly
  ctx.fillStyle = '#C85626';
  ctx.strokeStyle = '#7D2F10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 26, 30, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute furry arms (lift up excitedly when fruit comes near!)
  const armLift = state.excited ? -16 : state.chewTimer > 0 ? -12 + Math.sin(state.time * 18) * 5 : 2;
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * 26, 20);
    ctx.rotate(dir * (state.excited ? -0.65 : 0.25));
    ctx.fillStyle = '#C85626';
    ctx.strokeStyle = '#7D2F10';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(dir * 9, armLift * 0.35, 13, 8, dir * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Little tan primate hand
    ctx.fillStyle = '#D99E76';
    ctx.beginPath();
    ctx.arc(dir * 18, armLift * 0.55, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Distinct Primate Cupped Ears (positioned neatly at eye level)
  for (const dir of [-1, 1]) {
    ctx.fillStyle = '#D99E76';
    ctx.strokeStyle = '#8C4E2B';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(dir * 38, -5, 10.5, 13, dir * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Inner ear curve
    ctx.fillStyle = '#B87650';
    ctx.beginPath();
    ctx.ellipse(dir * 37, -5, 5.5, 7.5, dir * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Shaggy Spiky Orangutan Fur Silhouette (reddish burnt-orange hair!)
  const furGrad = ctx.createRadialGradient(-8, -18, 6, 0, -4, 46);
  furGrad.addColorStop(0, '#E87338');
  furGrad.addColorStop(0.65, '#C85222');
  furGrad.addColorStop(1, '#943511');
  ctx.fillStyle = furGrad;
  ctx.strokeStyle = '#6E260B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  // Top-left to top-right shaggy fur crown + fluffy cheek tufts
  ctx.moveTo(-36, 4);
  ctx.quadraticCurveTo(-44, -14, -34, -26);
  ctx.lineTo(-30, -34);
  ctx.lineTo(-20, -33);
  ctx.lineTo(-14, -44); // center-left tuft
  ctx.lineTo(-4, -38);
  ctx.lineTo(4, -47);   // signature peak orangutan tuft!
  ctx.lineTo(13, -38);
  ctx.lineTo(24, -42);
  ctx.lineTo(28, -32);
  ctx.quadraticCurveTo(42, -22, 38, -4);
  ctx.quadraticCurveTo(42, 16, 26, 26);
  ctx.quadraticCurveTo(0, 34, -26, 26);
  ctx.quadraticCurveTo(-42, 16, -36, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm Tan Primate Forehead & Upper Face Mask (classic ape heart/peanut contour!)
  const faceGrad = ctx.createRadialGradient(0, -4, 4, 0, 2, 34);
  faceGrad.addColorStop(0, '#F0BE98');
  faceGrad.addColorStop(0.75, '#D99B72');
  faceGrad.addColorStop(1, '#C28057');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  // Upper brow arches
  ctx.arc(-11, -10, 16, 0, Math.PI * 2);
  ctx.arc(11, -10, 16, 0, Math.PI * 2);
  // Lower cheeks connecting into muzzle
  ctx.ellipse(0, 8, 28, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Signature Protruding Ape Muzzle / Snout (rounded light-tan oval around nose & mouth!)
  ctx.fillStyle = '#F2C6A2';
  ctx.strokeStyle = '#B5744E';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 10, 22, 15.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute Forehead Fur Bangs hanging softly over brow
  ctx.fillStyle = '#C85222';
  ctx.beginPath();
  ctx.moveTo(-12, -26);
  ctx.quadraticCurveTo(-3, -18, 0, -25);
  ctx.quadraticCurveTo(4, -17, 12, -26);
  ctx.quadraticCurveTo(0, -34, -12, -26);
  ctx.fill();

  // Big Expressive Dark-Brown Orangutan Eyes tracking the fruit!
  const angle = Math.atan2(lookTargetY - cy, lookTargetX - cx);
  const lookX = Math.cos(angle) * 3.2;
  const lookY = Math.sin(angle) * 3.2;
  const isBlinking = state.blinkTimer < 0.12;

  for (const ex of [-11.5, 11.5]) {
    // Soft brow ridge shadow
    ctx.strokeStyle = '#9E5F3B';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(ex, -8, 10.5, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

    if (isBlinking) {
      ctx.strokeStyle = '#331A0C';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ex - 6.5, -7);
      ctx.lineTo(ex + 6.5, -7);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex, -7, 8.8, 0, Math.PI * 2);
      ctx.fill();
      // Rich warm dark-brown iris
      ctx.fillStyle = '#3B1E0E';
      ctx.beginPath();
      ctx.arc(ex + lookX, -7 + lookY, 6.2, 0, Math.PI * 2);
      ctx.fill();
      // Pupil
      ctx.fillStyle = '#140A05';
      ctx.beginPath();
      ctx.arc(ex + lookX, -7 + lookY, 3.6, 0, Math.PI * 2);
      ctx.fill();
      // Sparkling catchlights
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + lookX - 2.2, -9.2 + lookY, 2.1, 0, Math.PI * 2);
      ctx.arc(ex + lookX + 2.2, -5.2 + lookY, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Signature Upturned Primate Nose & Two Cute Oval Nostrils!
  ctx.fillStyle = '#7A4326';
  ctx.beginPath();
  ctx.ellipse(-4.2, 3.2, 2.7, 1.7, -0.3, 0, Math.PI * 2);
  ctx.ellipse(4.2, 3.2, 2.7, 1.7, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Expressive Mouth inside the ape muzzle!
  if (state.excited) {
    ctx.fillStyle = '#6E1E1E';
    ctx.beginPath();
    ctx.ellipse(0, 14.5, 13, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F27D89';
    ctx.beginPath();
    ctx.ellipse(0, 19.5, 7.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.sadTimer > 0) {
    ctx.strokeStyle = '#522914';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 19, 7, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  } else {
    // Warm cheerful baby-orangutan grin!
    ctx.fillStyle = '#732620';
    ctx.beginPath();
    ctx.arc(0, 10.5, 10.5, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F28B94';
    ctx.beginPath();
    ctx.ellipse(0, 18, 5.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
