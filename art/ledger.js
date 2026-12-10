// Partidă dublă: the generative algorithm (p5.js global mode).
// Shared by the interactive viewer and the still renderer.
//
// A ruled sheet whose line gaps are redistributed by a layered noise field.
// Each column's gaps are shares of a fixed total height, so lines compress and
// open but never cross, and the first and last rule always land where they
// started: every displacement is booked twice and the page balances.

const LEDGER_PALETTES = {
  paper: { ground: '#FCF8F2', grain: '#EFE6DA', ink: '#1D150E', hair: '#5B4A3B', entry: '#E8731F', entryDeep: '#A84A0C' },
  olive: { ground: '#3A3C2D', grain: '#45473A', ink: '#EFE6DA', hair: '#CFC4B4', entry: '#F39A3D', entryDeep: '#E8731F' },
  endpaper: { ground: '#1D150E', grain: '#2A2017', ink: '#EFE6DA', hair: '#CFC4B4', entry: '#F39A3D', entryDeep: '#E8731F' },
};

function ledgerDefaults() {
  return {
    seed: 1494,          // Pacioli's Summa, the first printed account of double entry
    lines: 76,           // ruled lines on the sheet
    turbulence: 2.3,    // how far the field may push a gap from even (log scale)
    scale: 0.0019,       // horizontal size of the field's features
    depth: 0.032,        // how quickly the field changes from one line to the next
    octaves: 4,          // layers of detail in the field
    entries: 3,          // lines posted in orange
    hairlines: 0.45,     // share of gaps that get a faint guide line
    weight: 1.0,         // base ink weight
    grain: 0.5,          // paper grain
    margin: 0.06,        // empty border, as a share of the shorter side
    warp: 0.9,           // domain warp: bends the field into eddies
    refWidth: 0,         // 0: field measured in pixels (how the site images were made).
                         // e.g. 1200: measured against a 1200 px wide sheet, so a seed
                         // looks the same at any render size (use for new work).
    palette: 'paper',
  };
}

// Layered noise, centred on zero.
function ledgerField(x, y, z, P) {
  let sum = 0, amp = 1, freq = 1, norm = 0;
  for (let o = 0; o < P.octaves; o++) {
    sum += amp * (noise(x * freq, y * freq, z) - 0.5);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

function drawLedger(P) {
  const C = LEDGER_PALETTES[P.palette] || LEDGER_PALETTES.paper;
  randomSeed(P.seed);
  noiseSeed(P.seed);
  noiseDetail(1, 0.5);

  const W = width, H = height;
  const m = Math.round(Math.min(W, H) * P.margin);
  const top = m, bottom = H - m, left = -4, right = W + 4;
  const n = Math.max(4, Math.round(P.lines));
  const step = 3;                                      // horizontal sampling, px
  const cols = Math.ceil((right - left) / step) + 1;

  // 1. Ground and grain.
  background(C.ground);
  if (P.grain > 0) {
    noStroke();
    const dots = Math.round(W * H * 0.0009 * P.grain);
    const g = color(C.grain);
    for (let i = 0; i < dots; i++) {
      g.setAlpha(random(40, 140));
      fill(g);
      const r = random(0.6, 1.6);
      rect(random(W), random(H), r, r);
    }
  }

  // 2. Gaps per column: positive shares of the fixed height (the balance constraint).
  // Two mirrored noise surfaces; their difference drives each gap.
  const ys = Array.from({ length: n }, () => new Float32Array(cols));
  const press = Array.from({ length: n }, () => new Float32Array(cols));
  const total = bottom - top;
  const kx = P.refWidth > 0 ? P.refWidth / W : 1;   // 1 = pixel units (legacy)
  const gaps = new Float32Array(n - 1);
  for (let c = 0; c < cols; c++) {
    const x = left + c * step;
    let sum = 0;
    for (let i = 0; i < n - 1; i++) {
      const xr = x * kx, Wr = W * kx;                   // position in field units
      const wx = P.warp * 260 * ledgerField(xr * P.scale * 0.5, i * P.depth * 0.6, 93.1, P);
      const a = ledgerField((xr + wx) * P.scale, i * P.depth, 0.0, P);
      const b = ledgerField((Wr - xr - wx) * P.scale, i * P.depth, 41.7, P);
      const g = Math.exp(P.turbulence * 2.2 * (a - b));
      gaps[i] = g;
      sum += g;
    }
    let y = top;
    ys[0][c] = y;
    for (let i = 0; i < n - 1; i++) {
      const gap = (gaps[i] / sum) * total;
      y += gap;
      ys[i + 1][c] = y;
      // compression: how much tighter than an even ruling this gap is
      press[i][c] = (total / (n - 1)) / gap;
    }
    press[n - 1][c] = press[n - 2][c];
  }

  // 3. Choose the orange entries, weighted towards the most compressed lines.
  // With refWidth, reseed here so the grain (which scales with image area) can't shift the choice.
  if (P.refWidth > 0) randomSeed(P.seed * 7 + 3);
  const meanPress = press.map((row) => row.reduce((s, v) => s + v, 0) / cols);
  const chosen = new Set();
  const pool = meanPress.map((v, i) => ({ i, w: Math.pow(v, 2.2) })).filter((o) => o.i > 1 && o.i < n - 2);
  for (let k = 0; k < P.entries && pool.length; k++) {
    const tot = pool.reduce((s, o) => s + o.w, 0);
    let r = random(tot), idx = 0;
    while (r > pool[idx].w && idx < pool.length - 1) { r -= pool[idx].w; idx++; }
    chosen.add(pool[idx].i);
    pool.splice(Math.max(0, idx - 2), 5);              // keep entries apart
  }

  // 4. Hairlines: faint guide rules halfway between some neighbouring lines.
  noFill();
  const hair = color(C.hair);
  for (let i = 0; i < n - 1; i++) {
    if (random() > P.hairlines) continue;
    hair.setAlpha(P.palette === 'endpaper' ? 46 : 52);
    stroke(hair);
    strokeWeight(0.5 * P.weight);
    beginShape();
    for (let c = 0; c < cols; c++) vertex(left + c * step, (ys[i][c] + ys[i + 1][c]) / 2);
    endShape();
  }

  // 5. The rules, each drawn as one ribbon of varying width (no joins, no overlaps).
  // Ink pools where the field squeezes the page: width follows compression.
  noStroke();
  for (let i = 0; i < n; i++) {
    const isEntry = chosen.has(i);
    const col = color(isEntry ? C.entry : C.ink);
    let mean = 0;
    for (let c = 0; c < cols; c++) mean += press[i][c];
    mean /= cols;
    col.setAlpha(isEntry ? 255 : constrain(95 + 60 * mean, 85, 225));
    fill(col);
    const half = new Float32Array(cols);
    for (let c = 0; c < cols; c++) {
      const p = press[i][c];
      half[c] = 0.5 * P.weight * (isEntry ? 2.0 : 0.62) * constrain(Math.pow(p, 0.8), 0.4, 3.6);
    }
    beginShape();
    for (let c = 0; c < cols; c++) vertex(left + c * step, ys[i][c] - half[c]);
    for (let c = cols - 1; c >= 0; c--) vertex(left + c * step, ys[i][c] + half[c]);
    endShape(CLOSE);
    if (isEntry) {
      // a finer rule just under the entry, like a ruled double underline
      const d = color(C.entryDeep);
      d.setAlpha(180);
      fill(d);
      beginShape();
      for (let c = 0; c < cols; c++) vertex(left + c * step, ys[i][c] + half[c] + 2.4);
      for (let c = cols - 1; c >= 0; c--) vertex(left + c * step, ys[i][c] + half[c] + 3.1);
      endShape(CLOSE);
    }
  }
}
