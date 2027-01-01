// Sân sau trường Đại học Ven Sông, đi xuyên sảnh tháp đồng hồ là tới: hồ sen có chòi, phòng máy, giảng đường lớn, sân bóng rổ, góc câu lạc bộ.
// Phòng nhạc ở cuối hành lang cũng dựng ở đây. Buổi học diễn ra sao thì nằm bên lessons.js và practice.js.

const SAU = { x0: -21, x1: 14, z0: 84.6, z1: 116, hoop: [8.3, 2.75, 100.9], pc: [-17.28, 1.13, 91.7] }; // hoop: tâm vòng rổ. pc: tâm màn hình máy của bạn

function buildBackyard(scene, { kit, sign, H, shadeTree, bench, stool, lampAt, thing, spin }) {
  const { M, R, dye, paint, makeBatch } = Scenery;
  const { box, tube, ball, rod, add, place, wall, leaves } = kit;
  const PI = Math.PI, NORTH = PI, SOUTH = 0, EAST_ = PI / 2, WEST_ = -PI / 2;
  const { x0, x1, z0, z1 } = SAU;
  const { pane } = H;
  const c = (color) => dye("matte", color), gloss = (color) => dye("gloss", color), cloth = (color) => dye("cloth", color);
  const tile = dye("clay", "#c4694a", 0.9), cream = dye("plaster", "#f6e7bd", 3), ocher = M.vang, white = M.trangVoi, green = gloss("#2f8071");
  const CLEAR = dye(new THREE.MeshStandardMaterial({ color: "#e4f3f3", roughness: 0.05, transparent: true, opacity: 0.12, envMapIntensity: 0.9, depthWrite: false }));
  const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
  const out = { fed: 0 };

  // Phòng một tầng theo khung F: u qua phải, d âm là đi vô trong. holes: [giữa, rộng, từ cao, tới cao, đi lọt không], xếp từ trái qua phải
  function hall(F, w, D, high, mat, { lining, floor, holes, trim = white, bright }) {
    kit.shade = 1.1;
    F.box(floor, 0, -0.1, -D / 2, w, 0.112, D), F.box(H.CEIL, 0, high - 0.07, -D / 2, w - 0.2, 0.05, D - 0.2);
    for (const s of [-1, 1]) F.box(mat, s * (w / 2 - 0.1), 0, -D / 2, 0.2, high, D, { solid: true }), F.box(lining, s * (w / 2 - 0.215), 0, -D / 2, 0.03, high - 0.08, D - 0.4);
    F.box(mat, 0, 0, -D + 0.1, w, high, 0.2, { solid: true }), F.box(lining, 0, 0, -D + 0.215, w - 0.44, high - 0.08, 0.03);
    kit.shade = 1;
    let at = -w / 2, from = at;
    const fill = (a, b, y0, y1) => b - a > 0.02 && y1 - y0 > 0.02 && F.box(mat, (a + b) / 2, y0, -0.1, b - a, y1 - y0, 0.2);
    for (const [u, wide, y0, y1, pass] of holes) {
      const a = u - wide / 2, b = u + wide / 2;
      fill(at, a, 0, high), fill(a, b, 0, y0), fill(a, b, y1, high);
      for (const s of [a, b]) F.box(trim, s, y0, -0.1, 0.09, y1 - y0, 0.28);
      F.box(trim, u, y1, -0.1, wide + 0.18, 0.1, 0.3);
      if (pass) F.wall((from + a) / 2, 0, -0.1, a - from, high, 0.2), (from = b);
      else {
        F.box(trim, u, y0 - 0.08, -0.06, wide + 0.24, 0.09, 0.34), F.box(CLEAR, u, y0, -0.1, wide, y1 - y0, 0.03);
        const n = Math.max(2, Math.round(wide / 0.8));
        for (let i = 1; i < n; i++) F.box(trim, a + (wide * i) / n, y0, -0.1, 0.05, y1 - y0, 0.07);
      }
      at = b;
    }
    fill(at, w / 2, 0, high), F.wall((from + w / 2) / 2, 0, -0.1, w / 2 - from, high, 0.2);
    const [ax, , az] = F.P(-w / 2, 0, 0), [bx, , bz] = F.P(w / 2, 0, -D), [lx, , lz] = F.P(0, 0, -D / 2);
    ROOMS.push({ x0: Math.min(ax, bx), x1: Math.max(ax, bx), z0: Math.min(az, bz), z1: Math.max(az, bz), lamp: [lx, high - 0.5, lz], bright });
  }
  const light = (F, u, y, d, long = 1.4) => F.box(H.LIGHT, u, y, d, long, 0.05, 0.14);
  function fan(x, y, z) {
    rod(M.trang, [x, y, z], [x, y - 0.42, z], 0.018, 6);
    const g = new THREE.Group(), m = makeBatch(g);
    m.tube(M.trang, 0, -0.05, 0, 0.11, 0.09, 0.1, { sides: 18 });
    for (let i = 0; i < 3; i++) { const a = (i * PI * 2) / 3; m.box(M.trang, Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36, 0.6, 0.012, 0.13, { ry: -a, rx: 0.12 }); }
    m.flush(), g.position.set(x, y - 0.45, z), scene.add(g), spin.push(g);
  }
  // Màn hình vẽ được: out[name](vẽ) nhận hàm (c, w, h)
  function canvasFace(name, w, h, x, y, z, turn, tilt = 0, px = 1024) {
    const cv = document.createElement("canvas");
    cv.width = px, cv.height = Math.round((px * h) / w);
    const map = new THREE.CanvasTexture(cv);
    map.colorSpace = THREE.SRGBColorSpace, map.anisotropy = 8;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }));
    mesh.position.set(x, y, z), mesh.rotation.set(tilt, turn, 0, "YXZ"), scene.add(mesh);
    out[name] = (draw) => { draw(cv.getContext("2d"), cv.width, cv.height), (map.needsUpdate = true); };
    return mesh;
  }

  // ---------- Nền, tường bao, mặt sau dãy lớp ----------

  function ground() {
    const path = dye("cementTile", "#ffffff", 0.6), brick = dye("floorTile", "#dccbb4", 0.45), mx = (x0 + x1) / 2;
    box(dye("ground", "#8fc08a", 4.8), mx, -0.12, (z0 + z1) / 2, x1 - x0, 0.12, z1 - z0);
    const lay = (m, a, b, d, e, y = 0.008) => box(m, (a + b) / 2, y - 0.1, (d + e) / 2, b - a, 0.1, e - d);
    lay(brick, x0, x1, z0, 88.2), lay(path, -10.4, -7.6, 88.2, 91.2), lay(path, -14.9, -13.4, 88.2, 104), lay(path, -4.6, -3.1, 88.2, 104), lay(path, -13.4, -4.6, 99.8, 104), lay(path, -3.1, 2.6, 102.4, 104), lay(brick, 1.4, x1, 103.6, z1);
    H.schoolWall(x0, z0, x0, z1, [1]), H.schoolWall(x1, z0, x1, z1, [-1]), H.schoolWall(x0, z1, x1, z1, [-1]);
    // Mặt sau dãy lớp: cửa sổ ba tầng, cục nóng máy lạnh, ống nước, dây leo
    const B = H.frame(0, z0, SOUTH);
    for (let i = 0; i < 11; i++) for (let f = 0; f < 3; f++) {
      const u = x0 + 1.7 + i * 3.17, y = f ? 0.95 + 3.6 + (f - 1) * 3.3 : 0.95;
      if (!f && Math.abs(u + 9) < 1.9) continue;
      B.box(white, u, y - 0.1, 0.07, 1.9, 0.1, 0.24), B.box(green, u, y - 0.04, 0.012, 1.74, 1.62, 0.03), B.box(pane(i + f), u, y + 0.02, 0.03, 1.6, 1.5, 0.03), B.box(white, u, y + 1.62, 0.06, 1.9, 0.09, 0.16);
      if ((i * 2 + f) % 5 === 1) B.box(M.trang, u + 1.3, y - 0.3, 0.22, 0.76, 0.52, 0.32), B.tube(M.than, u + 1.38, y - 0.06, 0.39, 0.2, 0.2, 0.02, { sides: 20, rx: PI / 2 });
    }
    for (const y of [3.4, 6.8]) B.box(white, mx, y, 0.03, x1 - x0, 0.16, 0.1);
    B.box(M.gachDo, (x0 - 10) / 2, 0, 0.03, -10 - x0, 0.7, 0.08), B.box(M.gachDo, (x1 - 8) / 2, 0, 0.03, x1 + 8, 0.7, 0.08);
    for (const u of [-5.4, 4.2]) B.rod(M.trang, [u, 0, 0.12], [u, 10, 0.12], 0.05, 8);
    for (let i = 0; i < 16; i++) leaves(M.la, x0 + 0.5 + Math.sin(i * 2) * 0.4, 0.5 + i * 0.42, z0 + 0.12, 0.6, 0.4, 0.12, 14, 0.3);
    // Cửa sảnh ra sân sau
    for (const s of [-1, 1]) B.box(white, -9 + s * 0.98, 0, 0.05, 0.26, 2.66, 0.2);
    B.box(white, -9, 2.62, 0.06, 2.3, 0.2, 0.3), B.box(tile, -9, 3.02, 0.5, 2.7, 0.07, 1.1, { rx: 0.3 });
    B.sign([["RA SÂN TRƯỚC", 1]], -9, 2.42, 0.17, 1.5, 0.26, { bg: "#1f4f96", fg: "#ffffff", lit: false });
    for (const [x, z, h, r, f] of [[-2.1, 90, 3.7, 1.8, true], [-0.2, 95.6, 3.8, 1.9], [0.1, 101, 3.6, 1.7, true], [-19.3, 101.3, 3.6, 1.7, true], [-19.4, 86.7, 3.2, 1.3], [12.5, 86.4, 3.2, 1.3, true]]) shadeTree(x, z, h, r, f);
    bench(-0.4, 92.6, 1), bench(-0.4, 98.4, 1), bench(-16.6, 101.4), bench(-6, 86.4), bench(-12, 86.4);
    for (const [x, z] of [[-14.2, 90.4], [-3.9, 90.4], [-14.2, 102.6], [2, 103]]) {
      tube(M.beTong, x, 0, z, 0.1, 0.14, 0.4), tube(M.sat, x, 0, z, 0.035, 0.05, 3, { sides: 10 }), ball(M.den1, x, 3.12, z, 0.16), tube(M.sat, x, 3.24, z, 0.05, 0.19, 0.08, { sides: 16 }), wall(x, 0, z, 0.22, 3, 0.22), lampAt.push([x, 3.12, z, 1, 5]);
    }
    // Cỏ mọc thành bụi trên hai bãi có cây
    for (let i = 0; i < 150; i++) {
      const [a, b, d, e] = i % 3 ? [-2.8, 1, 88.6, 102] : [-20.6, -15.2, 99.2, 105], x = R(b, a), z = R(e, d);
      for (let k = 0; k < 6; k++) kit.blade(dye("blade", k % 2 ? "#5c9a45" : "#86b556"), [x + Math.cos(k * 2.4) * 0.07, 0, z + Math.sin(k * 2.4) * 0.07], [Math.cos(k * 1.7) * 0.5, 1, Math.sin(k * 1.7) * 0.5], 0.13 + (i % 4) * 0.035, 0.018, 0.2);
    }
    // Bảng chỉ đường, hai mặt đều có chữ. Từ cửa sảnh nhìn ra thì +x nằm bên tay trái
    const px = -7.1, pz = 88.9;
    rod(M.goToi, [px, 0, pz], [px, 2.3, pz], 0.05), wall(px, 0, pz, 0.16, 2.3, 0.16);
    [["SÂN BÓNG RỔ", "#c4573d", 1], ["PHÒNG MÁY", "#1f4f96", -1], ["GIẢNG ĐƯỜNG", "#7a4a8a", 0]].forEach(([t, bg, to], i) => {
      const y = 2.1 - i * 0.34;
      box(gloss(bg), px, y - 0.15, pz, 1.7, 0.3, 0.13);
      for (const [face, dz] of [[NORTH, -0.07], [SOUTH, 0.07]]) sign([[to ? ((face === SOUTH) === to > 0 ? t + " ►" : "◄ " + t) : face === NORTH ? "▲ " + t : t, 1]], px, y, pz + dz, 1.6, 0.26, face, { bg, fg: "#ffffff", lit: false, frame: false });
    });
  }

  // ---------- Hồ sen, cầu và chòi ----------

  const fish = [];
  function pond() {
    const [a, b, d, e] = [-13.2, -4.8, 91.2, 99.8], cx = -9, cz = 95.5, stone = M.beTong;
    const water = dye(new THREE.MeshStandardMaterial({ color: "#2f7f78", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.86, envMapIntensity: 1.1 }));
    box(c("#33594a"), cx, -0.1, cz, b - a, 0.105, e - d), box(water, cx, 0.05, cz, b - a, 0.02, e - d);
    // Bờ đá, chừa hai đầu cầu
    const curb = (x, z, w, t) => { box(stone, x, 0, z, w, 0.34, t), box(white, x, 0.34, z, w + 0.06, 0.05, t + 0.06); };
    for (const x of [a, b]) curb(x, cz, 0.3, e - d + 0.3);
    for (const z of [d, e]) curb((a + cx - 0.85) / 2, z, cx - 0.85 - a, 0.3), curb((b + cx + 0.85) / 2, z, b - cx - 0.85, 0.3);
    for (const s of [-1, 1]) {
      const edge = s < 0 ? a : b;
      wall((edge + cx + s * 1.9) / 2, 0, cz, Math.abs(edge - cx) - 1.9 + 0.3, 0.95, e - d + 0.3);
      for (const [p, q] of [[d - 0.15, cz - 1.9], [cz + 1.9, e + 0.15]]) wall(cx + s * 1.37, 0, (p + q) / 2, 1.06, 0.95, q - p);
    }
    // Mặt cầu bằng ván, tay vịn
    for (let z = d - 0.1; z < e + 0.1; z += 0.24) box(paint() < 0.5 ? M.go : M.goSang, cx, 0.02, z + 0.1, 1.7, 0.06, 0.215);
    for (const s of [-1, 1]) for (const [p, q] of [[d, cz - 1.8], [cz + 1.8, e]]) {
      for (let i = 0; i <= 3; i++) { const z = p + ((q - p) * i) / 3; box(M.goToi, cx + s * 0.86, 0, z, 0.09, 0.95, 0.09), ball(M.do, cx + s * 0.86, 1, z, 0.07); }
      for (const y of [0.45, 0.86]) rod(M.do, [cx + s * 0.86, y, p], [cx + s * 0.86, y, q], 0.028);
    }
    // Chòi: sàn vuông, bốn cột, mái ngói bốn góc, ghế ba mặt
    box(M.goSang, cx, 0.01, cz, 3.7, 0.075, 3.7);
    for (const p of [-1, 1]) for (const q of [-1, 1]) tube(M.goToi, cx + p * 1.68, 0, cz + q * 1.68, 0.08, 0.1, 2.6, { sides: 12 });
    for (const s of [-1, 1]) box(M.go, cx + s * 1.62, 0.42, cz, 0.42, 0.06, 2.9), box(M.goToi, cx + s * 1.8, 0.48, cz, 0.05, 0.42, 3.1), box(M.goToi, cx + s * 1.62, 0, cz - 1.1, 0.34, 0.42, 0.08), box(M.goToi, cx + s * 1.62, 0, cz + 1.1, 0.34, 0.42, 0.08), box(M.goToi, cx, 2.5, cz + s * 1.7, 3.7, 0.16, 0.12), box(M.goToi, cx + s * 1.7, 2.5, cz, 0.12, 0.16, 3.7);
    add(tile, new THREE.ConeGeometry(3.3, 1.5, 4, 1, false, PI / 4), place(cx, 3.36, cz)), add(M.goToi, new THREE.ConeGeometry(3.1, 0.12, 4, 1, false, PI / 4), place(cx, 2.68, cz)), ball(M.dong, cx, 4.2, cz, 0.12);
    sign([["CHÒI ÔN BÀI", 1.2], ["ngủ cũng được", 0.7]], cx, 2.36, cz - 1.78, 1.5, 0.36, NORTH, { bg: "#7a2a22", fg: "#ffe08a", lit: false });
    rod(M.than, [cx, 2.7, cz], [cx, 2.3, cz], 0.008, 4), add(cloth("#d8453f"), new THREE.SphereGeometry(0.17, 18, 12).scale(1, 0.85, 1), place(cx, 2.16, cz)), lampAt.push([cx, 2.16, cz, 0.9, 5]);
    // Sen: lá tròn xòe, bông, nụ
    for (let i = 0; i < 46; i++) {
      const s = i % 2 ? 1 : -1, x = cx + s * R(3.9, 2.15), z = cz + R(3.9, -3.9), r = R(0.34, 0.18), up = i % 3 ? 0.075 : R(0.42, 0.2);
      add(dye("blade", ["#4f8f3c", "#69a748", "#3b7a35"][i % 3]), new THREE.CylinderGeometry(r, r * 0.86, 0.018, 18, 1, false, 0.25, PI * 2 - 0.5), place(x, up, z, up > 0.1 ? 0.12 : 0, i, 0));
      if (up > 0.1) rod(M.xanhLa, [x, 0.02, z], [x, up, z], 0.012, 5);
      if (i % 4) continue;
      const y = 0.5 + (i % 5) * 0.05, pink = dye("blade", i % 8 ? "#f08fb4" : "#fbf0f4");
      rod(M.xanhLa, [x + 0.12, 0, z], [x + 0.12, y, z], 0.012, 5), ball(M.vangTuoi, x + 0.12, y + 0.05, z, 0.035);
      for (let k = 0; k < 11; k++) { const q = k * 0.76, open = k < 6 ? 0.9 : 0.45; kit.blade(pink, [x + 0.12, y, z], [Math.cos(q) * open, 1, Math.sin(q) * open], 0.19, 0.1, 0.1); }
    }
    // Cá chép lượn dưới nước, thỉnh thoảng thò miệng lên
    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group(), m = makeBatch(g), body = gloss(["#e8622f", "#f3f1ea", "#e0a02c"][i % 3]);
      m.ball(body, 0, 0, 0, 0.07, 0.75, 0.62, 2.1), m.add(body, new THREE.ConeGeometry(0.07, 0.13, 4).scale(0.25, 1, 1), m.place(0, 0, -0.19, PI / 2)), i % 3 || m.ball(M.trang, 0.02, 0.025, 0.03, 0.035, 0.6, 1, 1.4);
      m.flush(false), scene.add(g), fish.push({ g, s: i % 2 ? 1 : -1, k: i * 1.7, r: 0.5 + (i % 4) * 0.26 });
    }
    thing("Cho cá chép ăn", [cx, 0.05, d + 1.2], [3.4, 1, 1.9], "hosen"), thing("Ngồi chòi hóng mát", [cx - 1.62, 0.2, cz], [0.6, 0.8, 2.9], "choi"), thing("Ngồi chòi hóng mát", [cx + 1.62, 0.2, cz], [0.6, 0.8, 2.9], "choi");
  }

  // ---------- Phòng máy ----------

  function lab() {
    const w = 10, D = 5.7, high = 3.3, F = H.frame(-15.2, 93, EAST_), wallM = dye("plaster", "#cfe0e8", 3), blue = gloss("#1f4f96");
    hall(F, w, D, high, wallM, { lining: dye("smooth", "#eef4f5", 3), floor: dye("floorTile", "#d5dde0", 0.6), trim: blue, holes: [[-3.2, 2.6, 0.95, 2.5], [0, 1.5, 0, 2.45, true], [3.2, 2.6, 0.95, 2.5]] });
    F.box(white, 0, high, -D / 2, w + 0.7, 0.2, D + 0.7), F.box(M.gachDo, -2.9, 0, 0.03, 4.2, 0.5, 0.08), F.box(M.gachDo, 2.9, 0, 0.03, 4.2, 0.5, 0.08), F.box(blue, 0, 2.62, 0.5, 2.2, 0.06, 1.1);
    F.sign([["PHÒNG MÁY", 1.3], ["Lưu bài trước khi khóc", 0.7]], 0, high + 0.66, 0.36, 3.6, 0.86, { bg: "#1f4f96", fg: "#ffffff" });
    for (const u of [-3, 3]) F.box(M.trang, u, high + 0.2, -1.6, 1, 0.7, 0.5), F.tube(M.than, u + 0.12, high + 0.55, -1.33, 0.26, 0.26, 0.03, round(F, 22));
    for (const s of [-1, 1]) { const Q = H.frame(F.P(s * (w / 2 - 0.23), 0, -D / 2)[0], F.P(s * (w / 2 - 0.23), 0, -D / 2)[2], F.facing - s * (PI / 2)); H.dado(Q, D - 0.44, "son", "#8fb0d4"), Q.box(M.than, 0, 0, 0.012, D - 0.44, 0.1, 0.02), Goods.hang(Q, [["o", -1.6, 0.4], ["o", 0.4, 0.4], [s > 0 ? "chua" : "lich", 1.9, s > 0 ? 1.1 : 1.5]]); }
    const Z = H.frame(F.P(0, 0, -D + 0.23)[0], F.P(0, 0, -D + 0.23)[2], F.facing);
    H.dado(Z, w - 0.46, "son", "#8fb0d4"), Z.box(M.than, 0, 0, 0.012, w - 0.46, 0.1, 0.02), H.ceiling(F, -w / 2, w / 2, D, high - 0.07), Goods.hang(Z, [["lanh", -1.95 + 0.1, 2.72], ["dongho", 1.95, 2.6, "#1f4f96"]]);
    // Hai dãy bàn, mỗi máy một màn hình, bàn phím, cục CPU. Máy của bạn là máy để trống ở dãy trước
    const row = [-3.9, -2.6, -1.3, 1.3, 2.6, 3.9];
    for (const [r, d] of [-2.08, -3.7].entries()) for (const [i, u] of row.entries()) {
      const mine = !r && i === 3;
      F.box(M.goSang, u, 0.72, d, 1.2, 0.04, 0.62), F.wall(u, 0, d, 1.2, 0.8, 0.62);
      for (const s of [-1, 1]) F.box(M.sat, u + s * 0.56, 0, d, 0.04, 0.72, 0.56);
      Goods.put(F, Goods.tower(), u - 0.44, 0.02, d - 0.04), mine || Goods.put(F, Goods.monitor(["ban", "khoa", "phim", "ban", "in", "khoa"][(i * 2 + r) % 6]), u + 0.04, 0.76, d - 0.1);
      if (mine) F.box(M.than, u, 0.84, d - 0.03, 0.94, 0.6, 0.04), F.box(M.than, u, 0.76, d - 0.05, 0.08, 0.12, 0.05), F.box(M.than, u, 0.76, d - 0.02, 0.34, 0.015, 0.2);
      Goods.put(F, Goods.keyboard(), u, 0.76, d + 0.16), Goods.put(F, Goods.mouse("#2f5fa8"), u + 0.34, 0.76, d + 0.17), i % 2 && Goods.put(F, Goods.headset(["#2f6ac0", "#c2353c"][r]), u - 0.42, 0.76, d + 0.1, 0.5);
      // Ghế xoay
      const e = d + 0.72, m = cloth(["#2f5fa8", "#48a35b", "#d8453f"][(i + r) % 3]);
      F.tube(M.than, u, 0.02, e, 0.2, 0.22, 0.04, { sides: 16 }), F.tube(M.inox, u, 0.05, e, 0.025, 0.025, 0.36), F.box(m, u, 0.41, e, 0.44, 0.07, 0.42), mine || F.box(m, u, 0.6, e + 0.21, 0.4, 0.36, 0.05), mine || F.wall(u, 0, e + 0.05, 0.42, 0.5, 0.4);
    }
    out.pc = canvasFace("screen", 0.88, 0.54, ...SAU.pc, EAST_);
    // Bảng chiếu và bàn cô Hà ở vách trong
    F.box(M.trang, 0, 1.25, -D + 0.28, 2.6, 1.42, 0.04), F.box(M.than, 0, 2.66, -D + 0.3, 2.8, 0.1, 0.1);
    F.sign([["TRƯỚC KHI BẤM", 1.3], ["1. Ai gửi?", 1], ["2. Họ xin gì?", 1], ["3. Có giục không?", 1]], 0, 1.96, -D + 0.31, 2.5, 1.32, { bg: "#eef4fb", fg: "#1f3f6f", lit: false, frame: false });
    F.sign([["Tắt máy trước khi về", 1.1], ["cái máy, không phải bạn bên cạnh", 0.8]], -3.4, 1.9, -D + 0.25, 1.7, 0.5, { bg: "#eab63a", fg: "#25272a", lit: false });
    F.sign([], 3.4, 1.9, -D + 0.25, 0.8, 1.05, { lit: false, kind: "anh", art: Print.PRINTS.canhgiac });
    F.box(M.inox, 4.5, 0, -D + 0.6, 0.6, 1.9, 0.6, { solid: true }); // tủ mạng
    for (let i = 0; i < 6; i++) F.box(M.than, 4.5, 0.25 + i * 0.26, -D + 0.905, 0.5, 0.18, 0.01), [0, 1, 2, 3].forEach((k) => F.ball(GLOWS(k % 2 ? "#6dff9c" : "#ffb52e"), 4.32 + k * 0.05, 0.34 + i * 0.26, -D + 0.913, 0.009));
    for (const u of [-2.6, 2.6]) for (const d of [-1.7, -4]) light(F, u, high - 0.12, d);
    F.plant(-4.5, -D + 0.6, 1, "dai");
    const [sx, , sz] = F.P(1.3, 0, -1.36);
    thing("Ngồi vô máy của bạn", [sx, 0.3, sz], [0.8, 0.9, 0.9], "may", "classInfo");
    const [tx, , tz] = F.P(-2.6, 0, -2.2);
    thing("Mở máy chơi thử", [tx, 0.7, tz], [0.7, 0.7, 3.7], "maytinh");
  }
  const glows = {};
  function GLOWS(color) { return (glows[color] ??= dye(GLOW, color)); }

  // ---------- Giảng đường lớn ----------

  function theatre() {
    const cx = -9, w = 17.2, D = 11.8, high = 5.2, F = H.frame(cx, 104, NORTH), red = cloth("#a8242c"), plum = dye("plaster", "#d9b9a0", 3);
    hall(F, w, D, high, plum, { lining: dye("smooth", "#ead9c6", 3), floor: M.go, trim: M.goToi, bright: 15, holes: [[-5.2, 2.6, 1.1, 3.4], [0, 2.6, 0, 2.9, true], [5.2, 2.6, 1.1, 3.4]] });
    // Mặt tiền: hàng cột, trán tường tam giác
    F.box(M.beTong, 0, -0.08, 0.75, 13.2, 0.1, 1.7);
    for (const u of [-6, -3.4, 3.4, 6]) F.tube(cream, u, 0.3, 1.15, 0.24, 0.3, 4.3, { sides: 22 }), F.box(white, u, 0, 1.15, 0.8, 0.3, 0.8), F.box(white, u, 4.56, 1.15, 0.74, 0.24, 0.74), F.wall(u, 0, 1.15, 0.74, 3, 0.74);
    F.box(white, 0, 4.8, 0.75, 13.4, 0.6, 1.7), F.box(white, 0, 5.4, 0.75, 13.9, 0.14, 2);
    const tri = new THREE.Shape([[-6.7, 0], [6.7, 0], [0, 2.2]].map(([p, q]) => new THREE.Vector2(p, q)));
    F.add(cream, new THREE.ExtrudeGeometry(tri, { depth: 0.5, bevelEnabled: false }), 0, 5.54, 0.9);
    for (const s of [-1, 1]) F.box(tile, s * 3.4, 6.62, 0.75, 7.4, 0.12, 2.3, { rz: -s * 0.318 });
    F.add(M.dong, new THREE.TorusGeometry(0.5, 0.06, 10, 30), 0, 6.3, 1.44), F.box(M.dong, 0, 6.05, 1.44, 0.1, 0.5, 0.05), F.box(M.dong, 0, 6.05, 1.44, 0.5, 0.09, 0.05);
    F.box(white, 0, high, -D / 2, w + 0.5, 0.5, D + 0.5);
    F.sign([["GIẢNG ĐƯỜNG LỚN", 1]], 0, 5.1, 1.63, 6.4, 0.5, { bg: "#7a2a22", fg: "#ffe9b0", frame: false });
    F.sign([["Tuần này", 0.9], ["SINH VIÊN THUYẾT TRÌNH", 1.2], ["vỗ tay miễn phí", 0.8]], -2.2, 1.9, 0.03, 1.3, 1, { bg: "#fdf6dc", fg: "#7a2a22", lit: false });
    for (const s of [-1, 1]) F.box(M.goToi, s * 1.95, 0.02, 0.06, 1.2, 2.8, 0.07);
    // Hai vách bên: chân ốp gỗ, mảng nan gỗ tiêu âm xen đèn tường. Trần có đà gỗ, sào đèn sân khấu
    for (const s of [-1, 1]) {
      const [qx, , qz] = F.P(s * (w / 2 - 0.23), 0, -D / 2), Q = H.frame(qx, qz, F.facing - s * (PI / 2)), long = D - 0.44;
      H.dado(Q, long, "go", "#ffe3bd", 1.2), Q.box(M.goToi, 0, 0, 0.014, long, 0.14, 0.024), Q.box(M.goToi, 0, high - 0.2, 0.03, long, 0.12, 0.06);
      for (let i = 0; i < 5; i++) {
        const u = (i - 2) * 2.15;
        Q.box(M.goToi, u, 1.55, 0.012, 1.5, 2.9, 0.022);
        for (let k = 0; k < 14; k++) Q.box(M.goSang, u - 0.68 + k * 0.105, 1.58, 0.035, 0.062, 2.84, 0.04);
        if (i < 4) { const e = u + 1.075; Q.box(M.dong, e, 2.45, 0.02, 0.1, 0.3, 0.03), Q.rod(M.dong, [e, 2.55, 0.03], [e, 2.55, 0.13], 0.012, 8), Q.add(M.den1, new THREE.CylinderGeometry(0.12, 0.07, 0.2, 18, 1, true), e, 2.66, 0.14), Q.ball(H.LIGHT, e, 2.66, 0.14, 0.045); }
      }
    }
    for (const d of [-1.3, -4.2, -7.4, -10.4]) F.box(M.goToi, 0, high - 0.27, d, w - 0.46, 0.2, 0.24);
    F.rod(M.than, [-5, 4.62, -7.9], [5, 4.62, -7.9], 0.03, 8);
    for (let i = 0; i < 7; i++) { const u = -4.5 + i * 1.5; F.rod(M.than, [u, high - 0.1, -7.9], [u, 4.4, -7.9], 0.01, 5), F.add(M.than, new THREE.CylinderGeometry(0.11, 0.09, 0.28, 16), u, 4.36, -7.96, 0.9), F.add(H.LIGHT, new THREE.CylinderGeometry(0.085, 0.085, 0.012, 16), u, 4.27, -8.075, 0.9); }
    // Bốn hàng ghế nỉ đỏ, chừa lối giữa
    for (const [i, z] of [106.4, 107.7, 109, 110.3].entries()) for (const s of [-1, 1]) {
      for (let k = 0; k < 7; k++) {
        const x = cx + s * (1.3 + k * 0.7), m = (i + k) % 9 === 4 ? cloth("#8a5a34") : red;
        box(m, x, 0.4, z, 0.56, 0.1, 0.48), box(m, x, 0.52, z - 0.27, 0.56, 0.52, 0.1), box(M.goToi, x - 0.33, 0.05, z - 0.04, 0.06, 0.6, 0.5);
      }
      box(M.goToi, cx + s * 5.5 + (s > 0 ? 0.33 : -0.33), 0.05, z - 0.04, 0.06, 0.6, 0.5), wall(cx + s * 3.4, 0, z - 0.08, 4.9, 0.95, 0.6);
    }
    box(red, cx, 0.004, 108.4, 1.3, 0.02, 7.6);
    // Sân khấu: bục thấp, màn nhung, màn chiếu, bục nói, loa
    const back = 104 + D - 0.24;
    box(M.goSang, cx, 0, 113.7, w - 0.7, 0.06, 3.6), box(M.goToi, cx, 0, 111.88, w - 0.7, 0.08, 0.08);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) tube(red, cx + s * (5 + i * 0.36), 0.06, back - 0.2 - (i % 2) * 0.1, 0.17, 0.2, 4.6, { sides: 10 });
      box(M.than, cx + s * 7.6, 0.06, 112.6, 0.6, 1.5, 0.5, { solid: true });
      for (const y of [0.5, 1.1]) tube(M.xam, cx + s * 7.6, y - 0.02, 112.34, 0.2, 0.2, 0.04, { sides: 22, rx: PI / 2 });
    }
    box(red, cx, 4.3, back - 0.24, 13.6, 0.72, 0.16), box(M.vangTuoi, cx, 4.26, back - 0.24, 13.6, 0.05, 0.18);
    box(M.than, cx, 1.1, back - 0.06, 6.7, 3.14, 0.06), canvasFace("slide", 6.5, 2.94, cx, 2.68, back - 0.1, NORTH);
    const lx = cx + 1.1, lz = 112.5; // bục nói lệch sang một bên cho khỏi che khán giả
    box(M.goToi, lx, 0.06, lz, 0.62, 0.96, 0.42, { solid: true }), box(M.go, lx, 1.02, lz + 0.02, 0.74, 0.05, 0.54, { rx: 0.14 }), rod(M.than, [lx, 1.05, lz - 0.12], [lx, 1.34, lz + 0.1], 0.012), ball(M.than, lx, 1.37, lz + 0.12, 0.035);
    sign([["A LÔ 1 2 3", 1]], lx, 0.6, lz - 0.215, 0.5, 0.2, NORTH, { bg: "#7a2a22", fg: "#ffe9b0", lit: false, frame: false });
    for (const u of [-5.4, 0, 5.4]) for (const d of [-2.6, -5.8, -9]) light(F, u, high - 0.12, d, 1.8);
    fan(cx - 4, high - 0.1, 108.6), fan(cx + 4, high - 0.1, 108.6);
    H.plantIn(cx - 7.8, 104.9), H.plantIn(cx + 7.8, 104.9);
    sign([["Ngồi hàng đầu", 1.1], ["không bị hỏi bài nhiều hơn đâu", 0.8]], -1.6, 2, 104.27, 1.5, 0.5, SOUTH, { bg: "#fdf6dc", fg: "#24413a", lit: false });
    thing("Lên sân khấu thuyết trình", [cx, 0.05, 113.4], [1.3, 1.2, 1.2], "trinh", "classInfo"), thing("Cầm micro hát thử", [lx, 1, lz], [0.7, 0.5, 0.6], "hatthu");
  }

  // ---------- Sân bóng rổ ----------

  function court() {
    const [hx, hy, hz] = SAU.hoop, a = 3.4, b = 13.2, d = 88.9, e = 102, cz = (d + e) / 2, line = (x, z, w, t) => box(M.trang, x, 0.016, z, w, 0.004, t);
    box(dye("concrete", "#4a93a8", 2.6), hx, -0.09, cz, b - a, 0.1, e - d), box(dye("concrete", "#d9824a", 2.6), hx, -0.088, e - 2.2, 3.6, 0.1, 4.4), box(dye("concrete", "#d9824a", 2.6), hx, -0.088, d + 2.2, 3.6, 0.1, 4.4);
    for (const x of [a + 0.1, b - 0.1]) line(x, cz, 0.07, e - d - 0.2);
    for (const z of [d + 0.1, e - 0.1, cz]) line(hx, z, b - a - 0.2, 0.07);
    for (const s of [-1, 1]) {
      const z = s > 0 ? e : d;
      for (const q of [-1.8, 1.8]) line(hx + q, z - s * 2.2, 0.06, 4.4);
      line(hx, z - s * 4.4, 3.6, 0.06), add(M.trang, new THREE.RingGeometry(1.74, 1.8, 40, 1, s > 0 ? 0 : PI, PI), place(hx, 0.02, z - s * 4.4, -PI / 2));
      // Trụ, bảng, vòng, lưới
      const hz2 = s > 0 ? hz : d + (e - hz), board = hz2 + s * 0.46;
      tube(M.sat, hx, 0, z + s * 0.5, 0.08, 0.11, 3.1, { sides: 14 }), box(M.xanhNhua, hx, 0, z + s * 0.5, 0.34, 1.5, 0.34), wall(hx, 0, z + s * 0.5, 0.36, 3, 0.36), rod(M.sat, [hx, 3, z + s * 0.5], [hx, 3.05, board + s * 0.04], 0.05);
      box(M.trang, hx, 2.55, board, 1.8, 1.1, 0.05);
      for (const [y, h, w] of [[2.55, 0.05, 1.8], [3.6, 0.05, 1.8], [2.82, 0.04, 0.6], [3.22, 0.04, 0.6]]) box(M.do, hx, y, board - s * 0.03, w, h, 0.012);
      for (const q of [-0.88, 0.88]) box(M.do, hx + q, 2.55, board - s * 0.03, 0.05, 1.1, 0.012);
      for (const q of [-0.28, 0.28]) box(M.do, hx + q, 2.82, board - s * 0.03, 0.04, 0.44, 0.012);
      add(M.cam, new THREE.TorusGeometry(0.23, 0.016, 8, 28), place(hx, hy, hz2, PI / 2)), box(M.cam, hx, hy - 0.03, board - s * 0.13, 0.14, 0.05, 0.22);
      for (let i = 0; i < 14; i++) for (const t of [0.45, -0.45]) { const q = (i * PI) / 7; rod(M.trang, [hx + Math.cos(q) * 0.225, hy, hz2 + Math.sin(q) * 0.225], [hx + Math.cos(q + t) * 0.13, hy - 0.4, hz2 + Math.sin(q + t) * 0.13], 0.004, 3); }
      // Rào lưới sau rổ
      for (let i = 0; i <= 4; i++) rod(M.xanhLa, [a + ((b - a) * i) / 4, 0, z + s * 0.95], [a + ((b - a) * i) / 4, 3.4, z + s * 0.95], 0.035, 8);
      for (const y of [0.15, 1.8, 3.38]) rod(M.xanhLa, [a, y, z + s * 0.95], [b, y, z + s * 0.95], 0.022, 6);
      for (let x = a - 3; x < b; x += 0.42) for (const k of [1, -1]) { const p = k > 0 ? x : x + 3.2, q = k > 0 ? x + 3.2 : x, lo = Math.max(a, Math.min(p, q)), hi = Math.min(b, Math.max(p, q)), yOf = (v) => 0.15 + (Math.abs(v - p) / 3.2) * 3.2; if (hi - lo > 0.2) rod(M.xanhLa, [lo, yOf(lo), z + s * 0.95], [hi, yOf(hi), z + s * 0.95], 0.006, 3); }
      wall(hx, 0, z + s * 0.95, b - a, 3.4, 0.12);
    }
    // Khán đài hai bậc, bảng điểm, giỏ bóng
    for (const [i, x] of [1.95, 1.4].entries()) box(M.go, x, 0.3 + i * 0.35, 92.6, 0.5, 0.07, 4.4), [90.7, 92.6, 94.5].forEach((z) => box(M.sat, x, 0, z, 0.4, 0.3 + i * 0.35, 0.07));
    wall(1.7, 0, 92.6, 1.1, 0.95, 4.4);
    sign([["SÂN BÓNG RỔ", 1.2], ["Thua thì chê gió", 0.8]], 13.8, 1.75, 95.4, 3, 0.9, WEST_, { bg: "#c4573d", fg: "#fff3cf", lit: false });
    const kx = 3, kz = 99.4;
    for (const y of [0.06, 0.62]) for (const s of [-1, 1]) box(M.sat, kx, y, kz + s * 0.45, 0.6, 0.04, 0.04), box(M.sat, kx + s * 0.3, y, kz, 0.04, 0.04, 0.9);
    for (const s of [-1, 1]) for (const q of [-1, 1]) rod(M.sat, [kx + s * 0.3, 0, kz + q * 0.45], [kx + s * 0.3, 0.66, kz + q * 0.45], 0.02);
    for (const [p, y, q] of [[-0.13, 0.2, -0.3], [0.13, 0.2, -0.05], [-0.12, 0.2, 0.2], [0.1, 0.4, 0.25], [-0.05, 0.42, -0.12]]) ball(M.cam, kx + p, y, kz + q, 0.12), add(M.than, new THREE.TorusGeometry(0.121, 0.004, 5, 24), place(kx + p, y, kz + q, 0.4, p * 9));
    wall(kx, 0, kz, 0.66, 0.7, 0.96);
    thing("Ném bóng rổ, 15 phút", [kx, 0.05, kz], [0.9, 0.9, 1.2], "", "throwFree");
  }

  // ---------- Góc câu lạc bộ ----------

  function clubs() {
    const stall = (x, z, facing, name, sub, color) => {
      const F = H.frame(x, z, facing);
      for (const s of [-1, 1]) for (const d of [-0.9, 0.5]) F.rod(M.inox, [s * 1.2, 0, d], [s * 1.2, 2.25, d], 0.025);
      for (const s of [-1, 1]) F.box(cloth(color), 0, 2.36, -0.2 + s * 0.42, 2.7, 0.04, 0.94, { rx: s * 0.3 });
      F.sign([[name, 1.2], [sub, 0.7]], 0, 2.02, 0.56, 2.2, 0.42, { bg: color, fg: "#ffffff", lit: false });
      return F;
    };
    // Ghi ta: đàn dựng giá, thùng loa
    const A = stall(4.2, 114.4, NORTH, "CLB GHI TA", "ba hợp âm là đủ", "#7a4a8a");
    for (const [u, m] of [[-0.9, "#c98f3f"], [0.95, "#8a3f35"]]) guitar(A, u, 0.12, -0.6, gloss(m), 0.12);
    A.box(M.than, 0, 0, -0.55, 0.6, 0.55, 0.4, { solid: true }), stool(...[A.P(-0.35, 0, 0.3)].map((p) => [p[0], p[2]])[0], M.do);
    // Cờ: hai bàn
    const B = stall(8, 114.4, NORTH, "CLB CỜ", "đi rồi miễn lấy lại", "#1f5a4c"), [bx, , bz] = B.P(0, 0, -0.2);
    box(M.goSang, bx, 0.62, bz, 0.8, 0.05, 0.8), tube(M.goToi, bx, 0, bz, 0.06, 0.16, 0.62), wall(bx, 0, bz, 0.8, 0.7, 0.8);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) (i + j) % 2 && box(M.goToi, bx - 0.28 + i * 0.08, 0.671, bz - 0.28 + j * 0.08, 0.079, 0.002, 0.079);
    for (const [i, j, m] of [[0, 1, 0], [2, 1, 0], [3, 0, 0], [5, 2, 0], [6, 1, 0], [1, 6, 1], [3, 5, 1], [4, 7, 1], [6, 6, 1], [7, 5, 1]]) tube(m ? M.than : M.trang, bx - 0.28 + i * 0.08, 0.672, bz - 0.28 + j * 0.08, 0.012, 0.026, 0.09, { sides: 10 }), ball(m ? M.than : M.trang, bx - 0.28 + i * 0.08, 0.775, bz - 0.28 + j * 0.08, 0.018);
    stool(bx - 0.75, bz, M.xanhNhua), stool(bx + 0.75, bz, M.xanhNhua), thing("Đánh cờ với câu lạc bộ", [bx, 0.6, bz], [0.8, 0.4, 0.8], "clbco");
    // Vườn rau: ba luống, giàn bầu, hàng rào tre
    for (const [i, z] of [106.2, 108.1, 110].entries()) {
      box(M.goToi, 11.6, 0, z, 3.4, 0.24, 1), box(c("#5a3c28"), 11.6, 0.2, z, 3.24, 0.06, 0.86), wall(11.6, 0, z, 3.4, 0.6, 1);
      for (let k = 0; k < 9; k++) for (const s of [-0.22, 0.22]) for (let q = 0; q < 6; q++) kit.blade(dye("blade", [["#69a748", "#4f8f3c"], ["#8a3f5a", "#5c9a45"], ["#9fc25a", "#69a748"]][i][q % 2]), [10.15 + k * 0.36, 0.25, z + s], [Math.cos(q * 1.05 + k) * 0.8, 0.8, Math.sin(q * 1.05 + k) * 0.8], 0.2 + (k % 3) * 0.03, 0.12, 0.3);
      if (i === 1) for (let k = 0; k < 5; k++) ball(M.do, 10.4 + k * 0.6, 0.38, z + (k % 2 ? 0.16 : -0.14), 0.05);
      sign([[["RAU CẢI", "CÀ CHUA", "XÀ LÁCH"][i], 1]], 9.78, 0.42, z, 0.5, 0.16, WEST_, { bg: "#fdf6dc", fg: "#2f6b52", lit: false, frame: false });
    }
    sign([["VƯỜN RAU TRƯỜNG", 1.2], ["ăn được, xin hỏi trước", 0.7]], 13.8, 1.7, 108.1, 2.4, 0.66, WEST_, { bg: "#2f6b52", fg: "#ffffff", lit: false });
    tube(gloss("#3f86c9"), 9.4, 0, 111.6, 0.32, 0.28, 0.6, { sides: 22 }), tube(c("#2f6f9a"), 9.4, 0.5, 111.6, 0.29, 0.29, 0.02, { sides: 22 }), tube(M.tonXanh, 9.9, 0, 111.5, 0.12, 0.11, 0.22), rod(M.tonXanh, [9.98, 0.08, 111.5], [10.2, 0.26, 111.46], 0.02), wall(9.4, 0, 111.6, 0.64, 0.6, 0.64);
    thing("Tưới vườn rau", [11.6, 0.2, 108.1], [3.6, 0.6, 4.8], "vuonrau");
    // Bảng câu lạc bộ, máy bán nước, cột cờ dây
    const N = H.frame(1.6, 109.4, EAST_);
    N.box(cloth("#2f6b52"), 0, 0.85, 0, 2.2, 1.25, 0.07), N.wall(0, 0, 0, 2.3, 2, 0.2);
    for (const s of [-1, 1]) N.box(M.goToi, s * 1.12, 0, 0, 0.08, 2.2, 0.1);
    for (const y of [0.8, 2.08]) N.box(M.goToi, 0, y, 0, 2.3, 0.07, 0.1);
    [["TUYỂN THÀNH VIÊN", "#c4573d"], ["TÌM DÉP TRÁI", "#1f4f96"], ["ĐÊM NHẠC THỨ SÁU", "#7a4a8a"], ["BÁN GIÁO TRÌNH CŨ", "#2f6b52"]].forEach(([t, fg], i) => N.sign([[t, 1]], -0.55 + (i % 2) * 1.1, 1.76 - Math.floor(i / 2) * 0.56, 0.05, 0.9, 0.44, { bg: "#fdf6dc", fg, lit: false, frame: false, hand: true, tilt: (i % 2 ? 1 : -1) * 0.03 }));
    thing("Đọc bảng câu lạc bộ", [1.66, 0.8, 109.4], [0.2, 1.3, 2.2], "bangclb");
    const V = H.frame(1.6, 113.2, EAST_);
    V.box(M.do, 0, 0, 0, 0.95, 1.85, 0.7, { solid: true }), V.box(GLOWS("#dff3ff"), -0.12, 0.62, 0.352, 0.62, 1.05, 0.01), V.box(M.than, 0.35, 0.8, 0.352, 0.16, 0.6, 0.01), V.box(M.than, -0.1, 0.22, 0.352, 0.6, 0.2, 0.01);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) V.tube(H.WRAPS[(i * 2 + k) % H.WRAPS.length], -0.37 + k * 0.1, 0.66 + i * 0.25, 0.37, 0.034, 0.034, 0.15, { sides: 12 });
    V.sign([["NƯỚC MÁT", 1]], 0, 1.76, 0.36, 0.86, 0.14, { bg: "#ffffff", fg: "#c2353c", frame: false });
    thing("Mua lon nước 10K", [1.75, 0, 113.2], [0.8, 1.9, 1], "maynuoc");
    bench(5.4, 106.4), bench(5.4, 109.6), shadeTree(5.6, 108, 3.5, 1.7, true);
  }
  const round = (F, sides) => (Math.abs(Math.sin(F.facing)) > 0.5 ? { sides, rz: PI / 2 } : { sides, rx: PI / 2 }); // đĩa tròn áp vào mặt F
  function guitar(F, u, y, d, m, tilt = 0) {
    for (const [dy, r] of [[0.2, 0.19], [0.46, 0.145]]) F.tube(m, u, y + dy, d + dy * tilt, r, r, 0.09, round(F, 24));
    F.tube(M.than, u, y + 0.4, d + 0.05 + 0.4 * tilt, 0.055, 0.055, 0.012, round(F, 18)), F.box(M.goToi, u, y + 0.55, d + 0.04 + 0.7 * tilt, 0.05, 0.55, 0.03), F.box(M.than, u, y + 1.08, d + 0.03 + 0.9 * tilt, 0.09, 0.15, 0.03), F.box(M.goToi, u, y + 0.13, d + 0.055, 0.12, 0.03, 0.012);
  }

  // ---------- Phòng nhạc, ở cuối hành lang dãy lớp ----------

  function music() {
    const F = H.frame(9, 84.4, NORTH), top = 3.38;
    kit.shade = 0.98;
    // Vách tiêu âm, thảm
    for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) F.box(cloth(["#7a4a8a", "#9a6aac", "#5a3a6a"][(i + j) % 3]), -4.4 + i * 0.8, 1.5 + j * 0.56, 0.05, 0.74, 0.5, 0.08);
    F.box(cloth("#8a3f35"), 0, 0.008, 3, 6, 0.014, 3.4), F.box(cloth("#d9b56b"), 0, 0.012, 3, 5.6, 0.014, 3), F.box(cloth("#8a3f35"), 0, 0.016, 3, 5.4, 0.014, 2.8);
    // Đàn piano đứng: tám phím to, phím nào bấm cũng kêu
    F.box(M.goToi, 1.8, 0, 0.36, 1.7, 1.24, 0.42), F.box(M.goToi, 1.8, 0.62, 0.72, 1.7, 0.1, 0.42), F.box(M.go, 1.8, 1.24, 0.38, 1.8, 0.05, 0.5), F.wall(1.8, 0, 0.5, 1.7, 1.2, 0.8);
    for (const s of [-1, 1]) F.box(M.goToi, 1.8 + s * 0.8, 0, 0.84, 0.09, 0.64, 0.09), F.box(M.goToi, 1.8 + s * 0.8, 0.7, 0.72, 0.1, 0.12, 0.42);
    for (let i = 0; i < 8; i++) {
      const u = 1.8 + 0.63 - i * 0.18; // ngồi đàn thì nốt trầm nằm bên trái
      F.box(M.trang, u, 0.72, 0.75, 0.17, 0.035, 0.34), [0, 1, 3, 4, 5].includes(i) && F.box(M.than, u - 0.09, 0.755, 0.67, 0.085, 0.03, 0.2);
      const [x, , z] = F.P(u, 0, 0.8);
      thing("Bấm phím đàn", [x, 0.66, z], [0.18, 0.18, 0.4], String(i), "pianoKey");
    }
    F.box(M.giay, 1.8, 0.92, 0.6, 0.5, 0.3, 0.015, { rx: -0.2 }), F.box(M.goToi, 1.8, 0.4, 1.45, 0.8, 0.07, 0.34), [-1, 1].forEach((s) => F.box(M.goToi, 1.8 + s * 0.34, 0, 1.45, 0.06, 0.4, 0.3));
    // Dàn trống
    const [dx, , dz] = F.P(-2.4, 0, 1.5), red = gloss("#b8242c");
    add(red, new THREE.CylinderGeometry(0.34, 0.34, 0.42, 28), place(dx, 0.36, dz - 0.3, PI / 2)), add(M.trang, new THREE.CylinderGeometry(0.325, 0.325, 0.43, 28), place(dx, 0.36, dz - 0.3, PI / 2));
    for (const [p, y, q, r, h] of [[-0.5, 0.6, 0.12, 0.19, 0.16], [-0.18, 0.86, -0.22, 0.15, 0.2], [0.2, 0.86, -0.22, 0.17, 0.22], [0.6, 0.42, 0.12, 0.22, 0.36]]) tube(red, dx + p, y - h / 2, dz + q, r, r, h, { sides: 24 }), tube(M.trang, dx + p, y + h / 2, dz + q, r * 0.97, r * 0.97, 0.012, { sides: 24 }), rod(M.inox, [dx + p, 0, dz + q], [dx + p, y - h / 2, dz + q], 0.014, 6);
    for (const [p, q, y] of [[-0.78, -0.2, 1.1], [0.72, -0.35, 1.25]]) rod(M.inox, [dx + p, 0, dz + q], [dx + p, y, dz + q], 0.012, 6), tube(M.dong, dx + p, y, dz + q, 0.03, 0.24, 0.03, { sides: 28 });
    tube(M.than, dx, 0.42, dz + 0.6, 0.17, 0.17, 0.08, { sides: 20 }), tube(M.inox, dx, 0, dz + 0.6, 0.02, 0.02, 0.42), wall(dx, 0, dz, 1.7, 1, 1);
    thing("Gõ dàn trống", [dx, 0.3, dz], [1.7, 1.1, 1.1], "danttrong");
    // Ghi ta treo vách, micro, loa
    const L = H.frame(4.1, 81.4, EAST_);
    for (const [u, m] of [[-1.1, "#c98f3f"], [0, "#2f5f8a"], [1.1, "#8a3f35"]]) guitar(L, u, 1.1, 0.12, gloss(m));
    L.sign([["ĐÀN CHUNG", 1.1], ["đứt dây nào ghi tên dây đó", 0.7]], 0, 2.6, 0.04, 2, 0.42, { bg: "#7a4a8a", fg: "#ffffff", lit: false });
    rod(M.than, [8.2, 0, 81.3], [8.2, 1.42, 81.3], 0.014), tube(M.than, 8.2, 0.02, 81.3, 0.16, 0.18, 0.03), ball(M.inox, 8.2, 1.46, 81.3, 0.04);
    for (const u of [-4.3, 4.1]) F.box(M.than, u, 0, 0.42, 0.56, 1.1, 0.5, { solid: true }), [0.32, 0.78].forEach((y) => F.tube(M.xam, u, y, 0.68, 0.18, 0.18, 0.03, { sides: 22, rx: PI / 2 }));
    thing("Gảy ghi ta", [4.25, 1, 81.4], [0.4, 1.4, 3], "dan");
    const W = H.frame(13.7, 81.4, WEST_);
    W.sign([["LỊCH TẬP", 1.3], ["Thứ Ba: ban nhạc tập", 0.9], ["Thứ Tư: hàng xóm phàn nàn", 0.9], ["Thứ Năm: tập nhỏ hơn", 0.9]], 0, 1.8, 0.04, 2, 1.1, { bg: "#fdf6dc", fg: "#5a3a6a", lit: false });
    kit.shade = 1;
    for (const u of [-2.4, 2.4]) for (const d of [2, 4.6]) light(F, u, top, d);
    ROOMS.push({ x0: 4, x1: 14, z0: 78, z1: 84.6, lamp: [9, 3, 81.3] });
  }

  ground(), pond(), kit.flush();
  lab(), theatre(), kit.flush();
  court(), clubs(), kit.flush();
  music(), kit.flush();

  out.slide((k, w, h) => { (k.fillStyle = "#24413a"), k.fillRect(0, 0, w, h), Print.write(k, "Giảng đường lớn", w / 2, h * 0.42, w * 0.8, 90, { font: Print.HAND, weight: 700, color: "#fdf6dc", grow: 1 }), Print.write(k, "Xin tắt chuông. Vỗ tay thì cứ tự nhiên.", w / 2, h * 0.64, w * 0.8, 44, { font: Print.HAND, weight: 700, color: "#ffe08a", grow: 1 }); });
  out.screen((k, w, h) => { (k.fillStyle = "#1f4f96"), k.fillRect(0, 0, w, h), Print.write(k, "Máy của bạn", w / 2, h * 0.45, w * 0.8, 90, { font: Print.HAND, weight: 700, color: "#ffffff", grow: 1 }); });
  out.update = (dt, t) => {
    out.fed = Math.max(0, out.fed - dt);
    for (const f of fish) {
      // Được cho ăn thì cả bầy bơi lại gần đầu cầu
      f.near = (f.near ?? 0) + ((out.fed ? 1 : 0) - (f.near ?? 0)) * Math.min(1, dt * 1.6);
      const a = t * (0.35 + f.near * 0.8) * f.s + f.k, x = -9 + f.s * (3 - f.near * 1.5), z = 95.5 + Math.sin(f.k) * 1.8 * (1 - f.near) - f.near * 3.3, r = f.r * (1 - f.near * 0.45);
      f.g.position.set(x + Math.cos(a) * r, 0.075 + f.near * 0.02 * Math.sin(t * 6 + f.k), z + Math.sin(a) * r);
      f.g.rotation.y = -a + (f.s > 0 ? 0 : PI) + Math.sin(t * 5 + f.k) * 0.16;
    }
  };
  return out;
}
