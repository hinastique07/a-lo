// Kho đồ vật: lon, chai, hộp, gói có nhãn in riêng, máy tính, đồ treo tường, và các loại vàng mã. Tiệm nào cần thì lấy từ đây.
// Mọi hình in (nhãn, màn hình, mặt đồng hồ...) nằm chung trên một tấm ảnh lớn, nên cả trăm món hàng mà máy chỉ phải vẽ một lần.
// Mỗi món là một danh sách [chất liệu, khối], đáy nằm ở y = 0, mặt trước quay về +z.

const Goods = (() => {
  const { M, dye, softBox } = Scenery, PI = Math.PI, SIDE = 2048;
  const c = Object.assign(document.createElement("canvas"), { width: SIDE, height: SIDE }).getContext("2d");
  const write = Print.write, EMOJI = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
  const dice = makeRandom(88); // dãy số riêng, xếp lại hàng thì cả xóm không bị xáo theo
  let px = 0, py = 0, row = 0;
  // Xin một ô trên tấm ảnh, vẽ vào đó, trả về vị trí để dán lên khối
  function cell(w, h, draw) {
    if (px + w > SIDE) (px = 0), (py += row), (row = 0);
    const x = px, y = py;
    (px += w), (row = Math.max(row, h));
    c.save(), c.beginPath(), c.rect(x, y, w, h), c.clip(), c.translate(x, y), draw(c, w, h), c.restore();
    return { u0: (x + 2) / SIDE, u1: (x + w - 2) / SIDE, v0: 1 - (y + h - 2) / SIDE, v1: 1 - (y + 2) / SIDE };
  }
  const fill = (color, x, y, w, h, r = 0) => ((c.fillStyle = color), c.beginPath(), r ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h), c.fill());
  const icon = (e, x, y, size) => ((c.font = `${size}px ${EMOJI}`), (c.textAlign = "center"), (c.textBaseline = "middle"), (c.fillStyle = "#000000"), c.fillText(e, x, y + size * 0.05));

  // ---------- Màn hình ----------

  const taskbar = (w, h) => (fill("#161b26", 0, h - 20, w, 20), ["#4f9fd0", "#eab63a", "#48a35b", "#d8453f"].forEach((q, i) => fill(q, 8 + i * 18, h - 15, 11, 11, 3)), write(c, "10:10", w - 22, h - 10, 40, 11, { weight: 600 }));
  const win = (x, y, w, h, title, body = "#ffffff") => (fill("rgb(0 0 0 / 0.25)", x + 3, y + 4, w, h, 6), fill(body, x, y, w, h, 6), fill("#2b3242", x, y, w, 18, 5), write(c, title, x + 8, y + 10, w - 60, 11, { weight: 700, align: "left" }), ["#eab63a", "#48a35b", "#d8453f"].forEach((q, i) => fill(q, x + w - 42 + i * 13, y + 5, 8, 8, 4)));
  const bars = (x, y, w, n, color = "#c9d0da", step = 11) => { for (let i = 0; i < n; i++) fill(color, x, y + i * step, w * (0.55 + ((i * 37) % 45) / 100), 5, 2); };
  const SCREENS = {
    ban: cell(384, 256, (_, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#2f6ac0"), g.addColorStop(1, "#6fb6c9"), (c.fillStyle = g), c.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) fill(["#eab63a", "#f3f1ea", "#48a35b", "#d8453f", "#8d5bb0"][i], 12, 12 + i * 40, 22, 20, 5), bars(10, 36 + i * 40, 26, 1, "rgb(255 255 255 / 0.8)"); win(76, 26, 190, 150, "Bài tập nhóm.doc"), bars(90, 58, 160, 9), win(214, 84, 150, 132, "Tin nhắn", "#eef2f7"); [["#ffffff", 224, 110], ["#9fd6ff", 262, 134], ["#ffffff", 224, 158], ["#9fd6ff", 250, 182]].forEach(([q, x, y]) => fill(q, x, y, 92, 17, 8)), taskbar(w, h); }),
    nhay: cell(384, 256, (_, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#4fb0e8"), g.addColorStop(1, "#d6f1ff"), (c.fillStyle = g), c.fillRect(0, 0, w, h); for (const [x, y, r] of [[60, 60, 20], [84, 56, 26], [110, 62, 18], [280, 44, 20], [304, 40, 24]]) (c.fillStyle = "#ffffff"), c.beginPath(), c.arc(x, y, r, 0, 7), c.fill(); fill("#3f9a4a", 0, 196, w, 60), fill("#a8642c", 0, 208, w, 48); for (let i = 0; i < 24; i++) fill("#8a4a1e", (i % 12) * 32 + (i > 11 ? 16 : 0), 212 + Math.floor(i / 12) * 20, 28, 2); [[120, 150], [146, 150], [172, 150], [260, 118], [286, 118]].forEach(([x, y]) => (fill("#d9a441", x, y, 24, 20, 3), write(c, "?", x + 12, y + 11, 20, 16))); for (let i = 0; i < 4; i++) (c.fillStyle = "#ffd45c"), c.beginPath(), c.ellipse(132 + i * 46, 104 - (i % 2) * 14, 7, 9, 0, 0, 7), c.fill(); icon("🐕", 92, 178, 40), write(c, "XU 41   MẠNG 2", 76, 18, 130, 15, { align: "center" }); }),
    dua: cell(384, 256, (_, w, h) => { fill("#3a2a5a", 0, 0, w, h * 0.5), fill("#e8792b", 0, h * 0.38, w, h * 0.14); (c.fillStyle = "#ffd45c"), c.beginPath(), c.arc(w / 2, h * 0.46, 30, 0, 7), c.fill(), fill("#2f6b3a", 0, h * 0.5, w, h * 0.5); (c.fillStyle = "#4a4d55"), c.beginPath(), c.moveTo(w * 0.47, h * 0.5), c.lineTo(w * 0.53, h * 0.5), c.lineTo(w * 1.02, h), c.lineTo(-w * 0.02, h), c.fill(); for (let i = 0; i < 6; i++) { const t = (i / 6) ** 1.7; fill("#f3f1ea", w / 2 - 2 - t * 5, h * (0.52 + t * 0.48), 4 + t * 10, 4 + t * 16); } icon("🏎️", w * 0.5, h * 0.82, 64), write(c, "VÒNG 2/3", 48, 20, 90, 17), write(c, "88", w - 44, h - 28, 60, 36), write(c, "km/h", w - 44, h - 10, 50, 11); }),
    quay: cell(384, 256, (_, w, h) => { fill("#f2f4f6", 0, 0, w, h), fill("#1f4f96", 0, 0, w, 32), write(c, "BÁN HÀNG", 12, 17, 200, 17, { align: "left" }); ["#f0b93a", "#e0762f", "#48a35b", "#4f9fd0", "#d96aa6", "#8d5bb0", "#c2353c", "#59b7a5", "#a8642c"].forEach((q, i) => (fill(q, 12 + (i % 3) * 76, 44 + Math.floor(i / 3) * 66, 68, 58, 7), bars(20 + (i % 3) * 76, 88 + Math.floor(i / 3) * 66, 50, 1, "rgb(255 255 255 / 0.85)"))); fill("#ffffff", 244, 44, 128, 150, 6), bars(254, 58, 76, 8, "#9aa5b4", 15), bars(344, 58, 20, 8, "#5a6575", 15), fill("#2f8f55", 244, 202, 128, 40, 7), write(c, "THU TIỀN", 308, 223, 110, 18); }),
    don: cell(384, 256, (_, w, h) => { fill("#e9efe9", 0, 0, w, h), fill("#1f5a3a", 0, 0, w, 36), write(c, "TIẾP NHẬN TIN BÁO", 14, 19, 300, 17, { align: "left" }); ["Họ tên", "Số lạ gọi tới", "Giả làm ai", "Đòi bao nhiêu"].forEach((t, i) => (write(c, t, 16, 58 + i * 40, 120, 13, { align: "left", color: "#2b3a30", weight: 700 }), fill("#ffffff", 140, 46 + i * 40, 226, 25, 4), bars(148, 56 + i * 40, 150, 1, "#8a9a90"))), fill("#c2353c", 236, 212, 130, 30, 6), write(c, "LƯU HỒ SƠ", 301, 228, 110, 14); }),
    kien: cell(320, 200, (_, w, h) => { fill("#eef2f6", 0, 0, w, h), fill("#d8352b", 0, 0, w, 28), write(c, "KIỆN HÀNG HÔM NAY", 12, 15, 220, 15, { color: "#ffffff", align: "left" }); [["Hẻm 417", "#48a35b", "Đã giao"], ["Chợ", "#eab63a", "Đang đi"], ["Bờ Bắc", "#eab63a", "Đang đi"], ["Trường", "#48a35b", "Đã giao"], ["Mèo nằm", "#d8453f", "Kẹt"]].forEach(([a, q, b], i) => { const y = 36 + i * 28; fill("#ffffff", 10, y, w - 20, 23, 4), fill("#c89b62", 17, y + 5, 14, 13, 2), write(c, a, 40, y + 12, 90, 13, { color: "#25272a", align: "left" }), fill("#c9d0da", 136, y + 9, 60, 5, 2), fill(q, w - 92, y + 4, 74, 15, 7), write(c, b, w - 55, y + 12, 66, 11, { color: "#ffffff" }); }), taskbar(w, h); }),
    phim: cell(384, 256, (_, w, h) => { fill("#0d0f16", 0, 0, w, h); const g = c.createRadialGradient(w / 2, 100, 10, w / 2, 100, 170); g.addColorStop(0, "#f2c179"), g.addColorStop(1, "#27314a"), (c.fillStyle = g), c.fillRect(0, 16, w, 190); icon("🌅", w / 2, 100, 110), write(c, "Tập 417: Ai cũng khóc", w / 2, 190, 300, 16, { weight: 700, edge: "#000000" }), fill("#3a4152", 20, 222, w - 40, 6, 3), fill("#d8453f", 20, 222, 190, 6, 3), fill("#ffffff", 204, 218, 14, 14, 7); }),
    in: cell(384, 256, (_, w, h) => { fill("#aab4c2", 0, 0, w, h), fill("#2b3242", 0, 0, w, 30), write(c, "Luận văn bản cuối (9).pdf", 12, 16, 300, 14, { align: "left", weight: 700 }); for (const x of [70, 204]) fill("#ffffff", x, 44, 114, 158, 2), fill("#2b3242", x + 20, 58, 74, 7, 2), bars(x + 12, 76, 90, 10, "#b8c0cc"); fill("#2f78c4", 128, 212, 128, 32, 7), write(c, "IN 2 MẶT", 192, 229, 110, 15); }),
    so: cell(256, 212, (_, w, h) => { fill("#eef4fb", 0, 0, w, h), fill("#1f4f96", 0, 0, w, 46), write(c, "MỜI BẤM SỐ", w / 2, 25, w * 0.86, 27), write(c, "417", w / 2, 104, w * 0.8, 78, { color: "#c2242c" }), write(c, "trước bạn: 0 người", w / 2, 160, w * 0.84, 20, { color: "#3a4a5a", weight: 700 }), fill("#48a35b", 24, 178, w - 48, 24, 12); }),
    khoa: cell(384, 256, (_, w, h) => { fill("#1b2233", 0, 0, w, h); for (let i = 0; i < 9; i++) (c.fillStyle = `hsl(${205 + i * 6} 55% ${24 + i * 3}%)`), c.beginPath(), c.arc(w * 0.7, h * 1.1, 250 - i * 26, 0, 7), c.fill(); write(c, "10:10", w / 2, h * 0.36, 200, 58, { weight: 300 }), write(c, "Bấm phím bất kỳ", w / 2, h * 0.62, 200, 16, { weight: 600 }); }),
  };

  // ---------- Nhãn hàng. Tên toàn đồ bịa ----------

  const label = ([name, sub, bg, hot, fg, e]) => cell(256, 256, (_, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, bg), g.addColorStop(1, `color-mix(in srgb, ${bg}, #000000 22%)`), (c.fillStyle = g), c.fillRect(0, 0, w, h);
    (c.fillStyle = hot), c.beginPath(), c.moveTo(0, h * 0.52), c.bezierCurveTo(w * 0.3, h * 0.36, w * 0.6, h * 0.66, w, h * 0.44), c.lineTo(w, h * 0.54), c.bezierCurveTo(w * 0.6, h * 0.76, w * 0.3, h * 0.46, 0, h * 0.64), c.fill();
    (c.fillStyle = "rgb(255 255 255 / 0.9)"), c.beginPath(), c.arc(w / 2, h * 0.6, w * 0.19, 0, 7), c.fill(), (c.strokeStyle = hot), (c.lineWidth = 5), c.stroke();
    icon(e, w / 2, h * 0.6, w * 0.26);
    const words = name.split(" "), half = words.length > 2 ? Math.ceil(words.length / 2) : words.length > 1 && name.length > 8 ? 1 : words.length;
    const lines = [words.slice(0, half).join(" "), words.slice(half).join(" ")].filter(Boolean), size = lines.length > 1 ? 42 : 56;
    lines.forEach((t, i) => write(c, t, w / 2, h * (lines.length > 1 ? 0.13 + i * 0.17 : 0.21), w * 0.84, size, { color: fg, edge: fg === "#ffffff" ? "rgb(0 0 0 / 0.35)" : undefined }));
    fill(hot, w * 0.16, h * 0.845, w * 0.68, 26, 13), write(c, sub, w / 2, h * 0.9, w * 0.6, 17, { color: fg === "#ffffff" || fg === "#fff1c9" ? "#2b1c14" : "#ffffff", weight: 800 });
    for (let i = 0; i < 11; i++) fill("#1c1e22", 8 + i * 3, h - 24, 1 + (i % 3) * 0.7, 18); // mã vạch
  });
  const FOOD = 22; // bấy nhiêu món đầu là đồ ăn đồ dùng, sau đó là thuốc, chỉ nhà thuốc với phòng khám mới bày
  const ITEMS = [
    ["lon", ["BÒ NGỦ", "Tăng lực từ từ", "#2447a5", "#f0b93a", "#ffffff", "🐂"]], ["lon", ["CHANH CHẢNH", "Soda chanh", "#3f9a4a", "#f6ef6a", "#ffffff", "🍋"]], ["lon", ["CAM 417", "Cam có ga", "#e0702a", "#ffe08a", "#ffffff", "🍊"]],
    ["lon", ["DỪA TƯƠI", "Nước dừa lon", "#dcefd8", "#2f8f55", "#1f5a35", "🥥"]], ["lon", ["TRÀ ĐÀO", "Ít ngọt", "#f3b6a0", "#c2353c", "#7a1f24", "🍑"]], ["lon", ["CÀ PHÊ LON", "Đen đậm", "#2b1c16", "#d9a441", "#fff1c9", "☕"]],
    ["chai", ["NƯỚC MẮM NGOẠI", "40 độ đạm", "#8a2a1f", "#f0b93a", "#fff1c9", "🐟"], "#5a2412", "#c2353c"], ["chai", ["TƯƠNG ỚT", "Cay muốn khóc", "#f6e3b0", "#c2242c", "#a31d24", "🌶️"], "#c8281f", "#2f8f55"], ["chai", ["NƯỚC SUỐI", "Nhạt mà thiệt", "#dff1fb", "#2f78c4", "#1f4f96", "💧"], "#bfe3f4", "#2f78c4"], ["chai", ["DẦU PHỘNG", "Ép nguyên chất", "#f6d77a", "#a8642c", "#5a2a14", "🥜"], "#e6b23c", "#eab63a"], ["chai", ["RỬA CHÉN", "Hương chanh", "#e9f6c8", "#2f8f55", "#1f5a35", "🍋"], "#9fd35c", "#f3f1ea"],
    ["hop", ["MÌ HAI TÔM", "Tôm vẽ trên gói", "#d93f2a", "#ffd45c", "#ffffff", "🦐"]], ["sua", ["SỮA BÒ VUI", "Có đường", "#e6f2fb", "#2f78c4", "#1f4f96", "🐄"]], ["hop", ["BÁNH QUY BƠ", "Giòn tan", "#7a3b2a", "#f0c36a", "#fff1c9", "🍪"]], ["hop", ["TRÀ LÀI", "100 gói", "#2f6b52", "#e8dfb0", "#ffffff", "🍵"]], ["hop", ["BỘT GIẶT", "Trắng bóc", "#3f86d0", "#ffd45c", "#ffffff", "👕"]], ["hop", ["NGŨ CỐC", "Ăn sáng cho lẹ", "#f0b93a", "#c2353c", "#7a1f24", "🌾"]],
    ["goi", ["BIM BIM CUA", "Có mùi cua", "#e0563a", "#ffe08a", "#ffffff", "🦀"]], ["goi", ["KHOAI LÁT", "Nửa gói là gió", "#f3c53c", "#c2353c", "#7a1f24", "🥔"]], ["goi", ["KẸO DẺO", "Đủ màu", "#d96aa6", "#fff1c9", "#ffffff", "🍬"]], ["goi", ["ĐẬU RANG", "Muối ớt", "#6d8f3a", "#ffe08a", "#ffffff", "🌰"]], ["goi", ["RONG BIỂN", "Cuộn giòn", "#1f5a4a", "#9fe0c0", "#ffffff", "🌊"]],
    ["thuoc", ["HẠ SỐT", "Viên sủi", "#e6f2fb", "#e0563a", "#1f4f96", "🌡️"]], ["thuoc", ["ĐAU ĐẦU", "Vì bài tập", "#fff3cf", "#2f8f6b", "#1f5a3a", "🤕"]], ["thuoc", ["VITAMIN C", "Chua lè", "#f08a2c", "#ffe08a", "#ffffff", "🍊"]], ["thuoc", ["BĂNG CÁ NHÂN", "Dán là hết khóc", "#fbd9e6", "#c2353c", "#7a1f4a", "🩹"]], ["siro", ["SIRO HO", "Vị dâu", "#f3d9e0", "#a8344a", "#7a1f24", "🍓"], "#5a2a1c", "#f3f1ea"], ["siro", ["DẦU GIÓ", "Mùi của ngoại", "#dff0d8", "#2f8f55", "#1f5a35", "🌿"], "#2f6b3a", "#eab63a"],
  ].map(([form, look, body, cap]) => ({ form, color: look[2], body, cap, art: label(look) }));

  // ---------- Vàng mã, đồ giấy, đồ treo tường ----------

  const ART = {
    // Giấy vàng: nền vàng chanh, ô lá kim ở giữa, dấu son
    vang: cell(256, 256, (_, w, h) => { fill("#ecd58a", 0, 0, w, h); for (let i = 0; i < 90; i++) fill(`rgb(150 110 40 / ${0.04 + (i % 5) * 0.02})`, (i * 53) % w, (i * 97) % h, 20 + (i % 4) * 14, 1.5); const g = c.createLinearGradient(50, 50, 200, 200); g.addColorStop(0, "#f7d36a"), g.addColorStop(0.45, "#fff1b0"), g.addColorStop(0.55, "#d79b2a"), g.addColorStop(1, "#f0c050"), (c.fillStyle = g), c.fillRect(54, 54, 148, 148); (c.strokeStyle = "#c22a22"), (c.lineWidth = 7), c.strokeRect(20, 20, w - 40, h - 40); (c.lineWidth = 2.5), c.strokeRect(32, 32, w - 64, h - 64); (c.lineWidth = 6), c.beginPath(), c.arc(128, 128, 44, 0, 7), c.stroke(), write(c, "LỘC", 128, 130, 76, 42, { color: "#c22a22", font: Print.SERIF }); }),
    ao: cell(256, 256, (_, w, h) => { fill("#fbf3df", 0, 0, w, h), (c.strokeStyle = "#c2353c"), (c.lineWidth = 8), c.strokeRect(8, 8, w - 16, h - 16); (c.fillStyle = "#2b4f96"), c.beginPath(), [[96, 52], [60, 68], [38, 122], [62, 132], [76, 106], [76, 184], [180, 184], [180, 106], [194, 132], [218, 122], [196, 68], [160, 52], [128, 84]].forEach(([x, y]) => c.lineTo(x, y)), c.fill(); fill("#ffffff", 122, 84, 12, 24), fill("#c2353c", 124, 86, 8, 52, 3); for (let i = 0; i < 3; i++) fill("#eab63a", 142, 112 + i * 22, 8, 8, 4); write(c, "BỘ VEST GIẤY", 128, 212, 220, 26, { color: "#a31d24" }), write(c, "Mặc một lần", 128, 236, 200, 15, { color: "#5a2a14", weight: 700 }); }),
    dep: cell(256, 256, (_, w, h) => { fill("#fbf3df", 0, 0, w, h), (c.strokeStyle = "#2f8f55"), (c.lineWidth = 8), c.strokeRect(8, 8, w - 16, h - 16), icon("👒", 84, 80, 78), icon("👞", 178, 86, 74), icon("⌚", 84, 156, 56), icon("👓", 172, 156, 64), write(c, "ĐỦ BỘ ĐI CHƠI", 128, 212, 220, 26, { color: "#1f5a35" }), write(c, "Giấy thiệt, đồ giả", 128, 236, 200, 15, { color: "#5a2a14", weight: 700 }); }),
    may: cell(128, 256, (_, w, h) => { fill("#14161f", 0, 0, w, h), fill("#2f6ac0", 10, 22, w - 20, 168, 8); for (let i = 0; i < 9; i++) fill(["#eab63a", "#48a35b", "#d8453f", "#f3f1ea", "#8d5bb0"][i % 5], 22 + (i % 3) * 30, 62 + Math.floor(i / 3) * 34, 22, 22, 6); write(c, "10:10", 64, 42, 90, 20), write(c, "ĐIỆN THOẠI GIẤY", 64, 212, 112, 17, { color: "#ffe08a" }), write(c, "Sóng dưới đó khỏe lắm", 64, 236, 116, 11, { weight: 700 }); }),
    nhang: cell(128, 256, (_, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#8f1a1d"), g.addColorStop(0.5, "#d2352f"), g.addColorStop(1, "#8f1a1d"), (c.fillStyle = g), c.fillRect(0, 0, w, h); (c.strokeStyle = "#f0c050"), (c.lineWidth = 5), c.strokeRect(10, 10, w - 20, h - 20); icon("🐉", 64, 76, 70), write(c, "NHANG", 64, 142, 100, 34, { color: "#ffe08a", font: Print.SERIF }), write(c, "QUẾ", 64, 180, 90, 34, { color: "#ffe08a", font: Print.SERIF }), write(c, "Thơm cả hẻm", 64, 220, 100, 15, { color: "#fff1c9", weight: 700 }); }),
    nha: cell(256, 256, (_, w, h) => { fill("#f7dfb8", 0, 0, w, h), fill("#c2353c", 0, 0, w, 16), fill("#c2353c", 0, 118, w, 12), fill("#a8642c", 0, 238, w, 18); for (const [x, y] of [[26, 34], [96, 34], [166, 34], [26, 148], [166, 148]]) fill("#ffffff", x - 5, y - 5, 74, 74), fill("#4f9fd0", x, y, 64, 64), fill("#ffffff", x + 29, y, 6, 64), fill("#ffffff", x, y + 29, 64, 6); fill("#7a3b2a", 100, 142, 56, 96, 4), fill("#eab63a", 142, 190, 7, 7, 4), write(c, "PHÚC", 128, 124, 90, 12, { color: "#ffe08a" }); }),
    dongho: cell(256, 256, (_, w, h) => { fill("#fbf9f1", 0, 0, w, h); for (let i = 0; i < 60; i++) { const a = (i * PI) / 30, r = i % 5 ? 116 : 108; (c.strokeStyle = "#25272a"), (c.lineWidth = i % 5 ? 2 : 5), c.beginPath(), c.moveTo(128 + Math.sin(a) * r, 128 - Math.cos(a) * r), c.lineTo(128 + Math.sin(a) * 121, 128 - Math.cos(a) * 121), c.stroke(); } for (let i = 1; i <= 12; i++) write(c, String(i), 128 + Math.sin((i * PI) / 6) * 90, 129 - Math.cos((i * PI) / 6) * 90, 40, 27, { color: "#25272a", weight: 700 }); for (const [a, r, t, q] of [[-PI / 3 + 0.09, 52, 9, "#25272a"], [PI / 3, 82, 6, "#25272a"], [3.5, 92, 2, "#c2353c"]]) (c.strokeStyle = q), (c.lineWidth = t), (c.lineCap = "round"), c.beginPath(), c.moveTo(128, 128), c.lineTo(128 + Math.sin(a) * r, 128 - Math.cos(a) * r), c.stroke(); fill("#c2353c", 121, 121, 14, 14, 7); }),
    lich: cell(256, 256, (_, w, h) => { fill("#fffdf6", 0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, "#f5a45c"), g.addColorStop(1, "#ffe2a8"), (c.fillStyle = g), c.fillRect(0, 0, w, 120); (c.fillStyle = "#2f6b52"), c.beginPath(), c.moveTo(0, 120), c.lineTo(0, 88), c.quadraticCurveTo(60, 56, 120, 90), c.quadraticCurveTo(190, 50, 256, 84), c.lineTo(256, 120), c.fill(), icon("🛶", 168, 104, 34); write(c, "MỖI NGÀY MỘT TRANG", 128, 24, 230, 17); for (let i = 0; i < 35; i++) { const x = 26 + (i % 7) * 34, y = 146 + Math.floor(i / 7) * 22; if (i < 31) write(c, String(i + 1), x, y, 26, 15, { color: i % 7 === 6 ? "#c2353c" : "#25272a", weight: 700 }); } (c.strokeStyle = "#c2353c"), (c.lineWidth = 3), c.beginPath(), c.arc(26 + 34 * 2, 168, 12, 0, 7), c.stroke(); }),
    gay: ["#8a2a2a", "#1f4f6b", "#2f5a3a", "#5a3a6b", "#c98a3a", "#2b2d33", "#b8583a", "#e8dfc8"].map((q, i) => cell(64, 256, (_, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, `color-mix(in srgb, ${q}, #000000 30%)`), g.addColorStop(0.5, q), g.addColorStop(1, `color-mix(in srgb, ${q}, #000000 30%)`), (c.fillStyle = g), c.fillRect(0, 0, w, h); const gold = i === 7 ? "#8a2a2a" : "#f0d48a"; for (const y of [16, 22, 226, 234]) fill(gold, 0, y, w, 3); c.save(), c.translate(w / 2, 118), c.rotate(PI / 2), write(c, ["VĂN HỌC", "TOÁN 1", "NẤU ĂN", "THƠ TÌNH", "DU KÝ", "VẬT LÝ", "TRINH THÁM", "TỪ ĐIỂN"][i], 0, 0, 170, 32, { color: gold, font: i % 2 ? Print.SANS : Print.SERIF }), c.restore(); })),
    bangkhen: cell(256, 192, (_, w, h) => { fill("#fdf6df", 0, 0, w, h), (c.strokeStyle = "#c98a2a"), (c.lineWidth = 9), c.strokeRect(10, 10, w - 20, h - 20), (c.lineWidth = 2), c.strokeRect(20, 20, w - 40, h - 40); write(c, "GIẤY KHEN", 128, 54, 190, 32, { color: "#a31d24", font: Print.SERIF }), write(c, "Tiệm không thối tiền thiếu", 128, 88, 200, 16, { color: "#2b2d30", weight: 700 }), bars(64, 108, 128, 3, "#c9bfa4"); (c.fillStyle = "#c2353c"), c.beginPath(), c.arc(196, 150, 19, 0, 7), c.fill(), write(c, "✓", 196, 151, 30, 24), (c.strokeStyle = "#2f4f96"), (c.lineWidth = 2.5), c.beginPath(), c.moveTo(40, 158), c.bezierCurveTo(62, 128, 66, 176, 84, 150), c.bezierCurveTo(94, 136, 96, 166, 112, 152), c.stroke(); }),
    phim: cell(384, 128, (_, w, h) => { fill("#1c1e24", 0, 0, w, h); const rows = ["1234567890-=", "QWERTYUIOP[]", "ASDFGHJKL;'", "ZXCVBNM,./"]; rows.forEach((r, j) => [...r].forEach((ch, i) => (fill("#3a3e48", 22 + i * 29 + j * 8, 6 + j * 25, 25, 21, 4), write(c, ch, 34 + i * 29 + j * 8, 17 + j * 25, 20, 13, { weight: 600 })))); fill("#3a3e48", 110, 106, 150, 18, 4); for (const x of [22, 52, 82, 266, 296, 326]) fill("#3a3e48", x, 106, 25, 18, 4); }),
    tien: [["#3f8f6a", "500.000"], ["#b8586a", "200.000"]].map(([q, t], i) => cell(256, 128, (_, w, h) => { fill("#f3ecd2", 0, 0, w, h), fill(q, 8, 8, w - 16, h - 16, 6), fill("#f3ecd2", 18, 18, w - 36, h - 36, 4); for (let k = 0; k < 9; k++) (c.strokeStyle = `color-mix(in srgb, ${q}, transparent 55%)`), (c.lineWidth = 2), c.beginPath(), c.arc(70, 64, 8 + k * 5, 0, 7), c.stroke(); icon(i ? "🐢" : "🏯", 70, 64, 44), write(c, t, 172, 50, 120, 28, { color: q }), write(c, "CHỈ XÀI Ở DƯỚI ĐÓ", 172, 82, 124, 12, { color: "#5a2a14", weight: 800 }); })),
    canh: cell(128, 128, (_, w, h) => { fill("#dccf9c", 0, 0, w, h); for (let y = 0; y < h; y += 3) fill(y % 9 ? "#efe3b4" : "#c2922e", 0, y, w, 1.6); }), // cạnh một xấp giấy nhìn ngang
    o: cell(128, 128, (_, w, h) => { fill("#f4f2ea", 0, 0, w, h, 10); for (const y of [36, 92]) { fill("#dedbd0", 22, y - 24, 84, 48, 12); for (const x of [48, 80]) fill("#25272a", x - 5, y - 9, 10, 18, 5); } }),
    chua: cell(128, 128, (_, w, h) => { fill("#f3f1ea", 0, 0, w, h), fill("#c2242c", 0, 0, w, 30), write(c, "CHỮA CHÁY", 64, 16, 118, 18), icon("🔥", 36, 72, 42), icon("👉", 90, 72, 36), write(c, "Rút chốt, bóp cò", 64, 112, 118, 14, { color: "#25272a", weight: 700 }); }),
    gia: ["5K", "10K", "15K", "20K", "25K", "50K"].map((t, i) => cell(64, 48, (_, w, h) => { fill(i % 2 ? "#ffe36a" : "#fffdf2", 0, 0, w, h), fill("#c2242c", 0, 0, w, 11), write(c, t, w / 2, 31, 56, 27, { color: "#c2242c" }); })),
    giay: cell(192, 128, (_, w, h) => { fill("#fffdf5", 0, 0, w, h); for (let i = 0; i < 7; i++) fill("#a9c6e0", 0, 22 + i * 15, w, 1.5); (c.strokeStyle = "#2f4f96"), (c.lineWidth = 2); for (let i = 0; i < 5; i++) { c.beginPath(); for (let x = 12; x < 110 + ((i * 31) % 60); x += 3) c.lineTo(x, 18 + i * 15 + Math.sin(x * 0.9 + i) * 3.5); c.stroke(); } }),
    nhan: cell(192, 128, (_, w, h) => { fill("#ffffff", 0, 0, w, h), fill("#d8352b", 0, 0, w, 20), write(c, "KIỆN HÀNG", 8, 11, 120, 14, { color: "#ffffff", align: "left" }); for (let i = 0, x = 8; x < 112; i++) { const b = 2 + ((i * 7) % 3); i % 2 || fill("#16181d", x, 28, b, 34), (x += b); } for (let i = 0; i < 49; i++) (i * 5 + (i >> 2)) % 3 && fill("#16181d", 130 + (i % 7) * 7, 28 + Math.floor(i / 7) * 7, 7, 7); for (let i = 0; i < 4; i++) fill("#8b919c", 8, 72 + i * 12, [104, 88, 96, 60][i], 5), fill("#8b919c", 130, 88 + i * 9, 48, 3); }),
    nhetay: cell(96, 96, (_, w, h) => { fill("#d8352b", 0, 0, w, h), fill("#ffffff", 7, 7, w - 14, h - 32), icon("🥚", w / 2, 36, 42), write(c, "NHẸ TAY", w / 2, h - 13, w - 10, 17, { color: "#ffffff" }); }),
  };
  if (py + row > SIDE) console.warn("Tấm ảnh nhãn hàng đã đầy", py + row);

  const map = new THREE.CanvasTexture(c.canvas);
  (map.colorSpace = THREE.SRGBColorSpace), (map.anisotropy = 8);
  const PAPER = dye(new THREE.MeshStandardMaterial({ map, roughness: 0.72, vertexColors: true })), SLICK = dye(new THREE.MeshStandardMaterial({ map, roughness: 0.26, metalness: 0.05, envMapIntensity: 0.8, vertexColors: true })), LIT = dye(new THREE.MeshBasicMaterial({ map, vertexColors: true }));

  // ---------- Đồ nghề nặn ----------

  // Dán một ô ảnh lên khối: uv từ 0 tới 1 co lại cho vừa ô đó
  function stick(g, { u0, u1, v0, v1 }) {
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
    return g;
  }
  const plane = (art, w, h) => stick(new THREE.PlaneGeometry(w, h), art);
  const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
  const soft = (w, h, d, x = 0, y = 0, z = 0) => softBox(w, h, d).translate(x, y + h / 2, z);
  const cyl = (r2, r1, h, x = 0, y = 0, z = 0, n = 18, open = false) => new THREE.CylinderGeometry(r2, r1, h, n, 1, open).translate(x, y + h / 2, z);
  const lathe = (pts, n = 16) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
  const pipe = (pts, r, n = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), pts.length * 5, r, n);
  const ring = (r, t, arc = PI * 2, n = 20) => new THREE.TorusGeometry(r, t, 6, n, arc);
  // Nhãn quấn quanh thân tròn: in hai lần, mặt trước và mặt sau
  const wrap = (art, r, y, h, n = 9, r2 = r) => [-PI / 2, PI / 2].map((from) => stick(new THREE.CylinderGeometry(r2, r, h, n, 1, true, from, PI), art).translate(0, y + h / 2, 0));
  const g = (color) => dye("gloss", color), f = (color) => dye("cloth", color), m = (color) => dye("matte", color);

  const RED = g("#c2353c"), GOLD = g("#d9a441");

  // ---------- Món hàng ----------

  const FORM = {
    // Hộp thuốc nằm ngang, và chai siro vai tròn nắp vặn
    thuoc({ art, color }, k) {
      const w = 0.12 * k, h = 0.1 * k, d = 0.045 * k;
      return [[m(color), box(w, h, d)], [PAPER, plane(art, w - 0.002, h - 0.002).translate(0, h / 2, d / 2 + 0.0008)], [M.trang, box(w * 0.3, 0.0012, d * 0.9, w * 0.2, h, 0)]];
    },
    siro({ art, body, cap }, k) {
      const r = 0.03 * k, h = 0.15 * k;
      return [[g(body), lathe([[0, 0.002], [r * 0.92, 0], [r, h * 0.05], [r, h * 0.62], [r * 0.8, h * 0.74], [r * 0.45, h * 0.8]], 16)], ...wrap(art, r * 1.02, h * 0.12, h * 0.44).map((q) => [PAPER, q]), [g(cap), cyl(r * 0.56, r * 0.56, h * 0.2, 0, h * 0.8, 0, 14)]];
    },
    // Lon nhôm: cổ thắt, vành nắp, mặt nắp lõm, khoen giật
    lon({ art }, k, near) {
      const r = 0.034 * k, h = 0.126 * k;
      const out = [[M.inox, lathe([[r * 0.72, 0.003], [r * 0.8, 0], [r, h * 0.07]], 18)], [M.inox, lathe([[r, h * 0.89], [r * 0.84, h * 0.965], [r * 0.88, h * 0.985], [r * 0.86, h], [r * 0.8, h * 0.985], [r * 0.76, h * 0.965], [0, h * 0.965]], 18)], ...wrap(art, r, h * 0.07, h * 0.82, 9).map((q) => [SLICK, q])];
      if (near) out.push([M.inox, ring(r * 0.24, r * 0.07, PI * 2, 12).rotateX(PI / 2).translate(0, h * 0.985, r * 0.16)], [M.inox, box(r * 0.3, r * 0.06, r * 0.5, 0, h * 0.972, -r * 0.2)], [M.than ?? M.den, new THREE.CircleGeometry(r * 0.3, 12).rotateX(-PI / 2).scale(1, 1, 0.8).translate(0, h * 0.967, r * 0.42)]);
      return out;
    },
    chai({ art, body, cap }, k) {
      const r = 0.038 * k, h = 0.27 * k;
      return [[g(body), lathe([[0, 0.002], [r * 0.9, 0], [r, h * 0.03], [r, h * 0.6], [r * 0.86, h * 0.69], [r * 0.42, h * 0.8], [r * 0.38, h * 0.92]], 16)], ...wrap(art, r * 1.02, h * 0.14, h * 0.4).map((q) => [PAPER, q]), [g(cap), lathe([[r * 0.44, h * 0.87], [r * 0.48, h * 0.88], [r * 0.48, h * 0.98], [r * 0.42, h], [0, h]], 14)], [g(cap), cyl(r * 0.46, r * 0.46, h * 0.012, 0, h * 0.845, 0, 14, true)]];
    },
    hop({ art, color }, k) {
      const w = 0.15 * k, h = 0.19 * k, d = 0.062 * k;
      return [[m(color), box(w, h, d)], [PAPER, plane(art, w - 0.002, h - 0.002).translate(0, h / 2, d / 2 + 0.0008)], [PAPER, plane(art, d - 0.002, h - 0.002).rotateY(PI / 2).translate(w / 2 + 0.0008, h / 2, 0)], [PAPER, plane(art, d - 0.002, h - 0.002).rotateY(-PI / 2).translate(-w / 2 - 0.0008, h / 2, 0)], [M.trang, box(w * 0.5, 0.0012, d * 0.3, 0, h, 0)]];
    },
    // Hộp sữa: nóc gấp hình mái nhà, nắp vặn
    sua({ art, color }, k) {
      const w = 0.078 * k, h = 0.185 * k, roof = new THREE.CylinderGeometry(0.001, w * 0.707, w * 0.5, 4, 1).rotateY(PI / 4).scale(1, 1, 1).translate(0, h + w * 0.25, 0);
      return [[m(color), box(w, h, w)], ...[0, 1, 2, 3].map((i) => [PAPER, plane(art, w - 0.002, h - 0.002).translate(0, h / 2, w / 2 + 0.0008).rotateY((i * PI) / 2)]), [m(color), roof], [M.trang, box(w, 0.026 * k, 0.006, 0, h + w * 0.36, 0)], [g("#c2353c"), cyl(0.013 * k, 0.013 * k, 0.014 * k, 0, h + w * 0.2, w * 0.28, 12)]];
    },
    // Gói bánh: bụng căng gió, hai mép hàn răng cưa
    goi({ art, color }, k) {
      const w = 0.165 * k, h = 0.23 * k, face = (way) => {
        const q = new THREE.PlaneGeometry(1, 1, 6, 8), p = q.attributes.position;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, y = p.getY(i) * 2, puff = Math.max(0, 1 - y * y * y * y) ** 0.6 * Math.max(0, 1 - x * x) ** 0.55; p.setXYZ(i, (x * w * (1 - 0.06 * puff)) / 2, ((y + 1) * h) / 2, puff * 0.034 * k + Math.sin(y * 9 + x * 3) * 0.0016 * puff); }
        return q.computeVertexNormals(), stick(way ? q.rotateY(PI) : q, art);
      };
      return [[SLICK, face(0)], [SLICK, face(1)], ...[0.004, h - 0.012].map((y) => [g(color), box(w, 0.011, 0.004, 0, y, 0)])];
    },
  };
  const SIZE = { lon: [0.074, 0.126], chai: [0.084, 0.27], hop: [0.158, 0.19], sua: [0.086, 0.225], goi: [0.172, 0.23], thuoc: [0.126, 0.1], siro: [0.066, 0.15] }; // bề ngang, bề cao
  // Một món theo số thứ tự, cao nhất là high. near: đứng sát mặt người chơi nên nặn thêm chi tiết
  function item(i, high = 1, near = false) {
    const it = ITEMS[i >= FOOD && i < ITEMS.length ? i : ((i % FOOD) + FOOD) % FOOD], [w, h] = SIZE[it.form], k = Math.min(1.25, high / h);
    return { parts: FORM[it.form](it, k, near), wide: w * k, form: it.form };
  }
  const only = (...forms) => ITEMS.map((it, i) => i).filter((i) => forms.includes(ITEMS[i].form));

  // ---------- Đặt món vào khung nhà F ----------

  // u, y, d là chỗ đặt, ry là xoay quanh trục đứng
  const put = (F, parts, u, y, d, ry = 0) => parts.forEach(([mat, q]) => F.add(mat, q, u, y, d, 0, ry, 0));
  // ---------- Kiện hàng ----------

  // Thùng giấy: băng keo dán dọc, nhãn mã vạch, tem nhẹ tay hoặc mũi tên in đỏ
  const sticker = (w, x, y, z) => [PAPER, plane(ART.nhan, w, w * 0.66).translate(x, y, z)];
  const carton = (w, h, d, k) => [
    [m(["#c89b62", "#b98a52", "#d3aa72", "#a97b48"][k % 4]), box(w, h, d)], [m("#e3cb97"), box(0.055, h + 0.003, d + 0.004)], [m("#7a5630"), box(w - 0.01, 0.002, 0.005, 0, h + 0.0015, 0)],
    sticker(Math.min(0.15, w * 0.42), w * 0.26, h * 0.6, d / 2 + 0.003),
    ...[PI / 2, -PI / 2, PI].map((a, i) => { const [mat, q] = sticker(0.12, d * (i < 2 ? 0.18 : 0), h * 0.6, (i < 2 ? w : d) / 2 + 0.003); return [mat, q.rotateY(a)]; }),
    ...(k % 3 ? [[RED, box(0.01, h * 0.28, 0.002, -w * 0.32, h * 0.3, d / 2)], [RED, box(0.034, 0.01, 0.002, -w * 0.32, h * 0.55, d / 2)]] : [[PAPER, plane(ART.nhetay, 0.085, 0.085).translate(-w * 0.3, h * 0.58, d / 2 + 0.003)]]),
  ];
  // Sáu kiểu kiện: thùng giấy, chồng túi ni lông, hộp nắp màu, bó ống tranh, thùng xốp, phong bì dựng. Trả về cả cỡ để xếp cho khít
  function parcel(k) {
    const kind = [0, 1, 0, 2, 0, 3, 1, 0, 4, 0, 5, 2, 0][k % 13], q = ["#3f8f8a", "#5b6470", "#eab63a", "#eceff1", "#d8603f", "#4f7fb8"];
    if (kind === 0) { const w = 0.3 + ((k * 5) % 4) * 0.06, h = 0.2 + ((k * 7) % 4) * 0.055; return { w, h, parts: carton(w, h, 0.36, k) }; }
    if (kind === 1) return { w: 0.38, h: 0.3, parts: [0, 1, 2].flatMap((i) => [[g(q[(k + i * 2) % 6]), soft(0.37 - i * 0.03, 0.1, 0.34, (i % 2) * 0.014, i * 0.097, 0)], [g(q[(k + i * 2) % 6]), box(0.34 - i * 0.03, 0.006, 0.38, (i % 2) * 0.014, 0.046 + i * 0.097, 0)], sticker(0.11, 0.06 - i * 0.07, 0.056 + i * 0.097, 0.192)]) };
    if (kind === 2) return { w: 0.34, h: 0.24, parts: [[M.trang, box(0.32, 0.17, 0.34)], [g(q[k % 6]), box(0.335, 0.075, 0.355, 0, 0.165, 0)], sticker(0.12, 0.06, 0.085, 0.172)] };
    if (kind === 3) return { w: 0.26, h: 0.22, parts: [[-0.065, 0.06], [0.065, 0.06], [0, 0.17]].flatMap(([x, y], i) => [[m("#b98a52"), cyl(0.056, 0.056, 0.42, 0, -0.21, 0, 16).rotateX(PI / 2).translate(x, y, 0)], [g(q[(k + i) % 6]), cyl(0.059, 0.059, 0.03, 0, 0, 0, 16).rotateX(PI / 2).translate(x, y, 0.2)]]) };
    if (kind === 4) return { w: 0.44, h: 0.3, parts: [[M.trang, soft(0.42, 0.22, 0.36)], [M.trang, soft(0.435, 0.075, 0.375, 0, 0.222, 0)], [g("#4f9fd0"), box(0.05, 0.3, 0.38, -0.12, 0, 0)], sticker(0.14, 0.08, 0.12, 0.183), [PAPER, plane(ART.nhetay, 0.08, 0.08).translate(-0.02 - 0.19 + 0.02, 0.11, 0.184)]] };
    return { w: 0.3, h: 0.28, parts: Array.from({ length: 7 }, (_, i) => [m(["#e0b66a", "#eceff1", "#d8a24e"][(i + k) % 3]), box(0.03, 0.25 - (i % 3) * 0.02, 0.33).rotateZ(-0.06).translate(-0.12 + i * 0.04, 0.012, 0)]) };
  }
  // Xếp kiện dọc theo mặt kệ từ u0 tới u1, còn hở phía trên thì chồng thêm thùng nhỏ. high: khoảng trống tới tầng trên
  function parcels(F, u0, u1, y, d, high, k) {
    for (let u = u0; ; k++) {
      const one = parcel(k);
      if (u + one.w > u1) { if (u1 - u < 0.3) return k + 1; continue; }
      put(F, one.parts, u + one.w / 2, y, d, ((k * 3) % 5 - 2) * 0.025);
      const left = high - one.h;
      if (left > 0.13 && k % 13 !== 5) put(F, carton(one.w * 0.72, Math.min(0.17, left - 0.03), 0.27, k + 1), u + one.w / 2, y + one.h + 0.002, d, ((k * 7) % 5 - 2) * 0.05);
      u += one.w + 0.025;
    }
  }
  // Một kệ hàng: mỗi loại đứng thành cụm vài món. edge: mép kệ cách hàng bao xa, để dán bảng giá, 0 là không dán
  function rack(F, u0, u1, y, d, high = 0.22, list = ITEMS.map((_, i) => i).slice(0, FOOD), edge = 0.152) {
    const roll = dice;
    for (let u = u0 + 0.03; u < u1 - 0.06; ) {
      const i = list[Math.floor(roll() * list.length)], n = 2 + Math.floor(roll() * 3), first = item(i, high * (0.84 + roll() * 0.14));
      const gap = first.wide + 0.008, from = u;
      let k = 0;
      for (; k < n && u + first.wide < u1; k++, u += gap) put(F, first.parts, u + first.wide / 2, y, d + (roll() - 0.5) * 0.012, (roll() - 0.5) * 0.12);
      if (!k) break;
      if (edge && k > 1) F.add(PAPER, plane(ART.gia[i % 6], 0.062, 0.042), (from + u) / 2, y - 0.018, d + edge);
      u += 0.03;
    }
  }
  // Sách đứng trên kệ: gáy có chữ, ruột giấy, vài cuốn ngả vào nhau
  function books(F, u0, u1, y, d, high = 0.28) {
    const roll = dice;
    for (let u = u0 + 0.01; u < u1 - 0.05; ) {
      const i = Math.floor(roll() * 8), t = 0.026 + roll() * 0.034, h = high * (0.74 + roll() * 0.26), deep = 0.14 + roll() * 0.05, lean = roll() < 0.07 ? 0.13 : 0, x = u + t / 2 + lean * h * 0.5;
      const q = m(["#8a2a2a", "#1f4f6b", "#2f5a3a", "#5a3a6b", "#c98a3a", "#2b2d33", "#b8583a", "#e8dfc8"][i]);
      F.add(q, new THREE.BoxGeometry(t, h, deep), x, y + h / 2, d, 0, 0, lean), F.add(M.giay, new THREE.BoxGeometry(t - 0.006, h - 0.008, deep - 0.004), x - 0.0005, y + h / 2 + 0.005, d - 0.003, 0, 0, lean);
      F.add(PAPER, plane(ART.gay[i], t, h), x, y + h / 2, d + deep / 2 + 0.0008, 0, 0, lean);
      u += t + 0.002 + lean * h;
    }
  }

  // ---------- Máy tính và đồ trên bàn ----------

  const CHROME = M.inox, INK = m("#1f2126"), SHELL = g("#25282f");
  function monitor(screen = "ban", w = 0.56, high = 0.16) {
    const h = w * 0.6, y = high;
    return [
      [INK, soft(w * 0.42, 0.014, 0.18)], [INK, soft(0.055, high + h * 0.35, 0.03, 0, 0.01, -0.045)], [CHROME, cyl(0.03, 0.03, 0.004, 0, 0.014, -0.045)],
      [SHELL, soft(w, h, 0.022, 0, y, 0)], [INK, soft(w * 0.6, h * 0.62, 0.035, 0, y + h * 0.16, -0.024)], ...[0, 1, 2, 3, 4].map((i) => [SHELL, box(w * 0.4, 0.006, 0.004, 0, y + h * (0.5 + i * 0.045), -0.043)]),
      [LIT, plane(SCREENS[screen], w - 0.026, h - 0.044).translate(0, y + h / 2 + 0.011, 0.0118)], [CHROME, box(0.03, 0.004, 0.002, 0, y + 0.009, 0.0115)], [dye(LIT.base, "#7fff9a"), stick(new THREE.PlaneGeometry(0.006, 0.006), SCREENS.in).translate(w / 2 - 0.03, y + 0.012, 0.0122)],
      [INK, pipe([[w * 0.1, y + h * 0.3, -0.042], [w * 0.14, y * 0.6, -0.1], [w * 0.2, 0.006, -0.12], [w * 0.5, 0.005, -0.15]], 0.0045, 5)],
    ];
  }
  const keyboard = (w = 0.4) => [[INK, soft(w, 0.014, w * 0.36)], [SHELL, box(w - 0.02, 0.006, w * 0.32, 0, 0.013, 0)], [PAPER, plane(ART.phim, w - 0.022, w * 0.318).rotateX(-PI / 2).translate(0, 0.0196, 0)], [INK, pipe([[0, 0.008, -w * 0.18], [0.03, 0.006, -w * 0.3], [0, 0.005, -w * 0.5]], 0.003, 5)]];
  const mouse = (pad) => [...(pad ? [[f(pad), soft(0.24, 0.004, 0.2)]] : []), [SHELL, new THREE.SphereGeometry(1, 16, 10, 0, PI * 2, 0, PI / 2).scale(0.03, 0.03, 0.05).translate(0, 0.004, 0)], [INK, box(0.002, 0.004, 0.045, 0, 0.0295, -0.022)], [CHROME, new THREE.CylinderGeometry(0.007, 0.007, 0.006, 10).rotateZ(PI / 2).translate(0, 0.029, -0.022)], [INK, pipe([[0, 0.012, -0.048], [0.015, 0.006, -0.12], [-0.01, 0.005, -0.2]], 0.0024, 5)]];
  // Thùng máy. glow: màu đèn, có thì là máy chơi game, hông kính thấy quạt
  function tower(glow) {
    const out = [[SHELL, soft(0.19, 0.42, 0.42, 0, 0.012, 0)], [INK, box(0.17, 0.4, 0.006, 0, 0.022, 0.21)], [CHROME, ring(0.011, 0.002).translate(0.05, 0.39, 0.2145)], [INK, cyl(0.009, 0.009, 0.002, 0.05, 0, 0).rotateX(PI / 2).translate(0, 0.39, 0.214)]];
    for (const x of [-0.07, 0.07]) for (const z of [-0.17, 0.17]) out.push([INK, cyl(0.014, 0.016, 0.014, x, 0, z, 10)]);
    for (let i = 0; i < 3; i++) out.push([CHROME, box(0.014, 0.005, 0.002, -0.06 + i * 0.024, 0.388, 0.2135)]);
    if (glow) for (const y of [0.11, 0.25]) out.push([dye(LIT.base, glow), stick(ring(0.056, 0.006, PI * 2, 24), SCREENS.in).translate(0, y, 0.214)], ...[0, 1, 2, 3, 4].map((i) => [SHELL, box(0.02, 0.05, 0.002, 0, 0.004, 0).rotateZ((i * PI * 2) / 5).translate(0, y, 0.215)]));
    else for (let i = 0; i < 9; i++) out.push([SHELL, box(0.13, 0.006, 0.003, 0, 0.06 + i * 0.018, 0.2135)]);
    return out;
  }
  const headset = (color = "#c2353c") => [[INK, ring(0.085, 0.009, PI, 18).translate(0, 0.085, 0)], ...[-1, 1].flatMap((s) => [[g(color), new THREE.CylinderGeometry(0.04, 0.04, 0.026, 18).rotateZ(PI / 2).translate(s * 0.088, 0.065, 0)], [f("#1f2126"), new THREE.TorusGeometry(0.03, 0.013, 8, 16).rotateY(PI / 2).translate(s * 0.07, 0.065, 0)]]), [INK, pipe([[0.095, 0.05, 0.03], [0.09, 0.012, 0.08], [0.03, 0.012, 0.1]], 0.004, 5)]];
  const pens = (color = "#2f6ac0") => [[g(color), cyl(0.036, 0.032, 0.095, 0, 0, 0, 16, true)], [INK, cyl(0.032, 0.032, 0.002, 0, 0.02, 0, 16)], ...["#c2353c", "#2f6ac0", "#eab63a", "#25272a", "#48a35b"].map((q, i) => [g(q), pipe([[Math.cos(i * 1.3) * 0.014, 0.022, Math.sin(i * 1.3) * 0.014], [Math.cos(i * 1.3) * 0.02, 0.09, Math.sin(i * 1.3) * 0.02], [Math.cos(i * 1.3) * 0.028, 0.15 + (i % 3) * 0.012, Math.sin(i * 1.3) * 0.028]], 0.0035, 5)])];
  const mug = (color = "#f3f1ea") => [[g(color), lathe([[0, 0.002], [0.034, 0], [0.038, 0.008], [0.038, 0.092], [0.034, 0.092], [0.034, 0.02]], 18)], [g(color), ring(0.022, 0.006, PI, 12).rotateZ(-PI / 2).translate(0.038, 0.048, 0)], [m("#3a2418"), cyl(0.0335, 0.0335, 0.002, 0, 0.076, 0)]];
  const pad = () => [[m("#2f4f96"), soft(0.16, 0.01, 0.21)], [PAPER, plane(ART.giay, 0.15, 0.2).rotateX(-PI / 2).translate(0, 0.0108, 0)], [g("#c2353c"), pipe([[0.05, 0.016, -0.06], [0.07, 0.016, 0], [0.09, 0.016, 0.06]], 0.004, 6)]];
  // Cả bộ máy để bàn. way: 1 là màn hình quay ra +d, -1 là quay vô trong
  function desk(F, u, y, d, { screen = "ban", way = 1, glow, pad: mat = "#2b3a52", towerAt, ears } = {}) {
    const ry = way > 0 ? 0 : PI, s = way;
    put(F, monitor(screen), u, y, d, ry), put(F, keyboard(), u - s * 0.03, y, d + s * 0.24, ry), put(F, mouse(mat), u + s * 0.3, y, d + s * 0.24, ry);
    if (towerAt) put(F, tower(glow), ...towerAt, ry);
    if (ears) put(F, headset(ears), u - s * 0.34, y, d + s * 0.16, ry + 0.5);
  }
  // Máy tính tiền: ngăn kéo, màn hình nghiêng, máy in hóa đơn thò giấy
  const till = () => [[SHELL, soft(0.38, 0.1, 0.38)], [INK, box(0.34, 0.006, 0.004, 0, 0.05, 0.19)], [CHROME, cyl(0.01, 0.01, 0.008, 0, 0, 0, 12).rotateX(PI / 2).translate(0, 0.07, 0.19)], [INK, soft(0.05, 0.12, 0.05, 0, 0.1, -0.06)], ...[[SHELL, soft(0.34, 0.23, 0.026)], [LIT, plane(SCREENS.quay, 0.318, 0.208).translate(0, 0.115, 0.0136)]].map(([q, k]) => [q, k.rotateX(-0.3).translate(0, 0.16, 0)]), [SHELL, soft(0.1, 0.08, 0.12, -0.13, 0.1, 0.09)], [M.trang, box(0.066, 0.07, 0.001, 0, 0, 0).rotateX(0.35).translate(-0.13, 0.176, 0.08)]];

  // Bìa còng đựng hồ sơ: gáy có lỗ tròn, miếng nhãn. Ram giấy: bọc ngoài, hở ruột trắng
  const binder = (color = "#2f6ac0") => [[g(color), box(0.072, 0.31, 0.26)], [INK, new THREE.CircleGeometry(0.014, 14).translate(0, 0.06, 0.1306)], [CHROME, ring(0.015, 0.003, PI * 2, 14).translate(0, 0.06, 0.1306)], [M.trang, box(0.05, 0.11, 0.002, 0, 0.15, 0.1305)], [INK, box(0.034, 0.005, 0.001, 0, 0.225, 0.132)], [INK, box(0.026, 0.005, 0.001, 0, 0.208, 0.132)], [M.giay, box(0.058, 0.29, 0.004, 0, 0.01, -0.13)]];
  const ream = (color = "#2f6ac0") => [[M.trang, box(0.3, 0.056, 0.22)], [g(color), box(0.302, 0.03, 0.222, 0, 0.013, 0)], [M.trang, box(0.1, 0.02, 0.001, 0, 0.018, 0.1115)], [INK, box(0.06, 0.006, 0.001, 0, 0.025, 0.1122)]];
  // Bao gạo: thân phồng, miệng túm cột dây
  function sack(color = "#e9dcc0") {
    const q = new THREE.SphereGeometry(1, 20, 14), p = q.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), sq = (v) => Math.sign(v) * Math.abs(v) ** 0.55; p.setXYZ(i, sq(x) * 0.21 * (1 - Math.max(0, y) * 0.12), (sq(y) * 0.5 + 0.5) * 0.52, sq(z) * 0.16 * (1 - Math.max(0, y) * 0.1)); }
    return [[f(color), (q.computeVertexNormals(), q)], [f(color), cyl(0.075, 0.03, 0.09, 0, 0.54, 0, 14)], [f(color), cyl(0.03, 0.09, 0.05, 0, 0.5, 0, 14)], [RED, ring(0.033, 0.008, PI * 2, 14).rotateX(PI / 2).translate(0, 0.545, 0)]];
  }

  // ---------- Đồ treo tường ----------

  const clock = (color = "#25272a") => [[g(color), new THREE.CylinderGeometry(0.17, 0.17, 0.035, 36).rotateX(PI / 2).translate(0, 0, 0.018)], [g(color), ring(0.165, 0.013, PI * 2, 36).translate(0, 0, 0.036)], [PAPER, stick(new THREE.CircleGeometry(0.154, 36), ART.dongho).translate(0, 0, 0.037)]];
  const calendar = () => [[M.giay, box(0.34, 0.34, 0.012, 0, 0, 0.006)], [PAPER, plane(ART.lich, 0.34, 0.34).translate(0, 0.17, 0.0128)], ...[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => [CHROME, ring(0.008, 0.0016, PI * 2, 8).rotateY(PI / 2).translate(i * 0.028, 0.342, 0.008)]), [INK, pipe([[-0.05, 0.345, 0.006], [0, 0.39, 0.004], [0.05, 0.345, 0.006]], 0.002, 4)]];
  const award = () => [[M.goToi, soft(0.42, 0.33, 0.022, 0, 0, 0.011)], [M.dong, box(0.385, 0.295, 0.004, 0, 0.0175, 0.022)], [PAPER, plane(ART.bangkhen, 0.37, 0.28).translate(0, 0.165, 0.0268)]];
  const socket = () => [[M.trang, soft(0.088, 0.088, 0.012, 0, 0, 0.006)], [PAPER, plane(ART.o, 0.078, 0.078).translate(0, 0.044, 0.0125)]];
  const cooler = () => [[g("#f4f5f2"), soft(0.86, 0.28, 0.2, 0, 0, 0.1)], [INK, box(0.76, 0.028, 0.02, 0, 0.022, 0.19)], [g("#f4f5f2"), box(0.76, 0.006, 0.07, 0, 0, 0).rotateX(0.55).translate(0, 0.02, 0.212)], [g("#dfe3e1"), box(0.84, 0.003, 0.003, 0, 0.085, 0.2)], [dye(LIT.base, "#8fe8ff"), stick(new THREE.PlaneGeometry(0.05, 0.02), SCREENS.in).translate(0.3, 0.13, 0.2012)], [CHROME, box(0.07, 0.012, 0.002, -0.32, 0.12, 0.2)], [M.trang, pipe([[0.43, 0.06, 0.05], [0.5, 0.06, 0.04], [0.53, 0.0, 0.035], [0.53, -0.4, 0.035]], 0.02, 8)]];
  const extinguisher = () => [[g("#c2242c"), lathe([[0, 0], [0.06, 0], [0.066, 0.012], [0.066, 0.36], [0.05, 0.41], [0.022, 0.43], [0.022, 0.45]], 20)], ...wrap(ART.chua, 0.0672, 0.13, 0.15).map((q) => [PAPER, q]), [INK, soft(0.03, 0.035, 0.12, 0, 0.445, 0.02)], [CHROME, soft(0.022, 0.012, 0.12, 0, 0.5, 0.025)], [M.vangTuoi, ring(0.012, 0.0025, PI * 2, 12).translate(0.02, 0.47, 0.02)], [INK, pipe([[0.02, 0.45, 0], [0.09, 0.42, 0], [0.095, 0.25, 0.01], [0.085, 0.12, 0.03]], 0.009, 7)]];
  const bin = (color = "#4a5a63") => [[g(color), cyl(0.15, 0.115, 0.34, 0, 0, 0, 22, true)], [INK, cyl(0.13, 0.13, 0.004, 0, 0.27, 0, 22)], [g(color), ring(0.15, 0.008, PI * 2, 24).rotateX(PI / 2).translate(0, 0.34, 0)], [M.trang, new THREE.SphereGeometry(0.045, 8, 6).scale(1, 0.8, 1).translate(0.03, 0.3, 0.02)], [M.giay, new THREE.SphereGeometry(0.04, 7, 5).translate(-0.05, 0.29, -0.03)]];
  // Một lượt đồ treo tường cho căn phòng. Khung Q là mặt vách. list: [món, u, y, màu?]
  const HANG = { dongho: clock, lich: calendar, khen: award, o: socket, lanh: cooler, chua: extinguisher };
  const hang = (Q, list) => list.forEach(([what, u, y, more]) => put(Q, HANG[what](more), u, y, what === "chua" ? 0.075 : 0.002));

  // ---------- Máy móc to ----------

  // Máy photo đứng: ba khay giấy, khe nhả giấy, nắp nạp tự động, bảng bấm nghiêng, khay bên hông
  function copier() {
    const W = g("#eceeed"), G = g("#c3cace"), D = g("#37414a"), out = [[D, soft(0.84, 0.05, 0.6, 0, 0.04, 0)]];
    for (const x of [-0.34, 0.34]) for (const z of [-0.23, 0.23]) out.push([INK, cyl(0.03, 0.03, 0.045, x, 0, z, 12)]);
    for (let i = 0; i < 3; i++) {
      const y = 0.09 + i * 0.155;
      out.push([W, soft(0.84, 0.15, 0.6, 0, y, 0)], [G, soft(0.79, 0.126, 0.024, 0, y + 0.012, 0.3)], [INK, soft(0.27, 0.032, 0.012, 0, y + 0.084, 0.3085)], [W, box(0.055, 0.04, 0.002, -0.33, y + 0.05, 0.3125)], [INK, box(0.034, 0.005, 0.002, -0.33, y + 0.072, 0.3135)], [dye(LIT.base, i ? "#7fff9a" : "#ffb04a"), stick(new THREE.PlaneGeometry(0.012, 0.012), SCREENS.in).translate(0.34, y + 0.1, 0.3125)]);
    }
    out.push([INK, box(0.76, 0.23, 0.03, 0, 0.55, -0.26)], [W, soft(0.16, 0.24, 0.6, 0.34, 0.55, 0)], [W, soft(0.05, 0.24, 0.6, -0.395, 0.55, 0)], [D, box(0.64, 0.01, 0.54, -0.06, 0.556, 0)], [G, box(0.5, 0.012, 0.44, 0, 0, 0).rotateZ(0.1).translate(-0.08, 0.6, 0.03)], [M.giay, box(0.34, 0.022, 0.26).rotateZ(0.1).translate(-0.09, 0.613, 0.06)]);
    out.push([W, soft(0.88, 0.1, 0.64, 0, 0.785, 0)], [D, soft(0.885, 0.024, 0.645, 0, 0.878, 0)], [W, soft(0.84, 0.055, 0.58, 0, 0.9, -0.015)], [W, soft(0.34, 0.1, 0.5, -0.24, 0.94, -0.03)], [D, box(0.014, 0.022, 0.42, -0.066, 0.965, -0.03)], [G, soft(0.17, 0.014, 0.4, -0.24, 1.036, -0.03)]);
    out.push([G, soft(0.42, 0.014, 0.4).rotateZ(0.24).translate(0.15, 0.99, -0.03)], [M.giay, box(0.34, 0.012, 0.25).rotateZ(0.24).translate(0.12, 1.006, -0.03)], ...[-1, 1].map((s) => [D, box(0.16, 0.02, 0.008).rotateZ(0.24).translate(0.14, 1.01, -0.03 + s * 0.14)]));
    const tilt = (q) => q.rotateX(0.5).translate(0.22, 0.83, 0.375);
    out.push([D, tilt(soft(0.4, 0.026, 0.19))], [LIT, tilt(plane(SCREENS.in, 0.19, 0.12).rotateX(-PI / 2).translate(-0.085, 0.0275, 0))], [g("#48a35b"), tilt(cyl(0.021, 0.021, 0.012, 0.15, 0.024, 0.04, 16))], [g("#c2353c"), tilt(cyl(0.014, 0.014, 0.012, 0.1, 0.024, 0.045, 14))]);
    for (let i = 0; i < 9; i++) out.push([G, tilt(box(0.018, 0.008, 0.014, 0.085 + (i % 3) * 0.027, 0.024, -0.05 + Math.floor(i / 3) * 0.022))]);
    out.push([G, soft(0.34, 0.016, 0.42).rotateZ(0.2).translate(0.58, 0.655, 0)], [M.giay, box(0.28, 0.02, 0.27).rotateZ(0.2).translate(0.585, 0.672, 0)], [D, box(0.02, 0.05, 0.4, 0.42, 0.6, 0)], [g("#2f6ac0"), box(0.16, 0.022, 0.002, -0.28, 0.826, 0.3215)], [INK, pipe([[-0.4, 0.2, -0.3], [-0.46, 0.05, -0.34], [-0.5, 0.008, -0.38]], 0.008, 6)]);
    return out;
  }
  // Máy bấm số: chân trụ, đầu nghiêng có màn hình, khe giấy thò một tờ
  function ticketer() {
    const W = g("#f1f3f2"), B = g("#1f4f96"), tilt = (q) => q.rotateX(-0.22).translate(0, 0.84, 0.02);
    return [[INK, soft(0.38, 0.03, 0.36)], [CHROME, cyl(0.022, 0.022, 0.03, 0.14, 0.02, 0.12)], [B, soft(0.17, 0.86, 0.11, 0, 0.03, -0.02)], [W, soft(0.03, 0.8, 0.005, 0, 0.05, 0.037)], [W, tilt(soft(0.36, 0.5, 0.12))], [INK, tilt(soft(0.31, 0.26, 0.01, 0, 0.19, 0.06))],
      [LIT, tilt(plane(SCREENS.so, 0.29, 0.24).translate(0, 0.32, 0.0665))], [INK, tilt(box(0.17, 0.02, 0.012, 0, 0.125, 0.057))], [M.giay, tilt(box(0.11, 0.09, 0.002, 0, 0.05, 0.07))], [INK, tilt(box(0.06, 0.006, 0.001, 0, 0.1, 0.072))], [INK, tilt(box(0.08, 0.004, 0.001, 0, 0.085, 0.072))], [g("#48a35b"), tilt(new THREE.CylinderGeometry(0.022, 0.022, 0.014, 18).rotateX(PI / 2).translate(0.12, 0.13, 0.064))], [B, tilt(soft(0.37, 0.035, 0.13, 0, 0.485, 0))]];
  }
  // Cây nước: bình úp có gân, hai vòi, khay hứng, chồng ly giấy bên hông
  function fountain() {
    const W = g("#f4f5f3"), blue = g("#9fd0e6"), tap = (x, q) => [[g(q), soft(0.035, 0.03, 0.05, x, 0.755, 0.15)], [INK, cyl(0.009, 0.012, 0.03, x, 0.73, 0.15, 10)]];
    return [[INK, soft(0.32, 0.03, 0.32)], [W, soft(0.34, 0.93, 0.33, 0, 0.025, 0)], [g("#d5dbdc"), soft(0.27, 0.32, 0.01, 0, 0.53, 0.163)], [INK, soft(0.24, 0.19, 0.01, 0, 0.55, 0.166)], ...tap(-0.055, "#c2353c"), ...tap(0.055, "#2f6ac0"), [CHROME, soft(0.2, 0.014, 0.08, 0, 0.55, 0.19)], ...[0, 1, 2, 3, 4].map((i) => [INK, box(0.17, 0.002, 0.006, 0, 0.5645, 0.16 + i * 0.014)]),
      [g("#d5dbdc"), soft(0.27, 0.38, 0.008, 0, 0.08, 0.164)], [INK, soft(0.05, 0.014, 0.01, 0.08, 0.4, 0.168)], ...["#ff6a4a", "#7fff9a"].map((q, i) => [dye(LIT.base, q), stick(new THREE.PlaneGeometry(0.01, 0.01), SCREENS.in).translate(-0.02 + i * 0.04, 0.89, 0.166)]),
      [W, cyl(0.1, 0.12, 0.03, 0, 0.95, 0, 22)], [blue, lathe([[0.04, 0.965], [0.05, 0.98], [0.13, 1.02], [0.135, 1.06], [0.128, 1.075], [0.135, 1.09], [0.135, 1.15], [0.128, 1.165], [0.135, 1.18], [0.135, 1.24], [0.128, 1.255], [0.135, 1.27], [0.13, 1.33], [0.1, 1.35], [0, 1.352]], 26)],
      [CHROME, cyl(0.037, 0.037, 0.3, 0.205, 0.56, 0.04, 16, true)], ...[0, 1, 2].map((i) => [M.trang, cyl(0.03, 0.022, 0.05, 0.205, 0.525 - i * 0.012, 0.04, 14)]), [CHROME, box(0.04, 0.02, 0.03, 0.18, 0.7, 0.04)]];
  }
  // Két sắt: cánh cửa nổi, tay quay ba chấu, núm số, bản lề
  function safe(color = "#4a5a63", h = 0.5) {
    const C = g(color), y = h / 2 + 0.03, turn = (q) => q.rotateX(PI / 2), out = [[C, soft(0.48, h, 0.46, 0, 0.03, 0)], [INK, soft(0.41, h - 0.07, 0.012, 0, 0.065, 0.228)], [C, soft(0.385, h - 0.095, 0.03, 0, 0.0775, 0.235)], [M.dong, box(0.33, 0.006, 0.002, 0, 0.11, 0.2512)], [M.dong, box(0.33, 0.006, 0.002, 0, h - 0.055, 0.2512)]];
    for (const x of [-0.19, 0.19]) for (const z of [-0.17, 0.17]) out.push([INK, cyl(0.025, 0.03, 0.035, x, 0, z, 12)]);
    for (const s of [-1, 1]) out.push([CHROME, cyl(0.013, 0.013, 0.08, -0.2, y - 0.04 + s * h * 0.28, 0.245, 10)]);
    out.push([CHROME, turn(cyl(0.05, 0.055, 0.018, 0, 0, 0, 24)).translate(0.08, y, 0.25)], [INK, turn(cyl(0.032, 0.032, 0.022, 0, 0, 0, 20)).translate(0.08, y, 0.252)], [CHROME, turn(cyl(0.022, 0.022, 0.03, 0, 0, 0, 16)).translate(-0.07, y, 0.25)]);
    for (let i = 0; i < 3; i++) { const a = (i * PI * 2) / 3 + 0.5; out.push([CHROME, cyl(0.008, 0.008, 0.085, 0, 0, 0, 8).rotateZ(a).translate(-0.07, y, 0.272)], [M.do, new THREE.SphereGeometry(0.014, 10, 8).translate(-0.07 - Math.sin(a) * 0.088, y + Math.cos(a) * 0.088, 0.272)]); }
    return out;
  }
  const padlock = (k = 1, color = "#d0a24a") => [[dye("metal", color), soft(0.075 * k, 0.065 * k, 0.03 * k)], [CHROME, ring(0.024 * k, 0.006 * k, PI, 16).translate(0, 0.085 * k, 0)], ...[-1, 1].map((s) => [CHROME, cyl(0.006 * k, 0.006 * k, 0.026 * k, s * 0.024 * k, 0.062 * k, 0, 8)]), [INK, new THREE.CircleGeometry(0.009 * k, 14).translate(0, 0.036 * k, 0.0155 * k)], [INK, box(0.006 * k, 0.02 * k, 0.001, 0, 0.014 * k, 0.0152 * k)]];
  // Ghế nằm gội đầu: nệm gãy khúc theo lưng, chỗ kê cổ, gác chân, khung sắt. Đầu nằm ở phía -z
  function washbed(color = "#2b2230") {
    const C = f(color), cut = (w, h, d, y, z, rx) => soft(w, h, d).rotateX(rx).translate(0, y, z), out = [[C, cut(0.5, 0.11, 0.48, 0.36, 0.12, 0)], [C, cut(0.5, 0.1, 0.52, 0.5, -0.33, 0.55)], [C, cut(0.46, 0.09, 0.46, 0.29, 0.56, 0.28)], [g("#e2607f"), cut(0.3, 0.07, 0.12, 0.72, -0.52, 0.5)]];
    for (const z of [-0.1, -0.02, 0.24]) out.push([INK, box(0.48, 0.004, 0.006, 0, 0.469, z)]);
    for (const s of [-1, 1]) out.push([CHROME, pipe([[s * 0.27, 0.01, -0.34], [s * 0.27, 0.3, -0.24], [s * 0.27, 0.34, 0.1], [s * 0.27, 0.3, 0.34], [s * 0.27, 0.01, 0.4]], 0.016, 8)], [C, soft(0.07, 0.05, 0.36, s * 0.285, 0.56, 0.06)], [CHROME, cyl(0.012, 0.012, 0.24, s * 0.285, 0.33, 0.18, 8)], [CHROME, cyl(0.012, 0.012, 0.24, s * 0.285, 0.33, -0.06, 8)]);
    return out;
  }
  // Vỉ trứng ba mươi quả, lõm từng ô
  function eggs(layers = 3) {
    const out = [];
    for (let j = 0; j < layers; j++) out.push([m("#a9a497"), soft(0.3, 0.03, 0.3, 0, j * 0.045, 0)]);
    for (let i = 0; i < 36; i++) out.push([m(i % 7 === 3 ? "#f2e6d2" : "#e0b48a"), new THREE.SphereGeometry(0.02, 9, 7).scale(1, 1.28, 1).translate(-0.12 + (i % 6) * 0.048, layers * 0.045 + 0.002, -0.12 + Math.floor(i / 6) * 0.048)]);
    return out;
  }
  // Cúp: đế gỗ có bảng tên, thân tiện, hai quai, ngôi sao trên nắp hoặc miệng hở
  function trophy(metal, k = 1, star = false) {
    const out = [[M.goToi, soft(0.13 * k, 0.05 * k, 0.13 * k)], [M.goToi, soft(0.1 * k, 0.03 * k, 0.1 * k, 0, 0.05 * k, 0)], [M.dong, box(0.07 * k, 0.02 * k, 0.002, 0, 0.016 * k, 0.0655 * k)],
      [metal, lathe([[0.036, 0.08], [0.034, 0.088], [0.012, 0.105], [0.01, 0.135], [0.018, 0.145], [0.011, 0.155], [0.03, 0.172], [0.062, 0.205], [0.074, 0.25], [0.076, 0.3], [0.081, 0.304], [0.073, 0.303], [0.07, 0.25], [0.02, 0.19], [0, 0.188]].map(([r, y]) => [r * k, y * k]), 26)]];
    for (const s of [-1, 1]) out.push([metal, pipe([[s * 0.066 * k, 0.285 * k, 0], [s * 0.108 * k, 0.285 * k, 0], [s * 0.112 * k, 0.245 * k, 0], [s * 0.07 * k, 0.212 * k, 0]], 0.0065 * k, 8)]);
    if (star) { const q = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i * PI) / 5 + PI / 2, r = (i % 2 ? 0.02 : 0.046) * k; i ? q.lineTo(Math.cos(a) * r, Math.sin(a) * r) : q.moveTo(Math.cos(a) * r, Math.sin(a) * r); } out.push([metal, cyl(0.07 * k, 0.074 * k, 0.012 * k, 0, 0.302 * k, 0, 24)], [metal, new THREE.ExtrudeGeometry(q, { depth: 0.014 * k, bevelEnabled: false }).translate(0, 0.352 * k, -0.007 * k)]); }
    return out;
  }
  // Bảng tin nỉ: khung gỗ, giấy đủ màu ghim lệch lệch. Gốc ở giữa bảng, lưng áp vách
  function corkboard(w = 1.8, h = 0.95, seed = 1) {
    const out = [[M.goToi, soft(w, h, 0.03, 0, -h / 2, 0.015)], [f("#c89a62"), box(w - 0.08, h - 0.08, 0.004, 0, -h / 2 + 0.04, 0.031)]], n = Math.round((w - 0.1) / 0.27);
    for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) {
      const k = i * 7 + r * 5 + seed * 3, big = k % 3, pw = 0.17 + (k % 4) * 0.012, ph = big ? 0.25 : 0.16, x = -((n - 1) * 0.27) / 2 + i * 0.27, y = (r ? -0.25 : 0.24) * h, a = (((k * 5) % 7) - 3) * 0.03, at = (q) => q.rotateZ(a).translate(x, y, 0);
      out.push([m(["#fffdf4", "#ffe9a8", "#cfe6f5", "#f9d2dc", "#d6efcf"][k % 5]), at(box(pw, ph, 0.002, 0, -ph / 2, 0.035))], [g(["#c2353c", "#2f6ac0", "#48a35b"][k % 3]), at(new THREE.SphereGeometry(0.011, 10, 8).translate(0, ph / 2 - 0.018, 0.042))], [m(["#2f6ac0", "#c2353c", "#2f6b52"][(k >> 1) % 3]), at(box(pw * 0.7, 0.016, 0.001, 0, ph / 2 - 0.055, 0.0365))]);
      if (k % 4 === 1) out.push([PAPER, at(plane(ART.giay, pw * 0.8, ph * 0.5).translate(0, -ph * 0.1, 0.0368))]);
      else if (k % 4 === 2) out.push([PAPER, at(plane(ART.lich, pw * 0.72, ph * 0.5).translate(0, -ph * 0.12, 0.0368))]);
      else for (let j = 0; j < (big ? 6 : 3); j++) out.push([m("#8b93a0"), at(box(pw * (0.45 + ((j * 3 + k) % 4) * 0.09), 0.006, 0.001, -pw * 0.05, ph / 2 - 0.09 - j * 0.022, 0.0365))]);
    }
    return out;
  }
  // Bảng treo đồ nghề: lưng gỗ, kìm, búa, tua vít, cờ lê, cưa, cuộn băng keo. Gốc ở giữa bảng, lưng áp vách
  function toolboard(w = 1.5, h = 0.8) {
    const out = [[M.goSang, soft(w, h, 0.025, 0, -h / 2, 0.012)], ...[-1, 1].map((s) => [M.goToi, box(0.03, h, 0.035, s * (w / 2), -h / 2, 0.016)]), ...[0, 1].map((s) => [M.goToi, box(w, 0.03, 0.035, 0, (s ? 0.5 : -0.5) * h - 0.015, 0.016)])];
    const add = (x, y, turn, parts) => parts.forEach(([q, k]) => out.push([q, k.rotateZ(turn).translate(x, y, 0.045)])), hook = (x, y) => out.push([CHROME, new THREE.CylinderGeometry(0.005, 0.005, 0.05, 8).rotateX(PI / 2).translate(x, y, 0.045)]);
    ["#c2353c", "#eab63a", "#2f6ac0", "#48a35b", "#e07b35"].forEach((q, i) => { const x = -w * 0.44 + i * 0.07; hook(x, h * 0.36), add(x, h * 0.33 - 0.09, 0, [[g(q), cyl(0.013, 0.011, 0.09, 0, 0, 0, 10)], [CHROME, cyl(0.004, 0.004, 0.09 + (i % 3) * 0.02, 0, -0.09 - (i % 3) * 0.02, 0, 8)]]); });
    for (let i = 0; i < 3; i++) { const x = -w * 0.14 + i * 0.13; hook(x, h * 0.34), add(x, h * 0.28, 0, [[CHROME, soft(0.036, 0.06, 0.016, 0, -0.005, 0)], ...[-1, 1].map((s) => [g(["#c2353c", "#2f6ac0", "#25282f"][i]), pipe([[s * 0.01, 0, 0], [s * 0.032, -0.06, 0], [s * 0.022, -0.14, 0]], 0.009, 8)])]); }
    add(w * 0.3, h * 0.2, 0, [[M.go, cyl(0.013, 0.016, 0.28, 0, -0.2, 0, 10)], [g("#4a5258"), soft(0.13, 0.036, 0.034, 0.01, 0.075, 0)], [g("#4a5258"), box(0.03, 0.05, 0.03, 0.06, 0.068, 0)]]);
    add(w * 0.41, h * 0.2, 0, [[M.do, cyl(0.012, 0.014, 0.26, 0, -0.2, 0, 10)], [CHROME, soft(0.11, 0.04, 0.032, 0, 0.058, 0)]]);
    for (let i = 0; i < 6; i++) { const k = 0.7 + i * 0.1, x = -w * 0.44 + i * 0.075; add(x, -h * 0.16, 0, [[CHROME, box(0.014 * k, 0.15 * k, 0.006, 0, -0.17 * k, 0)], [CHROME, ring(0.013 * k, 0.005 * k, PI * 1.6, 12).rotateZ(-0.3).translate(0, 0, 0)], [CHROME, ring(0.012 * k, 0.005 * k).translate(0, -0.18 * k, 0)]]); }
    add(w * 0.14, -h * 0.2, 0, [[CHROME, box(0.34, 0.07, 0.003, -0.02, -0.04, 0)], [M.go, soft(0.1, 0.11, 0.02, 0.19, -0.06, 0)], [INK, soft(0.04, 0.05, 0.022, 0.19, -0.03, 0)]]);
    for (const [x, q] of [[0.34, "#eab63a"], [0.42, "#2f6ac0"]]) add(w * x, -h * 0.24, 0, [[g(q), new THREE.TorusGeometry(0.038, 0.014, 10, 22)]]), hook(w * x, -h * 0.24 + 0.022);
    return out;
  }

  // ---------- Vàng mã ----------

  // Xấp giấy cột dây: mặt trên in hình, hông thấy từng lớp giấy, mấy tệp so le nhau
  function wad(art, w, d, high, n = 3) {
    const out = [], t = high / n;
    for (let i = 0; i < n; i++) {
      const turn = ((i * 7) % 5 - 2) * 0.025, q = [[PAPER, plane(art, w, d).rotateX(-PI / 2).translate(0, t * (i + 1) - 0.0006, 0)]];
      for (let s = 0; s < 4; s++) { const wide = s % 2 ? d : w, off = s % 2 ? w / 2 : d / 2; q.push([PAPER, plane(ART.canh, wide, t - 0.001).translate(0, t * (i + 0.5), off).rotateY((s * PI) / 2)]); }
      q.forEach(([mat, k]) => out.push([mat, k.rotateY(turn)]));
    }
    return [...out, [RED, box(0.016, high + 0.003, d + 0.006)], [RED, box(w + 0.006, high + 0.003, 0.016)], [RED, new THREE.SphereGeometry(0.012, 8, 6).scale(1.5, 0.5, 1).translate(0, high + 0.005, 0)]];
  }
  // Bó nhang: chân đỏ xòe, thân nâu, giữa quấn giấy nhãn
  function incense(n = 17) {
    const out = [], a = [], b = [];
    for (let i = 0; i < n; i++) { const t = i * 2.4, r = Math.sqrt(i / n) * 0.026, x = Math.cos(t) * r, z = Math.sin(t) * r; a.push([x, z]), out.push([m("#b8322c"), cyl(0.0022, 0.0022, 0.1, x * 1.15, 0, z * 1.15, 4, true)], [m(i % 3 ? "#8a5a34" : "#a06a3c"), cyl(0.0034, 0.0034, 0.26, x, 0.1, z, 5)]); }
    return [...out, ...wrap(ART.nhang, 0.031, 0.13, 0.12, 8).map((q) => [PAPER, q])];
  }
  const incenseBox = () => [[m("#a8242c"), box(0.075, 0.3, 0.05)], [PAPER, plane(ART.nhang, 0.073, 0.298).translate(0, 0.15, 0.0258)]];
  const candle = (h = 0.2) => [[g("#c8282c"), lathe([[0, 0], [0.026, 0], [0.026, 0.01], [0.019, 0.016], [0.021, h * 0.9], [0.014, h], [0, h * 0.985]], 14)], [GOLD, cyl(0.0215, 0.0205, h * 0.16, 0, h * 0.42, 0, 14, true)], [INK, cyl(0.0012, 0.0012, 0.016, 0, h * 0.98, 0, 4)]];
  // Thỏi vàng giấy: lòng thuyền, giữa u lên
  function ingot(k = 1) {
    const q = lathe([[0, 0], [0.026, 0], [0.04, 0.026], [0.037, 0.03], [0.022, 0.022], [0.016, 0.034], [0, 0.042]], 20).scale(1.35, 1, 0.9), p = q.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.max(0, Math.abs(p.getX(i)) - 0.024) * 0.9);
    return [[GOLD, (q.computeVertexNormals(), q.scale(k, k, k))]];
  }
  const pack = (art, w = 0.3, h = 0.3) => [[M.giay, box(w, h, 0.012, 0, 0, 0.006)], [PAPER, plane(ART[art], w - 0.004, h - 0.004).translate(0, h / 2, 0.0128)], [RED, box(0.06, 0.02, 0.016, 0, h - 0.006, 0.006)]];
  // Nhà giấy hai tầng, mái đỏ, có sân nhỏ
  const house = () => { const w = 0.34, h = 0.32, d = 0.24, roof = (y, k) => new THREE.CylinderGeometry(0.02, 0.24 * k, 0.11, 4, 1).rotateY(PI / 4).scale(1.12, 1, 0.82).translate(0, y, 0); return [[M.goSang, box(w + 0.1, 0.012, d + 0.12)], [m("#f7dfb8"), box(w, h, d, 0, 0.012, 0)], ...[0, 1, 2, 3].map((i) => [PAPER, plane(ART.nha, i % 2 ? d : w, h).translate(0, 0.012 + h / 2, (i % 2 ? w : d) / 2 + 0.001).rotateY((i * PI) / 2)]), [RED, roof(h + 0.066, 1)], [GOLD, new THREE.SphereGeometry(0.014, 10, 8).translate(0, h + 0.13, 0)], ...[-1, 1].map((s) => [M.la, new THREE.SphereGeometry(0.022, 8, 6).translate(s * 0.15, 0.03, d / 2 + 0.035)])]; };
  // Lồng đèn: thân phình có gân, chụp vàng, tua rua. Điểm treo ở y = 0, đèn nằm phía dưới
  function lantern(color = "#c2353c", k = 1) {
    const out = [], R = 0.15 * k, H = 0.24 * k, ribs = 12, cy = -0.1 * k - H / 2;
    const body = new THREE.SphereGeometry(1, 36, 14), p = body.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), fold = 1 - 0.045 * Math.abs(Math.sin((a * ribs) / 2)); p.setXYZ(i, p.getX(i) * R * fold, p.getY(i) * H * 0.5, p.getZ(i) * R * fold); }
    body.computeVertexNormals(), out.push([f(color), body.translate(0, cy, 0)]);
    for (const y of [cy + H * 0.44, cy - H * 0.5]) out.push([GOLD, cyl(0.062 * k, 0.062 * k, 0.018 * k, 0, y, 0, 18)], [GOLD, ring(0.064 * k, 0.005 * k, PI * 2, 20).rotateX(PI / 2).translate(0, y + 0.009 * k, 0)]);
    out.push([INK, cyl(0.002, 0.002, 0.1 * k, 0, -0.1 * k, 0, 4)], [GOLD, new THREE.SphereGeometry(0.014 * k, 10, 8).translate(0, cy - H * 0.58, 0)]);
    for (let i = 0; i < 9; i++) { const a = (i * PI * 2) / 9; out.push([f("#f0b93a"), cyl(0.0035 * k, 0.0035 * k, 0.13 * k, Math.cos(a) * 0.01 * k, cy - H * 0.6 - 0.13 * k, Math.sin(a) * 0.01 * k, 4, true)]); }
    return out;
  }

  // Mỗi tờ giấy in đúng tựa của nó, mỗi màn hình hiện đúng thứ đang nói tới
  function clue(kind, id, label) {
    const art = (w, h, draw) => {
      const c = document.createElement("canvas").getContext("2d");
      Object.assign(c.canvas, { width: w, height: h }), draw(c, w, h);
      const map = new THREE.CanvasTexture(c.canvas);
      return (map.colorSpace = THREE.SRGBColorSpace), (map.anisotropy = 8), map;
    };
    const put = (c, text, x, y, wide, size, color) => Print.write(c, text, x, y, wide, size, { color });
    const paper = (label) => art(256, 352, (c, w, h) => {
      (c.fillStyle = "#fffdf4"), c.fillRect(0, 0, w, h), (c.fillStyle = "#c9242e"), c.fillRect(0, 0, w, 12);
      const words = label.toUpperCase().split(" "), cut = Math.ceil(words.length / 2);
      put(c, words.slice(0, cut).join(" "), w / 2, 48, w * 0.86, 32, "#25272a"), put(c, words.slice(cut).join(" "), w / 2, 84, w * 0.86, 32, "#25272a");
      c.fillStyle = "#8a8f98";
      for (let i = 0; i < 12; i++) c.fillRect(26, 120 + i * 16, 110 + ((i * 37) % 94), 5);
      (c.strokeStyle = "#c9242e"), (c.lineWidth = 5), c.beginPath(), c.arc(w * 0.76, h * 0.9 - 6, 24, 0, 7), c.stroke();
    });
    const APPS = { suadt: ["NHẬN QUÀ", "24 GIỜ", "cho phép hết", "#c9242e"], nganhang: ["CÁN BỘ MINH", "47:12", "đừng tắt máy", "#2f8f55"], trasua: ["MÈO KIM CƯƠNG", "99 người", "đã rút tiền", "#7a4fb0"], vangma: ["THẦY", "hạn nặng lắm", "3 triệu thôi", "#b5742a"] };
    const phone = ([name, big, small, color]) => art(192, 400, (c, w, h) => {
      (c.fillStyle = "#f4f6fa"), c.fillRect(0, 0, w, h), (c.fillStyle = color), c.fillRect(0, 0, w, 92), put(c, name, w / 2, 56, w * 0.88, 30, "#ffffff");
      (c.fillStyle = color), c.beginPath(), c.arc(w / 2, 158, 40, 0, 7), c.fill(), put(c, name[0], w / 2, 160, 60, 48, "#ffffff"), put(c, big, w / 2, 244, w * 0.88, 40, "#25272a"), put(c, small, w / 2, 288, w * 0.84, 26, "#5b616b");
      (c.fillStyle = color), c.beginPath(), c.roundRect(24, 322, w - 48, 46, 23), c.fill();
    });
    const ginseng = () => art(320, 220, (c, w, h) => {
      (c.fillStyle = "#a8201a"), c.fillRect(0, 0, w, h), (c.strokeStyle = "#f0c95c"), (c.lineWidth = 7), c.strokeRect(9, 9, w - 18, h - 18);
      (c.strokeStyle = "#e9c48a"), (c.lineCap = "round");
      for (const [q, x, y, x2, y2] of [[34, 76, 96, 78, 140], [13, 66, 138, 44, 186], [13, 88, 138, 112, 188], [9, 60, 108, 36, 124], [9, 94, 108, 120, 120], [7, 76, 150, 78, 192]]) (c.lineWidth = q), c.beginPath(), c.moveTo(x, y), c.lineTo(x2, y2), c.stroke();
      (c.fillStyle = "#ffd34d"), c.beginPath(), [[48, 76], [44, 36], [62, 54], [76, 28], [90, 54], [108, 36], [104, 76]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))), c.fill();
      put(c, "SÂM VƯƠNG", 214, 66, 178, 40, "#ffe08a"), put(c, "TRẺ LẠI", 214, 112, 170, 36, "#ffffff"), put(c, "20 TUỔI", 214, 150, 170, 36, "#ffffff"), put(c, "hạn dùng: còn lâu", 214, 190, 170, 20, "#ffd9a8");
    });
    const mat = (color, more) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...more });
    const white = mat("#fffdf4"), black = mat("#15171c", { roughness: 0.25 }), red = mat("#a8201a");
    const kinds = {
      giay: (id, label) => new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.004, 0.21), [white, white, mat("#ffffff", { map: paper(label), roughness: 0.9 }), white, white, white]),
      hop: () => { const face = mat("#ffffff", { map: ginseng() }); return new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.13, 0.07), [red, red, red, red, face, face]); },
      may: (id) => { const map = phone(APPS[id] ?? APPS.suadt); return new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.011, 0.175), [black, black, mat("#ffffff", { map, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.45 }), black, black, black]); },
      // Khu Bờ Bắc: thẻ tập, chồi lan, van nhựa, thùng giấy. Khối chính có chiều cao để đặt lên bàn, mấy khối nhỏ gắn theo
      the: () => {
        const map = art(340, 220, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#1f2430"), g.addColorStop(1, "#5a2030"), (c.fillStyle = g), c.fillRect(0, 0, w, h), (c.strokeStyle = "#e9c46a"), (c.lineWidth = 6), c.strokeRect(12, 12, w - 24, h - 24), put(c, "MỎI MÀ VU", w / 2, 66, w * 0.8, 46, "#ffe08a"), put(c, "THẺ TRỌN ĐỜI", w / 2, 118, w * 0.8, 34, "#ffffff"), put(c, "199.000đ", w / 2, 170, w * 0.6, 32, "#ff8f7a"); });
        return new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.006, 0.13), [red, red, mat("#ffffff", { map, roughness: 0.35 }), red, red, red]);
      },
      lan: () => {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.066, 0.03, 24), mat("#7a5234")), leaf = mat("#4f9a4a", { side: THREE.DoubleSide }), rim = mat("#ffffff", { side: THREE.DoubleSide });
        base.add(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.2, 24, 1, true).translate(0, 0.11, 0), mat("#dff3f6", { transparent: true, opacity: 0.28, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })), new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.03, 20).translate(0, 0.03, 0), mat("#e9d9a8")));
        for (let i = 0; i < 4; i++) for (const [m, k, lift] of [[rim, 1, 0], [leaf, 0.72, 0.0012]]) { const q = new THREE.SphereGeometry(1, 14, 8).scale(0.013 * k, 0.05 * (k * 0.4 + 0.6), 0.002).translate(0, 0.048, lift).rotateX(0.35 + i * 0.05).rotateY(i * 1.62).translate(0, 0.045 + i * 0.012, 0); base.add(new THREE.Mesh(q, m)); }
        return base;
      },
      van: () => {
        const blue = mat("#2f78c4"), yellow = mat("#f0b93a"), base = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.06, 20), yellow);
        base.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 18).rotateZ(Math.PI / 2), yellow), new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 12).translate(0, 0.055, 0), white), new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 10, 28).rotateX(Math.PI / 2).translate(0, 0.085, 0), mat("#d8453f")));
        for (const s of [-1, 1]) base.add(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.026, 6).rotateZ(Math.PI / 2).translate(s * 0.09, 0, 0), blue), new THREE.Mesh(new THREE.BoxGeometry(s > 0 ? 0.07 : 0.009, 0.007, s > 0 ? 0.009 : 0.07).translate(0, 0.085, 0), mat("#d8453f")));
        return base;
      },
      thung: () => {
        const card = mat("#c2955f", { roughness: 0.9 }), map = art(300, 200, (c, w, h) => { (c.fillStyle = "#c2955f"), c.fillRect(0, 0, w, h), (c.fillStyle = "#fffdf4"), c.fillRect(w * 0.14, h * 0.2, w * 0.72, h * 0.62), put(c, "BÍ MẬT", w / 2, h * 0.4, w * 0.6, 46, "#c9242e"), put(c, "đừng hỏi", w / 2, h * 0.64, w * 0.5, 30, "#25272a"); });
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.17, 0.2), [card, card, card, card, mat("#ffffff", { map, roughness: 0.9 }), card]), tape = mat("#e6d3a3", { roughness: 0.4 });
        box.add(new THREE.Mesh(new THREE.BoxGeometry(0.274, 0.003, 0.045).translate(0, 0.086, 0), tape));
        for (const s of [-1, 1]) box.add(new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.06, 0.045).translate(s * 0.136, 0.056, 0), tape));
        return box;
      },
    };
    return kinds[kind](id, label);
  }

  return { clue, carton, parcel, parcels, ITEMS, ART, SCREENS, PAPER, SLICK, LIT, item, only, put, rack, books, desk, monitor, keyboard, mouse, tower, headset, pens, mug, pad, till, binder, ream, sack, hang, bin, clock, calendar, award, socket, cooler, extinguisher, wad, incense, incenseBox, candle, ingot, pack, house, lantern, plane, stick, copier, ticketer, fountain, safe, padlock, washbed, eggs, toolboard, corkboard, trophy, kit: { box, soft, cyl, lathe, pipe, ring } };
})();
