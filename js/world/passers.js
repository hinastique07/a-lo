// Người đi đường: đi học, đi làm, đi chợ, ngó tủ kính, đón xe buýt. Trời mưa thì bung dù, ai quên dù thì chạy vô mái hiên.
// Chỉ có mười hai người, luôn ở quanh bạn: ai khuất tầm mắt thì được đặt lại ở góc phố khác. Phố thấy đông mà máy đỡ mệt.

const PASSERS = ["dihoc", "dilam", "dicho", "ongdao", "bangai", "tainghe", "thoho", "giaohang", "hocsinh", "chutie", "mebim", "cauthu"];
// Mỗi buổi có ai ra đường
const OUT_AT = {
  sang: ["dihoc", "dilam", "dicho", "giaohang", "ongdao", "hocsinh", "chutie", "mebim", "thoho", "tainghe"],
  chieu: ["dihoc", "bangai", "tainghe", "giaohang", "cauthu", "dilam", "mebim", "thoho", "hocsinh", "ongdao", "chutie"],
  toi: ["bangai", "dilam", "tainghe", "ongdao", "chutie", "giaohang", "cauthu", "dihoc", "mebim"],
  khuya: ["tainghe", "thoho", "chutie"],
};
const NO_BROLLY = ["tainghe", "thoho", "giaohang", "cauthu"]; // mấy người hay quên dù

// Cây dù: cán, móc, tám múi vải với tám nan. Gắn vô người, bung ra xếp vô bằng open (0 tới 1)
function makeBrolly(p, color, trim) {
  const { bake, at, orb } = People, g = new THREE.Group(), top = new THREE.Group(), R = 0.56;
  const curve = Array.from({ length: 7 }, (_, i) => new THREE.Vector2(0.004 + (R * i) / 6, 0.2 - 0.2 * (i / 6) ** 2));
  const cloth = new THREE.LatheGeometry(curve, 8).toNonIndexed(), a = new THREE.Color(color), b = new THREE.Color(trim);
  cloth.computeVertexNormals();
  const ribs = Array.from({ length: 8 }, (_, i) => [new THREE.CylinderGeometry(0.003, 0.003, R * 1.05, 5), "#8d9299", at(0, 0, 0, { ry: (i * Math.PI) / 4 }).multiply(at(0, 0.088, R / 2, { rx: Math.PI / 2 + 0.36 }))]);
  // Múi này một màu, múi kia một màu
  top.add(bake([[cloth, (x, y, z) => (Math.floor(((Math.atan2(x, z) + Math.PI * 2 + 0.0001) / (Math.PI / 4)) % 2) ? a : b), at()], ...ribs, [orb(0.014, 8), "#5a5f66", at(0, 0.215, 0)]]));
  top.position.y = 0.78;
  g.add(bake([[new THREE.CylinderGeometry(0.007, 0.007, 0.98, 8), "#8d9299", at(0, 0.49, 0)], [new THREE.CylinderGeometry(0.013, 0.012, 0.12, 10), "#5a3b28", at(0, -0.02, 0)], [new THREE.TorusGeometry(0.028, 0.011, 6, 12, Math.PI), "#5a3b28", at(0.028, -0.08, 0, { rz: Math.PI })]]), top);
  g.position.set(0.13, 0.27, 0.27);
  g.rotation.set(-0.1, 0, 0.12);
  g.visible = false;
  p.chest.add(g);
  return { g, top, open: 0 };
}

function makePassers({ person, hold, camera, me, dog, cast, cars, clear, free, few, center }) {
  const { M, dye } = Scenery;
  const phone = hold(1, (m) => m.box(M.than, -0.02, -0.12, 0.035, 0.074, 0.15, 0.012));
  const PROPS = {
    dicho: hold(0, (m) => {
      // Giỏ đi chợ: rau, củ, ổ bánh mì thò ra
      const red = dye("gloss", "#d8453f");
      m.box(red, -0.03, -0.34, 0.02, 0.14, 0.2, 0.26);
      for (const z of [-0.09, 0.13]) m.rod(red, [-0.03, -0.15, z], [0, -0.01, 0.02], 0.008);
      for (let i = 0; i < 5; i++) m.ball(dye("matte", i % 2 ? "#5c9a45" : "#7fae4e"), -0.06 + (i % 2) * 0.06, -0.13 + (i % 3) * 0.015, -0.07 + i * 0.045, 0.042);
      m.add(M.banhMi, new THREE.CapsuleGeometry(0.026, 0.18, 4, 10), m.place(-0.05, -0.08, 0.1, 0.3));
    }),
    thoho: hold(0, (m) => (m.box(dye("gloss", "#c9562f"), -0.03, -0.22, 0.02, 0.12, 0.15, 0.32), m.box(M.than, -0.02, -0.02, 0.02, 0.03, 0.02, 0.13), m.box(M.than, -0.02, -0.07, -0.04, 0.02, 0.05, 0.015), m.box(M.than, -0.02, -0.07, 0.08, 0.02, 0.05, 0.015), m.box(M.inox, -0.093, -0.13, 0.02, 0.006, 0.03, 0.06))),
    giaohang: hold(0, (m) => (m.box(dye("matte", "#c89b62"), -0.03, -0.36, 0.02, 0.12, 0.28, 0.26), m.rod(M.go, [-0.03, -0.08, -0.05], [0, -0.01, 0.02], 0.005), m.rod(M.go, [-0.03, -0.08, 0.09], [0, -0.01, 0.02], 0.005), m.box(M.trang, -0.092, -0.28, 0.02, 0.003, 0.09, 0.14))),
    ongdao: hold(0, (m) => (m.rod(M.go, [0, 0.03, 0.02], [0, -0.72, 0.02], 0.011), m.ball(M.dong, 0, 0.04, 0.02, 0.02))),
    mebim: hold(0, (m) => {
      // Túi giấy mua đồ
      m.box(dye("matte", "#f3ead6"), -0.03, -0.38, 0.02, 0.1, 0.28, 0.24);
      for (const s of [-0.03, 0.03]) m.rod(dye("matte", "#c9a86a"), [-0.03 + s, -0.1, -0.04], [0, -0.01, 0.02], 0.004), m.rod(dye("matte", "#c9a86a"), [-0.03 + s, -0.1, 0.08], [0, -0.01, 0.02], 0.004);
      m.box(dye("matte", "#d8607a"), -0.0815, -0.3, 0.02, 0.003, 0.1, 0.1);
    }),
    // Lưới đựng trái banh
    cauthu: hold(0, (m) => {
      m.ball(M.trang, -0.05, -0.3, 0.02, 0.11);
      for (const [y, a] of [[0, 0], [0.45, 1], [0.45, 2.4], [0.45, 3.8], [0.45, 5.2], [-0.5, 0.4], [-0.5, 2], [-0.5, 3.6]]) m.ball(M.than, -0.05 + Math.cos(a) * Math.cos(y) * 0.084, -0.3 + Math.sin(y) * 0.084, 0.02 + Math.sin(a) * Math.cos(y) * 0.084, 0.032);
      for (let i = 0; i < 5; i++) m.rod(M.xanhNhua, [-0.05 + Math.cos(i * 1.257) * 0.09, -0.235, 0.02 + Math.sin(i * 1.257) * 0.09], [0, -0.01, 0.02], 0.003);
    }),
    chutie: phone, dilam: phone, bangai: phone, tainghe: phone,
  };
  const folk = PASSERS.map((id, i) => {
    const p = person(id, 0, -60, 0, { prop: PROPS[id] }, false);
    Object.assign(p, { passer: true, near: 34, order: i, node: null, slack: 0, life: 0, stay: 0, met: -99, hail: 0, base: 1.12 + (i % 4) * 0.13 });
    if (id === "ongdao") p.base = 0.78;
    if (["dicho", "thoho", "giaohang", "mebim", "cauthu"].includes(id)) p.load = 0.13; // tay xách đồ thì dang ra một chút
    // Bóng của bàn tay, bàn chân thì không ai để ý, bỏ bớt cho nhẹ
    for (const part of [...p.fore, ...p.feet]) part.traverse((o) => (o.castShadow = false));
    return p;
  });
  const COLORS = [["#2f6ac0", "#2f6ac0"], ["#e0b83f", "#f7f1e3"], ["#d8453f", "#f7f1e3"], ["#33363d", "#33363d"], ["#e58fb0", "#f9dfe8"], ["#4f9f7a", "#4f9f7a"]];
  const give = (p, i) => (p.brolly = makeBrolly(p, ...COLORS[i % 6]));
  folk.forEach((p, i) => NO_BROLLY.includes(p.id) || give(p, i));
  // Người quen hay đứng ngoài trời cũng có dù
  const friends = ["sv", "sv2", "quan"].map((id, i) => (give(cast[id], i + 3), cast[id]));

  // ---------- Bản đồ các ngã rẽ ----------

  // [x, z, món]. mai: có mái che mưa, số là hướng đứng. coi: đứng ngó, số là hướng nhìn. xe: chỗ đón xe buýt. qua: đầu vạch qua đường
  const N = Math.PI, S = 0, E = Math.PI / 2, W = -Math.PI / 2;
  const NODES = [
    // Vỉa hè sát hẻm
    [-23.4, 39.7], [-20, 39.65], [-17.2, 39.45, { mai: S, coi: N }], [-14.2, 39.3], [-11.4, 39.45, { mai: S, coi: N }], [-5, 39.6, { qua: 1 }], [0, 39.5], [3.7, 39.35, { mai: S, coi: N }], [7.7, 39.4, { mai: S, coi: N }], [19.4, 39.5, { qua: 1 }], [21.2, 39.35], [22.6, 39.75], [24.4, 39.85], [26, 39.65, { mai: S, coi: N }], [28.2, 39.35, { mai: S }], [30.4, 39.85], [33, 39.9], [36.6, 39.6],
    // Vỉa hè bên trường
    [-19, 49.35], [-15.4, 49.35], [-11, 49.35], [-8.2, 49.3], [-5, 49.2, { qua: 1 }], [1.2, 49.25], [5.6, 49.4, { coi: S }], [8.7, 49.75, { xe: 1, mai: N }], [12.2, 49.6, { coi: S }], [16.2, 49.1], [18.3, 48.9], [19.5, 48.95, { qua: 1 }], [24.6, 49.1, { coi: S }], [28.8, 49.4, { coi: S }], [32.6, 49.4], [36.9, 49.4],
    // Trong trường
    [-8.2, 53.6], [-8.2, 58], [-13, 60.4], [-3, 61.8], [-12.4, 64.6], [-7, 65], [2, 66.4], [-9, 73.6], [-4.9, 66.7], [-14.6, 73.4], [3.4, 73.6], [9.4, 68.2], [-16.8, 67.2],
    // Sân sau trường
    [-9, 80], [-8.95, 87.6], [-14.6, 87], [-1.8, 87.4], [1.2, 91], [8.6, 90.6], [2, 101.6],
    // Hẻm qua khu gầm cầu
    [36.9, 54], [36.9, 59.4], [31.4, 62], [25, 63.8], [29.8, 69.4], [22.6, 68.6], [35, 71.4], [25.8, 76.4], [31.4, 78.4],
    // Bờ kênh
    [-17.4, -3.4, { coi: N }], [-12.6, -1.4], [-8.4, -1.4], [-3, -1.6], [1.4, -1.4], [6.2, -1.5], [9.2, -3], [13.4, -3.2, { coi: N }], [-16.4, 2.4], [-13.6, 5.6], [18.4, -1.4], [22.4, -1.4], [26.4, -2.6, { coi: N }],
    // Cầu, bờ kè phía bắc, phố Bờ Bắc
    [-1, -4, {}], [0, -11], [0, -23.5], [-0.8, -31.4], [-6.4, -33.2, { coi: N }], [-12.6, -32.4, { coi: N }], [-18.4, -33, { coi: N }], [-24.6, -32.8], [-31.4, -32.4, { coi: S }], [7, -33, { coi: N }], [13, -32.6], [18.6, -33, { coi: N }], [25, -32.6, { coi: S }], [32.4, -33],
    [0, -37.5], [-1.6, -43], [1.2, -48], [-7, -51, { coi: S }], [-13, -52], [-18.4, -51.8], [-24, -51, { coi: S }], [-32, -51.6], [-29.4, -57.4], [-20.6, -57.6], [-13, -57.4], [-2, -58], [7.2, -51, { coi: S }], [14, -51.8], [22.4, -52], [30, -51.6], [37, -52], [34.6, -57.4], [26, -57.6], [17.6, -57.6], [9, -57.6],
    [-20.6, -63], [-20.2, -69.6], [-18.6, -79], [-29.4, -79], [-23.6, -82.6], [26, -63], [31, -67], [24.2, -74], [24.3, -82, { coi: N }],
    [-4.6, -64], [4.4, -64], [-4.6, -72], [4.5, -73], [-4.4, -81], [4.4, -81], [-3.4, -88], [3.2, -88.4], [3.4, -98], [-3.2, -98], [9.4, -85.4],
    // Khu Chợ Ga
    [22.4, 5], [22.4, 11.5], [22.6, 15.9], [11.2, 16, { coi: N }], [17.4, 16, { coi: N }], [27, 15.9, { coi: N }], [32.6, 16.1, { mai: N, coi: S }], [38.6, 16, { coi: N }], [39.7, 20.4], [38.8, 24.9, { coi: S }], [34.6, 24.8], [28.6, 24.8, { coi: S }], [24.4, 24.6], [18.2, 24], [12.6, 20.4],
  ].map(([x, z, more], i) => ({ i, x, z, ...more, next: [] }));
  const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const road = (a, b) => (a.z < 44) !== (b.z < 44) && a.z > 20 && b.z > 20;
  const home = Object.values(cast).filter((p) => p.g.visible && !p.passer && !p.patrol && p.id !== "co");
  // Đoạn đường có đi sát người đang đứng quá không
  const brush = (a, b) => home.some(({ home: h }) => { const dx = b.x - a.x, dz = b.z - a.z, k = Math.max(0, Math.min(1, ((h.x - a.x) * dx + (h.z - a.z) * dz) / (dx * dx + dz * dz))); return Math.hypot(a.x + dx * k - h.x, a.z + dz * k - h.z) < 0.62; });
  // Đi lọt cả bề ngang vai thì mới tính là đường
  function open(a, b, side = 0.2) {
    const d = far(a, b) || 1, nx = ((a.z - b.z) / d) * side, nz = ((b.x - a.x) / d) * side;
    return clear(a.x + nx, a.z + nz, b.x + nx, b.z + nz) && clear(a.x - nx, a.z - nz, b.x - nx, b.z - nz);
  }
  const usable = NODES.filter((n) => free(n.x, n.z));
  const joined = (a, b) => far(a, b) < 15 && (!road(a, b) || (a.qua && b.qua && Math.abs(a.x - b.x) < 1)) && open(a, b) && !brush(a, b);
  for (const a of usable) for (const b of usable) if (a !== b && joined(a, b)) a.next.push(b);
  // Có đường vòng qua một ngã khác mà không xa hơn thì bỏ đường tắt, cho bản đồ gọn
  for (const a of usable) a.near = a.next.filter((b) => !a.next.some((c) => c !== b && b.next.includes(c) && Math.max(far(a, c), far(c, b)) < far(a, b) * 0.92));
  const map = usable.filter((n) => n.near.length);

  // ---------- Đặt người vào phố ----------

  const zone = (x, z) => (x > 8.5 && z > 7 && z < 33 ? "cho" : z < -45 ? "bac" : z < 20 ? "kenh" : z < 52.5 ? "pho" : x > 14 ? "gam" : z < 78 ? "truong" : "sau");
  const frustum = new THREE.Frustum(), view = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(), 1.1);
  const seen = (x, z) => (ball.center.set(x, 1, z), frustum.intersectsSphere(ball));
  const any = (list) => list[Math.floor(Math.random() * list.length)];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const crowdAt = (x, z, self) => Object.values(cast).some((o) => o !== self && o.g.visible && Math.hypot(o.g.position.x - x, o.g.position.z - z) < 1);
  function put(p, x, z, from) {
    p.g.position.set(x, 0, z);
    p.g.visible = true;
    Object.assign(p, { node: from, to: null, last: null, walking: false, act: "", stay: rnd(0, 1.5), life: rnd(35, 80), doing: "stand", flee: false, running: false, board: false, off: false, path: null, shelter: null, jam: 0, pace: 0, chat: 0, hail: 0 });
    if (p.brolly) p.brolly.open = 0;
  }
  const away = (p) => ((p.g.visible = false), (p.shelter = null));
  // fresh: vừa nhảy qua chỗ khác (vô game, sang cảnh) nên đặt đâu cũng được, miễn không ngay trước mặt
  function place(p, eye, fresh) {
    // Xa quá 27 mét thì người chỉ còn bé xíu, hiện ra cũng không ai thấy
    const spots = map.filter((n) => { const d = Math.hypot(n.x - eye.x, n.z - eye.z); return d > (fresh ? 5 : 10) && d < 36 && (fresh || d > 27 || !seen(n.x, n.z)) && !crowdAt(n.x, n.z, p); });
    if (!spots.length) return;
    const mine = spots.filter((n) => zone(n.x, n.z) === zone(eye.x, eye.z)); // phần lớn ở ngay khu bạn đang đứng
    const n = any(mine.length && Math.random() < 0.85 ? mine : spots), b = any(n.near);
    // Lúc mới vô thì rải dọc đường, khỏi ai cũng đứng ngay ngã rẽ
    const k = fresh && !road(n, b) ? Math.random() * 0.8 : 0, x = n.x + (b.x - n.x) * k, z = n.z + (b.z - n.z) * k;
    if (Math.hypot(x - eye.x, z - eye.z) < 4.5 || crowdAt(x, z, p)) return;
    put(p, x, z, n);
    p.g.rotation.y = Math.atan2(b.x - x, b.z - z);
    if (k) (p.last = n), (p.to = b), (p.stay = 0), lane(p);
  }

  // ---------- Từng người quyết định ----------

  // Ai cũng đi lệch về bên phải mình một chút, nên hai người ngược chiều không đâm vào nhau
  function lane(p) {
    const a = { x: p.g.position.x, z: p.g.position.z }, b = p.to, d = far(a, b) || 1, nx = -(b.z - a.z) / d, nz = (b.x - a.x) / d;
    const k = [0.34, 0.17, 0].find((s) => !s || (free(b.x + nx * s, b.z + nz * s) && open(a, { x: b.x + nx * s, z: b.z + nz * s }, 0.12)));
    p.goalAt = [b.x + nx * k, b.z + nz * k];
  }
  // Đường tới mái hiên gần nhất: loang từ chỗ đang đứng ra
  function toRoof(p) {
    const from = p.to && p.last && far({ x: p.g.position.x, z: p.g.position.z }, p.to) > far({ x: p.g.position.x, z: p.g.position.z }, p.last) ? p.last : p.to ?? p.node, came = new Map([[from, null]]);
    for (const n of came.keys()) {
      if (n.mai !== undefined && !folk.some((o) => o !== p && o.shelter === n)) {
        const path = [];
        for (let k = n; k; k = came.get(k)) path.unshift(k);
        p.shelter = n;
        return path;
      }
      for (const b of n.near) if (!came.has(b)) came.set(b, n);
    }
    return null;
  }
  function choose(p) {
    if (p.path?.length) p.to = p.path.shift();
    else {
      const list = p.node.near.filter((n) => n !== p.last || p.node.near.length === 1).filter((n) => open(p.node, n));
      p.to = any(list.length ? list : p.node.near);
    }
    p.last = p.node;
    p.waited = 0;
    lane(p);
  }
  const FACING = { mai: "mai", coi: "coi", xe: "mai" };
  function arrive(p, t, rain) {
    p.node = p.to;
    p.to = null;
    p.act = "";
    p.off = false;
    const n = p.node;
    if (p.path?.length) return;
    if (p.flee && n.mai !== undefined) return void Object.assign(p, { act: "mai", stay: 5, turn: n.mai, doing: "thu", running: false, path: null });
    const kind = n.xe && !rain && Math.random() < 0.7 ? "xe" : n.coi !== undefined && Math.random() < 0.4 && !crowdAt(n.x, n.z, p) ? "coi" : Math.random() < 0.1 ? "may" : "";
    if (!kind || (kind === "may" && crowdAt(p.g.position.x, p.g.position.z, p))) return;
    const onPhone = p.held && PROPS[p.id] === phone;
    p.act = kind;
    p.stay = kind === "xe" ? 40 : rnd(5, 11);
    p.turn = kind === "may" ? p.g.rotation.y : n[FACING[kind]];
    p.doing = kind !== "coi" && onPhone ? "nhan" : kind === "may" && onPhone ? "goi" : "stand";
  }

  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function step(p, dt, t, eye, rain, bus) {
    const pos = p.g.position;
    // Mưa: có dù thì bung, không có thì chạy
    if (rain && !p.brolly && !p.flee && !p.board) {
      const path = toRoof(p);
      p.shock = t + 0.9;
      p.flee = true;
      if (path) (p.path = path), (p.running = true), (p.stay = 0.5), (p.act = ""), (p.to = null), (p.doing = "stand"), (p.node = path[0]);
      if (p.path?.length > 1 && far({ x: pos.x, z: pos.z }, path[0]) < 0.6) p.path.shift();
    } else if (!rain && p.flee) Object.assign(p, { flee: false, running: false, path: null, act: "", stay: rnd(0.5, 3), doing: "stand", shelter: null });
    // Có người bấm nói chuyện thì đứng lại nói cho xong
    const talk = p.chat > t;
    if (talk) (p.walking = false), (p.pace = 0), turnTo(p, Math.atan2(me.x - pos.x, me.z - pos.z), dt * 5);
    // Bạn đi ngang trước mặt thì chào một cái
    const near = eye && Math.hypot(eye.x - pos.x, eye.z - pos.z);
    if (eye && near < 2.9 && t > p.met + 45 && t > lastHail + 5 && Math.cos(Math.atan2(eye.x - pos.x, eye.z - pos.z) - p.g.rotation.y) > 0.3 && !p.running) (p.met = lastHail = t), (p.hail = t + 1.9), Sound.speak(p.id, "Chào.");
    if (!p.talking) p.mood = p.hail > t ? "vui" : p.flee ? "lo" : "";
    if (talk) return;
    if (p.act === "xe" && bus && !p.board) Object.assign(p, { board: true, stay: 0, act: "", doing: "stand", to: { x: bus, z: 47.1 }, goalAt: [bus, 47.1] });
    if (p.flee && !p.path && p.act === "mai") p.stay = 5;
    if (p.stay > 0) {
      p.stay -= dt;
      p.walking = false;
      p.pace = 0;
      if (p.act) turnTo(p, p.turn, dt * 4);
      if (p.stay <= 0) (p.act = ""), (p.doing = "stand");
      return;
    }
    if (!p.to) return choose(p);
    const [gx, gz] = p.goalAt, dx = gx - pos.x, dz = gz - pos.z, d = Math.hypot(dx, dz);
    if (d < 0.12) return p.board ? away(p) : arrive(p, t, rain);
    // Tới mép đường thì ngó xe. Chờ một lúc không ai nhường thì bước xuống vạch, xe sẽ tự dừng
    if (!p.board && p.last && road(p.last, p.to) && Math.abs(pos.z - p.last.z) < 0.5 && cars.some((c) => { const ahead = (pos.x - c.g.position.x) * c.lane - c.half; return ahead > -c.half * 2 - 1 && ahead < (p.waited > 4 ? 5.5 : 10) && c.pace > 0.6; })) return void ((p.waited += dt), (p.walking = false), (p.pace = 0), turnTo(p, Math.atan2(dx, dz), dt * 4));
    // Đang qua đường mà xe còn chắn ngang trước mặt thì chờ nó qua
    if (!p.board && !p.off && pos.z > 41 && pos.z < 48 && cars.some((c) => { const side = (c.g.position.z - pos.z) * Math.sign(dz); return Math.abs(c.g.position.x - pos.x) < c.half + (c.pace > 0.3 ? 0.5 : 0.1) && side > 0 && side < c.side + 0.6; })) return void ((p.walking = false), (p.pace = 0));
    turnTo(p, Math.atan2(dx, dz), dt * 6);
    // Đụng ai trước mặt: gặp bạn thì đứng lại nhường, lâu quá thì lách. Gặp người khác thì lách luôn
    let block = null;
    for (const o of around(p)) {
      const a = o.x - pos.x, b = o.z - pos.z, r = Math.hypot(a, b);
      if (r < 1.05 && (a * dx + b * dz) / d > 0.15 && Math.abs(a * dz - b * dx) / d < 0.55) block = block?.you ? block : o;
    }
    p.jam = block ? p.jam + dt : Math.max(0, p.jam - dt * 2);
    if (block && !p.board && Math.hypot(block.x - gx, block.z - gz) < 0.9 && p.jam > 0.5) return arrive(p, t, rain); // có người đứng ngay chỗ định tới thì coi như tới rồi
    const hold = block?.you && p.jam < 1.1;
    p.pace += ((hold ? 0 : p.running ? 2.9 : p.base * (rain ? 1.12 : 1)) - p.pace) * Math.min(1, dt * 6);
    p.walking = p.pace > 0.15;
    p.stepRate = p.running ? 10.5 : 5.2 * p.pace + 1.2;
    let vx = (dx / d) * p.pace, vz = (dz / d) * p.pace;
    if (block && !hold) {
      const side = (block.x - pos.x) * dz - (block.z - pos.z) * dx > 0 ? 1 : -1; // người kia nằm bên nào thì lách qua bên còn lại
      const sx = (-dz / d) * 0.75 * side, sz = (dx / d) * 0.75 * side, k = free(pos.x + sx * 0.4, pos.z + sz * 0.4) ? 1 : free(pos.x - sx * 0.4, pos.z - sz * 0.4) ? -1 : 0;
      (vx = vx * 0.55 + sx * k), (vz = vz * 0.55 + sz * k);
    }
    const x = pos.x + vx * dt, z = pos.z + vz * dt;
    if (p.board || free(x, z) || !free(pos.x, pos.z)) (pos.x = x), (pos.z = z);
    else p.jam += dt * 2;
    if (p.jam < 4) return;
    // Kẹt lâu quá: nhắm ngã rẽ nào đi thẳng tới được mà đi. Không có thì thôi, lát nữa người khác thế chỗ
    if (p.board) return away(p);
    const here = { x: pos.x, z: pos.z }, way = map.filter((n) => n !== p.to && far(here, n) < 12 && Math.abs(n.z - here.z) < 8 && open(here, n, 0.08)).sort((a, b) => far(here, a) - far(here, b))[0];
    Object.assign(p, { jam: 0, flee: false, path: null, life: p.life - 25 });
    if (way) (p.last = null), (p.to = way), lane(p);
    else p.life = 0; // kẹt lâu quá thì quay lại
  }
  let lastHail = -99;
  const turnTo = (p, want, k) => (p.g.rotation.y += wrap(want - p.g.rotation.y) * Math.min(1, k));
  const youAt = { x: 0, z: 0, you: true }, dogAt = { x: 0, z: 0 };
  function around(p) {
    const list = [dogAt];
    if (youAt.on) list.push(youAt);
    for (const o of Object.values(cast)) if (o !== p && o.g.visible && Math.abs(o.g.position.x - p.g.position.x) < 1.2 && Math.abs(o.g.position.z - p.g.position.z) < 1.2) list.push(o.g.position);
    return list;
  }

  const was = { x: 999, z: 999 };
  let think = 0, room = 8;
  // on: phố có đang mở không. walking: bạn đang tự đi (chứ không phải đang xem phim)
  function update(dt, t, { on, walking, time, rain, indoors }) {
    const eye = center(), jump = Math.hypot(eye.x - was.x, eye.z - was.z) > 9;
    Object.assign(was, eye);
    Object.assign(youAt, { x: me.x, z: me.z, on: walking }), Object.assign(dogAt, { x: dog.g.position.x, z: dog.g.position.z });
    const list = on ? OUT_AT[time] ?? [] : [], most = few() ? 4 : 12;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const buses = cars.find((c) => c.rest !== undefined), bus = buses?.left > 1.6 ? buses.g.position.x + 0.13 : null;
    const turn = (think += dt) > 0.4;
    if (turn) (think = 0), (room = Math.round(map.filter((m) => Math.hypot(m.x - eye.x, m.z - eye.z) < 32).length / 2.6)); // chỗ hẹp như bờ kênh thì ít người thôi
    let n = 0;
    for (const p of folk) {
      const out = list.includes(p.id) && n < Math.min(most, room);
      if (out) n++;
      if (!on || (jump && p.g.visible)) away(p);
      const { x, z } = p.g.position, d = Math.hypot(x - eye.x, z - eye.z);
      if (p.g.visible) {
        p.life -= dt;
        if (d > 40 || ((!out || p.life < 0) && d > 9 && !seen(x, z) && !p.board)) away(p);
      } else if (out) {
        if (jump) for (let i = 0; i < 6 && !p.g.visible; i++) place(p, eye, true);
        else if (turn && !indoors) {
          // Xe buýt vừa mở cửa: có người bước xuống
          if (bus && Math.hypot(bus - eye.x, 47 - eye.z) < 30 && !crowdAt(bus, 47.4, p) && Math.random() < 0.3) {
            const stop = map.find((m) => m.xe);
            if (stop) put(p, bus, 47.1, stop), Object.assign(p, { to: stop, goalAt: [bus + 0.7, 49.2], last: null, stay: 0, off: true });
          } else place(p, eye, false);
        }
      }
      if (p.g.visible) step(p, dt, t, walking ? me : null, rain, bus);
    }
    // Đứng sát nhau quá thì mỗi người nhích ra một chút
    for (let i = 0; i < folk.length; i++) for (let j = i + 1; j < folk.length; j++) {
      const [p, q] = [folk[i], folk[j]], a = p.g.position, b = q.g.position, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      if (d > 0.68 || !p.g.visible || !q.g.visible || p.board || q.board) continue;
      const k = (Math.min(1.1, (0.68 - d) * 5) * dt) / (d || 1), [x, z] = d ? [dx * k, dz * k] : [k, 0];
      if (free(a.x - x, a.z - z)) (a.x -= x), (a.z -= z);
      if (free(b.x + x, b.z + z)) (b.x += x), (b.z += z);
    }
    for (const p of [...folk, ...friends]) {
      const b = p.brolly;
      if (PROPS[p.id] === phone) p.held.visible = p.doing === "nhan" || p.doing === "goi";
      if (!b || (!b.open && !rain)) continue;
      b.open = Math.max(0, Math.min(1, b.open + (rain && p.g.visible ? dt : -dt) * 2.6));
      const k = b.open * b.open * (3 - 2 * b.open);
      b.g.visible = b.open > 0;
      b.top.scale.set(0.12 + k * 0.88, 1.9 - k * 0.9, 0.12 + k * 0.88);
    }
  }
  // Ai đang đứng giữa đường, để xe thấy mà thắng
  const onRoad = () => folk.filter((p) => p.g.visible && !p.board && !p.off && p.g.position.z > 41.2 && p.g.position.z < 47.6).map((p) => [p.g.position.x, p.g.position.z, false]);
  return { update, folk, map, onRoad, free };
}
