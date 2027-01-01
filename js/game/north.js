// Việc thật ở Bờ Bắc: mua xe đạp để đi lại nhanh, bưng hàng ở bến ghe, lấy đồ mẹ gửi, mua gạo rau, cầm đồng hồ, học nhóm.
// Luật và số tiền nằm ở rules.js (NORTH, northOpen, doNorth). Ở đây là lời thoại, đồ vật và dòng chỉ đường.

const Bac = (() => {
  const on = () => World.ok && !!run && run.game.mode === "long" && !run.intro && !run.scene && !Shift.on;
  const left = (id) => northOpen(run.game, id);
  const bac = () => run.game.bac;
  const close = (label) => [["endTalk", label]];
  const poor = (who, need) => talk(who, `Cái này ${vnd(need)}, mà ví bạn còn ${vnd(run.game.money)}.`, close("Để bữa khác"));
  // Làm xong một việc: ghi sổ, lưu, vẽ lại
  function did(id) {
    const why = doNorth(run.game, id);
    if (!why) save(), syncWorld();
    return !why;
  }

  // ---------- Bảng việc ----------

  const deadline = () => bac().pawn + NORTH.pawnWeeks;
  const JOBS_HERE = [
    { id: "bike", name: "Mua xe đạp cũ", at: [-23.2, -45.4, "Ông Châu"], text: () => `Tiệm ông Châu, ${vnd(NORTH.bike)}. Có xe thì đi nhanh gấp đôi, đỡ trễ học trễ làm.`, done: "Xe của bạn rồi. Sáng nào xe cũng dựng gần cửa phòng." },
    { id: "load", name: "Bưng hàng ở bến ghe", at: [BEN.pile[0], -25, "Bến ghe"], text: () => `Mỗi tuần một chuyến, ${NORTH.crates} thùng, trả ${vnd(NORTH.load)} tiền mặt.`, done: "Tuần này bưng xong rồi. Tuần sau ghe lại về." },
    { id: "parcel", name: "Lấy đồ mẹ gửi", at: [23.55, -87.4, "Chị Nguyệt"], text: () => `Phòng vé bến xe giữ giùm. Khỏi mua đồ ăn, cuối tháng nhẹ ${vnd(NORTH.parcel)}.`, done: "Tháng này lấy rồi." },
    { id: "food", name: "Mua gạo rau giá ghe", at: [-56.9, -33.2, "Sạp gạo rau"], text: () => `Trả ${vnd(NORTH.food)}, cuối tháng bớt ${vnd(NORTH.foodWorth)} tiền ăn.`, done: "Tháng này mua rồi." },
    { id: "study", name: "Học nhóm ở ký túc xá", at: [-21.6, -74.2, "Bàn học nhóm"], text: () => `Mỗi tuần một lần, mất ${NORTH.study} phút, được 1 điểm cộng.`, done: "Tuần này học rồi." },
    { id: "pawn", name: "Cầm đồng hồ khi kẹt tiền", at: [7.35, -45.9, "Bà Hai Lúa"], text: () => `Được ${vnd(NORTH.pawn)}. Chuộc lại trong ${NORTH.pawnWeeks} tuần thì trả ${vnd(NORTH.pawn + NORTH.interest)}.`, done: "" },
  ];
  const stateOf = (j) => (left(j.id) ? "" : j.id !== "pawn" ? j.done : bac().pawn ? `Đồng hồ đang ở chỗ bà Hai Lúa. Hạn chuộc: ${weekName({ week: deadline() }).toLowerCase()}.` : "Quá hạn nên đồng hồ không còn nữa.");
  function list() {
    if (!World.ok || run.game.mode !== "long") return "";
    const open = JOBS_HERE.filter((j) => left(j.id)).length;
    return `<h2>Việc ở Bờ Bắc, còn ${open} việc làm được</h2><p class="small">Qua cầu sau xóm là tới. Bấm Chỉ đường thì có mũi tên dẫn đi.</p><ul class="todo">${JOBS_HERE.map((j) => {
      const text = stateOf(j);
      return `<li class="${text ? "ok" : ""}"><b>${j.name} <span>${text && j.id !== "pawn" ? "Xong" : ""}</span></b><small>${text || j.text()}</small>${!text || (j.id === "pawn" && bac().pawn) ? button("northWay", "Chỉ đường", j.id) : ""}</li>`;
    }).join("")}</ul>`;
  }
  // Mũi tên: tới nơi thì tắt
  function target() {
    const j = run?.north && JOBS_HERE.find((x) => x.id === run.north);
    if (!j) return null;
    if (Math.hypot(j.at[0] - World.me.x, j.at[1] - World.me.z) < 4) return (run.north = ""), null;
    return j.at;
  }

  // ---------- Nói chuyện với từng người ----------

  function offer(who) {
    if (!on()) return [];
    const b = bac();
    return {
      chau: left("bike") ? [["northBike", `Mua chiếc xe cũ màu cam, ${vnd(NORTH.bike)}`]] : [],
      muoi: [...(left("load") ? [["northLoad", `Bưng ${NORTH.crates} thùng, ${vnd(NORTH.load)}`]] : []), ...(left("food") ? [["northFood", `Mua gạo rau, ${vnd(NORTH.food)}`]] : [])],
      nguyet: left("parcel") ? [["northParcel", "Lấy thùng đồ mẹ gửi"]] : [],
      hailua: b.pawn ? [["northRedeem", `Chuộc đồng hồ, ${vnd(NORTH.pawn + NORTH.interest)}`]] : left("pawn") ? [["northPawn", "Cầm cái đồng hồ ba cho"]] : [],
      nghiem: left("study") ? [["northStudy", `Vô học nhóm, ${NORTH.study} phút`]] : [],
    }[who] ?? [];
  }

  const actions = {
    northWay(id) {
      run.north = id;
      closePhone();
      toast(`Đi theo mũi tên tới: ${JOBS_HERE.find((j) => j.id === id).at[2]}.`);
    },
    northBike: () => talk("chau", `${vnd(NORTH.bike)}, xe cũ mà ông mới thay thắng với hai cái lốp. Có giấy mua bán đàng hoàng. Mua xe cũ ở đâu cũng vậy, không có giấy thì đừng lấy.`, [["northBuyBike", `Mua, trả ${vnd(NORTH.bike)}`], ["endTalk", "Để em nghĩ thêm"]]),
    northBuyBike() {
      if (run.game.money < NORTH.bike) return poor("chau", NORTH.bike);
      if (!did("bike")) return;
      World.bike.park(-24, -51.6, Math.PI / 2), keepBike();
      talk("chau", "Giấy của con đây. Xe ông dắt ra trước cửa rồi đó. Đạp cho đều, tới khúc đông người thì bóp thắng trước.", close("Dạ, con cảm ơn ông"));
      toast("Bạn có xe đạp rồi. Lại gần xe bấm để lên, bấm lần nữa để xuống.");
    },
    bikeOn: () => World.bike.on() && Sound.play("click"),
    bikeOff() {
      const why = World.bike.off();
      if (why) return toast(why === "duong" ? "Đang giữa đường xe chạy. Đạp vô lề rồi hãy xuống." : "Chỗ này chật quá, không dựng xe được.");
      Sound.play("click"), keepBike();
    },
    northLoad: () => talk("muoi", `Ghe mới về, ${NORTH.crates} thùng nằm đầu cầu ván. Con bưng từng thùng lên xe ba gác giùm chú. Đủ ${NORTH.crates} thùng chú trả ${vnd(NORTH.load)} liền tay. Làm ở đây không ai bắt đóng cọc trước hết.`, [["endTalk", "Dạ, để con bưng"]]),
    northTake() {
      if (!on() || !left("load")) return;
      World.carry(true), Sound.play("paper"), sync();
      if (!loaded(run.game)) toast("Bưng tới xe ba gác trên bờ.");
    },
    northDrop() {
      if (!World.carrying) return;
      World.carry(false), Sound.play("bonk");
      const n = loaded(run.game), last = n + 1 === NORTH.crates;
      did("load"), fall(World.wharf.cart[n]);
      if (!last) return toast(`Được ${n + 1} trên ${NORTH.crates} thùng.`);
      tingTing(), toast(`Đủ ${NORTH.crates} thùng. Chú Mười trả liền ${vnd(NORTH.load)}.`);
    },
    northFood() {
      if (!on()) return;
      if (!left("food")) return talk("muoi", "Tháng này con mua rồi. Ăn hết bao gạo đó đi, tháng sau ghe lại về.", close("Dạ"));
      if (run.game.money < NORTH.food) return poor("muoi", NORTH.food);
      did("food"), Sound.play("paper");
      talk("muoi", `Gạo, trứng, rau đủ ăn mười ngày. Cuối tháng con bớt được ${vnd(NORTH.foodWorth)} tiền ăn.`, close("Dạ, con cảm ơn chú"));
    },
    northParcel() {
      if (!did("parcel")) return;
      Sound.play("paper");
      talk("nguyet", `Đúng tên, đúng số điện thoại. Thùng của em đây: gạo, mắm, hũ muối mè. Tiền xe mẹ trả ở quê rồi. Ai gọi bảo chuyển tiền mới cho lấy đồ thì em cứ cúp máy, ra đây hỏi chị.`, close("Dạ, em nhớ rồi"));
      toast(`Có đồ ăn ở quê gửi lên. Cuối tháng bớt ${vnd(NORTH.parcel)} tiền ăn.`);
    },
    northPawn: () => talk("hailua", `Đồng hồ này bà cầm ${vnd(NORTH.pawn)}. Lãi ${vnd(NORTH.interest)}, ghi rõ trên giấy. Trong ${NORTH.pawnWeeks} tuần con đem ${vnd(NORTH.pawn + NORTH.interest)} tới thì lấy về, quá hạn là mất đồng hồ. Còn vay trên mạng mà không thấy ghi lãi thì đừng bấm.`, [["northPawnOk", `Cầm, nhận ${vnd(NORTH.pawn)}`], ["endTalk", "Thôi, con giữ lại"]]),
    northPawnOk() {
      if (!did("pawn")) return;
      tingTing();
      talk("hailua", `Giấy của con đây. Hạn chuộc là ${weekName({ week: deadline() }).toLowerCase()}. Nhớ nghe, đồ ba cho mà.`, close("Dạ, con nhớ"));
    },
    northRedeem() {
      const price = NORTH.pawn + NORTH.interest;
      if (run.game.money < price) return poor("hailua", price);
      if (!did("redeem")) return;
      Sound.play("win");
      talk("hailua", "Đủ rồi. Đồng hồ của con đây, kim vẫn chạy. Bà xé giấy trước mặt con luôn.", close("Dạ, con cảm ơn bà"));
    },
    northStudy() {
      if (!on()) return;
      const g = run.game, no = (text) => talk("", text, close("Ừ"), "Bàn học nhóm");
      if (!left("study")) return no("Tuần này nhóm học xong rồi. Tuần sau mấy bạn lại ngồi đây.");
      if (timeOf(g) !== "khuya" && freeLeft(g) < NORTH.study) return no(`Học nhóm mất ${NORTH.study} phút, mà bạn sắp trễ giờ. Để buổi khác ghé lại.`);
      const miss = close("Cảm ơn mấy bạn");
      fade("Học nhóm với mấy bạn ký túc xá", () => {
        did("study");
        talk("", `Giải xong ba bài khó. Được 1 điểm cộng, tháng này có ${g.marks} điểm.`, miss, "Bàn học nhóm");
      }, `${NORTH.study} phút sau`);
    },
  };

  // ---------- Đồ vật ----------

  const keepBike = () => ((bac().at = World.bike.at), save());
  // Thùng rơi xuống xe ba gác rồi nằm yên
  function fall(g) {
    const y = (g.userData.y ??= g.position.y), from = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - from) / 380), b = k < 0.6 ? 1 - (k / 0.6) ** 2 : Math.sin(((k - 0.6) / 0.4) * Math.PI) * 0.12;
      g.position.y = y + b * 0.4;
      if (k < 1) requestAnimationFrame(step);
      else g.position.y = y;
    };
    requestAnimationFrame(step);
  }
  if (World.ok) {
    const [px, , pz] = BEN.pile, [qx, qy, qz] = BEN.cart;
    World.thing(() => `Bưng một thùng, ${loaded(run.game)}/${NORTH.crates}`, [px, 0, pz], [1.9, 0.75, 0.6], "northTake", "", () => on() && !World.carrying && left("load"));
    World.thing("Để thùng lên xe", [qx - 0.28, qy - 0.2, qz], [1.8, 1.1, 1.15], "northDrop", "", () => on() && World.carrying);
    World.thing("Học nhóm", [-21.6, 0, -75.4], [1.3, 1, 1.3], "northStudy", "", on);
    World.thing("Mua gạo, rau đủ 10 ngày, 150K", [-56.9, 0.85, -34.5], [1.9, 0.9, 1], "northFood", "", on);
    World.movingThing("Lên xe đạp", World.bike.g, 1.2, 1.15, "bikeOn", "", () => !!run && !Shift.on && World.bike.g.visible && !World.carrying);
  }
  let shown = null;
  function sync() {
    if (shown !== run) (shown = run), World.bike.hide(); // mở ván khác thì xe về chỗ của ván đó
    const { pile, cart } = World.wharf, long = run?.game.mode === "long", n = long ? loaded(run.game) : 0, held = World.carrying ? 1 : 0;
    pile.forEach((g, i) => (g.visible = i < pile.length - n - held)); // bưng từ trên xuống
    cart.forEach((g, i) => (g.visible = i < n));
    if (!long || left("bike")) return World.bike.hide();
    if (!World.bike.g.visible) World.bike.park(...(bac().at ?? [-24, -51.6, Math.PI / 2]));
  }
  // Đầu tháng có đồ quê gửi lên. Giấy cầm đồ gần tới hạn thì nhắc
  function weekly() {
    const g = run.game;
    if (!World.ok || g.mode !== "long") return;
    if (g.week % 4 === 1) run.news.push(["quests", "Mẹ", "Mẹ gửi thùng đồ ăn ra bến xe Bờ Bắc, con ghé chị Nguyệt lấy nha", "quests", ""]);
    if (bac().pawn && g.week === deadline()) run.news.push(["quests", "Bà Hai Lúa", "Tuần này là hạn cuối chuộc đồng hồ đó con", "quests", ""]);
    if (bac().lost === g.week) run.news.push(["quests", "Bà Hai Lúa", "Quá hạn rồi con ơi, bà phải bán cái đồng hồ", "quests", ""]);
  }
  // Ngủ dậy thì xe ở gần cửa phòng
  const home = () => run && run.game.mode === "long" && !left("bike") && (World.bike.home(), keepBike());
  return { actions, offer, list, sync, target, weekly, home };
})();
