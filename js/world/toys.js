// Những thứ bấm được ngoài phố, bờ kênh và trong tiệm 11/7: trò chơi, đồ mua được, và người bán hàng.
// Hình dạng nằm bên town.js. File này lo lúc bấm vào thì chuyện gì xảy ra.

const Toys = (() => {
  const town = World.ok ? World.street.town.out : null;
  const turns = {};
  const next = (name, list) => list[(turns[name] = (turns[name] ?? -1) + 1) % list.length];
  const ready = () => !!run && !run.intro && !run.scene && !Shift.on;
  const say = (text) => Fun.murmur(text);

  // Món bán được: giá, tên ghi trong sổ, nghĩ gì sau khi ăn
  const GOODS = {
    kem: [8000, "Kem cây", ["Kem dừa mát lạnh. Chảy xuống tay một giọt, Abi xử lý giùm.", "Kem dâu. Ngon từ que ngon ra.", "Kem sô cô la. Cô bán kem khen mình ăn gọn, trên mặt dính có chút xíu."]],
    lon: [10000, "Nước lon", ["Cạch. Lon nước lăn ra, mát rượi.", "Máy nhả đúng món mình chọn. Đỉnh cao công nghệ.", "Nước cam. Uống xong nhớ bỏ lon vô thùng rác."]],
    daxay: [12000, "Đá xay", ["Rót đầy ly, vừa tới miệng, không tràn. Tay nghề quầy cà phê có khác.", "Uống nhanh quá nên buốt lên tới trán. Chờ chút là hết."]],
    che: [12000, "Chè ba màu", ["Đậu đỏ, đậu xanh, nước cốt dừa. Múc một muỗng là đủ ba tầng.", "Dì Tư thêm dừa, không tính tiền."]],
    banhtrang: [15000, "Bánh tráng nướng", ["Giòn rụm. Trứng, hành, khô bò, đủ hết.", "Nóng! Thổi đã rồi hãy cắn."]],
    hoa: [20000, "Bó hoa", ["Một bó hoa nhỏ. Cắm vô ly nước trên bàn học là đẹp.", "Hoa thơm quá. Để tối gọi khoe mẹ."]],
    banhbao: [18000, "Bánh bao trứng muối", ["Bánh bao nóng hổi, trứng muối chảy ra. Tuyệt.", "Habibo chọn cho cái to nhất. Nói cái nào cũng to nhất."]],
    nuoc: [6000, "Nước suối", ["Nước lạnh. Đi bộ nãy giờ, uống vô tỉnh hẳn."]],
    mi: [9000, "Mì ly", ["Đổ nước sôi, đợi ba phút. Phút thứ hai là mở nắp rồi.", "Mì ly ăn ở quầy nhìn ra đường. Coi như đi nhà hàng."]],
  };
  const STUCK = { vat: "Tuần này hết tiền tiêu vặt rồi. Thứ Hai tới lại có.", vi: "Trong ví không đủ tiền. Để bữa khác." };
  let stuck = ""; // vì sao vừa rồi không mua được
  function pay(price, note) {
    stuck = STUCK[buySmall(run.game, price, note)] ?? "";
    Sound.play(stuck ? "wrong" : "coin");
    syncWorld();
    return !stuck;
  }
  // Món bán trong mấy tiệm trên phố
  Object.assign(GOODS, {
    hutieuto: [35000, "Tô hủ tiếu", ["Nước trong, ngọt xương. Húp miếng cuối cùng mới nhớ là chưa chụp hình.", "Dì Sáu cho thêm miếng xương. Gặm nó mất nửa buổi, mà vui."]],
    comtam: [35000, "Dĩa cơm tấm", ["Trong bếp vọng ra: có liền! Sườn thơm từ đầu phố.", "Miếng sườn to hơn cái dĩa. Mỡ hành thì không ai chê bao giờ."]],
    trasua: [25000, "Trà sữa", ["Trân châu dai dai. Uống được nửa ly thì ống hút bị nghẹt.", "Ít đường, nhiều đá. Uống xong tỉnh ngủ tới tối, tối thì hối hận."]],
    banhsu: [15000, "Bánh su kem", ["Cắn bên này, kem chạy ra bên kia. Lần nào cũng thua.", "Vỏ giòn, kem mát. Ăn một cái, cái thứ hai tự có lý do."]],
    photo: [9000, "Photo bài giảng", ["Ba mươi trang, hai mặt, còn ấm. Ôm vô người thấy mình học giỏi liền.", "Trang 12 bị lệch, mất đúng cái công thức quan trọng."]],
    muasach: [20000, "Sách cũ", ["Trang đầu có dòng chữ tay: \"Tặng Lan, đọc xong nhớ trả\". Lan chưa trả.", "Cuốn dạy tiết kiệm, giá 20K. Bài học đầu tiên bắt đầu ngay quầy tính tiền."]],
    kemchuoi: [8000, "Kem chuối", ["Đậu phộng, nước cốt dừa, chuối. Cứng quá, phải đợi nó thương mình.", "Cắn một cái buốt tới chân mày. Đáng."]],
    keodua: [5000, "Kẹo dừa", ["Dính răng. Muốn nói gì cũng phải đợi nó tan.", "Chú Ba thối tiền lẻ bằng một viên kẹo nữa."]],
    denlong: [15000, "Đèn lồng giấy", ["Cái đèn lồng ông sao nhỏ. Treo đầu giường, tối Khang tưởng có ai thức."]],
    bongden: [25000, "Bóng đèn", ["Bóng đèn mới. Thay xong phòng trọ sáng tới mức thấy luôn bụi."]],
    bapnuoc: [20000, "Bắp rang", ["Bắp còn ấm. Phim chưa chiếu mà đáy hộp đã thấy.", "Ngọt trên, mặn dưới. Hộp bắp này có cốt truyện."]],
    traicay: [15000, "Dĩa trái cây", ["Xoài, ổi, cóc, chấm muối ớt. Nước mắt chảy ra vì ngon, chắc vậy.", "Dưa hấu không hạt. Mình vẫn nhả ra theo thói quen."]],
    banhnha: [12000, "Bánh nhà làm", ["Bánh bò xốp, thơm mùi lá dứa. Ăn một cái thành ba cái, không hiểu sao.", "Bánh da lợn bảy lớp. Lột từng lớp ra ăn mới đúng bài."]],
    xethu: [2000, "Cưỡi gà nhún", ["Con gà nhún ba mươi giây, nhạc hết trước. Mình ngồi thêm một chút cho đỡ quê.", "Một em bé đứng đợi tới lượt. Mình xuống, gật đầu chào như người lớn với nhau."]],
    mitrung: [15000, "Mì trứng căn tin", ["Mì căn tin, trứng lòng đào. Ngon nhất lúc còn năm phút là vô lớp.", "Cô căn tin nhớ mặt mình rồi. Khỏi gọi, cứ ngồi là có mì."]],
  });
  // Hàng quán bên Bờ Bắc
  Object.assign(GOODS, {
    pho: [40000, "Tô phở", ["Bác Từ Tốn bưng ra từng bước một. Tô phở tới nơi vừa đúng lúc bớt nóng.", "Nước trong, bánh mềm. Húp xong ngồi yên một phút, không ai hối."]],
    xiennuong: [15000, "Xiên nướng", ["Xiên cá viên, chấm tương. Viên cuối cùng lúc nào cũng nằm sâu nhất.", "Thơm tới mức có hai người xếp hàng mà quên mình đang xếp hàng gì."]],
    keobong: [10000, "Kẹo bông", ["Nguyên đám mây màu hồng. Cắn một cái còn nửa đám, cắn hai cái còn cái que.", "Gió thổi, kẹo dính lên tóc. Ngọt từ đầu xuống chân theo đúng nghĩa."]],
    nuocmia: [10000, "Nước mía", ["Cây mía đi vô, ly nước đi ra. Thêm trái tắc cho tỉnh.", "Uống ngụm đầu là quên mất mình đi bộ từ bên kia cầu."]],
    bapnuong: [12000, "Bắp nướng", ["Mỡ hành chảy xuống tay. Ăn hàng ngang hay hàng dọc thì cũng dính răng.", "Bắp nóng quá, chuyền qua chuyền lại hai tay như đang tung hứng."]],
    chuphinh: [20000, "Hình lấy liền", ["Bốn tấm: nhắm mắt, nhắm mắt, hắt xì, đẹp. Đủ dùng.", "Máy đếm ba, hai, một. Chụp lúc hai. Ra tấm hình tự nhiên nhất đời."]],
  });
  function buy(id) {
    const [price, note, lines] = GOODS[id];
    if (!pay(price, note)) return say(stuck), false;
    setTimeout(() => Sound.play("munch"), 700);
    Fun.count("an");
    return next(id, lines);
  }

  // ---------- Người bán hàng và người trong khu mới ----------

  // Mỗi người vài câu, đọc lần lượt. buys: bán món gì. wears: có bán đồ cho Abi
  const FOLKS = {
    habibo: {
      lines: ["Chào mừng tới 11/7! Mình là Habibo. Cần gì cứ hỏi, mình chỉ tận kệ.", "Bánh bao mới hấp xong đó. Nước mát thì ở dãy tủ phía sau.", "Bạn nhớ xem hạn sử dụng trên bao bì nha, chỗ nào mua cũng vậy.", "Tiệm mở 11 tiếng, bán 7 ngày. Tên tiệm từ đó mà ra, không phải gõ nhầm đâu.", "Sáng mình đi giao hàng, trưa vô đứng quầy. Cái nón bảo hiểm để sẵn đây cho tiện.", "Cửa tự động đó. Bạn đi chậm chút là nó mở kịp."],
      buys: ["banhbao", "mi", "nuoc"], extra: ["thumbUp", "Giơ ngón cái với Habibo"], bye: "Cảm ơn Habibo",
    },
    sau: { lines: ["Áo thun, áo sơ mi, đồ bộ, có đủ hết. Đồ cho chó cũng có luôn.", "Con Abi mặc đồ ra dáng lắm. Bà may theo số đo của nó đó.", "Vải này giặt không phai đâu con. Phơi trong mát là bền."], wears: true, bye: "Dạ, con coi thêm đã" },
    mai: { lines: ["Hoa hôm nay có cúc, hồng với cẩm chướng. Em thích màu nào?", "Cắt xéo cuống rồi thay nước mỗi ngày thì hoa tươi được cả tuần.", "Mua tặng ai hay tặng mình cũng gói đẹp như nhau nha."], buys: ["hoa"], bye: "Hoa đẹp quá, em cảm ơn chị" },
    tu: { lines: ["Ngồi xuống đi con, ăn ly chè cho mát.", "Đậu dì nấu từ khuya, bở mà không nát.", "Ăn xong để ly đó dì dọn, khỏi mắc công."], buys: ["che"], bye: "Dạ, để con quay lại sau" },
    hung: { lines: ["Bánh tráng nướng đây! Đứng xa lò chút nha, than nóng lắm.", "Bí quyết là xoay đều tay. Xoay lệch thì nó thành cái nón.", "Ăn cay được không? Không cay thì mình khỏi bỏ ớt."], buys: ["banhtrang"], bye: "Thơm quá, lát mình ghé" },
    thay: { lines: ["Vô sớm vậy em? Ngồi đi, ghế nào cũng cứng như nhau.", "Bài khó thì hỏi. Hỏi rồi vẫn khó thì hỏi tiếp, thầy lãnh lương cho việc đó.", "Ai nhắn đòi tiền mà cấm em kể với thầy cô, em kể liền cho thầy."], bye: "Dạ em cảm ơn thầy" },
    coha: { lines: ["Máy của em là máy trống ở dãy trước. Máy nào cũng chậm, nên đừng ghen tị.", "Trước khi bấm, nhìn cái đuôi địa chỉ. Đầu thì ai cũng ghi đẹp được.", "Lưu bài chưa? Câu này cô hỏi nhiều hơn cả câu chào."], bye: "Dạ em cảm ơn cô" },
    phat: { lines: ["Khởi động kỹ vô. Bấm điện thoại không tính là khởi động cổ tay.", "Ném hụt thì ném lại. Trong thể thao cái đó gọi là tập, ngoài đời cũng vậy.", "Thầy từng ném vô ba mươi trái liên tiếp. Không ai thấy hết."], extra: ["throwFree", "Ném thử năm trái, 15 phút"], bye: "Dạ em chạy bộ tiếp" },
    nam: { lines: ["Câu lạc bộ ghi ta tuyển người. Yêu cầu: có tay.", "Mình biết ba hợp âm. Nhiêu đó đủ hát hết các bài buồn.", "Có người nhắn xin cọc giữ chỗ đêm nhạc của tụi mình. Đêm nhạc miễn phí mà, cọc gì."], bye: "Bữa nào mình ghé tập" },
    bao: { lines: ["Đánh cờ không? Mình nhường bạn con tốt.", "Cờ dạy mình một chuyện: thấy nước ngon quá thì ngồi yên, coi lại lần nữa.", "Thua ván này là tại trời nắng. Ván trước là tại trời râm."], bye: "Để mình coi ván này đã" },
    tam: { lines: ["Xà lách đó con, hái ăn thì nói bác một tiếng.", "Cây nào cũng cần thời gian. Ai hứa trồng bữa nay mai có trái là bác né.", "Vòi nước hư nên bác xách bằng xô. Bác khỏe là nhờ cái vòi hư."], bye: "Dạ, bác nghỉ tay chút đi" },
    ti: { lines: ["Ngồi đi em, cắt gì? Tóc em nhìn là anh có ý tưởng rồi.", "Khách nói \"cắt chút xíu thôi\". Chút xíu của khách với của anh là hai số khác nhau.", "Tạo kiểu miễn phí cho sinh viên năm nhất. Năm hai thì phải tự lo."], bye: "Để em suy nghĩ thêm" },
    disau: { lines: ["Ngồi bàn quạt mát đó con. Khô hay nước?", "Bí quyết nước lèo hả? Dì nói rồi mà có ai tin đâu: thức sớm.", "Có người gọi kêu dì đóng phí vệ sinh qua mạng. Dì kêu ra quán đóng, ổng cúp máy."], buys: ["hutieuto"], bye: "Dạ con ngồi chơi chút" },
    miu: { lines: ["Dạ mèo lười xin chào. Mình nói chậm là theo phong cách quán nha.", "Topping hôm nay có trân châu, thạch, với sự kiên nhẫn.", "Bạn muốn mấy phần trăm đường? Sáng giờ ai cũng nói 30 rồi xin thêm."], buys: ["trasua"], bye: "Mình coi menu thêm" },
    nga: { lines: ["Bánh mới ra lò đó em. Đứng gần là ấm luôn.", "Bánh kem ghi chữ gì chị cũng ghi. Hôm qua có người ghi \"Xin lỗi, anh quên\".", "Chị nhận cọc phải thấy tiền vô app mới đánh trứng. Ảnh chụp chị không nướng được."], buys: ["banhsu"], bye: "Thơm quá, để em nghĩ" },
    ongsach: { lines: ["Đọc thử thoải mái. Ngủ quên trên ghế này thì phải nhường ông.", "Cuốn nào có gạch chân là đã có người học giùm cháu một nửa.", "Sách cũ như bạn cũ, mở ra là nhớ."], buys: ["muasach"], bye: "Dạ cháu xem thêm" },
    loc: { lines: ["Hàng dễ vỡ thì nhẹ tay. Hàng không dễ vỡ thì cũng nhẹ tay, tại mình đâu biết.", "Con mèo trên kệ tên Bưu Phẩm. Nó ký nhận bằng dấu chân.", "Kho này trước là hầm để xe goòng. Mát quanh năm, khỏi tốn điện."], bye: "Em đi nha anh Lộc" },
    duyen: { lines: ["Em vô chơi. Na đang làm bài, mà làm bài hay vẽ khủng long thì chị không chắc.", "Khu này yên lắm, trừ lúc tàu chạy. Riết rồi nghe tàu mới ngủ được.", "Rổ rau trước nhà ai cần thì hái, nhớ chừa gốc."], bye: "Dạ, em về nha chị" },
    na: { lines: ["Na vẽ con khủng long đi học. Nó trễ học mấy triệu năm.", "Đố bạn con gì sáng bốn chân, tối cũng bốn chân? Con Abi!", "Mẹ nói ai hỏi mã trong điện thoại thì Na trả lời: hỏi mẹ đi."], bye: "Bye Na nha" },
    ba: { lines: ["Cần gì cứ hỏi, chú biết nó nằm đâu. Thường là phía sau.", "Mua thiếu được, mà phải ghi tên thật. Tháng trước có người ký là \"Người Dơi\".", "Có thằng dán đè mã QR lên bảng của chú. Chú lột ra gói xôi rồi."], buys: ["keodua", "nuoc"], bye: "Dạ con đi vòng vòng coi" },
    chay: { lines: ["Mình chạy năm vòng rồi. Vòng đầu tính là khởi động.", "Chạy chung không? Chậm cũng được, miễn đều.", "Uống nước từng ngụm nhỏ thôi, đừng tu một hơi."], bye: "Bạn chạy tiếp đi, cố lên" },
    thuy: { lines: ["Uống thuốc nhớ ăn trước nha. Uống nước thôi chưa tính là ăn.", "Có bạn xin thuốc hết buồn. Chị đưa viên kẹo gừng, bạn nói công hiệu.", "Cân đó đúng lắm em. Đừng giận nó."], bye: "Dạ, em khỏe re" },
    khoi: { lines: ["Máy rớt nước thì đừng bỏ vô thùng gạo. Gạo ướt, máy vẫn hư, mà mất luôn nồi cơm.", "Khách hỏi sao máy chậm. Mở ra thấy chín nghìn tấm hình cùng một dĩa cơm.", "Mật khẩu là 123456 hả? Vậy thôi anh khỏi cần phá khóa."], bye: "Để em về sao lưu" },
    binh: { lines: ["Thư tay giờ ít lắm. Lá nào tới chú cũng đi giao chậm một chút cho nó long trọng.", "Kiện này ghi hàng dễ vỡ, mà dán bằng nửa cuộn băng keo. Vỡ sao nổi.", "Cháu viết thư cho mẹ đi, chú dán tem cho thẳng."], bye: "Dạ, em đi gửi đây" },
    quynh: { lines: ["Mời em bấm số. Hôm nay vắng mà, bấm cho có không khí.", "Mã OTP là của em, chị làm ở đây mà chị cũng không được hỏi.", "Con heo kia đẻ lãi chậm lắm, mà chưa bao giờ trốn."], bye: "Em cảm ơn chị" },
    an: { lines: ["Tối qua ngủ mấy tiếng? Nói thật nha, tôi có ống nghe.", "Đau bụng trước giờ thi là bệnh lạ, thi xong tự khỏi.", "Uống đủ nước, ngủ đủ giấc, bớt coi điện thoại. Khám vậy là xong rồi đó."], bye: "Dạ, em ngủ sớm" },
    tin: { lines: ["Suất tối nay: Godzi-Cá phần hai. Phần một con cá chìm rồi, chưa ai biết sao có phần hai.", "Tắt chuông giùm anh nha. Bữa trước có ba cái điện thoại hát dài hơn diễn viên.", "Ghế giữa đẹp nhất. Ghế bìa thì đi vệ sinh nhanh nhất."], bye: "Để tối em ghé coi", buys: ["bapnuoc"] },
    huong: { lines: ["Tàu không trễ đâu em. Nó chỉ tới lúc nó sẵn sàng.", "Vé khứ hồi mua cho chắc. Ai đi cũng nói không về, rồi cũng về.", "Ghế cửa sổ hết rồi. Còn ghế cạnh người ngồi ghế cửa sổ."], bye: "Hẹn chị dịp Tết" },
    lan: { lines: ["Nhà trọ cô có ba luật: khóa cửa, tắt đèn, ăn cơm.", "Mấy đứa nhỏ mới lên, đứa nào cũng mang theo một hũ chà bông với một mớ lo.", "Trả phòng nhớ trả chìa. Cô còn sáu cái chìa mà có bốn phòng."], bye: "Dạ, con chào cô" },
    chin: { lines: ["Rau muống mới cắt nè con. Còn ngái ngủ.", "Mua một bó tặng hai cọng hành. Dì bán lỗ mà dì vui.", "Con cá bên kia nhìn dì hoài. Chắc nó cũng muốn mua rau."], bye: "Dạ, con đi chợ tiếp", buys: ["traicay"] },
    duy: { lines: ["Máy in kẹt giấy là lúc nó muốn được hỏi thăm.", "In luận văn hả? Anh đóng bìa cứng cho, để lỡ thầy quăng cũng không hư.", "Mười một giờ đêm trước hạn nộp, tiệm anh đông hơn quán nhậu."], bye: "Em in sau nha", buys: ["photo"] },
    tai: { lines: ["Sườn phải ướp qua đêm. Chú thì ngủ trưa bù.", "Than hồng, khói bay, khách tự tới. Chú chưa bao giờ cần quảng cáo.", "Ăn thêm cơm không tính tiền. Ăn thêm sườn thì mình nói chuyện."], bye: "Con no rồi chú", buys: ["comtam"] },
    vinh: { lines: ["Máy số 3 hơi lag. Mà khách ngồi máy đó lúc nào cũng nói tại máy.", "Anh thức từ hôm qua. Hôm qua của tuần trước.", "Chơi một tiếng, đứng dậy vươn vai một phút. Luật của tiệm."], bye: "Em đi ra nắng chút" },
    sen: { lines: ["Kem chuối của chị cứng ngang cục gạch. Để năm phút hãy cắn.", "Có bé mua kem xong khóc vì kem hết. Chị hiểu em ấy lắm.", "Trời càng nóng chị càng giàu. Mà trời nóng thì chị cũng ăn kem."], bye: "Em chào chị Sen", buys: ["kemchuoi"] },
    sinh: { lines: ["Chìa khóa nào tao cũng làm được. Chỉ có chìa cái xe tao là tao đang kiếm.", "Cửa khóa hai lớp, mà mật khẩu dán trên cửa. Tao gặp hoài.", "Mất chìa thì kiếm trong túi áo hôm qua trước đã. Tao mất mối hoài vì câu này."], bye: "Dạ, con kiểm lại túi" },
    nhai: { lines: ["Cái điện thoại giấy này có ba camera đó con. Ông bà dưới đó chụp hình đẹp lắm.", "Có khách hỏi mua cục sạc giấy. Cô nói cái đó phải đặt trước.", "Gói cho gọn, xếp cho thẳng. Đồ gửi người thương mà."], bye: "Dạ, con chào cô" },
    totu: { lines: ["Ngồi đi cháu. Ở đây không ai bị hối hết, kể cả nồi nước lèo.", "Phở ngon là nhờ chờ. Mà chờ lâu quá thì là bác quên bật bếp.", "Ai gọi tới biểu bác làm gấp là bác tự động làm chậm lại."], buys: ["pho"], bye: "Dạ, cháu ngồi chơi chút" },
    ty: { lines: ["Chơi thử thoải mái! Hư thì anh sửa, sửa không được thì anh chơi chung.", "Con robot này biết đi, biết hát, chưa biết dừng.", "Có ông bố vô mua đồ chơi cho con. Con ổng ba mươi mấy tuổi, là ổng."], bye: "Em coi kệ kia chút" },
    tra: { lines: ["Vô khởi động! Nhấc điện thoại lên bỏ xuống không tính là một hiệp.", "Cơ bắp với tiền tiết kiệm giống nhau: lên từ từ. Ai hứa lên trong ba ngày là xạo.", "Mỏi là tốt. Đau là nghỉ. Xỉu là uống nước đường."], bye: "Dạ, em tập nhẹ thôi" },
    hailua: { lines: ["Cầm gì con? Cầm tay thì miễn phí, cầm đồ thì có giấy.", "Lãi của bà ghi trên bảng, chữ to. Chỗ nào chữ nhỏ thì con đem kính lúp theo.", "Sống tới tuổi này, bà coi vàng bằng mắt, coi người bằng cái cách người ta nói gấp."], bye: "Dạ, con chưa kẹt tới vậy" },
    suong: { lines: ["Chiều ra hành lang ngồi, gió kênh mát lắm con.", "Trọ của cô có nội quy một dòng: thấy mưa thì kéo đồ giùm nhau.", "Chồng cô chèo đò ngang khúc này hai chục năm. Có cầu rồi thì ổng chèo ngang cho đỡ nhớ."], bye: "Dạ, để con ra hóng gió" },
    bong: { lines: ["Đồ trắng bên này, đồ màu bên kia, đồ hôi thì con tự biết đem ra hiên.", "Tuần này cô nhặt được mười một chiếc vớ. Không có đôi nào hết.", "Trong túi quần khách có gì cô cũng trả lại. Hôm qua trả lại được một lời hứa viết trên giấy."], bye: "Dạ, con đem đồ qua sau" },
    lua: { lines: ["Cây này ba ngày tưới một lần. Tưới mỗi ngày là yêu quá hóa úng.", "Sen đá hợp với sinh viên lắm: thiếu nước, thiếu nắng, vẫn cười.", "Nói chuyện với cây thì cây mau lớn. Em thử kể chuyện thi cử coi, nó rụng lá liền."], bye: "Để em về đo cái cửa sổ" },
    muoi: { lines: ["Ghe về từ bốn giờ sáng. Cam này hái hôm qua, còn nguyên cuống.", "Coi xoài thì ngửi cái cuống, đừng bóp trái của chú.", "Dưa hấu gõ nghe bộp bộp là chín. Gõ hoài thì mua giùm chú một trái."], bye: "Dạ, con đi một vòng đã" },
    chau: { lines: ["Xe kêu cót két là nó đang đòi dầu. Người kêu cót két thì ông chịu.", "Chiếc này ông đi từ hồi con cháu chưa có. Giờ nó vẫn chạy, ông thì dắt.", "Bơm miễn phí. Vá thì hai chục. Kể chuyện đời thì ông trả tiền cho cháu."], bye: "Dạ, để con dắt xe qua" },
    nghiem: { lines: ["Mười giờ rưỡi khóa cổng. Mười giờ hai chín chú vẫn còn hiền.", "Tên chú là Nghiêm. Tính thì không, mà khỏi nói cho tụi nó biết.", "Phòng nào nấu lẩu là chú biết liền. Tại chú thèm."], bye: "Dạ, em về đúng giờ" },
    diep: { lines: ["Nhẹ chân nha, có ba đứa vừa ngủ trưa dậy để chuẩn bị ngủ chiều.", "Nhà này nhận mèo lạc, chó đi chơi, với người cần ngồi yên một chút.", "Bạn Miu trà sữa qua đây hoài. Bạn đó nói tới thăm họ hàng."], bye: "Dạ, em đi nhẹ ra" },
    doi: { lines: ["Chào cháu, cháu lên lầu mấy? Chú hỏi cho có chuyện, chứ thang đang kẹt.", "Ai tới chú cũng ghi sổ. Có người ghi tên là \"người quen\". Chú hỏi quen ai, họ về luôn.", "Chú tên Đợi, làm nghề đợi, đang đợi hết ca."], bye: "Dạ, chú trực vui nha" },
    nguyet: { lines: ["Đi đâu em? Quê thì quầy một, biển thì quầy hai, chưa biết thì ghế chờ.", "Vé có tên, có số ghế, có dấu. Thiếu một cái là chị ngó kỹ liền.", "Xe chạy đúng giờ. Người ra trễ mới là chuyện bình thường."], bye: "Dạ, để em coi lịch thi đã" },
    tamdn: { lines: ["Vòi nước nhỏ giọt cả đêm là mất mười lít. Mất ngủ thì tính riêng.", "Trước khi sửa điện, anh tắt cầu dao. Trước khi tắt cầu dao, anh coi lại cho chắc là cầu dao.", "Băng keo điện không chữa được mọi thứ. Mà gần hết."], bye: "Để hư em gọi anh", buys: ["bongden"] },
  };
  const WEARS = [["khan", "Khăn đỏ cho Abi", 25000], ["nonla", "Nón lá cho Abi", 30000], ["kinh", "Kính mát cho Abi", 35000]];

  function chat(who, text) {
    if (!FOLKS[who]) return Ward.meet(who, text); // người ở đồn công an và nhà tổ dân phố
    const f = FOLKS[who];
    const options = (f.buys ?? []).map((id) => ["buyFrom", `${GOODS[id][1]}, ${vnd(GOODS[id][0])}`, `${who}:${id}`]);
    if (f.wears) {
      for (const [id, name, price] of WEARS) options.push((run.fun.tuDo ?? []).includes(id) ? ["wearAbi", run.fun.abiDo === id ? `${name}: cởi ra` : `${name}: mặc vô`, id] : ["wearAbi", `${name}, ${vnd(price)}`, id]);
    }
    if (f.extra) options.push(f.extra);
    options.unshift(...Bac.offer(who), ...Nha.offer(who), ...Jobs.offer(who));
    if (who === "habibo" && Stage.wants("qua")) options.unshift(["giftMom", `Hộp bánh Tết cho mẹ, ${vnd(TET.gift)}`]);
    talk(who, text ?? Nha.after(who) ?? next(who, f.lines), [...options, ["endTalk", f.bye]]);
  }

  // ---------- Đồ vật ----------

  const LINES = {
    daiphun: ["Đồng xu chạm nước, lăn hai vòng rồi nằm yên.", "Dưới đáy hồ toàn xu. Không đồng nào của bạn, trừ đồng vừa rồi.", "Nước bắn lên mát cả mặt."],
    cannang: ["Kim nhảy qua, nhảy lại, rồi chọn con số làm mình buồn.", "Bỏ balo xuống cân lại. Nhẹ hơn hẳn. Balo nặng thiệt chứ không phải mình."],
    tuthuoc: ["Hộp nào cũng có số đăng ký, hạn dùng, tên nhà máy. Nhìn ngay ngắn thấy khỏe ngang.", "Có hộp vitamin hình con gấu. Dưới ghi: gấu nào cũng chỉ một viên mỗi ngày."],
    tudt: ["Cái máy gập, cái máy trượt, cái máy có ăng ten. Bảo tàng của những cuộc gọi lỡ.", "Giá ghi: máy cũ, nghĩa tình còn mới."],
    oplung: ["Ốp hình con mèo ngủ. Ốp hình con mèo thức. Chọn cái nào cũng có lông.", "Có cái ốp in chữ: đừng nhìn màn hình của tui. Nhìn cái ốp là đủ rồi."],
    gaubong: ["Ôm một cái. Con gấu không hỏi điểm giữa kỳ, không hỏi bao giờ có người yêu.", "Nhãn ghi: người nhận không ghi tên. Con gấu ngồi đó chờ, ai đi ngang cũng ôm ké."],
    tukhoa: ["Ngăn mở sẵn, trong có một thùng nhỏ. Không phải của bạn, khép lại cho người ta.", "Màn hình nhắc: chỉ bấm mã vào đây. Ai gọi điện xin mã thì cúp máy."],
    choga: ["Thóc rơi xuống, cả chuồng chạy lại. Con trắng giả bộ không quan tâm, rồi ăn nhiều nhất.", "Gà con mổ trúng chân gà mẹ. Gà mẹ nhìn bạn."],
    bunhin: ["Bắt tay xong rơi ra ba cọng rơm. Bù nhìn vẫn cười, rất chuyên nghiệp.", "Chim sẻ đậu trên vai nó từ sáng. Hai bên đã có thỏa thuận."],
    bilac: ["Xoay một vòng, thủng lưới. Lưới nhà mình.", "Trúng cột! Cả đội đứng im, tại tụi nó dính vô cái cây sắt."],
    thanhly: ["Cuốn giáo trình năm ngoái, bên trong ghi sẵn đáp án. Sai hết.", "Cái nồi cơm còn tốt, chỉ thiếu cái nắp, cái ruột và dây điện. À không, đủ mà, mình nhìn lộn."],
    vali: ["Kéo ra được nửa mét thì nhớ ra: vali này của người ta. Đẩy lại chỗ cũ.", "Bánh xe kêu lộc cộc. Nghe là muốn về quê liền."],
    banglan: ["Kiện trôi lên một đoạn rồi tuột về. Anh Lộc nói lên được kệ là phải đẩy có tâm.", "Con lăn kêu rào rào. Bưu Phẩm mở một mắt rồi nhắm lại."],
    buukien: ["Thùng này ghi: nhẹ tay. Thùng dưới ghi: cũng nhẹ tay. Thùng dưới cùng bẹp rồi.", "Kiện gửi cho \"Người đẹp trai nhất hẻm 417\". Cả hẻm đã ra nhận, chưa ai đủ giấy tờ."],
    vietthu: ["Viết cho mẹ: con khỏe, con ăn đủ. Dòng ba thì bí. Dòng bốn: con nhớ mẹ.", "Viết cho chính mình năm tư: nhớ coi lại link trước khi bấm nha."],
    docao: ["Cao hơn hồi nhập học nửa phân. Chắc tại tóc.", "Đứng thẳng lên. Lần này cao thêm một phân nữa, rồi lại khom xuống như cũ."],
    domat: ["Hàng đầu đọc tốt. Hàng cuối thì đoán. Bác sĩ An nói đoán không tính.", "Ráp hàng cuối lại thành chữ: NHÌN KỸ CHƯA. Bác sĩ này cao tay."],
    apphich: ["Godzi-Cá: nó lên bờ, nó hết nước, nó về. Phim cảm động.", "Phim tình cảm: Đợi Em Ở Cột Đèn Số 9. Cột đèn đóng vai chính."],
    bandotau: ["Tuyến này có năm ga, ga nào cũng có người đợi.", "Chấm đỏ ghi: bạn đang ở đây. Cảm ơn, mình cũng đang thắc mắc."],
    toroi: ["Chuyến đi miền núi ba ngày, có giá, có số điện thoại quầy, có dấu của ga. Đàng hoàng.", "Tờ rơi gấp được thành chiếc tàu. Chạy thử trên quầy, đúng giờ."],
    bangphong: ["Phòng 9 mét hơi ấm, phòng 20 mét có Abi ghé. Giá tính theo Abi.", "Ở ghép 900K, có ghi rõ: bạn ngáy. Thành thật vậy là quý."],
    mohinh: ["Khu nhà thu nhỏ, cây bằng bông, không ai nợ tiền phòng.", "Tìm phòng của mình trong mô hình. Nó nhỏ thiệt. Mà ngoài đời cũng vậy."],
    thungca: ["Con cá lóc nhìn mình. Mình nhìn con cá lóc. Nó chớp mắt trước, mà cá đâu có chớp mắt.", "Nước văng lên mặt. Cá chào kiểu vậy đó."],
    gieng: ["Ngó xuống thấy một người đang ngó lên. Trông cũng quen.", "Thả một tiếng a lô. Cái giếng a lô lại, lịch sự hơn nhiều người."],
    voituot: ["Tuột một cái, kẹt ngang hông. Con voi không nói gì, nó lịch sự.", "Xuống tới nơi, cát đầy giày. Leo lên tuột lại lần nữa cho chắc.", "Có em bé đứng sau đếm: một, hai, ba, tới lượt con chưa. Dạ tới."],
    xichdu: ["Đu tới chỗ thấy được nóc kho Giao Lẹ. Trên đó có ba trái cầu với một chiếc dép.", "Chân chạm cát kéo một đường dài. Mười chín tuổi, đầu óc bảy tuổi.", "Gió mát quá. Quên mất là nãy giờ tính đi học."],
    vephan: ["Vẽ con Abi. Bé Na coi rồi hỏi con bò này tên gì.", "Viết: link lạ thì đừng bấm. Bên dưới có ai viết thêm: dạ.", "Vẽ ngôi nhà của mẹ, có cái cửa sổ luôn mở đèn."],
    caulong: ["Đánh qua, gió thổi về. Một mình chơi được hai phe.", "Cầu mắc trên lưới. Nhảy lên lấy, lưới cũng nhảy theo."],
    hosen: ["Cả bầy cá chép bơi lại đầu cầu. Con cam mập nhất chen lên trước.", "Rắc một nắm. Nước sôi lên như có deadline.", "Con cá trắng ăn xong quay đi liền, không một lời cảm ơn."],
    choi: ["Gió thổi qua mặt hồ, mát rượi. Mở tập ra, đọc được đúng một dòng.", "Trong chòi có người khắc: \"Ôn bài ở đây rớt cũng thấy đẹp trời\".", "Ngồi nghe ếch kêu. Nó học thuộc bài hơn mình."],
    maytinh: ["Máy đang cập nhật, còn 3 phút. Mười phút sau vẫn còn 3 phút.", "Có người quên thoát tài khoản. Mình bấm đăng xuất giùm rồi để lại tờ giấy nhắc.", "Hình nền là con mèo của cô Hà. Cả phòng máy đều là con mèo của cô Hà."],
    hatthu: ["A lô, một hai ba. Cái loa hú lên trước, mình hú theo sau.", "Hát được nửa bài thì có tiếng vỗ tay. Là cô lao công đập bụi ghế.", "Giọng mình trong giảng đường nghe vang ghê. Vang chứ không phải hay."],
    clbco: ["Đi con mã. Bảo nhìn con mã, nhìn mình, rồi thở dài giùm.", "Hòa! Hai bên cùng quên tới lượt ai.", "Thua sau mười hai nước. Lần trước mười nước, vậy là có tiến bộ."],
    vuonrau: ["Tưới đủ ba luống. Cây cà chua gật đầu, chắc tại gió.", "Bác Tám khen tưới đều tay. Lời khen hiếm nhất học kỳ này.", "Tưới nhầm vô giày. Giày cũng cần lớn lên."],
    bangclb: ["\"Tìm dép trái, màu xanh, size 41.\" Khang dán tới tận đây luôn.", "\"Đêm nhạc thứ Sáu, vô cửa tự do.\" Bên dưới có người ghi thêm: tự do vô, ra thì năn nỉ.", "Tờ nào thu phí giữ chỗ đều bị gạch đỏ, ghi chữ: hỏi câu lạc bộ trước đã."],
    danttrong: ["Bùm, chát, bùm bùm, chát. Tầng trên giậm chân. Chắc là hưởng ứng.", "Gõ được nhịp bốn bốn. Tới nhịp thứ năm thì rớt dùi.", "Cái chũm chọe kêu vang tới sân cờ. Bác bảo vệ ngó vô, bác lắc lư theo."],
    bocso: ["Số 0417. Trước mình không có ai, mà vẫn phải đợi máy đọc tên.", "Máy in ra tờ giấy ghi: còn 0 người. Nhanh nhất thành phố."],
    nhanmat: ["Bốn người bốn cái nón, mà cái miệng cười y chang. Bảy Màu chứ ai.", "Dưới bảng ghi: thấy ai quen quen mà xưng tên lạ thì khoan đưa tiền."],
    tangvat: ["Con dấu khắc bằng củ khoai, để lâu nên mọc mầm. Bằng chứng còn tươi.", "Ba cái mã QR dán đè, ba cái điện thoại, một con gấu bông hứa tặng mà chưa ai nhận được.", "Tấm giấy ghi: hàng thật của người bị gạt đã trả lại hết, trong đây chỉ còn đồ giả."],
    nuocloc: ["Nước mát. Uống một ngụm, tim đập chậm lại. Giờ kể từ đầu cũng dễ hơn.", "Ly giấy có in chữ: bình tĩnh, uống nước, rồi tính."],
    trongto: ["Tùng! Bác Liên nhìn. Mình giả bộ coi cái mặt trống có bụi không.", "Tùng tùng! Có người ngoài kênh nói vọng vô: họp hả?"],
    bangtin: ["\"Chủ nhật quét hẻm.\" Bên dưới có mười hai chữ ký, mười hai cái cớ.", "\"Góp quỹ thì tới đây ký sổ.\" Dòng này được tô đỏ hai lần."],
    cachep: ["Con cá chép nhảy hoài chưa qua cổng. Năm nhất nhìn nó thấy hơi đồng cảm.", "Dưới hồ có mười hai đồng xu và một tờ đơn xin qua môn.", "Bảng ghi: xin đừng cho cá ăn mì gói. Chắc là có người cho rồi."],
    dan: ["Tưng... Dây số ba lạc giọng. Khang nói nghe vậy mới có hồn.", "Đánh được đúng một bài, mà bài đó cả dãy trọ thuộc giùm.", "Hợp âm Đô. Ngón tay kêu cứu, cây đàn thì không."],
    thutro: ["Hộp số 04 có đúng một tờ rơi: thông cống. Hộp nào cũng vậy.", "Thư gửi bác chủ trọ, đóng dấu tay, ghi tên người gửi đàng hoàng. Đỡ hồi hộp hơn tin nhắn."],
    chim: ["Chim của bác chủ trọ. Nó hót theo tiếng chuông điện thoại, làm cả xóm móc túi ra coi.", "Con chim nghiêng đầu nhìn lại. Hình như nó mới là người đi coi mình."],
    banbi: ["Bi mình văng khỏi vòng. Bi của Na đứng yên cười.", "Trúng rồi! Bốn viên bi văng bốn hướng, Abi chạy theo cả bốn.", "Bắn trượt. Na nói tại gió. Na tốt bụng ghê."],
    loco: ["Nhảy một chân tới ô số 5 thì chạm vạch. Bé Na nói tính lại từ đầu.", "Tới được ô TRỜI. Nhìn quanh coi có ai thấy không.", "Lò cò xong chân mỏi, mà đầu thì tỉnh."],
    coituong: ["Bên đỏ còn hai nước là thua. Người đánh bên đỏ đi mua nước, đi hơi lâu.", "Bàn cờ để đó từ sáng. Không ai chịu nói tới lượt ai."],
    xoayvai: ["Xoay vai mười vòng. Nghe rắc một tiếng, hy vọng là của cái máy.", "Ngồi bấm điện thoại cả buổi, giờ cái vai mới được đi chơi."],
    heodat: ["Lắc nghe leng keng. Mười hai đồng tiền lẻ, giàu theo kiểu ồn ào.", "Con heo nhìn mình. Mình nhìn con heo. Cuối tháng tính tiếp.", "Có tờ giấy dán dưới bụng: chỉ đập khi thật sự cần, trà sữa không tính."],
    tuoicay: ["Tưới một chút thôi. Lần trước tưới nhiều quá, nó bơi.", "Có một lá mới mọc. Cả phòng họp lại coi.", "Cây xương rồng nhà người ta bảy năm không chết. Cây này cần động viên."],
    binhnuoc: ["Nước mát. Bình này hai đứa thay phiên vác, tháng này tới lượt Khang.", "Uống nước đi. Cà phê không tính là nước."],
    dongho: ["Đồng hồ chạy đúng giờ, chỉ có mình là hay trễ.", "Đi học, đi làm hay đi gặp ai đều mất bốn tiếng. Đi dạo thì nhớ ngó đồng hồ."],
    chuongxe: ["Kính coong! Cả phố quay lại nhìn.", "Kính coong. Tiếng chuông hiền ghê."],
    choca: ["Mấy con cá ùa tới giành vụn bánh mì.", "Con cá to nhất lúc nào cũng tới sau cùng. Vậy mà ăn nhiều nhất.", "Rắc từ từ thôi, cho con nhỏ ăn với."],
    bocau: ["Bầy bồ câu bay vù lên, lượn một vòng rồi đáp xuống chỗ khác."],
    tumat: ["Hơi lạnh phả ra. Đứng đây thêm chút nữa được không ta.", "Sữa, trà, nước trái cây xếp ngay hàng thẳng lối. Habibo sắp theo màu cầu vồng.", "Coi hạn sử dụng: còn sáu tháng. Yên tâm."],
    mi: ["Hình trên bao có tôm, thịt, trứng. Dòng chữ nhỏ ghi: hình chỉ để minh họa.", "Bao này ghi vị sườn hầm sáu tiếng. Nấu ba phút.", "Thành phần: bột mì, muối, và một gói dầu hay bị bỏ quên."],
    trong: ["Tùng! Tùng! Tùng! Cả sân trường ngẩng lên.", "Bác bảo vệ ló đầu ra. Trống này để báo giờ học, mình gõ nhẹ một cái thôi."],
    thungrac: ["Bỏ đúng thùng. Ba thùng ba màu, bảy phần tự hào.", "Vỏ lon vô thùng tái chế. Nó sắp có cuộc đời mới, mình thì còn bài tập.", "Lục túi quần: một hóa đơn, một viên kẹo. Hóa đơn bỏ thùng, viên kẹo thì để suy nghĩ thêm."],
    ngutrua: ["Khò... khò... Nón lá úp mặt, ngủ có nghề.", "Ly cà phê trên bàn tan hết đá. Người này uống cà phê để ngủ.", "Mình đi nhẹ thôi. Giấc trưa của người ta mà."],
    hopthu: ["Có một lá thư gửi \"người tới sau\". Trong ghi: nhớ uống nước.", "Thùng thư trống. Thời này ai cũng nhắn tin, cái thùng rảnh nhất phố.", "Một tờ quảng cáo thùng thư, nằm trong thùng thư."],
    trada: ["Trà đá mát lạnh, miễn phí thiệt. Uống xong mình úp ly lại.", "Ly thứ hai. Không ai đếm, mà mình tự ngại.", "Có tờ giấy dán: \"Ai uống cũng được, khỏi xin.\" Dễ thương ghê."],
    sach: ["Sách dạy nấu ăn, trang 12: kho quẹt. Đọc xong thấy đói.", "Truyện trinh thám, có ai ghi sẵn thủ phạm ở trang đầu. Ác thiệt.", "Có tờ giấy kẹp trong sách: \"Đọc tới đây thì nghỉ mắt một chút nha.\""],
    bao: ["Trang nhất: \"Hôm nay trời nắng\". Trang hai: \"Chi tiết ở trang nhất\".", "Mục rao vặt: tìm một chiếc dép trái, có thưởng chiếc còn lại.", "Một góc nhỏ ghi: gặp chuyện gấp về tiền thì gọi lại số quen, hỏi cho chắc. Đáng cắt ra dán tủ."],
    meo: ["Grừ... grừ... Con mèo mở một mắt, chấm mình bảy điểm.", "Lông mềm xèo. Nó xoay qua cho gãi bên kia.", "Vuốt ba cái là hết suất hôm nay. Con mèo ngủ tiếp."],
    guongtoc: ["Trong gương có người đẹp. Đợi mãi không thấy ai khác vô.", "Vuốt tóc qua trái. Vuốt lại qua phải. Thôi để như cũ."],
    chiakhoa: ["Bấm chuông. Có tiếng vọng ra: thợ đi mở khóa giùm người ta, tự khóa mình ở ngoài.", "Tấm giấy trên quầy: chìa làm mười phút, chờ thợ thì tùy duyên."],
    okhoa: ["Kéo thử. Không nhúc nhích. Đúng là ổ khóa.", "Dò số 1-2-3-4. Không phải. Ít ra cũng có người đặt mật khẩu đàng hoàng."],
    sachcu: ["Lật ra một cuốn dạy nấu ăn, có dính nước mắm ở trang cá kho. Hàng thật.", "Trong sách kẹp cái vé xe năm nào. Chuyến đó chắc vui."],
    choinet: ["Ván đầu thua. Ván hai thua. Máy hỏi: chơi tiếp không? Mình hỏi lại: để làm gì.", "Màn hình hiện: bạn là người thứ một triệu, bấm nhận quà. Mình bấm tắt. Quà là sự bình yên."],
    noiquy: ["\"Ngủ thì đừng ngáy.\" Nội quy viết bằng kinh nghiệm thật."],
    thuvien: ["Ngồi đọc mười phút. Đọc được hai trang, chép được một câu hay.", "Bàn này có khắc chữ: \"Ngồi đây là đậu\". Bên dưới có người ghi: \"đậu phộng\"."],
    bongban: ["Đánh qua. Không ai đánh lại. Mình thắng, tỉ số một không.", "Giao bóng xoáy. Trái bóng xoáy thiệt, xoáy ra tới sân banh."],
    maygiat: ["Đồ quay vòng vòng. Nhìn một hồi thấy đời mình cũng được xả thêm lần nữa.", "Trong lồng có một chiếc vớ đỏ giữa đám áo trắng. Ai đó sắp có nguyên tủ đồ hồng."],
    tuido: ["Túi ghi: \"Đồ của Khang, nhẹ tay, có kỷ niệm\". Kỷ niệm mùi hơi nặng.", "Túi bên cạnh ghi: \"Không phải của Khang\". Chữ viết y chang."],
    xuongrong: ["Chạm một ngón. Nó nhắc nhẹ: đừng.", "Bảng ghi: đẹp mà khó gần, nước ít, nắng nhiều. Nghe giống một người quen."],
    ngaihoa: ["Thơm nhẹ. Con ong bên cạnh nhìn mình, ý nói xếp hàng.", "Hít một hơi, hắt xì hai cái. Hoa không giận."],
    hoca: ["Hồ cá đặt trong nhà mèo. Con cá bơi sát kính, tự tin thấy sợ.", "Ba con mèo ngồi coi cá như coi phim. Tập này chưa có gì xảy ra."],
    meongu: ["Khò... Nó mở nửa con mắt, thấy không phải đồ ăn, ngủ tiếp.", "Xoa cái bụng đúng một giây. Giây thứ hai là của riêng nó."],
    chuotchay: ["Con chuột chạy được hai cây số rồi mà vẫn ở chỗ cũ. Giống mình tuần thi.", "Nó dừng lại thở, nhìn mình như huấn luyện viên."],
    bancotest: ["Tung xúc xắc ra một. Tung lại ra một. Cục xúc xắc này chung thủy.", "Đi trúng ô \"lùi về vạch đầu\". Trò này làm theo chuyện có thật."],
    conquay: ["Con quay đứng được mười hai giây. Mình nín thở mười ba giây.", "Quay một cái, nó chạy tuốt xuống gầm kệ. Anh Tý nói dưới đó có cả một dân tộc."],
    baocat: ["Bụp! Bao cát không sao. Tay thì có ý kiến.", "Đấm cái nữa cho đủ bộ. Chị Trà gật đầu, chắc là gật cho lịch sự."],
    nangta: ["Nâng được rồi! Hạ xuống mới là phần hay.", "Ba cái, nghỉ. Trong gương có người đỏ như trái cà."],
    maychay: ["Chạy một phút, đi được không mét. Hiệu suất giống hôm ngồi ôn bài.", "Máy báo đốt được bốn calo. Bằng một hột đậu phộng."],
    docam: ["Một cái đồng hồ, một cây đàn, một chiếc nhẫn. Món nào cũng ghi: chờ chủ quay lại.", "Có cái nồi cơm đáy cháy đen, ghi \"chưa định giá được\"."],
    bomxe: ["Xì, xì, xì. Bánh căng lên, tay mỏi xuống.", "Bơm giùm chiếc xe của ai đó. Lâu lâu làm người tốt ẩn danh."],
    bandap: ["Bàn đạp quay vù vù, bánh xe thì đang treo. Đi đâu cũng tới đây.", "Xích chạy êm ru. Ông Châu nghe tiếng là gật gù."],
    giochay: ["Quê Ngoại 7 giờ, Biển Xa 9 giờ, Ngủ Nướng thì không có chuyến.", "Chuyến cuối ghi: 17 giờ, trễ thì mai. Ngắn gọn mà thấm."],
    dacau: ["Tâng được bốn cái. Cái thứ năm trái cầu đi thăm mái nhà.", "Đá qua, không ai đá lại. Trái cầu nằm đó, hai bên nhìn nhau."],
    coco: ["Hai ông cụ nhìn bàn cờ mười phút. Một ông ngủ rồi, chưa biết ông nào.", "\"Chiếu!\" Ông kia nói: \"Trải đi.\" Ván cờ dừng lại để cãi chuyện chiếu nào."],

    thapdongho: ["Đồng hồ chạy đúng giờ. Cả khu này chỉ có nó là chưa từng trễ.", "Con chim đậu lên kim phút. Năm phút vừa rồi dài hơn bình thường."],
    truotvan: ["Trượt được hai mét! Một mét là trượt, mét kia là té.", "Đứng lên ván, ván đi trước, mình đi sau. Hai đứa chưa thống nhất."],
    thangmay: ["Bấm nút. Đèn sáng. Thang máy số hai trả lời: Kẹt.", "Thang từ từ xuống tầng 3, suy nghĩ, rồi lên lại tầng 5."],
    batquat: [["Bật quạt. Mát.", "Quạt quay lại rồi. Giấy tờ trên bàn bay lên chào."], ["Tắt quạt. Im ru.", "Quạt dừng. Nghe được cả tiếng thạch sùng."]],
  };
  const SOUNDS = { cannang: "squeak", tuthuoc: "paper", tudt: "click", oplung: "click", gaubong: "squeak", tukhoa: "click", choga: "paper", bunhin: "paper", bilac: "clack", thanhly: "paper", vali: "slip", banglan: "slip", buukien: "paper", vietthu: "paper", domat: "paper", bandotau: "paper", toroi: "paper", thungca: "pour", gieng: "pour", caulong: "clack", voituot: "slip", xichdu: "squeak", vephan: "paper", bocso: "belling", nhanmat: "paper", tangvat: "paper", nuocloc: "pour", trongto: "trong", bangtin: "paper", hosen: "pour", maytinh: "click", hatthu: "boing", clbco: "clack", vuonrau: "pour", bangclb: "paper", banbi: "clack", danttrong: "badum", thutro: "paper", loco: "jump", coituong: "clack", xoayvai: "squeak", cachep: "pour", dan: "dan", heodat: "coin", tuoicay: "pour", binhnuoc: "pour", dongho: "click", chuongxe: "belling", chiakhoa: "belling", okhoa: "clack", sachcu: "paper", noiquy: "paper", thuvien: "paper", choinet: "slip", bongban: "bonk", choca: "pour", tumat: "whoosh", trong: "trong", thungrac: "clack", hopthu: "clack", trada: "pour", sach: "paper", bao: "paper", meo: "meo", bocau: "flap", mi: "clack", maygiat: "pour", tuido: "paper", hoca: "pour", meongu: "meo", chuotchay: "squeak", bancotest: "clack", conquay: "whoosh", baocat: "bonk", nangta: "clack", maychay: "squeak", docam: "clack", bomxe: "whoosh", bandap: "squeak", giochay: "paper", dacau: "bonk", coco: "clack", daiphun: "coin", truotvan: "slip", thangmay: "belling" };
  const DOES = {
    hosen: () => (World.street.campus.yard.fed = 9),
    choca: () => (town.fed = 7),
    xichdu: () => town.moving.gam.swings.forEach((s, i) => (s.push = 0.62 - i * 0.14)),
    xoayvai: () => town.moving.wheels.forEach((w) => (w.spin = 7)),
    bocau: () => (town.scare = true),
  };
  let gripping = false, played = "";

  const actions = {
    toy(kind) {
      if (kind.startsWith("vong:")) {
        World.ride("vong", +kind.slice(5)), Fun.count("choi"), Sound.play("squeak");
        return say(next("vong", [isTouch ? "Kéo cần lái để đưa võng, bấm Nhảy để ngồi dậy." : "Giữ W để đưa võng. Bấm phím cách để ngồi dậy.", "Cót két, cót két. Trời xanh ghê.", "Nằm xuống là quên mất định đi đâu."]));
      }
      if (GOODS[kind] && kind !== "mi") { const text = buy(kind); return text && say(text); }
      if (kind === "maynuoc") { const text = buy("lon"); return text && (setTimeout(() => Sound.play("clack"), 350), say(text)); }
      if (kind === "gapthu") return actions.claw();
      DOES[kind]?.();
      if (SOUNDS[kind]) Sound.play(SOUNDS[kind]);
      say(next(kind, LINES[kind]));
    },
    // Máy gắp thú: cái kẹp chạy qua, hạ xuống, rồi mới biết trúng hay trật
    claw() {
      if (gripping) return;
      if (!pay(5000, "Gắp thú")) return say(stuck);
      gripping = true;
      town.claw = 3;
      say("Cái kẹp chạy ra... hạ xuống...");
      setTimeout(() => {
        gripping = false;
        if (!run) return;
        if (Math.random() > 0.36) return Sound.play("slip"), say(next("truot", ["Kẹp trúng cái tai, kéo lên được nửa đường thì con gấu đổi ý.", "Hụt. Cái kẹp giơ lên như đang xin lỗi.", "Gần được! Con gấu nhích qua một phân, coi như có tiến bộ."]));
        Sound.play("win");
        Fun.count("gau");
        say(next("trung", ["Trúng rồi! Một con gấu bông cam, mập ú.", "Trúng nữa! Con thỏ tím này để dành tặng bé Na."]));
      }, 3100);
    },
    // Đàn piano phòng nhạc: tám phím từ Đô tới Đô, bấm phím nào kêu phím đó
    pianoKey(i) {
      Sound.play("phim" + i);
      played = (played + i).slice(-8);
      if (played === "01234567") Fun.count("dan"), say("Đô rê mi fa sol la si đô! Đủ một vòng, xin mời khán giả vỗ tay."), Sound.play("votay");
    },
    batQuat() {
      Sound.play("click");
      const on = World.fan();
      say(next("quat" + on, LINES.batquat[on ? 0 : 1]));
    },
    // Xe buýt 417 chạy vòng hai bên kênh, đỡ phải lội bộ
    busTo(stop) {
      Sound.play("belling");
      fade(stop === "xenam" ? "Xe buýt 417 chạy về cổng trường" : "Xe buýt 417 chạy qua Bờ Bắc", () => World.goTo(stop));
    },
    // Bảng chi tiêu trong phòng: mở luôn app Ngân hàng, chỗ có đủ số
    budgetBoard: () => (phoneIsOn() || act("togglePhone"), act("bank")),
    chatWith: (who) => chat(who),
    buyFrom(arg) {
      const [who, id] = arg.split(":");
      chat(who, buy(id) || stuck);
    },
    thumbUp() {
      World.cast.habibo.doing = "thumb";
      Sound.play("tingshort");
      chat("habibo", next("ngoncai", ["Ngón cái đối ngón cái. Bữa nay chắc bán đắt hàng.", "Chuẩn luôn! Habibo giơ lại một cái, thẳng tắp.", "Giơ hoài mỏi tay mà vui. Khách nào cũng cười."]));
    },
    // Mua một lần, sau đó mặc hay cởi tùy ý
    wearAbi(id) {
      const [, name, price] = WEARS.find((w) => w[0] === id), own = (run.fun.tuDo ??= []);
      if (!own.includes(id)) {
        if (!pay(price, name)) return chat("sau", stuck);
        own.push(id);
      } else if (run.fun.abiDo === id) {
        run.fun.abiDo = "";
        World.dogWear("");
        return chat("sau", "Cởi ra cho nó mát cũng được. Đồ bà xếp lại cho con.");
      }
      run.fun.abiDo = id;
      World.dogWear(id);
      World.dogFollow(600);
      chat("sau", { khan: "Khăn đỏ hợp lông đen lắm. Lát con gọi nó lại mà coi.", nonla: "Nón lá nhỏ xíu, bà chằm riêng cho nó đó.", kinh: "Đeo kính vô nhìn ngầu ghê. Nó đi ngang gương xe là đứng lại coi." }[id]);
    },
  };

  if (World.ok) {
    for (const { label, at, size, arg, act = "toy" } of [...town.things, ...World.nest.things]) World.thing(label, at, size, act, arg, ready);
    World.movingThing("Lại gần bầy bồ câu", town.moving.birds[0].g, 1.4, 0.5, "toy", "bocau", ready);
    World.thing("Đánh trống trường", [-12.4, 0.5, 53.4], [0.9, 1.1, 0.9], "toy", "trong", ready);
    World.thing("Đi xe buýt qua Bờ Bắc", [9, 0.6, 50], [2.4, 2.2, 0.6], "busTo", "xebac", ready);
    World.thing("Bật tắt quạt", [-3, 0.7, 20.3], [0.45, 0.7, 0.45], "batQuat", "", ready);
    for (const who of [...Object.keys(FOLKS), "kien", "van", "lien"]) {
      const p = World.cast[who], high = 1.75 * p.g.scale.y, name = CONTENT.xom.names[who];
      World.movingThing(`Nói chuyện với ${name[0].toLowerCase() + name.slice(1)}`.replace("habibo", "Habibo"), p.g, 0.75, high, "chatWith", who, () => ready() && World.isUp(who));
    }
  }
  return { actions, FOLKS };
})();
