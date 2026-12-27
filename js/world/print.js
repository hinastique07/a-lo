// Xưởng in của xóm: vẽ mọi thứ có chữ. Mỗi loại bảng là một chất liệu riêng:
// bang (tôn sơn, hộp đèn), so (biển số sắt tráng men), giay (giấy viết tay), phan (bảng phấn), son (sơn xịt lên tường), to (giấy in), tron (chỉ có chữ).
// Tranh và áp phích nằm ở cuối file, trong PRINTS.

const Print = (() => {
  const SANS = '"Segoe UI", system-ui, sans-serif', SERIF = '"Palatino Linotype", Constantia, "Times New Roman", serif', HAND = '"Segoe Print", "Bradley Hand", "Chalkboard SE", "Comic Sans MS", cursive';
  const { PI } = Math;
  // Số ngẫu nhiên riêng, gieo từ chữ trên bảng: cùng một tấm thì lần nào cũng cũ y như nhau
  let rnd = makeRandom(417);
  let raise = null; // tấm lồi lõm đang vẽ kèm: chỗ nào trắng thì nhô lên khỏi nền bảng
  const R = (a = 1, b = 0) => b + rnd() * (a - b);
  const hash = (text) => [...text].reduce((s, ch) => (s * 31 + ch.codePointAt(0)) % 999983, 7);
  const mix = (a, b, k) => `color-mix(in srgb, ${a}, ${b} ${k}%)`;
  const light = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };
  const down = (c, h, ...stops) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([at, color]) => g.addColorStop(at, color)); return g; };
  const spot = (c, x, y, r, color, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgb(${color} / ${a})`), g.addColorStop(1, `rgb(${color} / 0)`), (c.fillStyle = g), c.fillRect(x - r, y - r, r * 2, r * 2); };
  const poly = (c, p) => { c.beginPath(), p.forEach(([x, y]) => c.lineTo(x, y)), c.closePath(); };
  const disc = (c, x, y, r, color) => { (c.fillStyle = color), c.beginPath(), c.arc(x, y, r, 0, 7), c.fill(); };

  // Phông viết tay trên máy thường thiếu chữ có dấu, máy mượn phông khác chen vào nhìn chắp vá.
  // Nên chỉ lấy phần chữ trơn, còn dấu thì tự quẹt bằng nét bút.
  const bare = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function pen(c, text, size, align) {
    const plain = bare(text), long = c.measureText(plain).width, at = align === "center" ? -long / 2 : align === "right" ? -long : 0, u = size * 0.1;
    c.textAlign = "left", (c.strokeStyle = c.fillStyle), (c.lineCap = "round"), (c.lineWidth = size * 0.07);
    const line = (...p) => { c.beginPath(), c.moveTo(p[0], p[1]), p.length > 4 ? c.quadraticCurveTo(p[2], p[3], p[4], p[5]) : c.lineTo(p[2], p[3]), c.stroke(); };
    let i = 0;
    for (const letter of text.normalize("NFC")) {
      const [base, ...marks] = letter.normalize("NFD"), top = marks.some((m) => "\u0300\u0301\u0302\u0303\u0306\u0309".includes(m)), ch = base === "i" && top ? "ı" : base;
      const x = at + c.measureText(plain.slice(0, i)).width, m = c.measureText(ch), mid = x + m.width / 2, up = -m.actualBoundingBoxAscent - u * 0.55, low = m.actualBoundingBoxDescent + u * 0.9;
      c.fillText(ch, x, 0), i++;
      const hat = marks.includes("\u0302"), bowl = marks.includes("\u0306"), y = up - (hat || bowl ? u * 0.5 : 0), sx = hat || bowl ? mid + u * 1.7 : mid;
      for (const mark of marks) {
        if (mark === "\u0302") line(mid - u * 1.3, up, mid, up - u * 2, mid, up - u * 1.1), line(mid, up - u * 1.1, mid + u * 1.3, up);
        else if (mark === "\u0306") line(mid - u * 1.2, up - u, mid, up + u * 0.7, mid + u * 1.2, up - u);
        else if (mark === "\u0301") line(sx - u * 0.5, y, sx + u * 0.8, y - u * 1.3);
        else if (mark === "\u0300") line(sx + u * 0.5, y, sx - u * 0.8, y - u * 1.3);
        else if (mark === "\u0303") line(sx - u * 1.1, y - u * 0.2, sx - u * 0.4, y - u * 1.5, sx + u * 0.1, y - u * 0.7), line(sx + u * 0.1, y - u * 0.7, sx + u * 0.7, y, sx + u * 1.2, y - u * 1.1);
        else if (mark === "\u0309") line(sx - u * 0.4, y - u * 1.5, sx + u * 1.1, y - u * 1.4, sx, y - u * 0.1);
        else if (mark === "\u0323") line(mid, low, mid + 0.1, low);
        else if (mark === "\u031b") line(x + m.width - u * 0.7, up + u * 1.4, x + m.width + u * 0.7, up + u, x + m.width + u * 0.3, up - u * 0.3);
      }
    }
  }

  // Viết một dòng cho vừa khung. Dài quá thì bóp chữ hẹp lại trước, còn dài nữa mới thu nhỏ, đúng kiểu thợ kẻ biển.
  // deep: chữ nổi dày cỡ nào. Trả về bề ngang đã viết
  function write(c, text, x, y, wide, size, { font = SANS, weight = 900, color = "#fff", align = "center", edge, deep = 0, shine = false, narrow = 0.72, grow = 1.12 } = {}) {
    const ink = font === HAND, plain = ink ? bare(text) : text;
    c.font = `${weight} ${size}px ${font}`;
    let long = c.measureText(plain).width, k = Math.min(grow, wide / long);
    if (k < narrow) (size *= k / narrow), (c.font = `${weight} ${size}px ${font}`), (long = c.measureText(plain).width), (k = Math.min(narrow, wide / long));
    c.save(), c.translate(x, y + size * 0.03), c.scale(k, 1), (c.textAlign = align), (c.textBaseline = "middle"), (c.lineJoin = "round");
    if (raise && deep) {
      // Chữ nổi thật: in lại đúng dòng này lên tấm lồi lõm, khỏi vẽ bóng giả
      const { cv, k: scale } = raise, r = cv.getContext("2d");
      r.setTransform(new DOMMatrix([scale, 0, 0, scale, 0, 0]).multiply(c.getTransform()));
      Object.assign(r, { font: c.font, textAlign: align, textBaseline: "middle", lineJoin: "round", fillStyle: "#fff", strokeStyle: "#fff", lineWidth: size * (color[0] === "#" && color.length === 7 && light(color) < 0.45 ? 0.17 : 0.035) });
      r.strokeText(text, 0, 0), r.fillText(text, 0, 0);
    }
    const n = raise ? (deep ? 0.01 : 0) : Math.round(size * deep), dim = color[0] === "#" && color.length === 7 && light(color) < 0.45;
    if (n && dim) (c.fillStyle = "rgb(0 0 0 / 0.22)"), c.fillText(text, n * 1.4, n * 1.7), (c.strokeStyle = "rgb(255 252 240 / 0.92)"), (c.lineWidth = size * 0.17), c.strokeText(text, 0, 0); // chữ tối thì viền trắng cho nổi
    else if (n && !raise) {
      (c.fillStyle = "rgb(0 0 0 / 0.28)"), c.fillText(text, n * 1.7, n * 2);
      c.fillStyle = mix(color, "#000", 58);
      for (let i = n; i > 0; i--) c.fillText(text, i, i);
    }
    if (edge) (c.strokeStyle = edge), (c.lineWidth = size * 0.15), c.strokeText(text, 0, 0);
    c.fillStyle = shine ? (() => { const g = c.createLinearGradient(0, -size / 2, 0, size / 2); g.addColorStop(0, mix(color, "#fff", dim ? 16 : 45)), g.addColorStop(0.5, color), g.addColorStop(1, mix(color, "#000", 14)); return g; })() : color;
    if (ink) pen(c, text, size, align);
    else c.fillText(text, 0, 0);
    c.restore();
    return long * k;
  }
  // Chia chiều cao cho từng dòng theo phần, gọi each(chữ, tâm dòng, bề cao, màu, thứ tự)
  function rows(lines, top, high, each) {
    const sum = lines.reduce((s, l) => s + l[1], 0);
    lines.forEach(([text, share, color], i) => { const band = (high * share) / sum; each(text, top + band / 2, band, color, i), (top += band); });
  }

  // ---------- Dấu thời gian ----------

  // Bụi bám mép trên, nước mưa chảy sọc, góc xỉn màu, vài vết xước
  function weather(c, w, h, power = 1) {
    const u = Math.min(w, h);
    for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) spot(c, x, y, u * 0.75, "38 26 14", 0.2 * power);
    (c.fillStyle = down(c, h * 0.2, [0, `rgb(60 48 34 / ${0.24 * power})`], [1, "rgb(60 48 34 / 0)"])), c.fillRect(0, 0, w, h * 0.2);
    for (let i = 0, n = (w / u) * 7 * power; i < n; i++) {
      const x = R(w), long = h * R(0.75, 0.15), wide = u * R(0.03, 0.006);
      (c.fillStyle = down(c, long, [0, `rgb(36 26 16 / ${R(0.2, 0.05)})`], [1, "rgb(36 26 16 / 0)"])), c.fillRect(x, 0, wide, long);
    }
    for (let i = 0; i < 90 * power; i++) (c.fillStyle = `rgb(${rnd() < 0.5 ? "255 250 235" : "30 22 14"} / ${R(0.16)})`), c.fillRect(R(w), R(h), R(u * 0.018, 1), R(u * 0.012, 1));
    (c.strokeStyle = "rgb(255 250 235 / 0.16)"), (c.lineWidth = Math.max(1, u * 0.004));
    for (let i = 0; i < 3 * power; i++) { const x = R(w), y = R(h); c.beginPath(), c.moveTo(x, y), c.lineTo(x + R(u * 0.4, -u * 0.4), y + R(u * 0.12, -u * 0.12)), c.stroke(); }
  }
  // Đinh vít, dưới chân ứa một vệt rỉ
  function screw(c, x, y, r, rust = 1) {
    if (rust) { const g = c.createLinearGradient(0, y, 0, y + r * 9); g.addColorStop(0, `rgb(126 60 22 / ${0.55 * rust})`), g.addColorStop(1, "rgb(126 60 22 / 0)"), (c.fillStyle = g), c.fillRect(x - r * 0.55, y, r * 1.1, r * 9), spot(c, x, y, r * 2.4, "110 52 20", 0.5 * rust); }
    disc(c, x + r * 0.15, y + r * 0.2, r * 1.08, "rgb(0 0 0 / 0.4)"), disc(c, x, y, r, "#aab0ae"), disc(c, x - r * 0.25, y - r * 0.3, r * 0.5, "#e6eae7");
    (c.strokeStyle = "#5b605e"), (c.lineWidth = r * 0.3), c.beginPath(), c.moveTo(x - r * 0.6, y + r * 0.4), c.lineTo(x + r * 0.6, y - r * 0.4), c.stroke();
  }
  // Nếp gấp tờ giấy: một bên sáng một bên tối
  function crease(c, w, h, x, y) {
    const n = Math.max(1, Math.min(w, h) * 0.006);
    if (x) (c.fillStyle = "rgb(0 0 0 / 0.1)"), c.fillRect(x, 0, n, h), (c.fillStyle = "rgb(255 255 255 / 0.3)"), c.fillRect(x + n, 0, n, h);
    if (y) (c.fillStyle = "rgb(0 0 0 / 0.1)"), c.fillRect(0, y, w, n), (c.fillStyle = "rgb(255 255 255 / 0.3)"), c.fillRect(0, y + n, w, n);
  }
  function tape(c, x, y, long, wide, turn) {
    c.save(), c.translate(x, y), c.rotate(turn), (c.fillStyle = "rgb(226 208 158 / 0.82)");
    c.beginPath(), c.moveTo(-long / 2, -wide / 2), c.lineTo(long / 2, -wide / 2);
    for (let i = 1; i <= 6; i++) c.lineTo(long / 2 - (i % 2) * wide * 0.12, -wide / 2 + (wide * i) / 6);
    c.lineTo(-long / 2, wide / 2);
    for (let i = 5; i >= 0; i--) c.lineTo(-long / 2 + (i % 2) * wide * 0.12, -wide / 2 + (wide * i) / 6);
    c.fill(), (c.fillStyle = "rgb(255 255 255 / 0.3)"), c.fillRect(-long / 2, -wide * 0.3, long, wide * 0.16), c.restore();
  }
  // Cắt mép giấy cho lởm chởm, xé mất một góc. rough: lởm chởm cỡ nào
  function tear(c, w, h, rough, corner = -1) {
    const p = [], n = 16, j = () => R(rough);
    for (let i = 0; i < n; i++) p.push([(w * i) / n, j()]);
    for (let i = 0; i < n; i++) p.push([w - j(), (h * i) / n]);
    for (let i = 0; i < n; i++) p.push([w - (w * i) / n, h - j()]);
    for (let i = 0; i < n; i++) p.push([j(), h - (h * i) / n]);
    if (corner >= 0) { const [cx, cy] = [[0, 0], [w, 0], [w, h], [0, h]][corner], far = Math.min(w, h) * 0.24; p.forEach((q) => { const d = Math.abs(q[0] - cx) + Math.abs(q[1] - cy); if (d < far) (q[0] += Math.sign(w / 2 - cx) * (far - d) * 0.55), (q[1] += Math.sign(h / 2 - cy) * (far - d) * 0.55); }); }
    c.save(), (c.globalCompositeOperation = "destination-in"), (c.fillStyle = "#000"), poly(c, p), c.fill(), c.restore();
  }

  // ---------- Các loại bảng ----------

  const KINDS = {
    bang(c, w, h, lines, o) {
      const look = hash(o.bg + lines.map((l) => l[0]).join("")) % 4, dark = light(o.bg) < 0.5, glow = dark ? "255 255 255" : "120 70 10";
      (c.fillStyle = down(c, h, [0, mix(o.bg, "#fff", 13)], [0.45, o.bg], [1, mix(o.bg, "#000", 24)])), c.fillRect(0, 0, w, h);
      c.save(), (c.fillStyle = `rgb(${glow} / 0.055)`);
      if (look === 0) for (let i = 0; i < 30; i += 2) { const a = (i * PI) / 15; poly(c, [[w / 2, h * 0.5], [w / 2 + Math.cos(a) * w, h * 0.5 + Math.sin(a) * w], [w / 2 + Math.cos(a + PI / 15) * w, h * 0.5 + Math.sin(a + PI / 15) * w]]), c.fill(); }
      if (look === 1) for (let x = -h; x < w; x += h * 0.22) poly(c, [[x, h], [x + h, 0], [x + h * 1.09, 0], [x + h * 0.09, h]]), c.fill();
      if (look === 2) for (let y = 0; y < 7; y++) for (let x = 0; x < w / (h * 0.075); x++) c.beginPath(), c.arc((x + (y % 2) / 2) * h * 0.075, h * (1 - y * 0.065), h * 0.026 * (1 - y / 7), 0, 7), c.fill();
      if (look === 3) c.beginPath(), c.moveTo(0, h), c.lineTo(0, h * 0.72), c.bezierCurveTo(w * 0.3, h * 0.45, w * 0.6, h * 1.02, w, h * 0.62), c.lineTo(w, h), c.fill();
      c.restore();
      if (o.frame) {
        const a = h * 0.055, k = h * 0.09;
        c.strokeStyle = o.fg;
        for (const [d, t] of [[a, 0.022], [a + h * 0.042, 0.009]]) {
          (c.lineWidth = Math.max(1.5, h * t)), c.beginPath();
          // Khung khuyết bốn góc như biển kẻ tay
          for (const [x, y, sx, sy, first] of [[d, d, 1, 1, 0], [w - d, d, -1, 1, 1], [w - d, h - d, -1, -1, 0], [d, h - d, 1, -1, 1]]) {
            const p = [x + sx * k, y], q = [x, y + sy * k];
            c.lineTo(...(first ? p : q)), c.quadraticCurveTo(x + sx * k * 0.95, y + sy * k * 0.95, ...(first ? q : p));
          }
          c.closePath(), c.stroke();
        }
      }
      const most = Math.max(0, ...lines.map((l) => l[1])), pad = o.frame ? 0.85 : 0.9;
      rows(lines, h * 0.13, h * 0.76, (text, y, band, color, i) => {
        const main = lines[i][1] === most && band > h * 0.2;
        const wide = write(c, text, w / 2, y, w * pad, band * (main ? 0.86 : 0.76), { color: color ?? o.fg, weight: main ? 900 : 700, deep: main && !o.flat ? 0.055 : 0, shine: main });
        // Dòng nhỏ còn trống hai bên thì thợ kẻ thêm nét hoa
        const free = (w * pad - wide) / 2;
        if (!main && lines.length > 1 && free > h * 0.5) for (const s of [-1, 1]) {
          const x0 = w / 2 + s * (wide / 2 + h * 0.12), x1 = w / 2 + s * (wide / 2 + Math.min(free, h * 1.5));
          (c.strokeStyle = color ?? o.fg), (c.globalAlpha = 0.75), (c.lineWidth = Math.max(1, h * 0.014)), c.beginPath(), c.moveTo(x0, y), c.lineTo(x1, y), c.stroke(), c.save(), c.translate(x0, y), c.rotate(PI / 4), (c.fillStyle = color ?? o.fg), c.fillRect(-h * 0.026, -h * 0.026, h * 0.052, h * 0.052), c.restore(), (c.globalAlpha = 1);
        }
      });
    },
    so(c, w, h, lines, o) {
      const r = h * 0.14, white = light(o.bg) > 0.6;
      (c.fillStyle = down(c, h, [0, mix(o.bg, "#fff", 22)], [0.4, o.bg], [1, mix(o.bg, "#000", 26)])), c.beginPath(), c.roundRect(1, 1, w - 2, h - 2, r), c.fill();
      (c.strokeStyle = white ? o.fg : "#f4f4ee"), (c.lineWidth = h * 0.035), c.beginPath(), c.roundRect(h * 0.075, h * 0.075, w - h * 0.15, h * 0.85, r * 0.6), c.stroke();
      rows(lines, h * 0.1, h * 0.82, (text, y, band, color) => write(c, text, w / 2, y, w * 0.78, band * 0.8, { color: color ?? o.fg, deep: 0.03 }));
      c.save(), c.beginPath(), c.roundRect(1, 1, w - 2, h - 2, r), c.clip(), (c.fillStyle = "rgb(255 255 255 / 0.13)"), poly(c, [[w * 0.12, 0], [w * 0.42, 0], [w * 0.2, h], [-w * 0.1, h]]), c.fill();
      // Men mẻ ở mép, lòi sắt rỉ
      for (let i = 0; i < 2; i++) { const x = rnd() < 0.5 ? R(w * 0.03) : w - R(w * 0.03), y = R(h); for (const [k, color] of [[1.5, "#e9e4d6"], [1, "#4a2a1a"], [0.6, "#7c4422"]]) poly(c, Array.from({ length: 8 }, (_, n) => [x + Math.cos(n * 0.785) * h * 0.036 * k * R(1.2, 0.7), y + Math.sin(n * 0.785) * h * 0.036 * k * R(1.2, 0.7)])), (c.fillStyle = color), c.fill(); }
      for (const x of [h * 0.17, w - h * 0.17]) screw(c, x, h / 2, h * 0.04, 0.8);
      c.restore();
    },
    giay(c, w, h, lines, o) {
      const text = lines.map((l) => l[0]).join(" "), n = hash(text), u = Math.min(w, h), lum = light(o.bg), carton = lum < 0.68 && lum > 0.35, tabs = !carton && /KÈM|HÁT|CHO THUÊ|NHẬN ĐỔI/.test(text), body = tabs ? h * 0.76 : h;
      (c.fillStyle = down(c, h, [0, mix(o.bg, "#fff", 12)], [1, mix(o.bg, "#5a3c14", 9)])), c.fillRect(0, 0, w, h);
      if (carton) {
        for (let x = 0; x < w; x += u * 0.035) (c.fillStyle = `rgb(70 40 14 / ${R(0.13, 0.03)})`), c.fillRect(x, 0, u * 0.014, h);
        for (let i = 0; i < 6; i++) spot(c, R(w), R(h), u * R(0.4, 0.15), "80 46 16", 0.14);
      } else if (lum > 0.6 && n % 3 === 0) { // giấy ô ly
        for (const [size, a] of [[u * 0.05, 0.1], [u * 0.2, 0.2]]) { c.fillStyle = `rgb(70 110 190 / ${a})`; for (let x = size / 2; x < w; x += size) c.fillRect(x, 0, 1, h); for (let y = size / 2; y < h; y += size) c.fillRect(0, y, w, 1); }
        (c.fillStyle = "rgb(214 62 62 / 0.45)"), c.fillRect(u * 0.12, 0, 1.6, h);
      } else if (lum > 0.6 && n % 3 === 1) { c.fillStyle = "rgb(70 110 190 / 0.2)"; for (let y = body * 0.14; y < body; y += body * 0.085) c.fillRect(0, y, w, 1.4); }
      rows(lines, body * (tabs ? 0.07 : 0.12), body * (tabs ? 0.86 : 0.76), (line, y, band, color, i) => {
        c.save(), c.translate(w / 2, y), c.rotate(R(0.022, -0.022));
        const ink = color ?? o.fg, wide = write(c, line, 0, 0, w * 0.86, band * 0.72, { font: HAND, weight: 700, color: ink, narrow: 0.62, grow: 1.05 });
        // Bút dạ chạy hai lượt, dòng chót gạch chân cho gắt
        (c.globalAlpha = 0.5), c.translate(R(1.4, 0.6), R(1, 0.4)), write(c, line, 0, 0, w * 0.86, band * 0.72, { font: HAND, weight: 700, color: ink, narrow: 0.62, grow: 1.05 }), (c.globalAlpha = 1);
        if (i === lines.length - 1 && n % 2 && lines.length > 1) { (c.strokeStyle = ink), (c.lineCap = "round"), (c.lineWidth = u * 0.014); for (const d of [0, u * 0.028]) c.beginPath(), c.moveTo(-wide * R(0.5, 0.42), band * 0.43 + d), c.quadraticCurveTo(0, band * 0.38 + d, wide * R(0.5, 0.42), band * 0.45 + d), c.stroke(); }
        c.restore();
      });
      if (!carton) crease(c, w, h, n % 5 < 2 ? w * R(0.56, 0.44) : 0, n % 5 > 1 ? body * R(0.56, 0.44) : 0), spot(c, R(w), R(h), u * 0.35, "150 104 40", 0.13);
      tear(c, w, h, u * (carton ? 0.03 : 0.008), n % 4 === 0 && !tabs ? 2 : -1);
      if (tabs) { // Hàng cuống số điện thoại, đã có người xé vài miếng
        const count = Math.max(5, Math.round(w / (h * 0.13)));
        for (let i = 0; i < count; i++) {
          const x = (w * i) / count, t = w / count;
          c.clearRect(x - 1, body, 2.4, h);
          if ((n + i * 3) % 7 < 2) { c.clearRect(x, body + u * R(0.05, 0.01), t, h); continue; }
          c.save(), c.translate(x + t / 2, (body + h) / 2), c.rotate(-PI / 2), write(c, "09xx 417", 0, 0, (h - body) * 0.84, t * 0.5, { font: HAND, weight: 700, color: o.fg }), c.restore();
        }
      }
      if (n % 2 || w < 0.2 * h) tape(c, w / 2, u * 0.035, u * 0.36, u * 0.11, R(0.08, -0.08));
      else for (const s of [0, 1]) tape(c, s ? w - u * 0.06 : u * 0.06, u * 0.06, u * 0.27, u * 0.09, s ? 0.75 : -0.75);
    },
    phan(c, w, h, lines, o) {
      const u = Math.min(w, h), e = u * 0.055;
      (c.fillStyle = down(c, h, [0, mix(o.bg, "#fff", 9)], [1, mix(o.bg, "#000", 12)])), c.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) { c.save(), c.translate(R(w), R(h)), c.rotate(R(0.5, -0.5)), (c.fillStyle = `rgb(255 255 255 / ${R(0.055, 0.015)})`), c.beginPath(), c.ellipse(0, 0, w * R(0.36, 0.12), u * R(0.1, 0.03), 0, 0, 7), c.fill(), c.restore(); }
      rows(lines, h * 0.09, h * 0.82, (text, y, band, color, i) => {
        const ink = color ?? o.fg, size = band * (i ? 0.62 : 0.74), item = /^(.*?)[\s:]+(\d[\d.]*(?:K|đ)?)$/.exec(text), look = { font: HAND, weight: 700, narrow: 0.6, grow: 1 };
        if (!i || !item) { const wide = write(c, text, w / 2, y, w * 0.82, size, { ...look, color: ink }); if (!i) { (c.strokeStyle = ink), (c.lineCap = "round"), (c.lineWidth = u * 0.012), c.beginPath(), c.moveTo(w / 2 - wide * 0.45, y + band * 0.42), c.bezierCurveTo(w / 2 - wide * 0.2, y + band * 0.52, w / 2 + wide * 0.2, y + band * 0.34, w / 2 + wide * 0.45, y + band * 0.44), c.stroke(); } return; }
        // Tên món bên trái, giá bên phải, ở giữa chấm chấm
        const a = write(c, item[1], w * 0.1, y, w * 0.52, size, { ...look, color: ink, align: "left" }), b = write(c, item[2], w * 0.9, y, w * 0.26, size, { ...look, color: "#ffd98a", align: "right" });
        for (let x = w * 0.1 + a + u * 0.035; x < w * 0.9 - b - u * 0.02; x += u * 0.035) disc(c, x, y + size * 0.24, u * 0.006, "rgb(255 255 255 / 0.55)");
      });
      // Phấn không ăn đều: rắc hạt màu bảng lên chữ
      c.fillStyle = o.bg, (c.globalAlpha = 0.4); for (let i = 0; i < 1500; i++) c.fillRect(R(w), R(h), R(2.2, 0.6), R(1.6, 0.6)); c.globalAlpha = 1;
      for (const [x, y, a, b, k] of [[0, 0, w, e, 1.25], [0, h - e, w, e, 0.7], [0, 0, e, h, 1], [w - e, 0, e, h, 0.85]]) { (c.fillStyle = `rgb(${120 * k} ${78 * k} ${44 * k})`), c.fillRect(x, y, a, b); for (let i = 0; i < 5; i++) (c.fillStyle = `rgb(40 20 6 / ${R(0.3, 0.08)})`), a > b ? c.fillRect(x, y + R(b), a, 1) : c.fillRect(x + R(a), y, 1, b); }
      (c.strokeStyle = "rgb(0 0 0 / 0.45)"), (c.lineWidth = u * 0.012), c.strokeRect(e, e, w - e * 2, h - e * 2);
    },
    son(c, w, h, lines, o) {
      rows(lines, h * 0.1, h * 0.8, (text, y, band, color) => {
        const ink = color ?? o.fg;
        (c.shadowColor = ink), (c.shadowBlur = band * 0.12), write(c, text, w / 2, y, w * 0.9, band * 0.84, { color: ink, narrow: 0.6 }), (c.shadowBlur = 0);
        for (let i = 0; i < 5; i++) { const x = w * R(0.88, 0.12), long = band * R(0.55, 0.15); (c.fillStyle = ink), (c.globalAlpha = 0.6), c.beginPath(), c.roundRect(x, y + band * 0.18, band * R(0.035, 0.015), long, 3), c.fill(), (c.globalAlpha = 1); }
      });
      // Khuôn cắt: chữ có gân nối, sơn chỗ dày chỗ mỏng
      c.save(), (c.globalCompositeOperation = "destination-out");
      for (let i = 0; i < 1100; i++) (c.fillStyle = `rgb(0 0 0 / ${R(0.75, 0.2)})`), c.fillRect(R(w), R(h), R(3.4, 0.8), R(3, 0.8));
      for (let i = 0; i < 12; i++) spot(c, R(w), R(h), h * R(0.3, 0.1), "0 0 0", 0.5);
      c.restore();
    },
    to(c, w, h, lines, o) {
      const u = Math.min(w, h), head = lines.length > 2;
      (c.fillStyle = down(c, h, [0, mix(o.bg, "#fff", 10)], [1, mix(o.bg, "#6b4a1c", 7)])), c.fillRect(0, 0, w, h);
      (c.strokeStyle = o.fg), (c.globalAlpha = 0.7), (c.lineWidth = u * 0.012), c.strokeRect(u * 0.045, u * 0.045, w - u * 0.09, h - u * 0.09), (c.globalAlpha = 1);
      rows(lines, h * 0.09, h * 0.82, (text, y, band, color, i) => {
        const ink = color ?? o.fg;
        if (head && !i && light(o.bg) > 0.4) (c.fillStyle = ink), c.fillRect(u * 0.045, u * 0.045, w - u * 0.09, y + band * 0.46 - u * 0.045), write(c, text, w / 2, y + u * 0.01, w * 0.8, band * 0.74, { color: light(ink.length === 7 ? ink : "#000000") > 0.6 ? "#25272a" : "#ffffff" });
        else write(c, text, w / 2, y, w * 0.82, band * 0.78, { color: ink, weight: o.weight ?? 900 });
      });
      if (w > 200) crease(c, w, h, w * R(0.53, 0.47), h * R(0.53, 0.47));
    },
    tron(c, w, h, lines, o) { rows(lines, h * 0.11, h * 0.78, (text, y, band, color) => write(c, text, w / 2, y, w * 0.86, band * 0.84, { color: color ?? o.fg, weight: o.weight ?? 900, narrow: 0.85, grow: 1 })); },
  };
  // Nhìn bảng mà đoán chất liệu, khỏi phải ghi tay cho hơn trăm tấm
  function kindOf(lines, w, h, o) {
    if (o.kind) return o.kind;
    if (o.bg === "transparent") return o.hand ? "son" : "tron";
    if (!lines.length) return o.lit ? "bang" : "";
    if (light(o.bg) < 0.22 && !o.lit && h > w * 0.5 && lines.filter(([t]) => /\d(K|đ)$/.test(t)).length > 1) return "phan";
    if (o.hand) return "giay";
    if (lines.length === 1 && /^(417\/\d+|0\d)$/.test(lines[0][0])) return "so";
    return o.frame || w > 0.9 || (light(o.bg) < 0.62 && w > 0.45) ? "bang" : "to";
  }
  const CUT = new Set(["so", "giay", "anh"]); // mép không vuông, phải khoét
  const SHINY = new Set(["bang", "so"]);
  // rise: canvas vẽ kèm độ lồi lõm cho bảng chữ nổi
  function draw(kind, c, w, h, lines, o, rise) {
    raise = null;
    if (rise) {
      const r = rise.getContext("2d"), k = rise.width / w, lip = (rise.width / o.wide) * 0.035;
      (r.fillStyle = "#000"), r.fillRect(0, 0, rise.width, rise.height), (r.strokeStyle = "#fff"), (r.lineWidth = lip * 2), r.strokeRect(0, 0, rise.width, rise.height);
      raise = { cv: rise, k };
    }
    try { print(kind, c, w, h, lines, o); } finally { raise = null; }
  }
  function print(kind, c, w, h, lines, o) {
    rnd = makeRandom(hash(lines.map((l) => l[0]).join("") + o.bg + w));
    if (KINDS[kind]) KINDS[kind](c, w, h, lines, o);
    else if (o.bg !== "transparent") (c.fillStyle = down(c, h, [0, mix(o.bg, "#fff", 10)], [0.5, o.bg], [1, mix(o.bg, "#000", 16)])), c.fillRect(0, 0, w, h);
    o.art?.(c, w, h);
    if (kind === "bang" || (!kind && o.bg !== "transparent")) {
      weather(c, w, h, o.lit ? 1 : 0.55);
      const r = Math.min(w, h) * 0.022;
      if (kind === "bang" && h > 60) for (const x of [r * 2, w - r * 2]) for (const y of [r * 2, h - r * 2]) screw(c, x, y, r, o.lit ? 0.9 : 0.25);
    }
  }

  // ---------- Tranh và áp phích ----------

  const sky = (c, w, h, ...colors) => { (c.fillStyle = down(c, h, ...colors.map((v, i) => [i / (colors.length - 1), v]))), c.fillRect(0, 0, w, h); };
  const hills = (c, w, h, y, up, color, k = 0, n = 3) => { (c.fillStyle = color), c.beginPath(), c.moveTo(0, h); for (let i = 0; i <= 60; i++) { const t = i / 60; c.lineTo(w * t, h * (y - up * (0.5 + 0.5 * Math.sin(t * n * 2.1 + k)) * (0.7 + 0.3 * Math.sin(t * 9 + k * 3)))); } c.lineTo(w, h), c.fill(); };
  const rays = (c, x, y, r, n, color) => { c.fillStyle = color; for (let i = 0; i < n; i++) { const a = (i * 2 * PI) / n; poly(c, [[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + PI / n) * r, y + Math.sin(a + PI / n) * r]]), c.fill(); } };
  const PRINTS = {
    // Vịnh đá vôi lúc chiều, có chiếc thuyền buồm
    vinh(c, w, h) {
      sky(c, w, h, "#f7c98a", "#f3a977", "#e58a6e", "#3f7f86", "#1f5a63"), disc(c, w * 0.66, h * 0.33, w * 0.11, "#fff0c4");
      const rock = (x, wide, high, color) => { (c.fillStyle = color), c.beginPath(), c.moveTo(x - wide, h * 0.62), c.bezierCurveTo(x - wide, h * 0.62 - high * 0.7, x - wide * 0.5, h * 0.62 - high, x - wide * 0.1, h * 0.62 - high), c.bezierCurveTo(x + wide * 0.5, h * 0.62 - high * 0.9, x + wide * 0.7, h * 0.62 - high * 0.5, x + wide, h * 0.62), c.fill(); };
      rock(w * 0.42, w * 0.14, h * 0.17, "#c98579"), rock(w * 0.9, w * 0.2, h * 0.24, "#b5766f"), rock(w * 0.16, w * 0.2, h * 0.34, "#5f7d6d"), rock(w * 0.02, w * 0.16, h * 0.26, "#3f6156"), rock(w * 1, w * 0.13, h * 0.36, "#476a5d");
      for (let i = 0; i < 40; i++) (c.fillStyle = `rgb(255 226 176 / ${R(0.4, 0.05)})`), c.fillRect(w * (0.66 + R(0.13, -0.13) * (0.4 + i / 30)), h * (0.63 + i * 0.0092), w * R(0.12, 0.02), h * 0.004);
      (c.fillStyle = "#3a2116"), poly(c, [[w * 0.36, h * 0.76], [w * 0.62, h * 0.76], [w * 0.57, h * 0.81], [w * 0.41, h * 0.81]]), c.fill();
      for (const [x, k] of [[0.4, 0.8], [0.51, 1]]) (c.fillStyle = down(c, h * 0.8, [0.5, "#e0643f"], [1, "#a93a28"])), c.beginPath(), c.moveTo(w * x, h * 0.75), c.lineTo(w * x, h * (0.75 - 0.25 * k)), c.quadraticCurveTo(w * (x + 0.13 * k), h * 0.64, w * (x + 0.1 * k), h * 0.75), c.fill();
    },
    // Ruộng bậc thang mùa lúa chín
    ruong(c, w, h) {
      sky(c, w, h, "#9fd0d8", "#dfeede", "#f6eec6"), hills(c, w, h, 0.42, 0.2, "#8fb3a4", 1), hills(c, w, h, 0.5, 0.16, "#6b9a7c", 2.4);
      for (let i = 0; i < 12; i++) { const y = 0.5 + i * 0.048; (c.fillStyle = ["#e3b84c", "#c9a03c", "#8fae4e", "#d9a941"][i % 4]), c.beginPath(), c.moveTo(0, h); for (let k = 0; k <= 40; k++) c.lineTo((w * k) / 40, h * (y + 0.03 * Math.sin(k * 0.2 + i * 0.55) + 0.02 * Math.sin(k * 0.47 - i))); c.lineTo(w, h), c.fill(), (c.strokeStyle = "rgb(70 60 20 / 0.35)"), (c.lineWidth = h * 0.004), c.stroke(); }
      (c.fillStyle = "#6e4527"), c.fillRect(w * 0.66, h * 0.555, w * 0.13, h * 0.055), (c.fillStyle = "#a2713e"), poly(c, [[w * 0.62, h * 0.56], [w * 0.725, h * 0.49], [w * 0.83, h * 0.56]]), c.fill();
    },
    // Áp phích phin cà phê kiểu xưa
    phin(c, w, h) {
      sky(c, w, h, "#f2dcae", "#ecc98c"), rays(c, w / 2, h * 0.44, h, 14, "rgb(201 104 52 / 0.2)"), disc(c, w / 2, h * 0.44, w * 0.36, "#c9552f"), disc(c, w / 2, h * 0.44, w * 0.32, "#d9693a");
      const cup = (x, y, a, b, t, color) => { (c.fillStyle = color), poly(c, [[x - a, y], [x + a, y], [x + b, y + t], [x - b, y + t]]), c.fill(); };
      cup(w / 2, h * 0.5, w * 0.17, w * 0.14, h * 0.18, "#fff6e0"), cup(w / 2, h * 0.565, w * 0.158, w * 0.14, h * 0.115, "#4a2413"), cup(w / 2, h * 0.63, w * 0.146, w * 0.14, h * 0.05, "#f3e2bd"), cup(w / 2, h * 0.475, w * 0.22, w * 0.21, h * 0.022, "#8f979b"), cup(w / 2, h * 0.345, w * 0.115, w * 0.125, h * 0.13, "#c4cbcd"), cup(w / 2, h * 0.325, w * 0.135, w * 0.13, h * 0.024, "#e4e9ea"), disc(c, w / 2, h * 0.315, w * 0.022, "#8f979b"), (c.fillStyle = "rgb(255 255 255 / 0.5)"), c.fillRect(w * 0.42, h * 0.36, w * 0.02, h * 0.1);
      (c.strokeStyle = "rgb(255 246 224 / 0.8)"), (c.lineWidth = w * 0.014), (c.lineCap = "round");
      for (const x of [0.42, 0.5, 0.58]) c.beginPath(), c.moveTo(w * x, h * 0.27), c.bezierCurveTo(w * (x + 0.05), h * 0.23, w * (x - 0.05), h * 0.2, w * x, h * 0.15), c.stroke();
      write(c, "CÀ PHÊ PHIN", w / 2, h * 0.8, w * 0.84, h * 0.11, { font: SERIF, weight: 700, color: "#5a2413" }), write(c, "từ từ rồi cũng nhỏ giọt", w / 2, h * 0.9, w * 0.76, h * 0.05, { font: SERIF, weight: 400, color: "#7a3a1c" }), (c.strokeStyle = "#5a2413"), (c.lineWidth = w * 0.012), c.strokeRect(w * 0.04, w * 0.04, w * 0.92, h - w * 0.08);
    },
    // Đêm nhạc tân sinh viên
    nhac(c, w, h) {
      sky(c, w, h, "#2b1746", "#7b2a6e", "#e2584f", "#f6a94a"), rays(c, w / 2, h * 0.52, h, 16, "rgb(255 220 150 / 0.13)"), disc(c, w / 2, h * 0.5, w * 0.31, "#ffcf5c"), disc(c, w / 2, h * 0.5, w * 0.27, "#ffde86");
      c.save(), c.translate(w * 0.5, h * 0.52), c.rotate(0.62), (c.fillStyle = "#2b1746"), c.fillRect(-w * 0.022, -h * 0.34, w * 0.044, h * 0.3), c.fillRect(-w * 0.04, -h * 0.385, w * 0.08, h * 0.055);
      c.beginPath(), c.ellipse(0, -h * 0.03, w * 0.1, h * 0.062, 0, 0, 7), c.ellipse(0, h * 0.075, w * 0.145, h * 0.085, 0, 0, 7), c.fill(), disc(c, 0, h * 0.02, w * 0.045, "#f6a94a"), (c.fillStyle = "#e2584f"), c.fillRect(-w * 0.06, h * 0.105, w * 0.12, h * 0.012), (c.strokeStyle = "#ffde86"), (c.lineWidth = 1);
      for (const x of [-0.012, 0, 0.012]) c.beginPath(), c.moveTo(w * x, -h * 0.36), c.lineTo(w * x, h * 0.11), c.stroke();
      c.restore();
      (c.fillStyle = "#1c0f30"), c.beginPath(), c.moveTo(0, h); for (let i = 0; i < 16; i++) { const x = (w * i) / 15, y = h * (0.79 + ((i * 7) % 5) * 0.008); c.arc(x, y, w * 0.042, PI, 0); } c.lineTo(w, h), c.fill();
      for (const i of [2, 5, 9, 13]) c.save(), c.translate((w * i) / 15, h * 0.77), c.rotate((i % 3) * 0.3 - 0.3), c.fillRect(-w * 0.014, -h * 0.075, w * 0.028, h * 0.1), c.restore();
      write(c, "ĐÊM NHẠC", w / 2, h * 0.105, w * 0.86, h * 0.13, { color: "#ffffff", deep: 0.06 }), write(c, "TÂN SINH VIÊN", w / 2, h * 0.205, w * 0.8, h * 0.066, { color: "#ffde86" }), write(c, "20 giờ thứ Bảy, sân trường Ven Sông", w / 2, h * 0.885, w * 0.86, h * 0.046, { color: "#ffffff", weight: 700 }), write(c, "vô cửa tự do, ghế tự mang", w / 2, h * 0.94, w * 0.7, h * 0.036, { color: "#ffde86", weight: 600 });
    },
    // Phường dặn ba bước. Đúng câu chuyện của game
    canhgiac(c, w, h) {
      sky(c, w, h, "#0f5c55", "#0b453f"), (c.fillStyle = "#ffd34d"), c.fillRect(0, h * 0.27, w, h * 0.012);
      write(c, "KHOAN CHUYỂN TIỀN", w / 2, h * 0.115, w * 0.88, h * 0.12, { color: "#ffffff", deep: 0.05 }), write(c, "Người quen thật thì chờ bạn được", w / 2, h * 0.213, w * 0.84, h * 0.052, { color: "#ffd34d", weight: 700 });
      // Điện thoại mắc lưỡi câu
      c.save(), c.translate(w * 0.25, h * 0.55), c.rotate(-0.12), (c.fillStyle = "#082c28"), c.beginPath(), c.roundRect(-w * 0.115, -h * 0.17, w * 0.23, h * 0.34, w * 0.03), c.fill(), (c.fillStyle = "#dff3ec"), c.fillRect(-w * 0.097, -h * 0.138, w * 0.194, h * 0.276), (c.fillStyle = "#ffffff"), c.beginPath(), c.roundRect(-w * 0.08, -h * 0.11, w * 0.14, h * 0.06, 5), c.roundRect(-w * 0.08, -h * 0.035, w * 0.115, h * 0.045, 5), c.fill(), (c.fillStyle = "#d8453f"), c.beginPath(), c.roundRect(-w * 0.075, h * 0.05, w * 0.15, h * 0.05, 6), c.fill(), write(c, "CHUYỂN NGAY", 0, h * 0.075, w * 0.13, h * 0.028, { color: "#fff" }), c.restore();
      (c.strokeStyle = "#e8eceb"), (c.lineWidth = w * 0.014), (c.lineCap = "round"), c.beginPath(), c.moveTo(w * 0.41, h * 0.285), c.lineTo(w * 0.41, h * 0.6), c.arc(w * 0.365, h * 0.6, w * 0.045, 0, PI * 0.95), c.stroke(), poly(c, [[w * 0.312, h * 0.6], [w * 0.318, h * 0.55], [w * 0.342, h * 0.59]]), (c.fillStyle = "#e8eceb"), c.fill();
      [["DỪNG LẠI", "ai hối thì càng chậm"], ["GỌI SỐ CŨ", "số đã lưu, đừng gọi số vừa nhắn"], ["KỂ CHO MỘT NGƯỜI", "nói ra là thấy chỗ kỳ"]].forEach(([a, b], i) => { const y = h * (0.385 + i * 0.165); disc(c, w * 0.49, y, w * 0.045, "#ffd34d"), write(c, `${i + 1}`, w * 0.49, y, w * 0.05, h * 0.075, { color: "#0b453f" }), write(c, a, w * 0.56, y - h * 0.025, w * 0.4, h * 0.066, { color: "#ffffff", align: "left", grow: 1 }), write(c, b, w * 0.56, y + h * 0.035, w * 0.4, h * 0.038, { color: "#bfe3d8", align: "left", weight: 600, grow: 1 }); });
      (c.fillStyle = "#ffd34d"), c.fillRect(0, h * 0.88, w, h * 0.12), write(c, "Tổ dân phố hẻm 417", w / 2, h * 0.94, w * 0.8, h * 0.06, { color: "#0b453f", weight: 800 });
    },
    // Giải bóng của hẻm
    bong(c, w, h) {
      sky(c, w, h, "#1c4fa0", "#133670"), (c.fillStyle = "#e23c3c"), poly(c, [[0, h * 0.78], [w, h * 0.3], [w, h * 0.74], [0, h]]), c.fill(), (c.fillStyle = "#ffffff"), poly(c, [[0, h * 0.74], [w, h * 0.26], [w, h * 0.3], [0, h * 0.78]]), c.fill();
      const x = w * 0.55, y = h * 0.52, r = w * 0.27; disc(c, x + r * 0.1, y + r * 0.12, r, "rgb(0 0 0 / 0.35)"), disc(c, x, y, r, "#f6f7f5"), c.save(), c.beginPath(), c.arc(x, y, r, 0, 7), c.clip(), (c.fillStyle = "#1a1d22"), (c.strokeStyle = "#1a1d22"), (c.lineWidth = r * 0.045);
      const five = (px, py, s, t) => (poly(c, Array.from({ length: 5 }, (_, i) => [px + Math.cos(t + i * 1.2566) * s, py + Math.sin(t + i * 1.2566) * s])), c.fill());
      five(x, y, r * 0.34, -PI / 2); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * 1.2566; c.beginPath(), c.moveTo(x + Math.cos(a) * r * 0.34, y + Math.sin(a) * r * 0.34), c.lineTo(x + Math.cos(a) * r * 0.68, y + Math.sin(a) * r * 0.68), c.stroke(), five(x + Math.cos(a) * r * 0.98, y + Math.sin(a) * r * 0.98, r * 0.36, a + PI); }
      spot(c, x - r * 0.35, y - r * 0.4, r * 0.8, "255 255 255", 0.5), c.restore(), (c.strokeStyle = "rgb(255 255 255 / 0.5)"), (c.lineWidth = w * 0.014); for (const d of [-0.1, 0, 0.1]) c.beginPath(), c.moveTo(x - r * 1.15, y + r * (0.75 + d * 3)), c.lineTo(x - r * (1.8 + d), y + r * (1.15 + d * 3)), c.stroke();
      write(c, "GIẢI BÓNG", w / 2, h * 0.09, w * 0.86, h * 0.12, { color: "#ffffff", deep: 0.06 }), write(c, "HẺM 417 MỞ RỘNG", w / 2, h * 0.19, w * 0.84, h * 0.08, { color: "#ffd34d" }), write(c, "Sân: đầu hẻm. Khung thành: đôi dép", w / 2, h * 0.87, w * 0.88, h * 0.048, { color: "#ffffff", weight: 700 }), write(c, "Bóng vô nhà ai, nhà đó làm trọng tài", w / 2, h * 0.93, w * 0.88, h * 0.042, { color: "#ffd34d", weight: 700 });
    },
    // Chợ đêm bờ kênh
    chodem(c, w, h) {
      sky(c, w, h, "#0f1c3f", "#27356b", "#8a4a78", "#f08a5a"), disc(c, w * 0.86, h * 0.225, w * 0.075, "#fdf0c0"), disc(c, w * 0.885, h * 0.212, w * 0.066, "#1b2954");
      for (let i = 0; i < 9; i++) { const x = (w * i) / 9, t = h * (0.5 + ((i * 5) % 4) * 0.03); (c.fillStyle = i % 2 ? "#1d1733" : "#251c40"), c.fillRect(x, t, w / 8, h * 0.72 - t), (c.fillStyle = "#ffcf6a"); for (let k = 0; k < 6; k++) if ((i * 3 + k * 5) % 4) c.fillRect(x + w * (0.018 + (k % 2) * 0.045), t + h * (0.025 + Math.floor(k / 2) * 0.05), w * 0.024, h * 0.025); }
      (c.fillStyle = "#142247"), c.fillRect(0, h * 0.7, w, h * 0.3); for (let i = 0; i < 46; i++) (c.fillStyle = `rgb(255 ${180 + (i % 3) * 20} 100 / ${R(0.5, 0.1)})`), c.fillRect(R(w), h * (0.71 + (i % 12) * 0.012), w * R(0.09, 0.02), h * 0.004);
      (c.strokeStyle = "#e9d9b0"), (c.lineWidth = w * 0.006), c.beginPath(), c.moveTo(0, h * 0.33), c.quadraticCurveTo(w / 2, h * 0.47, w, h * 0.3), c.stroke();
      [[0.1, "#e8483f"], [0.28, "#f3b03a"], [0.46, "#4fae7a"], [0.64, "#e8483f"], [0.82, "#f3b03a"]].forEach(([x, color], i) => { const y = h * (0.33 + 0.28 * x * (1 - x) - 0.03 * x + 0.045); spot(c, w * x, y, w * 0.13, "255 200 110", 0.55), (c.fillStyle = color), c.beginPath(), c.ellipse(w * x, y, w * 0.055, h * 0.035, 0, 0, 7), c.fill(), (c.strokeStyle = "rgb(0 0 0 / 0.25)"), (c.lineWidth = 1.5); for (const k of [0.35, 0.75]) c.beginPath(), c.ellipse(w * x, y, w * 0.055 * k, h * 0.035, 0, 0, 7), c.stroke(); (c.fillStyle = "#3a2116"), c.fillRect(w * (x - 0.02), y - h * 0.041, w * 0.04, h * 0.009), c.fillRect(w * (x - 0.02), y + h * 0.032, w * 0.04, h * 0.009); });
      write(c, "CHỢ ĐÊM", w / 2, h * 0.1, w * 0.84, h * 0.14, { font: SERIF, weight: 700, color: "#ffe6a8", deep: 0.05 }), write(c, "BỜ KÊNH", w * 0.4, h * 0.205, w * 0.56, h * 0.075, { font: SERIF, weight: 700, color: "#ffffff" }), write(c, "Cuối tuần, 18 giờ tới khi hết đồ ăn", w / 2, h * 0.89, w * 0.88, h * 0.05, { color: "#ffffff", weight: 700 }), write(c, "trả giá nhẹ tay", w / 2, h * 0.945, w * 0.5, h * 0.036, { color: "#ffe6a8", weight: 600 });
    },
    // Phim chiếu ở nhà văn hóa phường
    phim(c, w, h) {
      sky(c, w, h, "#f3c66b", "#e8863f", "#a8372c", "#3a1420"), disc(c, w / 2, h * 0.4, w * 0.25, "#ffe9b0"), (c.fillStyle = "#2a1019");
      for (const s of [0, 1]) poly(c, [[s * w, h * 0.2], [w * (s ? 0.78 : 0.22), h * 0.34], [w * (s ? 0.64 : 0.36), h * 0.56], [w * (s ? 0.64 : 0.36), h * 0.76], [s * w, h * 0.86]]), c.fill();
      (c.strokeStyle = "#2a1019"), (c.lineWidth = w * 0.005); for (const y of [0.25, 0.29, 0.335]) c.beginPath(), c.moveTo(0, h * y), c.quadraticCurveTo(w / 2, h * (y + 0.09), w, h * (y - 0.02)), c.stroke();
      (c.fillStyle = "#ffcf6a"); for (const [x, y] of [[0.06, 0.4], [0.15, 0.44], [0.07, 0.56], [0.17, 0.58], [0.84, 0.42], [0.93, 0.39], [0.85, 0.56], [0.94, 0.56]]) c.fillRect(w * x, h * y, w * 0.04, h * 0.04);
      // Người cầm điện thoại đứng cuối hẻm, bóng đổ dài
      (c.fillStyle = "#1a0a10"), poly(c, [[w * 0.47, h * 0.66], [w * 0.53, h * 0.66], [w * 0.68, h * 0.88], [w * 0.36, h * 0.88]]), (c.globalAlpha = 0.55), c.fill(), (c.globalAlpha = 1), disc(c, w * 0.5, h * 0.445, w * 0.032, "#1a0a10"), c.beginPath(), c.roundRect(w * 0.457, h * 0.47, w * 0.086, h * 0.11, w * 0.025), c.roundRect(w * 0.462, h * 0.55, w * 0.034, h * 0.115, 3), c.roundRect(w * 0.504, h * 0.55, w * 0.034, h * 0.115, 3), c.fill(), (c.strokeStyle = "#1a0a10"), (c.lineWidth = w * 0.026), c.beginPath(), c.moveTo(w * 0.535, h * 0.49), c.lineTo(w * 0.575, h * 0.51), c.lineTo(w * 0.54, h * 0.455), c.stroke(), spot(c, w * 0.542, h * 0.45, w * 0.06, "190 255 235", 0.9);
      write(c, "SỐ LẠ GỌI ĐẾN", w / 2, h * 0.79, w * 0.88, h * 0.11, { font: SERIF, weight: 700, color: "#ffe9b0", deep: 0.04 }), write(c, "Đừng bắt máy. À mà lỡ bắt rồi.", w / 2, h * 0.87, w * 0.8, h * 0.042, { font: SERIF, weight: 400, color: "#ffffff" }), write(c, "Chiếu ở nhà văn hóa phường, tối thứ Sáu", w / 2, h * 0.94, w * 0.86, h * 0.032, { color: "#f3c66b", weight: 600 });
    },
    // Ba kiểu tóc treo trong tiệm: vẽ chân dung bán thân, tóc có lọn sáng tối
    toctem: (c, w, h) => bust(c, w, h, "Tóc tém", "#f3cfdc", "#c9688b", 0),
    tocxu: (c, w, h) => bust(c, w, h, "Tóc xù", "#cfe3f1", "#3f7fa8", 1),
    tocngo: (c, w, h) => bust(c, w, h, "Tóc mái ngố", "#fbe7a4", "#c98a2c", 2),
    // Giấy tờ trên bảng thông báo của trường
    lichhoc(c, w, h) {
      paper(c, w, h, "LỊCH HỌC", "Lớp A1, học kỳ 1", "#1f4f96");
      const X = w * 0.09, Y = h * 0.34, a = (w * 0.82) / 7, b = (h * 0.4) / 5, busy = { 9: "#8ec5a6", 10: "#8ec5a6", 18: "#f0b93a", 25: "#f0b93a", 13: "#e58f7a", 20: "#e58f7a", 29: "#9db8e0" };
      for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) { (c.fillStyle = !r ? "#1f4f96" : !i ? "#e6ecf5" : busy[r * 7 + i] ?? "#ffffff"), c.fillRect(X + i * a, Y + r * b, a - 1.5, b - 1.5); if (!r) write(c, ["Tiết", "T2", "T3", "T4", "T5", "T6", "T7"][i], X + (i + 0.5) * a, Y + b / 2, a * 0.8, b * 0.6, { color: "#fff" }); else if (!i) write(c, ["1-3", "4-6", "7-9", "10-12"][r - 1], X + a / 2, Y + (r + 0.5) * b, a * 0.8, b * 0.55, { color: "#1f4f96", weight: 700 }); else if (busy[r * 7 + i]) write(c, "A1", X + (i + 0.5) * a, Y + (r + 0.5) * b, a * 0.7, b * 0.6, { color: "#25323a", weight: 700 }); }
      write(c, "Vắng ba buổi là nhà trường nhớ mặt", w / 2, h * 0.81, w * 0.8, h * 0.045, { color: "#55606a", weight: 600 });
    },
    hocphi(c, w, h) {
      paper(c, w, h, "HỌC PHÍ", "Đọc kỹ trước khi đóng", "#b8323a");
      ["Đóng tại phòng đào tạo", "Có biên lai, có mộc đỏ", "Trường không gửi link", "Trường không hối qua tin nhắn"].forEach((t, i) => { const y = h * (0.4 + i * 0.095); (c.strokeStyle = "#2f8f55"), (c.lineWidth = w * 0.014), c.beginPath(), c.moveTo(w * 0.1, y), c.lineTo(w * 0.125, y + h * 0.022), c.lineTo(w * 0.17, y - h * 0.026), c.stroke(), write(c, t, w * 0.21, y, w * 0.7, h * 0.058, { color: "#2b2d30", align: "left", weight: 700, grow: 1 }); });
      stamp(c, w * 0.74, h * 0.86, w * 0.12);
    },
    noiquy(c, w, h) {
      paper(c, w, h, "NỘI QUY", "Áp dụng cho cả thầy", "#24695d");
      ["Đi nhẹ, nói vừa đủ nghe", "Gửi xe đúng vạch", "Không mang dép tổ ong lên bục", "Mượn sách thì trả sách", "Buồn ngủ xin ngồi bàn chót"].forEach((t, i) => { const y = h * (0.37 + i * 0.09); write(c, i + 1 + ".", w * 0.09, y, w * 0.06, h * 0.056, { color: "#24695d", align: "left" }), write(c, t, w * 0.17, y, w * 0.74, h * 0.055, { color: "#2b2d30", align: "left", weight: 600, grow: 1 }); });
      stamp(c, w * 0.72, h * 0.89, w * 0.1);
    },
    lichthi(c, w, h) {
      paper(c, w, h, "LỊCH THI", "Giữa kỳ, nhớ mang thẻ", "#6a4a94");
      [["Môn", "Ngày", "Lớp"], ["Toán", "12/11", "A1"], ["Tin học", "14/11", "B2"], ["Tiếng Anh", "17/11", "A1"], ["Triết", "20/11", "B2"]].forEach((row, r) => { const y = h * (0.37 + r * 0.095); (c.fillStyle = !r ? "#6a4a94" : r % 2 ? "#efe9f6" : "#ffffff"), c.fillRect(w * 0.09, y - h * 0.045, w * 0.82, h * 0.09); row.forEach((t, i) => write(c, t, w * [0.13, 0.52, 0.76][i], y, w * [0.36, 0.2, 0.16][i], h * 0.056, { color: r ? "#2b2d30" : "#fff", align: "left", weight: r ? 600 : 800, grow: 1 })); });
      stamp(c, w * 0.76, h * 0.89, w * 0.09);
    },
    // Sơ đồ lớp: bàn ghế nhìn từ trên xuống, chỗ của bạn có ngôi sao
    sodo(c, w, h) {
      paper(c, w, h, "SƠ ĐỒ LỚP", "Phòng A1", "#24695d", false);
      (c.fillStyle = "#2c5e4c"), c.fillRect(w * 0.28, h * 0.33, w * 0.44, h * 0.03), write(c, "BẢNG", w / 2, h * 0.395, w * 0.2, h * 0.045, { color: "#55606a", weight: 700 });
      for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { const x = w * (0.13 + i * 0.2 + (i > 1 ? 0.04 : 0)), y = h * (0.45 + r * 0.115), you = r === 2 && i === 1; (c.fillStyle = "rgb(0 0 0 / 0.14)"), c.fillRect(x + 2, y + 2, w * 0.14, h * 0.05), (c.fillStyle = you ? "#f0b93a" : "#d9b98a"), c.fillRect(x, y, w * 0.14, h * 0.05); for (const s of [0.035, 0.105]) (c.fillStyle = you ? "#d8453f" : "#7fa3c4"), c.beginPath(), c.roundRect(x + w * (s - 0.022), y + h * 0.056, w * 0.044, h * 0.026, 3), c.fill(); if (you) write(c, "BẠN", x + w * 0.07, y + h * 0.025, w * 0.12, h * 0.045, { color: "#5a2a10" }); }
    },
    // Tờ vay nóng: chữ to tướng, số điện thoại lặp khắp nơi
    vay(c, w, h) {
      sky(c, w, h, "#ffd93b", "#f7b51e"), rays(c, w / 2, h * 0.44, h, 18, "rgb(255 255 255 / 0.22)"), (c.fillStyle = "#c01f28"), c.fillRect(0, 0, w, h * 0.25), write(c, "VAY NÓNG", w / 2, h * 0.13, w * 0.9, h * 0.19, { color: "#ffffff" });
      write(c, "0% LÃI", w / 2, h * 0.39, w * 0.88, h * 0.21, { color: "#c01f28", edge: "#ffffff", deep: 0.05 }), (c.fillStyle = "#1c1a1d"), c.fillRect(w * 0.06, h * 0.52, w * 0.88, h * 0.11), write(c, "chỉ cần CCCD", w / 2, h * 0.577, w * 0.8, h * 0.085, { color: "#ffd93b" });
      write(c, "5 phút có tiền, không gặp mặt", w / 2, h * 0.685, w * 0.86, h * 0.055, { color: "#4a1a10", weight: 700 }), (c.fillStyle = "#c01f28"), c.beginPath(), c.roundRect(w * 0.06, h * 0.75, w * 0.88, h * 0.15, w * 0.05), c.fill(), write(c, "09xx xxx 417", w / 2, h * 0.827, w * 0.8, h * 0.12, { color: "#ffffff" }), write(c, "gọi là có, có là khổ", w / 2, h * 0.945, w * 0.7, h * 0.04, { color: "#7a4a10", weight: 600 });
    },
    // Ảnh chụp lấy liền dán trong phòng
    anhbien(c, w, h) { polaroid(c, w, h, "biển, hè lớp 12", (a, b) => { sky(c, a, b, "#8fd0ea", "#cfeef2", "#4fb0c0", "#2f8fa8"), (c.fillStyle = "#f0dcae"), c.beginPath(), c.moveTo(0, b), c.lineTo(0, b * 0.8), c.quadraticCurveTo(a * 0.5, b * 0.68, a, b * 0.84), c.lineTo(a, b), c.fill(), disc(c, a * 0.8, b * 0.18, a * 0.09, "#fff3c0"); for (const [x, s] of [[0.36, "#d8453f"], [0.52, "#f0b93a"]]) (c.fillStyle = s), c.beginPath(), c.roundRect(a * (x - 0.05), b * 0.6, a * 0.1, b * 0.18, 4), c.fill(), disc(c, a * x, b * 0.55, a * 0.045, "#7a4a30"); }); },
    anhban(c, w, h) { polaroid(c, w, h, "Linh, Khang, tui", (a, b) => { sky(c, a, b, "#f4c27a", "#e58f62"); [[0.22, "#2b2124", "#e8b48f", "#4f9d94"], [0.52, "#1f1a1c", "#d9a07a", "#c2353c"], [0.8, "#4a2c1e", "#f0c39c", "#f3f1ea"]].forEach(([x, hair, skin, shirt], i) => { const y = b * (0.5 - (i % 2) * 0.06); (c.fillStyle = shirt), c.beginPath(), c.ellipse(a * x, b * 1.02, a * 0.19, b * 0.36, 0, 0, 7), c.fill(), disc(c, a * x, y - b * 0.03, a * 0.145, hair), disc(c, a * x, y + b * 0.02, a * 0.118, skin), (c.fillStyle = hair), c.beginPath(), c.arc(a * x, y - b * 0.025, a * 0.12, PI, 0), c.fill(); for (const s of [-1, 1]) disc(c, a * (x + s * 0.042), y + b * 0.02, a * 0.014, "#1c1512"); (c.strokeStyle = "#8a3a2c"), (c.lineWidth = a * 0.014), c.beginPath(), c.arc(a * x, y + b * 0.045, a * 0.04, 0.3, PI - 0.3), c.stroke(); }); }); },
    anhabi(c, w, h) { polaroid(c, w, h, "Abi gặm dép", (a, b) => { sky(c, a, b, "#b9d8a4", "#7fae6a"), (c.fillStyle = "#1f1a1a"), c.beginPath(), c.ellipse(a / 2, b * 1.02, a * 0.33, b * 0.42, 0, 0, 7), c.fill(), (c.fillStyle = "#c98442"), c.beginPath(), c.ellipse(a / 2, b * 0.93, a * 0.15, b * 0.13, 0, 0, 7), c.fill(), (c.fillStyle = "#1f1a1a"), poly(c, [[a * 0.27, b * 0.42], [a * 0.24, b * 0.1], [a * 0.45, b * 0.27]]), c.fill(), poly(c, [[a * 0.73, b * 0.42], [a * 0.76, b * 0.1], [a * 0.55, b * 0.27]]), c.fill(), c.beginPath(), c.ellipse(a / 2, b * 0.46, a * 0.26, b * 0.24, 0, 0, 7), c.fill(), (c.fillStyle = "#c98442"), c.beginPath(), c.ellipse(a / 2, b * 0.58, a * 0.16, b * 0.12, 0, 0, 7), c.fill(); for (const s of [-1, 1]) disc(c, a * (0.5 + s * 0.1), b * 0.32, a * 0.028, "#c98442"), disc(c, a * (0.5 + s * 0.1), b * 0.42, a * 0.036, "#3a1c10"), disc(c, a * (0.49 + s * 0.1), b * 0.41, a * 0.012, "#fff"); c.beginPath(), (c.fillStyle = "#120d0d"), c.ellipse(a / 2, b * 0.52, a * 0.05, b * 0.034, 0, 0, 7), c.fill(), (c.fillStyle = "#e58fb0"), c.beginPath(), c.roundRect(a * 0.24, b * 0.64, a * 0.52, b * 0.12, a * 0.06), c.fill(), (c.strokeStyle = "#f3f1ea"), (c.lineWidth = a * 0.03), c.beginPath(), c.moveTo(a * 0.42, b * 0.65), c.lineTo(a * 0.56, b * 0.7), c.lineTo(a * 0.42, b * 0.75), c.stroke(); }); },
    // Mảnh giấy cũ người ta xé dở, còn dính keo
    vun(c, w, h) {
      const bits = [["#e8dfc6", 0.3, 0.4, 0.26], ["#d9b04a", 0.7, 0.3, 0.2], ["#c9d6d8", 0.62, 0.72, 0.24], ["#e3a9a0", 0.2, 0.78, 0.16], ["#efe6cf", 0.88, 0.66, 0.13]];
      for (const [color, x, y, r] of bits) {
        const p = Array.from({ length: 22 }, (_, i) => [w * x + Math.cos(i * 0.2856) * w * r * R(1.1, 0.5), h * y + Math.sin(i * 0.2856) * h * r * R(1.1, 0.55)]);
        c.save(), c.translate(w * 0.006, h * 0.008), poly(c, p), (c.fillStyle = "rgb(0 0 0 / 0.25)"), c.fill(), c.restore(), poly(c, p), (c.fillStyle = "#f6f1e2"), c.fill(), c.save(), c.clip(), c.translate(w * x, h * y), c.scale(0.86, 0.86), c.translate(-w * x, -h * y), poly(c, p), c.clip(), (c.fillStyle = color), c.fill(), (c.fillStyle = "rgb(40 30 24 / 0.4)");
        for (let i = 0; i < 5; i++) c.fillRect(w * (x - r), h * (y - r * 0.5 + i * r * 0.28), w * r * R(1.9, 0.8), h * 0.018);
        c.restore();
      }
      for (let i = 0; i < 26; i++) spot(c, R(w), R(h), w * R(0.09, 0.02), "236 226 200", 0.2);
    },
    // Tờ dán khoan cắt bê tông: nhỏ, vàng, dán chồng nhau khắp nơi
    khoan(c, w, h) {
      for (let i = 0; i < 6; i++) { c.save(), c.translate(w * (0.24 + (i % 2) * 0.5 + R(0.05, -0.05)), h * (0.18 + Math.floor(i / 2) * 0.31 + R(0.03, -0.03))), c.rotate(R(0.12, -0.12)); const a = w * 0.44, b = h * 0.24, color = ["#f4d03a", "#f3f1ea", "#f4d03a", "#e6efe9", "#f3f1ea", "#f4d03a"][i]; (c.fillStyle = "rgb(0 0 0 / 0.22)"), c.fillRect(-a / 2 + 3, -b / 2 + 3, a, b), (c.fillStyle = color), c.fillRect(-a / 2, -b / 2, a, b), write(c, ["KHOAN CẮT BÊ TÔNG", "THÔNG CỐNG", "SỬA MÁY LẠNH", "CHUYỂN NHÀ", "HÚT HẦM CẦU", "KHOAN CẮT BÊ TÔNG"][i], 0, -b * 0.18, a * 0.9, b * 0.36, { color: "#c01f28", narrow: 0.55 }), write(c, "09xx 417 4" + i + "7", 0, b * 0.24, a * 0.8, b * 0.32, { color: "#1d2b58", narrow: 0.6 }), c.restore(); }
      for (let i = 0; i < 4; i++) { const x = R(w), y = R(h); c.save(), (c.globalCompositeOperation = "destination-out"), poly(c, Array.from({ length: 9 }, (_, n) => [x + Math.cos(n * 0.698) * w * R(0.12, 0.03), y + Math.sin(n * 0.698) * h * R(0.07, 0.02)])), c.fill(), c.restore(); }
    },
  };
  function paper(c, w, h, title, sub, color, sheet = true) {
    (c.fillStyle = down(c, h, [0, "#fffefa"], [1, "#f3efe2"])), c.fillRect(0, 0, w, h), write(c, "TRƯỜNG ĐẠI HỌC VEN SÔNG", w / 2, h * 0.05, w * 0.7, h * 0.038, { color: "#55606a", weight: 700 }), (c.fillStyle = color), c.fillRect(w * 0.36, h * 0.078, w * 0.28, h * 0.006);
    write(c, title, w / 2, h * 0.175, w * 0.8, h * 0.11, { color }), write(c, sub, w / 2, h * 0.265, w * 0.72, h * 0.045, { color: "#55606a", weight: 600 });
    if (sheet) for (const x of [w * 0.06, w * 0.94]) disc(c, x + 1, h * 0.045 + 2, w * 0.022, "rgb(0 0 0 / 0.35)"), disc(c, x, h * 0.04, w * 0.022, color), disc(c, x - w * 0.006, h * 0.034, w * 0.007, "rgb(255 255 255 / 0.7)"); // đinh ghim
  }
  function stamp(c, x, y, r) {
    c.save(), c.translate(x, y), c.rotate(-0.22), (c.globalAlpha = 0.72), (c.strokeStyle = c.fillStyle = "#c8242c"), (c.lineWidth = r * 0.09);
    for (const k of [1, 0.66]) c.beginPath(), c.arc(0, 0, r * k, 0, 7), c.stroke();
    poly(c, Array.from({ length: 10 }, (_, i) => { const a = -PI / 2 + (i * PI) / 5, k = r * (i % 2 ? 0.18 : 0.44); return [Math.cos(a) * k, Math.sin(a) * k]; })), c.fill(), (c.font = `700 ${r * 0.24}px ${SANS}`), (c.textAlign = "center"), (c.textBaseline = "middle");
    [..."ĐẠI HỌC VEN SÔNG"].forEach((ch, i, all) => { c.save(), c.rotate((i - (all.length - 1) / 2) * 0.28), c.fillText(ch, 0, -r * 0.83), c.restore(); }), c.restore();
  }
  function bust(c, w, h, name, bg, hot, kind) {
    sky(c, w, h, mix(bg, "#fff", 35), bg), disc(c, w / 2, h * 0.42, w * 0.41, mix(bg, hot, 22));
    const X = w / 2, Y = h * 0.42, u = w * 0.2, hair = ["#2a1a18", "#4a2618", "#1f1a20"][kind], glow = ["#6b3f34", "#96562f", "#4c4152"][kind];
    const oval = (x, y, a, b, color) => { (c.fillStyle = color), c.beginPath(), c.ellipse(x, y, a, b, 0, 0, 7), c.fill(); };
    if (kind === 1) for (let i = 0; i < 26; i++) { const a = i * 2.4, r = u * (0.75 + (i % 5) * 0.16); oval(X + Math.cos(a) * r, Y - u * 0.35 + Math.sin(a) * r * 0.86, u * 0.36, u * 0.36, i % 3 ? hair : mix(hair, glow, 40)); }
    else if (kind === 2) (c.fillStyle = hair), c.beginPath(), c.roundRect(X - u * 1.24, Y - u * 1.3, u * 2.48, u * 2.75, [u * 1.2, u * 1.2, u * 0.3, u * 0.3]), c.fill();
    else oval(X, Y - u * 0.3, u * 1.16, u * 1.12, hair);
    (c.fillStyle = hot), c.beginPath(), c.moveTo(X - u * 1.9, h * 0.78), c.quadraticCurveTo(X - u * 1.6, Y + u * 1.75, X - u * 0.4, Y + u * 1.55), c.lineTo(X + u * 0.4, Y + u * 1.55), c.quadraticCurveTo(X + u * 1.6, Y + u * 1.75, X + u * 1.9, h * 0.78), c.fill();
    (c.fillStyle = "#dca57d"), c.beginPath(), c.roundRect(X - u * 0.34, Y + u * 0.7, u * 0.68, u * 1.1, u * 0.3), c.fill(), oval(X, Y, u * 0.96, u * 1.14, "#f0c39c");
    for (const s of [-1, 1]) {
      oval(X + s * u * 0.96, Y + u * 0.08, u * 0.15, u * 0.24, "#e4ae86"), oval(X + s * u * 0.56, Y + u * 0.42, u * 0.2, u * 0.12, "rgb(226 120 110 / 0.35)"), oval(X + s * u * 0.38, Y + u * 0.06, u * 0.15, u * 0.11, "#fffdf8"), disc(c, X + s * u * 0.37, Y + u * 0.07, u * 0.085, "#2a1712"), disc(c, X + s * u * 0.37 - u * 0.03, Y + u * 0.035, u * 0.028, "#fff");
      (c.strokeStyle = hair), (c.lineCap = "round"), (c.lineWidth = u * 0.055), c.beginPath(), c.arc(X + s * u * 0.38, Y + u * 0.1, u * 0.18, PI * 1.15, PI * 1.85), c.stroke(), (c.lineWidth = u * 0.075), c.beginPath(), c.moveTo(X + s * u * 0.2, Y - u * 0.2), c.quadraticCurveTo(X + s * u * 0.4, Y - u * 0.31, X + s * u * 0.6, Y - u * 0.19), c.stroke();
    }
    (c.strokeStyle = "#c98a63"), (c.lineWidth = u * 0.05), c.beginPath(), c.moveTo(X + u * 0.02, Y + u * 0.12), c.quadraticCurveTo(X + u * 0.12, Y + u * 0.36, X - u * 0.03, Y + u * 0.38), c.stroke(), (c.fillStyle = "#c9524f"), c.beginPath(), c.moveTo(X - u * 0.26, Y + u * 0.62), c.quadraticCurveTo(X, Y + u * 0.54, X + u * 0.26, Y + u * 0.62), c.quadraticCurveTo(X, Y + u * 0.86, X - u * 0.26, Y + u * 0.62), c.fill();
    // Mái tóc phía trước rồi quét từng lọn sáng
    c.fillStyle = hair, c.beginPath();
    if (kind === 2) c.moveTo(X - u * 1.02, Y + u * 0.2), c.lineTo(X - u * 0.94, Y - u * 0.34), c.quadraticCurveTo(X, Y - u * 0.2, X + u * 0.94, Y - u * 0.34), c.lineTo(X + u * 1.02, Y + u * 0.2), c.bezierCurveTo(X + u * 1.3, Y - u * 1.7, X - u * 1.3, Y - u * 1.7, X - u * 1.02, Y + u * 0.2);
    else c.moveTo(X - u * 1, Y - u * 0.1), c.quadraticCurveTo(X - u * 0.75, Y - u * 0.75, X + u * 0.2, Y - u * 0.62), c.quadraticCurveTo(X + u * 0.8, Y - u * 0.55, X + u, Y - u * 0.05), c.bezierCurveTo(X + u * 1.35, Y - u * 1.75, X - u * 1.35, Y - u * 1.75, X - u, Y - u * 0.1);
    c.fill(), (c.strokeStyle = glow), (c.lineWidth = u * 0.05), (c.globalAlpha = 0.65);
    if (kind === 1) for (let i = 0; i < 24; i++) { const a = i * 2.4, r = u * (0.8 + (i % 4) * 0.17), y = Y - u * 0.4 + Math.sin(a) * r * 0.8; if (y < Y - u * 0.55 || Math.abs(Math.cos(a) * r) > u) c.beginPath(), c.arc(X + Math.cos(a) * r, y, u * 0.17, a, a + 4), c.stroke(); }
    else for (let i = -4; i <= 4; i++) c.beginPath(), c.moveTo(X + i * u * 0.05, Y - u * 1.32), c.quadraticCurveTo(X + i * u * 0.2, Y - u * 1.15, X + i * u * (kind === 2 ? 0.21 : 0.23), Y - u * (kind === 2 ? 0.42 : 0.78)), c.stroke();
    (c.globalAlpha = 1), (c.fillStyle = hot), c.fillRect(0, h * 0.78, w, h * 0.22), write(c, name, w / 2, h * 0.855, w * 0.84, h * 0.105, { font: SERIF, weight: 700, color: "#ffffff" }), write(c, "ngồi yên là đẹp", w / 2, h * 0.94, w * 0.6, h * 0.045, { color: "rgb(255 255 255 / 0.85)", weight: 600 });
  }
  function polaroid(c, w, h, note, inside) {
    (c.fillStyle = "#fbf8ef"), c.fillRect(0, 0, w, h), c.save(), c.translate(w * 0.07, w * 0.07), c.beginPath(), c.rect(0, 0, w * 0.86, h * 0.72), c.clip(), inside(w * 0.86, h * 0.72), (c.fillStyle = "rgb(255 220 150 / 0.12)"), c.fillRect(0, 0, w, h), c.restore();
    write(c, note, w / 2, h * 0.9, w * 0.84, h * 0.1, { font: HAND, weight: 700, color: "#33405a", grow: 1 });
  }
  // Áp phích giấy: viền trắng, nếp gấp, bạc màu, mép sờn. name: tên trong PRINTS
  const sheet = (name, { old = 1, edge = 0.03 } = {}) => (c, w, h) => {
    rnd = makeRandom(hash(name));
    const e = Math.min(w, h) * edge;
    (c.fillStyle = "#f5efe0"), c.fillRect(0, 0, w, h), c.save(), c.translate(e, e), c.beginPath(), c.rect(0, 0, w - e * 2, h - e * 2), c.clip(), PRINTS[name](c, w - e * 2, h - e * 2), c.restore();
    if (!old) return;
    crease(c, w, h, w / 2, h * 0.5), (c.fillStyle = `rgb(255 236 196 / ${0.1 * old})`), c.fillRect(0, 0, w, h), weather(c, w, h, 0.5 * old), tear(c, w, h, w * 0.008, old > 1 ? hash(name) % 4 : -1);
    for (const s of [0, 1]) tape(c, s ? w - w * 0.07 : w * 0.07, w * 0.05, w * 0.2, w * 0.06, s ? 0.75 : -0.75);
  };
  return { SANS, SERIF, HAND, write, rows, draw, kindOf, CUT, SHINY, PRINTS, sheet, weather, screw, tear, tape, crease, spot, disc, poly, mix, light };
})();
