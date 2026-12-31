// Ba kiểu buổi học không ngồi nghe giảng: soi màn hình ở phòng máy, ném bóng rổ, thuyết trình trong giảng đường.
// Buổi nào học kiểu nào thì classKind trong rules.js quyết định. Lessons gọi start(kind, done), xong thì done(được điểm cộng không, ai nói, nói gì).

const Practice = (() => {
  // Phòng máy: tên trang, bốn dòng trên màn hình. Mỗi dòng: chữ, có đáng ngờ không, cô Hà nói gì khi mình chỉ vô
  const MAILS = [
    ["Thư từ ngân hàng Sao Vàng", [
      ["Người gửi: hotro@saovang-baomat.top", true, "Đúng chỗ. Đuôi địa chỉ lạ hoắc, không phải cái in sau lưng thẻ."],
      ["Kính gửi quý khách", false, "Chào hỏi lịch sự thì chưa có tội."],
      ["Tài khoản sẽ khóa sau 30 phút", true, "Đúng chỗ. Họ giục để mình khỏi kịp gọi tổng đài."],
      ["Giờ làm việc: 8 giờ tới 17 giờ", false, "Giờ làm việc bình thường mà em. Cô cũng làm giờ đó."]]],
    ["Trang đăng nhập Cổng trường", [
      ["Địa chỉ: vensong.dang-nhap.xyz", true, "Đúng chỗ. Tên trường nằm đằng trước, còn chủ thật của trang nằm ở đuôi."],
      ["Mã số sinh viên", false, "Cổng trường hỏi mã số sinh viên là chuyện thường."],
      ["Mã OTP ngân hàng", true, "Đúng chỗ. Vô coi điểm mà đòi mã ngân hàng thì coi chừng mất nhiều hơn điểm."],
      ["Quên mật khẩu?", false, "Nút này cô bấm mỗi tháng một lần. Nó hiền."]]],
    ["Tin nhắn giao hàng", [
      ["Trả 3 nghìn phí giao lại qua link này", true, "Đúng chỗ. Ba nghìn là mồi, cái họ cần là số thẻ em gõ vô."],
      ["Đơn gồm: một đôi dép", false, "Đôi dép vô tội. Khang mà thấy là mừng lắm."],
      ["Cài ứng dụng lạ để coi đơn", true, "Đúng chỗ. Coi đôi dép mà phải cài thêm đồ thì dép này mắc quá."],
      ["Người giao gọi trước 10 phút", false, "Gọi trước là tử tế. Cho họ năm sao."]]],
    ["Tuyển thực tập sinh", [
      ["Lương 30 triệu, chưa cần biết làm gì", true, "Đúng chỗ. Cô dạy mười năm còn chưa thấy con số đó."],
      ["Làm tại văn phòng ở quận bên", false, "Có chỗ làm để tới coi thì đỡ lo. Nhớ tới coi thiệt."],
      ["Đóng 500 nghìn giữ chỗ phỏng vấn", true, "Đúng chỗ. Đi xin việc mà trả tiền trước là đi mua việc."],
      ["Mang theo hồ sơ và bút", false, "Mang bút là phải rồi. Ai cũng quên."]]],
    ["Ứng dụng Đèn Pin xin quyền", [
      ["Dùng đèn của máy", false, "Đèn pin mà không xin dùng đèn thì mới lạ."],
      ["Đọc tin nhắn của bạn", true, "Đúng chỗ. Đèn pin đọc tin nhắn chi, trong đó đâu có tối."],
      ["Dung lượng 4 MB", false, "Nhẹ vậy là tốt. Nhẹ không phải là tội."],
      ["Điều khiển màn hình", true, "Đúng chỗ. Quyền này là đưa luôn cái máy cho người ta cầm."]]],
    ["Bài đăng nhượng vé ca nhạc", [
      ["Vé hàng đầu, rẻ bằng nửa giá gốc", true, "Đúng chỗ. Hàng đầu mà rẻ hơn hàng cuối thì phải hỏi vì sao."],
      ["Đêm diễn: thứ Bảy", false, "Diễn thứ Bảy thì hợp lý. Thứ Hai mới đáng buồn."],
      ["Chuyển khoản hết trước, không gặp mặt", true, "Đúng chỗ. Vé có thật thì họ đâu ngại gặp ở cổng."],
      ["Có chỗ gửi xe", false, "Gửi xe mười nghìn, cái này thì không ai lừa nổi."]]],
  ];
  // Thuyết trình: tên bài, chữ trên màn chiếu, ba lượt hỏi. Mỗi lượt: ai hỏi, câu hỏi, câu trả lời (câu đầu đúng), nói gì khi đúng, khi sai
  const DECKS = [
    ["Năm phút đáng giá bao nhiêu?", "Dừng. Gọi lại. Rồi mới quyết.", [
      ["hs1", "Họ nói chỉ còn năm phút. Vậy sao mà chậm lại được?", ["Chuyện thật thì năm phút nữa vẫn thật", "Thì mình làm cho lẹ", "Xin họ thêm năm phút"], "Ờ ha. Deadline của thầy còn dời được mà.", "Nghe hơi run nha. Chuyện thật thì đợi được chứ."],
      ["hs2", "Mẹ gọi khóc, xin chuyển tiền liền. Cũng phải gọi lại hả?", ["Gọi lại số mẹ mình đã lưu", "Mẹ khóc thì chuyển liền", "Nhắn hỏi chính số vừa gọi"], "Một phút gọi lại, mà đỡ khóc cả tháng.", "Giọng mẹ cũng giả được đó. Số mình lưu mới chắc."],
      ["thay", "Tóm cả bài trong một câu cho thầy.", ["Dừng lại, gọi lại, rồi mới quyết", "Dạ như trên màn chiếu", "Em xin hết"], "Ngắn mà đủ. Bài thầy giảng ba tiếng cũng chỉ có vậy.", "Câu đó sinh viên nào cũng biết. Thầy cần câu dừng lại, gọi lại."]]],
    ["Tiền vô chưa mà mừng", "Ảnh chụp không phải là tiền.", [
      ["hs3", "Khách gửi ảnh đã chuyển khoản. Giao hàng được chưa?", ["Chờ app của mình báo tiền vô", "Được, ảnh rõ lắm", "Giao trước một nửa"], "Chuẩn. Ảnh đẹp thì đem dán tường.", "Mất nguyên con gấu bông vì tấm ảnh đó nha."],
      ["hs1", "Người lạ chuyển nhầm hai triệu, xin trả qua số khác. Trả sao?", ["Báo ngân hàng xử lý giùm", "Trả liền cho lịch sự", "Giữ luôn, coi như có duyên"], "Vậy là vừa tử tế vừa an toàn.", "Khoan. Để ngân hàng trả thì hai bên đều rõ ràng."],
      ["thay", "Quét mã ở quán thì nhìn chỗ nào trước?", ["Tên người nhận tiền", "Cái mã có vuông không", "Màu của tờ giấy"], "Đúng. Mã nào cũng vuông, tên người mới khác nhau.", "Nhìn tên người nhận em. Mã giả nó vuông còn đẹp hơn."]]],
    ["Mật khẩu của tui, xin đừng đoán", "Mã OTP: không đọc cho ai.", [
      ["hs2", "Xài một mật khẩu cho mười trang, dễ nhớ mà?", ["Lộ một trang là mất cả mười", "Ừ, tiện thiệt", "Chín trang thôi thì được"], "Trời, tui đang xài y chang mười trang. Lát về đổi.", "Tui tin bạn, về xài y vậy. Bạn chịu trách nhiệm nha."],
      ["hs3", "Người xưng ngân hàng xin mã OTP. Đọc không?", ["Không đọc cho ai hết", "Đọc ba số đầu thôi", "Họ biết tên mình thì đọc"], "Ngân hàng không hỏi mã đó bao giờ. Nhớ rồi.", "Tên mình in đầy trên hộp giao hàng, ai mà không biết."],
      ["thay", "Lỡ đọc mã rồi thì việc đầu tiên là gì?", ["Gọi ngân hàng khóa tài khoản liền", "Ngồi chờ coi sao", "Đổi ảnh đại diện"], "Đúng. Lỡ rồi thì lẹ, và không việc gì phải xấu hổ.", "Khóa tài khoản trước đã em. Khoản xấu hổ để sau, mà cũng khỏi cần."]]],
  ];
  const RO = { balls: 5, need: 3, wide: 0.24 }; // năm trái, vô ba là đạt, vạch xanh rộng gần một phần tư thanh

  let p = null; // buổi đang học: { kind, done, ... }
  const any = (list) => list[Math.floor(Math.random() * list.length)];
  const mixed = (n) => shuffle([...Array(n).keys()], Math.random);
  const pick = (key, list) => list[(run[key] = (run[key] ?? Math.floor(Math.random() * list.length)) + 1) % list.length];
  const campus = () => World.street.campus;

  // Ai qua phòng nào ngồi: [x, z, quay mặt, dáng]. Tan học thì ai về chỗ nấy
  const E = Math.PI / 2;
  const SEATS = {
    may: { hs1: [-16.5, 94.3, -E, "sit"], hs2: [-18.1, 90.4, -E, "phone"], hs3: [-16.5, 90.4, -E, "sit"] },
    bong: { hs1: [5.4, 99.8, 1.8, "stand"], hs2: [11.3, 99.4, -1.9, "stand"], hs3: [10.6, 100.4, -2.2, "stand"] },
    trinh: { hs1: [-10.3, 110.3, 0, "sit"], hs2: [-7.7, 110.3, 0, "phone"], hs3: [-7, 110.3, 0, "sit"], thay: [-11, 110.3, 0, "sit"], nam: [-11.7, 109, 0, "sit"], bao: [-8.4, 109, 0, "sit"] },
  };
  const SPOT = { may: "may", bong: "nemro", trinh: "sankhau" };
  let away = [];
  function gather(kind) {
    for (const [id, [x, z, turn, doing]] of Object.entries(SEATS[kind])) {
      const { g } = World.cast[id];
      g.position.set(x, 0, z), (g.rotation.y = turn), (World.cast[id].doing = doing), away.push(id);
    }
  }
  const mood = (doing) => away.forEach((id) => (World.cast[id].doing = doing));

  function start(kind, done) {
    quit();
    p = { kind, done };
    if (World.ok) World.goTo(SPOT[kind]), gather(kind);
    if (World.ok && kind === "may" && innerWidth < innerHeight) World.me.x += 0.35; // màn hình dọc thì ngồi lùi lại cho thấy hết chữ
    ({ may: mail, bong: hoops, trinh: deck })[kind]();
  }
  // Dọn chỗ: về trang đầu giữa chừng cũng gọi, buổi đó coi như chưa học
  function quit() {
    p = null;
    if (!World.ok) return;
    away.forEach(sendHome), (away = []);
    ball.visible = false;
  }
  function finish(right, who, text) {
    const { done } = p;
    p = null;
    done(right, who, text);
  }

  // ---------- Phòng máy ----------

  function mail() {
    const [title, lines] = pick("bai", MAILS);
    Object.assign(p, { title, lines, order: mixed(4), seen: {}, found: 0, miss: 0 });
    mailAsk("Màn hình này có hai chỗ đáng ngờ. Em chỉ ra cho cô coi.");
  }
  function mailAsk(text) {
    drawMail();
    Lessons.page("coha", `${text}<br><b>${p.title}</b>`, p.order.filter((i) => !(i in p.seen)).map((i) => ["mailPick", p.lines[i][0], i]));
  }
  function mailPick(arg) {
    if (p?.kind !== "may" || +arg in p.seen) return;
    const [, bad, why] = p.lines[+arg];
    p.seen[+arg] = bad;
    p[bad ? "found" : "miss"]++;
    Sound.play(bad ? "tingshort" : "bonk");
    if (p.found < 2 && p.miss < 2) return mailAsk(`${why} ${bad ? "Còn một chỗ nữa." : "Tìm lại đi em."}`);
    drawMail();
    finish(p.found === 2, "coha", p.found === 2 ? `${why} Đủ hai chỗ rồi, khỏi cần cô chỉ.` : `${why} Sai hai lần rồi, để cô khoanh cho coi.`);
  }
  const ROW = [0.3, 0.165]; // hàng đầu nằm ở đâu, mỗi hàng cao bao nhiêu, tính theo bề cao màn hình
  function drawMail() {
    if (!World.ok) return;
    const { title, lines, order, seen, found, miss } = p, over = found === 2 || miss === 2;
    campus().screen((k, w, h) => {
      const text = (s, x, y, size, color, weight = 600) => ((k.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`), (k.fillStyle = color), k.fillText(Lang.t(s), x, y, w - x - 120));
      k.textAlign = "left", k.textBaseline = "middle";
      (k.fillStyle = "#b9c4bd"), k.fillRect(0, 0, w, h), (k.fillStyle = "#1f4f96"), k.fillRect(0, 0, w, h * 0.2);
      text(title, 40, h * 0.105, 50, "#ffffff", 700);
      order.forEach((i, row) => {
        const y = h * (ROW[0] + row * ROW[1]), [line, bad] = lines[i], shown = i in seen || (over && bad);
        (k.fillStyle = shown ? (bad ? "#f0b8b1" : "#b4dab8") : "#d9dfd8"), k.fillRect(28, y - h * 0.07, w - 56, h * 0.14);
        text(line, 52, y, 46, "#0d1512", 700);
        if (!shown) return;
        k.lineWidth = 9, k.strokeStyle = bad ? "#d0342c" : "#2f8a4a", k.beginPath();
        if (bad) k.ellipse(w - 80, y, 30, 30, 0, 0, 7), k.moveTo(w - 80, y - 15), k.lineTo(w - 80, y + 4), k.moveTo(w - 80, y + 13), k.lineTo(w - 80, y + 16);
        else k.moveTo(w - 104, y), k.lineTo(w - 86, y + 20), k.lineTo(w - 54, y - 20);
        k.stroke();
      });
    });
  }

  // ---------- Giảng đường ----------

  function deck() {
    const [title, line, rounds] = pick("thuyettrinh", DECKS);
    Object.assign(p, { title, rounds, i: 0, got: 0 });
    if (World.ok) campus().slide((k, w, h) => {
      (k.fillStyle = "#24413a"), k.fillRect(0, 0, w, h);
      Print.write(k, Lang.t(title), w / 2, h * 0.4, w * 0.86, 80, { font: Print.HAND, weight: 700, color: "#fdf6dc", grow: 1 }), Print.write(k, Lang.t(line), w / 2, h * 0.66, w * 0.8, 50, { font: Print.HAND, weight: 700, color: "#ffe08a", grow: 1 });
    });
    Lessons.page("", `Bạn lên sân khấu, bài của nhóm là:<br><b>${title}</b><br>Nói xong phần chính rồi, giờ dưới khán đài giơ tay hỏi. Trả lời được hai trên ba câu là có điểm cộng.`, [["deckNext", "Mời bạn đầu tiên"]], "Giảng đường lớn");
  }
  const ASKER = { thay: undefined, hs1: "Bạn áo len", hs2: "Bạn áo xanh", hs3: "Bạn hàng đầu" };
  function deckNext() {
    if (p?.kind !== "trinh") return;
    if (World.ok) mood("sit");
    const [who, ask, answers] = p.rounds[p.i];
    p.open = true;
    Lessons.page(who, ask, mixed(3).map((i) => ["deckPick", answers[i], i]), ASKER[who]);
  }
  function deckPick(arg) {
    if (!p?.open) return;
    const [who, , , good, bad] = p.rounds[p.i], right = +arg === 0;
    p.open = false;
    p.i++, (p.got += right);
    Sound.play(right ? "votay" : "badum");
    if (World.ok && right) mood("cheer");
    if (p.i === p.rounds.length) return finish(p.got >= 2, who, `${right ? good : bad} Trả lời được ${p.got} trên 3 câu.`);
    Lessons.page(who, right ? good : bad, [["deckNext", "Mời câu kế tiếp"]], ASKER[who]);
  }

  // ---------- Bóng rổ ----------

  const ball = World.ok ? new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), new THREE.MeshStandardMaterial({ color: "#e0752a", roughness: 0.7 })) : null;
  if (ball) (ball.visible = false), (ball.castShadow = true), World.scene.add(ball);
  function hoops() {
    Object.assign(p, { i: 0, got: 0 });
    Lessons.page("phat", `Mỗi người ${RO.balls} trái, vô ${RO.need} trái là đạt. Trái bóng chạy qua chạy lại trên thanh, canh nó vô vạch xanh rồi ném.`, [["nextBall", "Cầm bóng lên"]]);
  }
  function nextBall(said = "") {
    if (p?.kind !== "bong" || p.aim) return;
    if (World.ok) World.goTo("nemro"), (ball.visible = false), p.free || mood("stand");
    Object.assign(p, { aim: true, t: 0, fly: null, mid: 0.3 + Math.random() * 0.55, speed: 0.8 + p.i * 0.1 });
    const left = (p.mid - RO.wide / 2) * 100;
    Lessons.page("", `${said}<span class="nem" aria-hidden="true"><i style="left:${left}%;width:${RO.wide * 100}%"></i><b></b></span>`, [["throwBall", "Ném!"]], `Trái ${p.i + 1} trên ${RO.balls}, đã vô ${p.got}`);
    cancelAnimationFrame(p.raf);
    p.last = performance.now(), (p.raf = requestAnimationFrame(loop));
  }
  const barAt = () => { const x = (p.t * p.speed) % 2; return x > 1 ? 2 - x : x; };
  function throwBall() {
    if (!p?.aim) return;
    p.aim = false;
    p.how = shotOf(barAt(), p.mid, RO.wide);
    p.i++, (p.got += p.how === "vo"), (p.fly = 0), (p.hit = false);
    Sound.play("whoosh");
    for (const b of document.querySelectorAll('[data-act="throwBall"]')) b.disabled = true;
  }
  const SAID = {
    vo: ["Vô! Lưới kêu cái xoẹt.", "Vô nữa! Giả bộ bình tĩnh coi.", "Vô gọn. Ai quay lại khúc đó không?"],
    ngan: ["Hụt, hơi nhẹ tay.", "Chưa tới rổ. Trái bóng đổi ý giữa đường."],
    dai: ["Quá tay, đập bảng dội ra.", "Mạnh quá. Bảng rổ xin nghỉ phép."],
  };
  function loop(now) {
    if (p?.kind !== "bong") return void (ball && (ball.visible = false));
    p.raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - p.last) / 1000);
    p.last = now;
    if (isPaused()) return;
    if (p.aim) {
      p.t += dt;
      const dot = document.querySelector(".nem b");
      return void (dot && (dot.style.left = `${barAt() * 100}%`));
    }
    if (p.fly === null) return;
    p.fly += dt;
    const s = p.fly / 0.95;
    if (ball) flyTo(s);
    if (s >= 1 && !p.hit) (p.hit = true), Sound.play(p.how === "vo" ? "tingshort" : "clack"), World.ok && p.how === "vo" && !p.free && mood("wave");
    if (p.fly < 2) return;
    p.fly = null;
    if (p.i < RO.balls) return nextBall(any(SAID[p.how]));
    finish(p.got >= RO.need, "phat", `${p.got >= RO.need ? `Vô ${p.got} trái, đạt. Tay này mai mốt bốc vác cũng được.` : `Vô ${p.got} trái. Không sao, rổ vẫn nằm đó, mai ném tiếp.`}`);
  }
  function flyTo(s) {
    const [hx, hy, hz] = SAU.hoop, z0 = 97.6, end = { vo: [hy, hz], ngan: [hy + 0.1, hz - 0.3], dai: [hy + 0.42, hz + 0.32] }[p.how];
    ball.visible = true;
    ball.rotation.x -= 0.12;
    if (s < 1) return ball.position.set(hx, 1.6 + (end[0] - 1.6) * s + 5.2 * s * (1 - s), z0 + (end[1] - z0) * s);
    // Vô rồi thì rơi thẳng xuống, trật thì dội ngược ra. Chạm đất nảy vài cái
    const u = p.fly - 0.95, down = Math.sqrt((end[0] - 0.12) / 4.9), out = p.how === "vo" ? 0.15 : 1.5;
    ball.position.set(hx + u * out * 0.35, u < down ? end[0] - 4.9 * u * u : 0.12 + Math.abs(Math.sin((u - down) * 6)) * 0.7 * Math.exp((down - u) * 2), end[1] - u * out);
  }
  // Ném chơi ngoài giờ: tốn 15 phút rảnh, không tính điểm
  function free() {
    if (!run || run.intro || run.scene || Shift.on) return;
    if (classKind(run.game) === "bong" && run.game.classes && !p) return act("classInfo", "bong");
    if (!pass(run.game, 15)) return World.ok && endTalk(), toast("Hết giờ rảnh rồi. Vô việc chính của buổi này trước.");
    quit();
    p = { kind: "bong", free: true, i: 0, got: 0, done: (right, who, text) => Lessons.page(World.ok && World.cast.phat.g.visible ? who : "", text, [["throwFree", "Ném năm trái nữa, 15 phút"], ["endLesson", "Cất bóng"]], "Sân bóng rổ") };
    nextBall();
  }

  // Phím cách, Enter hay E đều là ném. Bấm thẳng lên màn hình máy tính cũng được
  addEventListener("keydown", (e) => {
    if (!p?.aim || isPaused() || !(["Space", "Enter", "KeyE"].includes(e.code) || e.key === " ")) return;
    e.preventDefault(), e.stopImmediatePropagation();
    if (!e.repeat) act("throwBall");
  }, true);
  if (World.ok) {
    const ray = new THREE.Raycaster(), el = World.renderer.domElement;
    el.addEventListener("pointerdown", (e) => {
      if (p?.kind !== "may") return;
      const box = el.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2), World.camera);
      const [hit] = ray.intersectObject(campus().yard.pc);
      const row = hit ? Math.round((1 - hit.uv.y - ROW[0]) / ROW[1]) : -1;
      if (row >= 0 && row < 4) act("mailPick", p.order[row]);
    });
  }

  const actions = { mailPick, deckNext, deckPick, nextBall: () => nextBall(), throwBall, throwFree: free };
  return { start, quit, actions, MAILS, DECKS, get on() { return !!p; } };
})();
