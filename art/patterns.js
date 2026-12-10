// More LegalConsult.md patterns (p5.js global mode), alongside ledger.js:
// drawCadastru (land-register parcels), drawMarmura (veined stone, after the first design's marble),
// drawGuilloche (banknote engraving), drawDosare (stacks of case files), drawLegatura (book cloth, unused).
// Call as drawX(P) inside draw(), with P = { seed, palette, refWidth: 1200, ... }.
const PAT_PALETTES = {
  paper: { ground: '#FCF8F2', grain: '#EFE6DA', ink: '#1D150E', hair: '#5B4A3B', entry: '#E8731F', entryDeep: '#A84A0C' },
  olive: { ground: '#3A3C2D', grain: '#45473A', ink: '#EFE6DA', hair: '#CFC4B4', entry: '#F39A3D', entryDeep: '#E8731F' },
  endpaper: { ground: '#1D150E', grain: '#2A2017', ink: '#EFE6DA', hair: '#CFC4B4', entry: '#F39A3D', entryDeep: '#E8731F' },
};

function patGround(C, grain) {
  background(C.ground);
  noStroke();
  const dots = Math.round(width * height * 0.0009 * grain);
  const g = color(C.grain);
  for (let i = 0; i < dots; i++) { g.setAlpha(random(40, 140)); fill(g); const r = random(0.6, 1.6); rect(random(width), random(height), r, r); }
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Garanție: guilloché, the engraved rosettes of banknotes, bonds and notarial
//    certificates. Hundreds of phase-shifted curves; the pattern is in their moiré.
// ─────────────────────────────────────────────────────────────────────────────
function drawGuilloche(P) {
  const C = PAT_PALETTES[P.palette]; randomSeed(P.seed); noiseSeed(P.seed);
  patGround(C, P.grain ?? 0.5);
  const k = (P.refWidth || width) / width, unit = 1 / k;
  const cx = width * random(0.55, 0.8), cy = height * random(0.35, 0.65);
  const R = Math.max(width, height) * random(0.5, 0.62);
  const m = random([6, 7, 8, 9, 10, 12]);                        // lobes of the rosette
  const rings = Math.round(P.rings ?? 5);
  const perRing = Math.round(P.lines ?? 44);
  const orangeRing = Math.floor(random(1, rings - 1));
  noFill();
  for (let g = 0; g < rings; g++) {
    const base = R * (0.18 + 0.82 * g / (rings - 1));
    const A = R * random(0.045, 0.08);                             // mesh width of this ring
    const m2 = m * random([2, 3]) + 1;                             // second harmonic: the moiré
    for (let fam = 0; fam < 2; fam++) {                            // two families interlace
      for (let i = 0; i < perRing; i++) {
        const ph = (i / perRing) * TWO_PI;
        const isEntry = g === orangeRing && fam === 0 && i % Math.max(1, Math.floor(perRing / ((P.entries ?? 2) * 3))) === 0;
        const col = color(isEntry ? C.entry : C.ink);
        col.setAlpha(isEntry ? 230 : 26 + 14 * (g % 2));
        stroke(col); strokeWeight((isEntry ? 1.3 : 0.75) * P.weight * unit);
        beginShape();
        for (let t = 0; t <= TWO_PI + 0.004; t += 0.0035) {
          const dir = fam ? -1 : 1;
          const r = base + A * Math.sin(m * t + dir * ph) + A * 0.35 * Math.sin(m2 * t - dir * ph * 2);
          vertex(cx + r * Math.cos(t), cy + r * Math.sin(t));
        }
        endShape();
      }
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Cadastru: an old land register. Parcels (relaxed Voronoi cells), each
//    engraved with its own hatching angle and density; a few parcels in orange.
// ─────────────────────────────────────────────────────────────────────────────
function voronoiCells(pts, W, H) {
  const box = [[0, 0], [W, 0], [W, H], [0, H]];
  return pts.map((p, i) => {
    let poly = box;
    for (let j = 0; j < pts.length; j++) {
      if (i === j) continue;
      const q = pts[j], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = q[0] - p[0], ny = q[1] - p[1];
      const out = [];
      for (let a = 0; a < poly.length; a++) {
        const A = poly[a], B = poly[(a + 1) % poly.length];
        const da = (A[0] - mx) * nx + (A[1] - my) * ny, db = (B[0] - mx) * nx + (B[1] - my) * ny;
        if (da <= 0) out.push(A);
        if ((da <= 0) !== (db <= 0)) { const t = da / (da - db); out.push([A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]); }
      }
      poly = out; if (!poly.length) break;
    }
    return poly;
  });
}
function drawCadastru(P) {
  const C = PAT_PALETTES[P.palette]; randomSeed(P.seed); noiseSeed(P.seed);
  patGround(C, P.grain ?? 0.5);
  const k = (P.refWidth || width) / width, unit = 1 / k;     // 1 field px in canvas px
  const n = Math.round(P.parcels ?? 46);
  let pts = Array.from({ length: n }, () => [random(-0.05, 1.05) * width, random(-0.05, 1.05) * height]);
  // two Lloyd relaxations: parcels, not shards
  for (let it = 0; it < 2; it++) {
    const cells = voronoiCells(pts, width, height);
    pts = cells.map((c, i) => c.length ? [c.reduce((s, v) => s + v[0], 0) / c.length, c.reduce((s, v) => s + v[1], 0) / c.length] : pts[i]);
  }
  const cells = voronoiCells(pts, width, height);
  const entries = new Set(); while (entries.size < (P.entries ?? 2)) entries.add(Math.floor(random(n)));
  const ctx = drawingContext;
  cells.forEach((cell, i) => {
    if (cell.length < 3) return;
    const isEntry = entries.has(i);
    const ang = Math.round(random(0, 6)) * (PI / 6) + random(-0.05, 0.05);      // engraver's set angles
    const gap = isEntry ? 5 * unit : random([5, 7, 9, 12, 16]) * unit;
    const blank = !isEntry && random() < 0.18;                                   // unhatched parcels
    ctx.save(); ctx.beginPath(); cell.forEach((v, j) => j ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1])); ctx.closePath(); ctx.clip();
    if (!blank) {
      const col = color(isEntry ? C.entry : C.ink); col.setAlpha(isEntry ? 255 : random(70, 150));
      stroke(col); strokeWeight((isEntry ? 1.6 : 0.6) * P.weight * unit);
      const L = Math.hypot(width, height), cx = pts[i][0], cy = pts[i][1];
      const dx = Math.cos(ang), dy = Math.sin(ang);
      for (let s = -L; s <= L; s += gap) line(cx - dx * L - dy * s, cy - dy * L + dx * s, cx + dx * L - dy * s, cy + dy * L + dx * s);
    }
    ctx.restore();
    // parcel boundary, slightly heavier, like a surveyed line
    const b = color(C.ink); b.setAlpha(200); stroke(b); strokeWeight(1.1 * P.weight * unit); noFill();
    beginShape(); cell.forEach((v) => vertex(v[0], v[1])); endShape(CLOSE);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Legătură: book cloth, the woven binding of a law book. Warp and weft
//    threads cross over-under; their thickness swells with a slow field, and
//    one orange thread runs through like a bookmark ribbon.
// ─────────────────────────────────────────────────────────────────────────────
function drawLegatura(P) {
  const C = PAT_PALETTES[P.palette]; randomSeed(P.seed); noiseSeed(P.seed);
  patGround(C, P.grain ?? 0.3);
  const k = (P.refWidth || width) / width, unit = 1 / k;
  const pitch = (P.pitch ?? 20) * unit;
  const fold = (x, y) => noise(x * k * 0.0016, y * k * 0.0016, 3.1);   // slow drape of the cloth
  const disp = (x, y) => {                                              // threads bend with the fold
    const f = fold(x, y) - 0.5;
    return [x + 90 * unit * f * Math.sin(y * k * 0.004), y + 140 * unit * f];
  };
  const cols = Math.ceil(width / pitch) + 8, rows = Math.ceil(height / pitch) + 8;
  const oc = Math.floor(random(cols * 0.55, cols * 0.8)), or = (P.entries ?? 2) > 1 ? Math.floor(random(rows * 0.3, rows * 0.6)) : -999;
  const seg = (x0, y0, x1, y1, w, col) => { stroke(col); strokeWeight(w); line(x0, y0, x1, y1); };
  for (let r = -4; r < rows; r++) {
    for (let c = -4; c < cols; c++) {
      const x = c * pitch, y = r * pitch;
      const [ax, ay] = disp(x, y), [bx, by] = disp(x + pitch, y), [dx, dy] = disp(x, y + pitch);
      const light = constrain(0.25 + 1.5 * (fold(x + pitch, y) - fold(x, y + pitch)) * 6 + 0.5 * fold(x, y), 0.05, 1);
      const over = ((c + r * 2) & 3) < 2;                               // 2/2 twill
      const wc = color((c + 4) === oc + 4 && c === oc ? C.entry : C.ink), fc = color(r === or ? C.entry : C.ink);
      wc.setAlpha(c === oc ? 235 : 40 + 170 * light); fc.setAlpha(r === or ? 235 : 30 + 150 * (1 - light * 0.6));
      const ww = pitch * 0.62, fw = pitch * 0.58;
      strokeCap(ROUND);
      const warp = () => seg(ax, ay, dx, dy, ww, wc), weft = () => seg(ax, ay, bx, by, fw, fc);
      if (over) { weft(); warp(); } else { warp(); weft(); }
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Dosare: case files. Stacks of tabbed folders seen from above, each sheet
//    a hair off square, the way a real archive shelf looks. A few tabs in orange.
// ─────────────────────────────────────────────────────────────────────────────
function drawDosare(P) {
  const C = PAT_PALETTES[P.palette]; randomSeed(P.seed); noiseSeed(P.seed);
  patGround(C, P.grain ?? 0.4);
  const k = (P.refWidth || width) / width, unit = 1 / k;
  const fw = (P.fileWidth ?? 230) * unit, fh = fw * 0.72, gap = fw * 0.22;
  const cols = Math.ceil(width / (fw + gap)) + 1, rows = Math.ceil(height / (fh + gap)) + 2;
  const stacks = [];
  for (let r = -1; r < rows; r++) for (let c = -1; c < cols; c++) stacks.push([r, c]);
  const entryStacks = new Set(); while (entryStacks.size < (P.entries ?? 2)) entryStacks.add(Math.floor(random(stacks.length * 0.25, stacks.length * 0.85)));
  stacks.forEach(([r, c], si) => {
    const ox = c * (fw + gap) + (r % 2) * (fw + gap) * 0.5 + random(-gap, gap) * 0.3;
    const oy = r * (fh + gap) + random(-gap, gap) * 0.3;
    const n = Math.floor(random(3, 11));
    const base = (noise(ox * k * 0.002, oy * k * 0.002) - 0.5) * 0.18;
    const orangeAt = entryStacks.has(si) ? n - 1 : -1;
    for (let i = 0; i < n; i++) {
      const a = base + random(-0.035, 0.035);
      const dx = i * 2.2 * unit + random(-1, 1) * unit, dy = -i * 4.5 * unit;
      const tabW = fw * 0.3, tabH = fh * 0.1, tabX = fw * random([0.06, 0.36, 0.64]);
      const isEntry = i === orangeAt;
      push();
      translate(ox + dx + fw / 2, oy + dy + fh / 2); rotate(a); translate(-fw / 2, -fh / 2);
      const fillC = color(C.ground); stroke(0, 0); fill(fillC);
      // sheet body + tab, filled with ground so it hides the sheets beneath
      beginShape();
      vertex(0, 0); vertex(tabX, 0); vertex(tabX + tabH * 0.6, -tabH); vertex(tabX + tabW - tabH * 0.6, -tabH); vertex(tabX + tabW, 0);
      vertex(fw, 0); vertex(fw, fh); vertex(0, fh);
      endShape(CLOSE);
      const line1 = color(isEntry ? C.entry : C.ink); line1.setAlpha(isEntry ? 255 : 110 + 12 * i);
      noFill(); stroke(line1); strokeWeight((isEntry ? 1.5 : 0.7) * P.weight * unit);
      beginShape();
      vertex(0, 0); vertex(tabX, 0); vertex(tabX + tabH * 0.6, -tabH); vertex(tabX + tabW - tabH * 0.6, -tabH); vertex(tabX + tabW, 0);
      vertex(fw, 0); vertex(fw, fh); vertex(0, fh);
      endShape(CLOSE);
      if (i === n - 1 || isEntry) {
        // the top sheet carries faint ruled lines, like a filled-in form
        const h = color(isEntry ? C.entryDeep : C.hair); h.setAlpha(isEntry ? 170 : 70); stroke(h); strokeWeight(0.5 * P.weight * unit);
        for (let y = fh * 0.22; y < fh * 0.9; y += fh * 0.11) line(fw * 0.08, y, fw * (y > fh * 0.7 ? 0.55 : 0.92), y);
      }
      pop();
    }
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Marmură: veined stone, after the black marble in the first design. A
//    domain-warped noise field; veins are where its contours bunch together.
//    Computed per pixel; a few veins run orange.
// ─────────────────────────────────────────────────────────────────────────────
const MARBLE_GROUNDS = {
  olive:    { ground: [58, 60, 45], vein: [239, 230, 218], deep: [40, 42, 31] },
  endpaper: { ground: [29, 21, 14], vein: [239, 230, 218], deep: [16, 12, 8] },
  paper:    { ground: [252, 248, 242], vein: [29, 21, 14], deep: [239, 230, 218] },
};
function drawMarmura(P) {
  randomSeed(P.seed); noiseSeed(P.seed); noiseDetail(6, 0.52);
  const G = MARBLE_GROUNDS[P.palette] || MARBLE_GROUNDS.olive;
  const k = (P.refWidth || width) / width;
  const sc = (P.scale ?? 0.0016) * k, warp = P.warp ?? 3.2;
  const ang = random(-0.7, 0.7), ca = Math.cos(ang), sa = Math.sin(ang);
  const stretch = P.stretch ?? 0.38;                            // veins flow along one direction
  const fam = [ { f: 5.5, sh: 26, a: 1.0 }, { f: 15, sh: 44, a: 0.5 }, { f: 37, sh: 70, a: 0.24 } ];
  const orangeBand = random(0.2, 0.8), orangeOn = (P.entries ?? 1) > 0;
  pixelDensity(1); loadPixels();
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = (x * ca - y * sa) * sc, v = (x * sa + y * ca) * sc * stretch;
      const w1 = noise(u * 0.55, v * 0.9, 1.3), w2 = noise(u * 0.55 + 5.2, v * 0.9 + 1.7, 2.9);
      const f = noise(u + warp * w1, v + warp * w2, 0.5);
      const g = noise(u * 2.1 + warp * w2 * 0.6, v * 2.1 + warp * w1 * 0.6, 4.4);   // finer, own warp
      let vein = 0;
      vein += fam[0].a * Math.exp(-fam[0].sh * Math.abs(Math.sin(f * fam[0].f * Math.PI)));
      vein += fam[1].a * Math.exp(-fam[1].sh * Math.abs(Math.sin((f * 0.6 + g * 0.4) * fam[1].f * Math.PI)));
      vein += fam[2].a * Math.exp(-fam[2].sh * Math.abs(Math.sin(g * fam[2].f * Math.PI)));
      vein = Math.min(1, vein);
      const cloud = noise(u * 3.1, v * 3.1, 7.7) * 0.7 + noise(u * 9, v * 9, 9.1) * 0.3;
      const band = ((f * fam[0].f) % 1 + 1) % 1;
      const isOrange = orangeOn && Math.abs(band - orangeBand) < 0.012;
      const base = G.ground.map((c, i) => c + (G.deep[i] - c) * (cloud - 0.42) * 1.3);
      const vc = isOrange ? [232, 115, 31] : G.vein;
      const t = isOrange ? Math.min(1, vein * 1.4) : vein * 0.88;
      const idx = 4 * (y * width + x);
      for (let i = 0; i < 3; i++) pixels[idx + i] = base[i] + (vc[i] - base[i]) * t;
      pixels[idx + 3] = 255;
    }
  }
  updatePixels();
}
