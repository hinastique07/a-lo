// Cảnh phim: vài cú máy ngắn, hai viền đen, một câu dẫn. Bấm phím hay chạm vào màn hình là bỏ qua được ngay.
// Cách dùng: Film.play("moDau", () => vào chơi). Máy không có 3D thì chạy thẳng phần sau.
//
// Một cảnh là danh sách cú máy. cam, at, s, zoom, blur xem World.film. Thêm:
//   say: câu dẫn, big: tên cảnh chữ lớn, time và rain: đổi giờ đổi trời, run: việc cần bày ra trước khi máy quay, dip: cú này mở ra từ màn đen
const Film = (() => {
  const el = document.getElementById("film"), textEl = el.querySelector("p");
  let on = null;

  const { cast } = World;
  // Năm cái điện thoại của kẻ lừa lần lượt đổi màn hình. state: 0 đang đóng vai, 1 bị chặn, 2 có tiền vô
  function phones(state) {
    World.stage("o").show(state, 0);
    for (let i = 1; i <= 5; i++) setTimeout(() => on && (World.stage("o").show(state, i), Sound.play(state === 1 ? "wrong" : "ting")), 500 + i * 330);
  }
  const O = O_LUA, Q = QUE;
  const abi = () => { const { x, z } = World.dog.position; return [x * 0.6, 0.42, z]; };
  const LUNG = { cam: [[0.95, 1.6, O + 1.85], [0.6, 1.42, O + 1.15]], at: [[-0.1, 1, O - 0.7], [-0.05, 0.94, O - 0.7]], stage: "o", time: "khuya", rain: false }; // nhìn qua vai kẻ lừa
  const MAT = { cam: [[-0.95, 1.05, O - 1.3], [-0.6, 1.02, O - 1.2]], at: [[0.05, 1.02, O + 0.4], [0.05, 1.05, O + 0.4]], stage: "o", rain: false }; // nhìn thẳng vô chỗ đáng lẽ là khuôn mặt

  const SCENES = {
    timTro: [
      { cam: [[36.5, 3.4, -62.5], [33.5, 2.5, -64.5]], at: [[28, 1.6, -69.6]], s: 4.6, time: "chieu", rain: false, say: "Tháng 9. Bạn vừa đậu đại học, xuống xe với một cái vali và một cái bụng đói." },
      { cam: [[0.6, 7.5, -57], [0, 4.6, -43]], at: [[0, 2, -30], [0, 2.4, -8]], s: 4.8, say: "Thành phố này còn bốn phòng trống. Và một phòng chỉ có trên mạng." },
      { cam: [[26.6, 1.7, -65.4], [26.1, 1.5, -66.4]], at: [[25.7, 1, -69.2]], s: 3, big: "Tìm trọ" },
    ],
    moDau: [
      { cam: [[0, 17, -20], [0, 12.5, -10], [0, 7, -2]], at: [[0, 3, 18], [0, 1.4, 24]], s: 5.2, time: "chieu", rain: false, say: "Tháng 9. Một thành phố lạ, một con hẻm nhỏ." },
      { cam: [[14.5, 2.5, 49.4], [8.6, 2.3, 49.2]], at: [[0, 2.3, 41], [-6, 2, 43]], s: 4, blur: 0.5, say: "Ở đây ai cũng vội, và ai cũng có lúc cần nhờ một chuyện." },
      { cam: [[-10, 7.2, 43], [-10, 6.1, 51]], at: [[-10, 3.4, 66], [-10, 4, 72]], s: 4, say: "Bạn vừa đậu đại học, lên đây ở trọ một mình." },
      { cam: [[0.7, 0.62, 33.6], [0.5, 0.5, 34.2]], at: abi, s: 4.4, zoom: 0.62, blur: 0.8, say: "Đây là Abi. Người duy nhất trong hẻm chưa từng hỏi mượn tiền ai.", run() { World.cock.visible = false, World.dog.position.set(0.1, 0, 25), World.dogGo(0, 32.2, () => World.dogTrick("ngoi")); } },
      { ...LUNG, s: 4.2, dip: true, say: "Còn người này thì đang coi hôm nay nên xưng là ai.", run: () => (World.stage("o").show(0), (World.cock.visible = true)) },
      { cam: [[-4.1, 1.35, 18.35], [-4.3, 1.06, 18.05]], at: [[-4.42, 0.76, 17.68]], s: 3, zoom: 0.62, stage: null, dip: true, big: "À lố?", run() { World.deskPhone.visible = true, Sound.play("ring"); } },
    ],
    soatve: [
      { cam: [[14.5, 2.5, 49.4], [8.6, 2.3, 49.2]], at: [[0, 2.3, 41], [-6, 2, 43]], s: 3.6, time: "sang", say: "Hai tháng rồi. Bạn đã biết quán nào rẻ, đường nào tắt, và ví mình mỏng cỡ nào." },
      { cam: [[-7, 2.2, -3.6], [-8.4, 1.9, -2.4]], at: [[-14, 1.8, 3]], s: 3.8, time: "toi", big: "Tự lo" },
    ],
    tet: [
      { cam: [[0, 6.4, 38], [0, 3, 36]], at: [[0, 1.6, 22]], s: 3.6, time: "chieu", say: "Cuối năm. Ai cũng cần tiền về quê, kẻ lừa cũng vậy." },
      { cam: [[9.2, 1.9, 44.4], [8.4, 1.6, 42.4]], at: [[7.6, 1.45, 39.9]], s: 3.8, time: "toi", stage: "ve", dip: true, big: "Về quê" },
    ],
    taikhoan: [
      { ...LUNG, s: 3.8, say: "Có người đang đoán mật khẩu của bạn. Lần thứ mười bảy.", run: () => World.stage("o").show(0) },
      { cam: [[-3.7, 1.5, 19.3], [-3.95, 1.2, 18.6]], at: [[-4.42, 0.8, 17.68]], s: 3.6, stage: null, dip: true, big: "Bị nhắm tới", run: () => (World.deskPhone.visible = true) },
    ],
    cuocgoi: [
      { cam: [[-12.5, 5.2, 45], [-7, 4.6, 44.8]], at: [[2, 2.4, 43]], s: 3.8, time: "khuya", rain: true, say: "Cả năm nay có người ghi chép về bạn. Cuốn sổ đó sắp đầy rồi." },
      { ...MAT, s: 3.8, dip: true, big: "Cuộc gọi cuối", run: () => World.stage("o").show(0) },
    ],
    veNha: [
      { cam: [[5.4, 3.4, Q + 8], [1.6, 1.7, Q + 3]], at: [[0, 1.5, Q - 3], [0, 1, Q - 0.6]], s: 5, say: "Bốn tháng mới về. Mái nhà hình như thấp xuống một chút." },
    ],
    // Vụ lừa đầu tiên bạn sập, và vụ đầu tiên bạn chặn được
    sap: [
      { ...LUNG, s: 4.4, say: "Tiền của bạn vừa tới một căn phòng mà bạn chưa từng thấy.", run: () => phones(2) },
      { ...MAT, s: 4, say: "Hắn không cần biết bạn là ai. Hắn chỉ cần bạn vội.", run: () => (cast.trom.doing = "cheer") },
    ],
    chan: [
      { ...LUNG, s: 4.4, say: "Có người vừa bỏ cả buổi chiều mà không được đồng nào.", run: () => phones(1) },
      { ...MAT, s: 4, say: "Tất cả chỉ vì bạn chịu khó hỏi lại một câu.", run: () => (cast.trom.doing = "phone") },
    ],
    cuoi: [
      { cam: [[-0.3, 3.4, 36.4], [-0.3, 1.9, 32.6]], at: [[0, 2, 18]], s: 4, time: "khuya", rain: true, say: "Mưa từ chiều. Hẻm vắng hơn mọi hôm." },
      { ...MAT, s: 3.8, dip: true, say: "Có người vừa mở cuốn sổ ra, tới đúng trang có tên bạn.", run: () => World.stage("o").show(0) },
      { cam: [[-4.1, 1.35, 18.35], [-4.3, 1.02, 18]], at: [[-4.42, 0.76, 17.68]], s: 2.6, zoom: 0.6, stage: null, dip: true, run() { World.deskPhone.visible = true, Sound.play("ring"); } },
    ],
    doanVien: [
      { cam: [[-0.9, 3, 36.4], [-0.3, 1.75, 32.6]], at: [[0, 1.7, 22], [0, 1, 28.9]], s: 5, say: "Bàn trà đá tối nay phải kê thêm ghế." },
    ],
    het: [
      { cam: [[-0.3, 1.9, 32.4], [-0.5, 4.4, 34.6], [-0.5, 9.5, 37]], at: [[0, 1, 28.9], [0, 2.4, 22]], s: 5, say: "Rồi sẽ lại có người nhắn tới, gấp lắm." },
      { cam: [[0, 12, -14], [0, 16, -20]], at: [[0, 3, 20], [0, 6, 20]], s: 4.6, time: "khuya", say: "Bạn biết phải làm gì rồi: gọi lại, hỏi một câu." },
    ],
    vangTanh: [
      { cam: [[-0.4, 3, 36.4], [-0.4, 1.9, 33]], at: [[0, 1.8, 20]], s: 4.4, time: "khuya", say: "Hẻm vẫn sáng đèn. Chỉ là không ai gõ cửa phòng bạn." },
    ],
  };

  SCENES.nhanPhong = SCENES.moDau.slice(3).map((shot, i) => (i ? shot : { ...shot, time: "toi", rain: false })); // đã coi cảnh thành phố lúc đi tìm trọ rồi
  function play(name, done) {
    const shots = SCENES[name];
    if (!World.ok || !shots || on) return done();
    if (document.pointerLockElement) document.exitPointerLock();
    const mine = (on = { at: performance.now(), end: null }), was = { time: World.time, rain: World.rain, stage: World.staged, phone: World.deskPhone.visible };
    mine.end = () => {
      if (on !== mine || mine.over) return; // hết phim đúng lúc đang bấm bỏ qua thì cũng chỉ kết thúc một lần
      mine.over = true;
      el.classList.add("dip");
      setTimeout(() => {
        on = null;
        World.cut();
        World.stage(was.stage);
        World.deskPhone.visible = was.phone;
        World.cock.visible = true;
        World.setRain(was.rain);
        World.setTime(was.time, true);
        el.hidden = true;
        document.body.classList.remove("filming");
        done();
      }, 260);
    };
    el.hidden = false;
    document.body.classList.add("filming");
    World.film(shots, (i) => {
      const { say = "", big = "", time, rain, stage, run: ready, dip } = shots[i];
      if (dip || !i) el.classList.add("dip"), setTimeout(() => on === mine && el.classList.remove("dip"), 60);
      if (rain !== undefined) World.setRain(rain);
      if (time) World.setTime(time, true);
      if (stage !== undefined) World.stage(stage);
      ready?.();
      textEl.className = big ? "big" : "";
      textEl.textContent = big || say;
    }).then(mine.end);
  }

  // Mỗi ván chiếu một lần thôi, xem đi xem lại là hết hay
  function once(name, done) {
    if ((run.films ??= []).includes(name)) return done();
    run.films.push(name);
    play(name, done);
  }

  // Bấm gì cũng bỏ qua, trừ cú bấm vừa mở cảnh này
  const skip = (e) => {
    if (!on) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat && performance.now() - on.at > 350) on.end();
  };
  addEventListener("keydown", skip, true);
  addEventListener("pointerdown", skip, true);

  return { play, once, SCENES, get on() { return !!on; } };
})();
