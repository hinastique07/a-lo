// Luật chơi: chỉ tính toán, không đụng tới màn hình.
// s là trạng thái ván chơi (lưu được thành chữ), d là một lời nhờ do buildCase tạo ra.

const RULES = {
  startMoney: 1000000,
  shiftPay: 160000, // một ca bốn tiếng, 40 nghìn một tiếng
  allowance: 3600000, // tiền mẹ gửi đầu mỗi tháng
  pocket: 100000, // tiền tiêu vặt tối đa mỗi tuần
  slotsPerWeek: 3,
  classesPerWeek: 3, // số buổi phải lên lớp mỗi tuần, tính riêng với buổi trống
  maxAbsent: 2, // cả tháng cúp quá số này là phải học lại
  retakeFee: 900000,
  goodMarks: 4, // không cúp buổi nào và đủ từng này điểm cộng thì có học bổng
  scholarship: 300000,
  maxShifts: 8, // số ca làm tối đa mỗi tháng
  monthCost: 4400000, // bằng tổng ba khoản trong BILLS
  deposit: 500000, // tiền cọc mà tin cho thuê giả đòi
  haggle: 200000, // coi phòng kỹ rồi mới thuê thì chủ bớt tháng đầu chừng này
  maxLoan: 2000000,
  trust: 60, // từ mức này: cho vay, và gọi cho bạn ở cao trào
  cutOff: 20, // dưới mức này: cắt liên lạc
  weeks: 36,
  climaxWeek: 35,
  goodMoney: 3000000,
  lateCut: 20000, // tới ca trễ thì bị trừ bấy nhiêu
  tip: 1000, // khách cho thêm khi ly đúng món
  bestTip: 3000, // ly đúng thứ tự và đưa sớm
};
// Bốn phòng cho thuê. Ở xa thì rẻ mà đi lại lâu, nên phải ra khỏi nhà sớm hơn. rent: tiền phòng một tháng, free: mỗi buổi đi dạo được mấy phút trước khi trễ giờ
const HOMES = { hem: { rent: 1500000, free: 90 }, kenh: { rent: 1200000, free: 80 }, ktx: { rent: 900000, free: 70 }, chungcu: { rent: 1800000, free: 120 } };
// Tháng nào cũng phải trả ba khoản này. Tiền phòng ở đây là của phòng 04, thuê phòng khác thì xem billsOf
const BILLS = [["Tiền phòng", 1500000], ["Ăn uống", 2200000], ["Điện nước, đi lại", 700000]];
const PEOPLE_IDS = ["me", "linh", "khang", "vy", "quan", "di"];

// ---------- Ngẫu nhiên theo mã ván: cùng mã thì ra cùng ván ----------

function makeRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Xúc xắc của riêng một tuần. salt khác nhau thì ra dãy số khác nhau, và không đụng tới các lời nhờ.
const dice = (s, salt) => makeRandom(s.seed * 1000 + s.week * 10 + salt);

// ---------- Tạo ván ----------

function baseGame(mode, seed) {
  return {
    mode, seed, week: 1, money: RULES.startMoney, slots: RULES.slotsPerWeek, worked: 0,
    points: Object.fromEntries(PEOPLE_IDS.map((p) => [p, 60])),
    traits: Object.fromEntries(PEOPLE_IDS.map((p) => [p, 0])),
    gone: [], met: [], secretsUsed: [], tips: [], warned: [],
    credit: [], // khoản vay bị người khác đứng tên bạn mà vay: mỗi tháng trừ each, còn left tháng
    owed: [], loans: [], newLoans: [], lent: [], prepaid: 0,
    wages: 0, // tiền công chỗ làm đã ghi sổ, tới cuối tháng mới lãnh
    traps: [], falls: 0, lastTrap: null, plan: [], cases: {}, tx: [],
    keeps: [], oddDone: 0, // người đã tặng kỷ vật, và tuần gần nhất đã xử lý vật lạ
    greeted: {}, // tuần gần nhất bạn nhắn hỏi thăm từng người
    classes: RULES.classesPerWeek, // tuần này còn mấy buổi học chưa đi
    absent: 0, marks: 0, retake: 0, // tháng này đã cúp mấy buổi, được mấy điểm cộng, tiền học lại phải đóng
    story: {}, away: [], // các chuyện riêng đang tới đâu (xem js/content/story.js), và ai đã đi xa
    days: 0, // đã ngủ thêm mấy ngày tự do
    spent: 0, minutes: 0, // tuần này đã tiêu vặt bao nhiêu, buổi này đã trôi qua mấy phút
    job: mode === "quick" ? "cafe" : "", raise: 0, path: "", quests: [], // nghề làm thêm (js/content/jobs.js), được tăng mấy đồng mỗi ca, nhánh kết, nhiệm vụ phụ đã xong
    nha: {}, // chuyện từng nhà (js/content/places.js): { seen: manh mối đã coi, miss: khuyên sai mấy lần, done: xong tuần nào }
    bac: {}, // việc ở Bờ Bắc đã làm tới đâu (xem NORTH)
    fairs: {}, // sự kiện ở công viên bờ kênh, theo tháng: { notes, misses, end, paid } (xem js/content/fairs.js)
    diary: [], // tuần này đã làm gì, theo thứ tự: hoc, lam, hoi, bao, gap
    home: "hem", // đang thuê phòng nào (xem HOMES), chuỗi rỗng là còn đang đi tìm
    tro: { told: false, go: "", met: [], seen: [], asked: [], know: false, lost: 0, told9: false, flagged: false }, // đi tìm trọ tới đâu (js/game/tro.js)
    did: {}, big: {}, // việc của từng chặng đã làm với ai, và kết quả các sự kiện lớn (xem js/content/stages.js)
  };
}

const TRIAL = 4; // tháng đầu là thử việc, đổi nghề được. Sang tháng 10 truyện chính bắt đầu thì thôi
// Ván lưu từ bản cũ thiếu vài ô: ô nào thiếu thì lấy giá trị ban đầu
function fillGame(saved) {
  const s = { ...baseGame(saved.mode, saved.seed), ...saved };
  if (saved.job === undefined && (saved.week > TRIAL || saved.wages)) s.job = "cafe"; // hồi trước ai cũng làm ở quán chị Trúc
  // Ván lưu từ hồi mẹ chưa gửi tiền mỗi tháng thì nhận bù tháng đang chơi
  if (s.mode === "long" && saved.spent === undefined) s.money += RULES.allowance;
  return s;
}

function newQuickGame() {
  const s = baseGame("quick", 0);
  const fixed = { hard: true, urged: false, offline: false, week: 1 };
  s.plan = [
    { id: "q0", tpl: "muon", v: 0, real: false, ...fixed },
    { id: "q1", tpl: "vien", v: 0, real: true, ...fixed },
    { id: "q2", tpl: "viec", v: 0, real: false, ...fixed },
  ];
  s.classes = 0; // ván nhanh khỏi đi học: ba người nhờ và một vụ học bổng, ba buổi để đi hỏi
  return s;
}

function newLongGame(seed, templates) {
  const random = makeRandom(seed);
  const s = baseGame("long", seed);
  move(s, RULES.allowance, "Mẹ gửi tiền tháng này");
  for (const p of PEOPLE_IDS) {
    s.points[p] = 50 + Math.floor(random() * 21);
    s.traits[p] = random() < 0.5 ? 0 : 1;
  }

  // 12 lời nhờ chia vào 8 đợt, đợt đầu chỉ có một vụ
  const sizes = shuffle([1, 1, 1, 1, 1, 2, 2, 3], random);
  const one = sizes.indexOf(1);
  [sizes[0], sizes[one]] = [sizes[one], sizes[0]];
  const weekOf = sizes.flatMap((n, i) => Array(n).fill(2 + i * 4 + Math.floor(random() * 3)));

  // Cùng một tuần không trùng khuôn, không trùng người nhắn
  const kinds = Object.keys(templates).flatMap((k) => [k, k, k]);
  let order;
  do {
    const seen = {};
    order = shuffle(kinds, random).map((tpl) => ({ tpl, v: (seen[tpl] = (seen[tpl] ?? -1) + 1) }));
  } while (
    order.some((a, i) =>
      order.some((b, j) => i < j && weekOf[i] === weekOf[j] &&
        (a.tpl === b.tpl || templates[a.tpl].variants[a.v].from === templates[b.tpl].variants[b.v].from)))
  );

  const truth = shuffle([true, true, true, true, true, true, false, false, false, false, false, false], random);
  s.plan = order.map((o, i) => {
    const hard = i >= 3; // ba vụ đầu dùng manh mối dễ
    const real = truth[i];
    return { id: "c" + i, ...o, real, hard, week: weekOf[i], urged: random() < (real ? 0.4 : 0.6), offline: hard && random() < 0.4 };
  });
  return s;
}

// Ghép khuôn với sự thật của ván này thành một lời nhờ hoàn chỉnh
function buildCase(slot, templates, content) {
  const t = templates[slot.tpl];
  const v = t.variants[slot.v];
  const voice = content.people[v.from];
  const which = slot.real ? 0 : slot.hard ? 2 : 1;
  const odd = which === 1;

  const checks = {};
  for (const [who, c] of Object.entries(v.checks)) {
    checks[who] = { solid: !!c.solid, reply: slot.real ? c.real : (slot.hard && c.hard) || c.fake };
  }
  // Có lúc người nhắn không bắt máy, ở cả vụ thật lẫn vụ giả
  // Có lúc gọi không được. Khi đó tới gặp tận mặt (face) thì vẫn hỏi được.
  let face = null;
  if (slot.offline && checks[v.from]) {
    face = { who: v.from, ...checks[v.from] };
    checks[v.from] = { solid: false, reply: content.offline };
  }

  const isThem = slot.real || v.kind === "victim";
  // Hai câu hỏi ra bốn ô: đúng người chưa, chuyện có thật không. Kẻ giả danh cũng có khi mượn một chuyện có thật.
  const truth = slot.real ? "giup" : isThem ? "cuu" : slot.hard && Object.values(v.checks).some((c) => c.hard) ? "muon" : "gia";
  const receiver = odd ? v.to.odd : v.to.ok;
  // Câu bạn nói và câu trả lời ứng với bản này của câu chuyện. Hỏi gửi cho ai thì hiện luôn tên người nhận
  const turns = Object.fromEntries(Object.entries(v.turns).map(([what, [ask, ...replies]]) => [what, { ask, reply: [replies[which]].flat() }]));
  turns.account.reply.unshift(receiver);
  if (slot.offline && isThem && !v.unknown) turns.call.reply = [voice.busy];
  return {
    id: slot.id, tpl: slot.tpl, from: v.from, person: v.person, real: slot.real, truth, kind: v.kind, unknown: !!v.unknown,
    ask: t.ask, help: t.help, billed: !!t.billed, repayIn: v.repayIn ?? t.repayIn ?? 0,
    trial: t.trial ?? 0, trialReply: v.trialReply, deposit: v.deposit,
    open: v.open, receiver, turns,
    later: [v.later[which], ...(slot.urged ? [voice.urge] : [])],
    secret: isThem ? voice.secret.reply : odd ? content.easySecret : voice.secret.dodge,
    // Hỏi lại chuyện có trong tin cũ: kẻ chiếm được tài khoản thì đọc tin cũ mà trả lời, kẻ nhắn từ số lạ thì chịu
    recall: isThem ? "right" : odd ? "wrong" : v.unknown ? "vague" : "right",
    isThem,
    checks, face, post: v.post[slot.real ? 0 : 1], warnReply: v.warn, paid: v.paid, refused: v.refused,
    news: v.news[slot.real ? "real" : "fake"], clues: v.clues[slot.real ? "real" : "fake"],
  };
}

// Những lời nhờ tới trong tuần này (bỏ qua người đã cắt liên lạc)
function arrivals(s, templates) {
  return s.plan.filter((slot) => {
    const v = templates[slot.tpl].variants[slot.v];
    return slot.week === s.week && !s.cases[slot.id] && !s.gone.includes(v.from) && !s.gone.includes(v.person);
  });
}

function openCase(s, d) {
  s.cases[d.id] = { outcome: null, paid: 0, accepted: false, reopens: 0, asked: [], checked: [], known: false, warned: false };
}

// Vụ này còn chờ bạn trả lời trong tuần này không?
function isWaiting(s, d) {
  const c = s.cases[d.id];
  return !!c && !c.outcome && c.reopens <= s.week;
}

// ---------- Tiền và điểm ----------

function move(s, amount, note, who) {
  s.money += amount;
  s.tx.unshift({ week: s.week, amount, note, who });
  s.tx.length = Math.min(s.tx.length, 40);
}

function addPoints(s, person, n) {
  s.points[person] = Math.max(0, Math.min(100, s.points[person] + n));
  if (s.mode === "long" && s.points[person] < RULES.cutOff && !s.gone.includes(person)) s.gone.push(person);
}

// ---------- Hành động với một lời nhờ ----------

function help(s, d) {
  const c = s.cases[d.id];
  if (c.outcome) return;
  if (d.trial && !c.accepted) {
    c.accepted = true;
    move(s, d.trial, "Tiền công buổi đầu");
    if (d.real) {
      c.outcome = "helped";
      addPoints(s, d.person, 15);
    } else {
      c.reopens = s.week + (s.mode === "long" ? 1 : 0); // ván dài: tuần sau mới đòi cọc
    }
    return;
  }
  if (s.money === 0) return;
  c.paid = Math.min(s.money, d.ask); // không đủ thì chuyển hết số đang có
  move(s, -c.paid, "Chuyển cho " + d.receiver);
  c.outcome = "helped";
  if (d.real) {
    addPoints(s, d.person, 15);
    if (d.billed) s.prepaid += c.paid;
    else s.owed.push({ week: s.week + d.repayIn + (d.from === "linh" ? s.traits.linh : 0), amount: c.paid, person: d.person });
  } else {
    s.lastTrap = d.tpl;
    s.traps.push(d.tpl);
    learn(s, d.tpl);
  }
}

// Từ chối vì lý do gì: giup (tin mà không giúp được), lua (nghĩ họ bị lừa), sai (nghĩ là người khác).
// Người thật mà bị nói là giả thì buồn nhất. Còn đã biết chắc là giả thì báo luôn cho người bị mượn tên, không tốn buổi.
const REFUSALS = { giup: 28, lua: 40, sai: 50 };
function refuse(s, d, why = "lua") {
  const c = s.cases[d.id];
  if (c.outcome) return;
  c.outcome = "refused";
  c.reason = why;
  if (d.real) return addPoints(s, d.person, -REFUSALS[why]);
  s.falls = 0;
  if (!c.known || s.gone.includes(d.person)) return;
  c.warned = true;
  addPoints(s, d.person, 15);
  if (!s.warned.includes(d.person)) s.warned.push(d.person);
  if (!s.tips.includes(d.from)) s.tips.push(d.from);
}

// Hỏi thêm trong khung chat không tốn buổi, nhưng chỉ được ba câu. Lúc bị đòi cọc thì có thêm một câu về tiền cọc
const MAX_ASKS = 3;
const asksLeft = (s, d) => MAX_ASKS - s.cases[d.id].asked.filter((what) => what !== "coc").length;
// Nơi hỏi là biết chắc mà bạn chưa hỏi. Dùng để chỉ lại ở cuối ván
function missedCheck(s, d) {
  const { checked, known } = s.cases[d.id];
  if (known) return null;
  if (d.face?.solid) return { who: d.face.who, reply: d.face.reply, inPerson: true };
  const who = Object.keys(d.checks).find((w) => d.checks[w].solid && !checked.includes(w));
  return who ? { who, reply: d.checks[who].reply, inPerson: false } : null;
}

// ---------- Lịch trong tuần ----------

// Mỗi tuần có sáu buổi, thứ hai tới thứ bảy: ba buổi học, ba buổi trống
// Ván nhanh không đi học thì mỗi buổi trống tính bằng hai ngày
const stepOf = (s) => (s.mode === "quick" ? (RULES.slotsPerWeek - s.slots) * 2 : Math.max(0, Math.min(6, RULES.slotsPerWeek + RULES.classesPerWeek - s.slots - s.classes)));
const timeOf = (s) => (s.slots + s.classes === 0 ? "khuya" : ["sang", "chieu", "toi"][stepOf(s) % 3]);
// Mấy giờ rồi, tính bằng phút từ nửa đêm. Vào buổi lúc mấy giờ, cộng thêm số phút đã trôi qua
const STARTS = { sang: 450, chieu: 810, toi: 1110, khuya: 1320 };
const SPAN = { sang: 360, chieu: 300, toi: 210, khuya: 239 }; // mỗi buổi dài bao nhiêu phút
const clockOf = (s) => STARTS[timeOf(s)] + Math.floor(s.minutes);
const slotPart = (s) => Math.min(1, s.minutes / SPAN[timeOf(s)]);
// Còn mấy phút nữa thì trễ. Nhà ở xa thì phải đi sớm hơn. Ván nhanh và lúc khuya thì không có gì để trễ
const homeOf = (s) => HOMES[s.home] ?? HOMES.hem;
const freeLeft = (s) => homeOf(s).free - s.minutes;
const isLate = (s) => s.mode !== "quick" && timeOf(s) !== "khuya" && freeLeft(s) < 0;
// Đồng hồ chạy lúc bạn đi ngoài đường. Trả về "sap" lúc còn 15 phút, "tre" lúc vừa trễ, "choi" hay "cup" lúc cả buổi đã trôi mất
function runClock(s, minutes) {
  const before = freeLeft(s), end = SPAN[timeOf(s)];
  s.minutes = Math.min(end, s.minutes + minutes);
  if (s.mode === "quick" || timeOf(s) === "khuya") return "";
  if (s.minutes < end) return before >= 0 && freeLeft(s) < 0 ? "tre" : before > 15 && freeLeft(s) <= 15 ? "sap" : "";
  // Hết buổi mà chưa làm gì: mất một buổi trống. Không còn buổi trống thì coi như cúp một buổi học
  const cup = !s.slots && skipClass(s);
  spend(s, "choi");
  return cup ? "cup" : "choi";
}
// Mua đồ lặt vặt. Trả về "" nếu mua được, không thì nói vướng cái gì: tiền tiêu vặt hay ví
const pocketLeft = (s) => RULES.pocket - s.spent;
function buySmall(s, price, note) {
  if (price > pocketLeft(s)) return "vat";
  if (price > s.money) return "vi";
  s.spent += price;
  move(s, -price, note);
  return "";
}
// Tháng này cần bao nhiêu, đã có bao nhiêu (tính cả tiền công đang ghi sổ), còn dư bao nhiêu. Dư âm là đang thiếu
function budget(s) {
  const due = monthDue(s), have = s.money + s.wages;
  return { due, have, spare: have - due };
}

// Dùng một buổi trống
function spend(s, what) {
  s.minutes = 0;
  s.slots -= 1;
  s.diary.push(what);
}

// Buổi học kế tiếp trong tuần là kiểu gì: nghe giảng, phòng máy, rồi tuần lẻ ra sân bóng, tuần chẵn thuyết trình
const classKind = (s) => ["nghe", "may", s.week % 2 ? "bong" : "trinh"][Math.max(0, Math.min(2, RULES.classesPerWeek - s.classes))];
// Ném bóng: trái bóng trên thanh nằm ở at (0 tới 1), vạch xanh có tâm ở mid và rộng wide
const shotOf = (at, mid, wide) => (Math.abs(at - mid) <= wide / 2 ? "vo" : at < mid ? "ngan" : "dai");

// Đi học một buổi. right: trả lời đúng câu thầy hỏi thì được điểm cộng, vô trễ thì thôi
function attend(s, right = false) {
  if (!s.classes) return false;
  if (right && !isLate(s)) s.marks += 1;
  s.classes -= 1;
  s.minutes = 0;
  s.diary.push("hoc");
  return true;
}
// Cúp học: buổi học đó thành buổi trống, đổi lại một lần vắng
function skipClass(s) {
  if (!s.classes) return false;
  s.classes -= 1;
  s.slots += 1;
  s.absent += 1;
  return true;
}

// Câu trả lời của một người về vụ này. inPerson: hỏi tận mặt, không qua điện thoại
const answerOf = (d, who, inPerson = false) => (inPerson && d.face?.who === who ? d.face : d.checks[who]);
const checkKey = (d, who, inPerson) => (inPerson && d.face?.who === who ? who + " gặp mặt" : who);
const hasAsked = (s, d, who, inPerson = false) => s.cases[d.id].checked.includes(checkKey(d, who, inPerson));

// Hỏi một người về vụ này, tốn một buổi. Trả về false nếu không hỏi được.
function check(s, d, who, inPerson = false) {
  const c = s.cases[d.id];
  if (s.slots === 0 || hasAsked(s, d, who, inPerson)) return false;
  spend(s, "hoi");
  c.checked.push(checkKey(d, who, inPerson));
  if (answerOf(d, who, inPerson)?.solid) c.known = true;
  return true;
}

// Người từng được bạn báo tin sẽ nhắc trước, đúng một lần
function takeTip(s, d) {
  if (d.real || !s.tips.includes(d.from)) return false;
  s.tips = s.tips.filter((p) => p !== d.from);
  return true;
}

function meet(s, person) {
  if (s.slots === 0 || s.met.includes(person) || s.gone.includes(person)) return false;
  spend(s, "gap");
  s.met.push(person);
  if (!s.keeps.includes(person)) s.keeps.push(person); // lần đầu gặp thì được tặng kỷ vật
  return true;
}

// Nhắn hỏi thăm: mỗi người mỗi tuần chỉ tính một lần, nên không thay được việc gặp nhau
function greet(s, person, n = 1) {
  if (s.greeted[person] === s.week || s.gone.includes(person)) return false;
  s.greeted[person] = s.week;
  addPoints(s, person, n);
  return true;
}

// Người ít thân nhất mà tháng này chưa gặp
function nextToMeet(s) {
  const list = PEOPLE_IDS.filter((p) => p !== "me" && !s.met.includes(p) && !s.gone.includes(p));
  return s.slots ? list.sort((a, b) => s.points[a] - s.points[b])[0] : undefined;
}

// Kẻ lừa đảo học: sập chiêu nào thì một vụ thật cùng chiêu, chưa gửi, đổi thành giả.
// Một vụ giả thuộc chiêu khác đổi thành thật, nên tổng số thật và giả không đổi.
function learn(s, tpl) {
  const later = s.plan.filter((p) => p.week > s.week);
  const toFake = later.find((p) => p.tpl === tpl && p.real);
  const toReal = later.find((p) => p.tpl !== tpl && !p.real);
  if (toFake && toReal) {
    toFake.real = false;
    toReal.real = true;
  }
  s.falls += 1;
  if (s.falls >= 2) {
    const next = later.find((p) => !p.real);
    if (next) next.hard = false; // sập hai lần liền thì vụ giả kế tiếp dễ hơn
    s.falls = 0;
  }
}

// ---------- Mưa và vật lạ trong xóm ----------

// Khoảng một phần ba số tuần có mưa. Tuần đầu luôn nắng, tuần cao trào luôn mưa.
function isRainy(s) {
  if (s.week === 1) return false;
  return (s.mode === "long" && s.week === RULES.climaxWeek) || dice(s, 0)() < 1 / 3;
}

// Vật lạ: ai vui khi bạn xử lý đúng, và cái giá nhỏ khi xử lý sai (tiền hoặc điểm thân)
const ODD_RULES = {
  qr: { who: "vy", money: 20000 },
  toroi: { who: "linh", points: 3 },
  goihang: { who: "khang", money: 49500 },
  thongbao: { who: "quan", money: 50000 },
  quatang: { who: "di", points: 3 },
  quayqua: { who: "quan", money: 50000, points: 3 },
};

// Vật lạ của tuần này, hoặc null. Sáu loại xoay vòng nên hai tuần liền không trùng nhau.
function oddOf(s) {
  if (s.mode === "quick") return "quayqua";
  if (dice(s, 1)() > 0.7) return null; // khoảng ba phần mười số tuần thì xóm yên
  const order = shuffle(Object.keys(ODD_RULES), makeRandom(s.seed + 77));
  return order[s.week % order.length];
}
const oddNow = (s) => (s.oddDone === s.week || (oddOf(s) === "quayqua" && timeOf(s) === "khuya") ? null : oddOf(s)); // khuya thì bàn phát quà dọn về
// Mỗi vòng sáu tuần kẻ lừa đổi cách viết. Riêng bàn phát quà thì vòng thứ hai là bàn thật của câu lạc bộ
const oddRound = (s) => Math.floor(s.week / 6) % 3;
const oddIsReal = (s) => oddOf(s) === "quayqua" && oddRound(s) === 1;

// Trả về số tiền mất (0 nếu không mất), hoặc null nếu tuần này không còn gì để xử lý
function handleOdd(s, right) {
  const kind = oddNow(s);
  if (!kind) return null;
  const { who, money = 0, points = 0 } = ODD_RULES[kind], real = oddIsReal(s);
  s.oddDone = s.week;
  if (!s.gone.includes(who)) addPoints(s, who, right ? 5 : money && !real ? 0 : -points); // mất tiền rồi thì thôi, không trừ thêm điểm thân
  const lost = right || real ? 0 : Math.min(s.money, money);
  if (lost) move(s, -lost, "Mất vì tin vật lạ trong xóm");
  return lost;
}

// Gỡ mã bị dán đè ngay trong ca. Nếu đó là vật lạ của tuần này thì tính luôn là đã xử lý.
function peelSticker(s) {
  if (oddNow(s) === "qr") handleOdd(s, true);
  else if (!s.gone.includes("vy")) addPoints(s, "vy", 2);
}

// ---------- Sự kiện ở công viên bờ kênh ----------

// Mỗi tháng một sự kiện, mở tuần 2 và 3. Tháng cuối mở sớm một tuần, để xong trước cao trào. Ván nhanh thì có cái đầu tiên.
const fairOpens = (month) => (month === 9 ? 0 : 1);
function fairMonth(s) {
  if (s.mode === "quick") return 1;
  const month = Math.ceil(s.week / 4), late = (s.week - 1) % 4 - fairOpens(month);
  return late === 0 || late === 1 ? month : 0;
}
const fairState = (s, f) => (s.fairs[f.month] ??= { notes: [], misses: 0, end: "", paid: 0 });
function noteFair(s, f, id) {
  const { notes } = fairState(s, f);
  if (!notes.includes(id)) notes.push(id);
}
const thankAll = (s) => ["linh", "khang", "vy", "quan"].forEach((p) => s.gone.includes(p) || addPoints(s, p, 1));
// Tin người đứng bàn chính: chuyện thật thì vui, chuyện giả thì mất tiền
function joinFair(s, f) {
  const st = fairState(s, f);
  st.paid = Math.min(s.money, f.pay);
  st.end = f.real ? "that" : "mat";
  move(s, -st.paid, f.name);
  if (f.real) thankAll(s);
  return st.end;
}
// Đưa ra một manh mối để nói thẳng. Sai hai lần là hắn kịp chuồn. Trách nhầm người thật thì quê, trừ khi chính tờ giấy chứng minh họ thật
function accuseFair(s, f, isKey) {
  const st = fairState(s, f);
  if (f.real) return isKey ? "khop" : (st.end = "nham");
  if (!isKey) return ++st.misses < 2 ? "truot" : (st.end = "thoat");
  thankAll(s);
  st.end = "vach";
  // Chuyến cuối hắn bị chặn lại, trả hết tiền đã lấy của bạn trong năm
  st.back = f.month === 9 ? Object.values(s.fairs).reduce((sum, x) => sum + (x.end === "mat" ? x.paid : 0), 0) : 0;
  if (st.back) move(s, st.back, "Bảy Màu trả lại tiền");
  return "vach";
}
// Hết hạn mà chưa quyết định gì thì coi như bỏ lỡ
const lateFairs = (s, fairs) => fairs.filter((f) => s.mode === "long" && s.week > (f.month - 1) * 4 + fairOpens(f.month) + 2 && !fairState(s, f).end && (fairState(s, f).end = "lo"));
const unmasked = (s) => Object.values(s.fairs).filter((x) => x.end === "vach").length;

// ---------- Ca đứng quầy ----------

// Lên kịch bản một ca: chuyện rắc rối trong ngày và từng người khách.
// pay: real (tiền tới sớm), slow (mạng chậm), fake (hình giả), short (chuyển thiếu), cash (tiền mặt)
function planShift(s, drinks, first = false) {
  const random = dice(s, 3 + s.slots); // mỗi ca trong tuần còn một số buổi khác nhau
  const guests = shuffle(["khach", "khach2", "khach3", "khach4"], random);
  let trouble = "none";
  let pays = ["real", "fake"];
  let menu = drinks;
  if (!first) {
    // Mã của quán đang bị dán đè ngoài kia thì vào ca cũng gặp. Đã gỡ rồi thì tuần này không bị nữa.
    const troubles = ["none", "pin", "dong", ...(oddOf(s) === "qr" ? [] : ["dan"])];
    trouble = oddNow(s) === "qr" ? "dan" : troubles[Math.floor(random() * troubles.length)];
    pays = shuffle(["slow", "fake", "short", random() < 0.5 ? "cash" : "real"], random);
    pays.splice(trouble === "dan" ? 0 : Math.floor(random() * 5), 0, "real"); // mã dán đè: khách đầu trả thật để thấy tiền đi lạc
    menu = shuffle(drinks, random);
  }
  return {
    trouble, first,
    guests: pays.map((pay, i) => {
      const drink = menu[i % menu.length];
      return {
        who: guests[i % guests.length], pay, drink,
        order: drink.say[first ? 0 : Math.floor(random() * drink.say.length)],
        delay: (pay === "slow" ? 9 : 2) + random() * 2.5, // bao nhiêu giây thì tiền tới
        bait: random() < 0.5 ? "old" : "amount", // dòng dễ nhầm trong danh sách giao dịch khi khách đưa hình giả
        cash: random() < 0.5, // bị hỏi lại thì trả tiền mặt, hay bỏ đi
      };
    }),
  };
}

// Số tiền thật sự tới tài khoản của quán
const moneyIn = (pay, price) => ({ real: price, slow: price, cash: price, short: price / 10, fake: 0 })[pay];

// So ly đã pha với công thức: "wrong" thiếu hoặc thừa, "ok" đủ món, "best" đúng cả thứ tự
function judgeCup(cup, need) {
  if (cup.length !== need.length || !need.every((id) => cup.includes(id))) return "wrong";
  return cup.every((id, i) => id === need[i]) ? "best" : "ok";
}
// patience chạy từ 100 xuống 0
const tipFor = (cup, patience) => (cup === "best" && patience > 40 ? RULES.bestTip : RULES.tip);

// Chị Trúc chỉ nhắc một điều, điều nào đáng tiền nhất thì nhắc trước
const shiftAdvice = (mistakes) => ["fake", "short", "sticker", "hasty", "hurt", "wrong", "slow"].find((m) => mistakes[m]) ?? "good";

// ---------- Hết tuần, hết tháng ----------

const payPerShift = (s) => RULES.shiftPay + s.raise;
const payNow = (s) => payPerShift(s) - (isLate(s) ? RULES.lateCut : 0); // đi làm ngay bây giờ thì được bao nhiêu
// Tự làm một ca: mất một buổi. Tiền tip cầm liền, tiền công thì ghi sổ, trừ những ly bị quỵt
const canWork = (s) => shiftsLeft(s) > 0;
function work(s, lost = 0, tips = 0) {
  if (!canWork(s)) return false;
  s.wages += Math.max(0, payNow(s) - lost);
  spend(s, "lam");
  s.worked += 1;
  if (tips) move(s, tips, "Tiền tip của khách");
  return true;
}

// Số ca sẽ đi làm nếu kết thúc tuần ngay bây giờ. Chưa chọn việc thì không có ca nào
const shiftsLeft = (s) => (s.job ? Math.min(s.slots, RULES.maxShifts - s.worked) : 0);

// Lãnh hết số tiền công đang ghi sổ
function payWages(s) {
  const wage = s.wages;
  s.wages = 0;
  if (wage) move(s, wage, "Lương làm thêm");
  return wage;
}

// Xin ứng lương trước ngày trả. Ví đang cạn thì đây là chỗ kẻ lừa còn móc thêm được.
const canAdvance = (s, need) => (s.job === "cafe" && s.gone.includes("vy") ? 0 : Math.max(0, Math.min(need, s.wages)));
function advance(s, need) {
  const amount = canAdvance(s, need);
  s.wages -= amount;
  if (amount) move(s, amount, "Ứng lương trước");
  return amount;
}

// Qua tuần. Buổi nào còn dư thì đi làm, buổi học chưa đi thì đi cho đủ. wage là lương vừa lãnh, tuần không có lương thì bằng 0.
function endWeek(s) {
  const shifts = shiftsLeft(s);
  s.wages += shifts * payPerShift(s);
  const isBack = (o) => s.mode === "quick" || o.week <= s.week;
  const repaid = s.owed.filter(isBack);
  for (const o of repaid) move(s, o.amount, "Được trả lại tiền", o.person);
  s.owed = s.owed.filter((o) => !isBack(o));
  s.worked += shifts;
  s.week += 1;
  s.slots = RULES.slotsPerWeek;
  s.classes = RULES.classesPerWeek;
  s.diary = [];
  s.spent = s.minutes = 0;
  if (s.bac.pawn && s.week > s.bac.pawn + NORTH.pawnWeeks) (s.bac.pawn = 0), (s.bac.lost = s.week); // quá hạn chuộc
  // Lãnh lúc hết tháng. Ngay trước cao trào chị Trúc trả sớm: kẻ lừa rất thích ngày người ta có lương.
  const payday = s.mode === "quick" || (s.week - 1) % 4 === 0 || s.week === RULES.climaxWeek;
  return { shifts, wage: payday ? payWages(s) : 0, repaid };
}

// Ngủ tới mai: truyện đứng yên ở tuần này, bạn có thêm một ngày. Tiền tiêu vặt và số ca trong tháng vẫn tính chung cả tuần, cả tháng.
// Sáng ra có lịch học mới nếu tuần này còn buổi học, hoặc truyện chính đang cần điểm trên lớp.
function freeDay(s, needClass = false) {
  s.slots = RULES.slotsPerWeek;
  s.classes = s.classes || needClass ? RULES.classesPerWeek : 0;
  s.minutes = 0;
  s.days += 1;
}

// Ai cả tháng không gặp thì xa dần. Cúp học nhiều thì đóng tiền học lại, chăm thì có học bổng.
function endMonth(s) {
  const drifted = PEOPLE_IDS.filter((p) => !s.gone.includes(p) && !s.met.includes(p));
  for (const p of drifted) addPoints(s, p, -8);
  s.met = [];
  s.worked = 0;
  s.retake = s.absent > RULES.maxAbsent ? RULES.retakeFee : 0;
  if (!s.absent && s.marks >= RULES.goodMarks) move(s, RULES.scholarship, "Học bổng chuyên cần");
  s.absent = s.marks = 0;
  return drifted;
}

const total = (loans) => loans.reduce((sum, l) => sum + l.amount, 0);
const creditDue = (s) => s.credit.reduce((sum, c) => sum + c.each, 0);
const debts = (s) => total(s.loans) + s.credit.reduce((sum, c) => sum + c.each * c.left, 0); // mọi khoản còn nợ, tính tới hết
const billsOf = (s) => BILLS.map(([name, cost], i) => [name, i ? cost : homeOf(s).rent]);
const monthCost = (s) => total(billsOf(s).map(([, amount]) => ({ amount })));
// Nhận phòng. careful: đã coi đủ chỗ cần coi nên trả giá được
function rentRoom(s, id, careful) {
  if (!HOMES[id]) return false;
  s.home = id;
  if (careful) s.prepaid += RULES.haggle;
  return true;
}
// Cọc cho người chưa gặp, phòng chưa coi
function loseDeposit(s) {
  if (s.tro.lost || s.money < RULES.deposit) return false;
  s.tro.lost = RULES.deposit;
  s.tro.know = true;
  move(s, -RULES.deposit, "Cọc giữ phòng");
  return true;
}
const monthDue = (s) => monthCost(s) + s.retake - s.prepaid + total(s.loans) + creditDue(s);
const lenders = (s) => PEOPLE_IDS.filter((p) => s.points[p] >= RULES.trust && !s.lent.includes(p) && !s.gone.includes(p));

function borrow(s, person) {
  const amount = Math.min(RULES.maxLoan, monthDue(s) - s.money);
  if (amount <= 0 || !lenders(s).includes(person)) return 0;
  move(s, amount, "Vay tiền phòng");
  s.lent.push(person);
  s.newLoans.push({ person, amount });
  return amount;
}

function payMonth(s) {
  if (s.money < monthDue(s)) return false;
  move(s, -monthDue(s), s.loans.length || s.credit.length ? "Chi phí tháng và trả nợ" : "Chi phí tháng");
  s.credit = s.credit.map((c) => ({ ...c, left: c.left - 1 })).filter((c) => c.left > 0);
  s.prepaid = s.retake = 0;
  s.loans = s.newLoans;
  s.newLoans = [];
  if (s.week <= RULES.weeks) move(s, RULES.allowance, "Mẹ gửi tiền tháng này");
  return true;
}

// ---------- Việc ở Bờ Bắc ----------

// bike: xe đạp cũ. load: bưng đủ crates thùng một tuần. parcel: đồ mẹ gửi, đỡ tiền ăn. food: trả 150 nghìn, đỡ foodWorth tiền ăn
// pawn: cầm đồng hồ, lãi 5% một tháng. study: học nhóm mất mấy phút
const NORTH = { bike: 350000, load: 60000, crates: 5, parcel: 100000, food: 150000, foodWorth: 200000, pawn: 400000, interest: 20000, pawnWeeks: 4, study: 30 };
const monthNo = (s) => Math.ceil(s.week / 4);
const loaded = (s) => (s.bac.load?.[0] === s.week ? s.bac.load[1] : 0); // tuần này đã bưng mấy thùng
function northOpen(s, id) {
  const b = s.bac;
  if (id === "bike") return !b.bike;
  if (id === "load") return loaded(s) < NORTH.crates;
  if (id === "pawn") return !b.pawn && !b.lost;
  if (id === "redeem") return !!b.pawn;
  return b[id] !== (id === "study" ? s.week : monthNo(s)); // parcel, food: mỗi tháng một lần
}
// Trả về chuỗi rỗng là xong, "het" là hết lượt, "tien" là thiếu tiền
function doNorth(s, id) {
  if (!northOpen(s, id)) return "het";
  const b = s.bac, price = { bike: NORTH.bike, food: NORTH.food, redeem: NORTH.pawn + NORTH.interest }[id] ?? 0;
  if (s.money < price) return "tien";
  if (id === "bike") (b.bike = true), move(s, -price, "Mua xe đạp cũ");
  if (id === "load") (b.load = [s.week, loaded(s) + 1]), b.load[1] === NORTH.crates && move(s, NORTH.load, "Bưng hàng ở bến ghe");
  if (id === "parcel") (b.parcel = monthNo(s)), (s.prepaid += NORTH.parcel);
  if (id === "food") (b.food = monthNo(s)), (s.prepaid += NORTH.foodWorth), move(s, -price, "Mua gạo rau ở bến ghe");
  if (id === "pawn") (b.pawn = s.week), move(s, NORTH.pawn, "Cầm đồng hồ");
  if (id === "redeem") (b.pawn = 0), move(s, -price, "Chuộc đồng hồ");
  if (id === "study") (b.study = s.week), s.marks++, runClock(s, NORTH.study);
  return "";
}

// ---------- Chuyện riêng của từng người ----------

// Tuần này có chuyện nào bắt đầu không. Luật sư rởm tới sau khi bạn vừa mất tiền
function newArcs(s, arcs) {
  if (s.mode !== "long" || s.week >= RULES.climaxWeek) return [];
  return Object.keys(arcs).filter((id) => {
    const { who, week, any, job } = arcs[id];
    if (any || (job && job !== s.job) || s.story[id] || s.gone.includes(who)) return false;
    return week ? s.week === week : s.traps.length > 0;
  });
}
// Vụ tới bất chợt: mỗi tuần bốc một lần, có khi không có gì. Tuần nào có người nhờ hoặc có chuyện khác thì thôi.
// Vụ giả chưa ai báo công an thì nghỉ tám tuần rồi có thể quay lại.
// Ván nhanh chỉ có vụ học bổng, tới sau khi bạn đi hỏi ai đó hoặc quyết xong một chuyện.
function surprise(s, arcs) {
  if (s.mode === "quick") return !s.story.hocbong && (s.slots < RULES.slotsPerWeek || Object.values(s.cases).some((c) => c.outcome)) ? "hocbong" : null;
  if (s.mode !== "long" || s.week < 3 || s.week >= RULES.climaxWeek - 1 || openArcs(s).length) return null;
  if ([...s.plan, ...Object.values(arcs), ...Object.values(s.story)].some((x) => x.week === s.week)) return null;
  const random = dice(s, 9), roll = random();
  const list = Object.keys(arcs).filter((id) => {
    const old = s.story[id];
    return arcs[id].any && (!old || (!old.real && !old.bust && s.week - old.week >= 8));
  });
  return roll < 0.5 && list.length ? list[Math.floor(random() * list.length)] : null;
}
function openArc(s, id, arcs) {
  const { week, last, flip, any } = arcs[id], old = s.story[id];
  s.story[id] = { at: "start", end: null, last: week ? last : s.mode === "quick" ? s.week : s.week + last };
  if (any) Object.assign(s.story[id], { week: s.week, again: !!old, paid: old?.paid }); // paid giữ lại, vì cao trào còn nhắc số tiền lần trước
  if (flip !== undefined) s.story[id].real = s.mode === "long" && (s.seed + flip) % (any ? 3 : 2) === 0; // chuyện có hai bản thật và giả. Ván nào cũng có đúng một chuyện thật, một chuyện giả
}
// Chỗ nào bản thật khác bản giả thì ghi trong real hoặc fake, còn lại dùng chung
const which = (s, id) => (s.story[id].real ? "real" : "fake");
const asTrue = (s, id, x) => ({ ...x, ...x[which(s, id)] });
const openArcs = (s) => Object.keys(s.story).filter((id) => s.story[id].at && !s.story[id].end);

// Những câu nói được lúc này. Đủ thân thì Khang nghe một mình bạn, chưa đủ thân thì phải nhờ thêm người
function arcChoices(s, id, arcs) {
  const { who, nodes } = arcs[id], { at, used = [] } = s.story[id];
  const now = [(s.points[who] ?? 0) >= RULES.trust ? "close" : "far", which(s, id), Object.values(s.story).some((x) => x.clue) ? "clue" : "trong"];
  return nodes[at].filter(({ when, say }) => (!when || now.includes(when)) && !used.includes(say)).map((c) => asTrue(s, id, c));
}
const arcEnd = (s, id, arcs) => asTrue(s, id, arcs[id].ends[s.story[id].end]);
// pay: "du" là kẻ lừa chỉ kịp lấy phần tiền dư, từ 200 nghìn tới 1 triệu. "het" là hết sạch
const payOf = (s, { pay = 0 }) => (pay === "het" ? s.money : pay === "du" ? Math.min(s.money, Math.max(200000, Math.min(1000000, budget(s).spare))) : pay);
const canPick = (s, c) => s.slots >= (c.slots ?? 0) && s.money >= payOf(s, c);

function pickArc(s, id, i, arcs) {
  const c = arcChoices(s, id, arcs)[i], { who } = arcs[id];
  if (!c || s.story[id].end || !canPick(s, c)) return null;
  for (let n = 0; n < (c.slots ?? 0); n++) spend(s, "gap");
  const paid = payOf(s, c), story = s.story[id];
  Object.assign(story, { talked: true, quiet: -1 });
  if (c.ask) (story.used ??= []).push(c.say);
  if (paid) move(s, -paid, c.memo);
  if (paid) story.paid = (story.paid ?? 0) + paid;
  if (c.gain) move(s, c.gain, c.memo);
  if (c.loan) {
    s.credit.push({ ...c.loan });
    story.paid = c.loan.each * c.loan.left;
  }
  if (c.lend) s.owed.push({ week: s.week + c.lend, amount: paid, person: who }); // cho mượn thì mấy tuần sau được trả
  if (c.pts && s.points[who] !== undefined) addPoints(s, who, c.pts);
  if (c.to) s.story[id].at = c.to;
  if (c.end) endArc(s, id, c.end, arcs);
  return c;
}
function endArc(s, id, end, arcs) {
  const { who } = arcs[id];
  s.story[id].end = end;
  const { pts = 0, all = 0, away, trap, gain, memo, clue, raise = 0, path } = arcEnd(s, id, arcs);
  if (clue) s.story[id].clue = true;
  s.raise += raise;
  if (path) s.path = path;
  if (gain) move(s, gain, memo);
  if (pts) addPoints(s, who, pts);
  if (all) for (const p of PEOPLE_IDS) if (!s.gone.includes(p)) addPoints(s, p, all);
  if (trap) {
    s.traps.push(id);
    s.lastTrap = id;
  }
  if (away && !s.gone.includes(who)) {
    s.away.push(who);
    s.gone.push(who); // đi xa thì cũng như mất liên lạc: không giúp, không gõ cửa được
  }
}
// Đang nói dở mà bỏ đi thì tính là dừng lại, chưa nói câu nào thì tính là mặc kệ
const lateEnd = (s, id, arcs) => (arcs[id].any && s.story[id].talked ? "dung" : arcs[id].late);
// Thêm một buổi trôi qua mà bạn không nói gì. Trả về câu hối kế tiếp, hết câu để hối thì chuyện khép lại
function hush(s, id, arcs) {
  const story = s.story[id];
  story.quiet = (story.quiet ?? 0) + 1;
  if (story.quiet < 1) return null;
  const line = arcs[id].nag[which(s, id)][story.quiet - 1];
  if (!line) endArc(s, id, lateEnd(s, id, arcs), arcs);
  return line ?? null;
}
// Vụ giả đã xong mà bạn có nói chuyện với hắn thì còn báo công an được
const canReport = (s, id, arcs) => {
  const story = s.story[id];
  return !!(arcs[id].any && story?.end && story.end !== "bo" && !story.real && !story.bust && !story.letGo);
};

// Để quá lâu không nói gì thì chuyện tự kết thúc. Trả về những chuyện vừa khép lại
function lateArcs(s, arcs) {
  const late = openArcs(s).filter((id) => s.week > s.story[id].last);
  for (const id of late) endArc(s, id, lateEnd(s, id, arcs), arcs);
  return late;
}

// ---------- Cao trào và kết cục ----------

// ---------- Năm chặng của năm nhất ----------

const stageOf = (s, stages) => stages.find((x) => s.week <= x.to) ?? stages.at(-1);
// Ghi một việc vừa làm. key là làm với ai: gặp hoài một người thì chỉ tính một lần. Trả về true khi việc đó vừa đủ
function noteTask(s, id, key, stages) {
  const task = s.mode === "long" && stageOf(s, stages).tasks.find((t) => t.id === id);
  if (!task || taskDone(s, task) || s.did[id]?.includes(key)) return false;
  (s.did[id] ??= []).push(key);
  return taskDone(s, task);
}
const visited = (s, month) => !!s.fairs[month] && (s.fairs[month].notes.length > 0 || !["", "lo"].includes(s.fairs[month].end));
const taskCount = (s, t) => (t.fair ? Number(t.fair.some((month) => visited(s, month))) : s.did[t.id]?.length ?? 0);
const taskDone = (s, t) => taskCount(s, t) >= (t.need ?? 1);
// Việc chính của chặng còn thiếu, tới tuần diễn ra sự kiện lớn mới hỏi tới. Ghé công viên thì không bắt buộc.
// Việc cần người quen mà người ta đã nghỉ chơi, hay cần tiền mà hết cả tiền lẫn ca làm, thì bỏ qua để khỏi kẹt.
function mainLeft(s, stages) {
  const x = stages.find((y) => y.at === s.week && y.win && !s.big[y.id]);
  if (s.mode !== "long" || !x) return [];
  const price = { ve: TET.ticket, qua: TET.gift };
  return x.tasks.filter((t) => t.go && !taskDone(s, t) && !(t.need > 1 && t.id !== "hoc" && taskCount(s, t) >= t.need - s.gone.length) && !(price[t.id] > s.money && s.worked >= RULES.maxShifts));
}
// Cuối tuần này có sự kiện lớn nào chưa chơi không
const bigDue = (s, stages) => s.mode === "long" && stages.find((x) => x.at === s.week && x.win && !s.big[x.id]);

const TET = { ticket: 250000, gift: 100000, late: 400000, luck: 500000, extra: 300000 };
// grade: win, half, lose, hoặc skip nếu bỏ qua. lost: những người đã mất tiền trong đêm mất tài khoản
function endBig(s, id, grade, lost = []) {
  s.big[id] = grade;
  if (grade === "skip") return 0;
  if (grade === "win") thankAll(s);
  const money = {
    maqr: grade === "lose" ? -Math.min(s.money, 150000) : 0,
    soatve: grade === "win" ? 200000 : 0,
    tet: TET.luck + (s.did.abi ? TET.extra : 0) - (s.did.ve ? 0 : TET.late),
    taikhoan: 0,
  }[id];
  if (money) move(s, money, { maqr: "Trả tiền vào mã giả", soatve: "Bồi dưỡng đội soát vé", tet: s.did.ve ? "Lì xì Tết" : "Lì xì, trừ tiền xe dù" }[id]);
  for (const p of lost) addPoints(s, p, -8);
  return money;
}

// Mẹ gọi nếu mẹ còn đủ thân, hoặc mấy tháng cuối có nói chuyện với mẹ. Không thì người thân nhất còn lại.
function whoCalls(s) {
  if (s.did.goime && !s.gone.includes("me")) return "me";
  const close = PEOPLE_IDS.filter((p) => s.points[p] >= RULES.trust && !s.gone.includes(p));
  if (close.includes("me")) return "me";
  return close.reduce((best, p) => (best === null || s.points[p] > s.points[best] ? p : best), null);
}

const lostPeople = (s) => s.gone.length >= 3;

function ending(s) {
  const rich = s.money - debts(s) >= RULES.goodMoney; // nợ tháng 9 bị trừ trước khi xét
  const together = s.gone.length <= 1;
  return rich ? (together ? "full" : "lonely") : together ? "warm" : "passed";
}

// Nghe một câu thì đoán người nói đang thế nào, để nhân vật diễn theo. Xét từ trên xuống, trúng cái nào trước thì lấy
const hear = (words) => new RegExp(`(?<!\\p{L})(${words})(?!\\p{L})`, "iu");
const MOOD_WORDS = [
  ["gian", hear("tức|giận|bực|mắng|quá đáng|trời đánh|hỗn|cấm|đứng lại|im đi|đồ quỷ|chửi|đừng hòng")],
  ["vui", hear("ha ha|haha|hihi|hehe|kkk|vui|tuyệt|giỏi|ngon|đã quá|cảm ơn|cám ơn|mừng|hên|xịn|cười|khen|dễ thương|chúc|yên tâm|đỉnh")],
  ["lo", hear("lo quá|lo lắm|lo ghê|sợ|run|hoảng|muốn chết|thôi chết|mất tiền|bị lừa|kẹt|tai nạn|cấp cứu|cứu|trời ơi|làm sao|nguy|nguy hiểm|không ngủ|hết hồn|ngờ ngợ")],
  ["voi", hear("gấp|lẹ|liền|ngay đi|ngay bây giờ|nhanh|mau|khẩn|sắp trễ|không kịp|sắp hết|còn .{1,8} (phút|vé|suất)")],
  ["buon", hear("buồn|xin lỗi|tiếc|khóc|nhớ nhà|nhớ mẹ|hết tiền|tội nghiệp|mệt|nghèo|thôi vậy")],
  ["nghi", hear("ủa|hình như|kỳ|đáng nghi|khoan|để coi|sao vậy|hả|lạ")],
];
const moodOf = (line) => MOOD_WORDS.find(([, words]) => words.test(line))?.[0] ?? (/\?["”]?$/.test(line.trim()) ? "nghi" : /!["”]?$/.test(line.trim()) ? "vui" : "");

if (typeof module !== "undefined") {
  module.exports = {
    RULES, BILLS, HOMES, homeOf, billsOf, monthCost, rentRoom, loseDeposit, clockOf, slotPart, freeLeft, isLate, runClock, payNow, NORTH, loaded, northOpen, doNorth, pocketLeft, buySmall, budget, PEOPLE_IDS, ODD_RULES, makeRandom, shuffle, newQuickGame, newLongGame, fillGame, buildCase, arrivals, openCase, isWaiting, help, refuse, asksLeft, missedCheck, newArcs, surprise, hush, canReport, creditDue, debts, openArc, openArcs, arcChoices, arcEnd, payOf, canPick, pickArc, endArc, lateArcs, REFUSALS, greet,
    stepOf, timeOf, classKind, shotOf, attend, skipClass, check, answerOf, hasAsked, canWork, payPerShift, work, takeTip, meet, nextToMeet, learn, isRainy, oddOf, oddNow, oddRound, oddIsReal, handleOdd, peelSticker, fairMonth, fairOpens, fairState, noteFair, joinFair, accuseFair, lateFairs, unmasked, planShift, moneyIn, judgeCup, tipFor, shiftAdvice,
    shiftsLeft, payWages, canAdvance, advance, endWeek, freeDay, endMonth, monthDue, lenders, borrow, payMonth, whoCalls, lostPeople, ending, total,
    moodOf, stageOf, noteTask, taskCount, taskDone, mainLeft, bigDue, endBig, TET,
  };
}
