// Chuyển động khi bấm vào đồ vật. Luật: món nào bấm được thì món đó phải nhúc nhích.
// Mỗi loại món có một hàng trong bảng MOVES ở cuối file, gồm tối đa năm phần:
//   o: chính món đồ động đậy kiểu gì      h: tay bạn làm gì, đang cầm món gì
//   d: cánh tủ mở ra khép lại
//   b: thứ bắn ra (nước, khói, nốt nhạc)   c: cả người bạn chuyển động (đu, tuột, nhún)
// Đồ trong xóm được gộp thành vài khối lớn cho nhẹ máy, nên lúc bấm mới cắt đúng món đó ra khỏi khối (hàm grab).

// wake: món tự có máy móc riêng (đài phun, kim đồng hồ, tai voi) thì gọi đúng bộ phận đó chạy
function makeMoves(scene, camera, { me, movers, still, stir, wake = {} }) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, UP = V(0, 1, 0);
  const smooth = (k) => (k = Math.max(0, Math.min(1, k)), k * k * (3 - 2 * k)), bell = (k) => Math.sin(PI * Math.max(0, Math.min(1, k)));
  // Vào êm, ở lại, ra êm. a: phần đầu dùng để đưa vào
  const hold = (k, a = 0.18) => smooth(k / a) * smooth((1 - k) / a);

  // ---------- Cắt một món ra khỏi khối ----------

  const cuts = new WeakMap(), box = new THREE.Box3(), ball = new THREE.Sphere(), p = V();
  const pieces = new Set(); // mọi khối đã tách ra
  const inside = (o) => { for (let q = o; q; q = q.parent) if (!q.visible || movers.has(q) || q === camera) return false; return true; };
  // top: chỉ lấy phần trên (0.3 là ba phần mười phía trên), dùng cho nắp nồi, nắp thùng. Món dài như cái quầy thì chỉ lấy khúc trước mặt
  const item = new THREE.Box3(), loose = new THREE.Box3(), mine = V(), its = V(), c = V();
  function grab(t, { top = 0, pivot = "day", grow = 0.1, live = false } = {}) {
    if (live) return wrap(t, pivot);
    if (t.g) return (t.g.userData.rest ??= t.g.position.clone()), (t.g.userData.size ??= t.area.getSize(V())), t.g; // món đã là một khối riêng
    const { min, max } = t.area, axis = max.x - min.x > max.z - min.z ? "x" : "z", long = max[axis] - min[axis];
    const at = camera.position[axis] - (axis === "x" ? Math.sin(me.yaw) : Math.cos(me.yaw)) * 1.2, piece = long > 2.2 ? Math.max(0, Math.min(Math.ceil(long / 1.3) - 1, Math.floor((at - min[axis]) / 1.3))) : -1;
    return (piece >= 0 && slice(t, piece, axis, { top, pivot, grow })) || slice(t, -1, axis, { top, pivot, grow });
  }
  // Con mèo, cái võng đang tự cử động: không cắt ra mà bọc thêm một lớp ngoài, để nó vừa thở vừa nhúc nhích theo tay mình
  function wrap(t, pivot) {
    if (cuts.has(t)) return cuts.get(t);
    t.area.getCenter(c);
    let best = null, near = 1.2;
    for (const o of scene.children) if (o.isGroup && o.children.length) { const d = item.setFromObject(o).getCenter(its).distanceTo(c); item.getSize(its); if (d < near && Math.max(its.x, its.z) < 3.4 && its.y < 1.8) (near = d), (best = o); }
    if (!best) return null;
    const out = new THREE.Group(), back = new THREE.Group();
    item.setFromObject(best).getCenter(out.position), (out.position.y = pivot === "tren" ? item.max.y : item.min.y), back.position.copy(out.position).negate();
    scene.add(out), out.add(back), back.add(best);
    (out.userData.rest = out.position.clone()), (out.userData.size = item.getSize(V()));
    cuts.set(t, out);
    return out;
  }
  function slice(t, piece, axis, { top, pivot, grow }) {
    const key = piece + (t.home ? `,${t.area.min.x.toFixed(1)},${t.area.min.z.toFixed(1)}` : "");
    let known = cuts.get(t);
    if (!known) cuts.set(t, (known = new Map()));
    if (known.get(key)) return known.get(key);
    box.copy(t.area);
    if (piece >= 0) (box.min[axis] += piece * 1.3), (box.max[axis] = Math.min(box.max[axis], box.min[axis] + 1.3));
    if (top) box.min.y = box.max.y - (box.max.y - box.min.y) * top;
    box.getSize(mine);
    const found = [], within = new THREE.Box3();
    // Khối nào có tâm nằm trong hộp và không thò ra ngoài quá thì thuộc về món này. Lần đầu tìm kỹ, không thấy gì mới nới tay
    let slim = 99;
    const belongs = (slack) => (item.getCenter(c), item.getSize(its), box.containsPoint(c) && item.max.y > 0.045 && its.x < mine.x + slack && its.y < mine.y + slack && its.z < mine.z + slack && Math.min(its.x, its.y, its.z) < slim);
    const look = (slack) => scene.traverseVisible((o) => {
      if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || !o.geometry.attributes.position || Array.isArray(o.material) || !inside(o)) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      if (!ball.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld).intersectsBox(box)) return;
      const { position } = o.geometry.attributes, index = o.geometry.index, m = o.matrixWorld, total = o.userData.full ?? index?.count ?? position.count, { items, cells } = o.userData;
      const take = [], id = (i) => (index ? index.getX(i) : i);
      const check = (from, to) => {
        item.makeEmpty();
        for (let i = from; i < to; i++) item.expandByPoint(p.fromBufferAttribute(position, id(i)).applyMatrix4(m));
        if (belongs(slack)) for (let i = from; i < to; i += 3) if (!index || id(i) !== id(i + 1) || id(i) !== id(i + 2)) take.push(i);
      };
      if (items) for (const { start, count } of cells ? cells.filter((q) => ball.copy(q.ball).applyMatrix4(m).intersectsBox(box)) : [{ start: 0, count: total }]) {
        let lo = 0, hi = items.length;
        while (lo < hi) { const mid = (lo + hi) >> 1; items[mid] < start ? (lo = mid + 1) : (hi = mid); }
        for (let n = lo; n < items.length && items[n] < start + count; n++) check(items[n], items[n + 1] ?? total);
      } else {
        check(0, total);
        if (!take.length && total > 36) for (let i = 0; i < total; i += 3) check(i, i + 3);
      }
      if (take.length) found.push([o, take]);
    });
    look(grow);
    if (found.reduce((n, [, take]) => n + take.length, 0) < 2) found.length = 0, look(0.5);
    if (!found.length) box.expandByScalar(0.25), look(0.3);
    if (!found.length) (slim = 0.15), look(1.4); // bức tranh, tấm bảng to hơn khung bấm
    const parent = found.find(([o]) => o.parent !== scene)?.[0].parent ?? scene, same = found.length && found.every(([o]) => o.parent === parent), host = same ? parent : scene;
    const g = new THREE.Group(), away = new THREE.Matrix4();
    for (const [o, take] of found) for (const i of take) for (let k = 0; k < 3; k++) { const { index, attributes } = o.geometry; within.expandByPoint(p.fromBufferAttribute(attributes.position, index ? index.getX(i + k) : i + k).applyMatrix4(o.matrixWorld)); }
    if (found.length) {
      within.getCenter(g.position), g.position.y = pivot === "giua" ? g.position.y : pivot === "tren" ? within.max.y : within.min.y;
      g.userData.size = within.getSize(V());
      if (host !== scene) host.worldToLocal(g.position);
      host.add(g), g.updateMatrixWorld(true);
      const back = new THREE.Matrix4().copy(g.matrixWorld).invert();
      for (const [o, take] of found) {
        const { index, attributes } = o.geometry, made = new THREE.BufferGeometry(), total = (o.userData.full ?? (index ?? attributes.position).count) / 3;
        for (const [name, a] of Object.entries(attributes)) {
          const list = new a.array.constructor(take.length * 3 * a.itemSize), stride = a.data?.stride ?? a.itemSize;
          take.forEach((i, n) => { for (let k = 0; k < 3; k++) { const from = (index ? index.getX(i + k) : i + k) * stride; for (let c = 0; c < a.itemSize; c++) list[(n * 3 + k) * a.itemSize + c] = a.array[from + c]; } });
          made.setAttribute(name, new THREE.BufferAttribute(list, a.itemSize, a.normalized));
        }
        made.applyMatrix4(away.multiplyMatrices(back, o.matrixWorld));
        const part = new THREE.Mesh(made, o.material);
        part.castShadow = o.castShadow, part.receiveShadow = o.receiveShadow, part.renderOrder = o.renderOrder;
        g.add(part);
        if (take.length === total) o.visible = false; // cả tấm nằm gọn trong món này, như tấm bảng hay tờ giấy
        else if (index) cut(o, take);
        else for (const i of take) for (let k = 1; k < 3; k++) for (let c = 0; c < 3; c++) attributes.position.array[(i + k) * 3 + c] = attributes.position.array[i * 3 + c], (attributes.position.needsUpdate = true);
      }
      g.userData.rest = g.position.clone();
      pieces.add(g), g.traverse((o) => movers.add(o)), stir();
    }
    // Món bên cạnh đã mượn mất (tờ giấy dán sát cái kệ): lập khối nhỏ ngay trong khối của món đó, hai bên cùng dùng
    if (!found.length) {
      const taken = [];
      for (const whole of pieces) for (const o of whole.parent && Math.abs(whole.matrixWorld.determinant()) > 1e-9 ? whole.children : []) if (o.isMesh && t.area.containsPoint(item.setFromObject(o).getCenter(c))) taken.push([whole, o]);
      if (!taken.length) return null;
      const whole = taken[0][0], mates = taken.filter(([w]) => w === whole).map(([, o]) => o);
      for (const o of mates) within.union(item.setFromObject(o));
      within.getCenter(g.position), (g.userData.size = within.getSize(V())), whole.worldToLocal(g.position);
      whole.add(g), g.updateMatrixWorld(true), mates.forEach((o) => g.attach(o)), (g.userData.rest = g.position.clone()), movers.add(g), stir();
    }
    known.set(key, g);
    return g;
  }

  // Xóa mấy tam giác này khỏi lưới lớn, cả trong những bản lưới thưa vẽ lúc đứng xa. Chỉ gửi lại đúng khúc vừa đổi, lưới dài cả triệu số
  function cut({ geometry: { index }, userData: { cells } }, take) {
    const list = index.array, gone = new Set();
    const drop = (i) => { const last = index.updateRanges.at(-1); (list[i + 1] = list[i + 2] = list[i]), last?.start + last?.count === i ? (last.count += 3) : index.addUpdateRange(i, 3); };
    for (const i of take) for (let k = 0; k < 3; k++) gone.add(list[i + k]);
    for (const { start, count, looks } of cells ?? []) {
      if (!take.some((i) => i >= start && i < start + count)) continue;
      for (const [from, n] of new Set(looks.slice(1))) if (from !== start) for (let i = from; i < from + n; i += 3) if (gone.has(list[i])) drop(i);
    }
    take.forEach(drop), (index.needsUpdate = true);
  }

  // ---------- Món đồ động đậy ----------

  // (g, k, a, side): k chạy từ 0 tới 1, a là mạnh nhẹ, side là hướng từ món đồ về phía bạn. Tới k = 1 thì món nào cũng về chỗ cũ
  const turn = new THREE.Quaternion(), across = V();
  const tip = (g, side, a) => g.quaternion.premultiply(turn.setFromAxisAngle(across.crossVectors(UP, side).normalize(), a));
  const OBJECT = {
    rung: (g, k, a) => ((g.position.x += Math.sin(k * 90) * a * 0.03 * (1 - k)), (g.position.z += Math.cos(k * 77) * a * 0.03 * (1 - k))),
    lac: (g, k, a, side) => g.quaternion.premultiply(turn.setFromAxisAngle(side, Math.sin(k * 26) * a * 0.14 * (1 - k) ** 1.5)),
    nhun: (g, k, a) => { const s = Math.sin(k * 24) * 0.16 * a * (1 - k) ** 2; g.scale.set(1 + s * 0.5, 1 - s, 1 + s * 0.5); },
    xoay: (g, k, a) => (g.rotation.y += smooth(k) * a * PI * 2),
    lan: (g, k, a, side) => tip(g, side, smooth(k) * a * PI * 2),
    nghieng: (g, k, a, side) => tip(g, side, hold(k, 0.3) * a),
    mo: (g, k, a, side) => (tip(g, side, -hold(k, 0.22) * a), (g.position.y += hold(k, 0.22) * 0.07), g.position.addScaledVector(side, -hold(k, 0.22) * g.userData.size.y * 0.3)),
    nhac: (g, k, a) => ((g.position.y += hold(k, 0.25) * a), (g.rotation.y += Math.sin(k * 9) * 0.12 * hold(k, 0.25))),
    // Kiện trên băng lăn: trôi lên dốc, khựng lại, tuột về rồi nảy một cái
    bang: (g, k, a) => { const up = k < 0.35 ? 1 - (1 - k / 0.35) ** 2 : k < 0.8 ? 1 - ((k - 0.35) / 0.45) ** 2 : Math.sin(((k - 0.8) / 0.2) * PI) * 0.06; (g.position.x += up * a), (g.position.y += up * a * 0.07); },
    truot: (g, k, a, side) => g.position.addScaledVector(side, hold(k, 0.25) * a),
    nay: (g, k, a) => (g.position.y += Math.abs(Math.sin(k * 13)) * a * (1 - k) ** 1.4),
    lui: (g, k, a, side) => tip(g, side, -Math.sin(k * 15) * a * (1 - k) ** 2),
    dap: (g, k, a) => g.scale.setScalar(1 + Math.abs(Math.sin(k * 19)) * 0.06 * a * (1 - k)),
    an: (g, k, a, side) => g.position.addScaledVector(side, -bell(Math.min(1, k * 3)) * a * 0.03),
  };

  // ---------- Bàn tay ----------

  const paint = new Map();
  const mat = (color, more = "") => { const key = color + more; return paint.get(key) ?? (paint.set(key, new THREE.MeshStandardMaterial({ color, roughness: more === "bong" ? 0.2 : 0.62, metalness: more === "sat" ? 0.7 : 0, ...(more === "kinh" && { transparent: true, opacity: 0.38, roughness: 0.05 }), ...(more === "sang" && { emissive: color, emissiveIntensity: 1.1 }), side: more === "giay" ? THREE.DoubleSide : THREE.FrontSide })), paint.get(key)); };
  const put = (to, geometry, color, x = 0, y = 0, z = 0, [rx, ry, rz] = [0, 0, 0], more) => { const m = new THREE.Mesh(geometry, mat(color, more)); m.position.set(x, y, z), m.rotation.set(rx, ry, rz), to.add(m); return m; };
  const cyl = (a, b, h, n = 18) => new THREE.CylinderGeometry(a, b, h, n), cube = (w, h, d) => new THREE.BoxGeometry(w, h, d), orb = (r) => new THREE.SphereGeometry(r, 18, 13), pill = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 12);
  const FRONT = V(0, 0, 1), SKIN = "#e2a67c", SLEEVE = "#2f6ac0";
  // Ngón tay chĩa về phía trước (-z), lòng bàn tay quay vô trong. s: 1 là tay phải
  function makeHand(s) {
    const g = new THREE.Group(), fingers = [];
    put(g, pill(0.031, 0.03), SKIN, 0, 0, 0, [0, 0, 0]).scale.set(0.7, 1, 1.15);
    for (let i = 0; i < 4; i++) {
      const base = new THREE.Group(), tipOf = new THREE.Group(), long = [0.03, 0.035, 0.033, 0.025][i];
      base.position.set(0, 0.033 - i * 0.0215, -0.031), put(base, pill(0.0102, long), SKIN, 0, 0, -long / 2, [PI / 2, 0, 0]);
      tipOf.position.z = -long - 0.003, put(tipOf, pill(0.0094, long * 0.72), SKIN, 0, 0, -long * 0.38, [PI / 2, 0, 0]);
      base.add(tipOf), g.add(base), fingers.push([base, tipOf]);
    }
    const thumb = new THREE.Group();
    thumb.position.set(-s * 0.012, 0.036, -0.004), put(thumb, pill(0.0118, 0.036), SKIN, 0, 0.004, -0.024, [PI / 2, 0, 0]), g.add(thumb);
    // Cẳng tay không xoay theo bàn tay mà luôn chỉ về cùi chỏ, nằm ngoài góc dưới màn hình. Xoay cả khúc thì ống tay che hết mặt
    const fore = new THREE.Group(), elbow = V(s * 0.34, -0.5, 0.06);
    put(fore, orb(0.024), SKIN, 0, 0, 0.022), put(fore, cyl(0.027, 0.022, 0.12), SKIN, 0, 0, 0.07, [PI / 2, 0, 0]), put(fore, cyl(0.044, 0.035, 0.46), SLEEVE, 0, 0, 0.35, [PI / 2, 0, 0]), put(fore, cyl(0.037, 0.037, 0.018), "#ffffff", 0, 0, 0.122, [PI / 2, 0, 0]);
    g.traverse((o) => movers.add(o)), fore.traverse((o) => movers.add(o));
    const reach = () => { fore.visible = g.visible; if (!g.visible) return; c.set(0, -0.002, 0.03).applyEuler(g.rotation); fore.position.copy(g.position).add(c), c.subVectors(elbow, fore.position).normalize(), fore.quaternion.setFromUnitVectors(FRONT, c); };
    return { g, s, fore, reach, pose(curl, point = false) { fingers.forEach(([a, b], i) => { const c = point && !i ? 0.05 : curl; (a.rotation.y = s * c * 1.25), (b.rotation.y = s * c * 1.5); }), (thumb.rotation.y = s * curl * 0.7), (thumb.rotation.x = curl * 0.2); } };
  }
  const arms = new THREE.Group(), right = makeHand(1), left = makeHand(-1), held = new THREE.Group(), stick = new THREE.Group(); // stick: dùi trống bên tay trái
  arms.add(right.g, left.g, right.fore, left.fore, held, stick), (arms.visible = false), camera.add(arms);
  if (!camera.parent) scene.add(camera);

  // ---------- Món cầm trên tay ----------

  const ITEMS = {
    ly: (g, q = "#c98a4a") => (put(g, cyl(0.034, 0.026, 0.11), "#ffffff", 0, 0, 0, undefined, "kinh"), put(g, cyl(0.031, 0.025, 0.085), q, 0, -0.008, 0), put(g, cyl(0.0035, 0.0035, 0.16, 8), "#d8453f", 0.01, 0.05, 0, [0, 0, -0.16])),
    lon: (g, q = "#e0762f") => (put(g, cyl(0.03, 0.03, 0.1), q, 0, 0, 0, undefined, "bong"), put(g, cyl(0.0305, 0.0305, 0.022), "#fff6dc", 0, 0.008, 0), put(g, cyl(0.026, 0.03, 0.008), "#d5d8dc", 0, 0.054, 0, undefined, "sat")),
    chai: (g, q = "#8fd0e8") => (put(g, cyl(0.028, 0.028, 0.11), q, 0, 0, 0, undefined, "kinh"), put(g, cyl(0.012, 0.027, 0.035), q, 0, 0.072, 0, undefined, "kinh"), put(g, cyl(0.013, 0.013, 0.018), "#2f78c4", 0, 0.097, 0)),
    xien: (g) => { put(g, cyl(0.0035, 0.0035, 0.26, 8), "#d8b070"); ["#a8502c", "#5c9a45", "#a8502c", "#d8453f", "#a8502c"].forEach((q, i) => put(g, orb(0.019), q, 0, 0.03 + i * 0.027, 0)); },
    bap: (g) => (put(g, pill(0.024, 0.1), "#f0c53a", 0, 0.06, 0), put(g, cyl(0.008, 0.008, 0.08, 8), "#d8b070", 0, -0.03, 0)),
    kem: (g, q = "#f6d9a8") => (put(g, new THREE.ConeGeometry(0.026, 0.085, 16), "#d99a4e", 0, 0, 0, [PI, 0, 0]), put(g, orb(0.031), q, 0, 0.055, 0), put(g, orb(0.021), q, 0, 0.085, 0)),
    que: (g, q = "#f3e2b8") => (put(g, pill(0.022, 0.06), q, 0, 0.055, 0).scale.set(1, 1, 0.55), put(g, cube(0.011, 0.07, 0.004), "#e6c48c", 0, -0.02, 0)),
    bong: (g) => { put(g, cyl(0.004, 0.004, 0.2, 8), "#e6c48c"); for (let i = 0; i < 9; i++) put(g, orb(0.036), i % 2 ? "#f8b8d0" : "#ffd3e2", Math.cos(i * 2.4) * 0.03, 0.11 + (i % 3) * 0.025, Math.sin(i * 2.4) * 0.03); },
    banh: (g, q = "#e2a95c") => (put(g, orb(0.038), q).scale.set(1, 0.72, 1), put(g, cyl(0.034, 0.03, 0.022), "#fff6dc", 0, -0.02, 0)),
    to: (g, q = "#c9924a") => { put(g, cyl(0.085, 0.045, 0.06, 28), "#f4f1ea"), put(g, cyl(0.078, 0.078, 0.004, 28), q, 0, 0.028, 0); for (let i = 0; i < 7; i++) put(g, orb(0.008), i % 2 ? "#5c9a45" : "#b5583e", Math.cos(i * 0.9) * 0.045, 0.032, Math.sin(i * 0.9) * 0.045); },
    dia: (g, q = "#f4efe2") => { put(g, cyl(0.095, 0.07, 0.014, 28), "#ffffff", 0, 0, 0), put(g, orb(0.042), q, -0.02, 0.014, 0).scale.y = 0.6, put(g, cube(0.06, 0.012, 0.04), "#a8502c", 0.035, 0.018, 0.01, [0, 0.4, 0]), put(g, orb(0.016), "#d8453f", 0.01, 0.016, 0.045).scale.y = 0.5; },
    sach: (g, q = "#a8442c") => { for (const s of [-1, 1]) put(g, cube(0.1, 0.006, 0.15), q, s * 0.05, -0.004, 0, [0, 0, s * 0.14]), put(g, cube(0.094, 0.01, 0.142), "#fbf6e6", s * 0.048, 0.006, 0, [0, 0, s * 0.14]); const leaf = new THREE.Group(); put(leaf, cube(0.092, 0.0015, 0.14), "#ffffff", 0.046, 0, 0), leaf.position.y = 0.014, g.add(leaf), (g.userData.leaf = leaf); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) put(g, cube(0.066, 0.0008, 0.004), "#8d8a80", s * 0.05, 0.0125 + s * s * 0.006, -0.05 + i * 0.018, [0, 0, s * 0.14]); },
    giay: (g, q = "#fffaf0") => { put(g, cube(0.15, 0.002, 0.2), q); for (let i = 0; i < 7; i++) put(g, cube(i % 3 ? 0.11 : 0.07, 0.001, 0.006), i ? "#77736a" : "#b8323a", i % 3 ? 0 : -0.02, 0.002, -0.07 + i * 0.022); },
    tui: (g, q = "#e9d6b0") => (put(g, cube(0.09, 0.11, 0.05), q), put(g, new THREE.TorusGeometry(0.02, 0.003, 6, 16, PI), "#8a5a34", 0, 0.055, 0)),
    den: (g) => (put(g, orb(0.046), "#e0472f", 0, 0, 0, undefined, "sang").scale.y = 0.82, put(g, cyl(0.02, 0.02, 0.01), "#3a2a1e", 0, 0.04, 0), put(g, cyl(0.018, 0.018, 0.01), "#3a2a1e", 0, -0.04, 0), put(g, cyl(0.002, 0.002, 0.07, 6), "#3a2a1e", 0, 0.08, 0)),
    bongden: (g) => (put(g, orb(0.03), "#fff1b0", 0, 0.03, 0, undefined, "sang"), put(g, cyl(0.014, 0.013, 0.03), "#b9bdc2", 0, -0.008, 0, undefined, "sat")),
    hoa: (g) => { put(g, new THREE.ConeGeometry(0.04, 0.12, 16, 1, true), "#fff3dc", 0, 0, 0, [PI, 0, 0], "giay"); for (let i = 0; i < 9; i++) put(g, orb(0.017), ["#e0476a", "#ffd24a", "#ffffff", "#f08ab0"][i % 4], Math.cos(i * 2.4) * 0.008 * (i % 4 + 1), 0.07 + (i % 3) * 0.012, Math.sin(i * 2.4) * 0.008 * (i % 4 + 1)); },
    binh: (g, q = "#3f9a5a") => (put(g, cyl(0.045, 0.052, 0.09), q, 0, 0, -0.02), put(g, cyl(0.009, 0.013, 0.14), q, 0, 0.018, -0.12, [-1, 0, 0]), put(g, cyl(0.024, 0.012, 0.02), q, 0, 0.056, -0.18, [-1, 0, 0]), put(g, new THREE.TorusGeometry(0.035, 0.006, 8, 20, PI), q, 0, 0.03, 0.03, [0, PI / 2, 0])),
    dui: (g, q = "#d8b070") => (put(g, cyl(0.006, 0.009, 0.24, 10), q, 0, 0.08, 0), put(g, orb(0.013), q, 0, 0.2, 0)),
    vot: (g, q = "#d8453f") => (put(g, new THREE.TorusGeometry(0.06, 0.005, 8, 28), q, 0, 0.19, 0).scale.y = 1.2, put(g, cyl(0.004, 0.005, 0.11, 8), "#d5d8dc", 0, 0.07, 0, undefined, "sat"), put(g, cyl(0.01, 0.01, 0.1, 10), "#25272a", 0, -0.02, 0), put(g, new THREE.CircleGeometry(0.056, 24), "#f4f1ea", 0, 0.19, 0, undefined, "kinh").scale.y = 1.2),
    votban: (g) => (put(g, cyl(0.055, 0.055, 0.01, 26), "#c9303a", 0, 0.09, 0, [PI / 2, 0, 0]), put(g, cyl(0.0125, 0.0125, 0.08, 10), "#d8b070", 0, 0.01, 0)),
    bongtron: (g, q = "#e0762f") => (put(g, orb(0.05), q), put(g, new THREE.TorusGeometry(0.05, 0.002, 6, 26), "#25272a"), put(g, new THREE.TorusGeometry(0.05, 0.002, 6, 26), "#25272a", 0, 0, 0, [0, PI / 2, 0])),
    // Ghi đông xe đạp nhìn từ yên: thanh ngang, hai tay nắm, cổ xe, chuông, giỏ
    ghidong: (g) => {
      put(g, cyl(0.011, 0.011, 0.5, 12), "#d5d8dc", 0, 0, 0, [0, 0, PI / 2], "sat"), put(g, cyl(0.014, 0.017, 0.16, 12), "#d5d8dc", 0, -0.08, -0.015, [0.2, 0, 0], "sat");
      for (const s of [-1, 1]) put(g, cyl(0.018, 0.018, 0.12, 14), "#25272a", s * 0.25, 0, 0, [0, 0, PI / 2]), put(g, cyl(0.004, 0.004, 0.11, 8), "#d5d8dc", s * 0.2, -0.012, -0.045, [0, 0, PI / 2 + s * 0.12], "sat");
      put(g, orb(0.022), "#d9b04a", 0.11, 0.022, 0, undefined, "sat").scale.y = 0.7;
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) put(g, cyl(0.0035, 0.0035, 0.26 - i * 0.012, 6), "#b9bdc2", 0, -0.03 - i * 0.045, -0.14 + s * (0.085 - i * 0.006), [0, 0, PI / 2], "sat"), put(g, cyl(0.0035, 0.0035, 0.17 - i * 0.012, 6), "#b9bdc2", s * (0.13 - i * 0.006), -0.03 - i * 0.045, -0.14, [PI / 2, 0, 0], "sat");
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) put(g, cyl(0.0028, 0.0028, 0.15, 6), "#b9bdc2", (i / 6 - 0.5) * 0.25, -0.1, -0.14 + s * 0.077, undefined, "sat");
    },
    sot: (g) => { // thùng gỗ đựng cam
      put(g, cube(0.36, 0.012, 0.25), "#b98a4a", 0, -0.09, 0);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(g, cube(0.37, 0.05, 0.012), i % 2 ? "#c99f5c" : "#d8b070", 0, -0.06 + i * 0.062, s * 0.125), put(g, cube(0.012, 0.05, 0.24), i % 2 ? "#c99f5c" : "#d8b070", s * 0.18, -0.06 + i * 0.062, 0);
      for (let i = 0; i < 15; i++) put(g, orb(0.041), i % 4 ? "#ef8d2f" : "#f2a33c", ((i % 5) / 4 - 0.5) * 0.28, 0.068 + ((i * 7) % 3) * 0.008, (Math.floor(i / 5) / 2 - 0.5) * 0.17);
    },
    dienthoai: (g, q = "#4fa8ff") => (put(g, cube(0.068, 0.14, 0.009), "#17181d"), put(g, cube(0.06, 0.126, 0.001), q, 0, 0, 0.0052, undefined, "sang"), put(g, cube(0.03, 0.03, 0.0012), "#ffffff", 0, 0.01, 0.006)),
    chia: (g) => (put(g, new THREE.TorusGeometry(0.014, 0.004, 8, 20), "#d9b04a", 0, 0.03, 0, undefined, "sat"), put(g, cube(0.006, 0.05, 0.004), "#d9b04a", 0, -0.008, 0, undefined, "sat"), put(g, cube(0.013, 0.006, 0.004), "#d9b04a", 0.006, -0.026, 0, undefined, "sat")),
    bom: (g) => (put(g, cyl(0.007, 0.007, 0.2, 10), "#d5d8dc", 0, -0.11, 0, undefined, "sat"), put(g, cyl(0.011, 0.011, 0.14, 12), "#25272a", 0, 0, 0, [0, 0, PI / 2])),
    phan: (g) => put(g, cyl(0.006, 0.006, 0.05, 10), "#ffe08a", 0, 0.02, 0, [0.5, 0, 0]),
    but: (g) => (put(g, cyl(0.005, 0.005, 0.12, 10), "#2f6ac0", 0, 0.03, 0, [0.6, 0, 0.1]), put(g, new THREE.ConeGeometry(0.005, 0.014, 10), "#25272a", 0, -0.026, 0.036, [0.6 + PI, 0, 0.1])),
    micro: (g) => (put(g, cyl(0.011, 0.014, 0.13, 14), "#25272a", 0, 0, 0), put(g, orb(0.024), "#9aa0a8", 0, 0.078, 0, undefined, "sat")),
    xu: (g) => put(g, cyl(0.016, 0.016, 0.004, 22), "#e8b53a", 0, 0.02, 0, [PI / 2, 0, 0], "sat"),
    hat: (g) => { for (let i = 0; i < 6; i++) put(g, orb(0.006), "#d8a860", Math.cos(i) * 0.014, 0.01, Math.sin(i) * 0.014); },
    ve: (g) => (put(g, cube(0.11, 0.05, 0.002), "#ffd45c"), put(g, cube(0.075, 0.007, 0.003), "#b8323a", 0, 0.01, 0), put(g, cube(0.05, 0.005, 0.003), "#77736a", -0.01, -0.008, 0)),
    anh: (g) => { put(g, cube(0.05, 0.16, 0.002), "#ffffff"); for (let i = 0; i < 4; i++) put(g, cube(0.04, 0.032, 0.003), ["#e0a070", "#8fc4bd", "#f0b0c0", "#a9c4d6"][i], 0, 0.056 - i * 0.037, 0), put(g, orb(0.009), SKIN, 0, 0.056 - i * 0.037, 0.001).scale.z = 0.25; },
    dep: (g) => (put(g, pill(0.03, 0.09), "#3f8f4a", 0, 0, 0, [PI / 2, 0, 0]).scale.y = 1, put(g, new THREE.TorusGeometry(0.026, 0.005, 8, 18, PI), "#2f6b3a", 0, 0.018, -0.02)),
    thung: (g) => (put(g, cube(0.34, 0.24, 0.26), "#c89b62"), put(g, cube(0.05, 0.242, 0.262), "#e6d2a4"), put(g, cube(0.1, 0.05, 0.002), "#fffaf0", 0.09, 0.03, 0.132)),
    keo: (g) => { for (let i = 0; i < 3; i++) put(g, pill(0.009, 0.018), "#f4efe2", -0.02 + i * 0.02, 0.01, 0, [0, 0, 1.2]); },
    xucxac: (g) => put(g, cube(0.026, 0.026, 0.026), "#ffffff", 0, 0.02, 0, [0.4, 0.5, 0]),
    dia2: (g) => put(g, cyl(0.07, 0.05, 0.02, 26), "#ffffff", 0, 0, 0),
  };
  const shelf = new Map();
  function wield(name, color) {
    const key = name + (color ?? "");
    if (!shelf.has(key)) { const g = new THREE.Group(); ITEMS[name](g, color), g.traverse((o) => movers.add(o)), held.add(g), shelf.set(key, g); }
    for (const [k, g] of shelf) g.visible = k === key;
    return shelf.get(key);
  }

  // ---------- Tay làm gì ----------

  // Tay cầm đồ thì nắm lại (curl 0.8), món đồ nằm trong lòng bàn tay. (k, H): H.at là chỗ bàn tay, H.rot là xoay cổ tay, H.item là món đang cầm
  const REST = V(0.3, -0.62, -0.3);
  const both = (H, gap, y, z) => (H.at.set(gap, y, z), H.two = V(-gap, y, z), (H.curl = 0.45), (H.curl2 = 0.45));
  const GESTURES = {
    // Đưa tay chạm một cái, rụt về
    cham: (k, H) => (H.at.set(0.12, -0.17, -0.36 - bell(k) * 0.16), (H.curl = 1), (H.point = true), H.rot.set(0.15, 0.1, 0.5)),
    bam: (k, H) => (H.at.set(0.1, -0.15, -0.44 - Math.max(0, Math.sin(k * 17)) * 0.06), (H.curl = 1), (H.point = true), H.rot.set(0.1, 0.05, 0.9)),
    go: (k, H) => (H.at.set(0.1, -0.08 + Math.sin(k * 30) * 0.012, -0.44 - Math.max(0, Math.sin(k * 30)) * 0.07), (H.curl = 1), H.rot.set(-0.2, 0, 1.4)),
    dam: (k, H) => { const a = Math.max(0, Math.sin(k * 19)), b = Math.max(0, -Math.sin(k * 19)); H.at.set(0.17 - a * 0.1, -0.16, -0.32 - a * 0.3), (H.two = V(-0.17 + b * 0.1, -0.16, -0.32 - b * 0.3)), (H.curl = H.curl2 = 1), H.rot.set(0, 0, 1.2); },
    vuot: (k, H) => (H.at.set(0.06 + Math.sin(k * 15) * 0.09, -0.2, -0.46), (H.curl = 0.25), H.rot.set(-0.15, Math.sin(k * 15) * 0.15, 1.35)),
    keo: (k, H) => (H.at.set(0.1, -0.16, -0.52 + smooth((k - 0.25) * 2) * 0.2), (H.curl = smooth(k * 5) * 0.95), H.rot.set(0, 0, 1)),
    nhac: (k, H) => (H.at.set(0.1, -0.27 + hold(k, 0.35) * 0.15, -0.5), (H.curl = smooth(k * 5) * 0.9), H.rot.set(-0.2, 0, 1.45)),
    quay: (k, H) => (H.at.set(0.06 + Math.cos(k * 22) * 0.08, -0.16 + Math.sin(k * 22) * 0.08, -0.48), (H.curl = 0.95), H.rot.set(0, 0, 0.9)),
    gay: (k, H) => (H.at.set(0.06, -0.15 + Math.sin(k * 24) * 0.06, -0.46), (H.curl = 0.55), H.rot.set(0.1, 0.3, 0.3 + Math.sin(k * 24) * 0.25)),
    phim: (k, H) => (H.at.set(0.04, -0.22 - bell(k) * 0.03, -0.44), (H.curl = 0.35), H.rot.set(-0.25, 0, 1.5)),
    chi: (k, H) => (H.at.set(0.13, -0.13 + Math.sin(k * 8) * 0.03, -0.46), (H.curl = 1), (H.point = true), H.rot.set(0.2, 0.12 + Math.sin(k * 5) * 0.1, 0.35)),
    che: (k, H) => (H.at.set(0.12, 0.1, -0.34), (H.curl = 0.1), H.rot.set(0.3, 0.9, 1.4)), // che mắt ngó lên cao
    ngua: (k, H) => (H.at.set(0.07, -0.19, -0.42), (H.curl = 0.2), H.rot.set(0, 0, -1.3), H.item && H.hang.set(0, 0.035, -0.02)),
    vay: (k, H) => (H.at.set(0.2, -0.02, -0.5), (H.curl = 0.05), H.rot.set(0.9, 0.5, Math.sin(k * 20) * 0.35)),
    ghe: (k, H) => (both(H, 0.24, -0.23, -0.44), H.rot.set(-0.3, 0, 1.4)), // chống hai tay lúc ngồi xuống
    // Uống: đưa lên miệng rồi ngửa ly
    uong: (k, H) => { const u = smooth((k - 0.3) / 0.18) * smooth((0.86 - k) / 0.14); H.at.set(0.13 - u * 0.1, -0.15 + u * 0.06, -0.42 + u * 0.14), (H.curl = 0.72), H.rot.set(u * 0.95, 0, 0); },
    // Ăn: ba miếng, mỗi miếng món trên tay ngắn đi một chút
    an: (k, H) => { const u = Math.max(0, Math.sin((k - 0.2) * 12.5)) * (k > 0.2 && k < 0.95 ? 1 : 0); H.at.set(0.13 - u * 0.09, -0.18 + u * 0.05, -0.42 + u * 0.13), (H.curl = 0.85), H.rot.set(u * 0.5, 0, 0), H.item.scale.setScalar(1 - Math.floor(Math.max(0, (k - 0.2) * 4)) * 0.16); },
    // Ăn bằng tô, dĩa: tay trái bưng, tay phải gắp
    gap: (k, H) => { const u = Math.max(0, Math.sin(k * 21)); H.hang.set(0, 0, 0), (H.free = V(0, -0.2, -0.43)), H.at.set(0.11 - u * 0.03, -0.14 + u * 0.1, -0.4 + u * 0.14), (H.curl = 0.9), H.rot.set(-0.5, 0.5, 0.7), (H.two = V(-0.12, -0.21, -0.42)), (H.curl2 = 0.3), (H.rot2 = [0, 0, -1.1]); },
    // Cầm lên ngắm, xoay một vòng
    ngam: (k, H) => (H.at.set(0.12, -0.14, -0.42), (H.curl = 0.8), H.rot.set(0.1, 0, 0), (H.item.rotation.y = k * 5)),
    // Hai tay mở sách, lật một trang
    doc: (k, H) => { both(H, 0.105, -0.17, -0.38), (H.free = V(0, -0.15, -0.4)), (H.face = 0.95), H.rot.set(0.75, 0.25, 0.35); const leaf = H.item.userData.leaf; if (leaf) leaf.rotation.z = smooth((k - 0.35) / 0.3) * (PI - 0.24) + 0.14; },
    cuonto: (k, H) => (both(H, 0.1, -0.16, -0.38), (H.free = V(0, -0.14, -0.4)), (H.face = 1.05 + Math.sin(k * 7) * 0.05), H.rot.set(0.75, 0.25, 0.35)),
    rot: (k, H) => (H.at.set(0.12, -0.1, -0.48), (H.curl = 0.8), H.rot.set(-hold(k, 0.3) * 0.5, 0, hold(k, 0.3) * 0.9)),
    tuoi: (k, H) => (H.at.set(0.13 + Math.sin(k * 9) * 0.07, -0.13, -0.44), (H.curl = 0.9), H.rot.set(-hold(k, 0.25) * 0.5, 0, 0)),
    nem: (k, H) => { const back = smooth(k / 0.3), go = smooth((k - 0.38) / 0.12); H.at.set(0.15, -0.12 + back * 0.1 - go * 0.05, -0.36 + back * 0.12 - go * 0.3), (H.curl = 0.6 - go * 0.5), H.rot.set(0.6 * back - go * 1.1, 0, 0.6), (H.item.visible = k < 0.42); },
    rai: (k, H) => { const u = Math.sin(k * 16); H.at.set(0.1 + u * 0.07, -0.16, -0.44 - Math.abs(u) * 0.05), (H.curl = 0.35), H.rot.set(-0.3, 0, -0.9); },
    danh: (k, H) => { const u = Math.sin(k * 20); H.at.set(0.16 - Math.max(0, u) * 0.06, -0.12, -0.4 - Math.max(0, u) * 0.12), (H.curl = 0.92), H.rot.set(-u * 0.75, 0, 0.1); },
    trong: (k, H) => { const u = Math.max(0, Math.sin(k * 26)), v = Math.max(0, -Math.sin(k * 26)); H.at.set(0.12, -0.12 - u * 0.07, -0.42), (H.curl = 0.92), H.rot.set(-0.7 - u * 0.5, 0, 0.1), (H.two = V(-0.12, -0.12 - v * 0.07, -0.42)), (H.curl2 = 0.92), (H.rot2 = [-0.7 - v * 0.5, 0, -0.1]); },
    viet: (k, H) => (H.at.set(0.08 + Math.sin(k * 34) * 0.025 + k * 0.05, -0.17 + Math.cos(k * 27) * 0.012, -0.44), (H.curl = 0.85), H.rot.set(-0.4, 0.3, 0.6)),
    bomhoi: (k, H) => { const u = Math.sin(k * 22) * 0.07; both(H, 0.07, -0.17 + u, -0.4), (H.curl = H.curl2 = 0.95), (H.free = V(0, -0.17 + u, -0.43)), H.rot.set(0, 0, 1.45); },
    nang: (k, H) => { const u = Math.max(0, Math.sin(k * 19)); both(H, 0.24, -0.28 + u * 0.26, -0.42), (H.curl = H.curl2 = 1), H.rot.set(0, 0, 1.4); },
    chup: (k, H) => (H.at.set(0.1, -0.09, -0.36), (H.curl = 0.6), H.rot.set(0.1, 0.1, 0), H.hang.set(-0.05, 0.02, -0.03)),
    nghe: (k, H) => (H.at.set(0.15, -0.02, -0.25), (H.curl = 0.7), H.rot.set(0.1, -0.5, 0.15)),
    hat: (k, H) => (H.at.set(0.06 + Math.sin(k * 11) * 0.01, -0.15, -0.24), (H.curl = 0.9), H.rot.set(0.55, 0, 0.15)),
    nhet: (k, H) => (H.at.set(0.08, -0.13, -0.38 - smooth((k - 0.2) * 2.5) * 0.18), (H.curl = 0.75), H.rot.set(-0.3, 0, 0.5), (H.item.visible = k < 0.62)),
    nhat: (k, H) => { const u = smooth((k - 0.1) / 0.35); H.at.set(0.1, -0.36 + u * 0.2, -0.5), (H.curl = u * 0.8), H.rot.set(-0.3, 0, 1.1 * (1 - u * 0.7)), (H.item.visible = k > 0.16); },
    // Tay lái xe đạp: giữ hoài tới lúc xuống xe
    lai: (k, H) => { both(H, 0.24, -0.27, -0.42), (H.curl = H.curl2 = 0.95), (H.free = V(0, -0.27, -0.43)), H.rot.set(0.1, 0, 1.4); },
    // Búng bi: bàn tay đặt sau viên bi, co ngón lấy đà rồi bật ra. Bấm phím đàn: bàn tay dời theo phím
    bunbi: (k, H) => { const go = smooth((k - 0.5) / 0.08) * smooth((0.8 - k) / 0.3); H.at.set(0.035, -0.3 - smooth((k - 0.62) / 0.3) * 0.4, -0.36 + Math.min(k, 0.5) * 0.07 - go * 0.07), (H.curl = 0.55 + Math.min(k, 0.5) * 0.7 - go * 0.6), H.rot.set(-0.35, 0.1, 1.15); },
    phimdan: (k, H) => (H.to && H.at.copy(H.to), (H.at.y -= bell(k) * 0.025), (H.curl = 0.25), (H.point = true), H.rot.set(-0.75, 0.1, 0.25)),
    bung: (k, H) => { both(H, 0.17, -0.25, -0.38), (H.curl = H.curl2 = 0.3), (H.free = V(0, -0.27, -0.5)), H.rot.set(0, 0.15, 0.1); },
  };

  // ---------- Thứ bắn ra ----------

  const bits = [], SHAPES = { tron: orb(1), vuong: cube(1, 1, 1), la: new THREE.PlaneGeometry(1, 1), vong: new THREE.TorusGeometry(1, 0.06, 6, 36) };
  const heart = new THREE.ShapeGeometry(new THREE.Shape().moveTo(0, -0.5).bezierCurveTo(-1.1, 0.25, -0.5, 0.95, 0, 0.4).bezierCurveTo(0.5, 0.95, 1.1, 0.25, 0, -0.5));
  const note = (() => { const s = new THREE.Shape().absellipse(-0.16, -0.36, 0.24, 0.17, 0, 7, false, 0.3); return [new THREE.ShapeGeometry(s), new THREE.PlaneGeometry(0.08, 0.9).translate(0.06, 0.06, 0), new THREE.PlaneGeometry(0.32, 0.1).rotateZ(-0.5).translate(0.2, 0.42, 0)]; })();
  SHAPES.tim = heart;
  // kind: dáng. g: rơi nhanh cỡ nào (âm là bay lên). v: bắn mạnh cỡ nào. life: mấy giây thì tan
  function spray(at, { shape = "tron", color = "#ffffff", n = 8, size = 0.03, g = 4, v = 1, life = 0.9, up = 1, wide = 1, glow, over = 0, fade = 1 }) {
    for (let i = 0; i < n && bits.length < 90; i++) {
      const m = new THREE.Group(), q = Array.isArray(color) ? color[i % color.length] : color, flat = !["tron", "vuong"].includes(shape), look = mat(q, glow ? "sang" : flat ? "giay" : "").clone();
      for (const s of shape === "not" ? note : [SHAPES[shape]]) m.add(new THREE.Mesh(s, look));
      look.transparent = true, m.position.copy(at), m.position.x += (Math.random() - 0.5) * 0.12 * wide, m.position.z += (Math.random() - 0.5) * 0.12 * wide, m.scale.setScalar(0.0001), m.traverse((o) => movers.add(o)), scene.add(m);
      const a = Math.random() * 7;
      bits.push({ m, look, fade, t: -over * (i / n), life: life * (0.75 + Math.random() * 0.5), size: size * (0.7 + Math.random() * 0.6), g, flat: flat && shape !== "vong", ring: shape === "vong", v: V(Math.cos(a) * v * 0.45 * wide, up * v * (0.7 + Math.random() * 0.5), Math.sin(a) * v * 0.45 * wide), spin: (Math.random() - 0.5) * 9 });
    }
  }
  const BITS = {
    nuoc: { color: ["#9fdcf2", "#d6f2fb"], n: 16, size: 0.02, v: 1.3, g: 6, life: 0.7, over: 0.7 },
    khoi: { color: "#f4f1ea", fade: 0.3, n: 12, size: 0.055, v: 0.35, g: -0.5, life: 1.5, over: 0.7 },
    lanh: { color: "#dff3ff", fade: 0.22, n: 12, size: 0.06, v: 0.3, g: 0.5, up: 0.1, wide: 3, life: 1.3, over: 0.6 },
    not: { shape: "not", color: ["#ffd45c", "#ff8ab0", "#8fe0ff"], n: 6, size: 0.14, v: 0.6, g: -0.3, life: 1.5, over: 1 },
    tim: { shape: "tim", color: "#ff6a8a", n: 5, size: 0.07, v: 0.5, g: -0.4, life: 1.3, over: 0.7 },
    giay: { shape: "la", color: ["#fffaf0", "#ffe9a8"], n: 7, size: 0.1, v: 1.2, g: 1.6, life: 1.5 },
    la: { shape: "la", color: ["#5c9a45", "#8fc46a"], n: 9, size: 0.05, v: 0.8, g: 1.4, life: 1.4 },
    canh: { shape: "la", color: ["#f6a8c0", "#ffffff", "#ffd45c"], n: 10, size: 0.045, v: 0.7, g: 0.9, life: 1.7 },
    vun: { color: ["#e6c07a", "#d8a860"], n: 18, size: 0.014, v: 1.5, g: 7, life: 0.8, over: 0.5 },
    song: { shape: "vong", color: "#fff6c8", fade: 0.55, n: 3, size: 0.24, v: 0, g: 0, life: 0.8, over: 0.7, wide: 0 },
    bui: { color: "#d8cdb8", fade: 0.45, n: 10, size: 0.04, v: 0.8, g: 1.5, life: 0.8 },
    sao: { color: ["#ffe36a", "#fff6c8"], n: 9, size: 0.022, v: 1.5, g: 2.5, life: 0.8, glow: true },
    xu: { color: "#e8b53a", n: 4, size: 0.025, v: 1.4, g: 7, life: 0.7 },
    bongxa: { color: "#ffffff", fade: 0.6, n: 12, size: 0.035, v: 0.5, g: -0.4, life: 1.6, over: 0.8 },
  };
  const hue = new THREE.Color();

  // ---------- Vật nhỏ làm trò riêng: con quay, trái cầu, viên bi ----------

  // (g, k, side): g đặt ngay giữa mặt trên của món vừa bấm
  const TOYS = {
    conquay: [(g) => (put(g, new THREE.ConeGeometry(0.06, 0.1, 20), "#d8453f", 0, 0.05, 0, [PI, 0, 0]), put(g, cyl(0.061, 0.061, 0.014, 22), "#ffd45c", 0, 0.1, 0), put(g, cyl(0.008, 0.008, 0.05), "#d8b070", 0, 0.13, 0)), (g, k) => ((g.rotation.y = k * 90 * (1 - k * 0.5)), (g.rotation.z = (0.03 + smooth((k - 0.7) / 0.3) * 1.1) * Math.cos(k * 40)), (g.rotation.x = (0.03 + smooth((k - 0.7) / 0.3) * 0.5) * Math.sin(k * 40)))],
    xucxac: [(g) => { put(g, cube(0.07, 0.07, 0.07), "#ffffff"); for (const [x, y, z] of [[0, 0.036, 0], [0.036, 0.015, 0.015], [0.036, -0.015, -0.015], [0.015, 0.015, 0.036], [0, 0, 0.036], [-0.015, -0.015, 0.036]]) put(g, orb(0.008), "#d8453f", x, y, z); }, (g, k) => { const a = 1 - smooth(k / 0.75); g.position.y += 0.035 + Math.abs(Math.sin(k * 11)) * 0.28 * a, (g.position.x += (smooth(k / 0.75) - 0.5) * 0.3), g.rotation.set(a * 14, a * 9, a * 5); }],
    cau: [(g) => { put(g, orb(0.024), "#25272a", 0, 0, 0); for (let i = 0; i < 4; i++) put(g, new THREE.PlaneGeometry(0.03, 0.12), i % 2 ? "#ffffff" : "#ff8ab0", Math.cos(i * 1.57) * 0.014, 0.07, Math.sin(i * 1.57) * 0.014, [0.2, i * 1.57, 0], "giay"); }, (g, k, side) => { const n = k * 4, f = n % 1; (g.position.y = 0.45 + 4 * f * (1 - f) * 1.15), g.position.addScaledVector(side, 0.45), (g.position.x += Math.sin(Math.floor(n) * 2.1) * 0.16), (g.rotation.y = k * 26); }],
    quacau: [(g) => (put(g, orb(0.026), "#ffffff"), put(g, new THREE.ConeGeometry(0.045, 0.08, 14, 1, true), "#f7f4ea", 0, 0.045, 0, [PI, 0, 0], "giay")), (g, k, side) => { const n = k * 4, f = n % 1, out = Math.floor(n) % 2 ? 1 - f : f; g.position.y = 1.4 + 4 * f * (1 - f) * 0.9, g.position.addScaledVector(side, 0.9 - out * 3.4), tip(g, side, Math.floor(n) % 2 ? -0.9 : 0.9); }],
    bongnho: [(g) => put(g, orb(0.024), "#fff3d0"), (g, k, side) => { const n = k * 5, f = n % 1, out = Math.floor(n) % 2 ? 1 - f : f; g.position.y += 0.05 + Math.abs(Math.sin(f * PI * 2)) * 0.22, g.position.addScaledVector(side, 0.7 - out * 1.5); }],
    bi: [(g) => { put(g, orb(0.026), "#4fd0e8", 0, 0, 0, undefined, "bong"); }, (g, k, side) => { const u = smooth(k / 0.7); (g.position.y = 0.03), g.position.addScaledVector(side, 0.8 - u * 1.3), tip(g, side, -u * 40); }],
    phan: [(g) => { const lines = [[-0.5, 0, -0.5, 0.5], [-0.5, 0.5, 0, 0.95], [0, 0.95, 0.5, 0.5], [0.5, 0.5, 0.5, 0], [0.5, 0, -0.5, 0], [-0.12, 0, -0.12, 0.3], [-0.12, 0.3, 0.12, 0.3], [0.12, 0.3, 0.12, 0]]; lines.forEach(([a, b, c, d]) => put(g, cyl(0.011, 0.011, Math.hypot(c - a, d - b), 6), "#fff6dc", ((a + c) / 2) * 0.6, ((b + d) / 2) * 0.6 - 0.75, 0, [0, 0, -Math.atan2(c - a, d - b)])); }, (g, k, side) => { g.rotation.y = Math.atan2(side.x, side.z), g.position.addScaledVector(side, 0.17); g.children.forEach((c, i) => (c.visible = k * 11 > i)); }],
    lonroi: [(g) => ITEMS.lon(g), (g, k, side) => { const u = Math.min(1, k * 2.4), a = bell(Math.max(0, (k - 0.42) * 3)) * 0.05; g.position.addScaledVector(side, 0.5), (g.position.y = 1.2 - u * u * 0.95 + a), tip(g, side, u * 1.57), (g.rotation.y = k * 3); }],
    buom: [(g) => { for (const s of [-1, 1]) { const w = new THREE.Group(); put(w, new THREE.CircleGeometry(0.05, 14), "#ffb03a", s * 0.045, 0, 0, [-PI / 2, 0, 0], "giay"), g.add(w); } }, (g, k) => { (g.position.y += 0.2 + k * 0.5 + Math.sin(k * 20) * 0.04), (g.position.x += Math.sin(k * 7) * 0.3), g.children.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * Math.sin(k * 90) * 0.9)); }],
    ca: [(g) => { for (let i = 0; i < 3; i++) { const f = new THREE.Group(); put(f, pill(0.035, 0.11), ["#ff8a4a", "#ffffff", "#e0472f"][i], 0, 0, 0, [PI / 2, 0, 0]).scale.x = 0.6, put(f, new THREE.ConeGeometry(0.045, 0.08, 4), "#ffb07a", 0, 0, 0.12, [-PI / 2, 0, 0]).scale.x = 0.25, g.add(f); } }, (g, k) => g.children.forEach((f, i) => { const u = Math.max(0, Math.min(1, k * 1.7 - i * 0.3)); f.visible = u > 0 && u < 1, f.position.set((i - 1) * 0.5, -0.25 + 4 * u * (1 - u) * 0.75, (u - 0.5) * 0.7), (f.rotation.x = (u - 0.5) * 2.6); })],
    thuyen: [(g) => put(g, cube(0.3, 0.05, 0.1), "#fffaf0"), (g, k) => (g.position.x += k)],
  };
  const toyBox = new Map();

  // ---------- Cánh tủ ----------

  // Món to mà lắc có nửa phân thì nhìn như đứng yên. Chạy thử trước, thấy nhẹ quá thì tăng lực cho tới mức mắt nhận ra
  const ghost = new THREE.Object3D(), corner = V(), was = V();
  function enough(g, [kind, a, { least } = {}], side) {
    const { x, y, z } = g.userData.size, want = least ?? Math.max(0.03, Math.min(0.045, 0.02 + Math.max(x, y, z) * 0.02));
    if (kind === "an") return [kind, a];
    let most = 0;
    ghost.userData.size = g.userData.size;
    for (let k = 0.02; k < 1; k += 0.03) {
      ghost.position.set(0, 0, 0), ghost.quaternion.identity(), ghost.scale.set(1, 1, 1), OBJECT[kind](ghost, k, a, side), ghost.updateMatrix();
      for (const sx of [-0.5, 0.5]) for (const sy of [0, 1]) for (const sz of [-0.5, 0.5]) was.set(x * sx, y * sy, z * sz), (most = Math.max(most, corner.copy(was).applyMatrix4(ghost.matrix).distanceTo(was)));
    }
    if (most >= want) return [kind, a];
    const more = (a * want) / Math.max(most, 1e-5);
    return !(more < (kind === "nhun" ? 1.6 : 9)) ? ["nay", want * 1.3] : [kind, more]; // tấm mỏng dính thì nhún không thấy, cho nảy lên
  }

  // Dựng một cánh đúng cỡ mặt trước, mở ra thấy đồ bên trong rồi khép lại. face: mặt trước quay hướng nào, back: lùi vô bao nhiêu so với mép
  const leafs = new Map();
  function openDoor(t, { face, back = 0, w, h, y, color, glass, clothes, step }) {
    if (!leafs.has(t)) {
      const g = new THREE.Group(), leaf = new THREE.Group();
      if (!glass) {
        put(g, cube(w, h, 0.012), clothes ? "#4a4438" : "#f4fbff", 0, h / 2, 0, undefined, clothes ? "" : "sang");
        // Tủ quần áo: thanh treo với năm cái áo, dưới là chồng đồ xếp. Tủ lạnh: hai ngăn để đồ
        if (clothes) put(g, cyl(0.009, 0.009, w * 0.96, 8), "#c9ccd0", 0, h * 0.9, 0.03, [0, 0, PI / 2], "sat"), ["#d8242c", "#f7f4ea", "#2f78c4", "#25272a", "#ffd45c"].forEach((c, i) => { const x = (i - 2) * w * 0.18, y = h * (0.7 - (i % 2) * 0.02); put(g, cube(w * 0.13, h * 0.3, 0.03), c, x, y, 0.024), put(g, cube(w * 0.17, h * 0.07, 0.028), c, x, y + h * 0.125, 0.022), put(g, cyl(0.003, 0.003, h * 0.06, 6), "#c9ccd0", x, h * 0.88, 0.026); }), ["#59a7b5", "#e58f8a", "#f3e6d0", "#48a35b"].forEach((c, i) => put(g, cube(w * (0.5 - (i % 2) * 0.05), 0.05, 0.035), c, -w * 0.2, 0.06 + i * 0.053, 0.022)), ["#8a5a34", "#4f9fd0"].forEach((c, i) => put(g, cube(w * 0.2, 0.09, 0.035), c, w * (0.18 + i * 0.22), 0.05, 0.022));
        else for (const k of [0.34, 0.66]) put(g, cube(w * 0.96, 0.014, 0.02), "#b9cdd4", 0, h * k, 0.014);
        if (!clothes) [["#e0472f", -0.32, 0.01], ["#48a35b", -0.1, 0.01], ["#4f9fd0", 0.24, 0.01], ["#ffd45c", -0.24, 0.36], ["#f3c6a0", 0.08, 0.36], ["#e58f8a", 0.3, 0.36], ["#7a5ab0", -0.05, 0.68], ["#48a35b", 0.25, 0.68]].forEach(([c, u, k], i) => put(g, cube(w * 0.17, h * (0.15 + (i % 3) * 0.04), 0.02), c, u * w, h * (k + 0.1), 0.018));
      }
      leaf.position.set(-w / 2, 0, 0.03), g.add(leaf), (g.userData.leaf = leaf);
      put(leaf, cube(w, h, 0.02), color, w / 2, h / 2, 0, undefined, glass ? "kinh" : ""), put(leaf, cube(0.02, h * 0.3, 0.025), "#8f9499", w * 0.9, h * 0.52, 0.022, undefined, "sat");
      if (glass) for (const [u, v, a, b] of [[0, 0.5, 0.05, 1], [1, 0.5, 0.05, 1], [0.5, 0, 1, 0.03], [0.5, 1, 1, 0.03]]) put(leaf, cube(a === 1 ? w : a, b === 1 ? h : b, 0.03), "#25272a", u * w, v * h, 0);
      g.traverse((o) => movers.add(o)), scene.add(g), leafs.set(t, g);
    }
    const g = leafs.get(t), { min, max } = t.area, at = (a) => (min[a] + max[a]) / 2;
    // Dãy tủ dài có nhiều cánh: mở cánh trước mặt bạn
    const u = step ? at("x") + (Math.max(-step.n / 2, Math.min(step.n / 2 - 1, Math.floor((me.x - at("x")) / step.w))) + 0.5) * step.w : at("x");
    face === "x" ? (g.position.set(max.x - back, min.y + y, at("z")), (g.rotation.y = PI / 2)) : (g.position.set(u, min.y + y, max.z - back), (g.rotation.y = 0));
    return (g.visible = true), g;
  }

  // ---------- Cả người chuyển động ----------

  // Trả về [x, y, z, ngửa, nghiêng]: lệch bao nhiêu so với chỗ đang đứng. side: hướng từ món đồ về phía bạn. mid: giữa món đồ
  const along = (side, far, y = 0, pitch = 0, roll = 0) => [side.x * far, y, side.z * far, pitch, roll];
  const BODY = {
    ngoi: (k, side) => along(side, -hold(k, 0.2) * 0.25, -hold(k, 0.2) * 0.45),
    loco: (k, side) => along(side, -hold(k, 0.35) * 1.6, Math.abs(Math.sin(k * 19)) * 0.28 * hold(k, 0.08)),
    nhun: (k) => [0, 0.2 * hold(k, 0.1) + Math.sin(k * 30) * 0.13 * hold(k, 0.1), 0, Math.sin(k * 30 + 1) * 0.06 * hold(k, 0.1), 0],
    du: (k, side) => { const a = Math.sin(k * 17) * hold(k, 0.25); return along(side, -a * 1.15, (1 - Math.cos(a)) * 0.9 - hold(k, 0.15) * 0.45, a * 0.3); },
    chay: (k) => [0, Math.abs(Math.sin(k * 46)) * 0.07 * hold(k, 0.1), 0, -0.05 * hold(k, 0.1), Math.sin(k * 46) * 0.018 * hold(k, 0.1)],
    van: (k, side) => { const go = smooth(k / 0.5) * (1 - smooth((k - 0.8) / 0.2)), fall = smooth((k - 0.5) / 0.08) * smooth((1 - k) / 0.2); return [-side.z * go * 1.6, 0.3 * hold(k, 0.14) * (1 - fall) - fall * 0.95, side.x * go * 1.6, fall * 0.35, Math.sin(k * 14) * 0.08 * (1 - fall) + fall * 0.45]; },
    cui: (k, side) => along(side, -hold(k, 0.25) * 0.28, -hold(k, 0.25) * 0.28, -hold(k, 0.25) * 0.2),
    ruon: (k, side) => along(side, -hold(k, 0.25) * 0.2, hold(k, 0.25) * 0.09),
    nam: (k) => [0, -hold(k, 0.35) * 0.8, 0, hold(k, 0.35) * 0.9, hold(k, 0.35) * 0.5],
    tuot: (k, side, mid) => { const up = smooth(k / 0.25), go = smooth((k - 0.3) / 0.35), end = smooth((k - 0.85) / 0.15), x = mid.x + 1.6 - go * 3.9, y = 1.25 * up * (1 - go); return [(x - me.x) * up * (1 - end), y, (mid.z - me.z) * up * (1 - end), -0.12 * bell(go), 0]; },
  };

  // ---------- Bảng món nào làm gì ----------

  const eat = (item, q, o = ["nhun", 1], b = "khoi") => ({ o, h: ["an", item, q], s: 2.6, b }), drink = (q, o = ["nhun", 1], item = "ly") => ({ o, h: ["uong", item, q], s: 2.4, b: "nuoc" }), read = (o, item = "giay", q) => ({ o, h: [item === "sach" ? "doc" : "cuonto", item, q], s: 2.4 });
  const MOVES = {
    // Phòng của bạn
    dayOneCall: { o: ["rung", 1], h: ["nghe", "dienthoai"], s: 1.4 }, sleep: { o: ["nhun", 1.4], c: "nam", s: 1.6 },
    tuLanh: { d: { face: "x", back: -0.022, w: 0.6, h: 0.79, y: 0.03, color: "#f2f2ee" }, h: ["keo"], b: "lanh", s: 1.5 }, lich: { o: ["lac", 1.6], h: ["cham"], b: "giay", s: 1.2 }, budgetBoard: { o: ["lac", 0.7], h: ["chi"], s: 1.3 },
    noicom: { o: ["mo", 1, { top: 0.4 }], h: ["nhac"], b: "khoi", s: 1.9 }, tuquanao: { d: { face: "x", back: 0.072, w: 0.6, h: 1.55, y: -0.15, color: "#b7c7a4", clothes: true }, h: ["keo"], b: "bui", s: 1.5 }, laptop: { o: ["lui", 0.25], h: ["bam"], b: "sao", s: 1.5 },
    dongho: { o: ["lac", 0.9], h: ["chi"], s: 1.3 }, heodat: { o: ["lac", 2.6], h: ["nhac"], b: "xu", s: 1.5 }, tuoicay: { o: ["nhun", 1.2], h: ["tuoi", "binh"], b: "nuoc", s: 2 }, binhnuoc: drink("#bfe6f4"), batQuat: { h: ["bam"], s: 0.8, o: ["lac", 0.25] },
    linh: { o: ["nhac", 0.06], h: ["cham"], s: 1.5 }, khang: { o: ["lac", 1.5], h: ["go"], s: 1.4 }, vy: { o: ["xoay", 1], h: ["cham"], s: 1.5 }, quan: { o: ["nhac", 0.07], h: ["doc", "sach", "#2f6ac0"], s: 2 }, di: { o: ["lac", 1], h: ["cham"], b: "tim", s: 1.5 }, me: { o: ["xoay", 1], h: ["ngua"], b: "vun", s: 1.6 },
    door: { h: ["keo"], s: 0.7 }, dan: { o: ["rung", 0.5], h: ["gay"], b: "not", s: 2 },
    // Hẻm
    knockDoor: { o: ["rung", 0.25, { grow: 0.7, least: 0.018 }], h: ["go"], b: "song", s: 1 }, readSign: { o: ["lac", 1], h: ["chi"], s: 1.2 }, board: { o: ["lac", 0.5], h: ["chi"], s: 1.4 }, thungrac: { o: ["nhun", 0.9], h: ["nem", "lon"], b: "bui", s: 1.3 },
    banthogoc: { o: ["nhun", 0.25], h: ["ghe"], b: "khoi", c: "cui", s: 1.8 }, xeom: { h: ["vay"], s: 1.3 }, cauca: { h: ["vay"], s: 1.3, b: "nuoc" }, kenh: { h: ["rai", "hat"], b: "nuoc", c: "ruon", s: 1.6 }, xebuyt: { o: ["lac", 0.4], h: ["chi"], s: 1.4 }, hutieu: { o: ["mo", 0.7, { top: 0.35 }], h: ["nhac"], b: "khoi", s: 1.8 },
    cayphuong: { h: ["vuot"], b: "canh", s: 1.8 }, guong_xemay: { o: ["lac", 0.6], h: ["cham"], b: "sao", s: 1.3, c: "ruon" },
    quatang: { o: ["lac", 1.2], h: ["cham"], s: 1.3 }, qr: { o: ["lac", 1], h: ["chup", "dienthoai"], b: "sao", s: 1.4 }, toroi: { o: ["lac", 1.6], h: ["cuonto", "giay", "#ffe37a"], b: "giay", s: 1.9 }, goihang: { o: ["nhac", 0.16], h: ["nhac"], s: 1.5 }, thongbao: { o: ["lac", 1.4], h: ["chi"], s: 1.3 }, quayqua: { o: ["nhun", 0.5], h: ["ngam", "tui", "#d8453f"], b: "sao", s: 1.7 },
    hopthu: { o: ["mo", 0.5, { top: 0.35 }], h: ["cuonto", "giay"], s: 1.8 }, thutro: { o: ["lac", 0.6], h: ["nhet", "giay"], s: 1.5 }, chim: { o: ["lac", 2.2, { pivot: "tren", live: true }], h: ["cham"], b: "la", s: 1.7 }, loco: { c: "loco", b: "bui", s: 2.3 }, vong: { s: 0.1 }, ngutrua: { o: ["lac", 0.4, { live: true, pivot: "tren" }], h: ["vay"], s: 1.6 },
    coituong: { o: ["nhun", 0.3], h: ["nhac"], s: 1.6, b: "bui" }, meo: { o: ["nhun", 0.9, { live: true }], h: ["vuot"], b: "tim", s: 2 }, conquay: { o: ["rung", 0.3], h: ["cham"], t: "conquay", s: 3 }, tearFlyer: { o: ["nghieng", 1.3], h: ["keo"], b: "giay", s: 0.9 }, findSandal: { o: ["nhac", 0.3], h: ["nhat", "dep"], s: 1.3, b: "sao" }, codeScan: { h: ["chup", "dienthoai"], b: "sao", s: 1.3, o: ["lac", 0.7] },
    nhaClue: { o: ["nhac", 0.05], h: ["ngua"], b: "sao", s: 1.5 }, troLook: { o: ["rung", 0.3], h: ["cham"], b: "bui", s: 1.3 },
    // Phố
    chuongxe: { o: ["lac", 0.25], h: ["bam"], b: "song", s: 1 }, kem: eat("kem", "#f6d9a8", ["nhun", 0.6], "lanh"), choca: { h: ["rai", "hat"], b: "vun", t: "ca", s: 2.2 }, daxay: drink("#8fd0f0", ["rung", 1]), tumat: { d: { face: "z", back: 0.1, w: 1.14, h: 2.2, y: -0.1, color: "#cfeef4", glass: true, step: { n: 8, w: 1.2125 } }, h: ["keo"], b: "lanh", s: 1.8 }, mi: { o: ["rung", 0.25], h: ["ngam", "tui", "#e0472f"], s: 1.9 },
    maynuoc: { o: ["rung", 0.8], h: ["nhet", "xu"], t: "lonroi", s: 1.8 }, gapthu: { o: ["rung", 0.15], h: ["quay"], s: 3 }, bao: { o: ["nhun", 0.5], h: ["cuonto", "giay", "#e9e4d6"], s: 2 }, trada: drink("#c99a4a"), xoayvai: { h: ["quay"], s: 1.8 }, sach: read(["rung", 0.2], "sach", "#1f5a4c"), busTo: { h: ["vay"], s: 1 }, ticket: { o: ["rung", 0.5], h: ["nhat", "ve"], s: 1.6 },
    denlong: { o: ["lac", 0.5, { pivot: "tren" }], h: ["ngam", "den"], b: "sao", s: 2 }, bongden: { o: ["rung", 0.2], h: ["ngam", "bongden"], b: "sao", s: 2 }, guongtoc: { o: ["lac", 0.12], h: ["vuot"], b: "sao", s: 1.7 }, chiakhoa: { o: ["rung", 0.5], h: ["ngam", "chia"], s: 1.7 }, okhoa: { o: ["lac", 1.5], h: ["nhet", "chia"], s: 1.5 },
    hutieuto: { o: ["nhun", 0.5], h: ["gap", "to", "#c98a4a"], b: "khoi", s: 3 }, comtam: { o: ["nhun", 0.5], h: ["gap", "dia"], b: "khoi", s: 3 }, pho: { o: ["nhun", 0.6], h: ["gap", "to", "#d9a860"], b: "khoi", s: 3 }, mitrung: { o: ["nhun", 0.4], h: ["gap", "to", "#f0c060"], b: "khoi", s: 3 }, trasua: drink("#c9a07a"), banhsu: eat("banh", "#e8b668"), kemchuoi: eat("que", "#f3e2b8", ["nhun", 0.5], "lanh"), keodua: eat("keo", undefined, ["rung", 0.4], "vun"),
    photo: { o: ["rung", 0.5], h: ["cuonto", "giay"], b: "giay", s: 2 }, sachcu: { o: ["nhac", 0.09], h: ["doc", "sach", "#7a4a2a"], b: "bui", s: 2.2 }, muasach: { o: ["rung", 0.15], h: ["doc", "sach", "#2f6b52"], s: 2.2 }, choinet: { o: ["lac", 0.08], h: ["bam"], b: "sao", c: "ngoi", s: 2.2 },
    // Công an, tổ dân phố
    bocso: { o: ["nhun", 0.5], h: ["nhat", "ve"], s: 1.4 }, nhanmat: { o: ["lac", 0.3], h: ["chi"], s: 1.4 }, tangvat: { o: ["rung", 0.2], h: ["cham"], s: 1.4, c: "cui" }, nuocloc: drink("#d6f0fa", ["rung", 0.4]), hotline: { o: ["rung", 0.8], h: ["nghe", "dienthoai", "#48a35b"], s: 1.5 }, trongto: { o: ["dap", 1.5], h: ["trong", "dui"], b: "song", s: 1.6 }, bangtin: { o: ["lac", 0.4], h: ["chi"], s: 1.4 }, loudspeak: { o: ["rung", 0.5], h: ["hat", "micro"], b: "song", s: 1.6 }, sortMail: { o: ["nhun", 0.4], h: ["cuonto", "giay"], b: "giay", s: 1.7 },
    // Trường
    classInfo: { o: ["truot", 0.16], h: ["ghe"], s: 1.2 }, noiquy: { o: ["lac", 0.5], h: ["chi"], s: 1.4 }, thuvien: { o: ["rung", 0.15], h: ["doc", "sach", "#3a5fb0"], s: 2.2 }, bongban: { o: ["nhun", 0.1], h: ["danh", "votban"], t: "bongnho", s: 2.6 }, hosen: { h: ["rai", "hat"], b: "vun", t: "ca", s: 2.2 }, choi: { o: ["nhun", 0.2], h: ["ghe"], c: "ngoi", b: "la", s: 3 }, maytinh: { o: ["lac", 0.06], h: ["bam"], b: "sao", s: 2 },
    hatthu: { o: ["lac", 0.5], h: ["hat", "micro"], b: "not", s: 2.4 }, throwFree: { h: ["nem", "bongtron"], s: 1.1 }, clbco: { o: ["nhun", 0.3], h: ["nhac"], s: 1.6, b: "bui" }, vuonrau: { o: ["nhun", 0.5], h: ["tuoi", "binh"], b: "nuoc", s: 2.4 }, bangclb: { o: ["lac", 0.4], h: ["chi"], s: 1.4 }, piano: { h: ["phim"], b: "not", s: 0.5 }, danttrong: { o: ["nhun", 0.5], h: ["trong", "dui"], b: "song", s: 1.8 }, trong: { o: ["dap", 1.5], h: ["trong", "dui"], b: "song", s: 1.6 },
    // Chợ Ga
    cannang: { o: ["nhun", 0.35], c: "nhun", s: 1.2 }, tuthuoc: { o: ["rung", 0.2], h: ["chi"], s: 1.4 }, tudt: { o: ["rung", 0.15], h: ["cham"], s: 1.4, c: "cui" }, oplung: { o: ["rung", 0.5], h: ["vuot"], s: 1.6 }, gaubong: { o: ["nhun", 1], h: ["ghe"], b: "tim", s: 1.8 }, tukhoa: { o: ["truot", 0.12], h: ["bam"], c: "nhun", s: 1.6 }, choga: { o: ["nay", 0.05], h: ["rai", "hat"], b: "vun", s: 2.4 }, bunhin: { o: ["lac", 0.9], h: ["nhac"], b: "la", s: 1.7 }, bilac: { o: ["rung", 0.5], h: ["quay"], b: "sao", s: 2.2 }, thanhly: { o: ["nay", 0.1], h: ["nhat", "sach"], b: "bui", s: 1.8 }, vali: { o: ["truot", 0.45], h: ["keo"], s: 1.8 }, banglan: { o: ["bang", 0.95], h: ["ghe"], s: 2.4 }, buukien: { o: ["rung", 0.25], h: ["go"], b: "bui", s: 1.4 }, vietthu: { o: ["nhun", 0.15], h: ["viet", "but"], s: 2.2 }, docao: { o: ["truot", 0.05], h: ["vuot"], c: "ruon", s: 1.5 }, domat: { o: ["lac", 0.4], h: ["che"], s: 1.6 }, apphich: { o: ["lac", 0.25], h: ["chi"], s: 1.5 },
    bapnuoc: eat("banh", "#ffe9a8", ["nay", 0.08], "vun"), bandotau: { o: ["lac", 0.25], h: ["chi"], s: 1.5 }, bangphong: { o: ["lac", 0.25], h: ["chi"], s: 1.5 }, mohinh: { o: ["xoay", 1], h: ["cham"], s: 2.6 }, thungca: { h: ["rai", "hat"], t: "ca", b: "nuoc", s: 1.9 }, traicay: eat("xien", undefined, ["nhun", 0.6], "nuoc"), banhnha: eat("banh", "#d99a4e"), gieng: { o: ["rung", 0.05], h: ["ghe"], c: "ruon", b: "song", s: 1.7 }, xethu: { o: ["lac", 1.4], h: ["ghe"], c: "nhun", b: "not", s: 3 }, caulong: { h: ["danh", "vot"], t: "quacau", s: 3 },
    // Gầm cầu
    banbi: { h: ["cham"], t: "bi", c: "cui", s: 1.6 }, jobBoard: { o: ["lac", 0.3], h: ["chi"], b: "giay", s: 1.4 }, voituot: { h: ["ghe"], c: "tuot", s: 3.2 }, xichdu: { h: ["ghe"], c: "du", s: 4.5 }, vephan: { h: ["viet", "phan"], t: "phan", b: "bui", s: 3 },
    // Bờ Bắc
    bancotest: { o: ["nhun", 0.2], h: ["nem", "xucxac"], t: "xucxac", s: 2 }, baocat: { o: ["lui", 0.5, { pivot: "tren" }], h: ["dam"], b: "bui", s: 1.7 }, nangta: { o: ["nhac", 0.42], h: ["nang"], s: 2.2 }, maychay: { o: ["rung", 0.12, { least: 0.02 }], h: ["dam"], c: "chay", s: 3 }, docam: { o: ["rung", 0.3], h: ["chi"], b: "sao", s: 1.5 }, maygiat: { o: ["rung", 0.9], h: ["bam"], b: "bongxa", s: 2 }, tuido: { o: ["rung", 0.3], h: ["cham"], s: 1.4 }, xuongrong: { o: ["lac", 0.6], h: ["cham"], b: "sao", s: 1.1 }, ngaihoa: { o: ["lac", 0.4], h: ["nhac"], b: "canh", t: "buom", c: "cui", s: 2 },
    bomxe: { o: ["nhun", 0.5], h: ["bomhoi", "bom"], s: 2.2, b: "bui" }, bandap: { o: ["rung", 0.25], h: ["quay"], s: 2 }, dacau: { h: ["vay"], t: "cau", s: 3.2 }, coco: { o: ["nhun", 0.3], h: ["chi"], c: "cui", s: 2 }, xiennuong: eat("xien"), keobong: eat("bong", undefined, ["nhun", 0.8], "sao"), nuocmia: drink("#b7c95a", ["rung", 1]), bapnuong: eat("bap"), hoca: { o: ["rung", 0.05], h: ["cham"], t: "ca", b: "nuoc", s: 1.9 }, meongu: { o: ["nhun", 0.5], h: ["vuot"], b: "tim", s: 2 }, chuotchay: { o: ["rung", 0.7], h: ["cham"], s: 1.5 },
    thapdongho: { h: ["che"], b: "la", s: 1.6 }, daiphun: { h: ["nem", "xu"], b: "nuoc", s: 1.6 },
    thangmay: { o: ["an", 0.5], h: ["bam"], b: "sao", s: 1.3 }, truotvan: { h: ["vay"], c: "van", s: 3 }, giochay: { o: ["rung", 0.25], h: ["che"], s: 1.5 }, chuphinh: { o: ["rung", 0.3], h: ["ngam", "anh"], b: "sao", s: 2.2 }, cachep: { h: ["rai", "hat"], t: "ca", b: "vun", s: 2 },
    // Quán cà phê, trong ca
    pour: { o: ["nghieng", 0.8], h: ["rot", "chai", "#f4efe2"], b: "nuoc", s: 0.8 }, spill: { o: ["nghieng", 1.3], h: ["rot", "ly"], b: "nuoc", s: 0.8 }, serve: { h: ["ngam", "ly"], s: 0.8 }, tablet: { o: ["nhac", 0.05], h: ["bam"], s: 0.8 }, qrStand: { o: ["xoay", 1], h: ["cham"], s: 1 }, recipes: { o: ["nhac", 0.05], h: ["cham"], s: 1 }, askShift: { o: ["rung", 0.05], h: ["vay"], s: 1 }, fairLook: { o: ["lac", 0.4], h: ["chi"], s: 1.4 },
    shipTo: { h: ["bung", "thung"], s: 1.3 }, northTake: { c: "cui", s: 0.8 }, northDrop: { c: "cui", b: "bui", s: 0.7 }, northFood: { o: ["nay", 0.06], h: ["nhat", "tui"], b: "bui", s: 1.5 }, northStudy: { h: ["doc", "sach", "#2f78c4"], s: 1.2 }, bikeOn: { h: ["keo"], s: 0.4 }, bikeOff: { s: 0.1 }, catchCock: { h: ["keo"], b: "canh", s: 1 }, bocau: { h: ["vay"], b: "la", s: 1.3 }, askBread: { h: ["vay"], s: 1 }, passerBy: { h: ["vay"], s: 1.1 }, abi: { s: 0.1 },
  };
  const ownMove = new Set(["talkTo", "chatWith", "troKhang", "troHost", "troNine", "fairTalk", "homeTalk", "backToGuest", "abi"]); // người với Abi tự có nét mặt, cử chỉ
  const kindOf = (t) => (["toy", "stare", "lookOdd", "lookKeep", "lookAt"].includes(t.act) ? String(t.arg).split(":")[0] : t.act);

  // ---------- Chạy ----------

  const playing = [], side = V(), mid = V();
  let hand = null, carry = null;
  // Cánh tủ, nắp nồi: mở ra thì để đó, bấm thêm lần nữa mới đóng
  const SHUT = { tumat: "Đóng tủ mát", tuLanh: "Đóng tủ lạnh", tuquanao: "Đóng tủ quần áo", noicom: "Đậy nắp nồi cơm", hopthu: "Đóng thùng thư" }, opened = new Map();
  const closing = (t) => (opened.get(t)?.want ? SHUT[kindOf(t)] : "");
  function swingDoor(t, m, kind) {
    const q = opened.get(t) ?? { k: 0, v: 0, want: 0 };
    if (!q.want && !q.k) q.g = m.d ? openDoor(t, m.d) : grab(t, m.o[2]), (q.side = side.clone());
    (q.want = q.want ? 0 : 1), (q.m = m), opened.set(t, q);
    Sound.play(q.want ? "squeak" : "whoosh");
  }
  function swingAll(dt) {
    for (const [t, q] of opened) {
      // Lò xo mềm: mở hơi quá tay một chút rồi về, đóng thì dập vô khung
      (q.v += ((q.want - q.k) * 70 - q.v * 11) * dt), (q.k += q.v * dt);
      if (!q.want && q.k <= 0.004) { q.m.d ? (q.g.visible = false) : q.g && settle({ g: q.g }), opened.delete(t), Sound.play("clack"); continue; }
      if (q.m.d) q.g.userData.leaf.rotation.y = -1.75 * Math.max(0, q.k);
      else if (q.g) settle({ g: q.g }), OBJECT[q.m.o[0]](q.g, Math.max(0, Math.min(1, q.k)) * 0.22, q.m.o[1], q.side);
    }
  }
  let nod = 0;
  function play(t) {
    const kind = kindOf(t), shutting = !!closing(t), m = shutting ? { ...MOVES[kind], h: ["keo"], s: 1 } : MOVES[kind]; // đóng lại thì chỉ đẩy tay một cái
    if (!m) return ownMove.has(kind);
    nod = 1;
    t.area.getCenter(mid);
    side.set(camera.position.x - mid.x, 0, camera.position.z - mid.z).normalize();
    if (!side.lengthSq()) side.set(0, 0, 1);
    const one = { m, kind, t: 0, s: m.s, side: side.clone(), mid: mid.clone(), top: ["conquay", "xucxac"].includes(m.t) ? t.area.min.y + 0.02 : t.area.max.y };
    const stays = !!SHUT[kind];
    if (stays) swingDoor(t, m, kind);
    const again = playing.findIndex((x) => x.thing === t);
    if (again >= 0) settle(playing[again]), playing.splice(again, 1);
    one.thing = t, wake[kind]?.();
    if (m.o && !stays && !t.follow && (one.g = grab(t, m.o[2]))) one.o = enough(one.g, m.o, one.side);
    if (m.t) {
      if (!toyBox.has(m.t)) { const g = new THREE.Group(); TOYS[m.t][0](g), g.traverse((o) => movers.add(o)), scene.add(g), toyBox.set(m.t, g); }
      one.toy = toyBox.get(m.t), (one.toy.visible = true);
    }
    if (m.b && BITS[m.b] && !shutting) {
      const at = mid.clone(); at.y = Math.min(t.area.max.y, 1.5) - 0.05;
      // Món to thì bắn ra ở phần gần bạn nhất, đừng bắn tít đầu bên kia
      at.x = Math.max(t.area.min.x, Math.min(t.area.max.x, camera.position.x - Math.sin(me.yaw) * 1.1)), at.z = Math.max(t.area.min.z, Math.min(t.area.max.z, camera.position.z - Math.cos(me.yaw) * 1.1));
      spray(at.addScaledVector(side, 0.1), BITS[m.b]);
    }
    if (m.h && !carry) hand = { m, t: 0, s: m.s, item: m.h[1] ? wield(m.h[1], m.h[2]) : (held.children.forEach((g) => (g.visible = false)), null) };
    if (m.c && !still.matches && !me.fixed) (one.body = BODY[m.c]), (me.busy = true);
    playing.push(one);
    return true;
  }
  function settle(one) {
    if (one.g) one.g.position.copy(one.g.userData.rest), one.g.quaternion.identity(), one.g.scale.set(1, 1, 1);
    if (one.toy) one.toy.visible = false;
    if (one.body) (me.busy = false), (me.shift = null);
  }
  let step = 0.016;
  const aimAt = V(), turnTo = new THREE.Quaternion();
  const H = { at: V(), rot: new THREE.Euler(), hang: V(), item: null };
  function drawHand(k, gesture, item, strength) {
    Object.assign(H, { curl: 0.5, curl2: 0.5, point: false, two: null, rot2: null, free: null, face: 0, item }), H.rot.set(0, 0, 0), H.hang.set(-0.036, 0.012, -0.045);
    if (item) item.visible = true, item.scale.setScalar(1), item.rotation.set(0, 0, 0);
    H.to = carry?.to;
    GESTURES[gesture](k, H);
    // Tay đi theo chỗ cần tới chứ không dính cứng vô đó, nhìn có đà hơn
    const soft = arms.visible && !H.free ? 1 - Math.exp(-step * 34) : 1;
    arms.visible = true;
    right.g.position.lerp(aimAt.copy(REST).lerp(H.at, strength), soft), right.g.quaternion.slerp(turnTo.setFromEuler(H.rot), soft), right.pose(H.curl, H.point);
    left.g.visible = !!H.two;
    if (H.two) left.g.position.set(-REST.x, REST.y, REST.z).lerp(H.two, strength), left.g.rotation.set(...(H.rot2 ?? [H.rot.x, -H.rot.y, -H.rot.z])), left.pose(H.curl2);
    right.reach(), left.reach();
    if ((stick.visible = gesture === "trong")) {
      if (!stick.children.length) ITEMS.dui(stick), stick.traverse((o) => movers.add(o));
      stick.position.set(0.036, 0.012, -0.045).applyEuler(left.g.rotation).add(left.g.position), stick.rotation.copy(left.g.rotation);
    }
    if (!item) return;
    if (H.free) held.position.copy(H.free), (held.position.y -= (1 - strength) * 0.5), held.rotation.set(H.face, 0, 0);
    else held.position.copy(H.hang).applyEuler(right.g.rotation).add(right.g.position), held.rotation.copy(right.g.rotation);
  }
  function update(dt) {
    (step = dt), (nod = Math.max(0, nod - dt * 3)), swingAll(dt);
    for (let i = playing.length - 1; i >= 0; i--) {
      const one = playing[i], k = Math.min(1, (one.t += dt) / one.s);
      settle({ g: one.g });
      if (k >= 1) { settle(one), playing.splice(i, 1); continue; }
      if (one.g) OBJECT[one.o[0]](one.g, k, one.o[1], one.side);
      if (one.toy) one.toy.rotation.set(0, 0, 0), one.toy.position.set(one.mid.x, one.top, one.mid.z), TOYS[one.m.t][1](one.toy, k, one.side);
      if (one.body) me.shift = one.body(k, one.side, one.mid);
    }
    if (carry) (carry.t += dt), drawHand(carry.k ?? carry.t % 1, carry.gesture, carry.item, smooth(carry.t / 0.35));
    else if (hand) {
      const k = (hand.t += dt) / hand.s;
      if (k >= 1) (hand = null), (arms.visible = false);
      else drawHand(k, hand.m.h[0], hand.item, hold(k, Math.min(0.3, 0.28 / hand.s)));
    }
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.t += dt;
      if (b.t < 0) continue;
      const k = b.t / b.life;
      if (k >= 1) { scene.remove(b.m), b.look.dispose(), bits.splice(i, 1); continue; }
      b.v.y -= b.g * dt, b.m.position.addScaledVector(b.v, dt);
      b.m.scale.setScalar(b.size * (b.ring ? 0.3 + k * 1.4 : Math.min(1, k * 6)));
      b.look.opacity = b.fade * (1 - k * k);
      if (b.flat || b.ring) b.m.quaternion.copy(camera.quaternion), b.flat && b.m.rotateZ(Math.sin(b.t * b.spin) * 0.4);
    }
  }
  // Cầm hoài một món cho tới khi buông: bưng thùng, lái xe. Gọi không có tên thì buông
  function keep(gesture, item, color) {
    hand = null;
    if (!gesture) return (carry = null), (arms.visible = false);
    if (!item) held.children.forEach((g) => (g.visible = false));
    carry = { t: 0, gesture, item: item ? wield(item, color) : null };
  }
  // Trò chơi nhỏ tự điều khiển bàn tay: đổi k (0 tới 1) để tay làm tới đâu. Gọi không có tên thì cất tay
  let posed = null;
  function pose(gesture, item, color) {
    if (!gesture) return posed && ((posed = null), me.load ? keep("bung", "sot") : keep()), {};
    if (posed?.name !== gesture + item) keep(gesture, item, color), (posed = Object.assign(carry, { name: gesture + item, k: 0 }));
    return posed;
  }
  // Dời qua chỗ khác thì thôi đu, thôi tuột
  const stop = () => playing.forEach((one) => { if (one.body) (one.body = null), (me.busy = false), (me.shift = null); });
  return { play, update, stop, keep, pose, closing, grab, kindOf, get nod() { return still.matches ? 0 : Math.sin(nod * nod * PI) * 0.014; }, spray: (at, name) => spray(at, BITS[name]), get busy() { return playing.length; }, get carrying() { return !!carry; }, has: (t) => !!MOVES[kindOf(t)] || ownMove.has(kindOf(t)), last: () => playing.at(-1), arms, MOVES };
}
