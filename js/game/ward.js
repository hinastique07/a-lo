// Đồn công an phường và nhà tổ dân phố: hỏi tận nơi, trình báo, trực đường dây nóng, soạn thùng thư, đọc loa phát thanh.
// Nhà dựng ở js/world/rooms.js. Việc nào cũng chỉ tốn phút rảnh, không tốn tiền và không tốn buổi.

const Ward = (() => {
  const { arcs, report } = STORY;
  const HOUSE = { kien: ["Đồn công an phường", "radon"], van: ["Đồn công an phường", "radon"], lien: ["Nhà tổ dân phố", "ratodanpho"] };
  const FOLKS = {
    kien: { lines: ["Chào em. Ở đây nước miễn phí, quạt miễn phí, hỏi cũng miễn phí.", "Công an mời ai thì có giấy mời, có chỗ ngồi đàng hoàng. Không ai lấy lời khai qua điện thoại hết.", "Lỡ bị gạt thì ra đây sớm. Mất mặt chút xíu thôi, mà để lâu thì mất thêm tiền."], bye: "Dạ, em đi vòng vòng" },
    van: { lines: ["Tụi nó đổi kịch bản mỗi tuần. May là lần nào cũng quên đổi cái câu \"gấp lắm\".", "Em giữ lại tin nhắn là giúp chị được một nửa việc rồi.", "Có người gửi chị cái link lừa đảo để chị kiểm tra. Kèm lời nhắn: chị bấm thử giùm."], bye: "Dạ, chị làm tiếp đi" },
    lien: { lines: ["Vô uống trà con. Bàn này bàn chuyện cả hẻm, từ rác tới tình yêu.", "Quỹ của tổ thì có sổ, có biên lai, có bác. Thiếu một trong ba là đừng góp.", "Ai xưng người của tổ mà bác không biết mặt thì người đó mới dọn tới, hoặc mới bịa ra."], bye: "Dạ, con về nha bác" },
  };

  // Mỗi câu: ai nói, nói gì, các câu trả lời (câu đầu là đúng), nghe đúng thì sao, nghe sai thì sao
  const CALLS = [
    ["Cô Năm", "goi1", "Con tôi gọi video mượn 5 triệu. Mặt thì mặt nó, mà giọng nghe như cái máy sấy.", ["Cô cúp máy, gọi lại số con cô đã lưu", "Cô chuyển trước 1 triệu cho chắc", "Cô kêu nó sấy tóc xong rồi nói tiếp"], "Gọi lại rồi. Nó đang ngủ trưa, nó còn la tôi nữa.", "Mặt giả được, giọng giả được. Dặn cô cúp máy, tự gọi lại số đã lưu."],
    ["Chú Tài", "goi2", "Có người kêu tôi trả 18 nghìn phí giao lại hàng, bấm vô link. Tôi đâu có mua gì.", ["Đừng bấm. Không mua thì không có đơn nào hết", "18 nghìn thôi, trả cho rảnh", "Bấm thử coi quà gì"], "Ờ ha. Tôi có mua gì đâu mà tôi hồi hộp.", "18 nghìn là mồi thôi. Cái họ cần là số thẻ chú gõ vô trang đó."],
    ["Bác Lộc", "goi2", "Nhà mạng kêu tôi đọc mã để đổi SIM, không là khóa số sau hai tiếng.", ["Đừng đọc mã. Bác ra cửa hàng nhà mạng hỏi", "Bác đọc lẹ kẻo mất số", "Bác xin thêm hai tiếng nữa"], "Tôi ra hỏi rồi. SIM tôi còn khỏe hơn tôi.", "Đọc mã là họ chiếm luôn số của bác, rồi dùng nó vô ngân hàng."],
    ["Chị Diễm", "goi1", "Tự nhiên có 2 triệu vô tài khoản. Có người đòi tôi trả lại, mà qua một số tài khoản khác.", ["Đừng xài, gọi ngân hàng nhờ trả về đúng nơi gửi", "Trả liền qua số đó cho nhẹ lòng", "Tiền trên trời rớt xuống, chị giữ luôn"], "Ngân hàng nhận xử lý rồi. Tối nay tôi ngủ được.", "Tự chuyển qua số khác thì có khi chị phải trả hai lần. Để ngân hàng làm."],
    ["Một bạn sinh viên", "goi3", "Có người ghép mặt em vô ảnh xấu rồi đòi 3 triệu. Em sợ quá.", ["Không phải lỗi của em. Đừng trả, giữ tin nhắn, ra phường trình báo", "Trả cho xong chuyện", "Xóa hết đi, coi như chưa có gì"], "Nghe vậy em đỡ run rồi. Em chụp lại hết rồi ra liền.", "Trả một lần thì họ đòi lần hai. Giữ bằng chứng rồi ra đây, không ai trách bạn ấy hết."],
    ["Anh Lợi", "goi2", "Tour Đà Lạt ba ngày giá 499 nghìn. Chuyển khoản trong mười phút thì được thêm con gấu.", ["Anh gọi khách sạn hỏi có ai đặt phòng chưa", "Anh chuyển lẹ kẻo hết gấu", "Anh hỏi con gấu màu gì"], "Khách sạn nói chưa nghe tên đoàn này bao giờ. Con gấu chắc cũng không có.", "Gọi thẳng khách sạn là ra liền. Mười phút là để anh khỏi kịp gọi."],
    ["Chú Vinh", "goi2", "Thầy trong nhóm chứng khoán đoán trúng ba lần liền. Thầy rủ tôi nạp 50 triệu.", ["Đừng nạp. Đoán trúng trong nhóm kín thì ai khoe cũng được", "Nạp 10 triệu trước thôi", "Hỏi thầy đoán giùm số đề"], "Tôi hỏi giấy phép, thầy cho tôi ra khỏi nhóm. Thầy đoán trúng là tôi sắp hỏi.", "Họ nhắn mười nhóm mười kiểu, nhóm nào trúng thì họ mời nạp tiền."],
    ["Chị Hoa", "goi1", "Có người xưng ở trường, nói con tôi té cầu thang, cần 10 triệu mổ gấp.", ["Chị gọi cô chủ nhiệm và bệnh viện trước khi chuyển", "Chị chuyển trước, hỏi sau", "Chị nhắn lại hỏi con chị tên gì"], "Cô giáo nói con tôi đang ngồi học, mặt còn dính mực. Trời ơi, mừng muốn khóc.", "Bệnh viện cứu người trước, tính tiền sau. Gọi cô chủ nhiệm một cú là biết."],
    ["Ông Sửu", "goi2", "Cháu tôi được mời qua biên giới làm việc nhẹ, lương 30 triệu, bao luôn vé xe.", ["Khoan cho đi. Ông đem tên công ty ra phường hỏi", "Lương vậy thì đi liền", "Kêu nó xin thêm vé máy bay"], "Công an nói công ty đó không có thật. Cháu tôi cất vali rồi.", "Nhiều người đi rồi bị bắt gọi điện lừa người khác, không về được. Phải hỏi cho rõ trước."],
    ["Dì Lài", "goi1", "Thằng con nhắn bằng số cũ, hẹn chiều về ăn cơm, nhờ tôi mua bó rau. Có phải lừa không?", ["Không đâu dì. Dì mua rau đi, nó sắp về rồi", "Dì chặn số nó liền", "Dì bắt nó gửi hình căn cước"], "Vậy tôi mua hai bó. Lâu quá nó mới về.", "Chuyện này thật mà. Không đòi tiền, không đòi mã, không giục. Chỉ đòi rau."],
    ["Bà Nhàn", "goi1", "Ngân hàng nhắn thẻ sắp hết hạn, kêu tôi ra quầy đổi. Không kêu bấm gì hết.", ["Vậy là được. Bà cầm căn cước ra quầy", "Đừng ra, cái quầy đó giả", "Bà chụp hình thẻ gửi cho lẹ"], "Đổi xong rồi. Thẻ mới đẹp hơn thẻ cũ.", "Tin này thật. Kêu mình ra quầy gặp người ta thì khác với kêu mình bấm link."],
    ["Anh Thịnh", "goi2", "Bạn cũ gửi thiệp cưới, mà cái thiệp bắt tôi cài vô máy mới mở được.", ["Đừng cài. Anh gọi hỏi bạn đó cưới ngày nào", "Cài đi, không lại mất lòng", "Gửi tiền mừng trước rồi cài sau"], "Gọi rồi. Nó chưa có người yêu, giờ nó buồn thêm.", "Thiệp mà phải cài thì là phần mềm chiếm máy. Gọi hỏi một câu là lòi ra."],
    ["Chị Thu", "goi3", "Tháng trước tôi bị gạt. Giờ có văn phòng hứa lấy lại hết, thu phí trước 2 triệu.", ["Đừng đóng. Chị đem tin nhắn cũ ra phường, tụi em làm tiếp", "Đóng đi, biết đâu được", "Trả giá còn 1 triệu"], "May mà gọi hỏi. Tôi cất ví lại rồi.", "Đó là lừa lần hai. Họ mua danh sách người vừa mất tiền rồi gọi từng người."],
  ];
  // Thùng thư: chữ trong thư, có phải lừa không, bác Liên nói gì
  const LETTERS = [
    ["Tổ điện báo nhà bạn nợ tiền. Quét mã bên dưới đóng trong hai tiếng.", 1, "Nợ thì có hóa đơn, có tên có số nhà. Tờ này chỉ có đúng một cái mã."],
    ["Đèn đầu hẻm chớp hoài, nhờ tổ thay giùm. Ký tên: Linh.", 0, "Thư thật đó. Cái đèn chớp như tiệm nhảy, mai tổ thay."],
    ["Chúc mừng gia đình trúng tủ lạnh. Đóng 1 triệu 2 tiền chở.", 1, "Trúng mà phải đóng tiền trước thì cái tủ đó chở đi luôn, không chở tới."],
    ["Con gà gáy lúc 2 giờ sáng. Đề nghị tổ làm việc với con gà.", 0, "Thư thật. Tổ mời con gà ba lần rồi, nó không lên."],
    ["Cần mua căn cước cũ, SIM cũ, thẻ ngân hàng không xài. Giá cao.", 1, "Bán giấy tờ là cho người ta mượn tên mình đi làm bậy."],
    ["Trạm y tế phun thuốc muỗi sáng thứ Bảy, miễn phí, nhớ che chén dĩa.", 0, "Thư thật, trạm y tế gọi bác xác nhận rồi. Nhớ che luôn con cá."],
    ["Phường thu 200 nghìn làm căn cước mới, chuyển khoản cho nhanh.", 1, "Phường thu gì cũng thu tại quầy, có biên lai. Không ai nhét giấy đòi chuyển khoản."],
    ["Ai nhặt được chiếc dép trái màu xanh thì cho Khang xin lại.", 0, "Thư thật. Lá thứ mười một rồi. Bác bắt đầu mủi lòng."],
    ["Nhận giữ giùm sổ đỏ, trả lãi 5% mỗi tháng.", 1, "Đưa sổ đỏ cho người lạ thì lãi về đâu chưa biết, chứ nhà là đi trước."],
    ["Bé Na xin tổ cho vẽ lò cò trước cổng, hứa chừa đường xe chạy.", 0, "Thư thật, viết bằng bút sáp. Bác duyệt."],
    ["Tuyển người đứng tên giám đốc, không cần làm gì, 5 triệu một tháng.", 1, "Đứng tên thì nợ cũng đứng tên. Ghế giám đốc này ngồi không êm đâu."],
    ["Câu lạc bộ dưỡng sinh thiếu một người thổi còi, 5 giờ sáng.", 0, "Thư thật. Thiếu hoài là tại cái giờ."],
    ["Kiểm tra nước miễn phí. Mời thợ vô nhà, ký tên trên máy tính bảng.", 1, "Ký xong là mua cái máy lọc tám triệu. Miễn phí đúng khúc rót nước."],
    ["Thứ Sáu cúp nước từ 9 tới 11 giờ. Giấy có dấu công ty nước, dán ở cổng.", 0, "Thư thật, bác gọi công ty nước hỏi rồi. Không đòi ai đồng nào."],
  ];
  // Loa phát thanh: mỗi bài ba câu, chọn câu để đọc
  const TALKS = [
    ["Giả công an gọi điện", [
      ["Câu đầu tiên đọc gì cho bà con để ý?", ["Công an không làm việc qua cuộc gọi video", "Kính thưa, kính gửi, kính mời, kính chuyển", "Trời ơi bà con ơi, chết rồi"], "Cả hẻm tắt vòi nước để nghe cho rõ.", "Bà con nghe nửa câu rồi đi nấu cơm. Nói thẳng vô chuyện đi con."],
      ["Bị gọi như vậy thì làm gì?", ["Cúp máy, ra phường hỏi, có chú Kiên trực", "Cãi với họ cho tới cùng", "Đọc đại số căn cước cho họ nghỉ gọi"], "Phòng 03 nói vọng ra: \"Nghe rồi! Mà ai xác nhận đây là loa thật?\"", "Càng nói chuyện lâu càng dễ sập. Cứ dặn cúp máy rồi ra phường hỏi."],
      ["Câu cuối dặn ai?", ["Ai lỡ chuyển tiền thì báo ngay, không ai trách đâu", "Ai bị gạt là tại không coi kỹ", "Hết rồi, mời bà con ngủ"], "Có một nhà mở cửa, đi thẳng về phía đồn.", "Nói vậy thì người bị gạt giấu luôn. Phải để người ta dám kể."]]],
    ["Mã sáu số", [
      ["Nói sao cho ai cũng hiểu mã OTP là gì?", ["Mã sáu số là chìa khóa nhà, đừng đọc cho ai", "OTP là mật khẩu dùng một lần theo tiêu chuẩn quốc tế", "Mã sáu số của bác Liên là"], "Bà Sáu gật đầu, cất chìa khóa vô túi trong.", "Nói sao mà bà ngoại nghe một lần nhớ liền mới được con."],
      ["Lỡ người gọi xưng là ngân hàng?", ["Ngân hàng cũng không bao giờ hỏi mã đó", "Họ lịch sự thì đọc được", "Đọc ba số đầu thôi"], "Dì Sáu hủ tiếu la lên: \"Biết ngay mà!\"", "Xưng ai cũng vậy. Hỏi mã là dừng, không có ngoại lệ."],
      ["Còn ai lỡ đọc mã rồi?", ["Gọi ngân hàng khóa thẻ liền, số nằm sau lưng thẻ", "Đợi sáng mai rồi tính", "Đổi hình nền điện thoại"], "Có người chạy vô nhà lật cái thẻ ra coi. Có số thiệt.", "Trễ một tiếng là mất thêm một mớ. Phải khóa thẻ liền."]]],
    ["Quỹ từ thiện giả", [
      ["Làm sao biết quỹ nào của tổ?", ["Quỹ của tổ có sổ, có biên lai, ngồi ở nhà văn hóa", "Ai nhắn xin thì cứ cho", "Từ nay cấm góp quỹ"], "Bác Liên giơ cuốn sổ lên cao, dù ngoài kia không ai thấy.", "Người cần giúp thì vẫn có thiệt. Dặn bà con chỗ góp cho đúng."],
      ["Thấy hình xin giúp trên mạng thì sao?", ["Gọi thẳng bệnh viện hay người đó hỏi rồi góp", "Hình càng buồn thì càng thật", "Nhiều tim là uy tín"], "Cô bán bánh mì hỏi xin số bệnh viện, ghi lên thùng xe.", "Hình thì ai lấy về cũng được. Phải hỏi tới tận người trong hình."],
      ["Kết bằng câu nào cho ấm?", ["Góp ít hay nhiều đều quý, miễn tới đúng người", "Nhà nào chưa góp, tổ đọc tên bây giờ", "Góp xong khỏi cần biết tiền đi đâu"], "Có tiếng vỗ tay. Bác Liên nói là vỗ muỗi, mà bác cười.", "Hù bà con thì mai mốt loa kêu là đóng cửa hết."]]],
  ];
  // Ba việc: tốn mấy phút, ngồi đâu, xong thì đứng đâu, mấy câu, đúng mấy câu là đạt
  const JOBS = {
    hotline: { name: "Đường dây nóng", minutes: 20, seat: "tongdai", boss: "van", n: 4, need: 3, count: "truc" },
    sortMail: { name: "Thùng thư tổ dân phố", minutes: 20, seat: "phanthu", boss: "lien", n: 6, need: 5, count: "thu" },
    loudspeak: { name: "Loa phát thanh", minutes: 15, seat: "loa", boss: "lien", n: 3, need: 2, count: "loa" },
  };

  const ready = () => !!run && !run.intro && !run.scene && !run.billDue && !Shift.on;
  const page = (who, text, options, name) => Lessons.page(who, text, options, name, { title: name ?? CONTENT.xom.names[who], back: "phone" });
  const LATE = "Hết giờ rảnh rồi. Vô việc chính của buổi này trước, xong rồi ghé lại.";
  const turns = {};
  const next = (id, list) => list[(turns[id] = (turns[id] ?? Math.floor(Math.random() * list.length)) + 1) % list.length];
  const deal = (id, list, n) => Array.from({ length: n }, () => next(id, list));
  const mixed = (n) => shuffle([...Array(n).keys()], Math.random);

  // ---------- Hỏi và trình báo ----------

  function options(who) {
    const g = run.game, title = (id) => arcs[id].title;
    return [
      ...Nha.offer(who),
      ...openArcs(g).filter((id) => arcs[id].ward && !g.story[id].ward).map((id) => ["wardAsk", `Hỏi giùm: ${title(id)}, 20 phút`, `${who}:${id}`]),
      ...(who === "lien" ? [] : Object.keys(arcs).filter((id) => canReport(g, id, arcs)).map((id) => ["wardReport", `Trình báo: ${title(id)}`, `${who}:${id}`])),
      ...(who === "lien" ? ["sortMail", "loudspeak"] : ["hotline"]).map((id) => [id, { hotline: "Xin trực đường dây nóng, 20 phút", sortMail: "Phụ soạn thùng thư, 20 phút", loudspeak: "Xin đọc loa phát thanh, 15 phút" }[id]]),
    ];
  }
  const meet = (who, text) => ready() && page(who, text ?? next(who, FOLKS[who].lines), [...options(who), ["wardLeave", FOLKS[who].bye]]);
  function go(who) {
    if (!ready()) return;
    if (World.ok && !World.isUp(who)) return toast("Khuya rồi, chỗ đó đóng cửa. Sáng mai ghé.");
    const [name, spot] = HOUSE[who];
    fade(name, () => {
      if (World.ok) closePhone(), World.goTo(spot);
      meet(who);
    });
  }
  // Hỏi tận nơi: chỉ tốn phút rảnh. Câu trả lời được chép vào khung chat để khỏi quên
  function ask(arg) {
    const [who, id] = arg.split(":"), s = run?.game.story[id], key = arcs[id].who;
    if (!ready() || !s || s.end || s.ward) return;
    if (!pass(run.game, 20)) return meet(who, LATE);
    s.ward = 1;
    const text = arcs[id].ward[s.real ? "real" : "fake"];
    say(key, "other", text, `${CONTENT.xom.names[who]}, nói trực tiếp`);
    Sound.play("paper");
    syncWorld();
    page(who, text, [["talkArc", "Mở máy trả lời luôn", key], ["wardLeave", "Dạ, em cảm ơn"]]);
  }
  const PROOF = ["Đủ tin nhắn, số tài khoản và đường link", "Em xóa hết rồi cho đỡ tức", "Em nhớ người đó nói chuyện dễ thương"];
  function askProof(arg, text = "Em đem theo gì để làm bằng chứng?") {
    const [who, id] = arg.split(":");
    if (!ready() || !canReport(run.game, id, arcs)) return;
    page(who, text, mixed(3).map((i) => ["wardProof", PROOF[i], `${arg}:${i}`]));
  }
  function proof(arg) {
    const [who, id, i] = arg.split(":"), s = run?.game.story[id], key = arcs[id].who;
    if (!ready() || !canReport(run.game, id, arcs)) return;
    if (+i) return Sound.play("bonk"), askProof(`${who}:${id}`, "Tức thì tức, mà phải có tin nhắn, số tài khoản, đường link thì mới lần ra được. Coi lại máy giùm nha.");
    s.bust = 1;
    say(key, "note", report.note), say(key, "other", report.thanks, report.from);
    Sound.play("win");
    page(who, `${report.thanks}${s.end === "no" ? `<br>${report.loan}` : ""}`, [["wardLeave", "Dạ, em về nha"]]);
  }

  // ---------- Ba việc phụ ----------

  let p = null; // việc đang làm: { id, at: ván nào, rounds, i, got, open }
  function start(id) {
    const job = JOBS[id];
    if (!ready() || p) return;
    const sorry = (text) => (World.ok ? (endTalk(), Fun.murmur(text)) : toast(text));
    if (id === "loudspeak" && timeOf(run.game) === "khuya") return sorry("Khuya rồi. Bật loa giờ này thì cả hẻm lên phường hết.");
    if (!pass(run.game, job.minutes)) return sorry(LATE);
    const talkOf = id === "loudspeak" ? next(id, TALKS) : null;
    const rounds = id === "hotline" ? deal(id, CALLS, job.n).map(([name, who, ask, answers, good, bad]) => ({ who, name, ask, answers, good, bad }))
      : talkOf ? talkOf[1].map(([ask, answers, good, bad]) => ({ who: "lien", ask, answers, good, bad }))
      : shuffle(deal(id, LETTERS, job.n), Math.random).map(([ask, scam, why]) => ({ who: "", ask: `"${ask}"`, answers: scam ? ["Bỏ khay Lừa", "Bỏ khay Thật"] : ["Bỏ khay Thật", "Bỏ khay Lừa"], good: why, bad: why }));
    const game = run.game;
    p = { id, at: game, rounds, i: 0, got: 0 };
    if (World.ok) closePhone(), (talkEl.hidden = true);
    fade(talkOf ? `${job.name}: ${talkOf[0]}` : job.name, () => {
      if (run?.game !== game) return;
      if (World.ok) World.goTo(job.seat);
      round();
    });
  }
  // Khuya thì chị Vân về rồi, chú Kiên nhắc thay
  const boss = () => (World.ok && !World.isUp(JOBS[p.id].boss) ? "kien" : JOBS[p.id].boss);
  function round() {
    if (!p || p.at !== run?.game) return;
    const { who, name, ask, answers } = p.rounds[p.i], { n } = JOBS[p.id], mail = p.id === "sortMail";
    p.open = true;
    if (p.id === "hotline") Sound.play("ring");
    page(who, ask, (mail ? [answers.indexOf("Bỏ khay Lừa"), answers.indexOf("Bỏ khay Thật")] : mixed(3)).map((i) => ["wardPick", answers[i], i]), mail ? `Thư ${p.i + 1} trên ${n}` : name);
  }
  function pick(arg) {
    if (!p?.open || p.at !== run?.game) return;
    const right = +arg === 0, { who, name, good, bad } = p.rounds[p.i], call = p.id === "hotline";
    p.open = false;
    p.i++, (p.got += right);
    Sound.play(right ? "tingshort" : "bonk");
    const last = p.i === p.rounds.length, label = last ? "Xong rồi" : { hotline: "Nghe cuộc kế tiếp", sortMail: "Mở thư kế tiếp", loudspeak: "Đọc tiếp" }[p.id];
    page(right && call ? who : boss(), `${p.id === "sortMail" ? (right ? "<b>Đúng khay rồi.</b> " : "<b>Lộn khay rồi.</b> ") : ""}${right ? good : bad}`, [[last ? "wardDone" : "wardNext", label]], right && call ? name : undefined);
  }
  const PRAISE = {
    hotline: ["Người gọi cúp máy mà giọng nhẹ hẳn. Bữa nào rảnh ghé trực tiếp nha.", "Cứ tập thêm. Nhớ ba câu: đừng chuyển, đừng đọc mã, gọi lại số đã lưu."],
    sortMail: ["Mắt con tinh hơn cái kính của bác rồi đó.", "Không sao con. Thư nào giục, thư nào đòi tiền trước thì cầm lên coi lại lần nữa."],
    loudspeak: ["Giọng con lên loa nghe ấm ghê. Cả hẻm bàn tán từ nãy giờ.", "Lần sau nói ngắn thôi con, nói cái gì bà con làm được liền."],
  };
  function done() {
    if (!p || p.open || p.i < p.rounds.length || p.at !== run?.game) return;
    const { id, got, rounds } = p, { need, count, boss: owner } = JOBS[id], ok = got >= need, who = boss();
    p = null;
    Sound.play(ok ? "win" : "badum");
    if (ok) Fun.count(count);
    if (World.ok) World.goTo(HOUSE[owner][1]);
    syncWorld();
    page(who, `Đúng ${got} trên ${rounds.length}. ${PRAISE[id][ok ? 0 : 1]}`, [["wardLeave", "Dạ, em về nha"]]);
  }

  const actions = {
    wardGo: go, wardMeet: (who) => meet(who), wardAsk: ask, wardReport: (arg) => askProof(arg), wardProof: proof, wardPick: pick, wardNext: round, wardDone: done,
    hotline: () => start("hotline"), sortMail: () => start("sortMail"), loudspeak: () => start("loudspeak"),
    wardLeave: () => (World.ok ? endTalk() : act("phone")),
  };
  return { actions, meet, HOUSE, FOLKS, CALLS, LETTERS, TALKS, JOBS, quit: () => (p = null) };
})();
