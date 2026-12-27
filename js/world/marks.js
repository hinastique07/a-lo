// Vết trên mặt đất: dầu nhớt, bã kẹo cao su, lá rụng, nắp cống, vạch sơn mòn, gạch dẫn đường.
// Mọi hình nằm chung một tấm lớn (ATLAS), mọi vết gom thành một lưới, nên cả ngàn vết mà máy chỉ vẽ một lần.

function makeMarks(scene) {
  const { PI } = Math, W = 2048, H = 1024, rnd = makeRandom(2027), R = (a = 1, b = 0) => b + rnd() * (a - b), pick = (list) => list[Math.floor(rnd() * list.length)];
  const TREES = [[-14, 40], [14, 40], [-18.1, 49.6], [13, 49.6], [5.6, 49.6]];
  // Tên hình: x, y, rộng, cao trong tấm lớn
  const AT = {
    dau1: [0, 0, 256, 256], dau2: [256, 0, 256, 256], keo: [1024, 0, 256, 256], la1: [1280, 0, 256, 256], la2: [1536, 0, 256, 256], uot: [1792, 0, 256, 256],
    cong: [0, 256, 256, 256], dan: [768, 256, 256, 256], rac: [1024, 256, 256, 256], xi: [1280, 256, 256, 256], cham: [1536, 256, 512, 256],
    vach: [0, 512, 1024, 256], chu: [0, 768, 1024, 256],
  };
  const map = Scenery.texture(W, H, (c) => {
    const on = (name, art) => { const [x, y, w, h] = AT[name]; c.save(), c.beginPath(), c.rect(x, y, w, h), c.clip(), c.translate(x, y), art(w, h), c.restore(); };
    const { spot, disc, poly, write } = Print;
    const blob = (x, y, r, color, rough = 0.35) => { (c.fillStyle = color), poly(c, Array.from({ length: 26 }, (_, i) => { const a = (i * PI) / 13, k = r * (1 - rough * rnd()); return [x + Math.cos(a) * k, y + Math.sin(a) * k]; })), c.fill(); };
    const wear = (w, h, n, size) => { c.globalCompositeOperation = "destination-out"; for (let i = 0; i < n; i++) (c.fillStyle = `rgb(0 0 0 / ${R(0.95, 0.3)})`), c.beginPath(), c.ellipse(R(w), R(h), R(size, 0.6), R(size * 0.6, 0.6), R(6), 0, 7), c.fill(); c.globalCompositeOperation = "source-over"; };
    for (const name of ["dau1", "dau2"]) on(name, () => {
      for (let i = 0; i < 9; i++) spot(c, 128 + R(46, -46), 128 + R(46, -46), R(72, 26), "14 12 14", 0.42);
      for (let i = 0; i < 26; i++) { const a = R(7), d = R(112, 40); disc(c, 128 + Math.cos(a) * d, 128 + Math.sin(a) * d, R(5, 1), "rgb(16 14 16 / 0.6)"); }
      if (name === "dau2") for (const [r, color] of [[62, "120 90 190"], [48, "60 150 170"], [34, "190 150 70"]]) (c.strokeStyle = `rgb(${color} / 0.2)`), (c.lineWidth = 9), c.beginPath(), c.ellipse(130, 126, r, r * 0.7, 0.5, 0, 7), c.stroke(); // váng dầu bảy màu
    });
    on("keo", () => { for (let i = 0; i < 15; i++) { const x = R(236, 20), y = R(236, 20), r = R(8, 3); blob(x, y, r, pick(["rgb(48 44 42 / 0.8)", "rgb(76 70 66 / 0.75)", "rgb(196 160 168 / 0.6)"]), 0.25); } });
    for (const name of ["la1", "la2"]) on(name, () => {
      for (let i = 0; i < 13; i++) { c.save(), c.translate(R(226, 30), R(226, 30)), c.rotate(R(7)); const s = R(22, 13), color = pick(name === "la1" ? ["#8a6a2c", "#b98a34", "#6f7a34", "#a3552a"] : ["#c93877", "#e8629a", "#b98a34", "#d8407f"]); for (const [d, fill] of [[3, "rgb(0 0 0 / 0.3)"], [0, color]]) (c.fillStyle = fill), c.beginPath(), c.moveTo(d, -s + d), c.quadraticCurveTo(s * 0.7 + d, d, d, s + d), c.quadraticCurveTo(-s * 0.7 + d, d, d, -s + d), c.fill(); (c.strokeStyle = "rgb(40 26 10 / 0.5)"), (c.lineWidth = 1.4), c.beginPath(), c.moveTo(0, -s), c.lineTo(0, s * 1.3), c.stroke(); c.restore(); }
    });
    on("uot", () => { for (let i = 0; i < 14; i++) spot(c, 128 + R(60, -60), 128 + R(60, -60), R(56, 20), "38 32 26", 0.2); });
    on("cong", () => {
      disc(c, 128, 128, 127, "#26282b"), disc(c, 128, 128, 116, "#5c5f62"), disc(c, 126, 126, 112, "#6a6d70");
      c.save(), c.beginPath(), c.arc(128, 128, 104, 0, 7), c.clip();
      for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { const px = x * 19 + (y % 2) * 9.5 - 4, py = y * 19 - 3; c.save(), c.translate(px, py), c.rotate(y % 2 ? 0.785 : -0.785), (c.fillStyle = "#3b3e41"), c.fillRect(-7, -2, 15, 6), (c.fillStyle = "#878b8d"), c.fillRect(-7, -3, 14, 4), c.restore(); }
      c.restore(), disc(c, 128, 128, 50, "#44474a"), disc(c, 127, 127, 47, "#66696c"), write(c, "HẺM 417", 128, 118, 82, 22, { color: "#b4b8b9" }), write(c, "THOÁT NƯỚC", 128, 142, 80, 14, { color: "#b4b8b9", weight: 700 });
      (c.strokeStyle = "#2b2d30"), (c.lineWidth = 3); for (const r of [51, 106]) c.beginPath(), c.arc(128, 128, r, 0, 7), c.stroke();
      for (const s of [-1, 1]) (c.fillStyle = "#17191b"), c.beginPath(), c.roundRect(128 + s * 82 - 9, 120, 18, 14, 4), c.fill();
      for (let i = 0; i < 26; i++) spot(c, R(246, 10), R(246, 10), R(30, 8), "112 58 26", 0.2);
    });
    on("dan", () => { (c.fillStyle = "#c99a2e"), c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { const x = i * 64 + 13; (c.fillStyle = "rgb(70 44 8 / 0.45)"), c.beginPath(), c.roundRect(x + 4, 18, 38, 226, 16), c.fill(), (c.fillStyle = "#e0b244"), c.beginPath(), c.roundRect(x, 13, 38, 226, 16), c.fill(), (c.fillStyle = "rgb(255 240 190 / 0.5)"), c.beginPath(), c.roundRect(x + 5, 20, 7, 210, 4), c.fill(); } (c.strokeStyle = "#7a5a1c"), (c.lineWidth = 5), c.strokeRect(0, 0, 256, 256); for (let i = 0; i < 30; i++) spot(c, R(256), R(256), R(60, 12), "70 50 24", 0.13); });
    on("cham", (w) => { (c.fillStyle = "#c99a2e"), c.fillRect(0, 0, w, 256); for (let y = 0; y < 5; y++) for (let x = 0; x < 10; x++) { const px = x * 51 + 26, py = y * 51 + 26; disc(c, px + 3, py + 4, 17, "rgb(70 44 8 / 0.45)"), disc(c, px, py, 16, "#e0b244"), disc(c, px - 4, py - 5, 5, "rgb(255 244 205 / 0.6)"); } });
    on("rac", () => {
      const put = (x, y, a, art) => { c.save(), c.translate(x, y), c.rotate(a), art(), c.restore(); };
      put(66, 70, 0.4, () => { (c.fillStyle = "rgb(0 0 0 / 0.3)"), c.fillRect(-30, -19, 66, 44), (c.fillStyle = "#f3efe2"), c.fillRect(-34, -23, 66, 44), write(c, "XE BUÝT 3K", 0, -8, 56, 13, { color: "#b8323a" }), (c.fillStyle = "#6b7076"); for (let i = 0; i < 3; i++) c.fillRect(-26, 3 + i * 6, 50 - i * 12, 2); });
      put(182, 74, -0.6, () => { disc(c, 3, 4, 15, "rgb(0 0 0 / 0.35)"), (c.fillStyle = "#c2353c"), poly(c, Array.from({ length: 32 }, (_, i) => [Math.cos(i * 0.196) * (i % 2 ? 16 : 13.5), Math.sin(i * 0.196) * (i % 2 ? 16 : 13.5)])), c.fill(), disc(c, 0, 0, 10, "#e36a62"); });
      put(88, 178, 1.2, () => { (c.fillStyle = "rgb(0 0 0 / 0.3)"), c.fillRect(-30, -3, 66, 9), (c.fillStyle = "#4f9d6a"), c.beginPath(), c.roundRect(-34, -5, 66, 8, 4), c.fill(), (c.fillStyle = "#f3efe2"), c.fillRect(-10, -5, 8, 8); });
      put(194, 190, 0.2, () => { blob(3, 4, 25, "rgb(0 0 0 / 0.28)"), blob(0, 0, 25, "#ece6d6"); (c.strokeStyle = "rgb(90 80 66 / 0.55)"), (c.lineWidth = 2); for (let i = 0; i < 6; i++) c.beginPath(), c.moveTo(R(15, -15), R(15, -15)), c.lineTo(R(15, -15), R(15, -15)), c.stroke(); });
    });
    on("xi", () => { for (let i = 0; i < 40; i++) blob(R(250, 6), R(250, 6), R(9, 2), `rgb(${pick(["206 198 180", "84 76 66", "150 140 124"])} / 0.7)`, 0.5); });
    // Vạch sơn: sơn dày mỏng không đều, tróc theo vệt bánh xe
    on("vach", (w, h) => { (c.fillStyle = "rgb(236 233 222 / 0.94)"), c.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) spot(c, R(w), R(h), R(90, 24), "110 104 96", 0.22); wear(w, h, 5200, 5), (c.globalCompositeOperation = "destination-out"); for (const x of [230, 760]) for (let i = 0; i < 60; i++) spot(c, x + R(70, -70), R(h), R(26, 8), "0 0 0", 0.3); for (let i = 0; i < 60; i++) blob(R(w), rnd() < 0.5 ? R(5) : h - R(5), R(15, 4), "#000"); c.globalCompositeOperation = "source-over"; });
    on("chu", () => { write(c, "ĐI CHẬM THÔI", 512, 88, 960, 140, { color: "#efeade" }), write(c, "có trẻ con, có gà, có Abi", 512, 200, 900, 74, { color: "#f0c04a", weight: 800 }); wear(1024, 256, 3600, 5.5); });
  });
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;

  const heap = { position: [], normal: [], uv: [], color: [] };
  // Đặt một vết: tâm x z, bề ngang, bề dọc, góc xoay. slice: chỉ lấy một đoạn hình [từ, tới] theo chiều ngang
  function put(name, x, z, w, d = w, turn = 0, y = 0.007, tone = 1, slice = [0, 1]) {
    const [ax, ay, aw, ah] = AT[name], e = 2, u = [ax + e + (aw - 2 * e) * slice[0], ax + e + (aw - 2 * e) * slice[1]].map((v) => v / W), v = [1 - (ay + ah - e) / H, 1 - (ay + e) / H];
    const cos = Math.cos(turn), sin = Math.sin(turn), at = (a, b) => [x + a * cos + b * sin, y, z - a * sin + b * cos];
    const P = [[-w / 2, d / 2, u[0], v[0]], [w / 2, d / 2, u[1], v[0]], [w / 2, -d / 2, u[1], v[1]], [-w / 2, -d / 2, u[0], v[1]]];
    for (const i of [0, 1, 2, 0, 2, 3]) heap.position.push(...at(P[i][0], P[i][1])), heap.normal.push(0, 1, 0), heap.uv.push(P[i][2], P[i][3]), heap.color.push(tone, tone, tone);
  }
  const some = (n, each) => { for (let i = 0; i < n; i++) each(i); };
  const bit = () => { const a = R(0.7); return [a, a + 0.3]; };

  // Hẻm: nền ở độ cao 0
  for (const [x, z, s] of [[1.6, 15.7, 1.1], [1.65, 20.6, 1], [-1.6, 33.2, 1.1], [-1.55, 31.4, 0.9], [-1.5, 8.2, 1.3], [-1.2, 7, 0.8], [-1.6, 10, 0.7]]) put(pick(["dau1", "dau2"]), x, z, s, s, R(7), 0.007, 1);
  put("cong", -0.75, 13.7, 0.76), put("cong", -0.7, 26.6, 0.76);
  some(7, () => put("keo", R(1.7, -1.9), R(37, 3), R(1.1, 0.7), undefined, R(7)));
  some(7, () => put("uot", R(1.8, -2), R(37, 3), R(1.8, 0.9), R(1.4, 0.7), R(7)));
  some(12, () => put("la1", R(1.9, -1), R(35, 26), R(1, 0.7), undefined, R(7), 0.009)), some(8, () => put("la2", R(1.9, 0.6), R(31, 27.4), R(0.9, 0.6), undefined, R(7), 0.009)), some(5, () => put("la1", R(1.8, -1.9), R(25, 3), R(0.8, 0.5), undefined, R(7), 0.009));
  for (const [x, z] of [[1.4, 34.2], [-1.75, 17.3], [1.5, 24.9]]) put("rac", x, z, 0.62, undefined, R(7), 0.01);
  put("chu", 0, 36.3, 3, 0.75, 0, 0.008);

  // Phố: mặt nhựa ở -0,03
  const { road } = PHO, low = -0.0275;
  for (let x = -72; x < 113; x += 3) if (VACH.every((v) => Math.abs(x - v) > 2.6)) put("vach", x, road, 1.5, 0.15, 0, low, 1, bit());
  for (const v of VACH) for (let z = 41.55; z < 47.8; z += 0.92) put("vach", v, z, 3, 0.48, R() < 0.5 ? PI : 0, low);
  for (const s of [-1, 1]) for (let x = -70; x < 112; x += 6) if (VACH.every((v) => Math.abs(x - v) > 5)) put("vach", x, road + s * 3.12, 6, 0.1, 0, low, 0.96); // vạch mép đường
  for (const [x, z] of [[-15, 43], [-1.5, 46.2], [10, 46], [22, 42.8], [30, 46.2]]) put("cong", x, z, 0.82, undefined, R(7), low + 0.0015);

  // Vỉa hè hai bên: gạch dẫn đường vàng, tới vạch qua đường thì đổi sang gạch chấm bi báo dừng
  for (const [z, y] of [[40.15, -0.0015], [49.05, 0.0025]]) {
    for (let x = -24.8; x < 31.4; x += 0.4) if (VACH.every((v) => Math.abs(x - v) > 0.9)) put("dan", x, z, 0.4, 0.4, PI / 2, y, R(1.05, 0.88));
    for (const v of VACH) for (const d of [-0.4, 0.4]) put("cham", v + d, z, 0.8, 0.4, 0, y), put("cham", v + d, z + (z < road ? 0.4 : -0.4), 0.8, 0.4, 0, y);
    const inside = z < road ? [38.8, 40.8] : [48.3, 51.2];
    some(26, () => put("keo", R(31, -25), R(...inside), R(1.2, 0.7), undefined, R(7), y + 0.001)), some(9, () => put("uot", R(31, -25), R(...inside), R(2, 1), undefined, R(7), y + 0.001));
    some(5, () => put("rac", R(30, -24), R(...inside), 0.6, undefined, R(7), y + 0.004)), some(6, () => put("xi", R(31, -25), R(...inside), R(0.9, 0.5), undefined, R(7), y + 0.001));
  }
  for (const [x, z] of TREES) some(9, () => put("la1", x + R(1.9, -1.9), z + R(1, -0.9), R(1, 0.6), undefined, R(7), 0.005));

  const g = new THREE.BufferGeometry();
  for (const [key, size] of [["position", 3], ["normal", 3], ["uv", 2], ["color", 3]]) g.setAttribute(key, new THREE.Float32BufferAttribute(heap[key], size));
  const mesh = new THREE.Mesh(g, Scenery.paved(new THREE.MeshLambertMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), "vet"));
  mesh.receiveShadow = true;
  mesh.renderOrder = -1; // vẽ trước bóng nước, kính và mọi thứ trong suốt khác
  scene.add(mesh);
}
