// Người trong xóm: bộ xương có khớp vai, khuỷu, hông, gối, với mọi cử động. Da thịt quần áo nặn trong body.js, cái đầu trong head.js.
// Ngoại hình lấy từ LOOKS trong faces.js.

const People = (() => {
  if (!window.THREE) return null;

  const at = (x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) =>
    new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

  // Viền sáng nhẹ quanh người, cho nhân vật nổi lên khỏi nền
  function rim(mat) {
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        // Nắng lọt qua da: chỗ sáng tối gặp nhau ửng ấm lên, mặt đỡ bị chia hai nửa trắng đen
        "#if NUM_DIR_LIGHTS > 0\n{ float turn = dot(normal, directionalLights[0].direction); outgoingLight += diffuseColor.rgb * directionalLights[0].color * vec3(0.3, 0.19, 0.15) * smoothstep(-0.65, 0.1, turn) * (1.0 - smoothstep(0.05, 0.7, turn)) * 0.32; }\n#endif\noutgoingLight += (reflectedLight.indirectDiffuse + reflectedLight.directDiffuse * 0.4) * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.5) * 0.9;\n#include <opaque_fragment>"
      );
    };
    return mat;
  }
  const skinMat = rim(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));

  // Gom nhiều khối, mỗi khối một màu, thành một lưới. parts: [hình, màu, vị trí]
  function bake(parts, mat = skinMat) {
    const out = { position: [], normal: [], color: [] };
    const tone = new THREE.Color();
    for (const [shape, color, matrix] of parts) {
      const g = shape.index ? shape.toNonIndexed() : shape;
      if (matrix) g.applyMatrix4(matrix);
      const p = g.attributes.position;
      if (typeof color !== "function") tone.set(color);
      for (let i = 0; i < p.count; i++) {
        if (typeof color === "function") tone.copy(color(p.getX(i), p.getY(i), p.getZ(i))); // màu loang theo từng điểm
        out.color.push(tone.r, tone.g, tone.b);
      }
      for (const v of p.array) out.position.push(v);
      for (const v of g.attributes.normal.array) out.normal.push(v);
    }
    const g = new THREE.BufferGeometry();
    for (const [k, list] of Object.entries(out)) g.setAttribute(k, new THREE.Float32BufferAttribute(list, 3));
    const mesh = new THREE.Mesh(g, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
  const pill = (r, len) => new THREE.CapsuleGeometry(r, len, 5, 12);
  const orb = (r, detail = 14) => new THREE.SphereGeometry(r, detail, Math.round(detail * 0.75));

  function hatMap() {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const c = cv.getContext("2d");
    c.fillStyle = "#e9d6a2";
    c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 11) (c.fillStyle = "rgb(120 85 30 / 0.4)"), c.fillRect(0, y, 128, 2);
    for (let x = 0; x < 128; x += 4) (c.fillStyle = "rgb(120 85 30 / 0.12)"), c.fillRect(x, 0, 1, 128);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const shape = (c, color, points) => {
    c.fillStyle = color;
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.fill();
  };
  // Dấu hãng áo: ba sọc là hàng thật, bốn sọc là hàng chợ
  function bars(c, ink, n) {
    for (let i = 0; i < n; i++) {
      const x = 140 + i * 15, top = 176 - i * 11;
      shape(c, ink, [[x, top], [x + 10, top - 6], [x + 10 + (192 - top) * 0.5, 192], [x + (192 - top) * 0.5, 192]]);
    }
  }
  // Nhà tài trợ hàng chợ: hình thoi bo góc, bên trong là ngọn lửa xoáy
  function sponsor(c, ink, shirt) {
    c.fillStyle = ink;
    c.save();
    c.translate(256, 262);
    c.rotate(Math.PI / 4);
    c.beginPath();
    c.roundRect(-29, -29, 58, 58, 17);
    c.fill();
    c.restore();
    c.fillStyle = shirt;
    c.beginPath();
    c.moveTo(243, 233);
    c.bezierCurveTo(266, 240, 284, 256, 276, 276);
    c.bezierCurveTo(270, 292, 246, 292, 238, 277);
    c.bezierCurveTo(250, 284, 262, 279, 262, 268);
    c.bezierCurveTo(262, 254, 240, 254, 243, 233);
    c.fill();
  }
  // Huy hiệu MU vẽ tay: hai dải chữ cong, hai quả bóng, khiên có con thuyền và quỷ đỏ
  function crest(c, x, y) {
    const [gold, red, dark] = ["#fbd52c", "#c8141c", "#1c1210"];
    c.save();
    c.translate(x, y);
    c.textAlign = "center";
    c.textBaseline = "middle";
    // Dải chữ: cung tròn tâm (0, cy), chữ xoay theo cung
    const ribbon = (text, cy, r, mid, half, step) => {
      for (const [color, w, more] of [[dark, 19, 0.06], [gold, 16.5, 0.035], [red, 13.5, 0]]) {
        c.strokeStyle = color;
        c.lineWidth = w;
        c.lineCap = "butt";
        c.beginPath();
        c.arc(0, cy, r, mid - half - more, mid + half + more);
        c.stroke();
      }
      c.fillStyle = gold;
      c.font = '900 11px "Segoe UI", system-ui, sans-serif';
      const side = mid < 0 ? 1 : -1;
      [...text].forEach((letter, i) => {
        const t = mid + side * (i - (text.length - 1) / 2) * step;
        c.save();
        c.translate(Math.cos(t) * r, cy + Math.sin(t) * r);
        c.rotate(t + (side * Math.PI) / 2);
        c.fillText(letter, 0, 0.5);
        c.restore();
      });
    };
    ribbon("MANCHESTER", 6, 38, -Math.PI / 2, 1.08, 0.215);
    ribbon("UNITED", -6, 38, Math.PI / 2, 0.95, 0.24);
    // Khiên
    const shield = (color, k) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(-18 * k, -21 * k);
      c.lineTo(18 * k, -21 * k);
      c.lineTo(18 * k, 6 * k);
      c.quadraticCurveTo(16 * k, 18 * k, 0, 26 * k);
      c.quadraticCurveTo(-16 * k, 18 * k, -18 * k, 6 * k);
      c.fill();
    };
    shield(dark, 1.1);
    shield(gold, 1);
    shape(c, red, [[-16, -19], [16, -19], [16, -6], [-16, -6]]);
    shape(c, gold, [[-10, -11], [10, -11], [7, -7.5], [-7, -7.5]]);
    for (const [a, h] of [[-6, 4.5], [0, 6], [6, 4.5]]) shape(c, gold, [[a - 2.4, -12], [a + 2.4, -12], [a + 1.8, -12 - h], [a - 1.8, -12 - h]]);
    // Quỷ đỏ cầm đinh ba
    c.fillStyle = red;
    c.beginPath();
    c.arc(0, -0.5, 2.8, 0, 7);
    c.fill();
    shape(c, red, [[-2.8, -1], [-4.4, -5], [-0.8, -3]]);
    shape(c, red, [[2.8, -1], [4.4, -5], [0.8, -3]]);
    shape(c, red, [[-3.6, 2.5], [3.6, 2.5], [2.4, 10], [4.6, 18], [2, 18], [0, 12], [-2, 18], [-4.6, 18], [-2.4, 10]]);
    c.strokeStyle = red;
    c.lineWidth = 1.4;
    c.beginPath();
    for (const [a, b, d, e] of [[3, 3.5, 8, 7], [-3, 3.5, -7, 0], [9, -2, 9, 14], [6.5, 1, 6.5, -4], [11.5, 1, 11.5, -4], [6.5, 1, 11.5, 1], [-2.5, 11, -8, 9]]) c.moveTo(a, b), c.lineTo(d, e);
    c.stroke();
    // Hai quả bóng
    for (const s of [-1, 1]) for (const [color, r] of [[dark, 7.4], [gold, 6.2], [dark, 1.9]]) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(s * 38, 0, r, 0, 7);
      c.fill();
    }
    c.restore();
  }

  // Huy hiệu AFA vẽ tay: ba sao, dải cờ, khiên vàng chữ AFA, hai nhánh lá
  function afaCrest(c, x, y) {
    const [gold, sky, dark] = ["#c9a13b", "#6fb4e4", "#14161c"];
    c.save();
    c.translate(x, y);
    for (const [a, b, r] of [[-17, -41, 6.5], [0, -47, 8], [17, -41, 6.5]])
      shape(c, gold, Array.from({ length: 10 }, (_, i) => [a + Math.sin((i * Math.PI) / 5) * (i % 2 ? r * 0.42 : r), b - Math.cos((i * Math.PI) / 5) * (i % 2 ? r * 0.42 : r)]));
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
      const t = 0.25 + i * 0.27;
      c.fillStyle = gold;
      c.beginPath();
      c.ellipse(s * Math.cos(t) * 31, 4 + Math.sin(t) * 31, 6.5, 2.8, s * (t - 1.2), 0, 7);
      c.fill();
    }
    shape(c, gold, [[-28, -34], [28, -34], [28, -30], [25, -30], [25, -16], [28, -16], [28, -12], [-28, -12], [-28, -16], [-25, -16], [-25, -30], [-28, -30]]);
    shape(c, sky, [[-24, -29], [24, -29], [24, -17], [-24, -17]]);
    shape(c, "#ffffff", [[-24, -25], [24, -25], [24, -21], [-24, -21]]);
    c.fillStyle = gold;
    c.beginPath();
    c.moveTo(-25, -12);
    c.lineTo(25, -12);
    c.lineTo(25, 14);
    c.quadraticCurveTo(23, 27, 0, 33);
    c.quadraticCurveTo(-23, 27, -25, 14);
    c.fill();
    c.fillStyle = dark;
    c.textBaseline = "middle";
    c.font = '700 21px Georgia, "Times New Roman", serif';
    c.fillText("A", -13, 10);
    c.fillText("A", 13, 10);
    c.font = '700 27px Georgia, "Times New Roman", serif';
    c.fillText("F", 0, 5);
    c.restore();
  }
  // Logo T1: cánh bốn nấc nối vào chữ T, rồi tới số 1
  function t1Logo(c, x, y, k) {
    const red = "#e2012d";
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.translate(-82, -35);
    shape(c, red, [[0, 0], [122, 0], [116, 9], [11, 9]]);
    shape(c, red, [[18, 14], [96, 14], [90, 23], [27, 23]]);
    shape(c, red, [[34, 28], [88, 28], [82, 37], [43, 37]]);
    shape(c, red, [[50, 42], [79, 42], [73, 51], [59, 51]]);
    shape(c, red, [[94, 0], [122, 0], [84, 61], [70, 70], [64, 53]]);
    shape(c, red, [[128, 9], [141, 0], [165, 0], [126, 61], [112, 70], [106, 54], [131, 15], [122, 15]]);
    c.restore();
  }

  // Mỗi mẫu áo một cách vẽ, trên tấm vải 1024 x 640: giữa ngực ở x = 256, giữa lưng ở x = 768
  const KITS = {
    // Áo MU hàng chợ của bác chủ trọ: bốn sọc, nhà tài trợ sai chính tả
    mu(c, { ink, back }, shirt, print) {
      bars(c, ink, 4);
      sponsor(c, ink, shirt);
      crest(c, 352, 172);
      print("Snapdragông", 256, 350, 41);
      print(back[0], 768, 210, 78);
      print(back[1], 768, 440, 240);
    },
    // Áo sân nhà Argentina 2022
    argentina(c, { ink, back }, shirt, print) {
      c.fillStyle = "#74b6e6";
      for (const [x, w] of [[146, 74], [292, 74], [660, 68], [742, 10], [784, 10], [808, 68]]) c.fillRect(x, 0, w, 640);
      bars(c, ink, 3);
      afaCrest(c, 350, 176);
      print("10", 256, 318, 104);
      // Tên nằm thấp hơn áo thật để tóc dài không che mất
      print(back[0], 768, 322, 62);
      print(back[1], 768, 520, 210);
    },
    // Áo thi đấu T1 2024: hai mảng đỏ bên hông
    t1(c, { back }, shirt, print) {
      const red = "#d9152f";
      for (const x of [0, 512, 1024]) {
        c.strokeStyle = c.fillStyle = red;
        c.beginPath();
        c.moveTo(x - 14, 150);
        c.bezierCurveTo(x - 60, 300, x - 95, 420, x - 100, 640);
        c.lineTo(x + 100, 640);
        c.bezierCurveTo(x + 95, 420, x + 60, 300, x + 14, 150);
        c.fill();
        c.lineWidth = 3;
        for (const s of [-1, 1]) {
          c.beginPath();
          c.moveTo(x + s * 40, 110);
          c.bezierCurveTo(x + s * 85, 300, x + s * 120, 420, x + s * 126, 640);
          c.stroke();
        }
      }
      t1Logo(c, 322, 196, 0.64);
      t1Logo(c, 768, 118, 0.3);
      print(back[0], 768, 222, 84);
    },
  };
  // Hoa văn vải thường, vẽ trên cùng tấm 1024 x 640 như áo đấu. Áo ghi lê và áo khoác cũng vẽ bằng cách này.
  const CLOTHS = {
    plaid(c, { a, b }) {
      c.globalAlpha = 0.5;
      for (let i = 0; i < 1024; i += 64) (c.fillStyle = a), c.fillRect(i, 0, 26, 640), c.fillRect(0, i, 1024, 26);
      c.globalAlpha = 0.8;
      for (let i = 42; i < 1024; i += 64) (c.fillStyle = b), c.fillRect(i, 0, 4, 640), c.fillRect(0, i, 1024, 4);
      c.globalAlpha = 1;
    },
    floral(c, { a, b }) {
      for (let i = 0; i < 150; i++) {
        const x = (i * 197) % 1024, y = (i * 113 + (i % 7) * 31) % 640, r = 9 + (i % 3) * 3;
        c.fillStyle = i % 2 ? a : b;
        for (let k = 0; k < 5; k++) c.beginPath(), c.ellipse(x + Math.cos(k * 1.257 + i) * r, y + Math.sin(k * 1.257 + i) * r, r * 0.68, r * 0.68, 0, 0, 7), c.fill();
        c.fillStyle = "#fff8e0";
        c.beginPath(), c.arc(x, y, r * 0.42, 0, 7), c.fill();
      }
    },
    dots(c, { a }) {
      c.fillStyle = a;
      for (let i = 0; i < 16; i++) for (let j = 0; j < 10; j++) c.beginPath(), c.arc(i * 64 + (j % 2) * 32 + 16, j * 64 + 32, 12, 0, 7), c.fill();
    },
    stripes(c, { a, up }) {
      c.fillStyle = a;
      for (let i = 0; i < 1024; i += up ? 32 : 58) up ? c.fillRect(i, 0, 7, 640) : c.fillRect(0, i, 1024, 24);
    },
    print(c, { text, ink }, write) {
      c.fillStyle = ink;
      write(text, 256, 310, text.length > 6 ? 40 : 62, ink);
      c.fillRect(150, 330, 212, 6);
    },
  };
  // Áo đấu và áo có hoa văn quấn quanh thân. Áo có chữ nhỏ thì vẽ nét gấp đôi để nhìn gần vẫn rõ
  function clothMap(look) {
    const { shirt, jersey, cloth, top, vest, inner } = look, fine = jersey || look.badge ? 2 : 1;
    const cv = document.createElement("canvas");
    cv.width = 1024 * fine;
    cv.height = 640 * fine;
    const c = cv.getContext("2d");
    c.scale(fine, fine);
    c.fillStyle = shirt;
    c.fillRect(0, 0, 1024, 640);
    c.textAlign = "center";
    const write = (text, x, y, size, ink = jersey?.ink) => {
      c.font = `900 ${size}px "Segoe UI", system-ui, sans-serif`;
      c.textBaseline = "alphabetic";
      c.fillStyle = ink;
      c.fillText(text, x, y, 330);
    };
    const line = (color, width, ...p) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      c.stroke();
    };
    if (jersey) KITS[jersey.kit](c, jersey, shirt, write);
    if (cloth) CLOTHS[cloth.kind](c, cloth, write);
    const shade = "rgba(0, 0, 0, 0.22)";
    if (top === "hoodie") {
      line(shade, 5, 160, 470, 176, 400, 336, 400, 352, 470, 352, 560, 160, 560, 160, 470);
      line("#f2efe6", 6, 236, 90, 232, 230), line("#f2efe6", 6, 276, 90, 280, 215);
    }
    if (top === "jacket") {
      shape(c, inner ?? "#eeeeee", [[196, 0], [316, 0], [288, 250], [284, 640], [228, 640], [224, 250]]);
      line(shade, 7, 196, 0, 224, 250, 228, 640), line(shade, 7, 316, 0, 288, 250, 284, 640);
      line(shade, 5, 130, 470, 190, 440), line(shade, 5, 382, 470, 322, 440);
    }
    if (vest) {
      c.fillStyle = vest;
      for (const [x, w] of [[0, 1024]]) c.fillRect(x, 0, w, 640);
      shape(c, shirt, [[188, 0], [324, 0], [256, 330]]);
      line(shade, 7, 188, 0, 256, 330, 324, 0), line(shade, 5, 256, 330, 256, 640);
      (look.vestBars ?? []).forEach((color, i) => ((c.fillStyle = color), c.fillRect(0, 440 + i * 26, 1024, 26)));
      c.fillStyle = "#f2efe6";
      for (const y of [370, 420, 540]) c.beginPath(), c.arc(268, y, 6, 0, 7), c.fill();
      if (look.badge) {
        c.fillStyle = "#ffffff";
        c.beginPath(), c.roundRect(318, 268, 118, 52, 8), c.fill();
        c.fillStyle = "#1f8a5b", c.fillRect(318, 268, 118, 13);
        write(look.badge, 377, 310, 25, "#22252a");
        write("11/7", 768, 300, 130, "#f3f1ea");
      }
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.wrapS = THREE.RepeatWrapping;
    return t;
  }

  function make(id, { sit = false, doing = sit ? "sit" : "stand", prop, wear = 0, later = false, look = outfit(id, wear) } = {}) {
    const { fat = 1, tall = 1, top } = look, { h: headH = 1 } = look.face ?? {};
    const she = look.lash || tall < 0.9, wide = 1 + (fat - 1) * 0.6; // vai và chân nở ít hơn bụng
    const g = new THREE.Group();
    g.scale.setScalar(tall);
    const joint = (parent, x, y, z) => {
      const j = new THREE.Group();
      j.position.set(x, y, z);
      parent.add(j);
      return j;
    };
    const hips = joint(g, 0, sit ? 0.56 : 0.82, 0), chest = joint(hips, 0, 0, 0);
    const arms = [], fore = [], thighs = [], shins = [], feet = [], flaps = [];
    for (const s of [-1, 1]) {
      arms.push(joint(chest, s * 0.156 * wide * (she ? 0.88 : 0.98), 0.42, 0)), fore.push(joint(arms.at(-1), 0, -0.245, 0));
      thighs.push(joint(hips, s * 0.074 * wide, -0.04, 0)), shins.push(joint(thighs.at(-1), 0, -0.375, 0)), feet.push(joint(shins.at(-1), 0, -0.33, 0));
    }
    if (top === "aodai" && !sit) flaps.push(joint(hips, 0, 0, 0), joint(hips, 0, 0, 0));
    const head = joint(chest, 0, 0.575, 0.006), skull = joint(head, 0, 0.135 * headH, 0);

    const p = { id, g, hips, chest, arms, fore, thighs, shins, feet, flaps, head, skull, wear, make: { sit, prop }, frame: look.kid ? { from: 1.62 * tall, to: 1.55 * tall, far: 1.5 } : { from: 1.53 * tall, to: 1.49 * tall, far: 1.62 }, sit, doing, talking: false, step: 0, phase: (id.length * 7 + id.charCodeAt(0)) % 10, blinkAt: 1 };
    if (prop) prop(p);
    // Nặn da thịt lên bộ xương, hai lượt: thân trước, đầu sau. Nặn tại chỗ thì mỗi lượt tốn vài chục phần ngàn giây, hình khựng lại,
    // nên nhờ thợ phụ nặn trước (p.hire), xong mới lắp vô. Chưa kịp có, hay máy không có thợ phụ, thì nặn tại chỗ
    const patterned = !!(look.jersey || look.cloth || look.vest || ["hoodie", "jacket"].includes(top)), grip = prop?.side === undefined || prop?.flat ? [] : [prop.side];
    p.hire = () => {
      p.asked = true;
      ask({ look, sit, grip, cloth: patterned }, (packs) => (p.packs = packs));
    };
    p.skins = [];
    p.grow = () => {
      p.grow = growHead;
      g.updateWorldMatrix(true, true);
      // Áo có hình thì có tấm vải vẽ riêng, còn lại dùng chung một chất liệu
      const cloth = patterned && (look.still ? Sculpt.skinMat : Sculpt.flesh({ map: clothMap(look) }));
      const packs = p.packs?.body ?? Body.mold(look, { cloth: patterned, sit, grip }).map((pack) => [pack]);
      p.skins.push(...Body.make(packs, { bones: { hips, chest, arms, fore, thighs, shins, feet, head, flaps }, cloth }));
    };
    const growHead = () => {
      p.grow = null;
      g.updateWorldMatrix(true, true);
      if (look.still) return Head.make(look, skull);

      // Gương mặt nào cần tới mới vẽ: rest, talk (há miệng), oh (giật mình). mood: đang vui, lo, giận... (xem MOODS)
      const drawn = {}, faceMat = Sculpt.flesh();
      const faceMap = (what, mood = "") => {
        if (drawn[what + mood]) return drawn[what + mood];
        const cv = document.createElement("canvas");
        cv.width = cv.height = 512;
        const c = cv.getContext("2d");
        c.scale(2, 2);
        drawFace(c, look, "", { talk: "talk", oh: "oh" }[what] ?? "rest", mood);
        const t = new THREE.CanvasTexture(cv);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        return (drawn[what + mood] = t);
      };
      faceMat.map = faceMap("rest");
      const { set: setFace, meshes } = Head.make(look, skull, faceMat, p.packs?.head);
      p.skins.push(...meshes), (p.packs = null);
      if (look.hat === "nonla") {
        const hat = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.21, 40, 6, true), new THREE.MeshLambertMaterial({ map: hatMap(), side: THREE.DoubleSide }));
        hat.position.set(0, 0.17 * headH, -0.01);
        hat.castShadow = true;
        skull.add(hat);
      }
      Object.assign(p, { faceMat, faceMap, setFace });
    };
    if (!later) finish(p);
    return p;
  }

  // ---------- Thợ phụ: nan.js chạy ở luồng riêng, nặn xong thì gửi mấy dãy số về ----------
  const waiting = new Map();
  let helper = null, count = 0;
  if (typeof importScripts !== "function") {
    const quit = () => { helper = null; for (const done of waiting.values()) done(null); waiting.clear(); };
    try {
      helper = new Worker("js/world/nan.js");
      helper.onerror = quit;
      helper.onmessage = ({ data: [n, out] }) => { const done = waiting.get(n); waiting.delete(n); done?.(out); };
    } catch { quit(); } // mở game bằng cách bấm đúp vào file thì trình duyệt không cho thuê thợ phụ
  }
  const ask = (job, done) => (helper ? (waiting.set(++count, done), helper.postMessage([count, job])) : done(null));
  // Việc thợ phụ làm: bản mịn để nhìn gần, bản gọn để nhìn xa
  function mold({ look, sit, grip, cloth }) {
    const both = (make) => { const fine = make(); Sculpt.grade = 0.5; const plain = make(); Sculpt.grade = 1; return fine.map((pack, i) => [pack, plain[i]]); };
    return { body: both(() => Body.mold(look, { cloth, sit, grip })), head: both(() => Head.make(look, new THREE.Group(), null).packs.map(([pack]) => pack)) };
  }
  // Đứng xa thì thay bằng bản gọn: trên màn hình chỉ cao chừng trăm chấm, không ai nhận ra
  function detail(p, far) {
    const want = far > (p.plain ? 10 : 12) ? 1 : 0;
    if (want === p.plain) return;
    p.plain = want;
    for (const m of p.skins) if (m.userData.far) m.geometry = m.userData.far[want];
  }

  const finish = (p) => { while (p.grow) p.grow(); };

  // Thay đồ: dựng thân mới rồi lắp vào đúng chỗ người cũ đang đứng
  function dress(p, wear) {
    if (wear !== p.wear) (p.wear = wear), (p.next = make(p.id, { ...p.make, wear, later: true }));
  }
  function swap(p) {
    const n = p.next;
    if (n.grow) return n.grow();
    p.next = null;
    const { g, hips, chest, arms, fore, thighs, shins, feet, flaps, head, skull, faceMat, faceMap, setFace, held, skins } = n;
    if (p.brolly) chest.add(p.brolly.g);
    p.g.remove(p.hips);
    p.hips.traverse((o) => o.isMesh && ((o.userData.far ?? [o.geometry]).forEach((g) => g.dispose()), o.material !== skinMat && o.material !== Sculpt.skinMat && (o.material.map?.dispose(), o.material.dispose())));
    for (const child of [...g.children]) p.g.add(child);
    Object.assign(p, { grow: null, plain: 0, hips, chest, arms, fore, thighs, shins, feet, flaps, head, skull, faceMat, faceMap, setFace, held, skins });
  }
  // Ai chưa nặn, chưa thay áo thì tới lượt: đang thấy với gần ống kính nặn trước, mỗi lần gọi một người
  // Làm xong một việc thì nghỉ gấp mấy lần thời gian vừa tốn, để hình không khựng. now: cần ngay, khỏi nghỉ
  const seats = [];
  let rest = 0;
  function tend(folk, eye, now) {
    const from = performance.now();
    if (!now && from < rest) return;
    let best = null, near = Infinity, order = null, first = Infinity;
    for (const p of folk) {
      if (!p.grow && !p.next) continue;
      const far = Math.hypot(p.g.position.x - eye.x, p.g.position.z - eye.z) + (p.g.visible ? 0 : 500), job = p.next ?? p;
      if (helper && !job.asked && far < first) (first = far), (order = job);
      if (helper && !now && job.packs === undefined) continue; // thợ phụ đang nặn
      if (far < near) (near = far), (best = p);
    }
    if (order && waiting.size < 3) order.hire();
    if (best) best.next ? swap(best) : best.grow();
    else if (seats.length && waiting.size < 2) seats.shift()();
    rest = performance.now() + (performance.now() - from) * (near < 25 ? 3 : 9);
  }

  // Người ngồi yên trên xe: tạo dáng một lần rồi đúc thành khối liền, máy khỏi tính xương mỗi khung hình.
  // at: chỗ đặt mông. hands, feet: tay chân với tới đâu (tính từ mông, trái trước phải sau). grade: độ mịn
  const statueMat = Sculpt.flesh();
  function still(parent, look, options) {
    seats.push(() => ask({ look, options }, (made) => {
      const mesh = new THREE.Mesh(Sculpt.shape(made ?? statue(look, options)), statueMat);
      mesh.position.set(...options.at);
      mesh.castShadow = (options.grade ?? 1) === 1, mesh.receiveShadow = true;
      parent.add(mesh);
    }));
  }
  function statue(look, { scale = 1, hands, feet, lean = 0, nod = 0, turn = 0, grade = 1 }) {
      Sculpt.grade = grade;
      const p = make("still", { look: { ...look, still: true, blank: false }, sit: true }), v = new THREE.Vector3(), n = new THREE.Vector3();
      Sculpt.grade = 1;
      p.hips.position.set(0, 0, 0);
      p.chest.rotation.x = lean, p.head.rotation.set(nod - lean, turn, 0);
      // Khớp trên xoay cho khớp dưới chạm đúng chỗ. way: khuỷu tay gập ra trước (-1), đầu gối gập ra sau (1)
      const bend = (upper, lower, a, b, goal, way) => {
        upper.parent.updateWorldMatrix(true, false);
        const to = upper.parent.worldToLocal(new THREE.Vector3(...goal)).sub(upper.position), d = Math.min(to.length(), a + b - 0.004), k = Math.acos(Math.max(-1, Math.min(1, (d * d - a * a - b * b) / (2 * a * b))));
        lower.rotation.x = k * way;
        upper.quaternion.setFromUnitVectors(new THREE.Vector3(0, -(a + b * Math.cos(k)), -b * Math.sin(k) * way).normalize(), to.normalize());
      };
      for (const i of [0, 1]) {
        bend(p.arms[i], p.fore[i], 0.245, 0.225, hands[i], -1), bend(p.thighs[i], p.shins[i], 0.375, 0.33, feet[i], 1);
        p.shins[i].updateWorldMatrix(true, false);
        p.feet[i].quaternion.copy(p.shins[i].getWorldQuaternion(new THREE.Quaternion()).invert());
      }
      p.g.scale.setScalar(scale), p.g.updateMatrixWorld(true);
      const pos = [], nor = [], col = [], bong = [], index = [], bone = new THREE.Matrix4(), all = new THREE.Matrix4();
      p.g.traverse((m) => {
        if (!m.isSkinnedMesh) return;
        const { position, normal, color, bong: wet, skinIndex, skinWeight } = m.geometry.attributes, first = pos.length / 3;
        const turns = m.skeleton.bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, m.skeleton.boneInverses[i]).multiply(m.bindMatrix));
        for (let i = 0; i < position.count; i++) {
          all.elements.fill(0);
          for (let j = 0; j < 4; j++) { const w = skinWeight.getComponent(i, j); if (w) (bone.copy(turns[skinIndex.getComponent(i, j)])), bone.elements.forEach((e, k) => (all.elements[k] += e * w)); }
          v.fromBufferAttribute(position, i).applyMatrix4(all), n.fromBufferAttribute(normal, i).transformDirection(all);
          pos.push(v.x, v.y, v.z), nor.push(n.x, n.y, n.z), col.push(color.getX(i), color.getY(i), color.getZ(i)), bong.push(wet.getX(i));
        }
        for (const i of m.geometry.index.array) index.push(first + i);
        m.geometry.dispose();
      });
      const out = { index: new Uint32Array(index) };
      for (const [k, list, size] of [["position", pos, 3], ["normal", nor, 3], ["color", col, 3], ["bong", bong, 1]]) out[k] = [new Float32Array(list), size];
      return out;
  }

  // Tư thế: góc của từng khớp. Dấu trừ là đưa ra phía trước.
  const REST = { hip: 0.82, lean: 0, aL: [0.04, 0.09], aR: [0.04, 0.09], fL: -0.22, fR: -0.22, tL: 0, tR: 0, kL: 0, kR: 0, nod: 0, side: 0, twist: 0, sway: 0 };
  const SEAT = { hip: 0.56, tL: -1.3, tR: -1.3, kL: 1.3, kR: 1.3 };
  // Đứng lâu thì dồn sức qua một chân rồi đổi chân kia
  const shift = (t) => { const s = Math.tanh(Math.sin(t * 0.35) * 3); return { side: s * 0.035, sway: s * 0.018, kL: s > 0 ? s * 0.14 : 0, tL: s > 0 ? -s * 0.07 : 0, kR: s < 0 ? -s * 0.14 : 0, tR: s < 0 ? s * 0.07 : 0 }; };
  const POSES = {
    stand: (t) => ({ ...shift(t), aL: [0.04 + Math.sin(t) * 0.03, 0.09], aR: [0.04 - Math.sin(t) * 0.03, 0.09] }),
    sit: () => ({ ...SEAT, aL: [-0.55, 0.05], aR: [-0.55, 0.05], fL: -0.65, fR: -0.65 }),
    phone: (t) => ({ ...SEAT, lean: 0.16, aL: [-0.6, 0.02], aR: [-0.55, -0.12], fL: -0.6, fR: -1.5 + Math.sin(t * 7) * 0.02, roll: 1.25, nod: 0.36 }),
    tea: (t) => ({ ...SEAT, lean: 0.05, aL: [-0.5, 0.05], fL: -0.7, aR: [-0.6 - Math.max(0, Math.sin(t * 0.5) - 0.8) * 2, 0], fR: -1.3 - Math.max(0, Math.sin(t * 0.5) - 0.8) * 3 }),
    fan: (t) => ({ ...SEAT, aL: [-0.5, 0.06], fL: -0.7, aR: [-0.75, 0.05], fR: -1.75 + Math.sin(t * 5) * 0.2 }),
    wipe: (t) => ({ aL: [-0.5, -0.12], fL: -1.3, aR: [-0.62 + Math.sin(t * 4) * 0.06, -0.25], fR: -1.35 + Math.cos(t * 4) * 0.1, nod: 0.24, twist: Math.sin(t * 4) * 0.04 }),
    folder: (t) => ({ ...shift(t), aL: [-0.32, -0.2], fL: -1.75, aR: [0.02, 0.09], fR: -0.2 }),
    show: () => ({ aR: [-1.2, -0.08], fR: -0.55, aL: [0.03, 0.09] }),
    push: () => ({ aL: [-0.75, 0.05], aR: [-0.75, 0.05], fL: -0.7, fR: -0.7, lean: 0.08 }),
    cheer: (t) => ({ ...SEAT, aL: [-0.5, 0.06], fL: -0.7, aR: [-1.5 + Math.sin(t * 2) * 0.12, 0], fR: -0.7 }),
    // Giơ ngón cái, lâu lâu nhấn một cái
    thumb: (t) => ({ ...shift(t), aR: [-0.62, 0.02], fR: -1.12 + Math.max(0, Math.sin(t * 1.4) - 0.7) * 0.8, aL: [0.05, 0.14], nod: -0.03 }),
    wave: (t) => ({ ...shift(t), aR: [-0.35, 1.35], fR: -1.5 + Math.sin(t * 7) * 0.32, aL: [0.04, 0.1] }),
    sweep: (t) => ({ lean: 0.2, twist: Math.sin(t * 2.6) * 0.28, aL: [-0.75 + Math.sin(t * 2.6) * 0.1, -0.2], fL: -0.55, aR: [-0.5 + Math.sin(t * 2.6) * 0.16, -0.1], fR: -0.85, tL: -0.14, kL: 0.2, nod: 0.25 }),
    stir: (t) => ({ lean: 0.1, aL: [-0.35, 0.1], fL: -0.95, aR: [-0.7 + Math.sin(t * 3.4) * 0.09, -0.14 + Math.cos(t * 3.4) * 0.09], fR: -1.05, nod: 0.3 }),
    chop: (t) => ({ lean: 0.12, aL: [-0.6, -0.16], fL: -1.05, aR: [-0.62, -0.05], fR: -1.1 - Math.max(0, Math.sin(t * 7)) * 0.4, nod: 0.32 }),
    // Đứng ngoài đường: bấm điện thoại, áp máy vô tai, khoanh tay chờ tạnh mưa
    nhan: (t) => ({ ...shift(t), lean: 0.05, aL: [0.03, 0.08], aR: [-0.58, -0.14], fR: -1.42 + Math.sin(t * 7) * 0.02, roll: 1.1, nod: 0.36 }),
    goi: (t) => ({ ...shift(t), aL: [-0.3 + wag(t, 1.9, 0.12), 0.06], fL: -0.9 + wag(t, 2.6, 0.16), aR: [-1.55, 0.22], fR: -2.2, roll: 0.2, nod: 0.05 }),
    thu: (t) => ({ ...shift(t), lean: 0.03, aL: [-0.5, -0.32], fL: -1.5, aR: [-0.56, -0.32], fR: -1.55, nod: -0.08 }),
    // Đùa giỡn: nhún nhún, hai tay vung lên
    play: (t) => { const b = Math.abs(Math.sin(t * 4.2)); return { hip: 0.76 + b * 0.1, tL: -0.3 * (1 - b), tR: -0.3 * (1 - b), kL: 0.6 * (1 - b), kR: 0.6 * (1 - b), aL: [-0.3, 0.7 + b * 0.8], aR: [-0.3, 0.7 + b * 0.8], fL: -0.5, fR: -0.5 }; },
  };

  // Nói câu nào thì tay và người theo câu đó. Mỗi hàm trả về phần khác với dáng đang đứng.
  // Câu bình thường có ba kiểu, đổi theo từng câu (p.beat) để khỏi múa hoài một điệu
  const wag = (t, fast, far) => Math.sin(t * fast) * far + Math.sin(t * fast * 1.63) * far * 0.45;
  const TALK = [
    (t) => ({ aR: [-0.5 + wag(t, 2.3, 0.16), -0.02], fR: -1.25 + wag(t, 3.1, 0.2) }), // xòe một tay
    (t) => ({ aL: [-0.42 + wag(t, 2.1, 0.1), 0.04], fL: -1.1 + wag(t, 2.7, 0.18), aR: [-0.42 + wag(t + 1, 2.1, 0.1), 0.04], fR: -1.1 + wag(t + 1, 2.7, 0.18) }), // xòe hai tay
    (t) => ({ aR: [-0.62, -0.3], fR: -1.85 + wag(t, 2, 0.05), nod: 0.04 }), // đặt tay lên ngực
  ];
  const ACT = {
    vui: (t) => { const b = Math.abs(Math.sin(t * 5.5)); return { lean: -0.05 + b * 0.05, aR: [-0.7 + b * 0.1, -0.12], fR: -1.55 + b * 0.18, aL: [-0.36, 0.2], fL: -0.95, nod: -0.06 + b * 0.05 }; },
    lo: (t) => ({ lean: 0.1, aL: [-0.62, -0.26], fL: -1.42 + wag(t, 5, 0.07), aR: [-0.62, -0.26], fR: -1.42 - wag(t, 5, 0.07), nod: 0.1, twist: wag(t, 1.1, 0.05) }), // vò hai tay
    gian: (t) => ({ lean: 0.07, aL: [0.24, 0.62], fL: -1.5, aR: [-0.95 + Math.max(0, Math.sin(t * 6)) * 0.24, -0.05], fR: -0.9 - Math.max(0, Math.sin(t * 6)) * 0.3, nod: 0.06 }), // chống nạnh, tay kia chỉ chỉ
    buon: (t) => ({ lean: 0.13, aL: [-0.02, 0.05], aR: [-0.02, 0.05], fL: -0.16, fR: -0.16, nod: 0.24 + wag(t, 0.8, 0.02) }), // buông tay, cúi đầu
    nghi: (t) => ({ lean: -0.04, aL: [-0.5, -0.36], fL: -1.45, aR: [-0.78, -0.2], fR: -2.12 + wag(t, 1.6, 0.03), nod: 0.02, twist: 0.08 }), // tay chống cằm
    voi: (t) => ({ lean: 0.14, aR: [-0.75, 0.02], fR: -1.1 + Math.sin(t * 9) * 0.38, aL: [-0.4, 0.08], fL: -1.2 + wag(t, 6, 0.12), nod: 0.02 }), // ngoắc tay hối
  };
  const TILT = { lo: 0.09, buon: 0.12, nghi: -0.15, vui: 0.05 }; // đầu nghiêng

  function animate(p, t, dt, eye) {
    const pose = { ...REST, ...POSES[p.doing](t + p.phase) };
    const k = Math.min(1, dt * 9);
    if (p.walking) {
      const run = p.running ? 1 : 0;
      p.step += dt * (p.stepRate ?? 7.5);
      const s = Math.sin(p.step), c = Math.cos(p.step);
      // Bước đi: chân co lên lúc đưa ra trước, hông lắc và xoay, vai xoay ngược lại hông
      Object.assign(pose, {
        tL: s * (0.46 + run * 0.2) - 0.06 - run * 0.14, tR: -s * (0.46 + run * 0.2) - 0.06 - run * 0.14,
        kL: 0.1 + Math.max(0, -c) * (0.8 + run * 0.7), kR: 0.1 + Math.max(0, c) * (0.8 + run * 0.7),
        hip: 0.795 + Math.cos(p.step * 2) * (0.012 + run * 0.022), side: c * 0.035, sway: c * 0.012, twist: s * (0.1 + run * 0.08), lean: pose.lean + 0.035 + run * 0.12,
      });
      if (p.doing !== "push") Object.assign(pose, run ? { aL: [-s * 0.75, 0.12], aR: [s * 0.75, 0.12], fL: -1.5, fR: -1.5 } : { aL: [(-s * 0.4 + 0.03) * (p.load ? 0.45 : 1), 0.08 + (p.load ?? 0)], aR: [s * 0.4 + 0.03, 0.08], fL: -0.28 - Math.max(0, s) * 0.3, fR: -0.28 - Math.max(0, -s) * 0.3 });
    }
    if (p.talking && !p.walking) {
      const { nod = 0, twist = 0, ...act } = (ACT[p.mood] ?? TALK[(p.beat ?? 0) % 3])(t);
      Object.assign(pose, act);
      pose.nod += nod + Math.sin(t * 2.7) * 0.05;
      pose.twist += twist + Math.sin(t * 1.3) * 0.04;
    } else if (p.mood && !p.walking) (pose.lean += p.mood === "lo" || p.mood === "voi" ? 0.06 : 0), (pose.nod += p.mood === "buon" ? 0.16 : 0); // nói xong, đang chờ bạn trả lời
    // Người đi đường thấy bạn: vẫy tay, gật đầu. Đang cầm dù thì chỉ gật
    const hail = p.hail > t, brolly = p.brolly?.open > 0;
    if (p.flee && p.walking) (pose.aR = [-2.5, -0.25]), (pose.fR = -0.75), (pose.lean += 0.08); // chạy mưa, tay che đầu
    const bow = hail ? Math.max(0, Math.sin((p.hail - t) * 5)) * 0.2 : 0;
    if (hail) brolly || ((pose.aR = [-0.35, 1.3]), (pose.fR = -1.5 + Math.sin(t * 9) * 0.3));
    if (p.load && !p.walking) (pose.aL = [0.04, 0.09 + p.load]), (pose.fL = -0.22); // tay xách đồ thì thả xuôi
    if (brolly) (pose.aR = [-0.35, -0.05]), (pose.fR = -1.62);
    const ease = (joint, axis, want, speed = k) => (joint.rotation[axis] += (want - joint.rotation[axis]) * speed);
    p.hips.position.y += (pose.hip - p.hips.position.y) * k;
    p.hips.position.x += (pose.sway - p.hips.position.x) * k;
    ease(p.hips, "z", -pose.side), ease(p.hips, "y", pose.twist * 0.6);
    ease(p.chest, "x", pose.lean), ease(p.chest, "z", pose.side * 1.5), ease(p.chest, "y", -pose.twist * 1.5);
    p.chest.scale.setScalar(1 + Math.sin(t * 1.7 + p.phase) * 0.006);
    [pose.aL, pose.aR].forEach(([x, z], i) => {
      ease(p.arms[i], "x", x);
      ease(p.arms[i], "z", (i ? 1 : -1) * z);
    });
    [pose.fL, pose.fR].forEach((x, i) => ease(p.fore[i], "x", x));
    ease(p.fore[1], "y", pose.roll ?? 0); // ngửa bàn tay phải lên khi coi điện thoại
    [pose.tL, pose.tR].forEach((x, i) => (ease(p.thighs[i], "x", x), ease(p.thighs[i], "z", pose.side)));
    [pose.kL, pose.kR].forEach((x, i) => ease(p.shins[i], "x", x));
    // Bàn chân nằm phẳng theo mặt đất, lúc nhấc lên thì mũi chân chúi xuống
    p.feet.forEach((f, i) => { const down = p.thighs[i].rotation.x + p.shins[i].rotation.x; ease(f, "x", Math.max(-0.75, Math.min(0.55, -down + (p.walking ? Math.max(0, down) * 0.7 : 0))), Math.min(1, dt * 18)); });
    if (p.flaps.length) ease(p.flaps[0], "x", Math.min(p.thighs[0].rotation.x, p.thighs[1].rotation.x) * 0.75), ease(p.flaps[1], "x", Math.max(p.thighs[0].rotation.x, p.thighs[1].rotation.x) * 0.75);

    // Nhìn theo người chơi khi đứng gần, không thì lâu lâu ngó quanh
    let turn = p.walking ? 0 : Math.tanh(Math.sin(t * 0.31 + p.phase * 2) * 2.4) * 0.32, nod = pose.nod;
    if (eye) {
      const dx = eye.x - p.g.position.x, dz = eye.z - p.g.position.z, far = Math.hypot(dx, dz);
      if (far < 3.8 && (!p.walking || hail)) {
        turn = Math.atan2(dx, dz) - p.g.rotation.y;
        turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        turn = Math.abs(turn) > 2.2 ? 0 : Math.max(-1.05, Math.min(1.05, turn));
        nod = p.talking || far < 2.4 ? -Math.atan2(eye.y - p.g.position.y - (p.hips.position.y + 0.7) * p.g.scale.y, far) * 0.8 - p.chest.rotation.x + bow + (p.talking ? Math.sin(t * 2.7) * 0.05 : 0) : nod;
      }
    }
    p.head.rotation.y += (turn - p.chest.rotation.y - p.head.rotation.y) * Math.min(1, dt * 4.5);
    p.head.rotation.x += (nod - p.head.rotation.x) * Math.min(1, dt * 5);
    p.tilt = (p.tilt ?? 0) + ((TILT[p.mood] ?? 0) - (p.tilt ?? 0)) * Math.min(1, dt * 5);
    p.head.rotation.z = Math.sin(t * 0.8 + p.phase) * 0.025 - p.chest.rotation.z * 0.8 + p.tilt;

    // Chớp mắt và mấp máy miệng
    if (t > p.blinkAt + 0.13) p.blinkAt = t + 1.6 + ((t * 977) % 1) * 3.4;
    // Rảnh thì mắt lâu lâu liếc ngang một cái. Đang nhìn bạn thì mắt tới trước, đầu theo sau
    const feel = MOODS[p.mood], shock = p.shock > t, shut = t > p.blinkAt, idle = p.mood || p.talking ? 0 : Math.sin(t * 0.7 + p.phase * 5) > 0.93 ? 1 : Math.sin(t * 0.53 + p.phase * 3) > 0.94 ? -1 : 0;
    const lag = Math.max(-0.3, Math.min(0.3, (turn - p.chest.rotation.y - p.head.rotation.y) * 0.8));
    p.setFace({ lids: shut ? 0 : shock ? 1.3 : feel?.up ?? 1, gaze: idle * 0.4 + lag, gazeY: p.nod2 ?? 0, tilt: shock ? -0.2 : feel?.tilt ?? 0, by: shock ? -9 : feel?.by ?? 0, one: feel?.one ?? 0, low: p.mood === "vui" ? 0.25 : 1 }, Math.min(1, dt * 14));
    const next = shock ? p.faceMap("oh") : p.faceMap(p.talking && Math.sin(t * 17) + Math.sin(t * 11.3) > 0 ? "talk" : "rest", p.mood);
    if (p.faceMat.map !== next) p.faceMat.map = next;
  }

  return { make, dress, tend, mold, statue, detail, still, animate, bake, at, pill, orb };
})();
