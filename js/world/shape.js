"use strict";
// Dáng va chạm theo đúng hình món đồ.
// Lúc dựng cảnh, mỗi món chỉ khai một cái hộp thô: đài nước là hộp vuông, cầu tuột là hộp dài cao bằng lưng voi.
// Bạn tới gần thì file này dò các mặt tam giác nằm trong hộp, chia nền hộp thành ô nhỏ, ghi mỗi ô cao tới đâu và hở gầm tới đâu,
// rồi gộp các ô bằng nhau thành vài khối. Nhờ vậy thành hồ thấp thì nhảy qua được, mặt bàn thì leo lên hoặc chui dưới được.

function makeShapes(scene, { solids, movers }) {
  const CELL = 0.12, GAP = 0.6; // GAP: gầm hở ít hơn mức này thì coi như đặc
  const ball = new THREE.Sphere(), v = [0, 1, 2].map(() => new THREE.Vector3()), leafy = new Set([Scenery.BASE.leaf, Scenery.BASE.blade, Scenery.BASE.petal]);
  // Tường nhà, hàng rào mỏng, khối quá lớn thì cái hộp thô đã đúng dáng rồi
  const worth = (b) => {
    const w = b.max.x - b.min.x, d = b.max.z - b.min.z, h = b.max.y - b.min.y;
    return !(Math.min(w, d) < 0.3 && Math.max(w, d) > 3) && b.max.y > 0.3 && b.min.y < 1.6 && (b.fit || (h <= 1.9 && w * d < 40 && (h <= 1.25 || Math.min(w, d) >= 0.5)));
  };
  const sign = (b) => b.min.x * 7 + b.min.y * 31 + b.min.z * 3 + b.max.y;
  const seen = (o) => { for (let q = o; q; q = q.parent) if (!q.visible || movers.has(q) || q.isCamera) return false; return true; };

  let meshes = [], listed = -1e9;
  const all = () => { // danh sách khối trong cảnh, vài giây mới lập lại một lần
    if (performance.now() - listed < 4000) return meshes;
    meshes = [], listed = performance.now();
    scene.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !leafy.has(o.material) && !movers.has(o) && o.geometry.attributes.position) o.geometry.boundingSphere ?? o.geometry.computeBoundingSphere(), meshes.push(o); });
    return meshes;
  };
  function fit(b) {
    b.key = sign(b), b.parts = null;
    if (!worth(b)) return;
    const { min, max } = b, nx = Math.max(1, Math.ceil((max.x - min.x) / CELL)), nz = Math.max(1, Math.ceil((max.z - min.z) / CELL)), sx = (max.x - min.x) / nx, sz = (max.z - min.z) / nz;
    const top = new Float32Array(nx * nz).fill(-1), low = new Float32Array(nx * nz).fill(99), hi = new Float32Array(nx * nz).fill(-1), lo = new Float32Array(nx * nz).fill(99), base = new Float32Array(nx * nz), touched = [];
    const dot = (x, y, z) => {
      if (y < min.y - 0.02 || y > max.y + 0.3) return;
      const i = Math.floor((x - min.x) / sx), j = Math.floor((z - min.z) / sz);
      if (i < 0 || j < 0 || i >= nx || j >= nz) return;
      const c = j * nx + i;
      if (hi[c] < 0) touched.push(c);
      if (y > hi[c]) hi[c] = y;
      if (y < lo[c]) lo[c] = y;
    };
    // Xong một khối nhỏ thì ghi vào ô. Thanh chống sát đất để riêng: có gầm hở bên trên thì bước qua nó được
    const close = () => {
      for (const c of touched) {
        if (hi[c] < min.y + 0.2) base[c] = Math.max(base[c], hi[c]);
        else (top[c] = Math.max(top[c], hi[c])), (low[c] = Math.min(low[c], lo[c]));
        hi[c] = -1, lo[c] = 99;
      }
      touched.length = 0;
    };
    const edge = (p, q) => { // cạnh: thanh mảnh cũng không lọt giữa hai ô
      let a = 0, e = 1;
      for (const k of ["x", "z"]) {
        const go = q[k] - p[k];
        if (Math.abs(go) < 1e-6) { if (p[k] < min[k] || p[k] > max[k]) return; continue; }
        const s = (min[k] - p[k]) / go, t = (max[k] - p[k]) / go;
        a = Math.max(a, Math.min(s, t)), e = Math.min(e, Math.max(s, t));
      }
      if (a > e) return;
      const n = Math.max(1, Math.ceil((Math.hypot(q.x - p.x, q.z - p.z) * (e - a)) / (CELL * 0.6)));
      for (let i = 0; i <= n; i++) { const t = a + ((e - a) * i) / n; dot(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, p.z + (q.z - p.z) * t); }
    };
    const face = ([p, q, r]) => {
      if (Math.max(p.y, q.y, r.y) < min.y || Math.min(p.y, q.y, r.y) > max.y + 0.02 || Math.max(p.x, q.x, r.x) < min.x || Math.min(p.x, q.x, r.x) > max.x || Math.max(p.z, q.z, r.z) < min.z || Math.min(p.z, q.z, r.z) > max.z) return;
      edge(p, q), edge(q, r), edge(r, p);
      const area = (q.x - p.x) * (r.z - p.z) - (r.x - p.x) * (q.z - p.z);
      if (Math.abs(area) < CELL * CELL * 0.5) return;
      const i0 = Math.max(0, Math.floor((Math.min(p.x, q.x, r.x) - min.x) / sx)), i1 = Math.min(nx - 1, Math.floor((Math.max(p.x, q.x, r.x) - min.x) / sx)), j0 = Math.max(0, Math.floor((Math.min(p.z, q.z, r.z) - min.z) / sz)), j1 = Math.min(nz - 1, Math.floor((Math.max(p.z, q.z, r.z) - min.z) / sz));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = min.x + (i + 0.5) * sx, z = min.z + (j + 0.5) * sz, s = ((x - p.x) * (r.z - p.z) - (r.x - p.x) * (z - p.z)) / area, t = ((q.x - p.x) * (z - p.z) - (x - p.x) * (q.z - p.z)) / area;
        if (s >= 0 && t >= 0 && s + t <= 1) dot(x, p.y + (q.y - p.y) * s + (r.y - p.y) * t, z);
      }
    };
    let dark = false; // có món đang bị ẩn vì đứng xa: lát nữa dò lại
    for (const o of all()) {
      if (!ball.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld).intersectsBox(b)) continue;
      if (!seen(o)) { dark = true; continue; }
      const { position } = o.geometry.attributes, index = o.geometry.index, { cells, items } = o.userData, total = o.userData.full ?? index?.count ?? position.count;
      const run = (from, to) => { for (let i = from; i < to; i += 3) { for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(position, index ? index.getX(i + k) : i + k).applyMatrix4(o.matrixWorld); face(v); } };
      const each = (from, to) => { // đi từng khối nhỏ trong lưới đã gộp
        if (!items) return run(from, to), close();
        let a = 0, e = items.length;
        while (a < e) { const mid = (a + e) >> 1; items[mid] < from ? (a = mid + 1) : (e = mid); }
        for (; a < items.length && items[a] < to; a++) run(items[a], Math.min(to, items[a + 1] ?? to)), close();
      };
      if (cells) for (const { ball: near, start, count } of cells) { if (ball.copy(near).applyMatrix4(o.matrixWorld).intersectsBox(b)) each(start, start + count); }
      else each(0, total);
    }
    for (let c = 0; c < top.length; c++) if (top[c] < 0 && base[c]) (top[c] = base[c]), (low[c] = min.y);
    // Làm tròn 4 cm rồi gộp ô kề nhau
    let full = 0;
    const step = 0.04, tops = Array.from(top, (y, c) => (y < 0 ? 0 : (full++, Math.round(Math.min(max.y, Math.ceil(y / step - 0.01) * step) * 100)))), lows = Array.from(low, (y) => (y - min.y < GAP || y > 90 ? Math.round(min.y * 100) : Math.round(Math.floor(y / step) * step * 100)));
    // Gần như không thấy món nào bên trong thì là vách vô hình, giữ nguyên hộp
    if (full < nx * nz * 0.12) { if (dark && (b.tries = (b.tries ?? 0) + 1) < 9) (b.key = null), (b.again = performance.now() + 250); return; }
    const used = new Uint8Array(nx * nz), parts = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const c = j * nx + i, same = (q) => !used[q] && tops[q] === tops[c] && lows[q] === lows[c];
      if (used[c] || !tops[c]) continue;
      let w = 1, d = 1;
      while (i + w < nx && same(c + w)) w++;
      for (let ok = true; ok && j + d < nz; ok && d++) for (let k = 0; k < w; k++) if (!same(c + d * nx + k)) { ok = false; break; }
      for (let a = 0; a < d; a++) used.fill(1, c + a * nx, c + a * nx + w);
      parts.push(new THREE.Box3(new THREE.Vector3(min.x + i * sx, lows[c] / 100, min.z + j * sz), new THREE.Vector3(min.x + (i + w) * sx, tops[c] / 100, min.z + (j + d) * sz)));
    }
    if (parts.length) b.parts = parts;
  }
  // Ngoài rìa thế giới: loang từ góc bản đồ vào, gặp tường hay lan can thì dừng. Chỗ nào loang tới được là ngoài rìa.
  // Nhờ vậy bạn đứng lên lan can thì được, nhảy qua bên kia ra kênh hay ra sau dãy nhà thì không.
  const Q = 0.2, X0 = -95, Z0 = -118, COLS = 850, ROWS = 1280;
  let rim = null;
  function loang() {
    rim = new Uint8Array(COLS * ROWS);
    const cell = (v, o) => (v - o) / Q;
    for (const { min, max } of solids) {
      if (min.y >= 1.4 || max.y <= 0.35) continue;
      const a = Math.max(0, Math.ceil(cell(min.x - 0.2, X0))), e = Math.min(COLS - 1, Math.floor(cell(max.x + 0.2, X0)));
      if (e >= a) for (let j = Math.max(0, Math.ceil(cell(min.z - 0.2, Z0))); j <= Math.min(ROWS - 1, Math.floor(cell(max.z + 0.2, Z0))); j++) rim.fill(1, j * COLS + a, j * COLS + e + 1);
    }
    const stack = [0], skin = [];
    rim[0] = 2;
    while (stack.length) {
      const c = stack.pop(), i = c % COLS;
      for (const n of [i ? c - 1 : -1, i < COLS - 1 ? c + 1 : -1, c - COLS, c + COLS]) if (n >= 0 && n < rim.length) { if (!rim[n]) (rim[n] = 2), stack.push(n); else if (rim[n] === 1) skin.push(n); }
    }
    for (const c of skin) rim[c] = 2; // thêm một lớp sát chân tường phía ngoài, khỏi lọt xuống khe
  }
  const away = (b, x, z) => Math.max(b.min.x - x, x - b.max.x, b.min.z - z, z - b.max.z);
  return {
    fit, worth,
    // Món gần nhất dò trước, mỗi khung hình chỉ dò trong vài phần nghìn giây cho khỏi khựng
    near(x, z, far = 5) {
      const until = performance.now() + 3;
      const list = solids.filter((b) => b.min.y < 3 && away(b, x, z) < far && b.key !== sign(b) && !(b.again > performance.now()));
      if (list.length > 1) list.sort((a, b) => away(a, x, z) - away(b, x, z));
      for (const b of list) { fit(b); if (performance.now() > until) break; }
    },
    outside(x, z) {
      if (z > 130) return false; // nhà ở quê nằm riêng một cõi
      if (!rim) loang();
      return rim[Math.round((z - Z0) / Q) * COLS + Math.round((x - X0) / Q)] === 2;
    },
    moved: () => (rim = null),
    fresh: (b) => (b.parts && b.key === sign(b) ? b.parts : null),
  };
}
