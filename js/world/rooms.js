// Ruột của mấy căn nhà trên phố: vách, trần, sàn, cửa mở sẵn, rồi tới đồ đạc riêng của từng tiệm. Căn nào cũng bước vô được.
// houses.js dựng cái vỏ (tầng trên, mái, bảng hiệu), chỗ này lo tầng trệt. Bấm vô món gì thì chuyện xảy ra nằm bên toys.js.

const ROOMS = []; // phòng nào đi vào được: x0, x1, z0, z1, và chỗ treo đèn. Trường học cũng thêm phòng của mình vào đây
const roomAt = (x, z) => ROOMS.find((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);

function makeRooms(kit, sign, H, { scene, plant, stool, things }) {
  const { M, R, dye, paint, makeBatch } = Scenery;
  const PI = Math.PI, G = 3;
  H.LIGHT = dye(new THREE.MeshBasicMaterial({ color: "#ffffff" })), H.CEIL = dye(new THREE.MeshBasicMaterial({ color: "#d9dcd6" }));
  const CLEAR = dye(new THREE.MeshStandardMaterial({ color: "#e4f3f3", roughness: 0.05, transparent: true, opacity: 0.12, envMapIntensity: 0.9, depthWrite: false }));
  const lit = new THREE.MeshBasicMaterial({ vertexColors: true }), SCREEN = (c) => dye(lit, c); // màn hình, đèn viền: tự sáng, không cần đèn chiếu
  H.plantIn = (x, z, s = 1.1, kind = "dai") => plant(x, z, s, kind);
  const c = (color) => dye("matte", color), gloss = (color) => dye("gloss", color), cloth = (color) => dye("cloth", color);
  const spin = [];

  // Chân vách cao ngang hông với mặt trần, mỗi tiệm một kiểu: ốp gạch, ván gỗ, sơn hai màu có chỉ, nan dọc.
  // Lớp nền mỏng hơn chỗ treo đồ (0.01) nên ổ cắm, cân, kệ vẫn nằm ngoài
  const WAIN = {
    toc: ["gach", "#dba0b6"], khoa: ["son", "#8fae9a"], quan: ["gach", "#c9a07c"], trasua: ["nan", "#f2b3cd"], banh: ["go", "#ffe3bd"], congan: ["son", "#86a891"],
    photo: ["son", "#8fb0d4"], net: ["nan", "#454c70"], kem: ["gach", "#f0aebf"], taphoa: ["gach", "#8fc4ad"], todanpho: ["son", "#7db39c"],
    nhathuoc: ["gach", "#a4d6bd"], suadt: ["nan", "#7f97c2"], buucuc: ["go", "#ffd9a8"], nganhang: ["nan", "#e59ab4"], phongkham: ["gach", "#8fd3c8"], rap: ["nan", "#6b2f3c"], vetau: ["go", "#d9a878"], nhatro: ["go", "#ffe3bd"],
    sach: ["go", "#e0b98a"], vangma: ["son", "#d98a6a"], diennuoc: ["son", "#8fb0c4"],
    giatui: ["gach", "#8fc8dc"], dochoi: ["nan", "#f2c14e"], gym: ["son", "#c9655a"], camdo: ["go", "#c99a6a"], cayhoa: ["gach", "#9ccb9a"], xedap: ["son", "#7fa6c9"], thucung: ["gach", "#f0b98a"], benxe: ["son", "#e0a06a"],
    quanly: ["son", "#8fb59a"], sanhcu: ["nan", "#5f6b80"], phongkenh: ["go", "#dfb98c"], phongktx: ["son", "#8fb59a"], phongchungcu: ["nan", "#d9cbb4"],
  };
  function dado(F, u0, u1, D, [look, color], high) {
    const PI2 = PI / 2;
    dadoWall(H.frame(...pt(F, u0 + 0.23, -D / 2), F.facing + PI2), D - 0.44, look, color, high), dadoWall(H.frame(...pt(F, u1 - 0.23, -D / 2), F.facing - PI2), D - 0.44, look, color, high), dadoWall(H.frame(...pt(F, (u0 + u1) / 2, -D + 0.23), F.facing), u1 - u0 - 0.46, look, color, high);
    ceiling(F, u0, u1, D, G - 0.07, look === "go");
  }
  // Ốp chân một bức vách. Q là mặt vách, long là bề dài. Trường học cũng dùng
  function dadoWall(Q, long, look, color, high = 1.02) {
    const skin = look === "gach" ? dye("wallTile", color, 0.42) : look === "go" ? dye("wood", color, 0.9) : look === "nan" ? cloth(color) : dye("smooth", color, 3), cap = look === "go" ? M.go : look === "nan" ? M.goSang : M.trang;
    Q.box(skin, 0, 0.1, 0.003, long, high - 0.1, 0.008), Q.box(cap, 0, high, 0.014, long, 0.045, 0.034), Q.box(cap, 0, high - 0.022, 0.008, long, 0.022, 0.02);
      const n = Math.max(2, Math.round(long / 0.78)), s = long / n;
      if (look === "gach") Q.box(gloss(new THREE.Color(color).multiplyScalar(0.55).getStyle()), 0, high - 0.1, 0.005, long, 0.05, 0.012);
      if (look === "go") { Q.box(skin, 0, high - 0.13, 0.008, long, 0.1, 0.02), Q.box(skin, 0, 0.12, 0.008, long, 0.12, 0.02); for (let i = 0; i <= n; i++) Q.box(skin, -long / 2 + i * s + (i ? (i === n ? -0.035 : 0) : 0.035), 0.2, 0.008, 0.07, high - 0.3, 0.02); }
      if (look === "son") for (let i = 0; i < n; i++) { const u = -long / 2 + (i + 0.5) * s, a = s / 2 - 0.09; for (const e of [-1, 1]) Q.box(M.trang, u + e * a, 0.24, 0.007, 0.016, high - 0.4, 0.012), Q.box(M.trang, u, e < 0 ? 0.24 : high - 0.176, 0.007, a * 2, 0.016, 0.012); }
      if (look === "nan") for (let i = 0, k = Math.round(long / 0.1); i < k; i++) Q.box(skin, -long / 2 + ((i + 0.5) * long) / k, 0.12, 0.01, 0.056, high - 0.14, 0.02);
  }
  // Mặt trần: đòn tay gỗ, hoặc trần thả từng ô. y là mặt dưới của trần
  function ceiling(F, u0, u1, D, y, beams) {
    const inner = u1 - u0, mid = (u0 + u1) / 2, grid = SCREEN("#b9bdb6");
    if (beams) for (let i = 0, k = Math.round(D / 1.15); i <= k; i++) F.box(M.go, mid, y - 0.1, -0.36 - ((D - 0.72) * i) / k, inner - 0.46, 0.1, 0.1);
    else {
      for (let i = 1, k = Math.round(inner / 0.9); i < k; i++) F.box(grid, u0 + (inner * i) / k, y - 0.006, -D / 2, 0.022, 0.008, D - 0.5);
      for (let i = 1, k = Math.round(D / 0.9); i < k; i++) F.box(grid, mid, y - 0.006, (-D * i) / k, inner - 0.5, 0.008, 0.022);
    }
  }

  H.dado = dadoWall, H.ceiling = ceiling;

  // Khung tọa độ F giống bên houses.js: u là qua phải, y là lên cao, d âm là đi vô trong nhà
  function shell(F, w, depth, mat, k, { lining = M.kemTrong, floor = M.gach, front = "kinh", trim = M.trang, u0 = -w / 2, u1 = w / 2, door = 0, gap = 1.5, skirt = M.go, wain }) {
    const D = depth, [ax, , az] = F.P(u0, 0, 0), [bx, , bz] = F.P(u1, 0, -D), mid = (u0 + u1) / 2, inner = u1 - u0;
    kit.shade = 1.45;
    F.box(floor, 0, -0.1, -D / 2, w, 0.107, D), F.box(H.CEIL, 0, G - 0.07, -D / 2, w, 0.05, D);
    for (const [u, s] of [[-w / 2 + 0.1, 1], [w / 2 - 0.1, -1]]) F.box(mat, u, 0, -D / 2, 0.2, G, D);
    F.box(mat, 0, 0, -D + 0.1, w, G, 0.2);
    for (const [u, s] of [[u0, 1], [u1, -1]]) F.box(lining, u + s * 0.215, 0, -D / 2, 0.03, G, D - 0.36), F.box(skirt, u + s * 0.235, 0, -D / 2, 0.02, 0.12, D - 0.4), F.wall(u + s * 0.1, 0, -D / 2, 0.24, G, D);
    F.box(lining, mid, 0, -D + 0.215, inner - 0.4, G, 0.03), F.box(skirt, mid, 0, -D + 0.235, inner - 0.44, 0.12, 0.02), F.wall(0, 0, -D + 0.1, w, G, 0.24);
    kit.shade = 1;
    // Mặt tiền: kính có cửa mở, hay cửa cuốn kéo lên hết
    F.box(mat, 0, 2.42, -0.1, w, G - 2.42, 0.2);
    if (front === "kinh") {
      const side = (a, b) => {
        if (b - a < 0.2) return;
        const n = Math.max(1, Math.round((b - a) / 1.15)), s = (b - a) / n;
        F.box(k % 2 ? M.gachTrang : M.go, (a + b) / 2, 0, -0.08, b - a, 0.46, 0.14), F.box(trim, (a + b) / 2, 0.46, -0.08, b - a, 0.05, 0.2), F.box(CLEAR, (a + b) / 2, 0.5, -0.08, b - a, 1.9, 0.03);
        for (let i = 0; i <= n; i++) F.box(trim, a + i * s, 0, -0.08, 0.07, 2.42, 0.12);
        F.wall((a + b) / 2, 0, -0.08, b - a, 2.4, 0.2);
      };
      side(-w / 2 + 0.2, door - gap / 2), side(door + gap / 2, w / 2 - 0.2);
      F.box(trim, 0, 2.36, -0.08, w - 0.3, 0.09, 0.14);
      // Cánh cửa lùa, kéo qua nằm sau tấm kính bên cạnh
      const e = door + gap / 2;
      F.box(CLEAR, e + gap * 0.44, 0.06, -0.2, gap * 0.86, 2.26, 0.03);
      for (const t of [0.04, 0.84]) F.box(trim, e + gap * t, 0.03, -0.2, 0.06, 2.3, 0.05);
      F.rod(M.inox, [e + 0.12, 0.85, -0.15], [e + 0.12, 1.45, -0.15], 0.016);
      F.box(cloth(["#a8433c", "#2f6b52", "#3a5f8f", "#8a5a34"][k % 4]), door, 0.003, 0.5, gap * 0.8, 0.02, 0.6);
    } else if (front === "nha") { // phòng trọ: tường kín, một cửa gỗ mở vô trong, một cửa sổ có song
      for (const [a, b] of [[-w / 2, door - gap / 2], [door + gap / 2, w / 2]]) F.box(mat, (a + b) / 2, 0, -0.1, b - a, 2.42, 0.2), F.wall((a + b) / 2, 0, -0.11, b - a, 2.4, 0.24), F.box(lining, (Math.max(a, u0 + 0.2) + Math.min(b, u1 - 0.2)) / 2, 0, -0.215, Math.max(0.02, Math.min(b, u1 - 0.2) - Math.max(a, u0 + 0.2)), G - 0.1, 0.03);
      F.box(mat, door, 2.16, -0.1, gap, 0.27, 0.2), F.box(lining, door, 2.16, -0.215, gap, G - 2.26, 0.03);
      for (const s of [-1, 1]) F.box(trim, door + s * gap / 2, 0, -0.1, 0.06, 2.18, 0.27); F.box(trim, door, 2.14, -0.1, gap + 0.06, 0.06, 0.27);
      const e = door + gap / 2 + 0.035; // cánh cửa mở nép sát vách
      F.box(M.cuaNau, e, 0.02, -0.24 - gap / 2, 0.045, 2.1, gap - 0.06), F.rod(M.inox, [e - 0.03, 1, -0.2 - gap * 0.86], [e - 0.1, 1, -0.2 - gap * 0.86], 0.012, 8), F.rod(M.inox, [e - 0.1, 1, -0.2 - gap * 0.86], [e - 0.1, 1, -0.2 - gap * 0.72], 0.012, 8), F.wall(e, 0, -0.24 - gap / 2, 0.06, 2.1, gap - 0.06);
      const m = (door - gap / 2 - w / 2) / 2 - 0.1; // cửa sổ nằm cao, vì phía trong ngay dưới nó là bếp với kệ gia vị của bạn
      F.box(H.pane(k), m, 1.7, 0.005, 1.3, 0.62, 0.02); for (const s of [-1, 1]) F.box(trim, m + s * 0.68, 1.66, 0.02, 0.07, 0.7, 0.07); F.box(trim, m, 2.3, 0.02, 1.43, 0.07, 0.07), F.box(M.beTong, m, 1.6, 0.06, 1.56, 0.07, 0.18); for (let i = 0; i < 8; i++) F.rod(M.trang, [m - 0.56 + i * 0.16, 1.67, 0.045], [m - 0.56 + i * 0.16, 2.3, 0.045], 0.01, 6);
      { // mặt trong: cửa sổ có rèm vén, chân vách ốp cho liền với ba vách kia
        const end = door - gap / 2 - 0.04, Q = H.frame(...pt(F, m, -0.23), F.facing + PI), hem = cloth(["#e8a266", "#7fa6c9", "#9ccb9a", "#d98aa0"][k % 4]);
        if (wain) dadoWall(H.frame(...pt(F, (u0 + 0.23 + end) / 2, -0.23), F.facing + PI), end - u0 - 0.23, ...wain, 0.84);
        Q.box(H.pane(k), 0, 1.7, 0.008, 1.3, 0.62, 0.02); for (const s of [-1, 1]) Q.box(trim, s * 0.68, 1.66, 0.02, 0.07, 0.7, 0.06); Q.box(trim, 0, 2.3, 0.02, 1.43, 0.07, 0.06), Q.box(M.goSang, 0, 1.63, 0.04, 1.5, 0.04, 0.1);
        Q.rod(M.go, [-0.86, 2.4, 0.1], [0.86, 2.4, 0.1], 0.013, 8); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) Q.box(hem, s * (0.8 - i * 0.055), 1.68, 0.1 + (i % 2) * 0.022, 0.06, 0.72, 0.02);
      }
      F.box(cloth("#8a5a34"), door, 0.003, 0.42, 0.8, 0.02, 0.5), F.box(skirt, (u0 + door - gap / 2) / 2 + 0.1, 0, -0.235, door - gap / 2 - u0 - 0.2, 0.12, 0.02);
    } else {
      for (const s of [-1, 1]) F.box(mat, s * (w / 2 - 0.16), 0, -0.1, 0.32, 2.42, 0.2), F.wall(s * (w / 2 - 0.16), 0, -0.1, 0.32, 2.4, 0.24), F.box(M.sat, s * (w / 2 - 0.34), 0, -0.06, 0.05, 2.42, 0.1);
      F.add(k % 2 ? M.cuaCuonXanh : M.cuaCuon, new THREE.CylinderGeometry(0.2, 0.2, w - 0.66, 18), 0, 2.56, -0.3, 0, 0, PI / 2), F.box(M.sat, 0, 2.32, -0.08, w - 0.66, 0.07, 0.05);
      if (u1 < w / 2 - 0.4) F.box(M.cuaCuon, (u1 + w / 2) / 2, 0, -0.12, w / 2 - u1, 2.4, 0.08), F.wall((u1 + w / 2) / 2, 0, -0.1, w / 2 - u1, 2.4, 0.3); // khúc đụng rào cuối phố thì kéo cửa xuống
    }
    for (const d of D > 4 ? [-1.5, -D + 1.5] : [-D / 2]) for (const u of inner > 5 ? [-1.3, 1.3] : [0]) { // máng đèn: khay, bóng, hai đầu chụp
      F.box(M.trang, mid + u, G - 0.1, d, 1.42, 0.035, 0.22), F.box(H.LIGHT, mid + u, G - 0.125, d, 1.26, 0.03, 0.12);
      for (const s of [-1, 1]) F.box(M.trang, mid + u + s * 0.67, G - 0.135, d, 0.08, 0.05, 0.18);
    }
    // Phào sát trần, chạy quanh ba vách
    for (const [u, s] of [[u0, 1], [u1, -1]]) F.box(M.trang, u + s * 0.25, G - 0.155, -D / 2, 0.05, 0.09, D - 0.4), F.box(M.trang, u + s * 0.285, G - 0.105, -D / 2, 0.05, 0.04, D - 0.4);
    F.box(M.trang, mid, G - 0.155, -D + 0.25, inner - 0.44, 0.09, 0.05), F.box(M.trang, mid, G - 0.105, -D + 0.285, inner - 0.44, 0.04, 0.05);
    if (wain) dado(F, u0, u1, D, wain, front === "nha" ? 0.84 : undefined); // phòng trọ ốp thấp hơn, chừa chỗ cho giấy nhắc trên bàn học
    if (front === "kinh") F.box(lining, 0, 2.46, -0.212, w - 0.44, G - 2.53, 0.025), F.box(trim, 0, 2.43, -0.225, w - 0.44, 0.05, 0.05), F.box(M.trang, 0, G - 0.155, -0.25, w - 0.44, 0.09, 0.05); // mặt trong của đố cửa
    const [lx, , lz] = F.P(mid, 0, -D / 2);
    ROOMS.push({ x0: Math.min(ax, bx), x1: Math.max(ax, bx), z0: Math.min(az, bz), z1: Math.max(az, bz), lamp: [lx, 2.6, lz] });
  }

  // ---------- Đồ dùng chung ----------

  const thing = (F, label, u, y, d, w, h, t, arg, act) => { const [x, , z] = F.P(u, 0, d); things.push({ label, at: [x, y, z], size: [w, h, t], arg, act }); };
  // Quầy: chân thụt vô, thân có ô pa nô, mặt quầy dày có nẹp
  function counter(F, u, d, w, t, m, top = M.goSang, h = 0.92) {
    F.box(M.than, u, 0, d, w - 0.06, 0.09, t - 0.06), F.box(m, u, 0.08, d, w, h - 0.08, t), F.box(top, u, h, d, w + 0.08, 0.05, t + 0.08), F.box(M.than, u, h - 0.016, d, w + 0.02, 0.016, t + 0.02), F.wall(u, 0, d, w, h + 0.05, t);
    const along = w >= t, long = along ? w : t, n = Math.max(1, Math.round(long / 0.62)), s = long / n;
    for (let i = 0; i < n; i++) for (const e of [-1, 1]) {
      const q = -long / 2 + (i + 0.5) * s, face = (along ? t : w) / 2 + 0.005, put = (a, y, wide, high) => (along ? F.box(m, u + q + a, y, d + e * face, wide, high, 0.014) : F.box(m, u + e * face, y, d + q + a, 0.014, high, wide));
      for (const k of [-1, 1]) put(k * (s / 2 - 0.045), 0.14, 0.05, h - 0.24), put(0, k < 0 ? 0.14 : h - 0.15, s - 0.1, 0.05);
    }
  }
  function table(F, u, d, w, t, m = M.go, h = 0.74, leg = M.sat) {
    F.box(m, u, h - 0.035, d, w, 0.035, t), F.wall(u, 0, d, w, h, t);
    for (const s of [-1, 1]) F.box(leg, u, h - 0.1, d + s * (t / 2 - 0.06), w - 0.14, 0.05, 0.02), F.box(leg, u + s * (w / 2 - 0.06), h - 0.1, d, 0.02, 0.05, t - 0.14), F.rod(leg, [u + s * (w / 2 - 0.06), 0.16, d - t / 2 + 0.06], [u + s * (w / 2 - 0.06), 0.16, d + t / 2 - 0.06], 0.012, 6);
    for (const a of [-1, 1]) for (const b of [-1, 1]) F.rod(leg, [u + a * (w / 2 - 0.06), 0, d + b * (t / 2 - 0.06)], [u + a * (w / 2 - 0.06), h - 0.04, d + b * (t / 2 - 0.06)], 0.02, 6);
  }
  // Ghế có lưng tựa. way: lưng ghế nằm phía nào (1 là phía ngoài đường)
  function chair(F, u, d, way, m, leg = M.sat) {
    F.box(m, u, 0.43, d, 0.4, 0.035, 0.4), F.box(m, u, 0.462, d, 0.34, 0.022, 0.34);
    if (way) for (const [y, h] of [[0.6, 0.09], [0.72, 0.09], [0.84, 0.1]]) F.box(m, u, y, d + way * (0.172 + (y - 0.6) * 0.07), 0.36, h, 0.022, { rx: way * 0.07 });
    for (const s of [-1, 1]) F.rod(leg, [u + s * 0.17, 0.2, d - 0.17], [u + s * 0.17, 0.2, d + 0.17], 0.009, 5);
    F.rod(leg, [u - 0.17, 0.26, d + 0.17], [u + 0.17, 0.26, d + 0.17], 0.009, 5);
    for (const a of [-1, 1]) for (const b of [-1, 1]) F.rod(leg, [u + a * 0.17, 0, d + b * 0.17], [u + a * 0.17, b === way ? 0.9 : 0.43, d + b * 0.17], 0.014, 6);
    F.wall(u, 0, d, 0.36, 0.48, 0.36);
  }
  const seat = (F, u, d, m) => { const [x, , z] = F.P(u, 0, d); stool(x, z, m); };
  const lampHang = (F, u, d, y, m) => (F.rod(M.than, [u, G - 0.1, d], [u, y + 0.14, d], 0.007, 4), F.add(m, new THREE.CylinderGeometry(0.05, 0.19, 0.17, 20, 1, true), u, y + 0.07, d), F.ball(M.den1, u, y + 0.02, d, 0.06));
  const cup = (F, u, y, d, m, s = 1) => (F.tube(M.kinh, u, y, d, 0.036 * s, 0.03 * s, 0.13 * s, { sides: 14 }), F.tube(m, u, y + 0.005, d, 0.031 * s, 0.026 * s, 0.09 * s, { sides: 14 }));
  const frameArt = (F, u, y, d, w, h, look, draw) => (F.box(M.goToi, u, y - h / 2 - 0.03, d - 0.012, w + 0.07, h + 0.06, 0.03), F.sign(draw ? [] : look.lines, u, y, d + 0.012, w, h, { lit: false, frame: false, art: draw, ...look }));
  const bell = (F, u, y, d) => (F.tube(M.than, u, y, d, 0.07, 0.07, 0.015, { sides: 18 }), F.add(M.dong, new THREE.SphereGeometry(0.06, 16, 8, 0, PI * 2, 0, PI / 2), u, y + 0.015, d), F.ball(M.dong, u, y + 0.085, d, 0.013));
  function fan(F, u, d) {
    const [x, , z] = F.P(u, 0, d), g = new THREE.Group(), m = makeBatch(g);
    F.rod(M.trang, [u, G - 0.07, d], [u, 2.62, d], 0.016, 6);
    m.tube(M.trang, 0, -0.05, 0, 0.1, 0.08, 0.09, { sides: 16 });
    for (let i = 0; i < 3; i++) { const a = (i * PI * 2) / 3; m.box(M.trang, Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34, 0.56, 0.012, 0.12, { ry: -a, rx: 0.12 }); }
    m.flush(), g.position.set(x, 2.6, z), scene.add(g), spin.push(g);
  }
  // Mặt ba bức vách trong phòng, để treo đồ. Vách trái: u dương là đi sâu vô trong. Vách phải: u dương là ra phía cửa
  const Lw = (F, w, d) => H.frame(...pt(F, -w / 2 + 0.24, d), F.facing + PI / 2), Rw = (F, w, d) => H.frame(...pt(F, w / 2 - 0.24, d), F.facing - PI / 2), Bw = (F, D, u = 0) => H.frame(...pt(F, u, -D + 0.24), F.facing);
  const set = (F, parts, u, y, d, ry = 0) => Goods.put(F, parts, u, y, d, ry);
  // Một hàng đồ cùng loại. make(i) trả về món thứ i
  const line = (F, n, u0, u1, y, d, make, ry = 0) => { for (let i = 0; i < n; i++) set(F, make(i), n > 1 ? u0 + ((u1 - u0) * i) / (n - 1) : u0, y, d, typeof ry === "function" ? ry(i) : ry); };
  const one = (i, high, near = true) => Goods.item(i, high, near).parts;
  const tag = (F, u, y, d, i) => F.add(Goods.PAPER, Goods.plane(Goods.ART.gia[i % 6], 0.075, 0.052), u, y, d);
  // Tủ mát: cửa kính có tay nắm, năm ngăn lon với chai, bảng sáng trên nóc
  function fridge(F, u, d, way = 1, w = 0.72) {
    const Q = H.frame(...pt(F, u, d), F.facing + (way > 0 ? 0 : way < 0 ? PI : 0)), side = Q;
    side.box(gloss("#c2353c"), 0, 0, -0.27, w, 1.95, 0.05);
    for (const s of [-1, 1]) side.box(gloss("#c2353c"), s * (w / 2 - 0.025), 0, 0, 0.05, 1.95, 0.56);
    side.box(M.than, 0, 0, 0, w - 0.08, 0.2, 0.54), side.box(gloss("#c2353c"), 0, 1.72, 0, w, 0.23, 0.56), side.box(M.trang, 0, 0.2, -0.235, w - 0.1, 1.5, 0.02), side.box(H.LIGHT, 0, 1.68, 0.1, w - 0.16, 0.025, 0.05);
    for (let r = 0; r < 5; r++) side.box(M.inox, 0, 0.24 + r * 0.29, 0, w - 0.1, 0.012, 0.44), Goods.rack(side, -w / 2 + 0.06, w / 2 - 0.05, 0.254 + r * 0.29, 0.12, r % 2 ? 0.14 : 0.24, r % 2 ? Goods.only("lon") : Goods.only("lon", "chai", "sua").filter((i) => i < 6 || i === 8 || i === 12), 0);
    side.box(CLEAR, 0, 0.22, 0.262, w - 0.12, 1.48, 0.012);
    for (const s of [-1, 1]) side.box(M.inox, s * (w / 2 - 0.06), 0.2, 0.268, 0.035, 1.52, 0.022), side.box(M.inox, 0, s < 0 ? 0.2 : 1.69, 0.268, w - 0.1, 0.035, 0.022);
    side.rod(M.trang, [w / 2 - 0.12, 0.8, 0.31], [w / 2 - 0.12, 1.25, 0.31], 0.012, 8);
    for (let i = 0; i < 5; i++) side.box(M.sat, 0, 0.04 + i * 0.03, 0.272, w - 0.2, 0.01, 0.004);
    side.sign([["LẠNH BUỐT", 1.2], ["mở lâu là tốn điện", 0.7]], 0, 1.835, 0.286, w - 0.06, 0.19, { bg: "#f6f1dc", fg: "#c2242c", lit: true, frame: false }), side.wall(0, 0, 0, w, 1.95, 0.56);
  }
  // Tủ kính bày hàng trong tiệm
  const showcase = (F, u, d, w, t, m, h = 1.2) => (F.box(m, u, 0, d, w, 0.42, t), F.box(CLEAR, u, 0.42, d, w, h - 0.46, t), F.box(M.inox, u, h - 0.04, d, w + 0.03, 0.04, t + 0.03), F.box(M.kinh, u, 0.78, d, w - 0.04, 0.012, t - 0.06), [-1, 1].forEach((s) => F.box(M.inox, u + s * w / 2, 0.42, d + t / 2, 0.03, h - 0.44, 0.03)), F.wall(u, 0, d, w, h, t));

  // ---------- Từng tiệm ----------
  // Mỗi hàm nhận khung F, bề ngang w, bề sâu D. Vách trong nằm ở u = ±(w/2 - 0.24), vách sau ở d = -(D - 0.24)

  const FIT = {
    // Tiệm tóc: hai ghế xoay trước gương, bồn gội, ghế chờ
    toc(F, w, D) {
      const wall = -w / 2 + 0.24;
      const L = H.frame(...pt(F, wall, -D / 2), F.facing + PI / 2);
      for (const u of [-1.05, 0.75]) {
        L.box(M.dong, u, 0.86, 0.03, 0.96, 1.42, 0.04), L.box(M.canhKinh, u, 0.9, 0.055, 0.88, 1.34, 0.02), L.box(H.LIGHT, u, 2.32, 0.05, 0.9, 0.05, 0.05);
        L.box(M.trang, u, 0.76, 0.17, 1.3, 0.05, 0.32), L.wall(u, 0.5, 0.15, 1.3, 0.35, 0.3);
        line(L, 4, u - 0.56, u - 0.26, 0.81, 0.13, (i) => one([10, 8, 10, 9][i], 0.2 - (i % 2) * 0.03)), set(L, Goods.pens("#d9a441"), u - 0.14, 0.81, 0.14), L.box(M.trang, u + 0.02, 0.81, 0.17, 0.2, 0.05, 0.14), L.box(cloth("#f3c6d8"), u + 0.02, 0.86, 0.17, 0.2, 0.04, 0.14), L.box(cloth("#a9d6c4"), u + 0.02, 0.9, 0.17, 0.2, 0.035, 0.14);
        L.rod(M.than, [u + 0.32, 0.845, 0.14], [u + 0.47, 0.845, 0.2], 0.034, 14), L.rod(gloss("#c2353c"), [u + 0.455, 0.845, 0.194], [u + 0.49, 0.845, 0.208], 0.028, 12), L.rod(M.than, [u + 0.34, 0.83, 0.15], [u + 0.31, 0.82, 0.28], 0.015, 8), L.rod(M.than, [u + 0.31, 0.818, 0.28], [u + 0.56, 0.815, 0.24], 0.004, 5); // máy sấy, dây điện
        L.tube(M.inox, u, 0, 0.95, 0.27, 0.3, 0.06, { sides: 26 }), L.tube(M.inox, u, 0.06, 0.95, 0.05, 0.05, 0.38), L.box(gloss("#b8324f"), u, 0.44, 0.95, 0.54, 0.13, 0.52), L.box(gloss("#b8324f"), u, 0.56, 1.2, 0.52, 0.6, 0.1, { rx: -0.12 }), L.box(M.than, u, 1.16, 1.27, 0.26, 0.15, 0.07);
        for (const s of [-1, 1]) L.box(M.than, u + s * 0.3, 0.7, 0.98, 0.07, 0.05, 0.42), L.rod(M.inox, [u + s * 0.3, 0.48, 0.98], [u + s * 0.3, 0.7, 0.98], 0.016);
        L.wall(u, 0, 1, 0.66, 1.1, 0.7);
      }
      const b = -D + 0.24;
      F.box(M.trang, w * 0.2, 0, b + 0.35, 1.5, 0.72, 0.6), F.wall(w * 0.2, 0, b + 0.9, 1.5, 0.9, 1.7), [-0.36, 0.36].forEach((s) => (F.tube(M.trang, w * 0.2 + s, 0.72, b + 0.36, 0.25, 0.2, 0.14, { sides: 24 }), F.tube(M.than, w * 0.2 + s, 0.855, b + 0.36, 0.2, 0.2, 0.006, { sides: 24 }), set(F, Goods.washbed(), w * 0.2 + s * 1.05, 0, b + 1.12), F.rod(M.inox, [w * 0.2 + s, 0.85, b + 0.16], [w * 0.2 + s, 1.08, b + 0.22], 0.016)));
      F.sign([["Gội đầu 30K, massage thêm 10K", 1]], w * 0.2, 1.75, b + 0.02, 2.1, 0.3, { bg: "#2b2230", fg: "#ffd7e6", lit: false });
      for (let i = 0; i < 3; i++) chair(F, w / 2 - 0.6, -1.2 - i * 0.56, 0, gloss("#ffd7e6")), F.box(gloss("#ffd7e6"), w / 2 - 0.4, 0.6, -1.2 - i * 0.56, 0.04, 0.32, 0.4);
      const Q = H.frame(...pt(F, w / 2 - 0.24, -1.8), F.facing - PI / 2);
      ["toctem", "tocxu", "tocngo"].forEach((name, i) => frameArt(Q, -0.72 + i * 0.72, 1.72, 0.02, 0.56, 0.74, { kind: "anh" }, Print.PRINTS[name]));
      F.plant(w / 2 - 0.5, -D + 0.7, 1.1, "dai"), fan(F, 0.4, -2.4);
      const B = Bw(F, D), n = w / 2 - 0.24;
      F.box(M.goSang, -n + 1.15, 1.5, b + 0.13, 1.5, 0.03, 0.24), Goods.rack(F, -n + 0.42, -n + 1.88, 1.53, b + 0.13, 0.22, Goods.only("chai"), 0.123), F.box(M.goSang, -n + 1.15, 1.12, b + 0.13, 1.5, 0.03, 0.24), line(F, 7, -n + 0.55, -n + 1.72, 1.15, b + 0.14, (i) => [[cloth(["#f3c6d8", "#a9d6c4", "#f0d9a8"][i % 3]), Goods.kit.cyl(0.07, 0.07, 0.19, 0, 0, 0, 16)]]); // kệ dầu gội, khăn cuộn
      for (const s of [-0.7, 0.7]) F.box(M.goToi, -n + 1.15 + s, 1.0, b + 0.06, 0.03, 0.55, 0.05);
      Goods.hang(B, [["lanh", -n + 1.15, 2.3], ["dongho", 0.05, 2.25, "#b8324f"], ["khen", w * 0.2 + 1.35 > n - 0.25 ? 0.7 : w * 0.2, 2.12], ["o", -0.05, 0.4]]);
      F.box(M.goSang, w / 2 - 0.98, 0.3, -2.9, 0.42, 0.03, 0.42), [0, 1, 2].forEach((i) => F.box(gloss(["#e2607f", "#4f9fd0", "#f0b93a"][i]), w / 2 - 0.98, 0.33 + i * 0.012, -2.9, 0.2, 0.01, 0.27, { ry: i * 0.3 })), [-1, 1].forEach((s) => F.box(M.goToi, w / 2 - 0.98 + s * 0.17, 0, -2.9, 0.03, 0.3, 0.38)), set(F, Goods.bin("#b8324f"), 0.05, 0, b + 0.35);
      thing(F, "Soi gương tiệm tóc", wall + 0.1, 0.9, -D / 2 + 0.3, 0.4, 1.4, 2.8, "guongtoc");
    },
    // Sửa khóa: vách chìa khóa, máy mài, bàn thợ
    khoa(F, w, D) {
      const b = -D + 0.24;
      F.box(M.goSang, 0, 0.95, b + 0.03, w - 0.8, 1.7, 0.04);
      for (let r = 0; r < 6; r++) for (let i = 0; i < Math.floor((w - 1) / 0.17); i++) { const u = -w / 2 + 0.6 + i * 0.17, y = 2.46 - r * 0.27, m = [M.dong, M.inox, M.dong, gloss("#c2353c"), gloss("#2f6ac0")][(i * 3 + r) % 5]; F.add(m, new THREE.TorusGeometry(0.03, 0.01, 5, 14), u, y, b + 0.07), F.box(m, u, y - 0.12, b + 0.07, 0.014, 0.09, 0.006), F.box(m, u + 0.012, y - 0.12, b + 0.07, 0.014, 0.012, 0.006); }
      counter(F, 0, -2.5, w * 0.62, 0.62, M.goSang, M.go);
      F.box(M.sat, -0.9, 0.97, -2.5, 0.4, 0.2, 0.26), F.add(M.sat, new THREE.CylinderGeometry(0.13, 0.13, 0.05, 24), -0.62, 1.12, -2.5, 0, 0, PI / 2), F.ball(M.vangTuoi, -0.9, 1.2, -2.42, 0.03); // máy cắt chìa
      for (let i = 0; i < 9; i++) F.box([M.dong, M.inox][i % 2], -0.1 + (i % 3) * 0.13, 0.975, -2.35 - Math.floor(i / 3) * 0.12, 0.09, 0.006, 0.024, { ry: i });
      F.box(gloss("#c2353c"), 0.85, 0.97, -2.55, 0.42, 0.2, 0.24), F.rod(M.than, [0.72, 1.17, -2.55], [0.98, 1.17, -2.55], 0.016), bell(F, 0.45, 0.97, -2.28);
      set(F, Goods.safe("#4a5a63", 0.55), -w / 2 + 0.52, 0, -1.4, PI / 2), set(F, Goods.safe("#8a4f2f", 0.4), -w / 2 + 0.52, 0.585, -1.4, PI / 2 - 0.08), set(F, Goods.safe("#2f5f4a", 0.34), -w / 2 + 0.5, 0, -2.05, PI / 2 + 0.06);
      F.wall(-w / 2 + 0.5, 0, -1.4, 0.5, 1, 0.5), F.wall(-w / 2 + 0.5, 0, -2.05, 0.5, 0.4, 0.48);
      // Ổ khóa khổng lồ làm bảng hiệu trong nhà
      const u = w / 2 - 0.62;
      F.box(M.dong, u, 0.5, -1.2, 0.62, 0.6, 0.2), F.add(M.inox, new THREE.TorusGeometry(0.2, 0.045, 10, 24, PI), u, 1.1, -1.2), F.add(M.than, new THREE.CylinderGeometry(0.06, 0.06, 0.02, 18), u, 0.85, -1.09, PI / 2), F.box(M.than, u, 0.68, -1.09, 0.04, 0.14, 0.02), F.box(M.goToi, u, 0, -1.2, 0.7, 0.5, 0.4), F.wall(u, 0, -1.2, 0.7, 1.3, 0.4);
      F.sign([["Ổ KHÓA TO NHẤT PHỐ", 1.1], ["chưa ai tìm ra chìa", 0.8]], u, 0.26, -0.99, 0.62, 0.24, { bg: "#fdf6dc", fg: "#23262a", lit: false, frame: false });
      thing(F, "Hỏi làm chìa khóa", 0.2, 0.9, -2.5, 2.4, 0.4, 0.7, "chiakhoa"), thing(F, "Thử mở ổ khóa to", u, 0.5, -1.15, 0.7, 0.9, 0.4, "okhoa"), fan(F, 0, -1.5);
      // Tủ ngăn kéo dưới vách chìa, ê tô, đèn bàn, đồ treo tường
      const n = w / 2 - 0.24, K = Lw(F, w, -D / 2), I = Rw(F, w, -D / 2);
      F.box(M.goToi, 0, 0, b + 0.24, w - 1.2, 0.88, 0.44), F.box(M.goSang, 0, 0.88, b + 0.24, w - 1.12, 0.035, 0.48), F.wall(0, 0, b + 0.24, w - 1.2, 0.9, 0.44);
      for (let i = 0; i < 8; i++) for (let r = 0; r < 4; r++) { const s = (w - 1.3) / 8, x = -(w - 1.3) / 2 + (i + 0.5) * s; F.box(M.go, x, 0.06 + r * 0.205, b + 0.463, s - 0.02, 0.185, 0.016), F.ball(M.dong, x, 0.15 + r * 0.205, b + 0.48, 0.014), F.box(M.giay, x, 0.19 + r * 0.205, b + 0.473, 0.09, 0.03, 0.003); }
      line(F, 5, -n + 0.9, -n + 2.1, 0.915, b + 0.24, (i) => one([6, 9, 13, 14, 15][i], 0.2)), set(F, Goods.mug("#2f6ac0"), 0.7, 0.915, b + 0.25), set(F, Goods.pad(), 1.1, 0.915, b + 0.28, 0.2);
      F.box(M.sat, 1.32, 0.97, -2.42, 0.16, 0.05, 0.2), F.box(M.inox, 1.32, 1.02, -2.36, 0.15, 0.08, 0.04), F.box(M.inox, 1.32, 1.02, -2.46, 0.15, 0.08, 0.04), F.rod(M.inox, [1.32, 1.05, -2.34], [1.32, 1.05, -2.2], 0.012), F.rod(M.inox, [1.24, 1.05, -2.2], [1.4, 1.05, -2.2], 0.007); // ê tô
      F.tube(M.than, 0.12, 0.97, -2.68, 0.07, 0.08, 0.02), F.rod(M.than, [0.12, 0.98, -2.68], [0.02, 1.3, -2.7], 0.009), F.rod(M.than, [0.02, 1.3, -2.7], [0.14, 1.48, -2.55], 0.009), F.add(gloss("#eab63a"), new THREE.CylinderGeometry(0.03, 0.085, 0.1, 18, 1, true), 0.16, 1.46, -2.52, 0.35), F.ball(M.den1, 0.16, 1.43, -2.51, 0.028);
      // Vách trái: bảng đồ nghề. Vách phải: kệ ổ khóa đủ cỡ
      set(K, Goods.toolboard(1.7, 0.84), 0.3, 1.78, 0), Goods.hang(K, [["dongho", -1.15, 2.1, "#8a5a34"], ["o", 1.4, 0.5]]);
      for (const y of [1.3, 1.62, 1.94]) I.box(M.goSang, 0.2, y, 0.1, 1.9, 0.026, 0.19), line(I, 9, -0.64, 1.04, y + 0.026, 0.1, (i) => Goods.padlock(1.1 + ((i * 3 + y * 10) % 4) * 0.28, ["#d0a24a", "#9aa3ab", "#b8703a", "#4a6a8c"][Math.floor(i + y * 10) % 4])), [-0.5, 0.2, 0.9].forEach((u, i) => tag(I, u, y - 0.012, 0.197, i + Math.round(y * 5)));
      Goods.hang(I, [["khen", -1.15, 1.72], ["lich", -1.15, 1.2], ["chua", -1.75, 0.9]]);
    },
    // Quán ăn: bếp phía sau, bàn inox hai bên lối đi. o: món, màu, thực đơn
    quan(F, w, D, o) {
      const b = -D + 0.24, side = o.side ?? 1, cu = side * (w * 0.1);
      counter(F, cu, -D + 1.7, w * 0.58, 0.6, M.inox, M.inox, 0.86), F.box(CLEAR, cu, 0.92, -D + 1.96, w * 0.56, 0.46, 0.03), F.box(M.inox, cu, 1.38, -D + 1.86, w * 0.58, 0.03, 0.26);
      for (let i = 0; i < 3; i++) F.tube(M.inox, cu - 0.75 + i * 0.62, 0.9, -D + 1.62, 0.23, 0.21, 0.34 - (i % 2) * 0.1, { sides: 22 }), F.tube(gloss(o.soup), cu - 0.75 + i * 0.62, 1.215 - (i % 2) * 0.1, -D + 1.62, 0.21, 0.21, 0.02, { sides: 22 }), steam.push(F.P(cu - 0.75 + i * 0.62, 1.3, -D + 1.62));
      F.box(M.gachTrang, 0, 0.12, b + 0.03, w - 0.6, 1.5, 0.03);
      for (const y of [1.72, 2.12]) F.box(M.go, 0, y, b + 0.16, w - 0.9, 0.03, 0.3), (y < 2 ? (() => { for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) F.tube(M.trang, -w / 2 + 0.8 + i * ((w - 1.6) / 11), y + 0.03 + j * 0.035, b + 0.16, 0.1, 0.05, 0.05, { sides: 14 }); })() : H.rack(F, -w / 2 + 0.6, w / 2 - 0.6, y + 0.03, b + 0.16, 0.24));
      const tops = [[-w / 2 + 0.95, -1.1], [w / 2 - 0.95, -1.1], [-side * (w / 2 - 0.95), -2.65]];
      for (const [u, d] of tops) {
        table(F, u, d, 0.86, 0.68, M.inox, 0.72, M.inox);
        F.tube(gloss(o.color), u, 0.72, d, 0.045, 0.04, 0.13, { sides: 14 }); for (let i = 0; i < 6; i++) F.rod(M.goSang, [u - 0.012 + (i % 3) * 0.012, 0.78, d], [u - 0.03 + (i % 3) * 0.03, 0.98, d + (i > 2 ? 0.02 : -0.02)], 0.004, 4);
        set(F, one(7, 0.17), u + 0.13, 0.72, d), set(F, one(6, 0.17), u - 0.13, 0.72, d), F.box(M.inox, u + 0.26, 0.72, d + 0.12, 0.12, 0.07, 0.1), F.box(M.trang, u + 0.26, 0.785, d + 0.12, 0.07, 0.025, 0.05), F.tube(gloss("#f3f1ea"), u - 0.26, 0.72, d + 0.1, 0.045, 0.035, 0.03, { sides: 14 }), F.ball(c("#8fc46a"), u - 0.27, 0.755, d + 0.1, 0.018), F.ball(c("#8fc46a"), u - 0.245, 0.755, d + 0.11, 0.018);
        for (const s of [-1, 1]) seat(F, u, d + s * 0.56, gloss(s > 0 ? o.color : "#2f6ac0"));
      }
      const [bu, bd] = tops[2]; // một tô đang ăn dở
      F.tube(M.trang, bu, 0.72, bd + 0.2, 0.13, 0.07, 0.07, { sides: 22 }), F.tube(gloss(o.soup), bu, 0.77, bd + 0.2, 0.115, 0.1, 0.012, { sides: 22 }), F.rod(M.goSang, [bu - 0.13, 0.8, bd + 0.16], [bu + 0.16, 0.8, bd + 0.22], 0.005, 4);
      const Q = H.frame(...pt(F, side * (w / 2 - 0.24), -2.4), F.facing - side * PI / 2);
      frameArt(Q, 0, 1.78, 0.02, 1.5, 0.95, { lines: o.menu, bg: o.board, fg: "#fff3cf" });
      const P = H.frame(...pt(F, -side * (w / 2 - 0.24), -1.4), F.facing + side * PI / 2);
      frameArt(P, 0, 1.75, 0.02, 0.9, 0.62, { lines: [["KHÁCH ĂN XONG", 1], ["nhớ cầm theo điện thoại", 0.8], ["(đã có 4 người quên)", 0.7]], bg: "#fdf6dc", fg: "#8a2a22" });
      for (const u of [-1.2, 1.2]) lampHang(F, u, -1.9, 2.1, gloss(o.color));
      fan(F, 0, -2.6), bell(F, cu + w * 0.24, 0.91, -D + 1.82);
      // Chụp hút khói, vá múc treo, thớt dao, bình ga, tủ mát, đồ treo tường
      F.box(M.inox, cu - 0.1, 2.36, -D + 1.5, 2.2, 0.1, 0.8), F.add(M.inox, new THREE.CylinderGeometry(0.28, 1.1, 0.34, 4, 1).rotateY(PI / 4).scale(1, 1, 0.42), cu - 0.1, 2.62, -D + 1.5), F.box(M.inox, cu - 0.1, 2.76, -D + 1.5, 0.4, 0.24, 0.3);
      for (let i = 0; i < 6; i++) { const x = cu - 0.9 + i * 0.3; F.rod(M.inox, [x, 2.34, -D + 1.86], [x, 2.06 - (i % 2) * 0.05, -D + 1.86], 0.006, 5), i % 2 ? F.ball(M.inox, x, 2.0 - 0.05, -D + 1.86, 0.045, 0.6) : F.box(M.inox, x, 1.94, -D + 1.86, 0.07, 0.12, 0.006); }
      F.box(M.goSang, cu + w * 0.16, 0.912, -D + 1.6, 0.34, 0.03, 0.24), F.box(M.inox, cu + w * 0.16 + 0.02, 0.944, -D + 1.62, 0.18, 0.004, 0.06), F.box(M.than, cu + w * 0.16 - 0.12, 0.942, -D + 1.62, 0.1, 0.016, 0.024);
      [["#3f9a4a", 0], ["#d8453f", 1], ["#f3f1ea", 2], ["#8fc46a", 3], ["#e0762f", 4]].forEach(([q, i]) => { const a = cu - w * 0.27 + (i % 5) * 0.14; F.tube(M.trang, a, 0.912, -D + 1.86, 0.055, 0.042, 0.045, { sides: 16 }), F.ball(c(q), a, 0.945, -D + 1.86, 0.045, 0.5); }); // tô rau, ớt, giá
      const n = w / 2 - 0.24, hw = o.side === -1 ? 1 : 1;
      F.tube(gloss("#7f95a3"), -side * (n - 0.3), 0, -D + 0.62, 0.16, 0.16, 0.5, { sides: 22 }), F.tube(gloss("#7f95a3"), -side * (n - 0.3), 0.5, -D + 0.62, 0.07, 0.14, 0.08, { sides: 22 }), F.tube(M.dong, -side * (n - 0.3), 0.58, -D + 0.62, 0.02, 0.02, 0.07), F.add(M.sat, new THREE.TorusGeometry(0.1, 0.012, 6, 20), -side * (n - 0.3), 0.64, -D + 0.62, PI / 2), F.wall(-side * (n - 0.3), 0, -D + 0.62, 0.36, 0.7, 0.36);
      fridge(F, side * (n - 0.42), -D + 0.56);
      const A = side > 0 ? Lw(F, w, -2.4) : Rw(F, w, -2.4), E = side > 0 ? Rw(F, w, -2.4) : Lw(F, w, -2.4);
      Goods.hang(A, [["lanh", side * 0.9, 2.38], ["lich", side * 0.55, 1.42]]), Goods.hang(E, [["dongho", side * 1.25, 2.2, "#c2353c"], ["khen", -side * 1.3, 1.5], ["o", side * 1.1, 0.4]]);
      set(F, Goods.bin("#2f8f55"), -side * (n - 0.3), 0, -0.55);
      thing(F, o.label, cu, 0.86, -D + 1.8, w * 0.58, 0.6, 0.6, o.buy);
    },
    // Trà sữa: quầy cong hồng, bình topping, ghế nệm, tường mèo
    trasua(F, w, D) {
      const pink = gloss("#eab4cc"), b = -D + 0.24;
      counter(F, 0.5, -D + 1.75, w * 0.62, 0.62, pink, M.trang);
      for (let i = 0; i < 12; i++) F.tube(M.trang, 0.5 - w * 0.3 + i * (w * 0.6) / 11, 0.06, -D + 2.07, 0.028, 0.028, 0.8, { sides: 8 });
      [["#3a2418", 0], ["#7a4a2a", 1], ["#e58fb0", 2], ["#8fc46a", 3], ["#f0b93a", 4]].forEach(([q, i]) => (F.tube(M.kinh, -0.75 + i * 0.27, 0.97, -D + 1.68, 0.1, 0.1, 0.26, { sides: 18 }), F.tube(gloss(q), -0.75 + i * 0.27, 0.975, -D + 1.68, 0.092, 0.092, 0.16, { sides: 18 }), F.tube(M.inox, -0.75 + i * 0.27, 1.23, -D + 1.68, 0.105, 0.105, 0.03, { sides: 18 })));
      F.box(M.inox, 1.0, 0.97, -D + 1.62, 0.4, 0.46, 0.34), F.box(SCREEN("#ffd7e6"), 1.0, 1.24, -D + 1.8, 0.28, 0.12, 0.01); // máy dập nắp
      for (let i = 0; i < 3; i++) cup(F, 1.42 + i * 0.12, 0.97, -D + 1.84, gloss(["#c99a6a", "#e8b7c6", "#a8c48a"][i]), 1.3);
      F.sign([["TRÀ SỮA MÈO LƯỜI", 1.3], ["Truyền thống 25K    Dâu 28K    Matcha 30K", 0.8], ["Mèo ngủ rồi, tự lấy ống hút nha", 0.7]], 0, 2.2, b + 0.02, 3.6, 0.8, { bg: "#7a3b63", fg: "#ffe3ef", lit: true });
      F.box(M.goSang, 0, 1.5, b + 0.14, w - 1.2, 0.03, 0.26); for (let i = 0; i < 14; i++) F.tube([M.trang, pink, gloss("#59b7a5")][i % 3], -w / 2 + 0.9 + i * ((w - 1.8) / 13), 1.53, b + 0.14, 0.05, 0.037, 0.13, { sides: 14 });
      // Ghế băng nệm dọc vách trái, bàn tròn nhỏ
      const u = -w / 2 + 0.52;
      F.box(M.goSang, u, 0, -2, 0.5, 0.34, 2.6), F.box(cloth("#e58fb0"), u, 0.34, -2, 0.5, 0.12, 2.6), F.box(cloth("#f3c6d8"), u - 0.22, 0.46, -2, 0.1, 0.5, 2.6), F.wall(u, 0, -2, 0.5, 0.48, 2.6);
      for (const d of [-1.2, -2.8]) F.tube(M.trang, u + 0.72, 0.68, d, 0.32, 0.32, 0.035, { sides: 28 }), F.tube(M.dong, u + 0.72, 0, d, 0.03, 0.16, 0.68), F.wall(u + 0.72, 0, d, 0.5, 0.72, 0.5), cup(F, u + 0.72, 0.715, d, gloss(d > -2 ? "#c99a6a" : "#e8b7c6"), 1.4), F.box(cloth(d > -2 ? "#f0d9a8" : "#a9d6c4"), u - 0.05, 0.48, d - 0.3, 0.14, 0.3, 0.3, { rz: 0.3 });
      const L = H.frame(...pt(F, -w / 2 + 0.24, -2), F.facing + PI / 2);
      frameArt(L, 0, 1.75, 0.02, 1.7, 1, { bg: "#ffe3ef" }, (g, W, h) => { // con mèo nằm dài
        g.fillStyle = "#e0954a", g.beginPath(), g.ellipse(W * 0.46, h * 0.62, W * 0.32, h * 0.18, 0, 0, 7), g.fill(), g.beginPath(), g.arc(W * 0.78, h * 0.5, h * 0.19, 0, 7), g.fill();
        for (const s of [-1, 1]) g.beginPath(), g.moveTo(W * 0.78 + s * h * 0.17, h * 0.42), g.lineTo(W * 0.78 + s * h * 0.14, h * 0.24), g.lineTo(W * 0.78 + s * h * 0.03, h * 0.35), g.fill();
        (g.strokeStyle = "#5a3322"), (g.lineWidth = h * 0.014), (g.lineCap = "round"); for (const s of [-1, 1]) g.beginPath(), g.arc(W * 0.78 + s * h * 0.075, h * 0.49, h * 0.035, 0.2, PI - 0.2), g.stroke(); g.beginPath(), g.arc(W * 0.78, h * 0.55, h * 0.025, 0, PI), g.stroke();
        (g.strokeStyle = "#e0954a"), (g.lineWidth = h * 0.07), g.beginPath(), g.moveTo(W * 0.16, h * 0.62), g.quadraticCurveTo(W * 0.04, h * 0.5, W * 0.1, h * 0.32), g.stroke();
        H.put(g, "z z z", W * 0.62, h * 0.2, W * 0.3, h * 0.13, { color: "#c06a9b" }), H.put(g, "Hôm nay cũng cố gắng nằm", W / 2, h * 0.9, W * 0.86, h * 0.1, { color: "#7a3b63" });
      });
      for (const q of [-0.9, 0.3, 1.5]) lampHang(F, q, -D + 2.1, 2.05, pink);
      F.plant(w / 2 - 0.5, -0.7, 1.1, "la"), fan(F, 0.3, -1.9);
      thing(F, "Gọi trà sữa 25K", 0.5, 0.9, -D + 1.8, w * 0.62, 0.6, 0.66, "trasua");
      // Sau quầy: kệ si rô, bình lắc, tháp ly úp. Trên quầy: máy tính tiền, hũ ống hút
      const n = w / 2 - 0.24, B = Bw(F, D), E = Rw(F, w, -1.9);
      F.box(M.trang, 0.4, 0, b + 0.24, w - 1.9, 0.86, 0.42), F.box(M.goSang, 0.4, 0.86, b + 0.24, w - 1.84, 0.035, 0.46), F.wall(0.4, 0, b + 0.24, w - 1.9, 0.9, 0.42);
      for (let i = 0; i < 6; i++) F.box(pink, 0.4 - (w - 2.2) / 2 + i * ((w - 2.2) / 5), 0.08, b + 0.455, (w - 2.2) / 5 - 0.03, 0.72, 0.014), F.ball(M.dong, 0.4 - (w - 2.2) / 2 + i * ((w - 2.2) / 5), 0.66, b + 0.47, 0.014);
      line(F, 6, -0.9, 0.1, 0.895, b + 0.24, (i) => one([8, 9, 10, 7, 8, 9][i], 0.26)), line(F, 3, 0.35, 0.75, 0.895, b + 0.24, () => [[M.inox, Goods.kit.lathe([[0, 0], [0.036, 0], [0.046, 0.13], [0.034, 0.15], [0.036, 0.19], [0.014, 0.205], [0, 0.205]], 18)]]);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) F.tube(i % 2 ? pink : M.trang, 1.05 + i * 0.13, 0.895 + j * 0.03, b + 0.22, 0.045, 0.034, 0.09, { sides: 16 });
      set(F, Goods.till(), 1.8, 0.97, -D + 1.7, PI), F.tube(M.kinh, 1.48, 0.97, -D + 1.62, 0.05, 0.045, 0.14, { sides: 16 }); for (let i = 0; i < 9; i++) F.rod(gloss(["#e58fb0", "#59b7a5", "#f0b93a", "#f3f1ea"][i % 4]), [1.48 + Math.cos(i) * 0.02, 0.98, -D + 1.62 + Math.sin(i) * 0.02], [1.48 + Math.cos(i) * 0.045, 1.24, -D + 1.62 + Math.sin(i) * 0.045], 0.005, 5);
      Goods.hang(B, [["dongho", -n + 0.45, 2.25, "#b8588a"]]), Goods.hang(E, [["lanh", -0.3, 2.35], ["khen", 0.5, 1.5], ["lich", -0.6, 1.35], ["o", 0.2, 0.4]]), set(F, Goods.bin("#e58fb0"), n - 0.3, 0, -1.5);
      F.box(cloth("#f3c6d8"), -n + 1.3, 0.004, -2, 1.5, 0.012, 2.5), F.box(cloth("#fff1f6"), -n + 1.3, 0.006, -2, 1.3, 0.013, 2.3);
    },
    // Tiệm bánh: hai tủ kính, kệ bánh mì, lò nướng
    banh(F, w, D) {
      const b = -D + 0.24, cream = gloss("#fff1e0");
      showcase(F, -0.7, -D + 2, 2.1, 0.62, cream), showcase(F, 1.4, -D + 2, 1.7, 0.62, cream);
      for (let i = 0; i < 9; i++) for (const y of [0.43, 0.8]) {
        const u = -1.6 + i * 0.42, d = -D + 2, q = (i + (y > 0.5 ? 2 : 0)) % 4;
        if (Math.abs(u - 0.45) < 0.2) continue;
        F.tube(M.trang, u, y, d, 0.15, 0.13, 0.012, { sides: 22 });
        if (q === 0) F.tube(gloss("#f7dfe6"), u, y + 0.012, d, 0.115, 0.115, 0.11, { sides: 24 }), F.tube(gloss("#e58fb0"), u, y + 0.12, d, 0.12, 0.117, 0.02, { sides: 24 }), F.ball(gloss("#c2242c"), u, y + 0.16, d, 0.026);
        else if (q === 1) for (const s of [-1, 1]) F.tube(c("#c98a4a"), u + s * 0.06, y + 0.012, d + s * 0.04, 0.045, 0.032, 0.05, { sides: 12 }), F.ball(gloss(s > 0 ? "#fff3e0" : "#8a5a3a"), u + s * 0.06, y + 0.08, d + s * 0.04, 0.045);
        else if (q === 2) F.box(gloss("#5a3322"), u, y + 0.012, d, 0.2, 0.09, 0.12), F.box(gloss("#fff3e0"), u, y + 0.05, d, 0.205, 0.018, 0.125);
        else for (let j = 0; j < 4; j++) F.ball(c("#e0a860"), u - 0.05 + (j % 2) * 0.1, y + 0.05, d - 0.05 + Math.floor(j / 2) * 0.1, 0.05, 0.85);
      }
      for (let r = 0; r < 4; r++) { F.box(M.go, -0.6, 0.9 + r * 0.42, b + 0.2, w - 2.4, 0.03, 0.36); for (let i = 0; i < 11; i++) F.add(M.banhMi, new THREE.CapsuleGeometry(0.055, r % 2 ? 0.1 : 0.2, 4, 10), -w / 2 + 0.9 + i * ((w - 3) / 10), 0.98 + r * 0.42, b + 0.2, r % 2 ? 0 : PI / 2 - 0.2, 0, r % 2 ? PI / 2 : 0); }
      F.box(M.inox, w / 2 - 0.8, 0, b + 0.4, 1, 1.9, 0.75), F.box(M.than, w / 2 - 0.8, 0.95, b + 0.79, 0.76, 0.56, 0.02), F.box(gloss("#e8792b"), w / 2 - 0.8, 1.0, b + 0.802, 0.62, 0.4, 0.006), F.rod(M.inox, [w / 2 - 1.15, 1.58, b + 0.84], [w / 2 - 0.45, 1.58, b + 0.84], 0.018), F.wall(w / 2 - 0.8, 0, b + 0.4, 1, 1.9, 0.75);
      F.sign([["Ra lò lúc 5 giờ", 1.2], ["Trễ là hết phần giòn", 0.8]], -0.6, 2.62, b + 0.02, 2.6, 0.36, { bg: "#a3492f", fg: "#fff1e0", lit: false });
      for (const [u, s] of [[-w / 2 + 1, -1.3], [w / 2 - 1, -1.3]]) { F.tube(M.goSang, u, 0.7, s, 0.38, 0.38, 0.035, { sides: 30 }), F.tube(M.than, u, 0, s, 0.03, 0.2, 0.7), F.wall(u, 0, s, 0.6, 0.74, 0.6), F.tube(gloss("#8d5bb0"), u, 0.735, s, 0.035, 0.045, 0.14, { sides: 14 }), F.ball(cloth("#f0b93a"), u, 0.92, s, 0.05), chair(F, u, s + 0.62, 1, gloss("#e58fb0")), chair(F, u, s - 0.62, -1, gloss("#59b7a5")); }
      for (const q of [-1.6, 0, 1.6]) lampHang(F, q, -D + 2.2, 2.05, gloss("#a3492f"));
      F.plant(w / 2 - 0.5, -2.7, 1.1, "dai");
      thing(F, "Mua bánh su kem 15K", 0.2, 0.5, -D + 2.1, 3.8, 0.8, 0.5, "banhsu");
      const n = w / 2 - 0.24, B = Bw(F, D), E = Rw(F, w, -2), K = Lw(F, w, -2);
      for (let i = 0; i < 9; i++) for (const y of [0.45, 0.82]) { const u = -1.6 + i * 0.42; Math.abs(u - 0.45) < 0.2 || tag(F, u, y + 0.01, -D + 2.285, i + (y > 0.5 ? 2 : 0)); }
      for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) tag(F, -w / 2 + 1.1 + i * ((w - 3.2) / 4), 0.885 + r * 0.42, b + 0.383, i + r);
      for (const s of [-1, 1]) F.box(M.goToi, -0.6 + s * (w - 2.4) / 2, 0, b + 0.2, 0.05, 2.4, 0.36);
      F.box(M.goToi, -0.6, 0, b + 0.2, w - 2.46, 0.5, 0.36), [0, 1, 2, 3].forEach((i) => F.box(M.go, -0.6 - (w - 2.5) * 0.375 + i * (w - 2.5) * 0.25, 0.05, b + 0.385, (w - 2.5) * 0.25 - 0.03, 0.4, 0.016));
      // Giỏ mây trên nóc tủ kính, kẹp gắp, máy tính tiền
      for (const u of [-1.35, -0.75]) F.tube(c("#b07a42"), u, 1.2, -D + 2, 0.19, 0.14, 0.1, { sides: 24 }), F.add(c("#8f5f30"), new THREE.TorusGeometry(0.19, 0.014, 6, 26), u, 1.3, -D + 2, PI / 2), [0, 1, 2, 3, 4].forEach((i) => F.add(M.banhMi, new THREE.CapsuleGeometry(0.036, 0.13, 4, 10), u + Math.cos(i * 1.26) * 0.07, 1.32 + (i % 2) * 0.03, -D + 2 + Math.sin(i * 1.26) * 0.07, 1.3, i, 0));
      set(F, Goods.till(), 1.85, 1.2, -D + 1.95, PI), set(F, Goods.mug("#a3492f"), 1.45, 1.2, -D + 2.1);
      for (let i = 0; i < 4; i++) F.tube(M.than, w / 2 - 1.1 + i * 0.2, 1.68, b + 0.79, 0.022, 0.022, 0.03, { rx: PI / 2, sides: 12 }); F.box(H.LIGHT, w / 2 - 0.8, 1.38, b + 0.806, 0.58, 0.02, 0.006); for (let i = 0; i < 6; i++) F.add(M.banhMi, new THREE.CapsuleGeometry(0.034, 0.08, 4, 8), w / 2 - 1.02 + (i % 3) * 0.2, 1.06 + Math.floor(i / 3) * 0.17, b + 0.812, 0, 0, PI / 2);
      Goods.hang(B, [["dongho", n - 0.56, 2.35, "#a3492f"]]), Goods.hang(E, [["lanh", -0.6, 2.35], ["khen", 0.3, 1.6], ["khen", 0.3, 1.95]]), Goods.hang(K, [["lich", -0.6, 1.5], ["chua", -1.2, 0.8], ["o", 0.5, 0.4]]);
    },
    // Tiệm photo: hai máy in to, kệ giấy, sách đóng cuốn
    photo(F, w, D) {
      const b = -D + 0.24;
      for (const [u, q] of [[-w / 2 + 0.95, 0], [-w / 2 + 0.95, 1]]) {
        const d = -1.5 - q * 1.5;
        set(F, Goods.copier(), u - 0.05, 0, d), F.wall(u + 0.1, 0, d, 1.1, 1, 0.7);
      }
      counter(F, w * 0.17, -D + 1.7, w * 0.52, 0.6, gloss("#f7f3e6"));
      Goods.desk(F, w * 0.1, 0.97, -D + 1.66, { screen: "in", way: -1, pad: "#1f4f96" });
      const n = w / 2 - 0.24, B = Bw(F, D), E = Rw(F, w, -1.7), K = Lw(F, w, -2.2);
      set(F, Goods.pens("#c2353c"), w * 0.24, 0.97, -D + 1.84), set(F, Goods.pad(), w * 0.36, 0.97, -D + 1.8, 0.15), set(F, Goods.mug("#eab63a"), w * -0.04, 0.97, -D + 1.84);
      // Kệ bút viết treo vách, máy đóng gáy, chồng giấy nguyên ram
      for (const y of [1.25, 1.62, 1.99]) K.box(M.goSang, -0.1, y, 0.1, 2.4, 0.025, 0.2), line(K, 9, -1.15, 0.95, y + 0.025, 0.1, (i) => (i + Math.round(y * 9)) % 3 ? Goods.pens(["#c2353c", "#2f6ac0", "#48a35b", "#eab63a"][i % 4]) : [[M.trang, Goods.kit.soft(0.1, 0.13, 0.08)], [gloss(["#2f6ac0", "#e2607f"][i % 2]), Goods.kit.box(0.102, 0.05, 0.082, 0, 0.04, 0)]]), [-1, 0, 1].forEach((i) => tag(K, -0.1 + i * 0.8, y - 0.02, 0.203, i + 3));
      for (let i = 0; i < 6; i++) F.box(M.giay, n - 0.35, i * 0.1, -2.9, 0.3, 0.09, 0.42, { ry: (i % 3 - 1) * 0.05 }), F.box(gloss("#2f6ac0"), n - 0.35, i * 0.1 + 0.02, -2.9, 0.304, 0.05, 0.424, { ry: (i % 3 - 1) * 0.05 }); F.wall(n - 0.35, 0, -2.9, 0.36, 0.6, 0.46);
      Goods.hang(B, [["dongho", 0, 2.66 - 0.05, "#1f4f96"]]), Goods.hang(E, [["lanh", 0, 2.36], ["lich", -1.1, 1.3], ["o", 0.9, 0.4]]), set(F, Goods.bin("#1f4f96"), n - 0.3, 0, -0.6);
      for (let i = 0; i < 5; i++) F.box([M.giay, M.trang][i % 2], w * 0.3, 0.97 + i * 0.05, -D + 1.7, 0.24, 0.05, 0.32, { ry: R(0.1, -0.1) });
      const bay = (w - 0.9) / 3, tint = ["#2f6ac0", "#c2353c", "#48a35b", "#eab63a", "#25272a"];
      for (let r = 0; r < 5; r++) {
        F.box(M.sat, 0, 0.3 + r * 0.45, b + 0.2, w - 0.8, 0.025, 0.36);
        for (let k = 0; k < 3; k++) { const mid = (k - 1) * bay, n = Math.floor((bay - 0.2) / 0.078); // xen kẽ: một ngăn bìa còng, một ngăn ram giấy
          if ((r + k) % 2) for (let i = 0; i < n; i++) (i * 7 + r * 3) % 11 && set(F, Goods.binder(tint[(Math.floor(i / 4) + r + k) % 5]), mid - ((n - 1) * 0.078) / 2 + i * 0.078, 0.325 + r * 0.45, b + 0.21);
          else for (let i = 0; i < 4; i++) for (let j = 0; j < 2 + ((i * 3 + r + k) % 4); j++) set(F, Goods.ream(tint[(i + r) % 4]), mid + (i - 1.5) * 0.335, 0.325 + r * 0.45 + j * 0.058, b + 0.21, ((j * 3 + i) % 3 - 1) * 0.03);
        }
      }
      for (const s of [-0.5, 0.5]) F.box(M.sat, s * bay, 0.3, b + 0.2, 0.025, 1.85, 0.34);
      for (const s of [-1, 1]) F.box(M.sat, s * (w / 2 - 0.4), 0, b + 0.2, 0.04, 2.3, 0.36);
      F.wall(0, 0, b + 0.18, w - 0.8, 2.2, 0.36);
      const Q = H.frame(...pt(F, w / 2 - 0.24, -1.7), F.facing - PI / 2);
      frameArt(Q, 0, 1.7, 0.02, 1.5, 1, { lines: [["BẢNG GIÁ", 1.3], ["Đen trắng 300đ/tờ", 1], ["In màu 2K/tờ", 1], ["In luận văn lúc 2 giờ sáng: cố lên", 0.8]], bg: "#1f4f96", fg: "#ffffff" });
      for (let i = 0; i < 2; i++) chair(F, w / 2 - 0.6, -1.2 - i * 0.6, 0, gloss("#2f6ac0"));
      fan(F, 0.3, -2.4);
      thing(F, "Photo tập bài giảng 9K", -w / 2 + 1.1, 0.5, -2.2, 1.3, 0.7, 2.3, "photo");
    },
    // Nhà sách cũ: kệ kín ba vách, bàn chồng sách, thang gỗ, ghế bành
    sach(F, w, D) {
      const row = (Q, long, rows) => {
        Q.box(M.goToi, 0, 0, 0.02, long, 0.1 + rows * 0.42, 0.03), Q.wall(0, 0, 0.16, long, 2.4, 0.32);
        for (let r = 0; r <= rows; r++) { Q.box(M.goToi, 0, 0.08 + r * 0.42, 0.16, long, 0.035, 0.29); if (r < rows) for (let u = -long / 2 + 0.05, e; u < long / 2 - 0.3; u = e + 0.05) { e = Math.min(long / 2 - 0.05, u + R(1.5, 0.7)), Goods.books(Q, u, e, 0.115 + r * 0.42, 0.18, 0.34); } }
        Q.box(M.goToi, 0, 0.1 + rows * 0.42, 0.17, long + 0.06, 0.07, 0.36), Q.box(M.goToi, 0, 0, 0.17, long, 0.08, 0.3);
        for (let u = -long / 2; u <= long / 2 + 0.01; u += long / Math.max(1, Math.round(long / 1.5))) Q.box(M.goToi, u, 0, 0.16, 0.04, 0.12 + rows * 0.42, 0.31);
      };
      const deep = D - 1.2;
      row(H.frame(...pt(F, 0, -D + 0.24), F.facing), w - 0.6, 6);
      row(H.frame(...pt(F, -w / 2 + 0.24, -D / 2 - 0.1), F.facing + PI / 2), deep - 0.4, 6), row(H.frame(...pt(F, w / 2 - 0.24, -D / 2 - 0.1), F.facing - PI / 2), deep - 0.4, 6);
      table(F, 0, -2.2, 1.6, 0.9, M.go, 0.7, M.goToi);
      for (let i = 0; i < 7; i++) for (let j = 0; j < 2 + (i % 4); j++) { // chồng sách nằm: bìa, ruột giấy, gáy chữ
        const x = -0.62 + (i % 4) * 0.4, z = -2.42 + Math.floor(i / 4) * 0.44, y = 0.7 + j * 0.045, ry = ((i * 5 + j * 3) % 7 - 3) * 0.05, k = (i * 3 + j) % 8, q = c(["#8a2a2a", "#1f4f6b", "#2f5a3a", "#5a3a6b", "#c98a3a", "#2b2d33", "#b8583a", "#e8dfc8"][k]);
        set(F, [[q, Goods.kit.box(0.2, 0.004, 0.28, 0, 0.0385, 0)], [q, Goods.kit.box(0.2, 0.004, 0.28)], [M.giay, Goods.kit.box(0.194, 0.034, 0.27, 0, 0.004, 0)], [Goods.PAPER, Goods.plane(Goods.ART.gay[k], 0.042, 0.28).rotateZ(PI / 2).translate(0, 0.021, 0.1405)]], x, y, z, ry);
      }
      F.sign([["Cuốn nào cũng 20K", 1.2], ["Cuốn dày thì nặng hơn", 0.8]], 0, 0.36, -1.73, 1.2, 0.34, { bg: "#5a3d2a", fg: "#f7e3b5", lit: false });
      // Thang gỗ dựa kệ, ghế bành với đèn đọc sách
      for (const s of [-0.2, 0.2]) F.rod(M.goSang, [-w / 2 + 1.25 + s, 0, -D + 1.3], [-w / 2 + 1.25 + s, 2.5, -D + 0.6], 0.022);
      for (let i = 1; i < 8; i++) F.rod(M.goSang, [-w / 2 + 1.05, i * 0.31, -D + 1.3 - i * 0.087], [-w / 2 + 1.45, i * 0.31, -D + 1.3 - i * 0.087], 0.016, 6);
      const u = w / 2 - 1.15, d = -D + 1.3, red = cloth("#8a3f35");
      F.box(red, u, 0.12, d, 0.74, 0.32, 0.7), F.box(red, u, 0.4, d - 0.3, 0.74, 0.6, 0.18), [-1, 1].forEach((s) => F.box(red, u + s * 0.35, 0.12, d + 0.02, 0.15, 0.52, 0.72)), F.box(cloth("#d9a441"), u, 0.44, d - 0.14, 0.34, 0.3, 0.1, { rx: -0.2 }), F.wall(u, 0, d, 0.8, 0.95, 0.75);
      for (const q of [-1, 1]) lampHang(F, q, -2.2, 2.05, M.dong);
      thing(F, "Lục chồng sách cũ", 0, 0.6, -2.2, 1.7, 0.6, 1, "sachcu"), thing(F, "Mua một cuốn 20K", 0, 0.5, -D + 0.5, w - 2.6, 1.7, 0.4, "muasach");
      // Đèn đọc sách cạnh ghế bành, bàn nhỏ có tách trà, thảm, quả địa cầu
      F.box(cloth("#8a3f35"), 0, 0.004, -2.2, 2.7, 0.012, 1.9), F.box(cloth("#d9b46a"), 0, 0.006, -2.2, 2.5, 0.013, 1.7), F.box(cloth("#8a3f35"), 0, 0.008, -2.2, 2.3, 0.0135, 1.5);
      F.tube(M.goToi, u - 0.68, 0, d + 0.05, 0.05, 0.14, 0.46), F.tube(M.go, u - 0.68, 0.46, d + 0.05, 0.21, 0.21, 0.03, { sides: 26 }), set(F, Goods.mug("#f3f1ea"), u - 0.68, 0.49, d + 0.08), F.wall(u - 0.68, 0, d + 0.05, 0.36, 0.5, 0.36);
      F.tube(M.dong, u + 0.1, 0, d - 0.42, 0.12, 0.13, 0.025, { sides: 20 }), F.rod(M.dong, [u + 0.1, 0.02, d - 0.42], [u + 0.1, 1.5, d - 0.42], 0.012), F.add(cloth("#f0d9a8"), new THREE.CylinderGeometry(0.1, 0.19, 0.22, 22, 1, true), u + 0.1, 1.55, d - 0.42), F.ball(M.den1, u + 0.1, 1.52, d - 0.42, 0.045);
      F.tube(M.goToi, 0.62, 0.7, -1.9, 0.07, 0.09, 0.03), F.ball(gloss("#3f86b8"), 0.62, 0.86, -1.9, 0.11), F.add(M.dong, new THREE.TorusGeometry(0.125, 0.006, 6, 30, PI * 1.2), 0.62, 0.86, -1.9, 0, 0.4, -0.5); for (let i = 0; i < 5; i++) F.ball(c("#8fb05a"), 0.62 + Math.cos(i * 1.4) * 0.075, 0.86 + Math.sin(i * 2.2) * 0.05, -1.9 + Math.sin(i * 1.4) * 0.075, 0.042);
    },
    // Quán net: hai dãy máy, ghế chơi game, đèn tím
    net(F, w, D) {
      const purple = SCREEN("#9a7bff"), cyan = SCREEN("#7ff0ff");
      for (const s of [-1, 1]) {
        const Q = H.frame(...pt(F, s * (w / 2 - 0.24), -D / 2 + 0.2), F.facing - s * PI / 2), long = D - 2;
        Q.box(M.than, 0, 0.7, 0.3, long, 0.05, 0.58), Q.wall(0, 0, 0.3, long, 0.76, 0.58), Q.box(s > 0 ? purple : cyan, 0, 2.5, 0.03, long, 0.04, 0.03), Q.box(s > 0 ? purple : cyan, 0, 0.68, 0.59, long, 0.014, 0.01);
        for (let i = 0; i < 4; i++) {
          const u = -long / 2 + (i + 0.5) * (long / 4), on = (i * 3 + (s > 0 ? 1 : 0)) % 4;
          Goods.desk(Q, u, 0.75, 0.17, { screen: ["nhay", "dua", "phim", "khoa"][on], glow: s > 0 ? "#9a7bff" : "#7ff0ff", pad: "#25272a", ears: on % 2 ? "#c2353c" : "#2f6ac0", towerAt: [u - 0.36, 0, 0.25] });
          const seatM = gloss(["#c2353c", "#25272a", "#2f6ac0", "#25272a"][i]);
          // Ghế chơi game: nệm, lưng cao có cánh ôm vai, gối cổ, tay vịn
          Goods.put(Q, [[M.than, Goods.kit.soft(0.48, 0.09, 0.46, 0, 0.44, 0)], [seatM, Goods.kit.soft(0.34, 0.03, 0.42, 0, 0.52, -0.01)], ...[-1, 1].flatMap((e) => [[seatM, Goods.kit.soft(0.07, 0.11, 0.42, e * 0.215, 0.46, 0)], [M.than, Goods.kit.soft(0.06, 0.03, 0.27, e * 0.3, 0.72, 0)], [M.sat, Goods.kit.box(0.03, 0.26, 0.05, e * 0.3, 0.47, 0.03)]]), ...[[M.than, Goods.kit.soft(0.4, 0.74, 0.07, 0, 0, 0)], [seatM, Goods.kit.soft(0.24, 0.5, 0.03, 0, 0.12, -0.035)], [seatM, Goods.kit.soft(0.09, 0.3, 0.11, -0.19, 0.34, -0.02)], [seatM, Goods.kit.soft(0.09, 0.3, 0.11, 0.19, 0.34, -0.02)], [M.trang, Goods.kit.soft(0.2, 0.09, 0.05, 0, 0.6, -0.05)]].map(([q, k]) => [q, k.rotateX(0.13).translate(0, 0.54, 0.19)])], u, 0, 0.95), Q.tube(M.sat, u, 0.08, 0.94, 0.03, 0.03, 0.36), Q.wall(u, 0, 1, 0.46, 1.2, 0.5);
          for (let j = 0; j < 5; j++) { const a = (j * PI * 2) / 5; Q.rod(M.sat, [u, 0.09, 0.94], [u + Math.cos(a) * 0.25, 0.05, 0.94 + Math.sin(a) * 0.25], 0.016, 5); }
        }
      }
      counter(F, 0, -D + 0.95, 1.7, 0.5, M.than, gloss("#2a2d3a")), F.box(purple, 0, 0.5, -D + 1.21, 1.6, 0.03, 0.01);
      line(F, 5, -0.72, -0.3, 0.97, -D + 0.86, () => one(11, 0.19)), Goods.desk(F, 0.25, 0.97, -D + 0.9, { screen: "quay", way: -1, pad: "#3a2a5a" }), set(F, one(0, 0.126), -0.55, 0.97, -D + 1.08), set(F, one(4, 0.126), -0.46, 0.97, -D + 1.1);
      const n = w / 2 - 0.24, B = Bw(F, D); fridge(F, -n + 0.42, -D + 0.56);
      Goods.hang(B, [["dongho", -n + 1.15, 2.2, "#9a7bff"], ["lanh", n - 0.7, 2.42], ["chua", n - 0.35, 0.9]]), set(F, Goods.bin("#25272a"), n - 0.35, 0, -D + 0.5);
      for (let i = 0; i < 3; i++) F.box(cloth(i % 2 ? "#2b2450" : "#1d2438"), 0, 0.004 + i * 0.002, -D / 2 + 0.3, 1.5 - i * 0.3, 0.01 + i * 0.001, 2.6 - i * 0.4);
      F.sign([["NET 417", 1.4], ["Mì gói 15K, thêm trứng 5K", 0.8], ["Chửi thề phạt 2K, bỏ heo đất", 0.7]], 0, 2.1, -D + 0.26, 2.3, 0.8, { bg: "#14161f", fg: "#8ff0ff" });
      thing(F, "Ngồi thử một máy", w / 2 - 0.6, 0.7, -D / 2 + 0.2, 0.8, 0.7, D - 2.2, "choinet"), fan(F, 0, -2.2);
    },
    // Kem cây: tủ kem, bàn thấp, tranh
    kem(F, w, D) {
      const b = -D + 0.24, mint = gloss("#59b7a5");
      F.box(M.trang, -0.5, 0, -D + 2, 2.4, 0.8, 0.8), F.box(mint, -0.5, 0.3, -D + 2.405, 2.4, 0.2, 0.01), F.box(CLEAR, -0.5, 0.8, -D + 2, 2.3, 0.3, 0.74), F.box(M.inox, -0.5, 1.1, -D + 1.8, 2.34, 0.03, 0.4), F.wall(-0.5, 0, -D + 2, 2.4, 1.1, 0.8);
      for (let i = 0; i < 6; i++) { const u = -1.4 + i * 0.36; F.tube(M.inox, u, 0.72, -D + 2.05, 0.15, 0.14, 0.12, { sides: 20 }), F.ball(gloss(["#fff3e0", "#e58fb0", "#7a4a2a", "#a8d08a", "#f0c64a", "#8d6bc0"][i]), u, 0.84, -D + 2.05, 0.135, 0.5); }
      for (const y of [1.3, 1.75, 2.2]) F.box(M.goSang, 0, y, b + 0.15, w - 1.2, 0.03, 0.28), H.rack(F, -w / 2 + 0.8, w / 2 - 0.8, y + 0.03, b + 0.15, 0.24, undefined, 0.143);
      F.box(M.goSang, 1.45, 0, -D + 2, 0.5, 0.86, 0.6), F.wall(1.45, 0, -D + 2, 0.5, 0.9, 0.6); for (let i = 0; i < 8; i++) F.add(c("#d9a45a"), new THREE.ConeGeometry(0.035, 0.14, 12), -1.5 + (i % 4) * 0.1, 1.2, -D + 1.73 + Math.floor(i / 4) * 0.13, PI);
      for (const [u, d] of [[-w / 2 + 0.95, -1.2], [w / 2 - 0.95, -1.2], [w / 2 - 0.95, -2.5]]) { F.tube(mint, u, 0.5, d, 0.34, 0.34, 0.035, { sides: 26 }), F.tube(M.trang, u, 0, d, 0.03, 0.18, 0.5), F.wall(u, 0, d, 0.5, 0.54, 0.5); for (const s of [-1, 1]) seat(F, u, d + s * 0.5, gloss(s > 0 ? "#f0b93a" : "#e58fb0")); }
      const L = H.frame(...pt(F, -w / 2 + 0.24, -1.8), F.facing + PI / 2);
      frameArt(L, 0, 1.75, 0.02, 1.3, 0.9, { bg: "#fff4d8" }, (g, W, h) => { // cây kem mặt cười
        g.fillStyle = "#c98a4a", g.fillRect(W * 0.47, h * 0.62, W * 0.06, h * 0.22), (g.fillStyle = "#e58fb0"), g.beginPath(), g.roundRect(W * 0.36, h * 0.1, W * 0.28, h * 0.56, W * 0.13), g.fill(), (g.fillStyle = "#fff3e0"), g.beginPath(), g.roundRect(W * 0.36, h * 0.1, W * 0.28, h * 0.24, [W * 0.13, W * 0.13, 6, 6]), g.fill(), (g.fillStyle = "#5a3322");
        for (const s of [-1, 1]) g.beginPath(), g.arc(W * (0.5 + s * 0.06), h * 0.42, W * 0.014, 0, 7), g.fill(); (g.strokeStyle = "#5a3322"), (g.lineWidth = W * 0.01), g.beginPath(), g.arc(W * 0.5, h * 0.45, W * 0.035, 0.2, PI - 0.2), g.stroke();
        H.put(g, "Ăn nhanh kẻo chảy", W / 2, h * 0.92, W * 0.8, h * 0.1, { color: "#b8453a" });
      });
      thing(F, "Mua kem chuối 8K", -0.5, 0.8, -D + 2.05, 2.4, 0.5, 0.8, "kemchuoi"), fan(F, 0, -2.2);
      const n = w / 2 - 0.24, E = Rw(F, w, -1.9), B = Bw(F, D);
      for (let i = 0; i < 6; i++) tag(F, -1.4 + i * 0.36, 0.72, -D + 2.413, i), F.rod(M.inox, [-1.36 + i * 0.36, 0.86, -D + 2.05], [-1.3 + i * 0.36, 1.02, -D + 1.9], 0.009, 7), F.box(M.than, -1.29 + i * 0.36, 1.0, -D + 1.88, 0.03, 0.03, 0.06);
      for (let i = 0; i < 9; i++) F.box(i % 2 ? M.trang : gloss("#e58fb0"), -1.57 + i * 0.267, 0.02, -D + 2.408, 0.267, 0.26, 0.012); // thân tủ kẻ sọc
      F.add(mint, new THREE.CylinderGeometry(0.06, 0.06, 2.5, 16, 1, false, 0, PI), -0.5, 1.16, -D + 1.97, 0, 0, PI / 2);
      set(F, Goods.till(), 1.45, 0.86, -D + 2.02, PI), line(F, 3, -0.2, 0.3, 1.13, -D + 1.8, (i) => [[M.kinh, Goods.kit.cyl(0.05, 0.05, 0.13, 0, 0, 0, 16)], [gloss(["#7a4a2a", "#e2607f", "#f0b93a"][i]), Goods.kit.cyl(0.045, 0.045, 0.09, 0, 0.004, 0, 16)], [M.do, Goods.kit.cyl(0.053, 0.053, 0.02, 0, 0.13, 0, 16)]]);
      F.box(M.goToi, 0, 0, b + 0.2, w - 1.2, 1.0, 0.36), F.box(M.goSang, 0, 1.0, b + 0.2, w - 1.14, 0.035, 0.4), F.wall(0, 0, b + 0.2, w - 1.2, 1, 0.36); for (let i = 0; i < 6; i++) { const s = (w - 1.3) / 6, x = -(w - 1.3) / 2 + (i + 0.5) * s; F.box(mint, x, 0.07, b + 0.386, s - 0.04, 0.86, 0.014), F.ball(M.dong, x + (i % 2 ? -1 : 1) * (s / 2 - 0.07), 0.55, b + 0.4, 0.016); }
      Goods.hang(E, [["lanh", 0, 2.36], ["lich", -0.8, 1.45], ["khen", 0.1, 1.55], ["o", 0.9, 0.4]]), Goods.hang(B, [["dongho", 0, 2.72, "#59b7a5"]]), set(F, Goods.bin("#59b7a5"), -n + 0.3, 0, -2.3);
    },
    // Tạp hóa: kệ cao, bao gạo, hũ kẹo, dây treo gói lẻ
    taphoa(F, w, D, o) {
      const { u0, u1 } = o, mid = (u0 + u1) / 2, wide = u1 - u0, b = -D + 0.24;
      for (let r = 0; r < 6; r++) F.box(M.go, mid, 0.3 + r * 0.4, b + 0.18, wide - 0.6, 0.03, 0.34), H.rack(F, u0 + 0.34, u1 - 0.34, 0.33 + r * 0.4, b + 0.2, 0.3);
      F.wall(mid, 0, b + 0.16, wide - 0.5, 2.4, 0.34);
      const Q = H.frame(...pt(F, u1 - 0.24, -D / 2 - 0.4), F.facing - PI / 2);
      for (let r = 0; r < 5; r++) Q.box(M.go, 0, 0.3 + r * 0.44, 0.15, D - 2.6, 0.03, 0.28), H.rack(Q, -(D - 2.7) / 2, (D - 2.7) / 2, 0.33 + r * 0.44, 0.16, 0.3, undefined, 0.133);
      Q.wall(0, 0, 0.15, D - 2.6, 2.2, 0.3);
      counter(F, u0 + 0.75, -2.5, 0.62, 1.7, M.goSang, M.go);
      const S = H.frame(...pt(F, u0 + 0.24, -2.6), F.facing + PI / 2), mx = (u0 + u1) / 2 + 0.28; // vách sau lưng quầy, và sạp nhỏ giữa tiệm
      for (const y of [1.34, 1.7, 2.06]) S.box(M.go, 0, y, 0.12, 3.2, 0.028, 0.24), H.rack(S, -1.5, 1.5, y + 0.028, 0.13, 0.24, undefined, 0.113);
      for (const u of [-1.5, 0, 1.5]) S.box(M.goToi, u, 1.14, 0.05, 0.035, 0.94, 0.05);
      table(F, mx, -2.35, 0.86, 1.1, M.goSang, 0.56, M.goToi), F.box(M.go, mx, 0.16, -2.35, 0.78, 0.025, 1);
      set(F, Goods.eggs(4), mx - 0.2, 0.56, -2.02, 0.06), set(F, Goods.eggs(2), mx + 0.2, 0.56, -2.04, -0.05);
      F.box(M.go, mx, 0.56, -2.62, 0.78, 0.13, 0.48); // thùng gỗ trái cây, lót rơm
      for (let i = 0; i < 24; i++) { const u = mx - 0.3 + (i % 6) * 0.12, k = Math.floor(i / 6); F.ball(gloss(i % 6 < 2 ? "#e0852f" : i % 6 < 4 ? "#6fa84a" : "#c2353c"), u, 0.7 + (k % 2) * 0.03, -2.8 + k * 0.12, 0.055); }
      for (const [u, q] of [[-0.26, "#e07b35"], [0, "#2f6ac0"], [0.26, "#e58fb0"]]) for (let j = 0; j < 4; j++) F.tube(gloss(q), mx + u, 0.185 + j * 0.05, -2.2, 0.115, 0.085, 0.07, { sides: 20 }), F.tube(gloss(q), mx + u, 0.185 + j * 0.05, -2.58, 0.115, 0.085, 0.07, { sides: 20 }); // thau nhựa úp chồng
      [1, 3].forEach((i, k) => tag(F, mx + (k ? 0.2 : -0.2), 0.54, -1.79, i));
      for (const [u, q] of [[0.1, "#c2353c"], [0.34, "#2f8f55"], [0.58, "#eab63a"]]) F.rod(M.goSang, [u0 + 0.34, 0.5, -0.5 - u], [u0 + 0.3, 1.5, -0.5 - u], 0.012, 8), F.box(gloss(q), u0 + 0.34, 0.44, -0.5 - u, 0.07, 0.08, 0.16), F.add(c("#d9b56b"), new THREE.CylinderGeometry(0.04, 0.12, 0.42, 14, 1).scale(0.5, 1, 1.1), u0 + 0.35, 0.22, -0.5 - u); // chổi dựng vách
      [["#d8453f", -1.9], ["#f0b93a", -2.12], ["#48a35b", -2.34], ["#e58fb0", -2.56]].forEach(([q, d]) => (F.tube(M.kinh, u0 + 0.75, 0.97, d, 0.09, 0.09, 0.2, { sides: 18 }), F.tube(M.do, u0 + 0.75, 1.17, d, 0.095, 0.095, 0.03, { sides: 18 }), [0, 1, 2, 3, 4, 5].forEach((i) => F.ball(gloss(q), u0 + 0.71 + (i % 2) * 0.08, 1.0 + Math.floor(i / 2) * 0.05, d + (i % 3) * 0.03 - 0.03, 0.03))));
      F.box(gloss("#f3f1ea"), u0 + 0.75, 0.97, -3.05, 0.34, 0.09, 0.3), F.box(M.inox, u0 + 0.75, 1.075, -3.05, 0.34, 0.014, 0.28), F.tube(M.sat, u0 + 0.75, 1.055, -3.05, 0.03, 0.03, 0.03), F.box(SCREEN("#ff6a4a"), u0 + 0.922, 1.0, -3.05, 0.004, 0.035, 0.12); // cân đồng hồ số
      for (const [i, q] of ["#e9dcc0", "#d9c69a", "#f0e6cf"].entries()) set(F, Goods.sack(q), mid + 0.3 + i * 0.52, 0, b + 0.75, (i - 1) * 0.08), F.sign([[["GẠO THƠM", "GẠO DẺO", "NẾP"][i], 1]], mid + 0.3 + i * 0.52, 0.27, b + 0.914, 0.3, 0.14, { bg: "#c93a40", fg: "#ffffff", lit: false, frame: false }), F.wall(mid + 0.3 + i * 0.52, 0, b + 0.75, 0.44, 0.5, 0.4);
      for (let s = 0; s < 4; s++) { const u = u0 + 0.6 + s * 0.24; F.rod(M.trang, [u, G - 0.1, -1.3], [u, 1.75, -1.3], 0.005, 4); for (let i = 0; i < 7; i++) F.box(gloss(["#d8453f", "#2f78c4", "#f0b93a", "#48a35b"][s]), u, 1.75 + i * 0.13, -1.3, 0.09, 0.11, 0.02, { ry: 0.4 * ((i % 3) - 1) }); }
      F.sign([["CÓ BÁN THIẾU", 1.3], ["cho người nào trả rồi", 0.8]], u0 + 0.75, 1.72, b + 0.4, 1.0, 0.3, { bg: "#fdf6dc", fg: "#b8323a", lit: false });
      thing(F, "Mua kẹo dừa 5K", u0 + 0.75, 0.9, -2.5, 0.7, 0.5, 1.7, "keodua");
      set(F, Goods.calendar(), u0 + 0.75, 2.1, b + 0.005), set(F, Goods.pad(), u0 + 0.78, 0.97, -2.84, 1.2), set(F, Goods.pens("#2f8f55"), u0 + 0.58, 0.97, -3.24);
      for (const [x, z] of [[u1 - 0.75, -0.75], [u1 - 1.35, -0.7]]) F.box(gloss(x > u1 - 1 ? "#c2353c" : "#2f6ac0"), x, 0, z, 0.44, 0.27, 0.32), [0, 1, 2, 3, 4, 5].forEach((i) => set(F, one(x > u1 - 1 ? 2 : 8, 0.2), x - 0.14 + (i % 3) * 0.14, 0.14, z - 0.07 + Math.floor(i / 3) * 0.14)), [0, 1, 2].forEach((i) => F.box(M.than, x - 0.13 + i * 0.13, 0.17, z + 0.162, 0.08, 0.04, 0.004)), F.wall(x, 0, z, 0.44, 0.4, 0.32); // két nước ngọt
    },
    // Hai tiệm mỏng đầu hẻm: đứng ở bậc cửa là với tới hàng
    vangma(F, w, D) {
      const b = -D + 0.24;
      const long = w - 0.7, bay = long / 4, z = b + 0.17, at = (k) => -long / 2 + (k + 0.5) * bay, A = Goods.ART;
      for (let r = 0; r < 5; r++) F.box(M.goToi, 0, 0.5 + r * 0.42, z, long, 0.03, 0.32), F.box(M.goSang, 0, 0.498 + r * 0.42, z + 0.165, long, 0.034, 0.012);
      for (let k = 0; k <= 4; k++) F.box(M.goToi, -long / 2 + k * bay, 0.48, z, 0.045, 2.14, 0.33);
      F.box(M.goToi, 0, 2.6, z, long + 0.08, 0.06, 0.38), F.box(M.do, 0, 0.5, b + 0.012, long, 2.1, 0.012);
      const y = (r) => 0.532 + r * 0.42, half = bay / 2 - 0.16, span = (k, r, m, make, dz = 0.02, ry = 0) => (line(F, m, at(k) - half, at(k) + half, y(r), z + dz, make, ry), [-1, 1].forEach((s) => tag(F, at(k) + s * half * 0.6, y(r) - 0.018, z + 0.174, k + r + s + 1)));
      const pile = (art, a, e, high, n) => Array.from({ length: n }, (_, i) => Goods.wad(art, a, e, high).map(([q, g]) => [q, g.rotateY(((i * 5) % 3 - 1) * 0.06).translate(0, i * (high + 0.004), 0)])).flat();
      // Ngăn 1: giấy vàng, giấy bạc từng xấp. Ngăn 2: nhang. Ngăn 3: đèn cầy, thỏi vàng. Ngăn 4: đồ giấy
      for (let r = 0; r < 5; r++) span(0, r, 5, (i) => r % 2 ? pile(A.tien[(i + (r >> 1)) % 2], 0.19, 0.1, 0.045, 3 + ((i + r) % 3)) : pile(A.vang, 0.17, 0.17, 0.05, 2 + ((i * 2 + r) % 4)), 0.02, (i) => (r % 2 ? PI / 2 : 0) + ((i % 3) - 1) * 0.05);
      for (let r = 0; r < 5; r++) span(1, r, r % 2 ? 9 : 7, (i) => (r % 2 ? Goods.incenseBox() : Goods.incense(13)), r % 2 ? 0.07 : 0.05, (i) => (r % 2 ? 0 : i * 0.7));
      for (const r of [0, 3]) span(2, r, 10, (i) => Goods.candle(i % 2 ? 0.25 : 0.25 - (r ? 0.05 : 0)), 0.04);
      for (const r of [1, 4]) F.box(M.do, at(2), y(r), z + 0.03, bay - 0.16, 0.03, 0.24), F.box(M.dong, at(2), y(r) + 0.026, z + 0.03, bay - 0.18, 0.006, 0.22), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((i) => set(F, Goods.ingot(1.15), at(2) - half + (i % 7 + (i > 6 ? 0.5 + 1 : 0)) * ((half * 2) / 6.4), y(r) + 0.032 + (i > 6 ? 0.05 : 0), z + 0.06)), [0, 1, 2, 3, 4, 5].forEach((i) => set(F, Goods.ingot(1.15), at(2) - half + 0.06 + i * ((half * 2) / 6), y(r) + 0.032, z - 0.03)), tag(F, at(2), y(r) - 0.018, z + 0.174, r + 2);
      span(2, 2, 6, () => [[M.trang, Goods.kit.box(0.1, 0.2, 0.03)], [Goods.PAPER, Goods.plane(A.may, 0.098, 0.198).translate(0, 0.1, 0.0158)]], 0.07);
      for (const r of [1, 3]) span(3, r, 4, (i) => Goods.pack((i + r) % 2 ? "ao" : "dep", 0.26, 0.3).map(([q, g]) => [q, g.rotateX(-0.1)]), 0.09);
      for (const r of [0, 2, 4]) span(3, r, 3, () => Goods.house().map(([q, g]) => [q, g.scale(0.78, 0.74, 0.86)]), 0.0);
      F.box(M.goToi, 0, 0, z, long, 0.48, 0.32), F.wall(0, 0, b + 0.16, w - 0.6, 2.4, 0.36);
      for (let i = 0; i < 8; i++) { const s = long / 8, x = -long / 2 + (i + 0.5) * s; F.box(M.go, x, 0.06, z + 0.166, s - 0.05, 0.37, 0.014), F.box(M.goToi, x, 0.1, z + 0.172, s - 0.17, 0.29, 0.012), F.ball(M.dong, x + (i % 2 ? -1 : 1) * (s / 2 - 0.05), 0.26, z + 0.184, 0.016); }
      // Lư hương với mâm bông trên đôn gỗ, rổ giấy cuộn
      const q = -long / 2 + 0.3, e = -0.6;
      F.box(M.goToi, q, 0, e, 0.46, 0.6, 0.4), F.box(M.goSang, q, 0.6, e, 0.52, 0.03, 0.46), F.wall(q, 0, e, 0.5, 0.95, 0.46), F.add(M.dong, new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.035, 0.03], [0.1, 0.07], [0.115, 0.13], [0.09, 0.17], [0.105, 0.185], [0.095, 0.185], [0.08, 0.165]].map((p) => new THREE.Vector2(...p)), 24), q, 0.63, e), F.tube(M.beTong, q, 0.78, e, 0.085, 0.085, 0.012, { sides: 20 });
      for (let i = 0; i < 5; i++) F.rod(c("#8a5a34"), [q + Math.cos(i * 1.3) * 0.03, 0.78, e + Math.sin(i * 1.3) * 0.03], [q + Math.cos(i * 1.3) * 0.05, 1.03, e + Math.sin(i * 1.3) * 0.05], 0.003, 4), F.ball(SCREEN("#ff7a3a"), q + Math.cos(i * 1.3) * 0.05, 1.03, e + Math.sin(i * 1.3) * 0.05, 0.005);
      steam.push(F.P(q, 1.08, e));
      const o = long / 2 - 0.25;
      F.tube(c("#b07a42"), o, 0, e, 0.24, 0.18, 0.34, { sides: 26 }), F.add(c("#8f5f30"), new THREE.TorusGeometry(0.24, 0.018, 6, 28), o, 0.34, e, PI / 2), F.wall(o, 0, e, 0.44, 0.6, 0.44); for (let i = 0; i < 9; i++) F.rod([gloss("#c2353c"), c("#f0cf6a"), gloss("#d9a441")][i % 3], [o + Math.cos(i * 2.4) * 0.1, 0.1, e + Math.sin(i * 2.4) * 0.1], [o + Math.cos(i * 2.4) * 0.17, 0.68 + (i % 3) * 0.06, e + Math.sin(i * 2.4) * 0.17], 0.026, 12);
      for (const [i, u] of [-2, -1, 0, 1, 2].entries()) F.rod(M.than, [u, G - 0.1, -0.5], [u, 2.84, -0.5], 0.004, 4), set(F, Goods.lantern(i % 2 ? "#e0a53a" : "#c2353c", i % 2 ? 0.95 : 1.15), u, 2.84, -0.5);
      thing(F, "Mua đèn lồng giấy 15K", 0, 0.6, b + 0.2, w - 0.8, 1.7, 0.4, "denlong");
    },
    diennuoc(F, w, D) {
      const b = -D + 0.24;
      F.box(M.goSang, 0, 1.1, b + 0.03, w - 0.6, 1.55, 0.03);
      for (let i = 0; i < 9; i++) { const u = -w / 2 + 0.6 + i * 0.3; F.add(dye("gloss", ["#2f6ac0", "#25272a", "#eab63a"][i % 3]), new THREE.TorusGeometry(0.11, 0.028, 8, 22), u, 2.4, b + 0.09), F.box([M.do, M.sat, M.vangTuoi][i % 3], u, 1.72, b + 0.07, 0.04, 0.34, 0.03), F.box(M.trang, u, 1.2, b + 0.08, 0.13, 0.18, 0.05); }
      for (let i = 0; i < 5; i++) { const u = 0.75 + (i % 3) * 0.62, y = i < 3 ? 2.25 : 1.6; F.tube(M.trang, u, y - 0.03, b + 0.1, 0.13, 0.13, 0.05, { rx: PI / 2, sides: 24 }), F.add(gloss("#8fc7dd"), new THREE.TorusGeometry(0.15, 0.012, 6, 24), u, y, b + 0.14); for (let j = 0; j < 3; j++) { const a = (j * PI * 2) / 3; F.box(gloss("#5aa7c4"), u + Math.cos(a) * 0.07, y - 0.03 + Math.sin(a) * 0.07, b + 0.14, 0.11, 0.05, 0.01, { rz: a }); } }
      for (let i = 0; i < 9; i++) F.rod(gloss(["#5b7fa8", "#e8e4d8", "#d9713a"][i % 3]), [-w / 2 + 0.4 + i * 0.07, 0, -0.45 - (i % 3) * 0.06], [-w / 2 + 0.36 + i * 0.07, 2.2, b + 0.2], 0.026, 9);
      F.box(M.goToi, 0.5, 0, b + 0.2, w - 2, 0.9, 0.36), F.wall(0, 0, b + 0.2, w - 0.6, 2.4, 0.36);
      for (let i = 0; i < 10; i++) F.box(dye("matte", ["#c89b62", "#eab63a", "#dcebf7"][i % 3]), -0.7 + i * 0.28, 0.9, b + 0.2, 0.2, R(0.2, 0.12), 0.2);
      for (const u of [-1, 0.4, 1.8]) F.rod(M.than, [u, G - 0.1, -0.5], [u, 2.72, -0.5], 0.006, 4), F.ball(M.den1, u, 2.66, -0.5, 0.06);
      thing(F, "Mua bóng đèn 25K", 0.4, 0.9, b + 0.2, w - 2, 0.9, 0.5, "bongden");
    },
    // Đồn công an phường: quầy trực ban, ghế chờ, bàn đường dây nóng, tủ tang vật, bảng nhận mặt
    congan(F, w, D) {
      const b = -D + 0.24, side = w / 2 - 0.24, green = gloss("#3f6b4f"), navy = gloss("#1f4f96");
      counter(F, -0.5, -3.3, 3.4, 0.62, green, M.goSang, 0.98);
      F.sign([["TRỰC BAN", 1]], -0.5, 0.56, -2.975, 1.7, 0.36, { bg: "#fdf6dc", fg: "#234a34", lit: false, frame: false });
      Goods.desk(F, -1.4, 1.03, -3.36, { screen: "don", way: -1, pad: "#1f4f96" }), set(F, Goods.pens("#234a34"), -0.05, 1.03, -3.12), set(F, Goods.mug("#f3f1ea"), -0.98, 1.03, -3.12);
      F.box(M.trang, -0.5, 1.03, -3.22, 0.44, 0.025, 0.3), F.box(navy, -0.5, 1.032, -3.06, 0.46, 0.012, 0.02), F.rod(navy, [-0.3, 1.065, -3.28], [-0.42, 1.065, -3.16], 0.008, 6); // sổ trực
      F.box(M.do, 0.55, 1.03, -3.32, 0.22, 0.07, 0.2), F.rod(M.do, [0.45, 1.13, -3.32], [0.65, 1.13, -3.32], 0.028, 10), bell(F, 0.95, 1.03, -3.14);
      F.sign([["CÔNG AN PHƯỜNG BỜ KÊNH", 1.3], ["Tiếp dân tại quầy này, không tiếp qua cuộc gọi video", 0.72]], -0.5, 2.24, b + 0.02, 4.4, 0.86, { bg: "#a8242c", fg: "#ffe08a", lit: true });
      // Ghế chờ dọc vách trái, máy bấm số, bình nước
      for (let i = 0; i < 4; i++) chair(F, -side + 0.36, -1.15 - i * 0.56, 0, navy), F.box(navy, -side + 0.18, 0.6, -1.15 - i * 0.56, 0.035, 0.34, 0.42);
      set(F, Goods.ticketer(), -1.5, 0, -0.78), F.wall(-1.5, 0, -0.75, 0.34, 1.1, 0.3);
      set(F, Goods.fountain(), side - 0.3, 0, -0.62, -PI / 2), F.wall(side - 0.28, 0, -0.62, 0.34, 1.3, 0.34);
      // Bảng nhận mặt: cùng một người, mỗi lần một bộ đồ
      const L = H.frame(...pt(F, -side, -2), F.facing + PI / 2);
      frameArt(L, 0, 1.78, 0.02, 2.5, 1.04, { bg: "#f7f3e6" }, (k, W, h) => {
        H.put(k, "NHÌN QUEN KHÔNG?", W / 2, h * 0.11, W * 0.8, h * 0.13, { color: "#a8242c", weight: 800 });
        [["Phát quà", "#e0762f", "tron"], ["Tuyển dụng", "#25272a", "cao"], ["Bán vé", "#2f78c4", "luoi"], ["Từ thiện", "#2f8f55", "non"]].forEach(([name, color, hat], i) => {
          const x = W * (0.14 + i * 0.24), y = h * 0.5;
          k.fillStyle = "#ffffff", k.fillRect(x - W * 0.1, h * 0.21, W * 0.2, h * 0.62), (k.fillStyle = color), k.beginPath(), k.ellipse(x, h * 0.83, W * 0.075, h * 0.17, 0, PI, 0), k.fill();
          (k.fillStyle = "#e5b48c"), k.beginPath(), k.ellipse(x, y, W * 0.042, h * 0.12, 0, 0, 7), k.fill();
          k.fillStyle = "#2b2124", k.fillRect(x - W * 0.026, y - h * 0.02, W * 0.012, h * 0.022), k.fillRect(x + W * 0.014, y - h * 0.02, W * 0.012, h * 0.022);
          (k.strokeStyle = "#2b2124"), (k.lineWidth = h * 0.014), k.beginPath(), k.arc(x, y + h * 0.02, h * 0.05, 0.3, PI - 0.3), k.stroke(), (k.fillStyle = color);
          if (hat === "non") k.beginPath(), k.moveTo(x - W * 0.065, y - h * 0.07), k.lineTo(x, y - h * 0.24), k.lineTo(x + W * 0.065, y - h * 0.07), k.fill();
          else if (hat === "cao") k.fillRect(x - W * 0.036, y - h * 0.22, W * 0.072, h * 0.15), k.fillRect(x - W * 0.055, y - h * 0.09, W * 0.11, h * 0.025);
          else k.beginPath(), k.ellipse(x, y - h * 0.06, W * 0.045, h * 0.1, 0, PI, 0), k.fill(), hat === "luoi" && k.fillRect(x, y - h * 0.08, W * 0.07, h * 0.025);
          H.put(k, name, x, h * 0.9, W * 0.19, h * 0.085, { color: "#2b2d30", weight: 700 });
        });
      });
      // Bàn đường dây nóng bên phải: máy tính, điện thoại đỏ, tai nghe. Người chơi ngồi quay lưng ra cửa
      const u = side - 1.2, d = -2.5;
      table(F, u, d, 1.7, 0.72, M.goSang), chair(F, u, d + 0.72, 1, navy);
      Goods.desk(F, u - 0.22, 0.74, d - 0.16, { screen: "don", pad: "#1f4f96", towerAt: [u - 0.66, 0, d - 0.05] }), F.sign([["ĐƯỜNG DÂY NÓNG", 1.1], ["đang có người gọi", 0.8]], u, 2.02, b + 0.02, 1.5, 0.4, { bg: "#173f73", fg: "#ffffff", lit: true });
      F.box(M.do, u + 0.36, 0.74, d - 0.02, 0.24, 0.07, 0.2), F.rod(M.do, [u + 0.25, 0.85, d - 0.02], [u + 0.47, 0.85, d - 0.02], 0.028, 10), F.box(M.trang, u + 0.02, 0.742, d + 0.12, 0.28, 0.008, 0.2);
      set(F, Goods.headset("#1f4f96"), u + 0.62, 0.74, d + 0.2, 0.4), set(F, Goods.pens("#c2353c"), u + 0.72, 0.74, d - 0.2);
      // Bàn chị Vân phía sau
      const u2 = side - 1.15, d2 = -4.55;
      table(F, u2, d2, 1.5, 0.66, M.goSang), chair(F, u2, d2 - 0.76, -1, navy), F.box(M.inox, u2 + 0.15, 0.74, d2, 0.36, 0.02, 0.25), F.box(M.inox, u2 + 0.15, 0.76, d2 + 0.13, 0.36, 0.24, 0.015, { rx: 0.2 }), cup(F, u2 - 0.42, 0.74, d2 + 0.08, gloss("#7a4a2a"), 1.2);
      for (let i = 0; i < 3; i++) F.box(dye("matte", ["#e8d9a8", "#cfe0ee", "#f3d3c8"][i]), u2 - 0.5, 0.74 + i * 0.03, d2 - 0.14, 0.3, 0.028, 0.22, { ry: i * 0.12 });
      // Tủ hồ sơ, tủ tang vật
      for (const x of [side - 0.32, side - 2]) { F.box(M.sat, x, 0, b + 0.28, 0.54, 1.4, 0.5), F.wall(x, 0, b + 0.28, 0.54, 1.4, 0.5); for (let i = 0; i < 4; i++) F.box(M.trangVoi, x, 0.06 + i * 0.335, b + 0.535, 0.48, 0.3, 0.012), F.box(M.than, x, 0.24 + i * 0.335, b + 0.55, 0.14, 0.03, 0.02); }
      const t = -side + 0.98, z = b + 0.42;
      showcase(F, t, z, 1.7, 0.6, M.go, 1.3), F.wall(t, 0, z, 1.7, 1.3, 0.6);
      F.sign([["TỦ TANG VẬT", 1.1], ["cái nào cũng giả, đừng xin", 0.7]], t, 1.62, b + 0.02, 1.7, 0.4, { bg: "#234a34", fg: "#fdf6dc", lit: false });
      for (let i = 0; i < 4; i++) F.ball(dye("matte", "#b98a52"), t - 0.62 + i * 0.17, 0.86, z + 0.06, 0.07, 0.85), F.tube(M.do, t - 0.62 + i * 0.17, 0.794, z + 0.06, 0.045, 0.045, 0.012, { sides: 14 }); // con dấu khắc bằng khoai
      for (let i = 0; i < 3; i++) F.box(M.than, t + 0.16 + i * 0.16, 0.792, z + 0.05, 0.1, 0.19, 0.014, { rx: -0.35 }), F.box(SCREEN(["#8fd0ff", "#ffd37a", "#ff9c9c"][i]), t + 0.16 + i * 0.16, 0.802, z + 0.059, 0.085, 0.165, 0.004, { rx: -0.35 });
      for (let i = 0; i < 3; i++) F.sign([], t - 0.5 + i * 0.36, 0.62, z + 0.12, 0.24, 0.24, { lit: false, frame: false, art: (k, W, h) => { k.fillStyle = "#ffffff", k.fillRect(0, 0, W, h), (k.fillStyle = "#1b1d20"); for (let q = 0; q < 49; q++) (q * 7 + i * 5) % 3 && k.fillRect(W * (0.09 + (q % 7) * 0.12), h * (0.09 + Math.floor(q / 7) * 0.12), W * 0.1, h * 0.1); } });
      F.ball(gloss("#e0852f"), t + 0.62, 0.5, z, 0.11), F.ball(gloss("#e0852f"), t + 0.62, 0.68, z + 0.01, 0.085), F.ball(gloss("#e0852f"), t + 0.55, 0.75, z, 0.03), F.ball(gloss("#e0852f"), t + 0.69, 0.75, z, 0.03);
      const Q = H.frame(...pt(F, side, -3.3), F.facing - PI / 2);
      frameArt(Q, 0, 1.82, 0.02, 1.5, 0.94, { lines: [["LỠ RỒI THÌ SAO?", 1.2, "#a8242c"], ["1. Gọi ngân hàng khóa thẻ", 0.9], ["2. Giữ tin nhắn, đừng xóa", 0.9], ["3. Ra đây, có quạt có nước", 0.9]], bg: "#fdfdf8", fg: "#1d2b28" });
      F.plant(-side + 0.3, -0.45, 1.15, "dai"), fan(F, -0.5, -1.9), fan(F, side - 1.2, -3.6);
      Goods.hang(Bw(F, D), [["dongho", 2.0 > side - 0.3 ? side - 0.4 : 2.0, 2.3, "#1f4f96"]]), Goods.hang(Rw(F, w, -1.3), [["chua", 0.2, 0.9], ["lich", -0.35, 1.4]]), Goods.hang(Lw(F, w, -4), [["lanh", 0, 2.4], ["khen", 0, 1.55]]), set(F, Goods.bin("#1f4f96"), side - 0.3, 0, -1.75);
      thing(F, "Bấm lấy số thứ tự", -1.5, 0.6, -0.72, 0.4, 0.7, 0.4, "bocso"), thing(F, "Coi bảng nhận mặt", -side + 0.05, 1.2, -2, 0.3, 1.2, 2.5, "nhanmat"), thing(F, "Coi tủ tang vật", t, 0.45, z + 0.1, 1.7, 0.9, 0.7, "tangvat"), thing(F, "Rót ly nước lọc", side - 0.28, 0.5, -0.55, 0.45, 0.9, 0.45, "nuocloc");
      thing(F, "Ngồi trực đường dây nóng, 20 phút", u + 0.1, 0.74, d, 1.5, 0.5, 0.6, "", "hotline");
    },
    // Nhà văn hóa xóm: bàn họp phủ khăn đỏ, thùng thư phản ánh, bàn loa phát thanh, trống
    todanpho(F, w, D) {
      const b = -D + 0.24, side = w / 2 - 0.24, red = cloth("#b8242c");
      table(F, 0.3, -2.5, 1.9, 0.86, M.go), F.box(red, 0.3, 0.742, -2.5, 1.96, 0.012, 0.92);
      for (const s of [-1, 1]) F.box(red, 0.3, 0.5, -2.5 + s * 0.465, 1.96, 0.25, 0.012), F.box(red, 0.3 + s * 0.985, 0.5, -2.5, 0.012, 0.25, 0.92);
      for (const s of [-1, 1]) F.box(M.go, 0.3 + s * 0.52, 0.754, -2.42, 0.46, 0.03, 0.34), F.sign([[s < 0 ? "LỪA" : "THẬT", 1]], 0.3 + s * 0.52, 0.85, -2.62, 0.34, 0.15, { bg: s < 0 ? "#a8242c" : "#2f6b52", fg: "#ffffff", lit: false, frame: false });
      for (let i = 0; i < 9; i++) F.box(dye("matte", ["#fdf6dc", "#f3d3c8", "#dbe8f2"][i % 3]), 0.3 + (i % 3 - 1) * 0.5, 0.786 + i * 0.004, -2.42, 0.22, 0.005, 0.15, { ry: i * 0.7 });
      F.tube(M.trang, 0.3, 0.755, -2.74, 0.075, 0.06, 0.12, { sides: 18 }), F.ball(M.trang, 0.3, 0.885, -2.74, 0.025);
      for (const x of [-0.35, 0.95]) seat(F, x, -3.22, M.do);
      seat(F, 0.3, -1.72, M.do);
      // Bàn loa: âm ly, micro, hai cái loa sắt treo tường
      const u = -side + 0.95, d = b + 0.42;
      counter(F, u, d, 1.7, 0.56, M.go, M.goSang, 0.82);
      F.box(M.sat, u - 0.42, 0.87, d - 0.04, 0.56, 0.2, 0.34), F.box(SCREEN("#ffb54a"), u - 0.56, 0.98, d + 0.135, 0.16, 0.05, 0.006);
      for (let i = 0; i < 4; i++) F.tube(M.than, u - 0.4 + i * 0.075, 0.9, d + 0.14, 0.022, 0.022, 0.025, { rx: PI / 2, sides: 12 });
      F.tube(M.than, u + 0.28, 0.87, d + 0.06, 0.07, 0.08, 0.025, { sides: 18 }), F.rod(M.inox, [u + 0.28, 0.89, d + 0.06], [u + 0.28, 1.14, d + 0.13], 0.009, 8), F.ball(M.than, u + 0.28, 1.17, d + 0.14, 0.038);
      F.box(M.trang, u + 0.62, 0.872, d + 0.04, 0.26, 0.008, 0.34, { ry: 0.12 });
      for (const s of [-0.5, 0.42]) F.add(M.trangVoi, new THREE.CylinderGeometry(0.06, 0.2, 0.3, 24, 1, true), u + s, 2.35, b + 0.26, PI / 2), F.add(M.beTong, new THREE.CylinderGeometry(0.055, 0.195, 0.3, 24, 1, true).scale(-1, 1, 1), u + s, 2.35, b + 0.26, PI / 2), F.add(M.sat, new THREE.CylinderGeometry(0.05, 0.05, 0.12, 14), u + s, 2.35, b + 0.08, PI / 2), F.ball(M.sat, u + s, 2.35, b + 0.2, 0.05);
      F.sign([["TIẾNG LOA HẺM 417", 1.1], ["nói ngắn, nói đúng, nói một lần", 0.75]], u, 1.78, b + 0.02, 1.7, 0.42, { bg: "#1f4f96", fg: "#ffffff", lit: false });
      // Trống đỏ trên giá, kệ giấy khen
      const x = side - 0.5, z = b + 0.45;
      F.tube(gloss("#b8242c"), x, 0.47, z, 0.27, 0.27, 0.5, { rx: PI / 2, sides: 28 }), F.tube(dye("matte", "#ecd9b0"), x, 0.714, z + 0.252, 0.25, 0.25, 0.012, { rx: PI / 2, sides: 28 });
      for (let i = 0; i < 16; i++) F.ball(M.dong, x + Math.cos(i * PI / 8) * 0.262, 0.72 + Math.sin(i * PI / 8) * 0.262, z + 0.24, 0.014);
      for (const s of [-1, 1]) F.box(M.goToi, x + s * 0.3, 0, z, 0.06, 0.9, 0.06), F.box(M.goToi, x + s * 0.3, 0, z, 0.08, 0.06, 0.6);
      F.box(M.goToi, x, 0.4, z, 0.6, 0.05, 0.06), F.wall(x, 0, z, 0.7, 1, 0.6);
      F.sign([["HẺM VĂN HÓA", 1.2], ["ba năm liền không ai đọc mã OTP", 0.72]], x - 0.12, 1.95, b + 0.02, 1.35, 0.5, { bg: "#ffe08a", fg: "#a8242c", lit: false });
      // Thùng thư phản ánh cạnh cửa, bảng tin bên vách
      const P = H.frame(...pt(F, side, -1.3), F.facing - PI / 2);
      P.box(gloss("#c2353c"), 0, 0.95, 0.16, 0.5, 0.56, 0.3), P.box(M.than, 0, 1.36, 0.314, 0.3, 0.03, 0.006), P.wall(0, 0.9, 0.16, 0.5, 0.6, 0.3), P.sign([["THÙNG THƯ", 1.1], ["tổ dân phố", 0.8]], 0, 1.16, 0.318, 0.4, 0.2, { bg: "#ffe08a", fg: "#a8242c", lit: false, frame: false });
      const L = H.frame(...pt(F, -side, -2), F.facing + PI / 2);
      frameArt(L, 0, 1.7, 0.02, 2, 1.1, { lines: [["TIN CỦA TỔ", 1.3, "#1f4f96"], ["Chủ nhật quét hẻm, ai ngủ quên thì quét chiều", 0.8], ["Góp quỹ: tới đây ký sổ, không chuyển khoản", 0.8, "#a8242c"], ["Ai thấy dép trái màu xanh thì báo Khang", 0.8]], bg: "#fdf6dc", fg: "#23262a" });
      for (let i = 0; i < 3; i++) chair(F, -side + 0.36, -1.3 - i * 0.56, 0, gloss("#2f6b52")), F.box(gloss("#2f6b52"), -side + 0.18, 0.6, -1.3 - i * 0.56, 0.035, 0.3, 0.4);
      fan(F, 0.2, -2.6);
      Goods.hang(Lw(F, w, -3.6), [["lich", 0, 1.5], ["dongho", 0.1, 2.25, "#a8242c"]]), Goods.hang(Rw(F, w, -2.6), [["khen", 0, 1.75], ["khen", 0.5, 1.75], ["o", 0.3, 0.4]]), line(F, 4, -0.35, 0.95, 0.755, -2.18, (i) => Goods.mug(i % 2 ? "#f3f1ea" : "#b8d8e8"));
      thing(F, "Đánh trống tổ dân phố", x, 0.45, z + 0.1, 0.6, 0.6, 0.5, "trongto"), thing(F, "Đọc bảng tin của tổ", -side + 0.05, 1.1, -2, 0.3, 1.2, 2, "bangtin");
      thing(F, "Đọc loa phát thanh, 15 phút", u + 0.1, 0.86, d, 1.6, 0.5, 0.6, "", "loudspeak"), thing(F, "Soạn thùng thư phản ánh, 20 phút", side - 0.16, 0.9, -1.3, 0.4, 0.7, 0.6, "", "sortMail"), thing(F, "Soạn thùng thư phản ánh, 20 phút", 0.3, 0.74, -2.42, 1.5, 0.3, 0.5, "", "sortMail");
    },
    // Quán chè của ngoại bán kênh, dùng cho căn nào chưa có đồ riêng
  };
  const pt = (F, u, d) => { const [x, , z] = F.P(u, 0, d); return [x, z]; };
  const steam = []; // chỗ có hơi nóng bốc lên

  // look: vỏ phòng (sàn, vách, kiểu cửa). more: dữ liệu riêng cho hàm bày đồ
  const room = (kind, look = {}, more = {}) => (F, w, depth, k, mat, trim) => {
    if (look.deep) F.box(mat, 0, 0, -(look.deep + depth) / 2, w, G, depth - look.deep, { solid: true }), (depth = look.deep); // nhà sâu mà phòng chỉ lấy khúc ngoài
    shell(F, w, depth, mat, k, { trim: trim ?? M.trang, wain: WAIN[kind], ...look });
    kit.shade = kind === "net" ? 1 : 1.3, FIT[kind](F, w, depth, { ...look, ...more }), kit.shade = 1;
  };
  const tools = { thing, counter, table, chair, seat, lampHang, cup, frameArt, bell, fan, showcase, set, line, one, tag, Lw, Rw, Bw, fridge, SCREEN, CLEAR, pt, steam }; // khu Chợ Ga dùng lại, xem cho.js
  return { room, spin, steam, FIT, tools };
}
