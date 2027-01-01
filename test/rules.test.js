// Tự kiểm tra luật chơi. Chạy: node test/rules.test.js
const assert = require("node:assert");
const content = require("../js/content/content.js");
const templates = require("../js/content/cases.js");
const rules = require("../js/game/rules.js");
// Mấy bài cũ viết từ hồi ai cũng làm ở quán chị Trúc
const r = { ...rules, newLongGame: (...a) => Object.assign(rules.newLongGame(...a), { job: "cafe" }) };
const { HISTORY, OLD_GROUP, digHistory } = require("../js/content/history.js");

function start(s, slot) {
  const d = r.buildCase(slot, templates, content);
  r.openCase(s, d);
  return d;
}

// ---------- Bản 5 phút ----------
{
  const s = r.newQuickGame();
  const [linh, di, khang] = s.plan.map((slot) => start(s, slot));
  r.help(s, linh); // giả: mất hết 1 triệu
  assert.equal(s.money, 0);
  r.help(s, di); // hết tiền thì không giúp được nữa
  assert.equal(s.cases[di.id].outcome, null);
  r.refuse(s, di);
  assert.equal(s.points.me, 20);
  assert.equal(r.whoCalls(s), "linh");
  r.help(s, khang); // nhận việc, rồi bị đòi cọc ngay trong tuần
  assert.equal(s.money, 100000);
  assert.ok(r.isWaiting(s, khang));
  r.help(s, khang);
  assert.equal(s.lastTrap, "viec");
}
{
  const s = r.newQuickGame();
  const [linh, di] = s.plan.map((slot) => start(s, slot));
  r.help(s, di);
  assert.equal(s.points.me, 75);
  r.check(s, linh, "khang");
  assert.equal(s.cases[linh.id].known, false); // hỏi Khang chưa đủ kết luận
  r.check(s, linh, "linh");
  r.refuse(s, linh, "sai"); // biết chắc là giả thì báo luôn cho Linh, không tốn thêm buổi
  assert.equal(s.points.linh, 75);
  assert.deepEqual([s.slots, s.warned], [1, ["linh"]]);
  r.endWeek(s);
  assert.equal(s.money, 1160000); // vụ thật được trả lại, buổi còn dư thì đi làm một ca
}

// ---------- Mọi lời nhờ: công bằng và đủ chữ ----------
for (const [tpl, t] of Object.entries(templates)) {
  t.variants.forEach((v, i) => {
    for (const real of [true, false]) for (const hard of [true, false]) for (const offline of [true, false]) {
      const d = r.buildCase({ id: "x", tpl, v: i, real, hard, offline, urged: true }, templates, content);
      const name = `${tpl} ${i} ${real ? "thật" : "giả"} ${hard ? "khó" : "dễ"}`;
      assert.ok(Object.values(d.checks).some((c) => c.solid), name + ": phải có cách xác minh");
      for (const text of [...d.open, ...d.later, d.secret, d.receiver, d.warnReply, d.paid, d.refused, ...d.news, ...d.clues, ...d.post]) assert.ok(text, name + ": thiếu chữ");
      for (const what of ["why", "account", "call", "proof"]) assert.ok(d.turns[what].ask && d.turns[what].reply.every((x) => x.image ? x.caption : x), `${name}: thiếu câu ${what}`);
      assert.equal(d.turns.account.reply[0], d.receiver, name);
      if (d.trial && !real) assert.ok(d.turns.coc.ask && d.turns.coc.reply[0], name);
      // Hỏi lại chuyện cũ: người thật và kẻ đọc trộm được tin cũ thì nói đúng, kẻ giả vụng thì nói sai, số lạ thì né
      assert.equal(d.recall, real || v.kind === "victim" ? "right" : !hard ? "wrong" : v.unknown ? "vague" : "right", name);
      if (d.trial) assert.ok(d.trialReply && d.deposit, name);
      for (const [who, c] of Object.entries(d.checks)) assert.ok(c.reply && (who === "portal" || content.people[who] || content.places[who]), name + " " + who);
    }
  });
}

// ---------- Tin nhắn cũ ----------
{
  const secrets = /muối mè|muoi me|bánh tráng|nồi cơm cháy|cháy nồi|trễ 15|đi nhầm hẻm|điểm danh hộ|200 nghìn/i; // chuyện chỉ hai người biết thì không được để lộ trong tin cũ
  for (const [who, h] of Object.entries({ ...HISTORY, nhom: OLD_GROUP })) {
    for (const x of [...h.core, ...h.pool]) {
      assert.ok(x.at && x.day && x.chat, who);
      assert.ok(!secrets.test(x.chat + x.ask + x.right), `${who}: ${x.day} lộ chuyện riêng`);
      if (x.ask) assert.ok(x.right && x.wrong && x.right !== x.wrong, who + ": " + x.ask);
    }
    assert.ok(h.chitchat.length >= 5 && h.chitchat.every(([a, b]) => a && b), who);
  }
  const names = JSON.stringify(digHistory({}, r.makeRandom(1)).chats);
  for (const name of ["LE MINH QUAN", "TRAN DUY KHANG", "NGUYEN THI THAO", "Tam Duc", "Minh Tâm"]) assert.ok(names.includes(name), name + " phải có trong tin cũ để so");
  const seen = new Set();
  for (let seed = 1; seed <= 300; seed++) for (const trait of [0, 1]) {
    const traits = Object.fromEntries(r.PEOPLE_IDS.map((p) => [p, trait]));
    const { chats, recall } = digHistory(traits, r.makeRandom(seed));
    for (const p of r.PEOPLE_IDS) {
      assert.ok(chats[p].length >= 12 && recall[p].length >= 2, `${p} mã ${seed}`);
      assert.ok(chats[p].every((m) => m.text || (m.image && m.caption)), p);
      assert.equal(chats[p][0].from, "day");
    }
    seen.add(JSON.stringify(chats));
  }
  assert.ok(seen.size > 500); // ván nào cũng khác
  assert.deepEqual(digHistory({}, r.makeRandom(7)), digHistory({}, r.makeRandom(7)));
}

// Người thật mà bị nói là giả thì buồn nhất, hỏi thăm mỗi tuần tính một lần
{
  const slot = { id: "a", tpl: "muon", v: 0, real: true, hard: true };
  const after = (fn) => { const s = r.newQuickGame(), d = start(s, slot); fn(s, d); return s; };
  assert.deepEqual(["giup", "lua", "sai"].map((why) => after((s, d) => r.refuse(s, d, why)).points.linh), [32, 20, 10]);
  const s = r.newLongGame(1, templates), was = s.points.vy;
  assert.ok(r.greet(s, "vy"));
  assert.equal(r.greet(s, "vy"), false);
  assert.equal(s.points.vy, was + 1);
}

// ---------- Ván 9 tháng: thử 2.000 mã ván ----------
for (let seed = 1; seed <= 2000; seed++) {
  const s = r.newLongGame(seed, templates);
  assert.equal(s.plan.length, 12);
  assert.equal(s.plan.filter((p) => p.real).length, 6);
  const byWeek = {};
  for (const p of s.plan) {
    assert.ok(p.week >= 2 && p.week <= 32);
    (byWeek[p.week] ??= []).push(templates[p.tpl].variants[p.v].from);
  }
  for (const froms of Object.values(byWeek)) {
    assert.ok(froms.length <= 3);
    assert.equal(new Set(froms).size, froms.length);
  }
  // Kẻ lừa đảo học xong thì số thật và giả vẫn bằng nhau
  s.week = 5;
  r.learn(s, "muon");
  r.learn(s, "viec");
  assert.equal(s.plan.filter((p) => p.real).length, 6);
}
assert.deepEqual(r.newLongGame(417, templates), r.newLongGame(417, templates)); // cùng mã, cùng ván

// Cắt liên lạc, chi phí tháng, vay và trả nợ
{
  const s = r.newLongGame(1, templates);
  const d = start(s, { id: "t", tpl: "truong", v: 0, real: true, hard: true });
  s.points.quan = 59;
  r.refuse(s, d);
  assert.deepEqual(s.gone, ["quan"]);
  assert.equal(r.meet(s, "quan"), false);

  const paid = start(s, { id: "p", tpl: "truong", v: 1, real: true, hard: true });
  r.help(s, paid);
  assert.equal(r.monthDue(s), 3400000); // khoản thật đã đóng thì trừ khỏi chi phí tháng

  s.money = 1000000;
  s.points.linh = 80;
  s.points.me = 80;
  assert.equal(r.payMonth(s), false);
  assert.equal(r.borrow(s, "linh"), 2000000);
  assert.equal(r.borrow(s, "linh"), 0); // mỗi người một lần
  assert.equal(r.borrow(s, "me"), 400000);
  assert.ok(r.payMonth(s));
  assert.equal(s.money, 3600000); // trả xong thì mẹ gửi tiền tháng mới
  assert.equal(r.monthDue(s), 6800000);
  s.money = 5000000;
  assert.equal(r.ending(s), "warm"); // còn nợ 2,4 triệu nên chưa đủ 3 triệu
}

// Tự đứng quầy: tiền công ghi sổ, cuối tháng mới lãnh. Gọi không được thì gặp tận mặt vẫn hỏi được
{
  const s = r.newLongGame(3, templates);
  assert.ok(r.work(s, 25000));
  assert.equal(s.money, 4600000);
  assert.equal(s.wages, 135000);
  assert.deepEqual([r.endWeek(s), s.money, s.wages], [{ shifts: 2, wage: 0, repaid: [] }, 4600000, 455000]);
  assert.equal(r.advance(s, 100000), 100000); // ứng trước thì sổ bớt đi, tổng không đổi
  assert.deepEqual([s.money, s.wages], [4700000, 355000]);
  assert.equal(r.advance(s, 9e6), 355000);
  assert.equal(r.advance(s, 9e6), 0);
  s.wages = 1000;
  s.gone = ["vy"];
  assert.equal(r.advance(s, 9e6), 0); // mất chị Trúc thì không ai cho ứng
  s.gone = [];
  s.worked = 8;
  assert.equal(r.work(s), false);

  const d = start(s, { id: "o", tpl: "muon", v: 0, real: false, hard: true, offline: true });
  r.check(s, d, "linh");
  assert.equal(s.cases.o.known, false);
  assert.ok(r.check(s, d, "linh", true));
  assert.ok(s.cases.o.known);
  assert.equal(r.check(s, d, "linh", true), false);
}

// Tối đa 8 ca mỗi tháng, việc giả tuần sau mới đòi cọc
{
  const s = r.newLongGame(2, templates);
  const job = start(s, { id: "j", tpl: "viec", v: 0, real: false, hard: true });
  r.help(s, job);
  assert.equal(r.isWaiting(s, job), false);
  const money = s.money;
  assert.deepEqual([1, 2, 3, 4].map(() => r.endWeek(s)).map((w) => [w.shifts, w.wage]), [[3, 0], [3, 0], [2, 0], [0, 1280000]]);
  assert.equal(s.money, money + 1280000);
  assert.ok(r.isWaiting(s, job));
}

// Ván lưu từ bản cũ thiếu ô mới thì được thêm vào, ô cũ giữ nguyên
{
  const old = r.newLongGame(9, templates);
  old.money = 123;
  delete old.keeps;
  delete old.oddDone;
  delete old.wages;
  const s = r.fillGame(JSON.parse(JSON.stringify(old)));
  assert.equal(s.money, 123);
  assert.ok(r.meet(s, "linh"));
  assert.deepEqual(s.keeps, ["linh"]);
  s.met = []; // qua tháng mới gặp lại thì không tặng thêm
  r.meet(s, "linh");
  assert.deepEqual(s.keeps, ["linh"]);
}

// Mưa và vật lạ: cùng mã ván thì giống nhau, xử lý mỗi tuần một lần
{
  let rainy = 0, odd = 0, weeks = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const s = r.newLongGame(seed, templates);
    let last = null;
    for (s.week = 1; s.week <= 36; s.week++) {
      const kind = r.oddOf(s);
      assert.equal(kind, r.oddOf(s));
      if (kind) assert.notEqual(kind, last);
      last = kind;
      weeks += 1;
      odd += kind ? 1 : 0;
      rainy += r.isRainy(s) ? 1 : 0;
      if (s.week === 1) assert.equal(r.isRainy(s), false);
      if (s.week === 35) assert.ok(r.isRainy(s));
    }
  }
  assert.ok(rainy / weeks > 0.28 && rainy / weeks < 0.4, "mưa " + rainy / weeks);
  assert.ok(odd / weeks > 0.6 && odd / weeks < 0.8, "vật lạ " + odd / weeks);

  for (const [kind, { who, money = 0, points = 0 }] of Object.entries(r.ODD_RULES)) {
    assert.ok(money <= 50000 && points <= 3);
    const at = () => {
      const s = r.newLongGame(5, templates);
      while (r.oddOf(s) !== kind || r.oddIsReal(s)) s.week += 1;
      return s;
    };
    const good = at(), bad = at(), poor = at(), before = good.points[who];
    assert.equal(r.handleOdd(good, true), 0);
    assert.equal(good.points[who], before + 5);
    assert.equal(r.handleOdd(good, true), null);
    assert.equal(r.oddNow(good), null);
    assert.equal(r.handleOdd(bad, false), money);
    assert.equal(bad.money, 4600000 - money);
    assert.equal(bad.points[who], before - (money ? 0 : points));
    poor.money = 0; // ví trống thì không bị âm tiền
    assert.equal(r.handleOdd(poor, false), 0);
    assert.equal(poor.money, 0);
    assert.ok(content.xom.odds[kind].choices.some(([k]) => k === "right") && content.xom.odds[kind].texts.length === 3 && content.xom.odds[kind].right.length === 3 && content.xom.odds[kind].wrong, kind);
  }
}

// Bàn phát quà: có lúc là bàn thật, né luôn bàn thật thì mất lòng chứ không mất tiền. Khuya thì bàn dọn về
{
  const s = r.newLongGame(5, templates), { quayqua } = content.xom.odds;
  while (!r.oddIsReal(s)) s.week += 1;
  const had = s.points.quan;
  assert.equal(r.handleOdd(s, false), 0);
  assert.deepEqual([s.money, s.points.quan], [4600000, had - 3]);
  assert.ok(quayqua.asks.length === 2 && quayqua.real.asks.length === 2 && quayqua.real.choices.some(([k]) => k === "right"));
  const q = r.newQuickGame();
  assert.deepEqual([r.oddNow(q), r.oddIsReal(q)], ["quayqua", false]);
  q.slots = q.classes = 0;
  assert.equal(r.oddNow(q), null);
}

// Ca đứng quầy: kịch bản cố định theo mã ván, đủ loại rắc rối, đủ kiểu trả tiền
{
  const { drinks } = content.xom.shift;
  const seen = new Set();
  for (let seed = 1; seed <= 200; seed++) {
    const s = r.newLongGame(seed, templates);
    s.week = 1 + (seed % 36);
    const plan = r.planShift(s, drinks);
    assert.deepEqual(plan, r.planShift(s, drinks));
    seen.add(plan.trouble);
    assert.equal(plan.guests.length, 5);
    plan.guests.forEach((g, i) => assert.ok(g.order && g.who !== plan.guests[i + 1]?.who));
    const pays = plan.guests.map((g) => g.pay);
    for (const pay of ["real", "slow", "fake", "short"]) assert.ok(pays.includes(pay));
    if (plan.trouble === "dan") assert.equal(pays[0], "real");
    if (r.oddNow(s) === "qr") {
      assert.equal(plan.trouble, "dan");
      r.peelSticker(s);
      assert.equal(r.oddNow(s), null);
      assert.notEqual(r.planShift(s, drinks).trouble, "dan");
    }
  }
  assert.deepEqual([...seen].sort(), ["dan", "dong", "none", "pin"]);
  const first = r.planShift(r.newQuickGame(), drinks, true);
  assert.equal(first.trouble, "none");
  assert.deepEqual(first.guests.map((g) => g.pay), ["real", "fake"]);

  assert.equal(r.moneyIn("short", 25000), 2500);
  assert.equal(r.moneyIn("fake", 25000), 0);
  assert.equal(r.judgeCup(["phin", "sua", "da"], ["sua", "phin", "da"]), "ok");
  assert.equal(r.judgeCup(["sua", "phin", "da"], ["sua", "phin", "da"]), "best");
  assert.equal(r.judgeCup(["sua", "phin"], ["sua", "phin", "da"]), "wrong");
  assert.equal(r.tipFor("best", 80), r.RULES.bestTip);
  assert.equal(r.tipFor("best", 10), r.RULES.tip);
  assert.equal(r.shiftAdvice({}), "good");
  assert.equal(r.shiftAdvice({ wrong: 3, fake: 1 }), "fake");
  for (const m of ["good", "fake", "short", "sticker", "hasty", "hurt", "wrong", "slow"]) assert.ok(content.xom.shift.advice[m], m);

  const s = r.newLongGame(4, templates);
  assert.ok(r.work(s, 22500, 12000));
  assert.equal(s.money, 4600000 + 12000);
  assert.equal(s.wages, 160000 - 22500);
  // Ngay trước tuần cao trào chị Trúc trả lương sớm
  s.week = r.RULES.climaxWeek - 1;
  s.slots = 0;
  assert.equal(r.endWeek(s).wage, 137500);
}

// Giới hạn tiêu vặt và giờ rảnh: hết cái nào thì bị chặn vì đúng cái đó, và cả hai đều được làm mới
{
  const s = r.newLongGame(5, templates), { RULES } = r;
  assert.equal(r.BILLS.reduce((sum, [, cost]) => sum + cost, 0), RULES.monthCost);
  assert.ok(RULES.allowance + RULES.maxShifts * RULES.shiftPay - RULES.monthCost > 4 * RULES.pocket); // tiêu hết tiền vặt vẫn đủ sống
  assert.deepEqual(r.budget(s), { due: 4400000, have: 4600000, spare: 200000 });
  assert.equal(r.clockOf(s), 450);
  assert.equal(r.buySmall(s, 60000, "Ăn"), "");
  assert.deepEqual([r.clockOf(s), r.pocketLeft(s), r.freeLeft(s), s.money], [450, 40000, 90, 4540000]); // mua đồ không tốn giờ
  assert.equal(r.buySmall(s, 50000, "Ăn"), "vat");
  r.endWeek(s);
  assert.equal(r.pocketLeft(s), RULES.pocket);
  s.money = 10000;
  assert.equal(r.buySmall(s, 50000, "Ăn"), "vi");
  // Ván lưu từ bản cũ chưa có tiền mẹ gửi thì nhận bù đúng một lần
  const { spent, ...old } = r.newLongGame(5, templates);
  const filled = r.fillGame(old);
  assert.equal(filled.money, old.money + RULES.allowance);
  assert.equal(r.fillGame(filled).money, filled.money);
}

// Tiền ai trả lại thì sổ phải ghi đúng người đó, để cuối tuần còn nói cho người chơi biết
{
  const s = r.newQuickGame(1);
  const before = s.money;
  s.owed.push({ person: "me", amount: 1000000, back: s.week });
  const { wage, repaid } = r.endWeek(s);
  assert.equal(repaid.length, 1);
  assert.equal(s.money, before + wage + 1000000);
  assert.ok(s.tx.some((t) => t.who === "me" && t.amount === 1000000));
}

// Đồng hồ chạy lúc đi ngoài đường: gần trễ thì nhắc, trễ thì mất điểm cộng và bị trừ công, hết buổi thì mất buổi
{
  const s = r.newLongGame(5, templates), { RULES } = r;
  assert.equal(r.runClock(s, 70), "");
  assert.equal(r.runClock(s, 6), "sap");
  assert.deepEqual([r.runClock(s, 20), r.isLate(s), r.clockOf(s)], ["tre", true, 546]);
  assert.equal(r.payNow(s), RULES.shiftPay - RULES.lateCut);
  r.attend(s, true);
  assert.deepEqual([s.marks, s.minutes, r.isLate(s)], [0, 0, false]);
  const pay = s.wages;
  r.runClock(s, 100), r.work(s);
  assert.equal(s.wages - pay, RULES.shiftPay - RULES.lateCut);
  const { slots, classes } = s;
  assert.deepEqual([r.runClock(s, 999), s.slots, s.classes, s.diary.at(-1), s.minutes], ["choi", slots - 1, classes, "choi", 0]);
  s.slots = 0;
  const { absent } = s;
  assert.deepEqual([r.runClock(s, 999), s.slots, s.classes, s.absent], ["cup", 0, classes - 1, absent + 1]);
  s.classes = 0;
  assert.deepEqual([r.runClock(s, 999), r.isLate(s)], ["", false]); // khuya rồi thì đồng hồ đứng ở gần 2 giờ sáng
  const q = r.newQuickGame(1), had = q.slots;
  assert.deepEqual([r.runClock(q, 999), q.slots, r.isLate(q)], ["", had, false]);
}

// Ba buổi trong tuần là ba kiểu, tuần chẵn tuần lẻ khác nhau ở buổi cuối. Ném bóng thì so với vạch xanh
{
  const kinds = (week) => [3, 2, 1].map((classes) => r.classKind({ week, classes }));
  assert.deepEqual([kinds(1), kinds(2)], [["nghe", "may", "bong"], ["nghe", "may", "trinh"]]);
  assert.equal(r.classKind({ week: 1, classes: 0 }), "bong"); // hết buổi rồi vẫn không được hỏng
  assert.deepEqual([0.4, 0.5, 0.6, 0.39, 0.61].map((at) => r.shotOf(at, 0.5, 0.2)), ["vo", "vo", "vo", "ngan", "dai"]);
}

// Đi học: ba buổi mỗi tuần, tính riêng với buổi trống
{
  const s = r.newLongGame(5, templates), cost = r.monthDue(s);
  assert.deepEqual([r.timeOf(s), r.stepOf(s)], ["sang", 0]);
  assert.ok(r.attend(s, true) && s.slots === 3 && s.classes === 2 && s.marks === 1);
  assert.deepEqual([r.timeOf(s), r.stepOf(s)], ["chieu", 1]);
  assert.ok(r.skipClass(s) && s.slots === 4 && s.classes === 1 && s.absent === 1);
  assert.equal(r.stepOf(s), 1); // cúp thì có thêm giờ chứ ngày không trôi
  while (r.work(s));
  r.attend(s);
  assert.ok(!r.attend(s) && !r.skipClass(s));
  assert.deepEqual([r.timeOf(s), r.stepOf(s), s.diary], ["khuya", 6, ["hoc", "lam", "lam", "lam", "lam", "hoc"]]);
  r.endWeek(s);
  assert.deepEqual([s.slots, s.classes, s.diary.length], [3, 3, 0]);
  // Cúp hai buổi thì chưa sao, buổi thứ ba là đóng tiền học lại
  r.skipClass(s), r.endMonth(s);
  assert.equal(r.monthDue(s), cost);
  s.classes = 3;
  for (let i = 0; i < 3; i++) r.skipClass(s);
  r.endMonth(s);
  assert.equal(r.monthDue(s), cost + r.RULES.retakeFee);
  s.money = 9e6, r.payMonth(s);
  assert.equal(r.monthDue(s), cost);
  // Chăm học thì có học bổng, tiền có ghi sổ
  s.marks = 4;
  const had = s.money;
  r.endMonth(s);
  assert.equal(s.money, had + r.RULES.scholarship);
  // Ván lưu từ hồi chưa có lớp học
  const { classes, diary, retake, absent, marks, ...old } = r.newLongGame(5, templates);
  assert.equal(r.fillGame(old).classes, 3);
  assert.equal(r.monthDue(r.fillGame(old)), cost);
}

// Hai câu hỏi: đúng người chưa, chuyện có thật không. Hỏi trong khung chat thì chỉ được ba câu
{
  const s = r.newQuickGame(), d = (id) => r.buildCase(s.plan.find((p) => p.id === id), templates, content);
  assert.deepEqual(["q0", "q1", "q2"].map((id) => d(id).truth), ["gia", "giup", "cuu"]);
  assert.equal(r.buildCase({ id: "x", tpl: "vien", v: 0, real: false, hard: true }, templates, content).truth, "muon");
  const q = d("q0"), c = (r.openCase(s, q), s.cases.q0);
  c.asked.push("why", "account", "call", "coc");
  assert.equal(r.asksLeft(s, q), 0);
  assert.equal(r.missedCheck(s, q).who, "linh"); // chưa hỏi ai: chỉ ra người hỏi một câu là biết
  r.check(s, q, "linh");
  assert.equal(r.missedCheck(s, q), null);
  r.refuse(s, q, "sai"), r.refuse(s, q, "giup");
  assert.equal(c.reason, "sai"); // trả lời xong thì chốt
}

// Chuyện riêng: khúc nào cũng nối được tới khúc sau, và có hồi kết
{
  const { arcs, backtalk, mom } = require("../js/content/story.js");
  for (const [id, a] of Object.entries(arcs)) {
    assert.ok(a.nodes.start && a.ends[a.late] && (a.goal || a.call) && a.open.length && (a.title || content.people[a.who]), id);
    for (const which of a.flip === undefined ? [null] : ["real", "fake"]) { // chuyện có hai bản thì bản nào cũng phải nối đủ
      for (const x of Object.values(a.nodes).flat()) {
        const c = { ...x, ...x[which] };
        assert.ok(c.say && (c.back?.length || (a.call && c.end)) && (!c.to || a.nodes[c.to]) && (!c.end || a.ends[c.end]) && (!c.pay || c.memo), id + ": " + c.say);
      }
      for (const x of Object.values(a.ends)) {
        const e = { ...x, ...x[which] };
        assert.ok(e.news && (!a.call || e.page?.length === 2), id);
        if (e.trap) assert.ok(content.climax.openings[id] && content.file.trap[id] && content.file.why[id], id);
      }
    }
  }
  assert.ok(backtalk.need <= backtalk.asks.length && mom.months.every((m) => m < 9));
  const pick = (s, id, test) => r.pickArc(s, id, r.arcChoices(s, id, arcs).findIndex(test), arcs);

  // Khang còn thân thì một mình bạn khuyên được, không còn thân thì phải nhờ Quân và mất hai buổi
  for (const [points, slots] of [[70, 1], [50, 2]]) {
    const s = r.newLongGame(3, templates);
    s.points.khang = points, s.week = arcs.khang.week;
    assert.deepEqual(r.newArcs(s, arcs), ["khang"]);
    r.openArc(s, "khang", arcs);
    assert.deepEqual(r.newArcs(s, arcs), []);
    pick(s, "khang", (c) => c.to === "hoi"), pick(s, "khang", (c) => c.to === "lo");
    const had = s.slots;
    s.slots = 0;
    assert.equal(pick(s, "khang", (c) => c.end === "cuu"), null); // hết buổi thì không khuyên được
    s.slots = had;
    assert.ok(pick(s, "khang", (c) => c.end === "cuu"));
    assert.deepEqual([s.slots, s.story.khang.end, s.gone.includes("khang")], [had - slots, "cuu", false]);
  }
  // Bỏ mặc thì Khang đi xa: tính là vắng một người, nhưng không phải giận nhau
  const s = r.newLongGame(3, templates);
  s.week = arcs.khang.week, r.openArc(s, "khang", arcs), s.week = arcs.khang.last;
  assert.deepEqual(r.lateArcs(s, arcs), []);
  s.week += 1;
  assert.deepEqual([r.lateArcs(s, arcs), s.gone, s.away], [["khang"], ["khang"], ["khang"]]);
  // Cọc trọ và link đề thi: cùng ván thì một chuyện thật, một chuyện giả. Cho mượn mà phòng thật thì được trả
  for (const seed of [2, 3]) {
    const g = r.newLongGame(seed, templates);
    r.openArc(g, "coctro", arcs), r.openArc(g, "dethi", arcs);
    assert.notEqual(g.story.coctro.real, g.story.dethi.real);
    pick(g, "coctro", (c) => c.pay);
    assert.deepEqual([g.money, g.owed.length, g.story.coctro.end, g.lastTrap], seed % 2 ? [4100000, 0, "mat", "coctro"] : [4100000, 1, "hen", null]);
    const had = { ...g.points };
    pick(g, "dethi", (c) => c.label === "Đăng nhập lấy đề");
    if (g.story.dethi.end) assert.equal(g.story.dethi.end, "dung");
    else {
      pick(g, "dethi", (c) => c.end === "mat");
      assert.ok(r.PEOPLE_IDS.every((p) => g.points[p] === had[p] - 6) && g.money === 4100000); // mất mật khẩu thì mất lòng tin, không mất tiền
    }
  }
  // Công an giả: cài ứng dụng thì chỉ mất phần tiền dư, im lặng tới hết giờ thì không mất gì
  for (const [money, lost] of [[9e6, 1000000], [4900000, 500000], [4600000, 200000], [150000, 150000]]) {
    const g = r.newLongGame(3, templates);
    g.money = money, g.week = arcs.congan.week, r.openArc(g, "congan", arcs);
    pick(g, "congan", (c) => c.to === "link"), pick(g, "congan", (c) => c.pay);
    assert.deepEqual([g.money, g.story.congan.paid, g.lastTrap], [money - lost, lost, "congan"]);
  }
  {
    const g = r.newLongGame(3, templates);
    r.openArc(g, "congan", arcs), r.endArc(g, "congan", "het", arcs);
    assert.deepEqual([g.money, g.traps], [4600000, []]);
    assert.equal(arcs.congan.threats.length, 4);
  }
  // Vụ tới bất chợt: mỗi ván có cả thật lẫn giả, đi hết mọi ngả đều tới một kết
  const any = Object.keys(arcs).filter((id) => arcs[id].any);
  for (const id of any) {
    const a = arcs[id];
    assert.ok(a.ward.real && a.ward.fake && ["kien", "van", "lien"].includes(a.ward.who), id); // ra đồn hay nhà tổ dân phố thì ai cũng có câu trả lời
    assert.ok(a.goal && a.again.length && a.bust && a.ends.bo && a.ends.dung && ["sang", "chieu", "toi"].includes(a.hour), id);
    for (const real of [true, false]) {
      assert.ok(a.nag[real ? "real" : "fake"].length > 1, id);
      const ends = new Set(), walk = (g, depth) => {
        assert.ok(depth < 12, id);
        if (g.story[id].end) return ends.add(g.story[id].end);
        assert.ok(r.arcChoices(g, id, arcs).length >= 2, id + g.story[id].at);
        r.arcChoices(g, id, arcs).forEach((_, i) => {
          const next = structuredClone(g);
          assert.ok(r.pickArc(next, id, i, arcs), id + g.story[id].at);
          walk(next, depth + 1);
        });
      };
      const g = r.newLongGame(3, templates);
      r.openArc(g, id, arcs), (g.story[id].real = real);
      walk(g, 0);
      assert.ok(ends.has("dung") && ends.size > (real ? 1 : 2), id);
      for (const end of ends) assert.ok(!real || !a.ends[end].trap, id + end); // bản thật thì không ai mất tiền
    }
  }
  for (const seed of [1, 2, 3]) {
    const g = r.newLongGame(seed, templates);
    for (const id of any) r.openArc(g, id, arcs);
    assert.ok([2, 3].includes(any.filter((id) => g.story[id].real).length));
  }
  // Im lặng: bị hối hết câu thì chuyện tự khép, không mất gì. Đang nói dở mà im thì tính là dừng lại
  for (const talk of [false, true]) {
    const g = r.newLongGame(3, templates), id = "giasu";
    r.openArc(g, id, arcs), (g.story[id].real = false);
    if (talk) r.pickArc(g, id, 0, arcs), assert.equal(r.hush(g, id, arcs), null); // vừa trả lời xong thì được nghỉ một buổi
    for (const line of arcs[id].nag.fake) assert.equal(r.hush(g, id, arcs), line);
    assert.equal(r.hush(g, id, arcs), null);
    assert.deepEqual([g.story[id].end, g.money, r.canReport(g, id, arcs)], [talk ? "dung" : "bo", 4600000, talk]);
  }
  // Khoản vay đứng tên mình: tháng nào cũng bị trừ, đủ số tháng thì hết
  {
    const g = r.newLongGame(3, templates), id = "voucher", due = r.monthDue(g);
    r.openArc(g, id, arcs), (g.story[id].real = false);
    pick(g, id, (c) => c.to === "quan"), pick(g, id, (c) => c.to === "app"), pick(g, id, (c) => c.to === "ma"), pick(g, id, (c) => c.loan);
    assert.deepEqual([g.story[id].end, g.lastTrap, g.story[id].paid, r.debts(g)], ["no", id, 1500000, 1500000]);
    for (const left of [3, 2, 1, 0]) {
      assert.equal(r.monthDue(g) - due, left ? 500000 : 0);
      g.money = 9e6, assert.ok(r.payMonth(g));
    }
    // Chưa báo công an thì tám tuần sau có thể quay lại, báo rồi thì thôi
    const again = (s) => Array.from({ length: 200 }, (_, i) => ((s.seed = i), r.surprise(s, arcs))).includes(id);
    for (const x of any) g.story[x] ??= { end: "bo", real: true, week: 1 };
    g.plan = [], g.week = 8, assert.ok(!again(g));
    g.week = 10, assert.ok(again(g));
    g.story[id].bust = 1, assert.ok(!again(g));
  }
  // Chuyển hết tiền theo nhóm việc nhẹ thì trắng tay
  {
    const g = r.newLongGame(3, templates);
    r.openArc(g, "ctv", arcs), (g.story.ctv.real = false);
    for (const to of ["thu", "uutien", "combo", "khoa", "thue"]) pick(g, "ctv", (c) => c.to === to);
    pick(g, "ctv", (c) => c.pay === "het");
    assert.deepEqual([g.money, g.story.ctv.end, content.endings[arcs.ctv.ends.trang.over].length, content.endings[arcs.congan.ends.batcoc.over].length], [0, "trang", 2, 2]);
  }
  // Luật sư rởm chỉ tới sau khi mất tiền, và trả phí cho hắn thì hắn đem ra dọa ở cao trào
  assert.ok(!r.newArcs(s, arcs).includes("luatsu"));
  s.traps.push("muon"), s.money = 600000;
  assert.ok(r.newArcs(s, arcs).includes("luatsu"));
  r.openArc(s, "luatsu", arcs), pick(s, "luatsu", (c) => c.pay);
  assert.deepEqual([s.money, s.lastTrap, s.story.luatsu.end], [100000, "luatsu", "dinh"]);
  assert.ok(content.climax.openings.luatsu && content.file.trap.luatsu && content.file.why.luatsu);
  for (const end of ["truth", "power", "door", "asked", "lost", "skipped"]) assert.ok(content.climax.after[end] && content.file.climax[end] && content.gather.climax[end], end);
}

// Người trong hẻm có ít nhất 8 câu nói chơi
for (const [who, lines] of Object.entries(content.xom.chat)) {
  if (who !== "school") assert.ok(Object.values(lines).flat().length >= 8, who);
}

// Ván nhanh có đúng một vụ học bổng giả: tới sau buổi đầu hoặc sau quyết định đầu, hết tuần thì khép lại
{
  const { arcs } = require("../js/content/story.js").STORY ?? require("../js/content/story.js");
  for (const first of ["hoi", "tuchoi"]) {
    const s = r.newQuickGame(), slot = r.arrivals(s, templates)[0], d = r.buildCase(slot, templates, content);
    r.openCase(s, d);
    assert.equal(r.surprise(s, arcs), null);
    if (first === "hoi") s.slots -= 1;
    else r.refuse(s, d, "lua");
    assert.equal(r.surprise(s, arcs), "hocbong");
    r.openArc(s, "hocbong", arcs);
    assert.deepEqual([s.story.hocbong.real, r.surprise(s, arcs)], [false, null]);
    r.endWeek(s);
    assert.deepEqual([r.lateArcs(s, arcs), s.story.hocbong.end], [["hocbong"], "bo"]);
  }
  const s = r.newQuickGame(), pick = (test) => r.pickArc(s, "hocbong", r.arcChoices(s, "hocbong", arcs).findIndex(test), arcs);
  r.openArc(s, "hocbong", arcs);
  for (const to of ["thay", "kin", "tien"]) assert.ok(pick((c) => c.to === to));
  assert.ok(pick((c) => c.end === "mat")); // tiền đầu ván nhanh vừa đủ để sập bẫy
  assert.deepEqual([s.money, s.lastTrap, s.story.hocbong.paid], [0, "hocbong", 1000000]);
}

// Sự kiện ở công viên: mỗi tháng một cái, đúng một manh mối chứng minh được, và tính đúng tiền
{
  const { FAIRS } = require("../js/content/fairs.js");
  assert.deepEqual(FAIRS.map((f) => f.month), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (const f of FAIRS) {
    const notes = [...f.folks.map((p) => p.note), f.look.note];
    assert.equal(notes.length, 3, f.id);
    assert.equal(notes.filter((n) => n.key).length, 1, f.id);
    assert.ok(f.real ? f.good && f.nham : f.win && f.lose && f.away && notes.every((n) => n.key || n.miss), f.id);
  }
  const s = r.newLongGame(5, templates), at = (week) => ((s.week = week), r.fairMonth(s));
  assert.deepEqual([1, 2, 3, 4, 5, 6, 32, 33, 34, 35, 36].map(at), [0, 1, 1, 0, 0, 2, 0, 9, 9, 0, 0]);
  assert.equal(r.fairMonth(r.newQuickGame()), 1);
  // Tháng 1 mất tiền, tháng 2 nói sai hai lần thì hắn chuồn, tháng 4 nghi oan, tháng 6 coi giấy thấy thật rồi mới chơi
  s.money = 1000000;
  assert.deepEqual([r.joinFair(s, FAIRS[0]), s.money], ["mat", 800000]);
  assert.deepEqual([r.accuseFair(s, FAIRS[1], false), r.accuseFair(s, FAIRS[1], false)], ["truot", "thoat"]);
  assert.equal(r.accuseFair(s, FAIRS[3], false), "nham");
  assert.deepEqual([r.accuseFair(s, FAIRS[5], true), r.joinFair(s, FAIRS[5]), s.money], ["khop", "that", 780000]);
  // Lột mặt nạ chuyến cuối thì lấy lại đúng số đã mất. Tháng nào chưa ghé thì tính là bỏ lỡ
  assert.deepEqual([r.accuseFair(s, FAIRS[8], true), s.money, r.unmasked(s)], ["vach", 980000, 1]);
  s.week = 16;
  assert.deepEqual(r.lateFairs(s, FAIRS).map((f) => f.month), [3]);
  // Ván lưu từ hồi chưa có sự kiện vẫn mở được
  const old = r.newLongGame(5, templates);
  delete old.fairs;
  assert.deepEqual(r.fillGame(old).fairs, {});
}

// Năm chặng: nối liền nhau đủ 36 tuần, việc nào cũng có lợi thế, sự kiện chỉ nổ một lần
{
  const { STAGES, CODES, GUESTS_AT_GATE, HOME, HIJACK } = require("../js/content/stages.js");
  assert.deepEqual(STAGES.map((x) => x.from), [1, ...STAGES.slice(0, -1).map((x) => x.to + 1)]);
  assert.equal(STAGES.at(-1).to, r.RULES.weeks);
  for (const x of STAGES) assert.ok(x.tasks.length === 3 && x.tasks.every((t) => t.text && t.gain) && x.at >= x.from && x.at <= x.to, x.id);
  assert.equal(CODES.filter((x) => x.real).every((x) => x.ten === x.dung), true);
  assert.equal(CODES.filter((x) => !x.real).some((x) => x.ten === x.dung), false);
  // Vé giả nào cũng có lời giải thích, vé trùng số thì phải trùng với người đã vô trước đó
  GUESTS_AT_GATE.forEach((x, i) => assert.ok(x.khac || x.dup ? x.why && x.no : x.ok, x.as));
  for (const x of GUESTS_AT_GATE.filter((y) => y.dup)) assert.ok(GUESTS_AT_GATE.slice(0, GUESTS_AT_GATE.indexOf(x)).some((y) => y.so === x.so && !y.khac), x.as);
  for (const f of Object.values(HOME.folks)) assert.equal(f.say.filter((c) => c[1]).length, 1);
  assert.equal(HOME.codes.filter((c) => c[1]).length, 1);
  for (const f of Object.values(HIJACK.folks)) assert.ok(f.say.length === 3 && f.safe && f.lost);

  const s = r.newLongGame(5, templates);
  assert.equal(r.bigDue(s, STAGES), undefined);
  for (const [i, who] of ["bac", "co", "co", "khang", "linh"].entries()) assert.equal(r.noteTask(s, "chao", who, STAGES), false, i); // chào lại người cũ thì không tính
  assert.deepEqual([r.noteTask(s, "chao", "quan", STAGES), r.noteTask(s, "chao", "vy", STAGES)], [true, false]);
  assert.equal(r.noteTask(s, "hen", "linh", STAGES), false); // việc của chặng khác thì chưa tính
  s.week = 8;
  assert.equal(r.bigDue(s, STAGES).id, "maqr");
  const before = s.money;
  assert.deepEqual([r.endBig(s, "maqr", "lose"), s.money, r.bigDue(s, STAGES)], [-150000, before - 150000, undefined]);
  s.week = 28;
  r.endBig(s, "taikhoan", "half", ["khang"]);
  assert.equal(s.points.khang, r.newLongGame(5, templates).points.khang - 8);
  // Hết tiền thì trừ tới 0 thôi, không âm. Ván nhanh thì không có sự kiện lớn
  const poor = r.newLongGame(5, templates);
  poor.money = 1000;
  r.endBig(poor, "maqr", "lose");
  assert.equal(poor.money, 0);
  const quick = r.newQuickGame();
  quick.week = 8;
  assert.ok(!r.bigDue(quick, STAGES) && !r.noteTask(quick, "quay", "x", STAGES));
  // Ván lưu từ hồi chưa có chặng vẫn mở được, và không phải chơi bù sự kiện đã lỡ
  const old = r.newLongGame(5, templates);
  delete old.did, delete old.big;
  old.week = 18;
  const filled = r.fillGame(old);
  assert.deepEqual([filled.did, filled.big, r.bigDue(filled, STAGES)], [{}, {}, undefined]);
}

// ---------- Nghề làm thêm và truyện chính ----------
{
  const JOBS = require("../js/content/jobs.js");
  // Chưa chọn nghề thì không có ca, không có lương, truyện chính chưa mở
  const none = rules.newLongGame(5, templates);
  assert.deepEqual([none.job, r.canWork(none), r.shiftsLeft(none)], ["", false, 0]);
  none.week = 5;
  assert.deepEqual(r.newArcs(none, JOBS.arcs), []);
  // Ván lưu từ hồi chỉ có quán cà phê thì giữ nghề cũ
  const old = rules.newLongGame(5, templates);
  old.week = 6;
  delete old.job, delete old.raise, delete old.path, delete old.quests;
  assert.equal(r.fillGame(old).job, "cafe");
    assert.equal(r.fillGame({ ...old, week: 2, wages: 0 }).job, ""); // còn trong tháng thử việc mà chưa làm ca nào thì tự chọn

  for (const job of Object.keys(JOBS.list)) {
    const mine = Object.keys(JOBS.arcs).filter((id) => JOBS.arcs[id].job === job);
    assert.equal(mine.length, 3, job);
    const seen = new Set();
    // Đi hết mọi câu chọn được của một chương, trả về những kết chạm tới
    const walk = (s, id, reached = new Set()) => {
      r.arcChoices(s, id, JOBS.arcs).forEach((_, i) => {
        const next = structuredClone(s);
        const c = r.pickArc(next, id, i, JOBS.arcs);
        if (!c) return; // thiếu buổi hoặc thiếu tiền thì nút này mờ đi
        if (next.story[id].end) reached.add(next.story[id].end), next.path && seen.add(next.path);
        else walk(next, id, reached);
      });
      return reached;
    };
    const fresh = (week) => Object.assign(rules.newLongGame(5, templates), { job, week, money: 50e6 });
    for (const id of mine) {
      const { week, late, ends } = JOBS.arcs[id], s = fresh(week);
      assert.deepEqual(r.newArcs(s, JOBS.arcs), [id]);
      r.openArc(s, id, JOBS.arcs);
      assert.ok(ends[late], `${id}: thiếu kết khi bỏ qua`);
      const got = walk(s, id);
      if (s.story[id].real !== undefined) { // chuyện có bản thật và bản giả thì đi cả hai
        const other = structuredClone(s);
        other.story[id].real = !other.story[id].real;
        walk(other, id, got);
      }
      // Có bằng chứng từ chương trước thì mới mở thêm câu, nên đi lại lần nữa với bằng chứng
      const sure = structuredClone(s);
      sure.story[mine[0] === id ? "x" : mine[0]] = { end: "bao", clue: true };
      const all = new Set([...got, ...walk(sure, id), late]);
      assert.deepEqual(Object.keys(ends).filter((e) => !all.has(e)), [], `${id}: có kết không tới được`);
      // Kết đẹp: có bằng chứng thì khỏi tốn buổi, không có thì phải bỏ hai buổi đi hỏi
      const good = (g) => [...walk(Object.assign(structuredClone(g), { slots: 1 }), id)].some((e) => ends[e].path === "sang");
      if (id === mine[2]) assert.deepEqual([good(s), good(sure)], [false, true], id);
    }
    // Ba nhánh đều tới được, nhánh nào cũng có trang kết riêng
    assert.deepEqual([...seen].sort(), ["dinh", "im", "sang"], job);
    for (const way of Object.keys(JOBS.path)) assert.equal(JOBS.ends[job][way].length, 2);
  }
  // Được tăng lương thì ca nào cũng tính theo giá mới
  const up = r.newLongGame(5, templates);
  const pay = r.payPerShift(up);
  up.week = 5, r.openArc(up, "cf1", JOBS.arcs), r.endArc(up, "cf1", "bat", JOBS.arcs);
  assert.equal(r.payPerShift(up), pay + 20000);
}

// Nghe câu nói đoán tâm trạng, để nhân vật diễn theo
for (const [line, mood] of [["Chuyển lẹ đi em, gấp lắm!", "voi"], ["Chị lo quá", "lo"], ["Haha, vui ghê", "vui"], ["Bữa đó tao giận mày thiệt.", "gian"], ["Ủa, ai vậy?", "nghi"], ["Ở trọ thì nhớ khóa cửa nghen con.", ""]]) assert.equal(r.moodOf(line), mood, line);

// Ngày tự do: truyện đứng yên, buổi trống đầy lại, tiền tiêu vặt và số ca trong tháng thì không
{
  const s = r.newLongGame(5, templates);
  s.slots = s.classes = 0, s.minutes = 80, s.spent = 50000, s.worked = 3;
  r.freeDay(s);
  assert.deepEqual([s.week, s.slots, s.classes, s.minutes, s.spent, s.worked, s.days, r.timeOf(s)], [1, 3, 0, 0, 50000, 3, 1, "sang"]);
  r.freeDay(s, true);
  assert.equal(s.classes, r.RULES.classesPerWeek);
  // Tới tuần có sự kiện lớn mà việc chính còn thiếu thì truyện đứng chờ
  const { STAGES } = require("../js/content/stages.js"), ids = () => r.mainLeft(s, STAGES).map((t) => t.id);
  assert.deepEqual(ids(), []);
  s.week = 8;
  assert.deepEqual(ids(), ["chao", "quay"]);
  s.did = { chao: ["khang", "linh", "vy"], quay: ["x"] };
  assert.deepEqual(ids(), ["chao"]);
  s.gone = ["quan", "khang"]; // người quen nghỉ chơi rồi thì không bắt tìm họ nữa
  assert.deepEqual(ids(), []);
  s.week = 20, s.money = 0, s.worked = r.RULES.maxShifts; // hết tiền, hết ca: không được kẹt ở việc mua vé
  assert.deepEqual(ids(), ["abi"]);
}

// Chuyện từng nhà: đủ hai manh mối, ba câu khuyên, không trùng mã, không trùng chủ, khu chia đủ
{
  const { PLACES, PLACE_AREAS, PLACE_WHERE } = require("../js/content/places.js"), { names } = content.xom;
  const owners = PLACES.map((p) => p.who), friends = Object.keys(content.people);
  assert.equal(new Set(PLACES.map((p) => p.id)).size, PLACES.length);
  assert.equal(new Set(owners).size, PLACES.length);
  assert.equal(PLACE_AREAS.reduce((n, [, k]) => n + k, 0), PLACES.length);
  for (const p of PLACES) {
    assert(names[p.who] || friends.includes(p.who), p.id);
    assert.deepEqual([p.clues.length, p.picks.length, p.picks.every((x) => x.length === 2)], [2, 3, true], p.id);
    for (const [from] of p.clues) assert(Array.isArray(from) ? from.length === 3 : from !== p.who && (owners.includes(from) || PLACE_WHERE[from]), p.id);
  }
}

// Chọn phòng trọ: mỗi phòng một giá, một số phút rảnh, và phòng nào thì đi làm đều cũng kham nổi
{
  const { RULES, HOMES } = r;
  for (const [id, { rent, free }] of Object.entries(HOMES)) {
    const s = r.newLongGame(5, templates);
    s.home = "";
    assert(r.rentRoom(s, id));
    assert.deepEqual([r.billsOf(s)[0][1], r.monthCost(s), r.freeLeft(s)], [rent, RULES.monthCost - HOMES.hem.rent + rent, free], id);
    assert.equal(r.budget(s).due, r.monthCost(s), id);
    assert(RULES.allowance + RULES.maxShifts * RULES.shiftPay - r.monthCost(s) > RULES.pocket, id);
  }
  const s = r.newLongGame(5, templates), before = s.money;
  assert.equal(r.rentRoom(s, "gia", true), false); // tin giả thì không có phòng nào để thuê
  assert(r.loseDeposit(s));
  assert.equal(r.loseDeposit(s), false); // mất một lần thôi
  assert.equal(s.money, before - RULES.deposit);
  r.rentRoom(s, "ktx", true);
  assert.equal(s.prepaid, RULES.haggle);
  const old = JSON.parse(JSON.stringify(s)); // ván lưu từ hồi chưa có đoạn tìm trọ thì vẫn ở phòng 04
  delete old.home, delete old.tro;
  assert.deepEqual([r.fillGame(old).home, r.fillGame(old).tro.met], ["hem", []]);
}

// Việc ở Bờ Bắc
{
  const s = r.newLongGame(5, templates), cash = s.money, N = r.NORTH;
  for (let i = 0; i < N.crates; i++) assert.equal(r.doNorth(s, "load"), "");
  assert.equal(s.money, cash + N.load), assert.equal(r.doNorth(s, "load"), "het");
  assert.equal(r.doNorth(s, "pawn"), ""), assert.equal(r.doNorth(s, "pawn"), "het");
  assert.equal(r.doNorth(s, "redeem"), ""), assert.equal(s.money, cash + N.load - N.interest);
  const due = r.monthDue(s);
  r.doNorth(s, "parcel"), r.doNorth(s, "food");
  assert.equal(r.monthDue(s), due - N.parcel - N.foodWorth), assert.equal(r.doNorth(s, "parcel"), "het");
  const marks = s.marks;
  r.doNorth(s, "study"), r.doNorth(s, "study"), assert.equal(s.marks, marks + 1);
  r.doNorth(s, "pawn");
  for (let i = 0; i <= N.pawnWeeks; i++) r.endWeek(s);
  assert.ok(s.bac.lost && !s.bac.pawn && !r.northOpen(s, "pawn")), assert.ok(r.northOpen(s, "load") && r.northOpen(s, "parcel"));
  s.money = 0, assert.equal(r.doNorth(s, "bike"), "tien"), assert.ok(!s.bac.bike);
}
console.log("Luật chơi chạy đúng.");
