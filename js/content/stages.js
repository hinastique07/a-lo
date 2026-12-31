// Đường đi của năm nhất: năm chặng, mỗi chặng ba việc phải làm và một sự kiện lớn ở cuối.
// Làm xong việc nào thì được một lợi thế (gain) trong sự kiện đó. Bốn sự kiện lớn, mỗi cái chơi một kiểu.
//
// from, to: chặng này từ tuần nào tới tuần nào. at: sự kiện lớn diễn ra cuối tuần nào.
// tasks: need là phải làm mấy lần, fair là chỉ cần ghé sự kiện công viên của tháng đó, go là câu chỉ đường.
const STAGES = [
  {
    id: "maqr", from: 1, to: 8, at: 8, name: "Làm quen",
    lead: "Vừa lên thành phố, chưa quen ai. Biết mặt cả hẻm trước đã, rồi có chuyện mới biết hỏi ai.",
    big: "Đêm săn mã giả", who: "mau",
    what: "Có người dán đè mã trả tiền giả lên khắp hẻm. Bạn có hơn một phút để gỡ hết.",
    how: ["Chạy dọc hẻm, tới từng bảng mã rồi quét thử.", "Coi tên người nhận. Tên không phải của tiệm thì gỡ xuống.", "Mã thật thì để yên, gỡ nhầm là mất thời gian."],
    tasks: [
      { id: "chao", need: 5, text: "Chào đủ 5 người trong hẻm", gain: "Hàng xóm gỡ giùm trước 2 mã", go: "Chào mọi người trong hẻm" },
      { id: "clb", fair: [1], text: "Ghé Ngày hội câu lạc bộ", gain: "Thêm 20 giây" },
      { id: "quay", need: 1, text: "Đứng quầy một ca ở quán chị Trúc", gain: "Chị Trúc đưa sổ ghi tên thật của từng tiệm", go: "Ra quán cà phê của chị Trúc đứng quầy một ca" },
    ],
    win: "Cả hẻm quét mã không sót đồng nào. Cô Ba tạp hóa đòi treo hình bạn lên tủ nước đá.",
    half: "Gỡ được kha khá, còn sót vài cái. Sáng ra có người trả tiền vá xe cho một ông nào ở tỉnh khác.",
    lose: "Mã giả còn dán gần nguyên. Cả hẻm bán một ngày mà tiền đi đâu mất tiêu.",
    trick: "Dán đè mã trả tiền của tiệm bằng mã của kẻ gian. Nhìn y chang nhau.",
    next: "Quét xong khoan bấm chuyển. Đọc tên người nhận, hỏi tiệm một câu cho chắc.",
  },
  {
    id: "soatve", from: 9, to: 16, at: 16, name: "Tự lo",
    lead: "Hết bỡ ngỡ rồi. Giờ là chuyện tiền nong, bạn bè, và mấy tấm vé không biết ở đâu ra.",
    big: "Soát vé đêm nhạc", who: "nhi",
    what: "Bạn đứng cửa soát vé cho đêm nhạc gây quỹ. Có người bán vé giả ngoài cổng.",
    how: ["So vé của khách với vé mẫu: tên, ngày, giá, con dấu, số vé.", "Đúng hết thì mời vô, sai một chỗ thì mời ra.", "Số vé nào đã vô rồi mà quay lại là vé chép."],
    tasks: [
      { id: "chodo", fair: [3], text: "Ghé Chợ đồ cũ sinh viên", gain: "Nhi ra phụ, thêm 20 giây" },
      { id: "ban", need: 2, text: "Rủ 2 người bạn đi chơi", gain: "Bạn bè đỡ lời, được nhìn lộn thêm 2 lần", go: "Rủ một người bạn trong hẻm đi chơi" },
      { id: "hoc", need: 2, text: "Trả lời đúng 2 câu trên lớp", gain: "Thầy Nghĩa cho mượn đèn soi, dùng 3 lần", go: "Qua trường, vô phòng A1 học một buổi" },
    ],
    win: "Khách vô đủ, vé giả ở ngoài. Quỹ mua được 40 cái áo ấm cho trường vùng cao.",
    half: "Đêm nhạc vẫn vui, có điều hơi chật. Đếm lại thì ghế ít hơn người.",
    lose: "Người mua vé thật phải đứng. Người mua vé giả thì ngồi hàng đầu, vỗ tay rất to.",
    trick: "Chép lại vé thật, sửa vài chỗ nhỏ rồi bán ngoài cổng cho người đang vội.",
    next: "Mua vé ở nơi ban tổ chức chỉ. Vé cầm trên tay thì so từng dòng với thông báo.",
  },
  {
    id: "tet", from: 17, to: 20, at: 20, name: "Về quê",
    lead: "Tháng củ mật. Ai cũng cần tiền về Tết, kẻ gian cũng vậy.",
    big: "Tết về nhà", who: "me",
    what: "Bạn về nhà ăn Tết. Mẹ, dì và ngoại, mỗi người đang giữ một tin nhắn lạ trong máy.",
    how: ["Lại hỏi thăm từng người, coi tin nhắn họ nhận được.", "Chọn cách dặn. Nói cho dễ hiểu, đừng la.", "Cuối bữa, cả nhà chọn chung một câu hỏi bí mật."],
    tasks: [
      { id: "ve", need: 1, text: "Mua vé xe về quê, 250K", gain: "Về kịp bữa cơm. Không có vé thì đi xe dù 400K, tới nơi ngoại đã ngủ", go: "Mua vé xe về quê ở máy bán vé, ngay đầu hẻm" },
      { id: "qua", need: 1, text: "Mua hộp bánh cho mẹ, 100K", gain: "Cả nhà đang vui, lỡ lời thì được nói lại", go: "Vô tiệm 11/7, hỏi Habibo mua hộp bánh Tết cho mẹ" },
      { id: "abi", need: 1, text: "Gửi Abi cho bác chủ trọ coi giùm", gain: "Ở lại được thêm một ngày, thêm bao lì xì 300K", go: "Nhờ bác chủ trọ coi Abi mấy ngày Tết" },
    ],
    win: "Cả nhà có chung một câu hỏi bí mật. Từ nay ai giả giọng bạn gọi về thì hỏi đúng một câu là lòi.",
    half: "Nhà mình cảnh giác hơn trước. Còn vài chỗ chưa dặn hết, để lần sau về.",
    lose: "Bữa cơm vui, mà tin nhắn lạ vẫn còn nguyên trong máy cả nhà.",
    trick: "Nhắm vô người lớn tuổi ở nhà, lúc con cháu đi xa.",
    next: "Dặn người nhà bằng một việc cụ thể: nghe chuyện tiền thì cúp máy, gọi lại số cũ.",
  },
  {
    id: "taikhoan", from: 21, to: 28, at: 28, name: "Bị nhắm tới",
    lead: "Qua Tết, tin nhắn lạ tới dày hơn. Có người đang để ý bạn, và cả những người quen của bạn.",
    big: "Đêm mất tài khoản", who: "linh",
    what: "Có người chiếm tài khoản của bạn, đang nhắn từng người quen để mượn tiền.",
    how: ["Mỗi người có một thanh chạy dần tới lúc họ bấm chuyển tiền.", "Gọi cho từng người. Họ sẽ hỏi một câu để biết bạn là thật.", "Khóa tài khoản mất vài giây, đổi lại mấy thanh kia chạy chậm hẳn."],
    tasks: [
      { id: "hen", need: 2, text: "Hẹn câu hỏi bí mật với 2 người bạn", gain: "Ai đã hẹn thì gọi một tiếng là tin liền", go: "Lại gần Khang, Linh, Quân hoặc chị Trúc, hẹn một câu hỏi bí mật" },
      { id: "dan", need: 1, text: "Dán tờ cảnh báo lên bảng thông báo trường", gain: "Mọi người chần chừ hơn, thanh chạy chậm lại", go: "Ra bảng thông báo ở cổng trường, dán một tờ cảnh báo" },
      { id: "xuan", fair: [6, 7], text: "Ghé Hội xuân hoặc Hội thảo sống khỏe", gain: "Cô Út báo tin sớm, bạn có thêm thời gian" },
    ],
    win: "Không ai mất đồng nào. Cả đám giờ coi câu hỏi bí mật như mật khẩu vô nhóm.",
    half: "Có người bấm chuyển trước khi bạn kịp gọi. Họ không giận, chỉ nói lần sau gọi trước cho lẹ.",
    lose: "Hắn xài mặt bạn hỏi mượn gần hết danh bạ. Mất mấy tuần mọi người mới dám trả lời tin của bạn.",
    trick: "Chiếm tài khoản của một người, rồi mượn lòng tin của mọi người quen người đó.",
    next: "Đăng nhập máy lạ thì nhớ thoát. Bị chiếm thì khóa trước, rồi gọi điện báo từng người.",
  },
  {
    id: "cuocgoi", from: 29, to: 36, at: 35, name: "Cuộc gọi cuối",
    lead: "Kẻ ghi chép về bạn cả năm nay sắp ra mặt. Cái gì bạn từng sập, hắn nhớ hết.",
    big: "Cuộc gọi lúc 9 giờ", who: "la",
    what: "Một \"đại úy\" gọi tới, biết hết chuyện của bạn. Hắn muốn bạn ngồi yên một mình và chuyển sạch tiền.",
    how: ["Hỏi vặn lại, tìm chỗ hắn nói hớ.", "Đừng ở một mình với hắn: mở cửa, nghe máy người nhà.", "Lúc nào cũng cúp máy được. Giữ nút nguồn là xong."],
    tasks: [
      { id: "sach", fair: [8], text: "Góp sách cho trường vùng lũ", gain: "Mọi người quý bạn hơn. Ai thân thì tối đó mới gọi" },
      { id: "goime", need: 1, text: "Nghe máy mẹ gọi trong tháng 4 hoặc tháng 5", gain: "9 giờ tối đó, chắc chắn mẹ sẽ gọi", go: "Mẹ gọi. Mở điện thoại nghe máy" },
      { id: "baymau", fair: [9], text: "Ghé Lễ chia tay năm nhất", gain: "Biết trước một câu hắn hay nói hớ" },
    ],
  },
];

// ---------- 1. Đêm săn mã giả ----------
// at: chỗ đặt bảng mã trong hẻm, quay mặt về phía nào. ten là tên hiện ra khi quét, dung là tên thật trong sổ chị Trúc.
const CODES = [
  { shop: "CÀ PHÊ TRÚC", at: [2.02, 14.15, "W"], ten: "CA PHE TRUC", dung: "CA PHE TRUC", real: true, oops: "Chị Trúc: \"Ê, mã thật của chị mà. Dán lại giùm chị.\"" },
  { shop: "SỬA XE BƠM VÁ", at: [-1.82, 7.4, "E"], ten: "CTY QUA TANG BAY SAC", dung: "LE VAN HOA", say: "Vá xe mà tiền chạy vô công ty quà tặng. Gỡ." },
  { shop: "TẠP HÓA CÔ BA", at: [2.02, 17.2, "W"], ten: "NGUYEN THI B4", dung: "NGUYEN THI BA", say: "Tên cô Ba viết bằng số 4. Cô Ba chưa già tới mức đó." },
  { shop: "TÀU HỦ NÓNG", at: [1.86, 23.7, "W"], ten: "TAU HU VIP TOAN CAU", dung: "PHAM THI TAM", say: "Một chén 10 nghìn mà đòi toàn cầu." },
  { shop: "TIỀN PHÒNG 417", at: [-1.86, 23.05, "E"], ten: "BAC CHU TRO THAT 100%", dung: "TRAN VAN BINH", say: "Người thật không ai tự ghi mình thật 100%." },
  { shop: "TRÀ ĐÁ ĐẦU HẺM", at: [1.78, 30.05, "W"], ten: "DO THI TRA", dung: "DO THI TRA", real: true, oops: "Bà chủ quán trà: \"Mã của bà! Tên bà là Trà thiệt, ai cũng tưởng giỡn.\"" },
  { shop: "GIỮ XE 3K", at: [-1.8, 36.2, "E"], ten: "BMAU 0 DONG", dung: "VO VAN GIU", say: "BMAU. Bảy Màu chứ ai. Gỡ lẹ." },
  { shop: "CHÈ DÌ TƯ", at: [-1.72, 3.1, "E"], ten: "HO THI TU", dung: "HO THI TU", real: true, oops: "Dì Tư: \"Mã thật của dì đó con. Trả nó về chỗ cũ, dì cho ly chè.\"" },
];

// ---------- 2. Đêm nhạc áo ấm ----------
// Vé mẫu. Mỗi khách chỉ ghi chỗ khác vé mẫu (khac), không ghi gì là vé thật.
const TICKET = { ten: "ĐÊM NHẠC ÁO ẤM", ngay: "26/12", gia: "50.000đ", dau: "ĐOÀN TRƯỜNG" };
const TICKET_ROWS = [["ten", "Chương trình"], ["ngay", "Ngày"], ["gia", "Giá"], ["so", "Số vé"]];
const GUESTS_AT_GATE = [
  { who: "khach", as: "Anh Phúc", so: "014", say: "Nghe nói có áo ấm nên tui tới. Ủa, có nhạc nữa hả?", ok: "Có nhạc nữa thì lời quá." },
  { who: "khach4", as: "Chị Thư", so: "027", khac: { ngay: "26/11" }, say: "Chị giữ vé kỹ lắm. Giữ từ tháng trước lận.", why: "Vé này ghi tháng 11, đêm nhạc là tháng 12.", no: "Hèn chi hôm bữa chị tới, sân vắng quá trời." },
  { who: "sv", as: "Bạn sinh viên", so: "031", say: "Cho mình vô lẹ với, bạn mình hát mở màn. Nó hát dở, phải vô vỗ tay.", ok: "Mình sẽ vỗ thiệt to." },
  { who: "ut", as: "Cô Út quán cơm", so: "046", khac: { ten: "ĐÊM NHẠT ÁO ẤM" }, say: "Cô mua ngoài cổng, người ta bớt cho 5 nghìn.", why: "Chữ in là \"đêm nhạt\". Nhạc mà nhạt thì ai coi.", no: "Trời ơi, bớt 5 nghìn mà mất chữ C." },
  { who: "khach2", as: "Bạn Hòa", so: "052", say: "Vé mình nè. Hơi nhăn vì để chung với bánh mì.", ok: "Vé thơm mùi pa tê, đẹp ha." },
  { who: "dat", as: "Đạt, năm hai", so: "068", khac: { dau: "ĐOÀN XIẾC" }, say: "Người bán nói con dấu này xịn hơn.", why: "Con dấu ghi đoàn xiếc.", no: "Thảo nào ảnh hỏi tui có sợ voi không." },
  { who: "chay", as: "Anh Dũng chạy bộ", so: "014", dup: true, say: "Anh chạy ngang mua vội, khỏi thối tiền luôn.", why: "Số 014 anh Phúc đã vô rồi. Vé này là vé chép.", no: "Vậy là anh chạy nhanh mà vẫn tới sau." },
  { who: "khach3", as: "Anh Lâm", so: "075", say: "Anh đi một mình. Đừng hỏi thêm.", ok: "Cảm ơn em. Em là người duy nhất hôm nay nói chuyện với anh." },
  { who: "miu", as: "Miu tiệm trà sữa", so: "083", khac: { gia: "5.000đ" }, say: "Vé rẻ ghê, em mua luôn chục tấm.", why: "Giá in thiếu một số 0.", no: "Vậy chín tấm kia em lót ly được không?" },
  { who: "hung", as: "Anh Hưng bánh tráng", so: "090", say: "Anh vô coi thôi, không bán bánh tráng đâu. Thề.", ok: "Có ai ăn bánh tráng không?" },
  { who: "nga", as: "Chị Nga", so: "31", khac: { so: "31" }, say: "Số vé thiếu số thì sao em, thiếu có một số à.", why: "Vé thật có ba chữ số. Số 031 là của bạn sinh viên lúc nãy.", no: "Chị cũng thấy thiếu thiếu cái gì đó." },
  { who: "mau", as: "Ca sĩ Phượng Hoàng", wear: 3, so: "001", khac: { ten: "VÉ CA SĨ", dau: "TỰ ĐÓNG" }, say: "Ca sĩ mà cũng soát vé hả? Mặt anh in trên áp phích kìa. In hơi mờ thôi.", why: "Con dấu ghi \"tự đóng\". Ca sĩ thật vô bằng cửa sau.", no: "Rồi rồi, anh đi hát chỗ khác. Đây không có gu." },
];

// ---------- 3. Tết về nhà ----------
const HOME = {
  arrive: "Xe tới đầu ngõ lúc nồi bánh tét còn sôi. Lại hỏi thăm từng người nha.",
  late: "Xe dù ghé đón khách mười bốn lần. Tới nơi đã khuya, ngoại ngủ mất rồi.",
  folks: {
    me: {
      text: "Có số lạ nhắn: \"Mẹ ơi con đổi số rồi, mẹ lưu số này nha\". Mẹ tính lưu rồi đó.",
      say: [
        ["Con đâu có đổi số. Ai nhắn vậy, mẹ cứ gọi lại số cũ của con", true, "Ừ ha, gọi số cũ là biết liền. Dễ vậy mà mẹ không nghĩ ra."],
        ["Trời, sao mẹ tin được mấy cái này!", false, "Ừ thì... thôi, lần sau mẹ khỏi hỏi con."],
        ["Mẹ cẩn thận là được", false, "Cẩn thận là làm sao, con nói rõ mẹ nghe coi?"],
      ],
      after: "Số cũ của con mẹ dán ngay cạnh tủ lạnh rồi. Chữ to lắm.",
    },
    di: {
      text: "Dì trúng 100 triệu nè con! Người ta nói đóng 2 triệu tiền phí là lãnh. Dì đang kiếm cái thẻ.",
      say: [
        ["Trúng thưởng mà bắt mình trả tiền trước thì có ai trúng đâu dì. Xóa chung với con nha", true, "Ờ, trúng mà còn mất tiền thì trúng cái gì. Xóa. Bấm đâu con?"],
        ["Dì đừng ham nữa", false, "Dì đâu có ham. Dì chỉ tính mua cho con cái xe..."],
        ["Chắc giả đó dì", false, "Chắc là chắc mấy phần? Hai triệu đổi trăm triệu, dì thấy cũng đáng."],
      ],
      after: "Dì mới nhận thêm cái tin trúng xe hơi. Dì xóa một mình luôn, khỏi cần con.",
    },
    ngoai: {
      text: "Hồi sáng có ông công an gọi hình cho ngoại, mặc áo xanh đàng hoàng. Kêu đọc số căn cước mà ngoại đang lựa đậu, chưa rảnh.",
      say: [
        ["Công an thật thì mời mình lên phường. Ngoại cúp máy, nhờ bác tổ trưởng dắt lên hỏi", true, "Lên phường thì được. Trên đó có quạt, ngoại thích."],
        ["Ngoại đừng nghe điện thoại nữa", false, "Không nghe thì con gọi về ai nghe?"],
        ["Ngoại nói ngoại già rồi, không biết gì hết", false, "Nói xạo vậy không được. Ngoại biết nhiều lắm."],
      ],
      after: "Ông áo xanh gọi lại. Ngoại kêu ổng chờ, ngoại luộc bánh. Ổng chờ thiệt, tám tiếng.",
    },
  },
  ask: "Nhà mình đặt một câu hỏi đi. Ai gọi về xưng là con thì mẹ hỏi câu đó.",
  codes: [
    ["Ngoại giấu kẹo dừa ở đâu?", true, "Trong hũ gạo! Cả nhà biết mà ngoại cứ tưởng không ai biết. Chốt câu này."],
    ["Sinh nhật con ngày mấy?", false, "Năm nào con cũng đăng hình bánh kem lên mạng. Người dưng còn thuộc nữa là."],
    ["Con chó ở trọ tên gì?", false, "Abi chứ gì. Cả ngàn người thả tim cho nó rồi, câu này lộ hết."],
  ],
  eve: "Giao thừa rồi! Chúc con năm mới tiền vô như nước, tin nhắn lạ thì trôi theo nước.",
};

// ---------- 4. Đêm mất tài khoản ----------
// fake: câu kẻ lạ đang nhắn bằng tên bạn. ask: câu người quen hỏi để biết bạn là thật, câu đầu là câu đúng.
const HIJACK = {
  open: "Tài khoản của bạn vừa đăng nhập trên một máy lạ. Hồi chiều bạn xài ké máy tiệm net, quên bấm thoát.",
  folks: {
    khang: { fake: "Ní ơi cho tui mượn 500K, mai trả liền", ask: "Khoan. Ní thật thì trả lời coi: tuần đầu tui làm hỏng cái gì của bác chủ?", say: ["Cái nồi cơm", "Cái quạt máy", "Ổ khóa cửa"], safe: "Đúng ní rồi. Tui đang bấm tới số 0 thứ ba đó, hú hồn.", lost: "Ủa tui chuyển rồi mà. Ní cảm ơn tui bằng cái hình trái tim luôn đó." },
    linh: { fake: "Linh ơi tao kẹt tiền học, mày có 1 triệu không", ask: "Mày thật không đó? Lớp 11 trốn học thêm tụi mình đi ăn cái gì?", say: ["Bánh tráng", "Chè thái", "Ốc xào dừa"], safe: "Bánh tráng, rồi bị mẹ mày bắt gặp. Đúng mày rồi. Để tao chửi thằng kia một trận.", lost: "Tao thấy mày nhắn đúng giọng mày luôn. Trời ơi, tao gửi rồi." },
    vy: { fake: "Chị ơi em cần ứng 800K gấp, chị gửi vô số này giúp em", ask: "Em hả? Hôm phỏng vấn em tới trễ vì cái gì, nói chị nghe coi.", say: ["Đi nhầm hẻm", "Xe hư giữa đường", "Ngủ quên"], safe: "Đúng là em. Chị thấy lạ rồi, em có bao giờ nhắn chữ \"gấp\" đâu.", lost: "Chị gửi rồi. Tên người nhận lạ hoắc mà chị đang đông khách, không kịp coi." },
    quan: { fake: "Quân ơi đóng giùm mình 350K tiền tài liệu nha", ask: "Bạn xác nhận giúp mình: bạn từng giúp mình chuyện gì trên lớp?", say: ["Điểm danh hộ, đúng một lần", "Cho chép bài kiểm tra", "Mua cơm giùm"], safe: "Khớp. Mình đã chụp lại đoạn chat, ghi giờ đầy đủ để bạn báo cáo.", lost: "Mình chuyển rồi, có lưu biên lai. Biên lai rất rõ, tiền thì không còn." },
    di: { fake: "Dì ơi con bị móc túi, dì cho con mượn 2 triệu", ask: "Con hả? Hôm con lên trường, dì dặn giấu mẹ con chuyện gì?", say: ["Dì cho con 200 nghìn", "Dì cho con cái áo", "Dì trốn đi chợ đêm"], safe: "Đúng cháu dì rồi! Trời đất, dì xỏ dép tính chạy ra ngân hàng nè.", lost: "Dì lo quá nên gửi liền. Mà sao giọng nhắn kỳ kỳ, dì tưởng con mệt." },
  },
  wrong: "Sai rồi. Hắn cũng trả lời y vậy đó. Hỏi lại câu nữa nè.",
};

// Lúc hẹn câu hỏi bí mật (chặng 4)
const PACT = {
  khang: "Được đó ní. Ai xưng là ní mà mượn tiền, tui hỏi liền: tuần đầu tui làm hỏng cái gì của bác chủ?",
  linh: "Chốt. Ai mượn tiền bằng tên mày, tao hỏi: lớp 11 trốn học thêm đi ăn cái gì? Trả lời sai là tao mắng tới sáng.",
  vy: "Ý hay đó em. Vậy chị hỏi: hôm phỏng vấn em tới trễ vì cái gì? Cả quán có hai chị em mình biết.",
  quan: "Mình thích sự rõ ràng này. Câu hỏi sẽ là: bạn từng giúp mình chuyện gì trên lớp? Mình ghi vô sổ rồi, xong mình xé tờ đó.",
};
const POSTER = "Bạn dán lên một tờ giấy: \"Ai nhắn mượn tiền cũng gọi lại hỏi đã, kể cả mình.\" Có người đi ngang gật gù, vẽ thêm một con mắt vô chữ O.";

if (typeof module !== "undefined") module.exports = { STAGES, CODES, TICKET, TICKET_ROWS, GUESTS_AT_GATE, HOME, HIJACK, PACT, POSTER };
