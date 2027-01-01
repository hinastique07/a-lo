// Vật liệu và cách dựng hình: tường vôi, gạch bông, gỗ, tôn, lá cây... đều vẽ bằng code, không tải ảnh nào.
// world.js dùng những thứ ở đây để xếp thành xóm trọ.

const Scenery = (() => {
  if (!window.THREE) return null;
  const paint = makeRandom(417); // luôn cùng một dãy số, nên xóm lúc nào cũng y như nhau

  // ---------- Tranh trên bề mặt ----------

  function canvasOf(w, h) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    return cv;
  }
  function toMap(cv, color = true) {
    const t = new THREE.CanvasTexture(cv);
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }
  const texture = (w, h, draw) => {
    const cv = canvasOf(w, h);
    draw(cv.getContext("2d"), w, h);
    return toMap(cv);
  };
  // Vẽ cùng lúc hai tấm: màu, và độ lồi lõm (trắng là nhô lên, đen là lõm xuống)
  function surface(w, h, draw) {
    const a = canvasOf(w, h), b = canvasOf(w, h);
    const bump = b.getContext("2d");
    bump.fillStyle = "#808080";
    bump.fillRect(0, 0, w, h);
    draw(a.getContext("2d"), bump, w, h);
    return { map: toMap(a), bumpMap: toMap(b, false), sheet: a };
  }
  const R = (a = 1, b = 0) => b + paint() * (a - b);
  function grain(c, w, h, n, strength, size = 2) {
    for (let i = 0; i < n; i++) {
      c.fillStyle = paint() < 0.5 ? `rgb(0 0 0 / ${paint() * strength})` : `rgb(255 255 255 / ${paint() * strength})`;
      c.fillRect(paint() * w, paint() * h, R(size, 0.5), R(size, 0.5));
    }
  }
  // Vết loang mềm. Vẽ lặp ở mép để khi ghép nhiều tấm không thấy đường nối
  function blotch(c, w, h, x, y, r, color, alpha) {
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      if (x + dx + r < 0 || x + dx - r > w || y + dy + r < 0 || y + dy - r > h) continue;
      const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      g.addColorStop(0, `rgb(${color} / ${alpha})`);
      g.addColorStop(1, `rgb(${color} / 0)`);
      c.fillStyle = g;
      c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
    }
  }
  function crack(c, x, y, n, len, style, width) {
    c.strokeStyle = style;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x, y);
    let a = paint() * 7;
    for (let i = 0; i < n; i++) {
      a += (paint() - 0.5) * 1.1;
      c.lineTo((x += Math.cos(a) * len), (y += Math.sin(a) * len));
    }
    c.stroke();
  }

  // peel: số mảng vôi bong. Tường ngoài hẻm có, tường trong nhà thì không
  const plasterOf = (peel, drips) => surface(512, 512, (c, b, w, h) => {
    c.fillStyle = "#f4f1e8";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) blotch(c, w, h, paint() * w, paint() * h, R(110, 30), paint() < 0.5 ? "110 100 80" : "255 255 255", 0.075);
    for (let i = 0; i < drips; i++) {
      const x = paint() * w, len = R(300, 60), wide = R(9, 2);
      const g = c.createLinearGradient(0, 0, 0, len);
      g.addColorStop(0, "rgb(60 62 50 / 0)"), g.addColorStop(0.2, "rgb(60 62 50 / 0.13)"); // mờ dần ở cả hai đầu, không thì lặp tới đâu có lằn ngang tới đó
      g.addColorStop(1, "rgb(60 62 50 / 0)");
      c.fillStyle = g;
      c.fillRect(x, 0, wide, len);
    }
    for (let i = 0; i < peel; i++) {
      // Mảng vôi bong, lộ lớp xi măng
      const x = R(w - 80, 80), y = R(h - 60, 60), r = R(19, 9);
      const edge = Array.from({ length: 22 }, (_, k) => [Math.cos(k * 0.2856) * r * R(1.15, 0.7), Math.sin(k * 0.2856) * r * R(0.9, 0.5)]);
      for (const [cc, fill, grow] of [[c, "#fbf8f0", 1.14], [c, "#d3cdbf", 1], [b, "#787878", 1]]) {
        cc.fillStyle = fill;
        cc.beginPath();
        for (const [a, z] of edge) cc.lineTo(x + a * grow, y + z * grow);
        cc.fill();
      }
    }
    for (let i = 0; i < peel; i++) crack(c, paint() * w, paint() * h, 16, 7, "rgb(60 50 40 / 0.2)", 0.9);
    grain(c, w, h, 5000, 0.05);
    grain(b, w, h, 9000, 0.16, 3);
  });

  const plaster = plasterOf(3, 22), smooth = plasterOf(0, 0);

  const concrete = surface(512, 512, (c, b, w, h) => {
    c.fillStyle = "#a5a198";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) blotch(c, w, h, paint() * w, paint() * h, R(100, 20), paint() < 0.6 ? "50 46 40" : "225 215 195", 0.12);
    grain(c, w, h, 14000, 0.12, 3);
    grain(b, w, h, 14000, 0.25, 3);
    for (let i = 0; i < 4; i++) {
      const [x, y] = [paint() * w, paint() * h];
      crack(c, x, y, 22, 6, "rgb(25 22 18 / 0.3)", 1.1);
    }
  });

  // Mặt hẻm: tấm đan bê tông, vết dầu, vết vá, chỗ trũng
  const ground = surface(1024, 1024, (c, b, w, h) => {
    c.fillStyle = "#a89f90";
    c.fillRect(0, 0, w, h);
    for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) {
      c.fillStyle = `rgb(${paint() < 0.5 ? "30 26 22" : "235 225 205"} / ${R(0.13)})`;
      c.fillRect(x * 256, y * 256, 256, 256);
    }
    for (let i = 0; i < 120; i++) blotch(c, w, h, paint() * w, paint() * h, R(150, 25), paint() < 0.65 ? "42 38 34" : "215 200 175", 0.13);
    // Tấm đan đổ lại sau này: màu khác, có vệt bay láng chéo
    for (const [x, y, a, d, color] of [[256, 512, 256, 256, "198 190 174"], [768, 0, 256, 190, "128 120 108"], [0, 820, 180, 204, "184 172 152"]]) {
      c.save(), c.beginPath(), c.rect(x, y, a, d), c.clip(), (c.fillStyle = `rgb(${color} / 0.62)`), c.fillRect(x, y, a, d);
      for (let i = 0; i < 26; i++) (c.strokeStyle = `rgb(${paint() < 0.5 ? "40 34 28" : "255 248 232"} / ${R(0.1, 0.03)})`), (c.lineWidth = R(9, 2)), c.beginPath(), c.arc(x + R(a, -40), y + d + R(160), R(260, 90), 3.6, 5.6), c.stroke();
      c.restore();
    }
    // Cốt liệu: sạn trắng, sạn nâu lộ ra chỗ mòn
    for (let i = 0; i < 5200; i++) (c.fillStyle = `rgb(${["236 228 210", "84 74 64", "150 118 88", "60 58 58"][i % 4]} / ${R(0.5, 0.12)})`), c.beginPath(), c.ellipse(paint() * w, paint() * h, R(3.4, 0.8), R(2.6, 0.7), paint() * 6, 0, 7), c.fill();
    // Hai mép hẻm ẩm quanh năm: đất đen, rêu
    for (let i = 0; i < 90; i++) blotch(c, w, h, (paint() < 0.5 ? 70 : w - 70) + R(56, -56), paint() * h, R(70, 18), paint() < 0.5 ? "60 74 36" : "34 28 22", 0.24);
    grain(c, w, h, 42000, 0.13, 3);
    grain(b, w, h, 42000, 0.28, 3);
    for (const cc of [c, b]) {
      cc.fillStyle = cc === c ? "rgb(38 34 28 / 0.42)" : "#303030";
      for (let i = 0; i < 4; i++) {
        cc.fillRect(0, i * 256, w, 3);
        cc.fillRect(i * 256, 0, 3, h);
      }
    }
    // Rêu mọc lấm tấm trong mạch bê tông
    for (let i = 0; i < 54; i++) { const at = Math.floor(R(4)) * 256, along = paint() * w, up = paint() < 0.5; blotch(c, w, h, up ? at : along, up ? along : at, R(13, 5), "78 104 44", 0.6); }
  });
  // Chỗ trũng đọng nước khi mưa: xanh lá càng tối thì mặt càng bóng
  const puddles = toMap((() => {
    const cv = canvasOf(512, 512), c = cv.getContext("2d");
    c.fillStyle = "rgb(255 205 255)";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 26; i++) {
      const x = paint() * 512, y = paint() * 512, r = R(95, 30);
      for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) {
        const g = c.createRadialGradient(x + dx, y + dy, r * 0.45, x + dx, y + dy, r);
        g.addColorStop(0, "rgb(255 28 255 / 1)");
        g.addColorStop(1, "rgb(255 28 255 / 0)");
        c.fillStyle = g;
        c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      }
    }
    return cv;
  })(), false);

  const wood = surface(512, 512, (c, b, w, h) => {
    c.fillStyle = "#9a6840";
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 128) {
      c.fillStyle = `rgb(45 18 0 / ${R(0.28, 0.04)})`;
      c.fillRect(0, y, w, 128);
      for (let i = 0; i < 46; i++) {
        c.strokeStyle = `rgb(${paint() < 0.6 ? "48 20 4" : "225 170 110"} / ${R(0.24, 0.04)})`;
        c.lineWidth = R(2.4, 0.5);
        const yy = y + paint() * 128;
        c.beginPath();
        c.moveTo(0, yy);
        c.bezierCurveTo(170, yy + R(9, -9), 340, yy + R(9, -9), 512, yy);
        c.stroke();
      }
      for (const cc of [c, b]) {
        cc.fillStyle = cc === c ? "rgb(25 8 0 / 0.75)" : "#1c1c1c";
        cc.fillRect(0, y, w, 4);
      }
    }
    grain(b, w, h, 6000, 0.12, 3);
  });

  const tin = surface(256, 256, (c, b) => {
    const wave = (cc, a, z) => {
      for (let x = 0; x < 256; x += 32) {
        const g = cc.createLinearGradient(x, 0, x + 32, 0);
        g.addColorStop(0, a);
        g.addColorStop(0.5, z);
        g.addColorStop(1, a);
        cc.fillStyle = g;
        cc.fillRect(x, 0, 32, 256);
      }
    };
    wave(c, "#a3a8a5", "#dfe3df");
    wave(b, "#202020", "#f0f0f0");
    for (let i = 0; i < 26; i++) blotch(c, 256, 256, paint() * 256, paint() * 256, R(34, 6), "130 66 30", 0.36);
    grain(c, 256, 256, 1600, 0.1);
  });

  const cementTile = surface(256, 256, (c, b) => {
    // Gạch bông: hoa bốn cánh, góc là phần tư của hoa kế bên
    c.fillStyle = "#efe6cf";
    c.fillRect(0, 0, 256, 256);
    const petal = (x, y, r, color, n, turn = 0) => {
      c.fillStyle = color;
      for (let i = 0; i < n; i++) {
        c.save();
        c.translate(x, y);
        c.rotate(turn + (i * Math.PI * 2) / n);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(r * 0.44, -r * 0.5, 0, -r);
        c.quadraticCurveTo(-r * 0.44, -r * 0.5, 0, 0);
        c.fill();
        c.restore();
      }
    };
    c.strokeStyle = "#2c7a6c";
    c.lineWidth = 9;
    c.beginPath();
    c.arc(128, 128, 104, 0, 7);
    c.stroke();
    petal(128, 128, 98, "#2c7a6c", 8, Math.PI / 8);
    petal(128, 128, 84, "#c14b4e", 8);
    petal(128, 128, 44, "#efe6cf", 8);
    for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256]]) petal(x, y, 78, "#d99b3d", 8), petal(x, y, 40, "#2c7a6c", 8, Math.PI / 8);
    for (let i = 0; i < 24; i++) blotch(c, 256, 256, paint() * 256, paint() * 256, R(60, 16), "80 60 40", 0.1);
    grain(c, 256, 256, 2500, 0.08);
    b.fillStyle = "#303030";
    b.fillRect(0, 0, 256, 3);
    b.fillRect(0, 0, 3, 256);
    c.fillStyle = "rgb(90 80 65 / 0.6)";
    c.fillRect(0, 0, 256, 2);
    c.fillRect(0, 0, 2, 256);
  });

  // Gạch men trong nhà: bốn viên mỗi viên một sắc, vân mây chạy chéo, mạch vữa sẫm ở giữa sáng ở mép
  const wide = (s, k) => (s.map.repeat.setScalar(k), s.bumpMap.repeat.setScalar(k), s); // một tấm hình phủ nhiều viên gạch
  const floorTile = wide(surface(512, 512, (c, b) => {
    for (const [x, y, tone] of [[0, 0, "#e9dfc9"], [256, 0, "#e3d8c0"], [0, 256, "#e2d8c3"], [256, 256, "#e8dcc4"]]) {
      c.save(), c.beginPath(), c.rect(x, y, 256, 256), c.clip(), (c.fillStyle = tone), c.fillRect(x, y, 256, 256);
      for (let i = 0; i < 16; i++) { c.strokeStyle = `rgb(${paint() < 0.5 ? "176 152 118" : "255 252 242"} / ${R(0.13, 0.03)})`, (c.lineWidth = R(16, 2)); const v = R(300, -120); c.beginPath(), c.moveTo(x - 20, y + v), c.bezierCurveTo(x + 80, y + v + R(60, -20), x + 150, y + v + R(90, 10), x + 280, y + v + R(140, 60)), c.stroke(); }
      c.restore();
    }
    grain(c, 512, 512, 5000, 0.07);
    for (let k = 0; k < 2; k++) for (const cc of [c, b]) {
      cc.fillStyle = cc === c ? "#9c907a" : "#202020", cc.fillRect(0, k * 256, 512, 5), cc.fillRect(k * 256, 0, 5, 512);
      cc.fillStyle = cc === c ? "rgb(255 255 250 / 0.5)" : "#a8a8a8", cc.fillRect(0, k * 256 + 5, 512, 3), cc.fillRect(k * 256 + 5, 0, 3, 512);
    }
  }), 0.5);
  // Gạch vỉa hè: viên bốn tấc có rãnh ô vuông nhỏ chống trượt, viên đậm viên nhạt, mẻ góc, rêu bám mạch
  const paver = wide(surface(1024, 1024, (c, b) => {
    const n = 3, s = 1024 / n, u = s / 4;
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) {
      const tone = R(18, -18), X = x * s, Y = y * s;
      (c.fillStyle = `rgb(${226 + tone} ${215 + tone} ${198 + tone * 0.9})`), c.fillRect(X, Y, s, s);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const px = X + i * u + 7, py = Y + j * u + 7, w = u - 14;
        (c.fillStyle = "rgb(70 56 40 / 0.34)"), c.beginPath(), c.roundRect(px - 3, py - 3, w + 8, w + 8, 12), c.fill(); // rãnh tối quanh từng nút
        (c.fillStyle = `rgb(${228 + tone + R(9, -9)} ${217 + tone + R(9, -9)} ${200 + tone})`), c.beginPath(), c.roundRect(px, py, w, w, 10), c.fill();
        (c.fillStyle = "rgb(255 250 236 / 0.3)"), c.fillRect(px + 8, py + 1, w - 16, 3);
        (b.fillStyle = "#c4c4c4"), b.beginPath(), b.roundRect(px, py, w, w, 10), b.fill();
      }
      if (paint() < 0.4) { const cx = X + (paint() < 0.5 ? 0 : s), cy = Y + (paint() < 0.5 ? 0 : s); for (const [cc, color] of [[c, "#8d7f6b"], [b, "#383838"]]) { cc.fillStyle = color, cc.beginPath(); for (let k = 0; k < 9; k++) cc.lineTo(cx + Math.cos(k * 0.7) * R(34, 14), cy + Math.sin(k * 0.7) * R(34, 14)); cc.fill(); } }
    }
    for (let i = 0; i < n; i++) for (const cc of [c, b]) (cc.fillStyle = cc === c ? "#6d614f" : "#101010"), cc.fillRect(0, i * s - 4, 1024, 8), cc.fillRect(i * s - 4, 0, 8, 1024), i || (cc.fillRect(0, 1020, 1024, 4), cc.fillRect(1020, 0, 4, 1024));
    for (let i = 0; i < 90; i++) { const at = Math.floor(R(n)) * s, along = R(1024), up = paint() < 0.5; blotch(c, 1024, 1024, up ? at : along, up ? along : at, R(20, 6), "74 98 44", 0.55); } // rêu
    for (let i = 0; i < 26; i++) blotch(c, 1024, 1024, R(1024), R(1024), R(150, 40), "70 54 36", 0.13);
    grain(c, 1024, 1024, 30000, 0.13, 3), grain(b, 1024, 1024, 12000, 0.2, 3);
  }), 0.5);
  // Nhựa đường: đá dăm lấm tấm đủ cỡ, kẽ nhựa đen
  const asphalt = surface(1024, 1024, (c, b, w, h) => {
    (c.fillStyle = "#8f8c86"), c.fillRect(0, 0, w, h), (b.fillStyle = "#505050"), b.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) blotch(c, w, h, paint() * w, paint() * h, R(170, 40), paint() < 0.6 ? "40 38 36" : "205 196 180", 0.1);
    for (let i = 0; i < 15000; i++) {
      const x = paint() * w, y = paint() * h, r = R(5.2, 1.4), k = paint(), g = 100 + k * 105;
      (c.fillStyle = `rgb(${g + 6} ${g + 2} ${g - 5} / ${R(0.75, 0.3)})`), c.beginPath(), c.ellipse(x, y, r, r * R(0.95, 0.55), k * 6, 0, 7), c.fill();
      const e = 90 + paint() * 130; (b.fillStyle = `rgb(${e} ${e} ${e})`), b.beginPath(), b.ellipse(x, y, r, r * 0.75, k * 6, 0, 7), b.fill();
    }
    grain(c, w, h, 22000, 0.24, 3);
  });
  const wallTile = surface(256, 256, (c, b) => {
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, 256, 256);
    for (const cc of [c, b])
      for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) {
        const px = x * 128 - (y % 2) * 64;
        if (cc === c) (c.fillStyle = `rgb(20 20 10 / ${R(0.13, 0.01)})`), c.fillRect(px, y * 64, 128, 64);
        cc.fillStyle = cc === c ? "rgb(90 84 72 / 0.75)" : "#202020";
        cc.fillRect(px, y * 64, 128, 4);
        cc.fillRect(px, y * 64, 4, 64);
      }
  });
  const shutter = surface(256, 256, (c, b) => {
    for (let y = 0; y < 256; y += 16)
      for (const [cc, a, z] of [[c, "#6f7d84", "#aab6ba"], [b, "#1a1a1a", "#e8e8e8"]]) {
        const g = cc.createLinearGradient(0, y, 0, y + 16);
        g.addColorStop(0, a);
        g.addColorStop(0.35, z);
        g.addColorStop(1, a);
        cc.fillStyle = g;
        cc.fillRect(0, y, 256, 16);
      }
    for (let i = 0; i < 20; i++) blotch(c, 256, 256, paint() * 256, paint() * 256, R(40, 8), "110 62 34", 0.3);
    grain(c, 256, 256, 2000, 0.12);
  });

  // Gỗ sơn: thớ chạy dọc, chỗ sơn tróc. Dùng cho cửa và lá sách, hình khối thì dựng thật bên dưới
  const painted = surface(256, 256, (c, b) => {
    c.fillStyle = "#f2f0ea", c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) for (const [cc, a] of [[c, 0.09], [b, 0.3]]) { const x = R(256), g = R(4, 1); cc.fillStyle = `rgb(0 0 0 / ${R(a, 0.02)})`, cc.fillRect(x, 0, g, 256); }
    for (let i = 0; i < 14; i++) blotch(c, 256, 256, R(256), R(256), R(46, 12), "70 56 40", 0.12);
    grain(c, 256, 256, 1500, 0.1);
  });
  // Ngói âm dương: sóng tròn, hàng trên đè lên hàng dưới
  const clay = surface(512, 512, (c, b) => {
    c.fillStyle = "#f3ece4", c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) {
      const X = x * 128, Y = (y * 512) / 3, h = 512 / 3;
      c.fillStyle = `rgb(${paint() < 0.5 ? "60 30 16" : "255 236 214"} / ${R(0.26, 0.02)})`, c.fillRect(X, Y, 128, h);
      const wave = b.createLinearGradient(X, 0, X + 128, 0);
      for (let i = 0; i <= 12; i++) { const v = 40 + 215 * Math.pow(Math.sin((i / 12) * Math.PI), 0.7); wave.addColorStop(i / 12, `rgb(${v} ${v} ${v})`); }
      b.fillStyle = wave, b.fillRect(X, Y, 128, h);
      const lap = b.createLinearGradient(0, Y, 0, Y + h);
      lap.addColorStop(0, "rgb(0 0 0 / 0.72)"), lap.addColorStop(1, "rgb(0 0 0 / 0)"), (b.fillStyle = lap), b.fillRect(X, Y, 128, h);
    }
    for (let i = 0; i < 40; i++) blotch(c, 512, 512, R(512), R(512), R(60, 14), paint() < 0.6 ? "44 40 26" : "92 104 58", 0.24);
    grain(c, 512, 512, 6000, 0.14);
  });
  // Màn cửa để hở giữa. Khung cửa, kính và căn phòng phía sau thì thẻ đồ họa tự tính theo chỗ mình đứng, xem inside()
  function curtains(curtain, bright) {
    const t = texture(256, 320, (c) => {
      for (const s of [0, 1]) for (let i = 0; i < 7; i++) {
        const w = 14, x = s ? 256 - (i + 1) * w : i * w, g = c.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, `color-mix(in srgb, ${curtain}, #000 48%)`);
        g.addColorStop(0.5, bright);
        g.addColorStop(1, `color-mix(in srgb, ${curtain}, #000 48%)`);
        c.fillStyle = g;
        c.fillRect(x, 0, w + 0.5, 320);
      }
      c.fillStyle = `color-mix(in srgb, ${curtain}, #000 25%)`, c.fillRect(0, 0, 256, 26);
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  }
  function glare(c, w, h, power) {
    for (const [x, wide] of [[0.1, 0.13], [0.29, 0.035], [0.62, 0.15], [0.83, 0.04]]) {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, `rgb(255 255 255 / ${power})`);
      g.addColorStop(1, `rgb(255 255 255 / ${power * 0.15})`);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo((x + 0.2) * w, 0);
      c.lineTo((x + 0.2 + wide) * w, 0);
      c.lineTo((x + wide - 0.08) * w, h);
      c.lineTo((x - 0.08) * w, h);
      c.fill();
    }
  }
  // Lá và hoa giấy: vẽ một chùm trên nền trong suốt
  const clump = (colors, wide, n) =>
    texture(128, 128, (c) => {
      for (let i = 0; i < n; i++) {
        const a = paint() * 7, r = Math.sqrt(paint()) * 48;
        c.save();
        c.translate(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
        c.rotate(a + R(1, -1));
        const s = R(17, 11);
        c.fillStyle = colors[Math.floor(paint() * colors.length)];
        c.beginPath();
        c.moveTo(0, -s);
        c.quadraticCurveTo(s * wide, 0, 0, s);
        c.quadraticCurveTo(-s * wide, 0, 0, -s);
        c.fill();
        c.strokeStyle = "rgb(255 255 255 / 0.22)";
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(0, -s * 0.8);
        c.lineTo(0, s * 0.8);
        c.stroke();
        c.restore();
      }
    });

  // ---------- Chất liệu ----------
  // Một "món sơn" = chất liệu gốc + màu. Nhiều màu dùng chung một chất liệu nên máy vẽ nhanh.

  // Hoa giấy: mỗi bông ba cánh tròn, nhụy sáng ở giữa
  const pane = texture(256, 512, (c) => {
    c.fillStyle = "rgb(190 222 228 / 0.2)";
    c.fillRect(0, 0, 256, 512);
    glare(c, 256, 512, 0.34);
  });
  const blooms = texture(128, 128, (c) => {
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, r = Math.sqrt(i / 11) * 48, s = R(15, 11), turn = paint() * 7;
      for (let k = 0; k < 3; k++) {
        c.save();
        c.translate(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
        c.rotate(turn + k * 2.09);
        c.fillStyle = ["#d8407f", "#e8629a", "#c93877", "#f083ae"][(i + k) % 4];
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(s * 0.9, -s * 0.2, s * 0.7, -s, 0, -s * 1.15);
        c.bezierCurveTo(-s * 0.7, -s, -s * 0.9, -s * 0.2, 0, 0);
        c.fill();
        c.restore();
      }
      c.fillStyle = "#fff2c4";
      c.beginPath(), c.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 2.6, 0, 7), c.fill();
    }
  });

  // ---------- Thêm nét cho chất liệu ngay trong thẻ đồ họa ----------

  // Ảnh loang lổ mềm, lặp không thấy mép. Dùng số ngẫu nhiên riêng để không xô lệch thứ tự xếp đồ trong xóm
  const loang = (() => {
    const n = 256, rnd = makeRandom(4170), cv = canvasOf(n, n), c = cv.getContext("2d"), image = c.createImageData(n, n), sum = new Float32Array(n * n);
    for (let size = 4, a = 0.5; size <= 64; size *= 2, a *= 0.55) {
      const g = Array.from({ length: size * size }, rnd), s = (t) => t * t * (3 - 2 * t);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const u = (x / n) * size, v = (y / n) * size, i = Math.floor(u), j = Math.floor(v), p = s(u - i), q = s(v - j), at = (a, b) => g[(b % size) * size + (a % size)];
        sum[y * n + x] += a * ((at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q);
      }
    }
    sum.forEach((v, i) => image.data.set([(v / 1.03) * 255, (v / 1.03) * 255, (v / 1.03) * 255, 255], i * 4));
    c.putImageData(image, 0, 0);
    return toMap(cv, false);
  })();
  const NOTHING = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  NOTHING.needsUpdate = true;
  const MIRROR = { level: null, map: { value: NOTHING }, matrix: { value: new THREE.Matrix4() }, wet: { value: 0 }, water: { value: 0 } };
  const AIR = { value: new THREE.Color() }, CLOCK = { value: 0 }, // AIR: màu trời sát chân trời, để mặt đường soi mờ mờ
    LOANG = { value: loang }, PUDDLES = { value: puddles };

  // Chèn thêm vài dòng vào chất liệu của three.js. at: vị trí thật trong xóm, up: mặt đang ngửa lên cỡ nào
  function extend(mat, name, { vertex = "", color = "", last = "", head = "" }) {
    const before = mat.onBeforeCompile;
    mat.onBeforeCompile = (s, r) => {
      before.call(mat, s, r);
      Object.assign(s.uniforms, { loang: LOANG, puddle: PUDDLES, clock: CLOCK, mirrorMap: MIRROR.map, mirrorMatrix: MIRROR.matrix, wetness: MIRROR.wet, waterPower: MIRROR.water, air: AIR });
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt, vUp; uniform float clock;")
        .replace("#include <begin_vertex>", `#include <begin_vertex>\n${vertex}\nvAt = (modelMatrix * vec4(transformed, 1.0)).xyz; vUp = mat3(modelMatrix) * normal;`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt, vUp; uniform sampler2D loang, puddle, mirrorMap; uniform mat4 mirrorMatrix; uniform float clock, wetness, waterPower; uniform vec3 air;\n" + head)
        .replace("#include <color_fragment>", "#include <color_fragment>\n" + color)
        .replace("#include <opaque_fragment>", last + "\n#include <opaque_fragment>");
    };
    mat.customProgramCacheKey = () => name;
    return mat;
  }
  // ---------- Chiều sâu tính trong thẻ đồ họa ----------

  // lean: nhìn xiên thì mỗi mét sâu xuống, hình trượt đi bao nhiêu
  const LEAN = `vec2 lean(vec2 uv) {
    vec3 p = -vViewPosition, n = normalize(vNormal), v = normalize(p);
    if (dot(n, v) > 0.0) n = -n;
    vec3 px = dFdx(p), py = dFdy(p), a = cross(py, n), b = cross(n, px), t = v - n * dot(v, n);
    vec2 ux = dFdx(uv), uy = dFdy(uv);
    float det = dot(px, a);
    return vec2(dot(t, a * ux.x + b * uy.x), dot(t, a * ux.y + b * uy.y)) / (abs(det) < 1e-12 ? 1.0 : det) / max(-dot(v, n), 0.28);
  }`;
  const after = (mat, key, change) => {
    const before = mat.onBeforeCompile, name = mat.customProgramCacheKey();
    mat.onBeforeCompile = (s, r) => (before.call(mat, s, r), change(s));
    mat.customProgramCacheKey = () => name + key;
    return mat;
  };
  // Lồi lõm thật: đi dần theo tia nhìn xuống tấm hình lồi lõm tới khi chạm mặt gạch. Mạch vữa lõm xuống, viên gạch che nhau khi nhìn xiên
  const PHONE = matchMedia("(pointer: coarse)").matches; // điện thoại thì bỏ qua cho nhẹ máy
  // sign: bảng hiệu, chữ và viền là phần nhô lên, thành chữ sẫm lại, nền bảng có bóng chữ
  const carved = (mat, deep, sign = false) => PHONE ? mat : after(mat, "sau" + deep + sign, (s) => {
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvec2 pUv;")
      .replace("#include <bumpmap_pars_fragment>", THREE.ShaderChunk.bumpmap_pars_fragment.replaceAll("bumpMap, vBumpMapUv", "bumpMap, pUv") + "\n" + LEAN)
      .replace("#include <map_fragment>", `pUv = vMapUv;
        float pNear = smoothstep(${sign ? "20.0, 13.0" : "12.0, 7.0"}, vViewPosition.z), pShade = 1.0;
        vec2 gx = dFdx(vMapUv), gy = dFdy(vMapUv), way = lean(vMapUv) * ${deep.toFixed(4)} * pNear;
        if (pNear > 0.0) {
          float was = 1.0, hit = textureGrad(bumpMap, pUv, gx, gy).r, level = 1.0;
          for (int i = 0; i < 14; i++) {
            if (hit >= level) break;
            was = level - hit; level -= 1.0 / 14.0;
            pUv = vMapUv + way * (1.0 - level);
            hit = textureGrad(bumpMap, pUv, gx, gy).r;
          }
          float over = hit - level;
          pUv -= way / 14.0 * clamp(over / max(over + was, 0.001), 0.0, 1.0);
          ${sign ? `float low = 1.0 - smoothstep(0.05, 0.4, hit), veil = textureGrad(bumpMap, pUv + vec2(-0.008, 0.05), gx, gy).r;
          pShade = mix(1.0, (1.0 - 0.45 * smoothstep(0.12, 0.4, over) * step(level, 0.93)) * (1.0 - 0.42 * low * veil) * (1.0 - 0.1 * low), pNear);`
          : "pShade = mix(1.0, 0.5 + 0.5 * smoothstep(0.0, 0.5, hit), pNear);"}
        }
        diffuseColor *= textureGrad(map, pUv, gx, gy);
        diffuseColor.rgb *= pShade;`)
      .replace("#include <emissivemap_fragment>", THREE.ShaderChunk.emissivemap_fragment.replace("texture2D( emissiveMap, vEmissiveMapUv )", "vec4(pShade, pShade, pShade, 1.0) * textureGrad(emissiveMap, pUv, gx, gy)"));
  });
  // Cửa sổ có chiều sâu: khung ở ngoài, màn cách kính một gang tay, sau nữa là căn phòng. Đi qua đi lại thì ba lớp trượt lệch nhau
  const inside = (mat) => extend(after(mat, "phong", (s) => {
    s.fragmentShader = s.fragmentShader
      .replace("#include <map_pars_fragment>", "#include <map_pars_fragment>\nvec3 glowing;")
      .replace("#include <bumpmap_pars_fragment>", "#include <bumpmap_pars_fragment>\n" + LEAN + `
        float bars(vec2 u, vec2 m) { // khung với đố cửa, m: một mét dài bao nhiêu phần hình
          vec2 e = min(u, 1.0 - u) / m;
          float k = max(step(e.x, 0.045), step(e.y, 0.045));
          return max(k, max(step(abs(u.x - 0.5) / m.x, 0.026), step(abs(u.y - 0.67) / m.y, 0.022)));
        }`)
      .replace("#include <map_fragment>", `{
        vec2 u = vMapUv, s = lean(u), m = vec2(length(vec2(dFdx(u.x), dFdy(u.x))), length(vec2(dFdx(u.y), dFdy(u.y)))) / max(length(vec2(length(dFdx(vViewPosition)), length(dFdy(vViewPosition)))) * 0.7071, 1e-6);
        m = max(m, vec2(0.05));
        vec2 back = u + s * 1.5, near = u + s * 0.13;
        // Căn phòng: tường sau, trần, sàn, hai vách tối dần
        vec2 q = clamp(back, 0.0, 1.0), off = abs(back - q) / m;
        vec3 room = mix(vec3(0.16, 0.15, 0.14), vec3(0.3, 0.27, 0.23), q.y);
        room = back.y < 0.0 ? vec3(0.17, 0.11, 0.07) : back.y > 1.0 ? vec3(0.3, 0.29, 0.27) : room;
        if (off.x + off.y == 0.0) { vec2 f = abs(back - vec2(0.42, 0.62)) / m; if (max(f.x / 0.26, f.y / 0.19) < 1.0) room = max(f.x / 0.22, f.y / 0.15) < 1.0 ? vec3(0.32, 0.42, 0.4) : vec3(0.1, 0.06, 0.04); }
        room *= 0.5 / (1.0 + (off.x + off.y) * 0.5);
        vec4 cloth = texture2D(map, clamp(near, 0.004, 0.996));
        vec2 ne = min(near, 1.0 - near) / m;
        float shut = 0.45 + 0.55 * smoothstep(0.0, 0.2, 1.0 / 1.0 * (1.0 - near.y) / m.y) * smoothstep(-0.05, 0.12, ne.x);
        shut *= 1.0 - 0.4 * bars(clamp(near + vec2(0.04, 0.05) * m, 0.0, 1.0), m); // bóng khung đổ lên màn
        vec3 seen = mix(room, cloth.rgb * shut, cloth.a);
        glowing = mix(vec3(1.0, 0.86, 0.6) * (0.55 + room * 1.4), cloth.rgb * 1.15, cloth.a);
        float streak = smoothstep(0.10, 0.0, abs(fract(u.x * 0.8 - u.y * 0.45 + 0.1) - 0.5) - 0.07);
        seen = mix(seen, vec3(0.62, 0.78, 0.86), 0.1 + 0.16 * streak + 0.14 * u.y);
        float f = bars(u, m);
        diffuseColor.rgb *= mix(seen, vec3(0.84, 0.82, 0.76), f);
        glowing *= 1.0 - f * 0.94;
      }`)
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance *= glowing;");
  }), "cuaso", {});

  // Tường ngoài trời: chân tường ám bụi đất, vệt nước chảy, mảng đậm nhạt lớn. Tường hai mét đầu mới dơ, lên cao thì sạch
  const aged = (mat, name, power) => extend(mat, name, { color: `{
    vec2 q = abs(vUp.y) > 0.7 ? vAt.xz : vec2(vAt.x + vAt.z, vAt.y);
    float big = texture2D(loang, q * 0.045).r, mid = texture2D(loang, q * 0.31 + 0.37).r;
    float run = texture2D(loang, vec2(q.x * 0.55, q.y * 0.025)).r, side = 1.0 - smoothstep(0.5, 0.8, abs(vUp.y));
    float foot = side * smoothstep(1.15, 0.0, vAt.y + (mid - 0.5) * 1.3) * step(-0.4, vAt.y);
    diffuseColor.rgb *= 1.0 + ${power} * ((big - 0.5) * 0.75 + (mid - 0.5) * 0.3 - side * smoothstep(0.52, 0.8, run) * 0.34);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.56, 0.5, 0.42), foot * ${power} * 0.8);
    ${name === "tuong" ? `// Mảng vữa bong lòi gạch: mép trên có bóng, mép dưới bắt sáng, nên nhìn ra lớp vữa dày
    #define VUA(p) (texture2D(loang, (p) * 0.13 + 0.61).r + (texture2D(loang, (p) * 0.9).r - 0.5) * 0.3 - smoothstep(1.3, 3.2, vAt.y) * 0.3 - 0.785)
    if (side > 0.9 && vAt.z < 38.0) {
      float open = smoothstep(0.0, 0.012, VUA(q));
      if (open > 0.0) {
        vec2 g = q * vec2(4.4, 11.5); g.x += mod(floor(g.y), 2.0) * 0.5;
        vec2 in1 = fract(g), id = floor(g);
        float gap = min(min(in1.x, 1.0 - in1.x) / 4.4, min(in1.y, 1.0 - in1.y) / 11.5), n = fract(sin(dot(id, vec2(12.99, 78.23))) * 4375.85);
        vec3 brick = mix(vec3(0.36, 0.33, 0.29), mix(vec3(0.46, 0.17, 0.09), vec3(0.62, 0.29, 0.17), n) * (0.75 + mid * 0.5), smoothstep(0.004, 0.009, gap));
        brick *= 1.0 - 0.6 * (1.0 - smoothstep(0.0, 0.03, VUA(q + vec2(0.012, 0.03))));
        diffuseColor.rgb = mix(diffuseColor.rgb, brick, open);
      } else diffuseColor.rgb *= 1.0 + 0.35 * smoothstep(-0.018, 0.0, VUA(q)) ;
    }` : ""}
  }` });
  // Đường, vỉa hè: loang đậm nhạt, mưa xuống thì sẫm lại, chỗ trũng thành vũng soi bóng nhà
  const paved = (mat, name) => extend(mat, name, {
    head: `vec3 mirrorAt(vec2 bend) { vec4 p = mirrorMatrix * vec4(vAt, 1.0); return texture2D(mirrorMap, p.xy / p.w + bend).rgb; }`,
    color: `float flatness = smoothstep(0.85, 0.97, vUp.y) * smoothstep(0.35, 0.1, abs(vAt.y));
    {
      float big = texture2D(loang, vAt.xz * 0.052).r, mid = texture2D(loang, vAt.xz * 0.27 + 0.2).r;
      diffuseColor.rgb *= 1.0 + (big - 0.5) * 0.5 + (mid - 0.5) * 0.28;
      diffuseColor.rgb *= 1.0 - wetness * 0.45;
    }`,
    last: `if (flatness > 0.0 && wetness < 0.99) {
      // Đường khô cũng bóng: nhìn xiên thì ánh trời loang trên mặt nhựa, nhìn về phía mặt trời thì sạn đá lấp lánh
      vec3 see = normalize(cameraPosition - vAt);
      float grit = texture2D(loang, vAt.xz * 2.3).r, worn = texture2D(loang, vAt.xz * 0.11 + 0.4).r, low = pow(1.0 - max(see.y, 0.0), 4.0), dry = flatness * (1.0 - wetness);
      outgoingLight += air * low * (0.1 + 0.34 * smoothstep(0.35, 0.7, worn)) * (0.7 + 0.6 * grit) * dry * (0.35 + 0.65 * clamp(dot(reflectedLight.indirectDiffuse, vec3(1.0)) / max(dot(diffuseColor.rgb, vec3(1.0)) * 0.6, 0.01), 0.0, 1.0));
      #if NUM_DIR_LIGHTS > 0
      vec3 halfway = normalize(see + inverseTransformDirection(directionalLights[0].direction, viewMatrix));
      float lit = clamp(dot(reflectedLight.directDiffuse, vec3(1.0)) / max(dot(diffuseColor.rgb * directionalLights[0].color, vec3(1.0)) * 0.12, 0.001), 0.0, 1.0);
      outgoingLight += directionalLights[0].color * lit * pow(max(halfway.y, 0.0), 40.0 + 90.0 * grit) * (0.05 + 0.5 * low) * dry;
      #endif
    }
    if (wetness > 0.01 && flatness > 0.0) {
      vec3 look = normalize(cameraPosition - vAt);
      float pool = 1.0 - smoothstep(0.25, 0.72, texture2D(puddle, vAt.xz * 0.125).g + (texture2D(loang, vAt.xz * 0.6).r - 0.5) * 0.3);
      vec2 ring = (vec2(texture2D(loang, vAt.xz * 1.3 + clock * 0.05).r, texture2D(loang, vAt.zx * 1.3 - clock * 0.05).r) - 0.5) * mix(0.05, 0.016, pool);
      vec3 seen = (mirrorAt(ring) * 2.0 + mirrorAt(ring + vec2(0.0, 0.012)) + mirrorAt(ring - vec2(0.0, 0.012))) * 0.25;
      float shine = mix(0.1, 1.0, pow(1.0 - max(look.y, 0.0), 3.0)) * mix(0.38, 0.95, pool);
      outgoingLight = mix(outgoingLight, seen, clamp(shine, 0.0, 0.92) * wetness * flatness);
    }`,
  });
  // Lá: gió lay nhẹ, và nắng chiếu ngược thì lá sáng lên như đèn lồng
  // Vỏ cây: rãnh chạy dọc thân, đậm nhạt không đều
  const bark = (mat) => extend(mat, "vocay", { color: `{
    float a = vAt.x * 1.7 + vAt.z * 1.3;
    float rib = texture2D(loang, vec2(a * 1.6, vAt.y * 0.16)).r, spot = texture2D(loang, vec2(a, vAt.y) * 0.5).r;
    diffuseColor.rgb *= 0.62 + smoothstep(0.3, 0.68, rib) * 0.62 + (spot - 0.5) * 0.5;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.17, 0.07), smoothstep(0.58, 0.78, spot) * 0.5);
  }` });
  const leafy = (mat, name) => extend(mat, name, {
    vertex: `{ float w = clock * 1.5 + position.x * 0.8 + position.z * 0.6; transformed += vec3(sin(w), sin(w * 1.7) * 0.4, cos(w * 1.23)) * 0.018 + vec3(sin(clock * 4.1 + position.y * 7.0 + position.x * 5.0)) * 0.004; }`,
    last: `#if NUM_DIR_LIGHTS > 0
      outgoingLight += diffuseColor.rgb * vec3(1.05, 1.1, 0.5) * directionalLights[0].color * pow(max(dot(-normalize(vViewPosition), directionalLights[0].direction), 0.0), 3.0) * 0.16;
    #endif`,
  });

  const rough = (s, extra) => new THREE.MeshLambertMaterial({ map: s.map, bumpMap: s.bumpMap, bumpScale: 1.6, vertexColors: true, ...extra });
  const shiny = (s, roughness, extra) => new THREE.MeshStandardMaterial({ map: s?.map ?? null, bumpMap: s?.bumpMap ?? null, bumpScale: 0.8, vertexColors: true, roughness, envMapIntensity: 0.8, ...extra });
  // Lá mỏng nhìn mặt nào cũng sáng như nhau, không thì lật mặt sau lại là đen thui
  const thin = (m) => {
    m.onBeforeCompile = (s) => (s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;"));
    return m;
  };
  const BASE = {
    matte: new THREE.MeshLambertMaterial({ vertexColors: true }),
    cloth: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }),
    bark: bark(new THREE.MeshLambertMaterial({ vertexColors: true })),
    gloss: shiny(null, 0.32),
    metal: shiny(null, 0.34, { metalness: 0.8, envMapIntensity: 1.2 }),
    glass: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, transparent: true, opacity: 0.26, envMapIntensity: 1.1, depthWrite: false }),
    pane: new THREE.MeshStandardMaterial({ map: pane, vertexColors: true, roughness: 0.06, transparent: true, envMapIntensity: 1.2, depthWrite: false }),
    plaster: aged(rough(plaster), "tuong", "1.0"), smooth: rough(smooth, { bumpScale: 0.7 }), concrete: aged(rough(concrete), "betong", "0.8"), wood: carved(rough(wood), 0.012), tin: shiny(tin, 0.55, { metalness: 0.35 }), clay: carved(aged(rough(clay, { bumpScale: 2.4 }), "ngoi", "0.8"), 0.07),
    ground: carved(paved(shiny(ground, 0.95), "hem"), 0.016), road: paved(rough(asphalt), "duong"), paving: carved(paved(rough(paver), "viahe"), 0.022), cementTile: shiny(cementTile, 0.34), floorTile: shiny(floorTile, 0.3), wallTile: carved(aged(shiny(wallTile, 0.4), "gach", "0.7"), 0.03),
    shutter: shiny(shutter, 0.5, { metalness: 0.35 }), louver: rough(painted, { bumpScale: 0.6 }), door: shiny(painted, 0.5, { bumpScale: 0.5, envMapIntensity: 0.4 }),
    blade: leafy(thin(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), "la1"),
    leaf: leafy(thin(new THREE.MeshLambertMaterial({ map: clump(["#4f8f3c", "#3b7a35", "#69a748", "#5b9a41"], 1.15, 46), alphaTest: 0.35, side: THREE.DoubleSide, vertexColors: true })), "la2"),
    petal: leafy(thin(new THREE.MeshLambertMaterial({ map: blooms, alphaTest: 0.5, side: THREE.DoubleSide, vertexColors: true })), "hoa"),
    lamp: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: "#ffd48a", emissiveIntensity: 0 }),
  };
  const dye = (base, color = "#ffffff", size = 0) => ({ base: BASE[base] ?? base, color, size });
  const flat = (c) => dye("matte", c);
  const M = {
    vang: dye("plaster", "#ecc061", 3), xanh: dye("plaster", "#8fc2aa", 3), hong: dye("plaster", "#e0a088", 3), lam: dye("plaster", "#8cacd0", 3),
    kem: dye("plaster", "#f1e6cb", 3), kemTrong: dye("smooth", "#f6ecd6", 3), ve: dye("smooth", "#5aa391", 3), trangVoi: dye("plaster", "#fbf8ee", 3),
    beTong: dye("concrete", "#ffffff", 2.6), beTongToi: dye("concrete", "#8b8880", 2.6), duong: dye("road", "#5d5e62", 5), dat: dye("ground", "#ffffff", 4.8),
    go: dye("wood", "#ffffff", 0.9), goToi: dye("wood", "#7d5f4c", 0.9), goSang: dye("wood", "#ffd9a8", 0.9),
    ton: dye("tin", "#ffffff", 0.7), tonDo: dye("tin", "#c4573d", 0.7), tonXanh: dye("tin", "#4f8f86", 0.7),
    gachBong: dye("cementTile", "#ffffff", 0.5), gach: dye("floorTile", "#ffffff", 0.45), gachOp: dye("wallTile", "#7fb5a6", 0.7), gachDo: dye("wallTile", "#b06a4e", 0.75), gachTrang: dye("wallTile", "#f3f0e6", 0.55),
    cuaCuon: dye("shutter", "#ffffff", 1.6), cuaCuonXanh: dye("shutter", "#7fb0d8", 1.6), cua: dye("door", "#2f8071"), cuaNau: dye("door", "#94603c"), sach: dye("louver", "#3c8a78"), sachVang: dye("louver", "#e8c98a"),
    la: dye("leaf"), hoaGiay: dye("petal"), kinh: dye("glass", "#cfe6ea"), canhKinh: dye("pane"), voCay: dye("bark", "#8a7058"), den1: dye("lamp", "#fff3cf"),
    inox: dye("metal", "#d4dadc"), sat: dye("metal", "#6e757a"), dong: dye("metal", "#d0a24a"),
    do: dye("gloss", "#c2353c"), xanhNhua: dye("gloss", "#2f6ac0"), vangTuoi: dye("gloss", "#eab63a"), trang: dye("gloss", "#f3f1ea"), den: dye("gloss", "#25272a"), xanhLa: dye("gloss", "#3f9152"), cam: dye("gloss", "#e07b35"),
    xam: flat("#83888b"), nau: flat("#57331f"), datNung: flat("#a8603c"), vai: flat("#d995a4"), vaiXanh: flat("#7aa3cc"), vaiTrang: flat("#f4f0e6"), giay: flat("#f7f1dc"), than: flat("#2b2d30"), banhMi: flat("#d99c4e"),
  };
  const WINDOWS = [["#c98f3f", "#e6b768"], ["#a04a62", "#c97189"], ["#5f88a6", "#94b7cc"], ["#6f9468", "#9fbf92"]].map(([a, b]) => {
    return inside(new THREE.MeshStandardMaterial({ map: curtains(a, b), roughness: 0.16, envMapIntensity: 0.45, emissive: "#ffd9a0", emissiveIntensity: 0, vertexColors: true }));
  });

  // ---------- Gom khối ----------

  // Hộp có cạnh vát nhẹ, để cạnh bắt sáng như đồ thật
  // Mọi hộp đều cùng một bộ góc, chỉ khác kích thước, nên tính khuôn một lần rồi nhân lên. Cả xóm có hàng ngàn hộp
  const MOLD = (() => {
    const out = [], S = [-1, 1];
    const at = (p) => p.s.map((s, k) => s * (k === p.i ? 1 : 0.8));
    const tri = (...pts) => {
      const [a, b, e] = pts.map((p) => new THREE.Vector3(...at(p))), n = b.clone().sub(a).cross(e.clone().sub(a));
      if (n.dot(a) + n.dot(b) + n.dot(e) < 0) [pts[1], pts[2]] = [pts[2], pts[1]], n.negate();
      const [ax, ay, az] = n.toArray().map((v) => Math.abs(v) + 1e-9), side = ax >= ay - 1e-6 && ax >= az - 1e-6 ? 0 : ay >= az - 1e-6 ? 1 : 2;
      for (const p of pts) out.push([p.i, ...p.s, side]);
    };
    const face = (a, b, e, f) => (tri(a, b, e), tri(a, e, f)), P = (i, ...s) => ({ i, s });
    for (const s of S) {
      face(P(0, s, -1, -1), P(0, s, 1, -1), P(0, s, 1, 1), P(0, s, -1, 1));
      face(P(1, -1, s, -1), P(1, 1, s, -1), P(1, 1, s, 1), P(1, -1, s, 1));
      face(P(2, -1, -1, s), P(2, 1, -1, s), P(2, 1, 1, s), P(2, -1, 1, s));
      for (const q of S) {
        face(P(0, s, q, -1), P(1, s, q, -1), P(1, s, q, 1), P(0, s, q, 1));
        face(P(0, s, -1, q), P(2, s, -1, q), P(2, s, 1, q), P(0, s, 1, q));
        face(P(1, -1, s, q), P(2, -1, s, q), P(2, 1, s, q), P(1, 1, s, q));
        for (const r of S) tri(P(0, s, q, r), P(1, s, q, r), P(2, s, q, r));
      }
    }
    // Nhiều tam giác xài chung một góc: mỗi góc chỉ giữ một lần, rồi ghi lại tam giác nào nối những góc số mấy
    const seen = new Map(), corners = [], order = out.map((p) => { const key = p.join(); if (!seen.has(key)) seen.set(key, corners.push(p) - 1); return seen.get(key); });
    return { corners, order };
  })();
  function softBox(w, h, d, size) {
    const c = Math.min(0.026, Math.min(w, h, d) * 0.22), k = size || 1, n = MOLD.corners.length;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    for (let j = 0; j < n; j++) {
      const [i, sx, sy, sz, side] = MOLD.corners[j], a = j * 3;
      const x = sx * (w / 2 - (i === 0 ? 0 : c)), y = sy * (h / 2 - (i === 1 ? 0 : c)), z = sz * (d / 2 - (i === 2 ? 0 : c));
      pos[a] = x, pos[a + 1] = y, pos[a + 2] = z;
      nor[a + i] = i === 0 ? sx : i === 1 ? sy : sz; // góc nào hướng theo mặt lớn của nó, cạnh vát thành cạnh bo tròn
      uv[j * 2] = (side === 0 ? z + d / 2 : x + w / 2) / k, uv[j * 2 + 1] = (side === 1 ? z + d / 2 : y + h / 2) / k;
    }
    return shapeOf(pos, nor, uv).setIndex(MOLD.order);
  }
  const shapeOf = (pos, nor, uv) => new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3)).setAttribute("normal", new THREE.BufferAttribute(nor, 3)).setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  // Nối nhiều mảng số thành một
  function chain(list) {
    const out = new Float32Array(list.reduce((n, a) => n + a.length, 0));
    list.reduce((at, a) => (out.set(a, at), at + a.length), 0);
    return out;
  }

  // ---------- Đồ có hình khối riêng ----------

  function joined(list) {
    return shapeOf(...["position", "normal", "uv"].map((key) => chain(list.map((g) => g.attributes[key].array)))).setIndex(new THREE.BufferAttribute(orders(list), 1));
  }
  // Nối số thứ tự góc của nhiều hình: hình sau thì đếm tiếp từ hình trước
  function orders(list) {
    const counts = list.map((g) => g.attributes.position.count), out = new Uint32Array(list.reduce((n, g, i) => n + (g.index?.count ?? counts[i]), 0));
    let at = 0, from = 0;
    list.forEach((g, i) => {
      const index = g.index?.array, n = index?.length ?? counts[i];
      for (let j = 0; j < n; j++) out[at++] = from + (index ? index[j] : j);
      from += counts[i];
    });
    return out;
  }
  // Bản lưới thưa để vẽ lúc đứng xa: điểm nào nằm chung một ô vuông cỡ `step` mét thì gom về một điểm, tam giác nào dẹp lép thì bỏ.
  // Chỉ làm lại danh sách góc, không thêm điểm nào. Trả về null nếu bớt chẳng được bao nhiêu
  let slots = new Int32Array(1 << 12), stamps = new Int32Array(1 << 12), stamp = 0;
  function sparse({ attributes, index, boundingBox: { min, max } }, step) {
    const pos = attributes.position.array, nor = attributes.normal.array, n = pos.length / 3, total = index?.count ?? n;
    if (total < 60) return null;
    const wide = Math.floor((max.x - min.x) / step + 0.5) + 1, tall = Math.floor((max.y - min.y) / step + 0.5) + 1;
    if (slots.length < n * 4) (slots = new Int32Array(2 ** Math.ceil(Math.log2(n * 4)))), (stamps = new Int32Array(slots.length)), (stamp = 0);
    const mask = slots.length - 1, home = new Int32Array(n), lead = new Int32Array(n), faces = new Int32Array(n);
    // Tìm trong bảng xem khóa này có ai giữ chưa, chưa thì v giữ
    const claim = (keys, v) => { let i = Math.imul(keys[v], 0x9e3779b1) >>> 12 & mask; while (stamps[i] === stamp) { if (keys[slots[i]] === keys[v]) return i; i = (i + 1) & mask; } (stamps[i] = stamp), (slots[i] = v); return i; };
    stamp++;
    for (let v = 0; v < n; v++) {
      const a = v * 3, x = Math.abs(nor[a]), y = Math.abs(nor[a + 1]), z = Math.abs(nor[a + 2]), axis = x > y && x > z ? 0 : y > z ? 1 : 2;
      home[v] = Math.floor((pos[a] - min.x) / step + 0.5) + wide * (Math.floor((pos[a + 1] - min.y) / step + 0.5) + tall * Math.floor((pos[a + 2] - min.z) / step + 0.5));
      (lead[v] = slots[claim(home, v)]), (faces[v] = home[v] * 6 + axis * 2 + (nor[a + axis] < 0));
    }
    // Cạnh gắt thì hai mặt hai hướng, không gom chung được. Ưu tiên điểm trùng chỗ với điểm dẫn đầu cho khỏi hở khe
    const same = (v) => { const a = v * 3, b = lead[v] * 3; return pos[a] === pos[b] && pos[a + 1] === pos[b + 1] && pos[a + 2] === pos[b + 2]; };
    const at = new Int32Array(n);
    stamp++;
    for (let v = 0; v < n; v++) { const i = (at[v] = claim(faces, v)); if (slots[i] !== v && !same(slots[i]) && same(v)) slots[i] = v; }
    const out = [];
    for (let i = 0; i < total; i += 3) {
      const a = index ? index.array[i] : i, b = index ? index.array[i + 1] : i + 1, c = index ? index.array[i + 2] : i + 2;
      if (home[a] !== home[b] && home[b] !== home[c] && home[a] !== home[c]) out.push(slots[at[a]], slots[at[b]], slots[at[c]]);
    }
    return out.length < total * 0.7 ? out : null;
  }
  // Kéo một đường gấp khúc [cao, nhô] chạy ngang w mét. mirror: làm luôn mặt sau
  function swept(w, line, size, smooth) {
    const pos = [], nor = [], uv = [], order = [], n = line.length;
    const normal = (i, j) => { const [a, b] = [line[i], line[j]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    for (const s of [1, -1]) for (let i = 0; i < n - 1; i++) {
      const f = normal(i, i + 1), na = smooth ? normal(Math.max(0, i - 1), Math.min(n - 1, i + 1)) : f, nb = smooth ? normal(i, Math.min(n - 1, i + 2)) : f;
      const V = [[-1, line[i], na], [1, line[i], na], [1, line[i + 1], nb], [-1, line[i + 1], nb]];
      order.push(...(s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((k) => pos.length / 3 + k));
      for (const [a, [y, z], [ny, nz]] of V) { pos.push((a * w) / 2, y, s > 0 ? z : z - 0.004), nor.push(0, ny * s, nz * s), uv.push(((a + 1) * w) / 2 / size, (y - line[0][0]) / size); }
    }
    const g = new THREE.BufferGeometry();
    return g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)), g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)), g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)), g.setIndex(order);
  }
  // Mỗi hàm dựng món đồ đứng, ngang w cao h dày t, tâm ở gốc
  const SHAPED = new Map([
    // Cửa pa nô: khung ngoài, đố giữa, bốn ô lõm có tấm nổi bên trong
    [BASE.door, (w, h, t) => {
      const list = [softBox(w - 0.02, h - 0.02, Math.max(0.012, t - 0.045), 0.7)], put = (x0, y0, x1, y1, thick) => list.push(softBox((x1 - x0) * w, (y1 - y0) * h, thick, 0.7).translate(((x0 + x1) / 2 - 0.5) * w, ((y0 + y1) / 2 - 0.5) * h, 0));
      for (const [a, b] of [[0, 0.12], [0.45, 0.55], [0.88, 1]]) put(a, 0, b, 1, t);
      for (const [a, b] of [[0, 0.09], [0.43, 0.52], [0.93, 1]]) put(0.1, a, 0.9, b, t - 0.004);
      for (const [a, b] of [[0.155, 0.415], [0.585, 0.845]]) for (const [c, d] of [[0.11, 0.41], [0.54, 0.91]]) put(a, c, b, d, t - 0.014);
      return joined(list);
    }],
    // Lá sách: khung với từng thanh chớp nghiêng
    [BASE.louver, (w, h, t) => {
      const deep = Math.max(t, 0.034), n = Math.max(3, Math.round((h - 0.14) / 0.058)), list = [], bar = (x, y, a, b, d, rx = 0) => list.push(softBox(a, b, d, 0.7).rotateX(rx).translate(x, y, 0));
      for (const s of [-1, 1]) bar(s * (w / 2 - 0.03), 0, 0.06, h, deep), bar(0, s * (h / 2 - 0.035), w - 0.1, 0.07, deep - 0.002);
      for (let i = 0; i < n; i++) list.push(new THREE.BoxGeometry(w - 0.11, 0.062, 0.007).rotateX(-0.62).translate(0, -h / 2 + 0.07 + ((i + 0.5) * (h - 0.14)) / n, 0));
      return joined(list);
    }],
    // Cửa cuốn: từng nan cong, dưới có thanh đáy và tay kéo
    [BASE.shutter, (w, h, t, size) => {
      const line = [], pitch = 0.1;
      for (let y = 0; y < h - 0.01; y += pitch) for (const [a, z] of [[0, -0.024], [0.018, -0.006], [0.05, 0], [0.082, -0.006]]) y + a <= h && line.push([y + a - h / 2, t / 2 + z]);
      line.push([h / 2, t / 2 - 0.024]);
      const list = [swept(w, line, size), softBox(w, 0.09, t + 0.03, size).translate(0, 0.045 - h / 2, 0)];
      if (w > 1.4) for (const s of [-1, 1]) list.push(softBox(0.2, 0.026, t + 0.07, size).translate(s * w * 0.26, 0.24 - h / 2, 0));
      return joined(list);
    }],
  ]);
  // Tôn sóng nằm ngang: sóng chạy theo hướng dốc cho nước đổ
  function wavy(w, t, d, size, along) {
    const long = along ? d : w, line = [], n = Math.max(6, Math.round(long / 0.0875) * 6);
    for (let i = 0; i <= n; i++) line.push([(i / n - 0.5) * long, t / 2 + Math.sin((i / 6) * PI2) * 0.013]);
    const g = swept(along ? w : d, line, size, true); // x là chiều dốc, y là chiều sóng
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
    return along ? g.rotateX(-Math.PI / 2) : g.rotateX(-Math.PI / 2).rotateY(Math.PI / 2);
  }
  const PI2 = Math.PI * 2;
  // Khung cửa sổ dựng thật, nhô ra khỏi mặt kính
  function sash(w, h, t) {
    const T = t + 0.06, bar = (x, y, a, b, d = T) => new THREE.BoxGeometry(a, b, d).translate(x, y, 0);
    return joined([bar(-w / 2 + 0.022, 0, 0.045, h), bar(w / 2 - 0.022, 0, 0.045, h), bar(0, -h / 2 + 0.022, w - 0.08, 0.045), bar(0, h / 2 - 0.022, w - 0.08, 0.045), bar(0, 0, 0.05, h - 0.08, T - 0.016), bar(0, 0.17 * h, w - 0.08, 0.042, T - 0.024)]);
  }
  // Một khối: thường là hộp bo cạnh, riêng cửa, tôn, lá sách, cửa sổ thì có hình thật. Trả về từng cặp [chất liệu, hình]
  function block(m, w, h, d, { rx = 0, rz = 0 } = {}) {
    const flat = w <= d, turn = (g) => (flat ? g.rotateY(Math.PI / 2) : g), a = flat ? d : w, t = flat ? w : d, make = SHAPED.get(m.base);
    if (make && h > t) return [[m, turn(make(a, h, t, m.size || 1))]];
    if (m.base === BASE.tin && h < 0.07 && m.size > 0.5) return [[m, wavy(w, h, d, m.size, Math.abs(rz) > Math.abs(rx))]];
    // Quầy gỗ: mặt quầy lõm vào từng ô, khung nổi quanh
    const long = Math.max(w, d), slim = Math.min(w, d);
    if (m.base === BASE.wood && !rx && !rz && h >= 0.42 && h < 1.1 && long > 1.1 && slim > 0.3 && slim < 0.85) {
      const list = [softBox(w - 0.036, h - 0.01, d - 0.036, m.size)], post = (x, z) => list.push(softBox(0.09, h, 0.09, m.size).translate(x, 0, z)), n = Math.max(2, Math.round(long / 0.62));
      for (const s of [-1, 1]) list.push(softBox(w, 0.08, d, m.size).translate(0, s * (h / 2 - 0.04), 0));
      for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const a = (i / n - 0.5) * (long - 0.09), b = s * (slim / 2 - 0.045); w > d ? post(a, b) : post(b, a); }
      return [[m, joined(list)]];
    }
    if (WINDOWS.includes(m.base)) return [[m, new THREE.BoxGeometry(w, h, d)], ...(h > t && a > 0.3 ? [[M.trang, turn(sash(a, h, t))]] : [])];
    return [[m, m.base.map && !m.size ? new THREE.BoxGeometry(w, h, d) : softBox(w, h, d, m.size)]];
  }

  // Mẻ dựng: mọi khối cùng chất liệu được đổ chung thành một lưới, máy chỉ phải vẽ vài chục lần.
  // Nhưng gộp cả khu phố vào một lưới thì thấy một góc cũng phải tính trọn. Nên trong lưới, đồ được xếp theo từng ô vuông 16 mét,
  // món nhỏ (con ốc, tay nắm cửa) nằm riêng một ngăn. Lúc vẽ chỉ đọc những ngăn trong tầm mắt, vẫn là một lần ra lệnh.
  const CELL = 16, SMALL = [[0.09, 16], [0.3, 36], [0.7, 75]]; // món nhỏ hơn bao nhiêu mét thì đứng xa mấy mét là thôi vẽ
  const sight = new THREE.Frustum(), lookAll = new THREE.Matrix4(), eyeAt = new THREE.Vector3(), moved = new THREE.Sphere();
  const THIN = [[8, 0.025], [26, 0.08], [60, 0.22]]; // đứng xa mấy mét thì vẽ lưới thưa, gom điểm theo ô mấy mét
  let picked = null; // những ngăn sắp vẽ, null là vẽ trọn lưới
  function partly(mesh, cells) {
    const still = mesh.parent.isScene, mine = { starts: new Int32Array(cells.length), counts: new Int32Array(cells.length), n: 0 };
    // from: máy quay đang chụp (mắt người chơi, gương, hoặc mặt trời lúc tính bóng). eye: chỗ người chơi đứng
    // k: tính bóng thì món nhỏ chỉ cần đổ bóng lúc đứng gần
    const choose = (from, eye, k) => {
      sight.setFromProjectionMatrix(lookAll.multiplyMatrices(from.projectionMatrix, from.matrixWorldInverse));
      eyeAt.setFromMatrixPosition(eye.matrixWorld);
      let n = 0, end = -1;
      for (const { ball: own, looks, reach } of cells) {
        const ball = still ? own : moved.copy(own).applyMatrix4(mesh.matrixWorld); // xe chạy thì hộp chạy theo xe
        const gap = eyeAt.distanceTo(ball.center) - ball.radius;
        if (gap > reach * k || !sight.intersectsSphere(ball)) continue;
        const [start, count] = looks[gap < THIN[0][0] ? 0 : gap < THIN[1][0] ? 1 : gap < THIN[2][0] ? 2 : 3];
        if (start === end) mine.counts[n - 1] += count; // hai ngăn liền nhau thì đọc một lèo
        else (mine.starts[n] = start * 4), (mine.counts[n++] = count);
        end = start + count;
      }
      mine.n = n;
      picked = mine;
    };
    mesh.userData.cells = cells;
    mesh.onBeforeRender = (r, s, camera) => choose(camera, camera, 1);
    mesh.onBeforeShadow = (r, o, camera, light) => choose(light, camera, 0.4);
    mesh.onAfterRender = mesh.onAfterShadow = () => (picked = null);
  }
  // three.js bản này chưa cho vẽ vài khúc của một lưới, nên chen vào đúng chỗ nó ra lệnh. Máy không hỗ trợ thì vẽ trọn như cũ
  function drawParts(renderer) {
    const gl = renderer.getContext(), whole = gl.drawElements.bind(gl);
    let many = gl.getExtension("WEBGL_multi_draw");
    renderer.domElement.addEventListener("webglcontextrestored", () => (many = gl.getExtension("WEBGL_multi_draw")));
    gl.drawElements = (mode, count, type, at) => {
      if (!picked) whole(mode, count, type, at);
      else if (!many) for (let i = 0; i < picked.n; i++) whole(mode, picked.counts[i], type, picked.starts[i]); // trình duyệt không có lệnh gộp thì vẽ từng ngăn
      else if (picked.n) many.multiDrawElementsWEBGL(mode, picked.counts, 0, type, picked.starts, 0, picked.n);
    };
  }
  // Mỗi khu dựng xong lại đổ ra một lưới riêng, nên cùng một chất liệu mà có tới hai chục lưới. Dựng xong hết thì hàn lại thành một:
  // máy ra lệnh vẽ ít hơn mấy lần. apart: khu nào có lúc ẩn lúc hiện thì để riêng
  function weld(scene, apart) {
    const kin = new Map();
    for (const o of scene.children) if (o.userData.items && o.visible && !o.material.transparent && !apart.has(o) && !o.userData.apart) { const key = o.material.uuid + o.castShadow; kin.has(key) ? kin.get(key).push(o) : kin.set(key, [o]); }
    for (const list of kin.values()) {
      if (list.length < 2) continue;
      const g = new THREE.BufferGeometry(), shapes = list.map((o) => o.geometry), total = (f) => list.reduce((n, o) => n + f(o), 0);
      const join = (arrays) => { const out = new arrays[0].constructor(arrays.reduce((n, a) => n + a.length, 0)); arrays.reduce((at, a) => (out.set(a, at), at + a.length), 0); return out; };
      for (const [key, a] of Object.entries(shapes[0].attributes)) {
        const all = join(shapes.map((s) => s.attributes[key].array));
        g.setAttribute(key, a.data ? new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(all, a.data.stride), a.itemSize, 0, a.normalized) : new THREE.BufferAttribute(all, a.itemSize, a.normalized));
      }
      const full = total((o) => o.userData.full), index = new Uint32Array(total((o) => o.geometry.index.count)), items = new Uint32Array(total((o) => o.userData.items.length)), cells = [];
      let point = 0, near = 0, rest = full, nth = 0;
      for (const o of list) {
        const mine = o.geometry.index.array, size = o.userData.full, [head, tail] = [near, rest - size], shift = ([start, count]) => [start + (start < size ? head : tail), count];
        for (let i = 0; i < mine.length; i++) index[i + (i < size ? head : tail)] = mine[i] + point;
        for (const i of o.userData.items) items[nth++] = i + head;
        // Lưới nhỏ chưa chia ngăn thì coi như một ngăn
        const own = o.userData.cells ?? [{ ball: (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere), start: 0, count: size, looks: [[0, size], [0, size], [0, size], [0, size]], reach: Infinity }];
        for (const c of own) cells.push({ ball: c.ball, reach: c.reach, start: c.start + head, count: c.count, looks: c.looks.map(shift) });
        point += o.geometry.attributes.position.count, near += size, rest += mine.length - size, scene.remove(o);
      }
      g.setIndex(new THREE.BufferAttribute(index, 1)), g.setDrawRange(0, full);
      const mesh = new THREE.Mesh(g, list[0].material);
      (mesh.castShadow = list[0].castShadow), (mesh.receiveShadow = true), Object.assign(mesh.userData, { full, items }), scene.add(mesh), partly(mesh, cells);
    }
  }
  function makeBatch(parent) {
    const heaps = new Map();
    const euler = new THREE.Euler(), tone = new THREE.Color();
    const batch = {
      shade: 1, // trong nhà thì tối hơn ngoài trời
      solids: [], // tường, bàn, tủ: không đi xuyên qua được
      add(m, geometry, matrix) {
        // Chép vị trí với hướng mặt thôi, hai thứ sắp bị xoay theo ma trận. Phần còn lại xài chung, chép trọn thì lúc mở game chậm thêm mấy giây
        const { position, normal, uv } = geometry.attributes;
        const g = shapeOf(position.array.slice(), normal.array.slice(), uv.array).setIndex(geometry.index);
        if (matrix) g.applyMatrix4(matrix);
        if (!heaps.has(m.base)) heaps.set(m.base, []);
        tone.set(m.color).multiplyScalar(batch.shade * (0.96 + paint() * 0.08));
        const n = g.attributes.position.count;
        const color = new Float32Array(n * 3);
        for (let i = 0; i < n * 3; i += 3) (color[i] = tone.r), (color[i + 1] = tone.g), (color[i + 2] = tone.b);
        g.setAttribute("color", new THREE.BufferAttribute(color, 3));
        heaps.get(m.base).push(g);
      },
      place: (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(euler.set(rx, ry, rz)).setPosition(x, y, z),
      // y là mặt đáy của khối
      box(m, x, y, z, w, h, d, { solid = false, rx = 0, ry = 0, rz = 0 } = {}) {
        for (const [mat, shape] of block(m, w, h, d, { rx, rz })) batch.add(mat, shape, batch.place(x, y + h / 2, z, rx, ry, rz));
        if (solid) batch.wall(x, y, z, w, h, d);
      },
      wall(x, y, z, w, h, d) {
        batch.solids.push(new THREE.Box3(new THREE.Vector3(x - w / 2, y, z - d / 2), new THREE.Vector3(x + w / 2, y + h, z + d / 2)));
      },
      tube: (m, x, y, z, r1, r2, h, { sides = 14, rx = 0, ry = 0, rz = 0 } = {}) => batch.add(m, new THREE.CylinderGeometry(r1, r2, h, sides), batch.place(x, y + h / 2, z, rx, ry, rz)),
      ball: (m, x, y, z, r, sy = 1, sx = 1, sz = 1) => batch.add(m, new THREE.SphereGeometry(r, ...(r < 0.03 ? [8, 6] : r < 0.07 ? [10, 8] : [14, 10])), batch.place(x, y, z).scale(new THREE.Vector3(sx, sy, sz))),
      // Thanh tròn nối hai điểm
      rod(m, a, b, r, sides = 8) {
        const [p, q] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
        const dir = q.clone().sub(p);
        const matrix = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()));
        batch.add(m, new THREE.CylinderGeometry(r, r, dir.length(), sides), matrix.setPosition(p.add(q).multiplyScalar(0.5)));
      },
      // Một phiến lá thật, gập nhẹ theo gân giữa. dir: hướng lá vươn ra. Dùng cho cây trong chậu, nhìn gần vẫn ra lá
      blade(m, [x, y, z], dir, long, wide, sag = 0.12) {
        const g = new THREE.BufferGeometry(), w = wide / 2;
        // Mỗi nửa lá: cuống, hai điểm ở mép, chóp. Mép nhấc cao hơn gân giữa, càng xa cuống càng rủ xuống
        const p = [[0, 0], [0.9, 0.28], [0.85, 0.68], [0, 1], [0, 0.45]].map(([a, t]) => [a * w, (a ? 0.14 * wide : 0) - sag * long * t * t, t * long]);
        const half = [0, 1, 4, 1, 2, 4, 4, 2, 3].map((i) => p[i]);
        g.setAttribute("position", new THREE.Float32BufferAttribute([...half, ...half.map((_, i) => half[i - (i % 3) + 2 - (i % 3)]).map(([a, b, c]) => [-a, b, c])].flat(), 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(36).fill(0), 2));
        g.computeVertexNormals();
        g.applyMatrix4(new THREE.Matrix4().lookAt(new THREE.Vector3(...dir), new THREE.Vector3(), new THREE.Vector3(0, 1, 0.001)).setPosition(x, y, z));
        // Mặt lá ngửa lên trời để bắt sáng, vẫn giữ chút nghiêng cho thấy nếp gập
        const n = new THREE.Vector3(), list = g.attributes.normal;
        for (let i = 0; i < 18; i++) {
          n.fromBufferAttribute(list, i);
          if (n.y < 0) n.negate();
          list.setXYZ(i, ...n.add(new THREE.Vector3(0, 0.7, 0)).normalize());
        }
        batch.add(m, g);
      },
      // Tán lá: nhiều tấm lá xoay đủ hướng, sáng tối tính như một khối tròn
      leaves(m, x, y, z, rx, ry, rz, n, size = 0.4) {
        const out = new THREE.Vector3(), nm = new THREE.Vector3();
        for (let i = 0; i < n; i++) {
          out.setFromSphericalCoords(Math.cbrt(R(1, 0.25)), Math.acos(R(1, -1)), paint() * 7);
          // Mặt lá hướng ra ngoài tán, lệch chút đỉnh. Xoay bừa thì nhiều tấm quay cạnh về phía mình, nhìn như sợi chỉ
          const g = new THREE.PlaneGeometry(size, size).rotateZ(paint() * 7).rotateX(R(0.6, -0.6)).rotateY(R(0.6, -0.6));
          g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), nm.copy(out).normalize())).translate(out.x * rx, out.y * ry, out.z * rz);
          const p = g.attributes.position, nn = g.attributes.normal;
          for (let k = 0; k < p.count; k++) {
            nm.set(p.getX(k) / rx, p.getY(k) / ry + 0.6, p.getZ(k) / rz).normalize();
            nn.setXYZ(k, nm.x, nm.y, nm.z);
          }
          g.translate(x, y, z);
          const keep = batch.shade;
          batch.shade *= 0.62 + 0.42 * Math.max(0, out.y * 0.5 + 0.5);
          batch.add(m, g);
          batch.shade = keep;
        }
      },
      // Hình cắt từ mặt bên rồi đùn dày ra: x của hình là phía trước xe, y là lên cao
      cut(m, points, thick, matrix, bevel = 0.02) {
        const shape = new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b)));
        const g = new THREE.ExtrudeGeometry(shape, { depth: thick - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 });
        g.translate(0, 0, -(thick - bevel * 2) / 2);
        g.rotateY(-Math.PI / 2);
        batch.add(m, g, matrix);
      },
      flush(shadow = true) {
        const made = [], sizeOf = (p) => p.index?.count ?? p.attributes.position.count;
        const pour = (mat, heap, cells) => {
          const g = new THREE.BufferGeometry();
          g.setAttribute("position", new THREE.BufferAttribute(chain(heap.map((p) => p.attributes.position.array)), 3));
          // Hướng mặt và màu không cần số thực 4 byte mỗi trục: nén lại thì đỡ một phần ba bộ nhớ card đồ họa, mắt không phân biệt được
          const n = g.attributes.position.count, nor = new Int8Array(n * 4), tint = new Uint16Array(n * 4);
          let v = 0;
          for (const { attributes: { normal: { array: a }, color: { array: c } } } of heap) for (let i = 0; i < a.length; i += 3, v += 4) for (let k = 0; k < 3; k++) (nor[v + k] = Math.round(a[i + k] * 127)), (tint[v + k] = Math.min(1, c[i + k]) * 65535);
          g.setAttribute("normal", new THREE.BufferAttribute(nor, 4, true)), g.setAttribute("color", new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(tint, 4), 3, 0, true));
          if (["map", "bumpMap", "normalMap", "roughnessMap", "emissiveMap", "alphaMap"].some((k) => mat[k])) g.setAttribute("uv", new THREE.BufferAttribute(chain(heap.map((p) => p.attributes.uv.array)), 2));
          const order = orders(heap), lists = [order];
          if (cells) {
            let end = order.length, from = 0;
            const base = heap.map((p) => { const was = from; from += p.attributes.position.count; return was; });
            for (const [, step] of THIN) for (const cell of cells) {
              const list = [], before = cell.looks.at(-1);
              let at = cell.start;
              for (let i = cell.first; i < cell.last; i++) {
                const p = heap[i], size = sizeOf(p), less = sparse(p, step);
                if (less) for (const q of less) list.push(q + base[i]); else for (let j = at; j < at + size; j++) list.push(order[j]);
                at += size;
              }
              if (list.length > before[1] * 0.85) cell.looks.push(before); // bớt chẳng bao nhiêu thì xài chung
              else cell.looks.push([end, list.length]), (end += list.length), lists.push(Uint32Array.from(list));
            }
          }
          const all = new Uint32Array(lists.reduce((n, a) => n + a.length, 0));
          lists.reduce((at, a) => (all.set(a, at), at + a.length), 0);
          g.setIndex(new THREE.BufferAttribute(all, 1)), g.setDrawRange(0, order.length);
          const mesh = new THREE.Mesh(g, mat);
          mesh.receiveShadow = true;
          mesh.castShadow = shadow && !mat.transparent;
          parent.add(mesh);
          made.push(mesh);
          let at = 0;
          mesh.userData.full = order.length; // lưới gốc dài tới đây, phía sau là mấy bản thưa
          mesh.userData.items = Uint32Array.from(heap, (p) => { const was = at; at += sizeOf(p); return was; }); // từng khối nằm ở đâu trong lưới, để moves.js cắt đúng món ra

          if (cells) partly(mesh, cells);
        };
        const size = new THREE.Vector3(), mid = new THREE.Vector3();
        for (const [mat, heap] of heaps) {
          if (heap.reduce((n, p) => n + p.attributes.position.count, 0) < 900) { pour(mat, heap); continue; } // ít quá thì khỏi chia
          const cells = new Map();
          for (const p of heap) {
            p.computeBoundingBox(), p.boundingBox.getSize(size), p.boundingBox.getCenter(mid);
            const tier = SMALL.findIndex(([most]) => Math.max(size.x, size.y, size.z) < most), key = (parent.isScene ? [Math.floor(mid.x / CELL), Math.floor(mid.z / CELL), tier] : [0, 0, tier]).join();
            if (!cells.has(key)) cells.set(key, []);
            cells.get(key).push(p);
          }
          let at = 0, nth = 0;
          const parts = [...cells].map(([key, list]) => {
            const box = new THREE.Box3(), start = at, first = nth;
            for (const p of list) box.union(p.boundingBox), (at += sizeOf(p));
            return { ball: box.getBoundingSphere(new THREE.Sphere()), start, count: at - start, looks: [[start, at - start]], first, last: (nth += list.length), reach: SMALL[key.split(",")[2]]?.[1] ?? Infinity };
          });
          pour(mat, [...cells.values()].flat(), parts);
        }
        heaps.clear();
        return made;
      },
    };
    return batch;
  }

  return { drawParts, paved, AIR, MIRROR, NOTHING, CLOCK, extend, paint, R, M, BASE, WINDOWS, dye, texture, makeBatch, weld, softBox, block, inside, carved, ground, puddles };
})();
