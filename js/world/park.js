// Công viên bờ kênh, phía tây con hẻm: mỗi tháng có một sự kiện ở đây.
// Phần cố định (cây, ghế, cá chép, cổng chào) lúc nào cũng có. Gian hàng của từng tháng nằm trong nhóm riêng,
// tới tháng nào thì hiện nhóm đó (World.fair), tháng khác thì máy khỏi vẽ.

function buildPark(scene, { kit, sign, H, shop, room, bench, shadeTree, lampAt, flags, planter, mural }) {
  const { M, R, dye, makeBatch } = Scenery;
  const { box, tube, ball, rod, blade, leaves, wall, add, place } = kit;
  const PI = Math.PI, SOUTH = 0, NORTH = PI, EAST_ = PI / 2, WEST_ = -PI / 2;
  const { x0, x1, z1 } = PARK, cx = (x0 + x1) / 2, back = 2.25; // back: chỗ nền công viên giáp nền bờ kênh
  const things = [], fairs = {};
  const c = (color) => dye("matte", color), g = (color) => dye("gloss", color), cloth = (color) => dye("cloth", color);

  // ---------- Nền ----------

  function san() {
    const [mx, mz] = [cx, 4.7], tile = dye("paving", "#d9c8ae", 0.6), dark = c("#a87a5e"), light = c("#dccdb2");
    box(tile, cx, -0.204, (back + z1 + 0.3) / 2, x1 - x0 + 0.6, 0.2, z1 + 0.3 - back);
    // Hoa văn tròn giữa sân, mỗi vòng cao hơn vòng ngoài vài milimét để hai mặt không tranh nhau
    [[2.35, dark], [2.15, light], [1.3, dark], [1.16, light], [0.42, dark]].forEach(([r, m], i) => tube(m, mx, -0.004, mz, r, r, 0.008 + i * 0.004, { sides: 40 }));
    for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; box(dark, mx + Math.sin(a) * 1.72, 0, mz + Math.cos(a) * 1.72, 0.16, 0.014, 0.86, { ry: a }); }
    // Bồn cỏ hai góc sau, viền đá, có bụi hoa
    for (const [x, z, w, d] of [[x0 + 0.85, 8.1, 1.7, 1.6], [x1 - 0.75, 8.1, 1.5, 1.6]]) {
      box(c("#6f9a4c"), x, 0, z, w - 0.1, 0.1, d - 0.1);
      for (const s of [-1, 1]) box(M.beTong, x + s * (w / 2), 0, z, 0.1, 0.16, d + 0.1), box(M.beTong, x, 0, z + s * (d / 2), w - 0.1, 0.16, 0.1);
      for (let i = 0; i < 60; i++) { const u = x + R(w / 2 - 0.12, 0.12 - w / 2), v = z + R(d / 2 - 0.12, 0.12 - d / 2), a = i * 2.4; blade(dye("blade", i % 2 ? "#5c9a45" : "#8ab857"), [u, 0.09, v], [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5], 0.13 + (i % 4) * 0.03, 0.02, 0.2); }
      for (let i = 0; i < 14; i++) { const u = x + R(w / 2 - 0.2, 0.2 - w / 2), v = z + R(d / 2 - 0.2, 0.2 - d / 2); rod(c("#4d7a3a"), [u, 0.08, v], [u, 0.27, v], 0.007, 4), ball(c(["#e8566f", "#f5c542", "#ffffff"][i % 3]), u, 0.29, v, 0.036, 0.7), ball(c("#e0912c"), u, 0.312, v, 0.014); }
      wall(x, 0, z, w, 0.2, d);
    }
    shadeTree(x0 + 0.9, 7.9, 3.3, 1.6), shadeTree(x1 - 0.8, 7.9, 3.1, 1.5, true);
  }

  // ---------- Nhà quanh sân ----------

  function nha() {
    shop(x0 - 0.3, -16.7, z1, -1, 3, M.xanh, { k: 31, ground: "nha", win: "chop", roof: "ngoi", awn: "khong" });
    shop(-16.7, -11.9, z1, -1, 2, M.vang, { k: 32, room: room("todanpho", { floor: M.gachBong }), win: "vom", roof: "dauhoi", awn: "ngoi", kind: "hop", name: { name: "NHÀ VĂN HÓA XÓM", sub: "Văn phòng tổ dân phố hẻm 417", icon: "🏮", bg: "#a8242c", fg: "#ffe08a", hot: "#1f4f96", look: "dai" } });
    shop(-11.9, x1, z1, -1, 4, M.hong, { k: 33, ground: "sat", win: "lam", win2: "gach", roof: "santhuong", awn: "be" });
    // Vách nhà bên đông: cả mảng tường là tranh, phía trên có cửa sổ thật
    const F = H.frame(x1, (back + 0.75 + z1) / 2, WEST_), long = z1 - back - 0.75, mat = M.kem;
    F.box(mat, 0, 0, -0.35, long, 9.5, 0.7), F.wall(0, 0, -0.35, long, 9.5, 0.7);
    F.box(M.gachOp, 0, 0, 0.018, long, 0.5, 0.05), F.box(M.trangVoi, 0, 3.05, 0.05, long, 0.14, 0.16), F.box(M.trangVoi, 0, 9.4, 0.05, long + 0.1, 0.18, 0.34);
    for (const f of [1, 2]) for (const u of [-1.9, 0, 1.9]) H.WIN[f > 1 ? "khung" : "chop"](F, u, f * 3.1 + 1.08, f + u + 4, 1.9, M.xanh, mat);
    sign([], x1 - 0.03, 1.72, F.P(0.35, 0, 0)[2], 3.7, 2.1, WEST_, { bg: "transparent", lit: false, frame: false, art: (k, w, h) => mural(k, w, h, 1) });
    // Vách bên tây: tường thấp phủ dây leo, dán nội quy
    box(M.kem, x0 - 0.25, 0, (back + z1) / 2, 0.22, 2.3, z1 - back, { solid: true }), box(M.trangVoi, x0 - 0.25, 2.3, (back + z1) / 2, 0.32, 0.08, z1 - back);
    for (let i = 0; i < 9; i++) { const z = back + 0.4 + i * 0.75; leaves(M.la, x0 - 0.12, 2.34, z, 0.3, 0.26, 0.5, 30, 0.3), i % 2 || leaves(M.la, x0 - 0.08, 1.8, z, 0.08, 0.5, 0.26, 16, 0.24), i % 3 || leaves(M.hoaGiay, x0 - 0.06, 2.4, z, 0.3, 0.22, 0.4, 22, 0.24); }
    sign([["NỘI QUY CÔNG VIÊN", 1.2, "#c01f28"], ["1. Đừng xả rác", 0.9], ["2. Đừng hái hoa", 0.9], ["3. Có ai rủ làm giàu", 0.9], ["thì xem lại mục 1", 0.9]], x0 - 0.13, 1.42, 5.1, 1.15, 0.86, EAST_, { bg: "#fdfdf8", fg: "#1d2b28", lit: false, frame: false });
  }

  // ---------- Đồ đạc ----------

  function doDac() {
    bench(x1 - 0.42, 4.1, 1), bench(x1 - 0.42, 6, 1);
    planter(x0 + 0.35, 3.3, 1.5, true, 1);
    for (const [x, z] of [[-18.4, 2.45], [-10.2, 2.45]]) tube(M.sat, x, 0, z, 0.035, 0.06, 3.1, { sides: 10 }), ball(M.den1, x, 3.22, z, 0.16), box(M.sat, x, 3.02, z, 0.2, 0.05, 0.2), wall(x, 0, z, 0.2, 3, 0.2), lampAt.push([x, 3.22, z, 1.2, 6]);
    // Dây cờ và dây đèn giăng ngang sân
    flags([x0, 4.3, 3], [x1, 4.6, 8.4], 0.8, 30), flags([x0, 4.5, 8.4], [x1, 4.3, 3], 0.8, 30);
    for (const [a, b] of [[[-18.4, 3.1, 2.45], [-16.7, 4, z1 - 0.1]], [[-10.2, 3.1, 2.45], [-11.9, 4, z1 - 0.1]], [[-18.4, 3.1, 2.45], [-10.2, 3.1, 2.45]]]) {
      const at = (t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t - (i === 1 ? Math.sin(t * PI) * 0.42 : 0));
      for (let i = 0; i < 12; i++) rod(M.than, at(i / 12), at((i + 1) / 12), 0.006, 4), i && ball(M.den1, at(i / 12)[0], at(i / 12)[1] - 0.05, at(i / 12)[2], 0.038);
    }
    // Hồ cá chép chờ hóa rồng
    const [hx, hz] = [-13.6, -1.1], stone = M.beTong, gold = g("#e8782e"), fin = g("#f7b23a");
    tube(stone, hx, 0, hz, 0.98, 1.04, 0.36, { sides: 28 }), tube(M.trangVoi, hx, 0.36, hz, 1.06, 1.06, 0.06, { sides: 28 }), tube(g("#3f93a8"), hx, 0.42, hz, 0.88, 0.88, 0.012, { sides: 28 }), wall(hx, 0, hz, 1.9, 0.5, 1.9);
    tube(stone, hx, 0.4, hz, 0.2, 0.3, 0.42, { sides: 16 });
    const p = (t) => [hx - 0.34 + Math.sin(t * 2.6) * 0.42, 0.86 + t * 0.86, hz], fat = [0.1, 0.17, 0.2, 0.19, 0.15, 0.1, 0.06];
    fat.forEach((r, i) => add(gold, new THREE.SphereGeometry(r, 18, 14).scale(1, 1.15, 0.78), place(...p(1 - i / 6))));
    for (let i = 0; i < 6; i++) rod(gold, p(1 - i / 6), p(1 - (i + 1) / 6), (fat[i] + fat[i + 1]) * 0.44, 14);
    const [ax, ay] = p(1), [bx, by] = p(0);
    for (const s of [-1, 1]) ball(M.trang, ax + 0.02, ay + 0.03, hz + s * 0.075, 0.034), ball(M.than, ax + 0.025, ay + 0.034, hz + s * 0.1, 0.016), rod(fin, [ax - 0.05, ay + 0.02, hz + s * 0.04], [ax - 0.2, ay + 0.02, hz + s * 0.12], 0.007, 5);
    for (const s of [-1, 1]) add(fin, new THREE.ConeGeometry(0.13, 0.34, 3).scale(1, 1, 0.16), place(bx + s * 0.1, by - 0.02, hz, 0, 0, PI + s * 0.7)), add(fin, new THREE.ConeGeometry(0.09, 0.24, 3).scale(1, 1, 0.2), place(p(0.6)[0], p(0.6)[1], hz + s * 0.2, s * 1.9, 0, 0));
    for (let i = 0; i < 5; i++) { const a = (i * 2 * PI) / 5, q = (t) => [ax + Math.cos(a) * 0.72 * t, ay + 0.08 + 0.42 * t - 1.5 * t * t, hz + Math.sin(a) * 0.72 * t]; for (let k = 0; k < 6; k++) rod(M.kinh, q(k / 6), q((k + 1) / 6), 0.012, 5); }
    sign([["CÁ CHÉP HÓA RỒNG", 1.1], ["đang chờ duyệt hồ sơ", 0.8, "#ffffff"]], hx + 1.062, 0.2, hz, 0.86, 0.22, EAST_, { bg: "#1f4f96", fg: "#ffe08a", lit: false, frame: false });
    things.push({ label: "Ngắm cá chép", at: [hx, 0.4, hz], size: [1, 1.5, 1], arg: "cachep" });
    // Cổng chào bắc ngang lối vào từ con hẻm
    const gx = x1 - 0.45;
    for (const z of [1.55, -4.35]) box(M.gachDo, gx, 0, z, 0.36, 2.6, 0.36, { solid: true }), box(M.trangVoi, gx, 2.6, z, 0.46, 0.08, 0.46), ball(M.den1, gx, 3.42, z, 0.13), rod(M.sat, [gx, 2.68, z], [gx, 3.32, z], 0.03);
    box(M.sat, gx, 2.68, -1.4, 0.1, 0.62, 5.5), box(M.do, gx, 3.3, -1.4, 0.16, 0.06, 5.66);
    sign([["CÔNG VIÊN BỜ KÊNH", 1]], gx + 0.055, 2.99, -1.4, 5.3, 0.54, EAST_, { bg: "#2f6b52", fg: "#ffe9a8", lit: true, frame: false });
    sign([["VỀ NHỚ NGÓ LẠI", 1.1], ["có quên con chó nào không", 0.6, "#ffffff"]], gx - 0.055, 2.99, -1.4, 5.3, 0.54, WEST_, { bg: "#2f6b52", fg: "#ffe9a8", lit: true, frame: false });
  }

  // ---------- Gian hàng của từng tháng ----------

  // Hai chỗ dựng gian: tay trái và tay phải sân, mặt quay ra kênh. Người đứng bàn ở sau quầy
  const SPOT = { a: [-17.35, 6.5], b: [-11.75, 6.5] };
  // Chưa tới tháng thì chưa dựng, cho game mở lên nhanh
  const fair = (id, build) => (fairs[id] = () => (fairs[id] = set(build)));
  function set(build) {
    const group = new THREE.Group(), m = makeBatch(group), walls = [];
    scene.add(group);
    const put = (lines, x, y, z, w, h, facing, more = {}) => sign(lines, x, y, z, w, h, facing, { lit: false, frame: false, parent: group, ...more });
    const block = (x, z, w, d, h = 1) => walls.push(new THREE.Box3(new THREE.Vector3(x - w / 2, 0, z - d / 2), new THREE.Vector3(x + w / 2, h, z + d / 2)));
    // Rạp bạt sọc, quầy phủ khăn, bảng tên trên cao
    const stall = (spot, colors, name, { long = 2.6, note } = {}) => {
      const [x, z] = SPOT[spot], [a, b] = colors.map(cloth), n = 9, s = (long + 0.3) / n;
      m.box(a, x, 0.05, z, long, 0.76, 0.66), m.box(M.trangVoi, x, 0.81, z, long + 0.08, 0.04, 0.74);
      for (const u of [-1, 1]) for (const [d, h] of [[-0.55, 2.3], [1.25, 2.62]]) m.rod(M.inox, [x + (u * long) / 2, 0, z + d], [x + (u * long) / 2, h, z + d], 0.022), m.box(M.than, x + (u * long) / 2, 0, z + d, 0.14, 0.03, 0.14);
      for (let i = 0; i < n; i++) { const u = x - (long + 0.3) / 2 + (i + 0.5) * s, q = i % 2 ? a : b; m.box(q, u, 2.46, z + 0.35, s + 0.004, 0.018, 2.1, { rx: -0.17 }), m.add(q, new THREE.CircleGeometry(s / 2, 9, PI, PI), m.place(u, 2.28, z - 0.69, 0, PI)), m.box(q, u, 2.27, z - 0.68, s + 0.004, 0.05, 0.014); }
      put(name, x, 1.93, z - 0.6, long * 0.94, 0.46, NORTH, { bg: "#" + dark(colors[0]), fg: "#fff3cf" }), m.box(M.sat, x, 1.68, z - 0.56, long * 0.96, 0.5, 0.04);
      if (note) put(note, x, 0.44, z - 0.34, long * 0.72, 0.5, NORTH, { bg: "#fff6df", fg: "#9c2028" });
      block(x, z, long + 0.1, 0.76);
      return [x, 0.85, z];
    };
    build({ m, put, block, stall, group });
    m.flush();
    kit.solids.push(...walls);
    walls.forEach((w) => (w.up = w.max.y));
    return { group, walls };
  }
  const dark = (color) => new THREE.Color(color).multiplyScalar(0.72).getHexString();
  // Bảng tin đứng: chỗ dán thông báo thật, dùng làm manh mối
  function boardOn({ m, put, block }, x, z, lines, turn = NORTH, more = {}) {
    const s = Math.sin(turn), k = Math.cos(turn);
    m.box(M.goToi, x, 0.62, z, 1.26, 1.02, 0.06, { ry: turn });
    for (const e of [-1, 1]) m.box(M.goToi, x + e * 0.55 * k, 0, z - e * 0.55 * s, 0.08, 1.72, 0.08, { ry: turn });
    m.box(M.tonXanh, x, 1.7, z, 1.44, 0.05, 0.4, { ry: turn });
    put(lines, x + s * 0.036, 1.13, z + k * 0.036, 1.12, 0.88, turn, { bg: "#fdfdf8", fg: "#1d2b28", ...more });
    block(x, z, Math.abs(k) > 0.5 ? 1.3 : 0.4, Math.abs(k) > 0.5 ? 0.4 : 1.3, 1.7);
  }
  // Băng rôn hai mặt căng ngang lối vào sân, đứng ngoài bờ kênh hay trong sân đều đọc được
  const banner = ({ m, put, block }, lines, bg, fg = "#ffe9a8") => {
    for (const s of [-1, 1]) m.rod(M.goToi, [-14.4 + s * 2.06, 0, 1.95], [-14.4 + s * 2.06, 3.4, 1.95], 0.035), block(-14.4 + s * 2.06, 1.95, 0.14, 0.14, 2.6);
    m.box(cloth(bg), -14.4, 2.58, 1.95, 4.02, 0.8, 0.012);
    for (const [z, turn] of [[1.94, NORTH], [1.96, SOUTH]]) put(lines, -14.4, 2.98, z, 4, 0.78, turn, { bg, fg });
  };
  const papers = (m, [x, y, z], n = 5) => { for (let i = 0; i < n; i++) m.box(M.trang, x, y + i * 0.004, z, 0.21, 0.004, 0.29, { ry: 0.12 - i * 0.06 }); m.rod(g("#2f5fa8"), [x + 0.16, y + 0.012, z - 0.1], [x + 0.19, y + 0.012, z + 0.05], 0.006); };
  const balloons = (m, x, z, colors, y = 2.1) => colors.forEach((color, i) => { const a = i * 2.4, r = 0.1 + i * 0.045, u = x + Math.cos(a) * r, v = z + Math.sin(a) * r, h = y + (i % 3) * 0.17; m.add(g(color), new THREE.SphereGeometry(0.15, 18, 14).scale(1, 1.18, 1), m.place(u, h, v)), m.add(g(color), new THREE.ConeGeometry(0.022, 0.035, 8), m.place(u, h - 0.19, v)), m.rod(M.trang, [u, h - 0.2, v], [x, y - 1, z], 0.003, 4); });
  const guitar = (m, x, y, z, rz, color = "#c98642") => {
    const q = (u, v) => [x + u * Math.cos(rz) - v * Math.sin(rz), y + u * Math.sin(rz) + v * Math.cos(rz)], wood = g(color);
    for (const [v, r] of [[0, 0.2], [0.27, 0.15]]) m.add(wood, new THREE.CylinderGeometry(r, r, 0.09, 26), m.place(...q(0, v), z, PI / 2));
    m.add(M.than, new THREE.CylinderGeometry(0.055, 0.055, 0.093, 20), m.place(...q(0, 0.16), z, PI / 2)), m.box(M.goToi, ...q(0, -0.06), z - 0.05, 0.13, 0.03, 0.02, { rz });
    m.rod(M.goToi, [...q(0, 0.38), z - 0.03], [...q(0, 0.86), z - 0.03], 0.024, 8), m.rod(M.than, [...q(0, 0.86), z - 0.03], [...q(0, 0.99), z - 0.02], 0.034, 6);
    for (let i = -2; i <= 2; i++) m.rod(M.inox, [...q(i * 0.009, -0.05), z - 0.055], [...q(i * 0.007, 0.9), z - 0.056], 0.0012, 3);
  };

  function suKien() {
    // Tháng 9: ngày hội câu lạc bộ
    fair("t9", (f) => {
      const { m, stall } = f;
      banner(f, [["NGÀY HỘI CÂU LẠC BỘ", 1.2], ["tân sinh viên tới chơi", 0.7, "#ffffff"]], "#1f4f96");
      const [ax, y, az] = stall("a", ["#c33f61", "#fff6ef"], [["BÀN GHI DANH", 1.2], ["thẻ hội viên 200K", 0.7, "#ffffff"]], { note: [["KHÔNG ĐÓNG", 1], ["KHỎI VÔ", 1]] });
      papers(m, [ax - 0.7, y, az]), m.box(g("#c33f61"), ax + 0.75, y, az, 0.34, 0.24, 0.24), m.box(M.than, ax + 0.75, y + 0.24, az, 0.16, 0.004, 0.02);
      const [bx, , bz] = stall("b", ["#2f8f6b", "#f7f1e3"], [["CLB GUITAR", 1.2], ["ba hợp âm là đủ", 0.7, "#ffffff"]]);
      guitar(m, bx - 0.8, 1.06, bz, 0.12), guitar(m, bx + 0.85, 1.06, bz, -0.14, "#7a3a24"), papers(m, [bx + 0.1, y, bz]);
      balloons(m, ax - 1.5, az - 0.4, ["#e8566f", "#f5c542", "#3f93d8", "#48a35b", "#f3f1ea"]), balloons(m, bx + 1.5, bz - 0.4, ["#f5c542", "#48a35b", "#e8566f", "#3f93d8"]);
      boardOn(f, -14.4, 7.5, [["ĐOÀN TRƯỜNG", 0.9, "#1f4f96"], ["Ghi danh câu lạc bộ", 1], ["MIỄN PHÍ", 1.7, "#c01f28"], ["bàn thật có số bàn", 0.8]]);
    });
    // Tháng 10: hội chợ việc làm
    fair("t10", (f) => {
      const { m, stall } = f;
      banner(f, [["HỘI CHỢ VIỆC LÀM", 1.2], ["mang theo hồ sơ và nụ cười", 0.7, "#ffffff"]], "#3a4a5c");
      const [ax, y, az] = stall("a", ["#25405f", "#dfe6ee"], [["TẬP ĐOÀN TOÀN CẦU", 1.1], ["lương 15 triệu, bao ăn", 0.75, "#ffffff"]], { note: [["ĐI LÀM NGAY", 1.1], ["cọc áo 300K", 0.9]] });
      papers(m, [ax - 0.8, y, az], 9);
      for (let i = 0; i < 4; i++) m.box(cloth("#2f6ac0"), ax + 0.6, y + i * 0.05, az, 0.36, 0.045, 0.3);
      m.box(M.trang, ax + 0.6, y + 0.2, az - 0.1, 0.07, 0.002, 0.1, { ry: 0.3 });
      const [bx, , bz] = stall("b", ["#e0802c", "#fff3cf"], [["QUÁN CƠM CÔ ÚT", 1.1], ["tuyển người bưng bê", 0.75, "#ffffff"]]);
      for (let i = 0; i < 5; i++) m.tube(M.trang, bx - 0.8, y + i * 0.022, bz, 0.13, 0.08, 0.026, { sides: 22 });
      papers(m, [bx + 0.5, y, bz]);
      boardOn(f, -14.4, 7.5, [["DANH SÁCH GIAN HÀNG", 0.9, "#1f4f96"], ["1. Quán cơm Cô Út", 0.9], ["2. Tiệm 11/7", 0.9], ["3. Nhà sách Ông Sách", 0.9], ["hết danh sách", 0.8, "#c01f28"]]);
    });
    // Tháng 11: chợ đồ cũ
    fair("t11", (f) => {
      const { m, stall, block } = f;
      banner(f, [["CHỢ ĐỒ CŨ SINH VIÊN", 1.2], ["cũ người mới ta", 0.7, "#ffffff"]], "#6a4a86");
      const [ax, y, az] = stall("a", ["#8d5bb0", "#f4e6ff"], [["ĐỒ CŨ CỦA NHI", 1.2], ["đàn 900K, còn kêu", 0.75, "#ffffff"]]);
      guitar(m, ax - 0.8, 1.06, az, 0.1);
      for (let i = 0; i < 9; i++) m.box(c(["#c93a40", "#2f6ac0", "#eab63a", "#48a35b"][i % 4]), ax + 0.05 + i * 0.052, y, az, 0.042, 0.22 + (i % 3) * 0.03, 0.17);
      m.tube(M.vangTuoi, ax + 0.85, y, az, 0.07, 0.11, 0.05), m.rod(M.sat, [ax + 0.85, y + 0.05, az], [ax + 0.78, y + 0.36, az], 0.01), m.add(M.vangTuoi, new THREE.ConeGeometry(0.1, 0.13, 20, 1, true), m.place(ax + 0.72, y + 0.36, az, 0, 0, -0.9));
      const [bx, , bz] = stall("b", ["#2f6ac0", "#f7f1e3"], [["GIÀY ĐỦ ĐÔI", 1.2], ["thiếu thì bớt tiền", 0.75, "#ffffff"]]);
      for (let i = 0; i < 5; i++) for (const s of i === 3 ? [-1] : [-1, 1]) m.add(cloth(["#f3f1ea", "#25272a", "#c93a40", "#48a35b", "#eab63a"][i]), new THREE.CapsuleGeometry(0.045, 0.15, 6, 12).scale(1, 1, 0.8), m.place(bx - 0.95 + i * 0.46 + s * 0.06, y + 0.04, bz, PI / 2)), m.ball(cloth(["#f3f1ea", "#25272a", "#c93a40", "#48a35b", "#eab63a"][i]), bx - 0.95 + i * 0.46 + s * 0.06, y + 0.07, bz + 0.06, 0.05);
      for (const [x, h] of [[-15.6, 0.34], [-15.1, 0.26]]) m.box(M.giay ?? c("#b98a55"), x, 0, 7.7, 0.46, h, 0.4, { ry: x }), block(x, 7.7, 0.5, 0.46, h);
    });
    // Tháng 12: đêm nhạc quyên áo ấm
    fair("t12", (f) => {
      const { m, stall, block, put } = f;
      m.box(M.goToi, -14.4, 0, 7.9, 3.4, 0.34, 1.5), m.box(cloth("#a8242c"), -14.4, 0.34, 7.9, 3.4, 0.012, 1.5), block(-14.4, 7.9, 3.4, 1.5, 0.35);
      banner(f, [["ĐÊM NHẠC ÁO ẤM", 1.25], ["mỗi vé là một chiếc áo", 0.7, "#ffffff"]], "#1f5a4c");
      for (const s of [-1, 1]) { m.box(M.than, -14.4 + s * 1.35, 0.35, 8.1, 0.44, 0.86, 0.4); for (const [y, r] of [[0.56, 0.15], [0.94, 0.09]]) m.add(M.sat, new THREE.CylinderGeometry(r, r, 0.03, 22), m.place(-14.4 + s * 1.35, y, 7.9, PI / 2)); }
      m.rod(M.inox, [-14.4, 0.35, 7.6], [-14.4, 1.7, 7.6], 0.012), m.ball(M.than, -14.4, 1.74, 7.57, 0.045), guitar(m, -13.7, 0.62, 8.2, -0.12);
      // Cây thông treo đèn
      const tx = -14.4, tz = 4.7;
      m.tube(M.goToi, tx, 0, tz, 0.08, 0.1, 0.4), block(tx, tz, 0.9, 0.9, 1.6);
      for (let i = 0; i < 5; i++) m.add(c(i % 2 ? "#2f6b45" : "#37794f"), new THREE.ConeGeometry(0.82 - i * 0.14, 0.72, 18), m.place(tx, 0.66 + i * 0.38, tz));
      for (let i = 0; i < 44; i++) { const t = i / 44, a = t * 26, r = 0.8 * (1 - t) + 0.02; m.ball(i % 4 ? M.den1 : g(["#e8566f", "#3f93d8", "#f5c542"][i % 3]), tx + Math.cos(a) * r, 0.42 + t * 1.98, tz + Math.sin(a) * r, i % 4 ? 0.026 : 0.05); }
      m.add(M.den1, new THREE.OctahedronGeometry(0.13), m.place(tx, 2.62, tz));
      const [ax, y, az] = stall("a", ["#b8323a", "#fbf8ee"], [["BÁN VÉ", 1.3], ["50K một vé", 0.8, "#ffffff"]], { note: [["CÒN 12 VÉ", 1.1], ["lẹ lên", 0.8]] });
      papers(m, [ax - 0.6, y, az], 7), m.box(M.goSang, ax + 0.6, y, az, 0.32, 0.2, 0.22);
      const [bx, , bz] = stall("b", ["#3f7d62", "#f7f1e3"], [["ÁO ĐÃ QUYÊN", 1.2], ["ấm mà không cần đẹp", 0.75, "#ffffff"]]);
      for (let i = 0; i < 16; i++) m.box(cloth(["#d8453f", "#2f78c4", "#f0b93a", "#8d5bb0", "#e8e4d8"][(i * 3) % 5]), bx - 0.95 + (i % 4) * 0.62, y + Math.floor(i / 4) * 0.07, bz, 0.46, 0.065, 0.42);
      put([["NHÀ VĂN HÓA XÓM", 0.9, "#1f4f96"], ["Thủ quỹ đêm nhạc:", 0.9], ["Nguyễn Thị Hoa", 1.2, "#c01f28"], ["sao kê dán mỗi tối", 0.8]], -12.75, 1.42, 8.9, 0.92, 0.72, NORTH, { bg: "#fdfdf8", fg: "#1d2b28" });
    });
    // Tháng 1: bến vé Tết
    fair("t1", (f) => {
      const { m, stall, block } = f;
      banner(f, [["VỀ QUÊ ĂN TẾT", 1.25], ["mẹ nấu cơm rồi", 0.7, "#ffffff"]], "#b8242c");
      const [ax, y, az] = stall("a", ["#b8242c", "#ffd98a"], [["NHÀ XE XUÂN VỀ", 1.15], ["còn đúng 2 ghế", 0.8, "#ffffff"]], { note: [["VÉ TẾT", 1.2], ["350K lấy liền", 0.9]] });
      papers(m, [ax - 0.7, y, az], 6);
      const [bx, , bz] = stall("b", ["#1f5a8c", "#f7f1e3"], [["PHÒNG VÉ BẾN XE", 1.1], ["xếp hàng là có", 0.75, "#ffffff"]]);
      m.box(M.than, bx + 0.6, y, bz, 0.4, 0.28, 0.03), m.box(M.than, bx + 0.6, y, bz + 0.04, 0.2, 0.02, 0.16), papers(m, [bx - 0.4, y, bz]);
      // Hành lý với hai chậu mai, chậu quất
      for (const [x, z, w, h, color] of [[-15.6, 3.2, 0.5, 0.66, "#2f6ac0"], [-15.1, 3.5, 0.42, 0.5, "#c93a40"], [-13.2, 3.1, 0.62, 0.36, "#b98a55"]]) m.box(g(color), x, 0.05, z, w, h, 0.28, { ry: x * 3 }), m.rod(M.than, [x - 0.1, h, z], [x + 0.1, h + 0.12, z], 0.012), block(x, z, w, 0.36, h);
      for (const x of [-15.7, -13.1]) {
        m.tube(g("#8d2f24"), x, 0, 7.9, 0.3, 0.22, 0.42, { sides: 22 }), m.rod(M.voCay, [x, 0.4, 7.9], [x + 0.06, 1.1, 7.9], 0.03), block(x, 7.9, 0.6, 0.6, 1.4);
        for (let i = 0; i < 9; i++) { const a = i * 2.4, h = 0.75 + (i % 4) * 0.22, u = x + Math.cos(a) * 0.42, v = 7.9 + Math.sin(a) * 0.36; m.rod(M.voCay, [x + 0.03, h - 0.12, 7.9], [u, h + 0.3, v], 0.012, 5); for (let k = 0; k < 7; k++) m.ball(c(x < -15 ? "#ffd23f" : "#f29a2e"), x + (u - x) * (0.4 + k * 0.1), h + k * 0.055, 7.9 + (v - 7.9) * (0.4 + k * 0.1), x < -15 ? 0.04 : 0.05, 0.8); }
      }
    });
    // Tháng 2: hội xuân
    fair("t2", (f) => {
      const { m, stall, block, put } = f;
      banner(f, [["HỘI XUÂN XÓM TRỌ", 1.25], ["thua thì cười, thắng thì khao", 0.7, "#ffffff"]], "#c2353c");
      const [ax, y, az] = stall("a", ["#d8453f", "#ffd23f"], [["NÉM VÒNG TRÚNG VỊT", 1.1], ["20K ba vòng", 0.8, "#ffffff"]]);
      for (let i = 0; i < 3; i++) m.add(g(["#2f6ac0", "#48a35b", "#eab63a"][i]), new THREE.TorusGeometry(0.11, 0.013, 8, 26), m.place(ax - 0.7 + i * 0.13, y + 0.02 + i * 0.02, az, PI / 2));
      // Bầy vịt nhựa trong thau
      m.tube(g("#3f93d8"), ax + 0.45, y, az, 0.42, 0.36, 0.12, { sides: 26 }), m.tube(g("#7cc4dd"), ax + 0.45, y + 0.1, az, 0.39, 0.39, 0.022, { sides: 26 });
      for (let i = 0; i < 5; i++) { const a = i * 1.26, u = ax + 0.45 + Math.cos(a) * 0.23, v = az + Math.sin(a) * 0.23; m.add(g("#ffd23f"), new THREE.SphereGeometry(0.07, 14, 10).scale(1.25, 0.8, 1), m.place(u, y + 0.16, v, 0, -a)), m.ball(g("#ffd23f"), u + 0.03, y + 0.25, v, 0.045), m.box(M.cam, u + 0.075, y + 0.235, v, 0.03, 0.012, 0.024); }
      const [bx, , bz] = stall("b", ["#48a35b", "#fff3cf"], [["BÁNH CHƯNG CÔ ÚT", 1.1], ["mua hai tặng cái lạt", 0.75, "#ffffff"]]);
      for (let i = 0; i < 6; i++) { const u = bx - 0.8 + (i % 3) * 0.32, v = y + Math.floor(i / 3) * 0.13; m.box(c("#4c7d3c"), u, v, bz, 0.28, 0.12, 0.28), m.box(c("#e4d4a0"), u, v - 0.001, bz, 0.285, 0.123, 0.014), m.box(c("#e4d4a0"), u, v - 0.001, bz, 0.014, 0.123, 0.285); }
      for (let i = 0; i < 6; i++) { const x = -16.9 + i, z = 3.7; if (i === 0 || i === 5) m.rod(M.goToi, [x + (i ? 0.7 : -0.7), 0, z], [x + (i ? 0.7 : -0.7), 2.9, z], 0.03), block(x + (i ? 0.7 : -0.7), z, 0.1, 0.1, 2.5); m.rod(M.than, [x, 2.86, z], [x, 2.6, z], 0.004, 4), m.add(g(i % 2 ? "#f0b93a" : "#d8453f"), new THREE.SphereGeometry(0.17, 18, 12).scale(1, 0.86, 1), m.place(x, 2.46, z)), m.box(M.vangTuoi, x, 2.58, z, 0.1, 0.03, 0.1), m.rod(M.do, [x, 2.32, z], [x, 2.14, z], 0.012, 5); }
      m.rod(M.than, [-17.6, 2.88, 3.7], [-11.2, 2.88, 3.7], 0.006, 4);
      put([["GIẤY PHÉP GIAN HÀNG", 0.95, "#1f4f96"], ["Tên: Tám Màu", 1.1], ["em song sinh của Bảy Màu", 0.8], ["ĐÃ XÁC MINH", 1.2, "#c01f28"]], ax + 1.62, 1.3, az - 0.1, 0.56, 0.44, NORTH, { bg: "#fdfdf8", fg: "#1d2b28" }), m.rod(M.inox, [ax + 1.62, 0, az - 0.06], [ax + 1.62, 1.5, az - 0.06], 0.016), m.box(M.than, ax + 1.62, 0, az - 0.06, 0.3, 0.03, 0.3);
    });
    // Tháng 3: hội thảo sức khỏe tặng trứng
    fair("t3", (f) => {
      const { m, stall, block } = f;
      banner(f, [["HỘI THẢO SỐNG KHỎE", 1.2], ["tới là có trứng", 0.75, "#ffffff"]], "#2a6f7a");
      const [ax, y, az] = stall("a", ["#2a6f7a", "#eaf6f6"], [["MÁY CHỮA 99 BỆNH", 1.1], ["bệnh thứ 100 trả thêm", 0.7, "#ffffff"]], { note: [["ĐẶT CỌC 500K", 1.1], ["trả góp cả đời", 0.8]] });
      // Cái máy: thực ra là đai mát xa cổ gắn đèn nháy
      m.box(g("#e9eef0"), ax, y, az, 0.62, 0.34, 0.36), m.box(M.than, ax, y + 0.13, az - 0.182, 0.36, 0.15, 0.01), m.add(g("#7f8c98"), new THREE.TorusGeometry(0.15, 0.045, 12, 26, PI * 1.4), m.place(ax, y + 0.5, az, 0, 0, -0.62));
      for (let i = 0; i < 6; i++) m.ball(i % 2 ? M.den1 : g("#e8566f"), ax - 0.25 + i * 0.1, y + 0.06, az - 0.185, 0.018);
      for (const u of [-0.95, 0.95]) for (let i = 0; i < 12; i++) m.ball(c(i % 5 ? "#e8c9a4" : "#f4ece0"), ax + u - 0.11 + (i % 4) * 0.075, y + 0.04 + Math.floor(i / 8) * 0.05, az - 0.06 + (Math.floor(i / 4) % 2) * 0.09, 0.036, 1.2);
      for (let i = 0; i < 8; i++) { const x = -15.9 + (i % 4) * 0.95, z = 3.1 + Math.floor(i / 4) * 0.95; m.box(M.xanhNhua, x, 0.4, z, 0.38, 0.03, 0.36), m.box(M.xanhNhua, x, 0.42, z - 0.18, 0.38, 0.36, 0.03); for (const a of [-1, 1]) for (const b of [-1, 1]) m.rod(M.xanhNhua, [x + a * 0.16, 0, z + b * 0.15], [x + a * 0.16, 0.41, z + b * 0.15], 0.014, 6); block(x, z, 0.36, 0.36, 0.42); }
      const [bx, , bz] = stall("b", ["#48a35b", "#f7f1e3"], [["ĐO HUYẾT ÁP", 1.2], ["trạm y tế phường, miễn phí", 0.7, "#ffffff"]]);
      m.box(M.trang, bx, y, bz, 0.3, 0.2, 0.22), m.box(M.do, bx, y + 0.08, bz - 0.112, 0.1, 0.03, 0.004), m.box(M.do, bx, y + 0.045, bz - 0.112, 0.03, 0.1, 0.004), papers(m, [bx - 0.6, y, bz]);
    });
    // Tháng 4: thùng quyên góp
    fair("t4", (f) => {
      const { m, stall } = f;
      banner(f, [["GÓP SÁCH CHO TRƯỜNG LŨ", 1.1], ["cuốn nào cũng quý, trừ sách nợ", 0.7, "#ffffff"]], "#2f6ac0");
      const [ax, y, az] = stall("a", ["#2f6ac0", "#eef4fb"], [["ĐỘI TÌNH NGUYỆN", 1.15], ["góp tiền mua sách", 0.75, "#ffffff"]]);
      m.box(M.kinh, ax, y, az, 0.42, 0.4, 0.32), m.box(M.do, ax, y + 0.4, az, 0.46, 0.04, 0.36), m.box(M.than, ax, y + 0.441, az, 0.18, 0.002, 0.02);
      for (let i = 0; i < 9; i++) m.box(c(["#7fb08a", "#d9a08a", "#8fb2cf"][i % 3]), ax - 0.1 + (i % 3) * 0.09, y + 0.02 + i * 0.014, az - 0.04 + (i % 2) * 0.07, 0.15, 0.006, 0.07, { ry: i });
      papers(m, [ax - 0.75, y, az]);
      const [bx, , bz] = stall("b", ["#e0a02c", "#fff6df"], [["SÁCH ĐÃ GÓP", 1.2], ["1 204 cuốn", 0.8, "#ffffff"]]);
      for (let i = 0; i < 34; i++) m.box(c(["#c93a40", "#2f6ac0", "#eab63a", "#48a35b", "#8d5bb0"][(i * 3) % 5]), bx - 0.95 + (i % 5) * 0.46, y + Math.floor(i / 5) * 0.045, bz + ((i * 7) % 3) * 0.02, 0.34, 0.042, 0.24, { ry: ((i * 5) % 7) * 0.05 });
      boardOn(f, -14.4, 7.5, [["BẢNG TIN PHƯỜNG", 0.95, "#1f4f96"], ["Đội tình nguyện trường", 0.85], ["quyên tới 20/4", 1.1, "#c01f28"], ["sao kê dán thứ sáu", 0.85]]);
    });
    // Tháng 5: lễ chia tay
    fair("t5", (f) => {
      const { m, stall, block } = f;
      m.box(M.goToi, -14.4, 0, 7.9, 3.4, 0.34, 1.5), m.box(cloth("#1f4f96"), -14.4, 0.34, 7.9, 3.4, 0.012, 1.5), block(-14.4, 7.9, 3.4, 1.5, 0.35);
      banner(f, [["TẠM BIỆT NĂM NHẤT", 1.25], ["hẹn gặp ở lớp học lại", 0.7, "#ffffff"]], "#8a3f8d");
      const [ax, y, az] = stall("a", ["#3a2f5c", "#efe6ff"], [["LUYỆN THI THẦN TỐC", 1.1], ["đề trúng 100 phần trăm", 0.7, "#ffffff"]], { note: [["ĐỀ THI MẬT", 1.2], ["500K, đừng kể ai", 0.8]] });
      for (let i = 0; i < 6; i++) m.box(c("#d2a866"), ax - 0.75 + (i % 3) * 0.32, y + Math.floor(i / 3) * 0.014, az, 0.26, 0.012, 0.34, { ry: i * 0.2 });
      m.box(M.do, ax + 0.62, y, az, 0.16, 0.12, 0.16), papers(m, [ax + 0.2, y, az], 4);
      const [bx, , bz] = stall("b", ["#e2607f", "#fff6ef"], [["CHỤP HÌNH KỶ NIỆM", 1.1], ["cười lên cái coi", 0.75, "#ffffff"]]);
      for (const a of [0, 2.1, 4.2]) m.rod(M.than, [bx, 1.42, bz - 0.9], [bx + Math.cos(a) * 0.3, 0, bz - 0.9 + Math.sin(a) * 0.3], 0.012);
      m.box(M.than, bx, 1.42, bz - 0.9, 0.17, 0.12, 0.09), m.add(M.sat, new THREE.CylinderGeometry(0.045, 0.05, 0.09, 20), m.place(bx, 1.48, bz - 0.98, PI / 2)), block(bx, bz - 0.9, 0.4, 0.4, 1.4);
      balloons(m, ax - 1.5, az - 0.4, ["#8d5bb0", "#e8566f", "#f5c542", "#3f93d8"]), balloons(m, bx + 1.5, bz - 0.4, ["#e8566f", "#8d5bb0", "#f3f1ea", "#f5c542"]);
      boardOn(f, -17.9, 2.95, [["PHÒNG ĐÀO TẠO", 0.95, "#1f4f96"], ["Lịch thi môn Mạng", 0.95], ["THI VẤN ĐÁP", 1.4, "#c01f28"], ["không có đề giấy", 0.9]], SOUTH);
    });
  }

  san(), nha(), doDac();
  kit.flush();
  suKien();
  return { things, fairs };
}
