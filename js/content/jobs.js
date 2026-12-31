// Việc làm thêm: bốn nghề, mỗi nghề một kiểu chơi, ba chương truyện lừa đảo riêng và ba kết riêng. Kèm các nhiệm vụ phụ.
// Chỉ có chữ và số. Cách chạy nằm trong js/game/jobs.js, cách tính nằm trong js/game/rules.js.
//
// Chương truyện viết y như chuyện riêng trong story.js, thêm vài ô:
//   job: chỉ người làm nghề này mới gặp.  ch: chương mấy.
//   ends.clue: kết này để lại một bằng chứng, dùng được ở chương 3.  ends.raise: được tăng lương mỗi ca.
//   ends.path: "sang" vạch mặt, "im" né đi, "dinh" sập bẫy. Quyết định kết của nghề.
//   when "clue": chỉ hiện khi có bằng chứng. when "trong": chỉ hiện khi chưa có.

const JOBS = {
  list: {
    cafe: {
      name: "Đứng quầy cà phê", boss: "vy", at: "Quán chị Trúc, giữa hẻm", seat: "quan", spot: "quan", unit: "ly",
      play: "Pha ly theo công thức, đợi loa báo tiền về rồi mới đưa.", fit: "Có tiền khách cho thêm. Hay gặp hình chuyển khoản giả.",
      go: "Ra quán cà phê của chị Trúc đứng quầy một ca", ask: "Đứng quầy một ca",
      hi: "Vậy từ nay em là người của quán nha. Rảnh buổi nào thì ra đứng quầy, chị ghi sổ, cuối tháng trả một lần.",
    },
    ship: {
      name: "Giao hàng", boss: "loc", at: "Kho Giao Lẹ 417, khu gầm cầu", seat: "kho", spot: "kho", unit: "gói",
      play: "Cầm ba gói hàng chạy quanh xóm, so nhãn với lời khách trước khi giao.", fit: "Được đi khắp nơi. Hay gặp gói hàng không ai đặt.",
      go: "Qua kho Giao Lẹ ở khu gầm cầu, gặp anh Lộc chạy một ca", ask: "Chạy một ca giao hàng",
      hi: "Chào mừng tới kho! Nguyên tắc có một: nhãn nói một đằng, khách nói một nẻo thì gọi anh. Con mèo trên kệ tên Bưu Phẩm, nó là quản lý.",
      first: "Ca đầu anh cho thong thả. Tới chỗ khách, đọc nhãn, nghe khách nói. Thấy lệch thì gọi kho hỏi trước.",
      brief: "Ba gói nè em. Đọc nhãn, nghe khách, thấy lệch thì gọi anh.",
      good: "Giao đúng hết trơn. Bưu Phẩm vẫy đuôi một cái, vậy là khen dữ lắm.", bad: "Có gói giao chưa đúng. Lần sau đứng trước cửa cứ gọi anh, tốn có mười giây hà.",
      paid: "Lương tháng này anh gửi rồi đó em. Đếm lại đi, con Bưu Phẩm bấm máy tính đó.",
    },
    tiem: {
      name: "Ca tối ở tiệm 11/7", boss: "habibo", at: "Tiệm 11/7, bên kia đường", seat: "tiem", spot: "tiem", unit: "khách",
      play: "Thối tiền cho đúng, soi tờ tiền lạ, xử lý mấy vị khách kỳ kỳ.", fit: "Ngồi máy lạnh. Hay gặp tiền giả và thẻ quà tặng.",
      go: "Ra tiệm 11/7 gặp Habibo, đứng một ca tối", ask: "Đứng một ca ở tiệm",
      hi: "Chào đồng nghiệp! Habibo đứng kệ, bạn đứng máy tính tiền. Có gì lạ thì ghi vô sổ ca, sổ này cứu Habibo mấy lần rồi.",
      first: "Ca đầu mình đứng cạnh bạn, khách không hối đâu. Bấm từng tờ tiền cho tới khi đủ số thối. Tờ lớn thì soi đèn trước.",
      brief: "Tối nay đông đó. Tờ lớn nhớ soi đèn, chuyện lạ nhớ chậm lại.",
      good: "Két khớp từng đồng! Habibo giơ hai ngón cái, hết ngón rồi.", bad: "Két lệch chút xíu. Không sao, lần sau mình chậm lại một nhịp là khớp.",
      paid: "Lương tháng này của bạn vô rồi đó. Habibo đếm ba lần, lần nào cũng ra một số.",
    },
    day: {
      name: "Dạy kèm bé Na", boss: "duyen", at: "Nhà chị Duyên, khu gầm cầu", seat: "nhana", spot: "nhana", unit: "bài",
      play: "Coi bài của Na, tìm đúng dòng sai trước khi hết giờ.", fit: "Yên tĩnh, có bánh. Hay gặp phí nhận lớp và đề thi lộ.",
      go: "Qua nhà chị Duyên ở khu gầm cầu, dạy bé Na một buổi", ask: "Dạy bé Na một buổi",
      hi: "Có em chị mừng quá. Na nó thông minh, có điều cái gì trên mạng nói nó cũng tin.",
      first: "Bữa đầu cứ từ từ nha em. Na làm bài hay sai đúng một dòng, em chỉ dòng đó là nó hiểu.",
      brief: "Na chờ em nãy giờ đó. Bài hôm nay nó làm hơi vội.",
      good: "Na nói chị dạy dễ hiểu hơn cái máy tính bảng. Chị để phần em cái bánh nè.", bad: "Na vẫn còn lấn cấn vài chỗ. Không sao, mai mình ôn lại nha em.",
      paid: "Chị gửi tiền dạy tháng này rồi nha em. Na đòi gửi kèm hình con khủng long.",
    },
  },

  // ---------- Giao hàng ----------

  // to: người nhận. right: "giao" đưa hàng và thu đúng tiền trên nhãn, "khoi" đưa hàng khỏi thu, "tra" mang về kho. hard: có chuyện lạ
  orders: [
    { to: "sau", what: "Ba cuộn vải", cod: 120000, where: "sạp áo quần trên phố", say: "Đúng vải bà đặt. Một trăm hai phải hông con?", rec: "Đơn thật đó em, thu 120.000đ.", right: "giao", win: "Bà Sáu đếm tiền hai lần, lần nào cũng đủ." },
    { to: "ongsach", what: "Sách cũ", cod: 60000, where: "tiệm sách bên kia phố", say: "Đúng cuốn ông tìm ba năm nay! Tiền đây con, đếm lại đi.", rec: "Đơn thật đó em, thu 60.000đ.", right: "giao", win: "Ông mở ra ngửi mùi giấy, khỏi coi mặt bạn luôn." },
    { to: "kien", what: "Hộp bút", cod: 45000, where: "đồn công an phường", say: "Em cho anh coi nhãn trước nha. Rồi, đúng. Tiền đây.", rec: "Đơn thật đó em, thu 45.000đ.", right: "giao", win: "Anh Kiên ký nhận bằng chính cây bút vừa mua." },
    { to: "hung", what: "Kéo cắt bánh tráng", cod: 0, where: "xe bánh tráng trên phố", say: "Kéo tới rồi hả! Anh trả tiền trên mạng rồi nghe.", rec: "Đúng rồi em, đơn này đã trả trước.", right: "khoi", win: "Anh Hưng cắt thử không khí ba nhát. Bén." },
    { to: "bac", what: "Hộp không ghi người gửi", cod: 350000, where: "trước nhà trọ", say: "Bác có đặt gì đâu ta. Mà tên bác thiệt, thôi để bác trả cho rồi.", rec: "Khoan thu! Gói này không có người gửi thật. Tuần này kho gặp năm cái y vậy.", right: "tra", hard: true, win: "Kho mở ra: một viên gạch bọc giấy hoa. Bác chủ trọ suýt mua gạch giá 350.000đ.", lose: "Bác mở ra: một viên gạch bọc giấy hoa. Kho phải hoàn tiền cho bác." },
    { to: "disau", what: "Thùng tô nhựa", cod: 90000, where: "quán hủ tiếu trên phố", say: "Dì chuyển khoản cho kho rồi. Nè, con coi hình chuyển nè.", rec: "Kho chưa nhận đồng nào của đơn này hết em. Thu tiền mặt giúp anh.", right: "giao", hard: true, win: "Dì coi lại máy: chuyển nhầm qua số của em gái. Dì cười, đưa tiền mặt.", lose: "Tối đó kho kiểm lại vẫn thiếu đúng 90.000đ. Dì chuyển nhầm số mà không biết." },
    { to: "linh", what: "Đèn học", cod: 85000, where: "bàn trà đá trong hẻm", say: "ủa hồi sáng có người xưng shipper kêu mình chuyển trước 85k rồi mà. không phải bạn hả", rec: "Kho chưa ai thu gì hết. Có kẻ lấy số khách đi thu trước. Em giữ hàng lại, để kho làm việc với bạn đó.", right: "tra", hard: true, win: "Linh đưa kho số của kẻ thu trước. Kho báo công an, mai giao lại đèn.", lose: "Linh trả tiền lần thứ hai, hoặc kho mất tiền. Kiểu nào kẻ kia cũng lời." },
    { to: "habibo", what: "Thùng nước suối", cod: 0, where: "tiệm 11/7", say: "Thùng này của tiệm. Mà tem rách rồi, Habibo đếm lại trước khi ký nha.", rec: "Đơn trả trước. Tem rách thì cho khách đếm rồi hãy ký, đúng đó.", right: "khoi", hard: true, win: "Đủ hai mươi bốn chai. Habibo ký tên, vẽ thêm mặt cười." },
    { to: "ba", what: "Mười ký gạo tấm", cod: 210000, where: "tạp hóa bên kia phố", say: "Có thằng đứng ngoài nói là cháu chú, đòi cầm giùm. Chú làm gì có cháu nào.", rec: "Chỉ giao tận tay người có tên trên nhãn nha em. Thu 210.000đ.", right: "giao", hard: true, win: "Chú tự tay nhận gạo. \"Đứa cháu\" ngoài cửa đi mất tiêu.", lose: "Gạo quay về kho. Kệ nhà chú trống nguyên một tuần." },
    { to: "ti", what: "Bộ kéo cắt tóc", cod: 0, where: "tiệm tóc trên phố", say: "Cái này 150 ngàn phải hông em? Để anh lấy tiền.", rec: "Đơn này trả trước rồi. Khách quên thôi, em đừng thu nữa.", right: "khoi", hard: true, win: "Anh Tí vỗ trán cười. Mai mốt ai làm tóc cũng nghe kể chuyện bạn thật thà.", lose: "Anh Tí trả tiền hai lần. Kho phải gọi xin lỗi và hoàn lại." },
    { to: "quan", what: "Áo khoa", cod: 130000, where: "cổng trường", say: "Có số lạ nhắn mình chuyển khoản qua số mới, khỏi đưa bạn. Vậy có đúng không?", rec: "Kho không đổi số bao giờ. Tiền thu hộ chỉ đưa tận tay cho em.", right: "giao", hard: true, win: "Quân đưa tiền mặt, chụp số lạ kia lại gửi cả lớp.", lose: "Quân chuyển vào số lạ. Kho không nhận được đồng nào." },
  ],
  door: { giao: "Giao hàng, thu {tiền}", giao0: "Giao hàng, đòi thu tiền", khoi: "Giao hàng, không thu tiền", tra: "Chưa giao, mang về kho", goi: "Gọi kho hỏi lại, mất 10 giây" },

  // ---------- Tiệm 11/7 ----------

  goods: [["bánh bao", 18000], ["mì ly", 9000], ["nước suối", 6000], ["sữa hộp", 9000], ["bánh mì ngọt", 14000], ["kem đánh răng", 28000], ["dầu gội", 45000], ["trứng gà", 32000], ["cà phê lon", 17000], ["khăn giấy", 11000]],
  buyers: ["khach", "khach2", "khach3", "khach4"],
  buySay: ["Tính tiền giùm mình.", "Nhiêu đây thôi nha.", "Mình đang vội xíu.", "Cho mình cái bịch luôn nha."],
  // good, bad: câu trả lời đúng và sai. look: nhìn kỹ lại thì thấy gì
  tricks: [
    { who: "khach3", say: "Bán chú 10 thẻ quà tặng, 5 triệu. Lẹ nghe con, chú đang giữ máy, người ta dặn đừng cúp.", look: "Trong điện thoại có giọng nói: \"Cào xong đọc mã cho tôi.\"", good: "Chú cúp máy đã. Người đòi trả bằng thẻ quà là lừa đó chú", bad: "Dạ có liền, 10 thẻ của chú đây", win: "Chú ngồi xuống ghế, uống hết chai nước. \"Hồi nãy nó nói chú bị khóa tài khoản.\"", lose: "Chú cào thẻ ngay trước cửa, đọc từng số vô điện thoại. 5 triệu đi trong hai phút." },
    { who: "khach4", say: "Nãy chị đưa em tờ 500 ngàn mà, sao thối có 30 ngàn?", look: "Trong ngăn kéo không có tờ 500 nào. Tờ trên cùng là tờ 50.", good: "Chị đợi em mở camera coi lại nha", bad: "Chết, em xin lỗi, em thối thêm 450 ngàn", win: "Nghe tới camera, khách nhớ ra mình đưa tờ 50. Nhớ nhanh ghê.", lose: "Cuối ca két thiếu đúng 450.000đ. Khách thì không ai nhớ mặt." },
    { who: "", name: "Điện thoại bàn", say: "Tổng đài 11/7 đây. Em cào năm thẻ rồi đọc số cho công ty kích hoạt lại, máy chủ đang lỗi.", look: "Trong sổ ca có số tổng đài thật. Không phải số đang gọi.", good: "Dạ để em cúp máy, gọi lại số trong sổ ca", bad: "Dạ, số đầu tiên là 4, 1, 7...", win: "Gọi lại số trong sổ: công ty không lỗi gì hết, cũng không ai gọi cho bạn.", lose: "Năm thẻ bị nạp hết trước khi bạn đọc xong thẻ thứ sáu." },
    { who: "khach", say: "Anh bên kỹ thuật. Mã trả tiền của tiệm hư rồi, em dán cái mới này lên nha.", look: "Trên tờ mã mới, tên người nhận là L.V.TỦN. Tờ cũ ghi TIỆM 11/7.", good: "Anh cho em coi giấy giới thiệu, em gọi Habibo đã", bad: "Dạ anh dán đi", win: "Anh kỹ thuật để quên giấy giới thiệu ngoài xe. Rồi quên luôn đường quay lại.", lose: "Cả tối khách quét mã, tiền vô túi L.V.TỦN hết." },
    { who: "khach2", say: "Đổi giúp mình 2 triệu tiền mặt. Mình chuyển khoản qua rồi nè, có hình luôn.", look: "Loa của tiệm im re. Trong máy cũng chưa có giao dịch nào.", good: "Bạn đợi loa báo tiền về rồi mình đưa nha", bad: "Có hình rồi thì đây, 2 triệu của bạn", win: "Đợi năm phút loa vẫn im. Khách nói đi vệ sinh, mang theo cả cái nón.", lose: "Loa im tới sáng. Hình chuyển khoản thì đẹp, tiền thì không có." },
    { who: "ngoai", name: "Bà cụ", say: "Bán bà cái thẻ 20 ngàn. Bà nạp cho thằng cháu nội gọi về nhà.", look: "Bà ghi sẵn số của cháu trên tờ giấy, chữ to, có vẽ trái tim.", good: "Dạ thẻ của bà đây, để con nạp giùm bà luôn", bad: "Bà ơi, chắc bà bị lừa rồi, con không bán đâu", win: "Máy bà reo liền: \"Nội hả nội!\" Không phải ai mua thẻ cũng bị lừa.", lose: "Bà đi bộ qua tiệm khác mua. Cháu bà đợi điện thoại tới khuya." },
  ],
  till: { fake: "Soi đèn: không có hình chìm, chữ in bị nhòe. Tiền giả.", real: "Soi đèn: có hình chìm, sờ thấy chữ nổi. Tiền thật.", swap: "Khách gãi đầu, đổi tờ khác. Tiền giả thì mình giữ lại, báo công an.", hurt: "Tờ này thật mà. Khách hơi buồn, đưa tờ khác.", ate: "Tối kiểm két, có một tờ {tiền} không có hình chìm.", ok: "Thối đúng. Khách khen bạn tính nhanh.", off: "Thối sai rồi. Đúng ra là {tiền}." },

  // ---------- Dạy kèm ----------

  // lines: bài Na làm, bad: dòng sai (đếm từ 0), why: giải thích cho Na
  sheets: [
    { title: "Mua kẹo", lines: ["3 cây kẹo, mỗi cây 4.000đ", "3 x 4.000 = 12.000", "Đưa cô bán hàng 20.000đ", "Cô thối lại 7.000đ"], bad: 3, why: "20.000 trừ 12.000 còn 8.000." },
    { title: "Giảm giá", lines: ["Áo 200.000đ, giảm 10%", "10% của 200.000 là 20.000", "Phải trả 200.000 - 20.000", "Vậy trả 160.000đ"], bad: 3, why: "200.000 trừ 20.000 là 180.000." },
    { title: "Chia bánh", lines: ["12 cái bánh, chia 4 bạn", "12 : 4 = 4", "Mỗi bạn được phần bằng nhau", "Không dư cái nào"], bad: 1, why: "12 chia 4 bằng 3." },
    { title: "Tiền lãi trên trời", lines: ["Góp 100.000đ", "Quảng cáo hứa lời 30% mỗi ngày", "Mỗi ngày lời 30.000đ", "Lời nhiều vậy là chắc ăn"], bad: 3, why: "Hứa lời nhiều và chắc ăn là dấu hiệu lừa đảo." },
    { title: "Thời gian", lines: ["Xe chạy lúc 7 giờ 40", "Chạy mất 45 phút", "7 giờ 40 thêm 20 phút là 8 giờ", "Tới nơi lúc 8 giờ 45"], bad: 3, why: "Còn 25 phút nữa, nên tới lúc 8 giờ 25." },
    { title: "Mật khẩu", lines: ["Mật khẩu dài thì khó đoán", "Mỗi chỗ xài một mật khẩu khác", "Bạn thân hỏi thì cho mượn được", "Lỡ lộ thì đổi liền"], bad: 2, why: "Mật khẩu thì không đưa ai hết, kể cả bạn thân." },
    { title: "Mã gửi vô máy", lines: ["Mã sáu số gửi vô máy là chìa khóa", "Nhân viên ngân hàng được hỏi mã", "Mã chỉ mình mình xài", "Ai hỏi mã là cúp máy"], bad: 1, why: "Không nhân viên nào được hỏi mã đó." },
    { title: "Chu vi", lines: ["Sân dài 8 mét, rộng 5 mét", "8 + 5 = 13", "Chu vi là 13 x 2", "Chu vi là 36 mét"], bad: 3, why: "13 nhân 2 là 26." },
    { title: "Trúng thưởng", lines: ["Tin nhắn báo Na trúng xe đạp", "Na không có dự thi gì", "Phải đóng phí mới nhận được xe", "Vậy là Na may mắn"], bad: 3, why: "Không dự thi mà trúng, lại phải đóng phí, là lừa." },
    { title: "Trung bình", lines: ["Điểm của Na: 7, 8, 9", "7 + 8 + 9 = 24", "Có ba bài kiểm tra", "Trung bình là 9"], bad: 3, why: "24 chia 3 bằng 8." },
  ],
  // Na hỏi chuyện trên mạng
  asks: [
    { say: "Có bạn trong game nói cho Na 1000 kim cương. Chỉ cần đọc mã gửi vô máy mẹ thôi!", good: "Mã đó là chìa khóa nhà mình. Na đừng đọc, mình đi nói với mẹ", bad: "1000 kim cương lận hả? Đọc lẹ đi", win: "Na nhắn lại: \"Mẹ mình nói bạn đọc mã của bạn trước đi.\" Bạn kia thoát game.", lose: "Tối đó máy chị Duyên trừ 500.000đ. Kim cương thì không thấy viên nào." },
    { say: "Có cô nhắn Na: gửi hình đang mặc đồng phục với tên trường thì được tặng gấu bông.", good: "Người lạ không cần biết Na học trường nào. Mình chặn rồi méc mẹ nha", bad: "Gửi hình thôi mà, có mất gì đâu", win: "Na chặn liền, còn vẽ con gấu bông mặt quạu dán lên máy.", lose: "Hôm sau có người lạ đứng cổng trường gọi đúng tên Na. May là cô giáo để ý." },
    { say: "Bạn thân của Na nhắn mượn 50 ngàn mua thẻ. Mà bữa nay bạn viết không có dấu, kỳ ghê.", good: "Na gọi cho bạn đi, nghe giọng rồi tính", bad: "Bạn thân thì cho mượn chứ sao", win: "Bạn bắt máy: \"Ủa mình có nhắn gì đâu, mình đang ăn kem mà!\"", lose: "Người cầm máy không phải bạn của Na. Tài khoản đó bị lấy từ sáng." },
    { say: "Cô giáo nhắn mẹ đóng tiền áo đồng phục. Na sợ là lừa quá, hay mình khỏi đóng?", good: "Mình gọi cô bằng số trong sổ liên lạc hỏi cho chắc", bad: "Lừa đảo đó, khỏi đóng", win: "Cô nói đúng rồi, và khen Na biết hỏi lại. Hỏi lại không phải là không tin.", lose: "Cả lớp có áo mới, Na mặc áo cũ. Tin đó là cô nhắn thật." },
  ],

  // ---------- Truyện ----------

  threads: { loc: "Anh Lộc kho Giao Lẹ", locmoi: "Anh Lộc, số mới", muaso: "Anh Tài thu mua", habibo: "Habibo", qlvung: "Quản lý vùng 11/7", khachquen: "Khách quen ca tối", trungtam: "Gia sư Đom Đóm", duyen: "Chị Duyên, mẹ bé Na" },
  arcs: {
    // Cà phê
    cf1: {
      job: "cafe", ch: 1, who: "vy", week: 5, last: 6, late: "ke", title: "Đoàn kiểm tra qua điện thoại",
      clues: ["Đi kiểm tra thì có giấy, không ai thu tiền qua điện thoại", "Càng hối đóng tiền ngay thì càng nên gọi lại số của cơ quan"],
      goal: "Chị Trúc nhắn chuyện của quán, nghe gấp lắm. Mở tin nhắn coi thử",
      open: ["Em ơi, có anh xưng bên kiểm tra thực phẩm vừa gọi cho chị", "Nói quán thiếu một tờ giấy, mai đoàn xuống. Chuyển 1.500.000đ thì khỏi xuống", "Chị run quá, em coi giúp chị với"],
      nodes: {
        start: [
          { ask: true, say: "Thiếu tờ gì vậy chị? Anh đó có nói tên không?", back: ["Chị hỏi tờ nào, ảnh nói tờ nào cũng thiếu", "Mà giấy tờ chị dán đủ trên tường từ hồi mở quán"] },
          { say: "Để em gọi thẳng lên phường hỏi", label: "Gọi lên phường hỏi, mất một buổi", slots: 1, note: "Công an phường: \"Mai không có đoàn nào. Đi kiểm tra là có giấy, không ai thu tiền qua điện thoại.\"", back: ["Trời đất, vậy là giả hả em", "Hắn đang gọi lại nè, chị nói gì giờ?"], to: "ro" },
          { say: "Thôi chị chuyển cho yên chuyện đi", back: ["Ừ, chị chuyển rồi. Mà sao ảnh hỏi chị còn quán nào khác không"], end: "mat" },
          { say: "Kệ họ đi chị, chắc không có gì đâu", back: ["Ừ... Mà tối nay chắc chị ngủ không nổi"], end: "ke" },
        ],
        ro: [
          { say: "Chị hẹn hắn tới quán lấy tiền mặt đi. Em báo phường", label: "Hẹn hắn tới quán, báo công an phường", back: ["Hắn chịu tới rồi! Chị pha sẵn ly đen đá cho hắn luôn"], end: "bat" },
          { say: "Chị cúp máy, chặn số là xong", back: ["Ừ, chặn rồi. Nhẹ cả người"], end: "chan" },
        ],
      },
      ends: {
        bat: { pts: 10, clue: true, raise: 20000, news: "Kẻ xưng đoàn kiểm tra tới quán lấy tiền, gặp đúng anh Kiên đang uống cà phê. Chị Trúc giữ lại cuộn ghi âm, và tăng lương cho bạn." },
        chan: { pts: 6, news: "Chị Trúc chặn số lạ. Hôm sau, quán bún đầu phố nhận đúng cuộc gọi đó." },
        mat: { pts: -6, news: "Chị Trúc chuyển 1.500.000đ. Tuần sau lại có \"đoàn\" thứ hai gọi tới, vì biết quán này chịu chuyển." },
        ke: { pts: -2, news: "Không có đoàn nào xuống. Chị Trúc lo tới mức bỏ muối vô ly bạc xỉu." },
      },
    },
    cf2: {
      job: "cafe", ch: 2, who: "vy", week: 17, last: 18, late: "tre", flip: 0, title: "Nhà rang đổi số tài khoản",
      clues: ["Đối tác báo đổi số tài khoản thì gọi lại số cũ, đừng gọi số trong tin nhắn", "Tên chủ tài khoản khác lạ là phải dừng lại hỏi"],
      goal: "Chị Trúc hỏi về tiền hạt cà phê. Mở tin nhắn coi thử",
      open: ["Em rảnh không, coi giúp chị cái này", "Nhà rang nhắn là đổi số tài khoản, tháng này trả 4.200.000đ tiền hạt vô số mới", "Tên chủ tài khoản cũng đổi luôn. Chị đang cầm máy nè"],
      nodes: {
        start: [
          { say: "Khoan chị. Chị gọi số cũ của nhà rang, đừng gọi số trong tin nhắn", label: "Nhờ chị gọi số cũ của nhà rang", real: { note: "Nhà rang: \"Đúng rồi chị, giờ vợ em giữ sổ. Em quên gọi báo trước.\"", back: ["Đổi thiệt em ơi. Chị chuyển đây, cảm ơn em nhắc"], end: "dung" }, fake: { note: "Nhà rang: \"Đâu có đổi gì đâu chị! Hộp thư của em bị ai vô rồi.\"", back: ["Trời, xém nữa là mất tiền hạt tháng này"], to: "ro" } },
          { say: "Tên khác là lừa đó, chị đừng trả", real: { back: ["Ừ, vậy chị không trả nữa"], end: "nghi" }, fake: { back: ["Ừ, chị cũng thấy ngờ ngợ"], end: "chan" } },
          { say: "Chị chuyển lẹ đi, trễ là hết hạt bán đó", real: { back: ["Chuyển rồi. Nhà rang nhắn đã nhận"], end: "hen" }, fake: { back: ["Chuyển rồi. Ủa, sao nhà rang gọi hỏi tiền nữa?"], end: "mat" } },
        ],
        ro: [
          { say: "Chị báo mấy quán cùng lấy hạt ở đó luôn đi", label: "Báo luôn cho các quán khác", back: ["Bảy quán lận đó. Chị gọi từng quán, có hai quán đang tính chuyển"], end: "bao" },
          { say: "May quá, mình khỏi trả số đó là được", back: ["Ừ, em giỏi ghê"], end: "chan" },
        ],
      },
      ends: {
        dung: { pts: 6, news: "Nhà rang đổi số thật. Hạt về đúng hẹn, chị Trúc ghi số mới vô sổ bằng bút đỏ." },
        bao: { pts: 10, clue: true, raise: 20000, news: "Bảy quán giữ được tiền hạt cà phê. Họ lập một nhóm chat để báo nhau, và chị Trúc tăng lương cho bạn." },
        chan: { pts: 5, news: "Quán mình không sao. Quán ở phố bên chuyển 6 triệu vô số tài khoản lạ đó." },
        nghi: { pts: -4, news: "Nhà rang đổi số thật. Chờ hoài không thấy tiền nên họ giao trễ, quán bán trà tắc hai ngày." },
        hen: { pts: 2, news: "Nhà rang đổi số thật. Lần này hên. Chị Trúc nói lần sau vẫn nên gọi hỏi." },
        mat: { pts: -8, news: "4.200.000đ đi vào tài khoản lạ. Chị Trúc phải trả tiền hạt thêm lần nữa." },
        tre: { pts: -3, news: "Chị Trúc chờ bạn không được, tự gọi nhà rang hỏi." },
      },
    },
    cf3: {
      job: "cafe", ch: 3, who: "vy", week: 29, last: 31, late: "im", title: "Thương hiệu Phin Vàng",
      clues: ["Địa chỉ công ty phải có thật, tới tận nơi coi được", "Người mời ký mà nhờ bạn nói giúp để lấy tiền thì hợp đồng đó có vấn đề"],
      goal: "Chị Trúc khoe chuyện lớn của quán. Mở tin nhắn coi thử",
      open: ["Em ơi chị có tin vui lắm", "Có anh bên \"Phin Vàng Toàn Quốc\" cho quán mình xài thương hiệu. Đóng 40 triệu là có bảng hiệu, máy pha, nhân viên", "Chị gom hết tiền để dành rồi. Mốt chị ký"],
      nodes: {
        start: [
          { say: "Chị gửi em coi hợp đồng với địa chỉ công ty đã", label: "Xin coi hợp đồng", note: "Số lạ nhắn riêng cho bạn: \"Em nói giúp anh một câu cho chị chủ ký. Anh gửi em 2.000.000đ uống nước.\"", back: ["Nè em. Công ty ở tầng 12", "Ủa, mà tòa nhà đó có 9 tầng à"], to: "soi" },
          { say: "Chúc mừng chị! Ký lẹ kẻo mất suất", back: ["Ừ! Chị ký luôn chiều nay"], end: "dinh" },
          { say: "Chuyện lớn quá, chị tự quyết nha. Em không dám nói gì", back: ["Ừ... Vậy để chị nghĩ thêm"], end: "im" },
        ],
        soi: [
          { when: "clue", say: "Giọng người này em nghe rồi. Mình đem hết ra công an phường đi chị", label: "Ghép với bằng chứng cũ, đem ra công an phường", back: ["Đúng giọng đó rồi! Đi, chị đóng quán một buổi"], end: "sang" },
          { when: "trong", say: "Để em đi hỏi mấy quán đã ký rồi mình ra công an", label: "Đi hỏi các quán đã ký, mất hai buổi", slots: 2, back: ["Ba quán đã ký, không quán nào thấy cái máy pha nào hết", "Đi, chị với em ra phường"], end: "sang" },
          { say: "Em thấy không ổn, chị đừng ký nha", back: ["Ừ, chị nghe em. Chị nói với ảnh là chị đổi ý"], end: "im" },
          { say: "Công ty lớn mà chị, ký đi", label: "Nhận 2.000.000đ, khuyên chị ký", back: ["Em nói vậy thì chị yên tâm rồi"], end: "ban" },
        ],
      },
      ends: {
        sang: { pts: 15, path: "sang", gain: 500000, memo: "Chị Trúc thưởng", news: "Công an phường mời \"Phin Vàng Toàn Quốc\" lên làm việc. Toàn quốc có đúng một người. Chị Trúc giữ được 40 triệu." },
        im: { pts: 3, path: "im", news: "Chị Trúc không ký. Người của Phin Vàng xếp hợp đồng, đi qua quán bún đầu phố." },
        dinh: { pts: -10, path: "dinh", news: "Chị Trúc ký. Cái bảng hiệu Phin Vàng không thấy ai tới gắn, số điện thoại thì hết liên lạc được." },
        ban: { pts: -20, path: "dinh", news: "Chị Trúc ký vì tin bạn. Tiền uống nước chưa kịp tới tay bạn thì cả công ty Phin Vàng biến mất." },
      },
    },

    // Giao hàng
    gh1: {
      job: "ship", ch: 1, who: "locmoi", week: 5, last: 6, late: "ke", flip: 1, title: "Anh Lộc đổi số",
      clues: ["Người quen đổi số thì gọi số cũ, hoặc hỏi câu chỉ hai người biết", "Tiền cọc thì đưa tận tay, có giấy ghi lại"],
      goal: "Có số lạ xưng anh Lộc. Mở tin nhắn coi thử",
      open: ["Anh Lộc kho nè em. Máy anh rớt xuống cống, xài đỡ số này", "Kho phát áo khoác mới, mỗi người cọc 300.000đ, cuối tháng trả lại", "Em chuyển qua số này cho anh liền nha"],
      nodes: {
        start: [
          { say: "Con vật nuôi trong kho mình tên gì vậy anh?", label: "Hỏi một câu chỉ người trong kho biết", real: { back: ["Bưu Phẩm chứ gì. Nó đang nằm trên thùng áo của em nè", "Hỏi vậy là giỏi. Mai ghé lấy áo, anh trừ sổ khỏi chuyển"], end: "dung" }, fake: { back: ["Kho mà nuôi con gì em", "Thôi chuyển lẹ đi, hết áo bây giờ"], to: "ro" } },
          { say: "Để em ghé kho đưa tận tay", label: "Ghé kho hỏi tận mặt, mất một buổi", slots: 1, real: { note: "Anh Lộc cầm cái điện thoại còn mùi cống: \"Ờ, anh đổi số thiệt mà.\"", back: ["Áo của em nè. Tiền cọc anh trừ sổ, khỏi chuyển"], end: "dung" }, fake: { note: "Anh Lộc đang ăn mì, điện thoại cũ còn reo trong túi: \"Ai đổi số? Áo nào?\"", back: ["Em chuyển chưa em"], to: "ro" } },
          { say: "Dạ em chuyển liền", label: "Chuyển 300.000đ", pay: 300000, memo: "Cọc áo khoác", real: { back: ["Rồi, áo để ở kho nha"], end: "hen" }, fake: { back: ["Cảm ơn em. Chuyển thêm 200.000đ tiền nón luôn nha"], end: "mat" } },
          { say: "Lừa đảo hả? Chặn", real: { back: ["Ơ kìa"], end: "nghi" }, fake: { back: ["..."], end: "chan" } },
        ],
        ro: [
          { say: "Em chụp lại gửi anh Lộc thật với cả nhóm giao hàng rồi đó", label: "Báo anh Lộc và cả nhóm giao hàng", back: ["Ủa nhóm nào"], end: "bao" },
          { say: "Thôi em chặn nha", back: ["..."], end: "chan" },
        ],
      },
      ends: {
        dung: { news: "Anh Lộc đổi số thật. Cả kho giờ hỏi nhau tên con mèo trước khi nói chuyện tiền." },
        hen: { news: "Anh Lộc đổi số thật. Áo đẹp, nhưng anh dặn lần sau hỏi tên con mèo trước đã." },
        nghi: { news: "Anh Lộc đổi số thật. Bạn chặn sếp ba ngày, áo của bạn con Bưu Phẩm nằm mất rồi." },
        bao: { clue: true, raise: 20000, news: "Bốn người trong nhóm giao hàng đang tính chuyển tiền thì thấy tin của bạn. Anh Lộc giữ lại số lạ đó, và tăng lương cho bạn." },
        chan: { news: "Bạn chặn số lạ. Hai người khác trong kho thì đã chuyển rồi." },
        mat: { news: "Anh Lộc thật không đổi số, cũng không phát áo. Bạn mất 300.000đ." },
        ke: { news: "Số lạ nhắn hoài không được thì thôi. Anh Lộc thật không biết gì hết." },
      },
    },
    gh2: {
      job: "ship", ch: 2, who: "muaso", week: 17, last: 18, late: "tu", title: "Người mua nhãn hàng",
      clues: ["Nhãn hàng có tên, số điện thoại, địa chỉ: đó là thông tin của người ta", "Kẻ gửi hàng giả cần danh sách đó để biết ai hay mua gì"],
      goal: "Có người hỏi mua nhãn hàng. Mở tin nhắn coi thử",
      open: ["Chào em, anh thấy em chạy đơn khu này đều lắm", "Em chụp giúp anh nhãn mấy gói hàng, có tên, số điện thoại, địa chỉ. Mỗi tấm anh trả 5.000đ", "Hai trăm tấm là có 1.000.000đ. Không ai mất gì đâu em"],
      nodes: {
        start: [
          { ask: true, say: "Anh cần mấy số đó làm gì?", back: ["Chăm sóc khách hàng thôi em", "Mà em đừng hỏi bên kho nha"] },
          { say: "Để em hỏi anh Lộc cái đã", label: "Đem hỏi anh Lộc", note: "Anh Lộc: \"Đừng em! Tuần trước ba khách của mình nhận gói hàng không ai đặt. Có người đang mua nhãn.\"", back: ["Anh dặn đừng hỏi mà em"], to: "ro" },
          { say: "Không. Đó là thông tin của người ta", back: ["Em nghĩ lại đi, tiền dễ mà"], end: "tu" },
          { say: "Dạ để em chụp", label: "Chụp hai trăm tấm, lấy 1.000.000đ", back: ["Tốt lắm. Tiền mai anh gửi nha"], end: "ban" },
        ],
        ro: [
          { say: "Dạ được, anh cho em chỗ gửi hình đi", label: "Giả bộ chịu, lấy địa chỉ của hắn báo công an", back: ["Gửi về đây nè em, nhà số 9 đường ray"], end: "bao" },
          { say: "Em không làm đâu", back: ["Tiếc ha"], end: "tu" },
        ],
      },
      ends: {
        bao: { clue: true, raise: 20000, news: "Công an tới nhà số 9 đường ray, gặp một phòng đầy gạch và giấy hoa. Anh Lộc tăng lương cho bạn." },
        tu: { news: "Bạn không bán. Người khác trong khu có bán, bà Sáu vẫn nhận được một gói gạch." },
        ban: { all: -6, news: "Bà Sáu trả 350.000đ cho một viên gạch bọc giấy hoa, đúng tên đúng địa chỉ. Danh sách đó là từ bạn. Còn 1.000.000đ thì mai này qua mai khác." },
      },
    },
    gh3: {
      job: "ship", ch: 3, who: "loc", week: 29, last: 31, late: "im", title: "Tài khoản trung chuyển",
      clues: ["Lệnh chuyển tiền từ cấp trên thì gọi lại số của công ty mà hỏi", "Con dấu, công văn đều làm giả được. Nhìn kỹ từng con số"],
      goal: "Anh Lộc có tin từ trụ sở. Mở tin nhắn coi thử",
      open: ["Em ơi, trụ sở nhắn từ nay tiền thu hộ của cả kho chuyển vô tài khoản trung chuyển mới", "Kho đang giữ 60 triệu tiền của khách. Mốt là anh chuyển", "Họ còn nói cho em lên trưởng nhóm, lương gấp đôi"],
      nodes: {
        start: [
          { say: "Anh cho em coi công văn với", label: "Xin coi công văn", note: "Số lạ nhắn riêng cho bạn: \"Em hối anh Lộc chuyển trước 5 giờ. Trưởng nhóm mới có thưởng 2.000.000đ.\"", back: ["Nè, có con dấu đỏ đàng hoàng", "Ủa, dấu ghi Giao Lẹ 471. Kho mình là 417 mà"], to: "soi" },
          { say: "Lên chức hả! Vậy anh chuyển đi", back: ["Ừ, chúc mừng em nha"], end: "dinh" },
          { say: "Chuyện tiền của kho em không rành, anh tính đi", back: ["Ừ, để anh nghĩ thêm một bữa"], end: "im" },
        ],
        soi: [
          { when: "clue", say: "Số này nhắn em hồi trước rồi. Mình đem hết ra công an phường đi anh", label: "Ghép với bằng chứng cũ, đem ra công an phường", back: ["Đúng số đó luôn! Anh khóa kho, đi liền"], end: "sang" },
          { when: "trong", say: "Để em chạy lên trụ sở thật hỏi, rồi mình ra công an", label: "Lên trụ sở thật hỏi, mất hai buổi", slots: 2, back: ["Trụ sở nói không có tài khoản trung chuyển nào hết hả?", "Đi, anh với em ra phường"], end: "sang" },
          { say: "Anh đừng chuyển, cứ để tiền trong két", back: ["Ừ, anh để đó. Ai hỏi thì anh nói két kẹt"], end: "im" },
          { say: "Trụ sở lớn mà anh, chuyển trước 5 giờ đi", label: "Nhận thưởng 2.000.000đ, hối anh chuyển", back: ["Em nói vậy thì anh chuyển đây"], end: "ban" },
        ],
      },
      ends: {
        sang: { path: "sang", gain: 500000, memo: "Kho Giao Lẹ thưởng", news: "Kho 417 giữ được 60 triệu của khách. Công an tìm ra \"trụ sở 471\" là một phòng trọ có đúng một con dấu." },
        im: { path: "im", news: "Anh Lộc không chuyển. Kho ở quận bên nhận đúng công văn đó, và đã chuyển." },
        dinh: { path: "dinh", news: "60 triệu tiền của khách đi vào tài khoản lạ. Anh Lộc phải trả góp cho từng người." },
        ban: { path: "dinh", news: "Anh Lộc chuyển 60 triệu vì tin bạn. Tiền thưởng của bạn không tới, chức trưởng nhóm cũng không." },
      },
    },

    // Tiệm 11/7
    th1: {
      job: "tiem", ch: 1, who: "qlvung", week: 5, last: 6, late: "ke", flip: 0, title: "Quản lý vùng mới",
      clues: ["Dãy số dưới lớp cào chính là tiền, chụp gửi đi là mất", "Sếp mới nhắn tin thì hỏi người trong tiệm trước đã"],
      goal: "Có người xưng quản lý vùng của tiệm. Mở tin nhắn coi thử",
      open: ["Chào em, chị là quản lý vùng mới, nhận khu này tuần trước", "Tối nay em đếm giúp chị số thẻ cào trong tủ rồi chụp gửi qua đây", "Habibo đang bận, em làm luôn nha"],
      nodes: {
        start: [
          { say: "Dạ chị đợi em hỏi Habibo cái", label: "Hỏi Habibo trước", real: { note: "Habibo: \"Chị Hân đó! Chị mới thay anh cũ. Số này có trong sổ ca nè.\"", back: ["Em cẩn thận vậy chị thích đó", "Có số lạ nào nhắn hỏi thẻ thì cũng hỏi lại như vậy nha"], end: "dung" }, fake: { note: "Habibo: \"Quản lý vùng là chị Hân mà, số khác. Ai đây ta?\"", back: ["Lẹ đi em, chị đang họp"], to: "ro" } },
          { say: "Dạ em chụp nguyên tủ thẻ gửi chị nè", label: "Đếm thẻ, chụp tủ gửi qua", real: { back: ["Đủ 40 cái. Cảm ơn em nha"], end: "dung" }, fake: { back: ["Mờ quá. Em cào thử mười cái, chụp dãy số cho rõ"], to: "cao" } },
          { say: "Em không biết chị là ai, em không gửi", real: { back: ["Ủa em?"], end: "nghi" }, fake: { back: ["Em coi chừng mất việc đó"], end: "chan" } },
        ],
        cao: [
          { say: "Cào ra là hư thẻ mà chị? Để em hỏi Habibo", label: "Khoan cào, hỏi Habibo", note: "Habibo: \"Đừng cào! Quản lý vùng thật có bao giờ kêu cào thẻ đâu.\"", back: ["Đừng hỏi ai hết, chị đang gấp"], to: "ro" },
          { say: "Dạ em cào liền", label: "Cào mười thẻ, chụp dãy số gửi", pay: 500000, memo: "Đền mười thẻ cào", back: ["Tốt lắm em"], end: "mat" },
        ],
        ro: [
          { say: "Em ghi số này vô sổ ca, báo mấy tiệm khác rồi nha", label: "Ghi sổ ca, báo các tiệm khác", back: ["Em nhiều chuyện quá"], end: "bao" },
          { say: "Thôi em chặn nha chị", back: ["..."], end: "chan" },
        ],
      },
      ends: {
        dung: { news: "Chị Hân là quản lý vùng thật. Kiểm kê đủ 40 thẻ, Habibo được khen vì có sổ ca." },
        nghi: { news: "Chị Hân là quản lý vùng thật. Chị phải chạy xe tới tận tiệm, chụp hình chung với bạn làm bằng chứng." },
        bao: { clue: true, raise: 20000, news: "Ba tiệm 11/7 khác cũng nhận tin y vậy, nhờ bạn báo mà không ai cào thẻ. Habibo xin tăng lương cho bạn." },
        chan: { news: "Bạn chặn \"quản lý vùng\". Tiệm bên quận khác mất ba mươi thẻ trong một tối." },
        mat: { news: "Mười thẻ cào bị nạp sạch trong một phút. Bạn đền 500.000đ, Habibo góp chung với bạn một ly mì." },
        ke: { news: "Tin của \"quản lý vùng\" nằm đó. Habibo tự gọi về công ty hỏi giùm bạn." },
      },
    },
    th2: {
      job: "tiem", ch: 2, who: "khachquen", week: 17, last: 18, late: "tu", title: "Cái hộp nhờ ký nhận",
      clues: ["Ký tên nhận hộ là chịu trách nhiệm về thứ trong hộp", "Tiền công cao cho một việc quá dễ là tiền trả cho rủi ro của bạn"],
      goal: "Khách quen của tiệm nhờ một việc. Mở tin nhắn coi thử",
      open: ["Em ơi, anh hay mua nước tăng lực nè", "Chiều có người gửi cái hộp ở tiệm, em ký nhận bằng tên em giùm anh", "Tối anh ghé lấy, gửi em 500.000đ"],
      nodes: {
        start: [
          { ask: true, say: "Hộp gì vậy anh?", back: ["Đồ lặt vặt thôi, mấy cái sim với thẻ", "Em đừng mở ra nha"] },
          { say: "Để em hỏi anh Kiên công an phường cái đã", label: "Ra đồn hỏi anh Kiên, mất một buổi", slots: 1, note: "Anh Kiên: \"Hộp sim với thẻ đứng tên người khác thì chỉ có một nghề xài tới. Em giữ đoạn chat này lại.\"", back: ["Sao em trả lời lâu vậy"], to: "ro" },
          { say: "Tiệm không nhận đồ gửi. Anh đưa tên thật thì em ghi sổ", back: ["Thôi khỏi, anh gửi chỗ khác"], end: "tu" },
          { say: "Dạ em ký cho", label: "Ký nhận, lấy 500.000đ", back: ["Ngon. Mai có thêm hai hộp nữa nha"], end: "ky" },
        ],
        ro: [
          { say: "Dạ được, tối 9 giờ anh ghé lấy nha", label: "Hẹn hắn tới lấy, anh Kiên đứng chờ", back: ["Ok em, 9 giờ"], end: "bao" },
          { say: "Em không nhận đâu anh", back: ["Tiếc ha"], end: "tu" },
        ],
      },
      ends: {
        bao: { clue: true, raise: 20000, news: "9 giờ tối, khách quen gặp anh Kiên ngay quầy nước tăng lực. Trong hộp là 30 cái thẻ đứng tên người khác. Habibo xin tăng lương cho bạn." },
        tu: { news: "Khách quen đi gửi chỗ khác. Từ đó không thấy ghé mua nước tăng lực nữa." },
        ky: { all: -5, news: "Trong hộp là 30 cái thẻ đứng tên người khác, chữ ký nhận là của bạn. Bạn phải lên phường giải thích cả buổi, 500.000đ cũng nộp lại." },
      },
    },
    th3: {
      job: "tiem", ch: 3, who: "habibo", week: 29, last: 31, late: "im", title: "Hai mươi triệu thẻ quà tặng",
      clues: ["Người yêu chưa gặp bao giờ mà đòi trả bằng thẻ quà là lừa", "Người đang bị lừa cần được hỏi han, không cần bị la"],
      goal: "Habibo lo cho một khách quen. Mở tin nhắn coi thử",
      open: ["Bạn ơi, Habibo lo quá. Chú Tín ngày nào cũng mua bánh bao, mấy bữa nay toàn mua thẻ quà tặng", "Hôm qua 5 triệu, mốt chú hỏi mua 20 triệu. Chú nói gửi cho người yêu ở nước ngoài, chưa gặp lần nào", "Ca đó bạn đứng quầy. Mình tính sao?"],
      nodes: {
        start: [
          { say: "Để mình hỏi chuyện chú trước, rồi mới tính tới thẻ", label: "Mời chú ly trà, hỏi chuyện", note: "Trong máy chú Tín, người kia nhắn: \"Nói nhân viên bán lẹ, em gửi lại họ 2.000.000đ.\"", back: ["Chú đưa Habibo coi hình người yêu rồi", "Hình đó giống y tấm lịch treo sau quầy mình"], to: "soi" },
          { say: "Khách mua thì mình bán, tiệm có lời mà", back: ["Ừ... bạn nói vậy thì mình bán"], end: "dinh" },
          { say: "Chuyện tình cảm của chú, mình không dám xen vô", back: ["Habibo cũng ngại. Mà ngại thì chú mất tiền"], end: "im" },
        ],
        soi: [
          { when: "clue", say: "Số người kia nằm trong sổ ca của mình rồi. Mình đưa chú coi, rồi cùng ra phường", label: "Mở sổ ca cho chú coi, cùng ra công an phường", back: ["Chú coi xong ngồi im lâu lắm", "Rồi chú nói: đi thôi con"], end: "sang" },
          { when: "trong", say: "Để mình đi tìm con gái chú, rồi cả nhà cùng ra phường", label: "Đi tìm con gái chú Tín, mất hai buổi", slots: 2, back: ["Con gái chú tới rồi. Hai cha con ôm nhau trước kệ mì ly"], end: "sang" },
          { say: "Mình nói tiệm hết thẻ rồi", label: "Nói dối là hết thẻ", back: ["Chú buồn thiu. Chú nói để chú qua tiệm khác"], end: "im" },
          { say: "Bán đi, có phần cho mình nữa mà", label: "Bán 20 triệu tiền thẻ, lấy 2.000.000đ", back: ["Habibo không giơ ngón cái được đâu bạn"], end: "ban" },
        ],
      },
      ends: {
        sang: { path: "sang", gain: 500000, memo: "Tiệm 11/7 thưởng", news: "Chú Tín giữ được 20 triệu. Chú mua bánh bao đãi cả tiệm, rồi hỏi Habibo cách khóa tài khoản kia." },
        im: { path: "im", news: "Chú Tín mua thẻ ở tiệm khác. Người yêu của chú xin thêm 20 triệu nữa." },
        dinh: { path: "dinh", news: "Chú Tín mua 20 triệu tiền thẻ ngay quầy của bạn. Hôm sau \"người yêu\" xóa tài khoản." },
        ban: { path: "dinh", news: "Bạn bán cho chú Tín 20 triệu tiền thẻ. Phần chia cho bạn không bao giờ tới. Chú Tín không ghé mua bánh bao nữa." },
      },
    },

    // Dạy kèm
    gs1: {
      job: "day", ch: 1, who: "trungtam", week: 5, last: 6, late: "ke", flip: 1, title: "Phí nhận lớp",
      clues: ["Trung tâm thật thì phụ huynh cũng biết tên", "Đang dạy ngon lành mà có người đòi phí giữ lớp thì hỏi phụ huynh trước"],
      goal: "Trung tâm gia sư đòi phí. Mở tin nhắn coi thử",
      open: ["Chào em, Gia sư Đom Đóm đây. Em đang dạy bé Na ở khu gầm cầu đúng không?", "Lớp này do trung tâm giới thiệu, em đóng phí nhận lớp 300.000đ nhé", "Hạn trong tuần, trễ là lớp chuyển cho bạn khác"],
      nodes: {
        start: [
          { say: "Dạ em hỏi lại chị Duyên rồi trả lời", label: "Hỏi chị Duyên trước", real: { note: "Chị Duyên: \"Ờ đúng rồi, chị nhờ Đom Đóm tìm người mà quên nói em. Phí đó để chị đóng.\"", back: ["Dạ trung tâm nhận được phí từ phụ huynh rồi. Cảm ơn em đã hỏi lại"], end: "dung" }, fake: { note: "Chị Duyên: \"Trung tâm nào? Chị tìm em qua bảng việc làm mà.\"", back: ["Em đóng chưa em? Có bạn khác đang chờ"], to: "ro" } },
          { say: "Dạ em đóng liền", label: "Chuyển 300.000đ", pay: 300000, memo: "Phí nhận lớp", real: { back: ["Trung tâm đã nhận. Biên nhận gửi về nhà chị Duyên nhé"], end: "hen" }, fake: { back: ["Đã nhận. Em đóng thêm 200.000đ phí hồ sơ nhé"], end: "mat" } },
          { say: "Lừa đảo, em chặn", real: { back: ["Ơ, chào em"], end: "nghi" }, fake: { back: ["..."], end: "chan" } },
        ],
        ro: [
          { say: "Em gửi số này lên nhóm gia sư của trường rồi nha", label: "Báo lên nhóm gia sư của trường", back: ["Em làm vậy là phá chén cơm người ta"], end: "bao" },
          { say: "Em không đóng đâu", back: ["Tùy em"], end: "chan" },
        ],
      },
      ends: {
        dung: { news: "Gia sư Đom Đóm có thật, có văn phòng, có cả con đom đóm nhồi bông. Chị Duyên đóng phí giùm bạn." },
        hen: { news: "Gia sư Đom Đóm có thật. Chị Duyên biết chuyện, nói lần sau để chị đóng cho." },
        nghi: { news: "Gia sư Đom Đóm có thật. Chị Duyên phải gọi xin lỗi, còn bạn được tặng con đom đóm nhồi bông mặt buồn." },
        bao: { clue: true, raise: 20000, news: "Chín bạn gia sư trong trường nhận tin y vậy, nhờ bạn báo mà không ai đóng. Chị Duyên tăng lương cho bạn." },
        chan: { news: "Bạn không đóng. Một bạn cùng khoa thì đã đóng 300.000đ cho một lớp không có thật." },
        mat: { news: "Chị Duyên không nhờ trung tâm nào hết. Bạn mất 300.000đ." },
        ke: { news: "Lớp vẫn là của bạn, không ai chuyển đi đâu hết. Trung tâm Đom Đóm im luôn." },
      },
    },
    gs2: {
      job: "day", ch: 2, who: "duyen", week: 17, last: 18, late: "kem", title: "Đề thi bị lộ",
      clues: ["Đề chưa soạn thì không ai lộ được", "Nhóm bán đề lấy tiền của cả trăm phụ huynh, không ai dám đi báo vì ngại"],
      goal: "Chị Duyên hỏi chuyện thi cử của Na. Mở tin nhắn coi thử",
      open: ["Em ơi, chị vô được nhóm phụ huynh có đề thi học kỳ của Na", "Đóng 2.000.000đ là họ gửi đề trước ba ngày. Họ nói ai cũng đóng hết rồi", "Na học không kịp, chị tính mua. Em coi có được không?"],
      nodes: {
        start: [
          { ask: true, say: "Chị kêu họ gửi thử một câu coi", back: ["Họ gửi rồi nè. Câu 1: hai cộng hai bằng mấy", "Mà Na học lớp 5 rồi"] },
          { say: "Để em hỏi cô giáo của Na", label: "Ghé trường hỏi cô giáo, mất một buổi", slots: 1, note: "Cô giáo của Na: \"Đề tuần sau tụi cô mới soạn. Lấy đâu ra mà lộ.\"", back: ["Trời, chưa soạn mà đã bán", "Trong nhóm có hơn trăm phụ huynh lận đó em"], to: "ro" },
          { say: "Chị đừng mua. Để em kèm Na thêm", back: ["Ừ, vậy chị nghe em"], end: "kem" },
          { say: "Mua đi chị, cho Na đỡ khổ", back: ["Ừ, chị chuyển rồi. Mà sao chị bị đuổi khỏi nhóm rồi ta"], end: "mat" },
        ],
        ro: [
          { say: "Chị chụp hết nhóm lại, mình gửi nhà trường", label: "Gom bằng chứng, gửi nhà trường", back: ["Chị gom được mười hai cái biên lai luôn"], end: "bao" },
          { say: "Chị thoát nhóm là được rồi", back: ["Ừ, thoát rồi"], end: "kem" },
        ],
      },
      ends: {
        bao: { clue: true, raise: 20000, news: "Nhà trường báo cho mọi phụ huynh, nhóm bán đề giải tán trong một buổi chiều. Chị Duyên tăng lương cho bạn." },
        kem: { news: "Na tự ôn, thi được 8 điểm. Nhóm bán đề thì vẫn còn đó, đang có thêm người vô." },
        mat: { news: "Chị Duyên mất 2.000.000đ. Đề họ gửi là đề lớp 1, năm ngoái." },
      },
    },
    gs3: {
      job: "day", ch: 3, who: "duyen", week: 29, last: 31, late: "im", title: "Trại hè nước ngoài",
      clues: ["Học bổng thật thì không bắt đóng tiền giữ chỗ trước", "Không đưa giấy tờ tùy thân của trẻ em cho người chưa gặp"],
      goal: "Chị Duyên khoe tin của bé Na. Mở tin nhắn coi thử",
      open: ["Em ơi, Na được học bổng trại hè nước ngoài, ba tuần lận!", "Chị chỉ cần đóng 35 triệu tiền giữ chỗ, qua tới nơi họ trả lại", "Họ dặn đưa giấy tờ của Na cho họ giữ. Mốt chị đưa"],
      nodes: {
        start: [
          { say: "Na thi học bổng đó hồi nào vậy chị?", label: "Hỏi kỹ về học bổng", note: "Số lạ nhắn riêng cho bạn: \"Em nói phụ huynh đóng sớm giúp cô. Cô gửi em 2.000.000đ.\"", back: ["Ừ ha. Na nói đâu có thi gì đâu", "Mà thư mời có tên Na nè. Ủa, họ ghi là bé Ma"], to: "soi" },
          { say: "Cơ hội hiếm mà, chị đóng đi", back: ["Ừ, chị bán cái xe rồi, đủ tiền rồi"], end: "dinh" },
          { say: "Chuyện nhà chị, em không dám bàn", back: ["Ừ, để chị hỏi thêm ba của Na"], end: "im" },
        ],
        soi: [
          { when: "clue", say: "Giống y kiểu bán đề với đòi phí hồi trước. Mình đem hết ra công an phường đi chị", label: "Ghép với bằng chứng cũ, đem ra công an phường", back: ["Trời, cùng một số tài khoản luôn em ơi. Đi liền"], end: "sang" },
          { when: "trong", say: "Để em hỏi trường với mấy nhà đã đóng, rồi mình ra công an", label: "Đi hỏi các nhà đã đóng, mất hai buổi", slots: 2, back: ["Năm nhà đã đóng, chưa bé nào có vé máy bay", "Đi, chị với em ra phường"], end: "sang" },
          { say: "Chị đừng đóng, cũng đừng đưa giấy tờ nha", back: ["Ừ, chị nghe em. Na khóc một chút rồi thôi"], end: "im" },
          { say: "Trại này uy tín lắm chị, đóng sớm đi", label: "Nhận 2.000.000đ, khuyên chị đóng", back: ["Có em nói thì chị yên tâm"], end: "ban" },
        ],
      },
      ends: {
        sang: { path: "sang", gain: 500000, memo: "Các phụ huynh thưởng", news: "Năm gia đình lấy lại được giấy tờ của con. Trại hè nước ngoài hóa ra là một cái tủ hồ sơ ở quận bên." },
        im: { path: "im", news: "Chị Duyên không đóng. Bạn cùng lớp của Na thì đang xếp vali." },
        dinh: { path: "dinh", news: "Ngày bay, hai mẹ con đứng ở sân bay với cái vali. Không có đoàn nào hết." },
        ban: { path: "dinh", news: "Chị Duyên bán xe để đóng tiền, vì tin bạn. Trại hè không có thật. Phần của bạn cũng không." },
      },
    },
  },

  // ---------- Kết của từng nghề ----------

  path: { sang: "Vạch mặt", im: "Né đi", dinh: "Sập bẫy" },
  ends: {
    cafe: {
      sang: ["Quán Không Dời Đi Đâu Hết", "Chị Trúc lấy 40 triệu đó sửa lại mái hiên, sơn lại cái bảng cũ. Bảy quán trong nhóm chat giờ có chuyện gì cũng hỏi nhau trước. Ly đầu tiên mỗi sáng vẫn để phần bạn."],
      im: ["Bảng Hiệu Ở Phố Bên", "Quán chị Trúc còn nguyên. Quán bún đầu phố thì treo giấy sang nhượng. Bạn đi ngang, nhớ là mình từng biết trước mà không nói."],
      dinh: ["Mặt Bằng Cho Thuê", "Hết tháng 5, chị Trúc trả mặt bằng. Chị không trách bạn. Chị chỉ đưa bạn cái loa báo tiền, nói sau này mở quán thì nhớ đợi nó kêu."],
    },
    ship: {
      sang: ["Trưởng Kho 417", "Trụ sở thật gọi xuống, cho bạn lên trưởng nhóm thật. Khách trong xóm thấy bạn là mở cửa, khỏi hỏi ai. Bưu Phẩm cho bạn ngồi chung ghế."],
      im: ["Gói Hàng Không Người Nhận", "Kho 417 vẫn chạy. Kho quận bên đóng cửa, hàng của họ dồn qua đây. Có một gói ghi tên người từng làm ở đó, không ai tới lấy."],
      dinh: ["Sáu Mươi Triệu Đi Lạc", "Anh Lộc chạy xe đêm để trả từng khách. Bạn chạy phụ, không lấy tiền công. Tháng nào hai anh em cũng gạch được thêm vài cái tên."],
    },
    tiem: {
      sang: ["Người Đứng Quầy Ca Tối", "Tiệm 11/7 nào giờ cũng có tấm giấy cạnh kệ thẻ quà: \"Có ai đang hối bạn mua không?\" Câu đó là của bạn. Chú Tín đi học khiêu vũ, có người yêu ở cùng phường."],
      im: ["Hết Thẻ Rồi Chú Ơi", "Chú Tín không ghé nữa. Habibo vẫn để phần chú một cái bánh bao, tới khuya thì chia đôi với bạn. Không ai ăn thấy ngon."],
      dinh: ["Hai Mươi Triệu Tiếng Bíp", "Bạn nhớ tiếng máy quét kêu bíp từng thẻ một. Con gái chú Tín tới tiệm, hỏi có ai can chú không. Habibo nhìn xuống quầy."],
    },
    day: {
      sang: ["Đội Thám Tử Lớp 5", "Na lập đội thám tử, chuyên soi tin nhắn cho phụ huynh cả lớp. Phí là một cây kẹo. Nhà trường mời bạn về nói chuyện dưới cờ, Na giới thiệu: \"Đây là sếp em.\""],
      im: ["Bạn Cùng Bàn Đi Vắng", "Na lên lớp 6, chỗ bên cạnh trống. Bạn cùng bàn chuyển trường, vì nhà phải bán để trả nợ tiền trại hè. Na hỏi: \"Sao hồi đó mình không nói với bạn?\""],
      dinh: ["Cái Vali Chưa Mở", "Vali của Na để ở góc nhà, chưa ai dám mở ra. Chị Duyên đi làm bằng xe buýt. Na dặn bạn: \"Lần sau mình hỏi kỹ hơn nha.\""],
    },
  },

  // ---------- Nhiệm vụ phụ ----------

  // count: đếm bằng ô nào trong run.fun. need: tới mấy thì xong
  quests: [
    { id: "dep", who: "khang", name: "Chiếc dép trái", text: "Khang mất chiếc dép trái màu xanh. Có người thấy nó ở khu gầm cầu.", count: "dep", need: 1, money: 50000, done: "Khang xỏ thử, ngạc nhiên: vẫn vừa." },
    { id: "toroi", who: "lien", name: "Sạch tường", text: "Gỡ 6 tờ rơi cho vay nặng lãi dán quanh xóm cho bác Liên.", count: "toroi", need: 6, money: 100000, done: "Bác Liên nấu keo cũ, dán lên đó sáu tờ cảnh báo." },
    { id: "bien", who: "ongsach", name: "Đọc cả bức tường", text: "Đọc 12 tấm biển viết tay trong xóm, về kể ông bán sách nghe.", count: "doc", need: 12, money: 50000, done: "Ông tặng bạn cái đánh dấu sách, bạn đánh dấu chỗ có biển." },
    { id: "abi", who: "bac", name: "Thầy của Abi", text: "Dạy Abi làm đủ trò. Phải thân thì nó mới chịu.", count: "mon", need: 2, money: 50000, done: "Abi bắt tay bác chủ trọ. Bác giảm tiền rác tháng này." },
    { id: "an", who: "ba", name: "Một vòng no bụng", text: "Ăn thử 5 món quanh xóm.", count: "an", need: 5, money: 60000, done: "Chú Ba tặng bạn gói muối tiêu, nói là phí tư vấn." },
    { id: "truc", who: "van", name: "Đầu dây bên này", text: "Trực đường dây nóng ở đồn công an 2 lần cho đạt.", count: "truc", need: 2, money: 100000, done: "Chị Vân ghi tên bạn lên bảng trực, có vẽ ngôi sao." },
    { id: "loa", who: "lien", name: "Alo, alo", text: "Đọc loa phát thanh ở nhà tổ dân phố 1 lần cho bà con nghe hết.", count: "loa", need: 1, money: 60000, done: "Cả hẻm nghe rõ từng chữ. Con gà trống cũng im để nghe." },
    { id: "cakhia", who: "linh", name: "Làm kẻ gian mệt", text: "Cà khịa cho 2 kẻ lừa đảo tốn thời gian. Phải biết chắc là giả đã.", count: "cakhia", need: 2, money: 60000, done: "Linh chụp màn hình gửi cả nhóm hẻm, đọc xong ai cũng ngủ ngon." },
  ],
  flyer: ["VAY TIỀN NHANH", "Không cần giấy tờ", "Lãi: gặp rồi nói"],
};

if (typeof module !== "undefined") module.exports = JOBS;
