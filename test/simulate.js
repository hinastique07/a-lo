// Mô phỏng ván 9 tháng để xem luật có cân bằng không. Chạy: node test/simulate.js [số ván]
//
// Giả định: người chơi giữ đủ 8 ca làm mỗi tháng, buổi dư mới dùng để gặp người ít thân nhất.
// Hai dòng "có thêm": tự đứng quầy mọi ca (tip khoảng 10.000đ một ca) và tuần nào cũng đụng vật lạ.
// Người tin tất cả thì tin luôn vật lạ, người xác minh thì xử lý đúng. Những dòng khác không dùng.
// Ở cao trào, 80% nói thật khi có người gọi, và một nửa nhớ ra nút nguồn.
const content = require("../js/content/content.js");
const templates = require("../js/content/cases.js");
const r = require("../js/game/rules.js");
const { arcs } = require("../js/content/story.js");
const { FAIRS } = require("../js/content/fairs.js");
const { STAGES } = require("../js/content/stages.js");

const RUNS = Number(process.argv[2]) || 3000;

// Mỗi cách chơi trả lời: có giúp không? (true, false)
const players = {
  "Tin tất cả": () => true,
  "Từ chối tất cả": () => false,
  "Đoán bừa": (s, d, random) => random() < 0.5,
  "Xác minh, đúng 75%": (s, d, random) => verify(s, d, random, 0.75),
  "Xác minh, đúng 90%": (s, d, random) => verify(s, d, random, 0.9),
};

function verify(s, d, random, skill) {
  const c = s.cases[d.id];
  if (!c.known && s.slots > 0) r.check(s, d, Object.keys(d.checks).find((w) => d.checks[w].solid));
  const right = random() < (c.known ? skill : 0.5);
  const helpIt = right ? d.real : !d.real;
  return helpIt;
}

// Chuyện riêng: người hay tin thì gật đầu với mọi người, người lạnh lùng thì bỏ ngoài tai, người xác minh thì hỏi tới cùng rồi giúp
const GOOD_ENDS = ["cuu", "biet", "bao", "dung", "coi", "ne", "vach", "dau", "day", "lam", "ly", "me", "bac"];
function talkStories(s, style) {
  for (const id of [...r.newArcs(s, arcs), r.surprise(s, arcs)].filter(Boolean)) r.openArc(s, id, arcs);
  for (const id of r.openArcs(s)) {
    if (style === "từ chối") continue;
    for (let i = 0; i < 6 && !s.story[id].end; i++) {
      const all = r.arcChoices(s, id, arcs), list = all.filter((c) => r.canPick(s, c));
      const pay = list.find((c) => c.pay ?? c.loan), good = list.find((c) => GOOD_ENDS.includes(c.end) && (c.slots ?? 0) <= Math.max(0, s.slots - (id === "luatsu" ? 0 : 1))), on = list.find((c) => c.to && (c.pts ?? 0) >= 0);
      const c = style === "tin" ? pay ?? on : good ?? on;
      if (!c) break;
      r.pickArc(s, id, all.indexOf(c), arcs);
    }
  }
}

// Số buổi còn dư trong tháng sau khi để dành đủ ca làm
function spareSlots(s) {
  const weeksLeft = 3 - ((s.week - 1) % 4);
  return s.slots + weeksLeft * r.RULES.slotsPerWeek - (r.RULES.maxShifts - s.worked);
}

function play(seed, decide, extra, style) {
  const s = Object.assign(r.newLongGame(seed, templates), { job: "cafe" });
  const random = r.makeRandom(seed + 1e6);
  const open = [];
  while (s.week <= r.RULES.weeks) {
    for (const slot of r.arrivals(s, templates)) {
      const d = r.buildCase(slot, templates, content);
      r.openCase(s, d);
      open.push(d);
    }
    for (const d of open) {
      if (!r.isWaiting(s, d)) continue;
      if (decide(s, d, random)) {
        if (!d.trial || s.cases[d.id].accepted) r.advance(s, d.ask - s.money); // thiếu tiền thì xin ứng lương cho đủ
        r.help(s, d);
      }
      if (r.isWaiting(s, d)) r.refuse(s, d); // không giúp, hoặc hết tiền
    }
    if (r.lostPeople(s)) return "Mất người";
    talkStories(s, style);
    // Sự kiện ở công viên: người hay tin thì đóng tiền, người xác minh thì tìm đúng bằng chứng, người lạnh lùng thì khỏi ghé
    const f = FAIRS.find((x) => x.month === r.fairMonth(s));
    if (f && style !== "từ chối" && !r.fairState(s, f).end) style === "tin" || f.real ? s.money >= f.pay && r.joinFair(s, f) : r.accuseFair(s, f, true);

    r.buySmall(s, 50000, 60, "Tiêu vặt"); // tuần nào cũng ăn hàng một nửa mức cho phép
    r.meet(s, "me") && (s.slots += 1); // nghe máy lúc 9 giờ không tốn buổi
    const toMeet = r.PEOPLE_IDS.filter((p) => !s.met.includes(p) && !s.gone.includes(p)).sort((a, b) => s.points[a] - s.points[b]);
    const keep = (s.week - 1) % 4 === 3 ? 0 : 2; // chừa hai buổi phòng khi phải xác minh
    for (const p of toMeet) if (spareSlots(s) > keep) r.meet(s, p);

    if (s.week === r.RULES.climaxWeek) {
      const saved = (r.whoCalls(s) && random() < 0.8) || random() < 0.5;
      if (!saved) {
        s.money = 0;
        s.robbed = true;
      }
    }
    // Bốn sự kiện lớn: người xác minh làm việc trước nên hay thắng, người tin tất cả thì không kịp, người lạnh lùng thì bỏ qua
    const big = r.bigDue(s, STAGES);
    if (big) {
      const grade = style === "tin" ? "lose" : style === "từ chối" ? "skip" : random() < 0.7 ? "win" : "half";
      if (big.id === "tet" && grade !== "skip") for (const [id, price] of [["ve", r.TET.ticket], ["qua", r.TET.gift]]) if (s.money >= price) (s.money -= price), (s.did[id] = ["x"]);
      r.endBig(s, big.id, grade, grade === "win" ? [] : ["khang", "quan"].filter((p) => !s.gone.includes(p)));
    }
    if (extra) {
      r.handleOdd(s, extra === "đúng");
      while (r.work(s, 0, 10000));
    }
    r.endWeek(s);
    r.lateArcs(s, arcs);
    if ((s.week - 1) % 4 === 0) {
      r.endMonth(s);
      if (r.lostPeople(s)) return "Mất người";
      while (!r.payMonth(s)) {
        const [p] = r.lenders(s);
        if (!p) return s.robbed ? "Cao trào" : "Hết tiền";
        r.borrow(s, p);
      }
    }
  }
  return r.ending(s) === "full" ? "Kết đẹp nhất" : "Qua được";
}

const table = {};
const rows = [
  ...Object.entries(players),
  ["Tin tất cả, có thêm", players["Tin tất cả"], "sai"],
  ["Xác minh, đúng 90%, có thêm", players["Xác minh, đúng 90%"], "đúng"],
];
for (const [name, decide, extra] of rows) {
  const count = { "Kết đẹp nhất": 0, "Qua được": 0, "Hết tiền": 0, "Mất người": 0, "Cao trào": 0 };
  for (let i = 1; i <= RUNS; i++) count[play(i, decide, extra, /^Tin/.test(name) ? "tin" : /^Xác/.test(name) ? "xác minh" : "từ chối")] += 1;
  const pct = (n) => Math.round((n / RUNS) * 100) + "%";
  table[name] = { "Thắng": pct(count["Kết đẹp nhất"] + count["Qua được"]), ...Object.fromEntries(Object.entries(count).map(([k, n]) => [k, pct(n)])) };
}
console.log(`Mỗi cách chơi ${RUNS} ván`);
console.table(table);
