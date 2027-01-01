// Nhân vật, cao trào, kết cục và các tin nhắn đời thường.
// 12 lời nhờ nằm riêng trong cases.js.

const CONTENT = {
  // secret: chuyện chỉ hai người biết. reply là người thật trả lời, dodge là kẻ giả né.
  // no: ba lý do để không chuyển, mỗi lý do là [câu bạn nói, người thật trả lời]. sai: không phải người đó. lua: họ cũng bị lừa. giup: tin họ mà không giúp được
  people: {
    me: {
      name: "Mẹ", sign: "Mẹ", role: "Gọi lúc 9 giờ tối",
      habit: "Nhắn ngắn, hay viết không dấu. Hiếm khi nhắn chuyện tiền bạc, có gì cũng gọi.",
      fact: "Hôm lên trường, mẹ nhét hũ muối mè vào ba lô.",
      traits: ["Mẹ bán tạp hóa ở đầu chợ.", "Mẹ làm công nhân may, hay tăng ca."],
      secret: { ask: "Hôm con lên trường mẹ nhét gì vào ba lô, mẹ nhớ không?", reply: "Hu muoi me chu gi. An het chua con", dodge: "Me dang ban, hoi chi chuyen do" },
      urge: "Nhanh nha con",
      busy: "Dien thoai me chap chon qua, goi khong nghe duoc dau con", // lúc gọi không được
      no: {
        sai: ["Bạn không phải mẹ mình. Mình không chuyển đâu", "Me day chu ai. Thoi, de toi me goi con"],
        lua: ["Mẹ khoan trả nha, con sợ mẹ bị người ta gạt rồi", "Gat gi dau con. Thoi de me hoi lai"],
        giup: ["Con xin lỗi mẹ, lần này con không giúp được", "Con noi vay la duoc roi. De me tinh, con lo hoc di"],
      },
      unknown: "Vụ đó mẹ không biết đâu con. Mà con ăn cơm chưa?",
      lend: "Mẹ gửi con. Lần sau có chuyện thì kể mẹ sớm hơn nghen.",
    },
    linh: {
      name: "Linh", sign: "Linh", role: "Bạn thân từ cấp 3",
      habit: "Xưng mày - tao, hay mở đầu bằng \"Ê\", gửi nhiều tin ngắn liên tiếp.",
      fact: "Năm lớp 11 hai đứa trốn học thêm đi ăn bánh tráng, bị mẹ bạn bắt gặp.",
      traits: ["Trọ ở xóm kế bên. Mượn tiền luôn trả đúng hẹn.", "Trọ ở xóm kế bên. Mượn tiền hay trả trễ vài ngày."],
      secret: { ask: "Năm lớp 11 tụi mình trốn học thêm rồi sao nữa, nhớ không?", reply: "Trời, giờ này còn nhắc. Đang ăn bánh tráng thì mẹ mày đứng ngay sau lưng chứ gì", dodge: "Giờ này mà mày còn đố tao hả? Tao đang rối muốn chết nè" },
      urge: "Lẹ nha mày, tao đang cần",
      busy: "Máy tao sắp sập nguồn, gọi không được đâu", // lúc gọi không được
      no: {
        sai: ["Mày không phải Linh. Tao không chuyển đâu", "Ủa tao nè trời? Thôi, hiểu rồi"],
        lua: ["Khoan đã mày. Tao thấy mày bị người ta lừa rồi đó", "Lừa gì mà lừa. Mày không tin tao thì thôi"],
        giup: ["Tao xin lỗi nha, lần này tao không giúp được", "Ờ, nói thẳng vậy tao đỡ buồn. Để tao tính cách khác"],
      },
      unknown: "Vụ đó tao không biết. Mà mày coi chừng nha",
      meet: ["Hai đứa ngồi trà đá tới khuya, nói đủ chuyện.", "Linh kể chuyện lớp mới, cười đau bụng."],
      lend: "Cầm đi, đừng ngại. Mà kể tao nghe coi có chuyện gì.",
    },
    khang: {
      name: "Khang", sign: "Khang", role: "Bạn cùng phòng",
      habit: "Xưng tui, hay thả \"kkk\", nhắn lúc khuya. Gom tiền là luôn chụp hóa đơn. Hơi cả tin.",
      fact: "Tuần đầu ở trọ, Khang làm cháy nồi cơm và giấu chủ trọ.",
      traits: ["Quê gần, cuối tuần hay về.", "Quê xa, cả năm về một lần."],
      secret: { ask: "Tuần đầu ở trọ, Khang làm hỏng cái gì mà giấu bác chủ?", reply: "Cái nồi cơm chứ gì kkk. Ní mà mách là chết tui", dodge: "Hỏi chi vậy, lo vụ này trước đi kkk" },
      urge: "Lẹ nha, người ta đang chờ á",
      busy: "Tui đang trong lớp, giảng viên nhìn tui nãy giờ", // lúc gọi không được
      no: {
        sai: ["Khang thiệt không nhắn vậy đâu. Mình không chuyển", "Ủa, tui nằm kế bên nè? Thôi, hông sao"],
        lua: ["Khoan Khang ơi, nghe giống lừa đảo lắm", "Hông có đâu, người ta đàng hoàng mà. Thôi để tui coi lại"],
        giup: ["Xin lỗi Khang, lần này mình không giúp được", "Ờ hông sao, để tui tính cách khác kkk"],
      },
      unknown: "Tui hông biết vụ đó nữa. Nghe cũng bình thường mà",
      meet: ["Khang nấu mì cho hai đứa, lần này không cháy nồi.", "Khang rủ xem đá banh, tới hiệp hai thì ngủ gục."],
      lend: "Tui còn nhiêu đây, lấy xài đỡ đi. Có gì phải nói chứ.",
    },
    vy: {
      name: "Chị Trúc", sign: "Trúc", role: "Sếp chỗ làm thêm",
      habit: "Ngắn, rõ, không dùng biểu tượng cảm xúc. Việc liên quan tới tiền luôn nói trong nhóm làm việc trước.",
      fact: "Buổi phỏng vấn, bạn đến trễ 15 phút vì đi nhầm hẻm.",
      traits: ["Chủ quán cà phê trong hẻm. Kỹ tính, nói ít.", "Chủ quán cà phê trong hẻm. Nghiêm nhưng hay để dành bánh cho bạn."],
      secret: { ask: "Hôm phỏng vấn em bị sao, chị còn nhớ không?", reply: "Em đến trễ 15 phút vì đi nhầm hẻm. Sao em hỏi vậy?", dodge: "Chị đang bận. Em làm giúp chị việc này trước đã." },
      urge: "Em làm sớm giúp chị.",
      busy: "Chị đang đứng quầy, khách đông, không nghe máy được.", // lúc gọi không được
      no: {
        sai: ["Em nghĩ đây không phải chị Trúc. Em không chuyển đâu", "Chị đây. Em nghi vậy thì thôi."],
        lua: ["Chị ơi, em thấy chỗ này giống lừa đảo lắm", "Chị làm với họ lâu rồi. Để chị xem lại."],
        giup: ["Dạ em xin lỗi chị, lần này em không giúp được", "Không sao. Em nói sớm vậy là được, chị hỏi bạn khác."],
      },
      unknown: "Chị không rõ việc đó. Em kiểm tra kỹ rồi hãy làm.",
      meet: ["Chị Trúc mời nước, hỏi chuyện học của bạn.", "Chị Trúc chỉ bạn cách xếp lịch cho đỡ mệt."],
      lend: "Chị ứng trước cho em. Kể chị nghe chuyện gì đã.",
    },
    quan: {
      name: "Quân", sign: "Quân", role: "Lớp trưởng",
      habit: "Viết đủ dấu, đánh số từng ý như thông báo. Đăng ở nhóm lớp trước, nhắn riêng sau.",
      fact: "Bạn từng điểm danh hộ Quân đúng một lần.",
      traits: ["Trả lời tin nhắn gần như ngay lập tức.", "Có khi cả ngày mới đọc tin."],
      secret: { ask: "Có lần mình giúp Quân chuyện gì trên lớp, Quân nhớ không?", reply: "Bạn điểm danh hộ mình đúng một lần. Mình vẫn nhớ, cảm ơn bạn.", dodge: "Mình đang tổng hợp danh sách, bạn chuyển trước giúp mình nhé." },
      urge: "Bạn giúp mình sớm nhé, sắp hết hạn rồi.",
      busy: "Mình đang trong giờ kiểm tra, không nghe máy được.", // lúc gọi không được
      no: {
        sai: ["Bạn không phải Quân. Mình không chuyển đâu", "Mình là Quân mà. Bạn nói vậy mình hơi buồn."],
        lua: ["Quân ơi, mình thấy chuyện này giống lừa đảo lắm", "Mình nhận sao thì chuyển lại vậy thôi. Để mình hỏi lại."],
        giup: ["Xin lỗi Quân, lần này mình không giúp được", "Bạn nói thẳng vậy mình thấy dễ chịu hơn. Để mình tính cách khác."],
      },
      unknown: "Mình không rõ việc này. Bạn hỏi đúng nơi phụ trách thử nhé.",
      meet: ["Quân cho bạn mượn vở, chữ đẹp như in.", "Hai người ngồi ôn bài ở thư viện tới lúc đóng cửa."],
      lend: "Bạn cứ cầm trước. Nếu có chuyện gì thì nói với mình nhé.",
    },
    di: {
      name: "Dì Thảo", sign: "Dì", role: "Em gái mẹ",
      habit: "Gọi mẹ bạn là \"chị Hai\". Thích gửi hoa hồng, hay chia sẻ link mà chưa kiểm tra.",
      fact: "Dì lén cho bạn 200 nghìn hôm lên trường, dặn đừng kể mẹ.",
      traits: ["Ở cùng thành phố với bạn.", "Ở quê, gần nhà mẹ."],
      secret: { ask: "Hôm con lên trường, dì dặn con giấu mẹ chuyện gì?", reply: "Cái con này! Dì lén cho 200 nghìn chứ gì. Đừng có kể chị Hai nghe đó", dodge: "Trời ơi giờ này con còn hỏi chuyện đó, dì đang rối đây nè" },
      urge: "Lẹ giùm dì nha con",
      busy: "Dì đang chạy tới chạy lui, không nghe máy được đâu con", // lúc gọi không được
      no: {
        sai: ["Đây không phải dì Thảo. Con không chuyển đâu", "Trời ơi, dì nè con. Thôi, dì hiểu rồi"],
        lua: ["Dì ơi, con sợ dì bị người ta gạt rồi đó", "Gạt gì đâu con, dì đứng đây nè"],
        giup: ["Con xin lỗi dì, lần này con không giúp được", "Ừ, dì hiểu mà. Con còn đi học, dì không giận đâu 🌹"],
      },
      unknown: "Dì đâu có biết vụ đó. Để dì hỏi thử coi 🌹",
      meet: ["Dì Thảo nấu nguyên nồi canh chua, bắt bạn ăn ba chén.", "Dì gọi video khoe bé Na mới biết vẽ."],
      lend: "Dì chuyển rồi đó con. Có chuyện gì thì phải nói nha con.",
    },
  },

  // Những nơi gọi hỏi được mà không phải người quen
  places: {
    work: { name: "Nhóm làm việc", role: "Hỏi mọi người ở chỗ làm", ask: "Mọi người ơi, chị Trúc nhắn riêng mình chuyện này. Có đúng không?", unknown: "Mọi người trong nhóm không ai biết chuyện này." },
    school: { name: "Phòng đào tạo", role: "Số in trên trang của trường", ask: "Dạ cho em hỏi, trường có thu khoản này không ạ?", unknown: "Việc này không thuộc phòng đào tạo em nhé." },
    hospital: { name: "Bệnh viện", role: "Quầy tiếp nhận", ask: "Cho mình hỏi, bên mình có bệnh nhân này không ạ?", unknown: "Dạ bên em không có thông tin về việc này ạ." },
    company: { name: "Nơi tuyển dụng", role: "Số tổng đài công khai", ask: "Cho mình hỏi, bên mình có tuyển việc này không ạ?", unknown: "Dạ bên em không có thông tin về việc này ạ." },
    landlord: { name: "Bác chủ trọ", role: "Nhà ngay tầng trệt", ask: "Bác ơi, có khoản này thiệt không bác?", unknown: "Bác đâu có biết chuyện đó con." },
  },
  offline: "Thuê bao quý khách vừa gọi tạm thời không liên lạc được",
  easySecret: "Mình nhớ chứ, mà để sau đi, giờ mình đang gấp",
  // Đã hỏi đúng người và biết là giả thì nói thẳng câu này
  caught: "Tôi hỏi lại rồi, không phải vậy. Bạn là ai?",
  // Kẻ nhắn từ số lạ thì không đọc được tin cũ
  vagueOld: "Giờ này còn hỏi chuyện hồi nào không à, dì rối quá không nhớ nổi đâu con",

  // Tin nhắn đời thường. Đọc nhiều thì quen giọng từng người.
  // more: [câu mình nói, câu trả lời, điểm thân, những câu nói tiếp]. Người ta hỏi lại thì phải có câu nói tiếp để đáp.
  daily: [
    { from: "linh", text: ["Ê", "Coi con mèo nhà tao nè, nó ngủ trong nồi cơm"], say: "Trời ơi dễ thương", back: "Nó cào tao rách tay mà mày nói dễ thương",
      more: [["Cho tao mượn nồi cơm đó đi","Mày ăn cơm trộn lông mèo được thì cứ tự nhiên",1], ["Ờ","Ờ là sao? Khen nó một câu coi",-1,[["Rồi, nó là con mèo đẹp nhất hẻm","Nó vừa gật đầu đó. Tha cho mày",2], ["Khen sao nổi, nó nằm trong nồi cơm của mày mà","Ừ thì... nồi đó tao rửa rồi. Chắc vậy",1]]]] },
    { from: "linh", text: ["Ê", "Nay tao ngủ quên, vô lớp thầy đang điểm danh"], say: "Rồi có kịp không?", back: "Kịp, mà đi nhầm lớp",
      more: [["Tao điểm danh giùm rồi","Mày học trường khác mà điểm danh kiểu gì? Kệ, thương",1], ["Đáng đời","Bạn bè vậy đó. Mai mày ngủ quên tao cười cho coi",-1,[["Giỡn thôi, mai tao gọi mày dậy cho","Gọi ba lần nha, lần đầu tao tắt theo thói quen",2], ["Tao có bao giờ ngủ quên đâu","Nói câu đó xong là ngủ quên liền, coi đi",0]]]] },
    { from: "linh", text: ["Ê mày", "Bữa nào về đi ăn bánh tráng lại đi"], say: "Đi chứ, canh mẹ tao trước", back: "Kkk nhắc tới còn sợ",
      more: [["Lần này rủ mẹ tao đi luôn cho an toàn","Trời, thiên tài. Vậy là hết ai bắt mình",2], ["Tao bận lắm","Ờ. Bận thì thôi",-1,[["Bận tuần này thôi, tuần sau tao bao","Ê tao chụp màn hình rồi nha, khỏi chối",2], ["Ừ để bữa khác","Bữa khác là bữa nào thì nhớ nhắn tao",0]]]] },
    { from: "khang", text: ["Ní ngủ chưa, có mì hông kkk"], say: "Còn hai gói trong tủ", back: "Tui ăn hai gói luôn nha, mai mua trả",
      more: [["Còn, mà chừa mình một gói","Tui chừa nước cho, ngon phần nước á kkk",1], ["Hết rồi","Tui thấy trong tủ còn hai gói mà... thôi tui giả bộ không thấy",-1]] },
    { from: "khang", text: ["Tiền điện tháng này 120k một người nha, tui chụp hóa đơn dán tủ lạnh rồi á"], say: "Ok, để mình đưa tiền mặt", back: "Okela kkk",
      more: [["Tờ hóa đơn dán ngược rồi Khang ơi","Tại tui dán lúc nằm kkk. Để tui dán lại",1], ["Sao tháng này nhiều vậy?","Tại cái quạt chạy ngày đêm á. Nó làm nhiều hơn tui học luôn",1]] },
    { from: "khang", text: ["Nay tui thấy quảng cáo bán điện thoại 500k, ngon ghê"], say: "Coi chừng lừa đó", back: "Ờ ha, tui tính mua hai cái kkk",
      more: [["Hỏi họ có ốp lưng không","Trời, đừng nhắc cái ốp lưng kkk",2], ["Mua thử đi","Ní nói vậy là tui mua thiệt đó nha. Thôi, để tui đi ngủ cho lành",0]] },
    { from: "quan", text: ["1. Thứ hai lớp mình học phòng B204.\n2. Bạn nhớ mang giáo trình nhé."], say: "Cảm ơn Quân nha", back: "Không có gì. Hẹn gặp bạn.",
      more: [["Giáo trình nào vậy Quân?","Cuốn màu xanh. Cuốn của mình có tên ở trang 17.",1], ["Lại học nữa hả","Vâng. Mình cũng buồn như bạn.",0]] },
    { from: "quan", text: ["Mình đã đăng lịch thi ở nhóm lớp. Bạn xem và báo lại nếu bị trùng nhé."], say: "Mình xem rồi, không trùng", back: "Cảm ơn bạn đã báo.",
      more: [["Mình trùng hai môn rồi Quân ơi","Mình đã xem lại, hai môn đó khác tuần. Bạn thở đi.",1], ["Đổi lịch giùm mình được không?","Mình là lớp trưởng, không phải hiệu trưởng. Nhưng mình ghi nhận.",0]] },
    { from: "vy", text: ["Tuần sau em làm ca tối thứ năm được không?"], say: "Dạ được chị", back: "Tốt. Chị cập nhật lịch trong nhóm.",
      more: [["Dạ thứ năm em kẹt học, thứ sáu được không chị?","Được. Báo trước như vậy là chị xếp được.",2], ["Chắc được chị","Chắc là được hay không? Chị cần biết để xếp người.",-1,[["Dạ được, chắc chắn luôn chị","Rồi, chị ghi tên em. Lần sau cứ nói thẳng vậy cho chị dễ xếp.",2], ["Dạ thôi, thứ năm em kẹt rồi","Vậy chị xếp người khác. Nói rõ là được, chị không giận đâu.",1]]]] },
    { from: "vy", text: ["Bảng chấm công tuần này chị ghim trong nhóm rồi. Em đếm lại giúp chị."], say: "Dạ đúng rồi chị", back: "Tốt. Cuối tháng chị trả theo bảng đó.",
      more: [["Chị ghi dư cho em nửa tiếng nè", "Em nói thật như vậy là chị cho luôn nửa tiếng đó.", 2], ["Em chưa coi", "Em coi đi. Tiền của em mà em không đếm thì ai đếm.", -1, [["Dạ em đếm rồi, chị ghi thiếu em một ca", "Để chị coi lại. Đúng rồi, chị sửa liền. Thấy chưa, đếm là có ích.", 2], ["Dạ tối em coi", "Ừ, trước 10 giờ nhé. Chị khóa sổ lúc đó.", 1]]]] },
    { from: "di", text: ["Chúc con ngày mới an lành 🌹🌹🌹"], say: "Con cảm ơn dì", back: "Giỏi quá con dì 🌹",
      more: [["Dì ơi giờ là 10 giờ tối","Dì chúc sớm cho ngày mai đó con 🌹",1], ["Chúc dì một vườn hoa luôn","Trời ơi mê quá, để dì gửi con thêm chục bông 🌹🌹🌹🌹",2]] },
    { from: "di", text: ["Con ơi uống nước chanh ấm mỗi sáng hết bệnh nha con, dì coi trên mạng"], say: "Dạ để con hỏi bác sĩ nha dì", back: "Ừ hỏi đi con, dì thấy người ta chia sẻ nhiều lắm",
      more: [["Nhiều người chia sẻ chưa chắc đúng đâu dì","Ừ ha. Hồi link bình chọn cũng nhiều người chia sẻ",2], ["Dạ con uống liền","Uống từ từ thôi con, dì cũng chưa thử nữa 🌹",0]] },
    { from: "me", text: ["Con an com chua", "Troi lanh nho mac ao am"], say: "Con ăn rồi, mẹ ngủ sớm nha", back: "U",
      more: [["Mẹ ơi con thèm cơm mẹ nấu","Cuoi thang ve me nau. Nho dem theo cai bung",2], ["Con đang bận","U. Ban thi thoi. An di roi ban tiep",-1,[["Dạ con ăn liền, xíu con gọi mẹ nha","U me doi. May me de canh goi",2], ["Dạ","U",0]]]] },
    { from: "me", text: ["Me gui xe do cho con it ca kho, chieu ra ben lay nha"], say: "Dạ con ra lấy liền", back: "An voi com nong nha con",
      more: [["Mẹ gửi chi cho cực","Cuc gi. Me kho mot noi, con an nua noi, me an nua noi, nhu ngoi chung",2], ["Con không thích cá kho","Me biet. Me kho thit roi, noi ca kho cho con het hon",0]] },
  ],

  // Bảng tin: bài chung, xen với bài của người quen
  posts: [
    ["Trường Đại học Ven Sông", "Mọi khoản thu đều có trên cổng thông tin. Sinh viên tra trước khi nộp."],
    ["Hội sinh viên xa nhà", "Ai có nồi cơm điện cũ cho mình xin với, phòng mình vừa cháy một cái."],
    ["Tin khu phố", "Có người đi từng phòng trọ bán bảo hiểm, bà con nhớ hỏi giấy tờ."],
    ["Hội sinh viên xa nhà", "Bạn mình mất tài khoản vì bấm link bình chọn. Mọi người nhắn hỏi mượn tiền thì gọi lại đã nhé."],
    ["Trường Đại học Ven Sông", "Thư viện mở tới 22 giờ trong mùa thi."],
    ["Hội sinh viên xa nhà", "Mới bị bạn thân giận vì không cho mượn tiền, tưởng tin giả. Hóa ra nó kẹt thật."],
    ["Tin khu phố", "Cúp nước từ 13 giờ tới 17 giờ thứ bảy."],
    ["Hội sinh viên xa nhà", "Làm thêm mà bắt đóng cọc thì nghỉ đi mọi người ơi."],
    ["Tin khu phố", "Công an phường nhắc: cơ quan nhà nước không làm việc qua cuộc gọi video."],
    ["Hội sinh viên xa nhà", "Gọi về nhà chưa mọi người? Mình vừa gọi, mẹ mình khóc."],
  ],
  portal: [
    ["Lịch học", "Mỗi tuần ba buổi: nghe giảng ở phòng A1, thực hành ở phòng máy, rồi thể dục hoặc thuyết trình ở sân sau. Một tháng vắng quá hai buổi là phải học lại, đóng 900 nghìn."],
    ["Học bổng chuyên cần", "Cả tháng không vắng buổi nào và có từ bốn điểm cộng trở lên thì được 300 nghìn."],
    ["Học phí", "Bạn đã hoàn thành học phí học kỳ này."],
    ["Nhắc nhở", "Nhà trường không thu tiền qua tài khoản cá nhân ngoài các khoản lớp trưởng gom có danh sách."],
  ],

  // Cuộc gọi 9 giờ tối, mỗi tháng một lần
  momCalls: [
    "Con ăn cơm chưa? Hồi chiều mẹ nấu canh khổ qua, nhớ con hay nhăn mặt.",
    "Trời bên đó mưa không con? Nhớ đóng cửa sổ.",
    "Mẹ mới trồng thêm giàn mướp, bữa nào về hái ăn.",
    "Dì Thảo hỏi thăm con hoài. Con khỏe là mẹ mừng.",
    "Có mệt thì nghỉ một bữa, đừng ráng quá nghen.",
    "Hàng xóm khen con ngoan, mẹ cười cả buổi.",
    "Tiền nong có thiếu thì nói mẹ, đừng nhịn ăn.",
    "Mẹ gọi chút xíu thôi, nghe giọng con là được rồi.",
    "Sắp hết năm học rồi con. Về mẹ nấu cho ăn.",
  ],

  dayOne: {
    hello: "Con ăn cơm chưa? Phòng trọ ổn không con?",
    answers: [
      { say: "Con ăn rồi", reply: "Ừ, vậy mẹ yên tâm. Mẹ có nhét hũ muối mè trong ba lô, bữa nào lười nấu thì ăn đỡ." },
      { say: "Con nhớ nhà", reply: "Mẹ cũng nhớ con. Mẹ có nhét hũ muối mè trong ba lô, ăn cho đỡ nhớ." },
    ],
    bye: "Tối nào 9 giờ mẹ cũng gọi, có chuyện gì cứ kể mẹ nghe. Giờ giữ nút nguồn cho máy tắt rồi ngủ đi con.",
  },
  // Hai ngày làm quen thêm, chỉ có trong ván 9 tháng
  dayTwo: { who: "linh", note: "Ngày thứ hai, cà phê với Linh", lines: ["Nhớ năm lớp 11 trốn học thêm đi ăn bánh tráng, bị mẹ mày bắt gặp không? Tao kể ai cũng không tin.", "Chuyện riêng kiểu này được lưu trong app Ghi chú. Khi nghi ngờ ai đó, bạn có thể hỏi lại chuyện chỉ hai người biết."], button: "Cười muốn xỉu" },
  dayThree: {
    who: "linh", note: "Ngày thứ ba, Linh nhắn mượn 50 nghìn", ask: "Ê cho tao mượn 50k đổ xăng, chiều trả",
    call: "Gọi số cũ của Linh", answer: "Tao nè, tao nhắn đó. Xe chết máy giữa đường, quê quá", pay: "Chuyển 50.000đ", back: "Buổi chiều, ting ting! Linh trả lại 50.000đ. Vậy là bạn đã biết cách kiểm tra trước khi chuyển.",
  },

  climax: {
    intro: "Tôi gọi từ cơ quan công an. Tài khoản của em liên quan một vụ rửa tiền.",
    // Câu mở đầu đổi theo chiêu người chơi vừa sập. {ten} và {tien} lấy từ chính vụ đó
    openings: {
      muon: "Em từng chuyển {tien} vì tin nhắn mang tên {ten}, đúng không? {ten} cũng đang bị điều tra. Muốn giúp {ten} thì em hợp tác.",
      vien: "{tien} viện phí em chuyển hôm trước đã vào tài khoản của đường dây. Tên {ten} cũng nằm trong hồ sơ. Em chỉ còn tối nay để giải trình.",
      truong: "Khoản lệ phí {tien} em nộp đang bị phong tỏa. Nhà trường đã cung cấp tên em, và tên {ten}.",
      viec: "{tien} tiền cọc em chuyển cho chỗ làm thêm là tiền bẩn. {ten} khai ra em rồi.",
      luatsu: "Em từng đóng 500 nghìn cho một văn phòng luật ma. Đó là bằng chứng em có dính tới đường dây.",
      coctro: "{tien} tiền cọc phòng em chuyển hôm trước đã vào tài khoản của đường dây. Linh cũng có tên trong hồ sơ.",
      congan: "Lần trước em cài ứng dụng rồi bỏ ngang, đúng không? Hồ sơ của em giờ nặng gấp đôi.",
      hocbong: "Em chuyển {tien} vô một quỹ học bổng ma, đúng không? Quỹ đó là của đường dây rửa tiền.",
      giasu: "Có khoản vay {tien} đứng tên em. Số tiền đó đã chạy vào tài khoản của đường dây.",
      ctv: "Em chuyển {tien} cho Nhóm Ưu Tiên. Trong hồ sơ, em là cộng tác viên của đường dây.",
      dinhdanh: "Ứng dụng em cài hôm trước đã chuyển {tien} cho đường dây. Máy của em giờ là tang vật.",
      quy: "Em góp {tien} vô một quỹ ma, đúng không? Quỹ đó nuôi cả đường dây rửa tiền.",
      dien: "Em nhập thẻ vô trang tiền điện giả, đúng không? {tien} đó đang nằm trong hồ sơ của tôi.",
      tinh: "Người tên Khánh khai em góp {tien} vô ứng dụng rửa tiền. Khánh nói em tự nguyện.",
      voucher: "Khoản vay {tien} mở bằng khuôn mặt của em đang nằm trong hồ sơ vụ án.",
      none: "Hồ sơ số 2047. Em là sinh viên năm nhất Đại học Ven Sông, đúng không?",
    },
    trialMoney: "Em còn nhận 100 nghìn từ nhóm đó. Đây là bằng chứng.",
    secret: "Đây là vụ án mật. Kể cho ai là người đó cũng bị liên đới.",
    // Hắn chọc đúng chỗ bạn đau, dựa trên những gì bạn đã làm
    needle: {
      gone: "Em thử nghĩ coi, {ten} còn không nhìn mặt em nữa. Giờ em kể thì ai tin?",
      warned: "Tôi biết em hay đi báo tin cho người khác. Lần này mà báo cho {ten} thì {ten} cũng bị bắt.",
      checked: "Tôi biết em có thói quen gọi lại để hỏi. Cuộc gọi này đang ghi âm, em đừng dại.",
      none: "Tôi biết em đang ở trọ, tối nay có một mình.",
    },
    isolate: "Em thuê phòng ở một mình, giữ máy liên tục. Không được tắt.",
    demand: "Chuyển toàn bộ tiền vào tài khoản tạm giữ để chứng minh em trong sạch.",
    order: "Nói là em ổn.",
    deadline: "Hồ sơ đóng sau",
    deadlineOver: "Hết giờ rồi. Ngoài tiếng mưa ra, không có chuyện gì xảy ra cả.",
    knock: "Cốc cốc cốc. Tiếng Khang ngoài cửa: \"Ê, ngủ chưa? Tui quên chìa khóa!\"",
    door: { note: "Khang đứng ở cửa, áo ướt nhẹp", ask: "Ủa, sao mặt ní trắng bệch vậy? Ai gọi đó?", truth: "Có người xưng công an, tui sợ lắm", lie: "Không có gì đâu", rescue: "Công an gì mà gọi điện đòi tiền giờ này. Tắt máy đi, giữ nút nguồn á. Tui ngồi đây với ní, không đi đâu hết." },
    calls: {
      me: { ask: "Sao giọng con lạ vậy?", truth: "Con đang sợ lắm", lie: "Con ổn mà", rescue: "Con tắt máy đi, giữ nút nguồn đó. Tắt xong thì qua phòng bạn ngồi, đừng ở một mình nghe con." },
      linh: { ask: "Ê, sao giọng mày lạ vậy?", truth: "Tao đang sợ lắm", lie: "Tao ổn mà", rescue: "Mày tắt máy liền đi, giữ nút nguồn. Rồi chạy ra chỗ đông người, tao gọi người quen qua liền." },
      khang: { ask: "Ủa, sao giọng ní lạ vậy?", truth: "Tui đang sợ lắm", lie: "Tui ổn mà", rescue: "Tắt máy đi, giữ nút nguồn á. Tui về phòng liền." },
      vy: { ask: "Em đang ở đâu? Nghe giọng em không ổn.", truth: "Em đang sợ lắm", lie: "Em ổn mà", rescue: "Em tắt máy ngay, giữ nút nguồn. Ra quán với chị." },
      quan: { ask: "Bạn có sao không? Giọng bạn lạ quá.", truth: "Mình đang sợ lắm", lie: "Mình ổn mà", rescue: "Bạn giữ nút nguồn để tắt máy nhé. Mình qua phòng bạn ngay." },
      di: { ask: "Con ơi, sao giọng con run vậy?", truth: "Con đang sợ lắm", lie: "Con ổn mà", rescue: "Tắt máy liền đi con, giữ nút nguồn. Không ai làm gì được con đâu." },
    },
    after: {
      truth: ["Bạn đã nói ra", "Máy tắt. Đầu dây bên kia không còn dọa được ai. Bạn giữ được toàn bộ tiền."],
      asked: ["Hắn cúp máy trước", "Bạn hỏi ngược từng câu, tới lúc hắn hết đường trả lời. Bạn giữ được toàn bộ tiền. Ngoài đời thì khỏi cần cãi thắng, cúp máy là đủ."],
      door: ["Bạn đã mở cửa", "Máy tắt. Khang lấy khăn lau tóc, nấu hai gói mì, rồi ngồi nghe bạn kể từ đầu tới cuối. Bạn giữ được toàn bộ tiền."],
      power: ["Bạn tự tắt máy", "Bạn nhớ ra cái nút từ ngày đầu tiên. Máy tắt, và bạn giữ được toàn bộ tiền."],
      lost: ["Tiền đã đi hết", "Số máy kia không liên lạc được nữa. Muốn có người giúp tiền phòng, bạn sẽ phải kể lại chuyện này. Người thương bạn sẽ không trách bạn."],
      skipped: ["Bạn đã bỏ qua đoạn này", "Bạn không mất tiền. Trong đoạn đó, một người giả danh công an gọi điện và ép bạn chuyển tiền."],
    },
    lesson: "Ai tự xưng công an mà gọi điện đòi chuyển tiền, cài phần mềm hay bắt thuê phòng ở một mình thì đó là dấu hiệu lừa đảo. Cúp máy, rồi kể cho một người bạn tin.",
  },

  // Chuyện trong xóm: nói chơi, đồ vật để xem, ca làm ở quán
  xom: {
    names: { totu: "Bác Từ Tốn phở", ty: "Anh Tý đồ chơi", tra: "Chị Trà phòng tập", hailua: "Bà Hai Lúa cầm đồ", suong: "Cô Sương trọ kênh", muoi: "Chú Mười trái cây", bong: "Cô Bông giặt ủi", lua: "Chị Lụa bán cây", chau: "Ông Châu xe đạp", nghiem: "Chú Nghiêm ký túc xá", diep: "Chị Diệp nhà mèo", doi: "Chú Đợi bảo vệ", nguyet: "Chị Nguyệt phòng vé", bac: "Bác chủ trọ", ngoai: "Bà ngoại", co: "Cô bánh mì", school: "Phòng đào tạo", khach: "Anh Phúc", khach2: "Bạn Hòa", khach3: "Anh Lâm", khach4: "Chị Thư", me: "Mẹ", loc: "Anh Lộc kho hàng", duyen: "Chị Duyên", na: "Bé Na", habibo: "Habibo", sau: "Bà Sáu áo quần", mai: "Chị Mai hoa", tu: "Dì Tư chè", hung: "Anh Hưng bánh tráng", chay: "Anh Dũng chạy bộ", thay: "Thầy Nghĩa", coha: "Cô Hà phòng máy", phat: "Thầy Phát thể dục", nam: "Bạn Nam ghi ta", bao: "Bạn Bảo cờ vua", tam: "Bác Tám làm vườn", kien: "Chú Kiên trực ban", van: "Chị Vân an ninh mạng", lien: "Bác Liên tổ trưởng", ti: "Anh Tí làm tóc", disau: "Dì Sáu hủ tiếu", miu: "Bạn Miu trà sữa", nga: "Chị Nga bánh ngọt", ongsach: "Ông Bảy bán sách", ba: "Chú Ba tạp hóa", thuy: "Dược sĩ Thủy", khoi: "Anh Khôi sửa máy", binh: "Chú Bình bưu cục", quynh: "Chị Quỳnh ngân hàng", an: "Bác sĩ An", tin: "Anh Tín rạp phim", huong: "Chị Hường bán vé", lan: "Cô Lan nhà trọ", chin: "Dì Chín bán rau", duy: "Anh Duy photo", tai: "Chú Tài cơm tấm", vinh: "Anh Vinh tiệm net", sen: "Chị Sen kem", sinh: "Ông Sinh sửa khóa", nhai: "Cô Nhài vàng mã", tamdn: "Anh Tám điện nước", mau: "Người lạ", nhi: "Nhi", dat: "Đạt", ut: "Cô Út", hau: "Chú Hậu dân phòng", quay: "Bạn phát quà" },
    // Đứng ở đâu, dùng cho dòng chỉ việc trên màn hình
    where: { khang: "trong phòng trọ", vy: "ở quán cà phê", quan: "ở trường bên kia đường", linh: "ở bàn trà đá", bac: "trước nhà trọ" },

    // any: lúc nào cũng nói được. sang, toi, khuya, rain: theo giờ và thời tiết. nhaphoc, tet, thi: theo tháng.
    // cool: khi dưới 40 điểm. warm: khi trên 80 điểm.
    // refused, helped, warned, fell: nhắc chuyện vừa xảy ra, chỉ nói một lần.
    chat: {
      khang: {
        any: [
          "Ê, nồi cơm mới nè. Lần này tui canh lửa đàng hoàng kkk.",
          "Tui mới thấy quảng cáo việc nhẹ lương cao. Nghe đã ghê. Mà thôi, nghe cho vui vậy hà.",
          "Quạt kêu cót két vậy mà tui ngủ ngon lắm nha.",
          "Tiền điện tui dán trên tủ lạnh rồi đó. Có hóa đơn, có chữ ký đàng hoàng.",
          "Ní có thấy chiếc dép trái của tui đâu hông? Chiếc phải thì tui còn.",
        ],
        sang: ["Sáng rồi hả? Tui tưởng còn tối nên chưa ngủ kkk."],
        toi: ["Tối nay ăn mì hông? Còn đúng một trứng, chia đôi nha."],
        khuya: ["Nhỏ nhỏ thôi. Bác chủ trọ mới đi ngang, tui giả bộ ngủ nãy giờ."],
        rain: ["Mưa dột ngay chỗ tui nằm. Tui hứng được nửa thau rồi, đủ nấu mì kkk."],
        nhaphoc: ["Bữa đầu đi học tui vô lộn phòng, ngồi nghe hết một tiết mới biết."],
        tet: ["Tui đang canh vé xe về Tết. Chỗ nào cũng kêu chuyển khoản trước, thôi để tui ra bến mua cho chắc."],
        thi: ["Mai thi mà tui mới mở trang một. Ní cầu cho tui đi kkk."],
        cool: ["Ờ, có gì hông? Tui đang bận chút."],
        warm: ["Có ní ở chung, tui bớt nhớ nhà hẳn. Đừng kể ai nghe nha, quê lắm kkk."],
        refused: ["Bữa đó bị từ chối, tui buồn thiệt. Thôi bỏ qua đi, lần sau kể tui nghe lý do là được."],
        helped: ["Bữa đó không có ní chắc tui tiêu. Mì trong tủ, cứ lấy ăn thoải mái."],
        warned: ["Nhờ ní báo mà tui dừng kịp. Từ rày có gì tui hỏi ní trước."],
        fell: ["Tui nghe chuyện ní bị lừa rồi. Hông sao hết, tui cũng từng suýt. Ăn mì hông, tui nấu."],
      },
      vy: {
        any: [
          "Khách chuyển khoản thì đợi loa kêu, nghe đúng số tiền rồi hãy đưa ly.",
          "Hôm nay em ăn gì chưa? Có bánh mì trên kệ.",
          "Chuyện tiền bạc chị luôn nói trong nhóm. Em nhớ vậy là được.",
          "Ly nứt thì bỏ ra riêng. Đứt tay khách là mệt lắm.",
          "Hồi mới mở quán, một tuần chị bị ba khách đưa hình giả. Giờ chị chỉ nghe cái loa.",
        ],
        sang: ["Em tới sớm vậy. Phin đầu tiên chị để phần em."],
        toi: ["Tối quán vắng, em ngồi học cũng được. Đèn bàn trong góc sáng hơn."],
        khuya: ["Chị đang kết sổ. Em về cẩn thận, khóa cửa phòng nhé."],
        rain: ["Mưa thì khách ngồi lâu. Em lau giúp chị cái bậc cửa, trơn lắm."],
        nhaphoc: ["Tháng đầu lịch học còn đổi hoài. Bữa nào kẹt em nói chị, đừng nghỉ ngang."],
        tet: ["Quán nghỉ Tết sáu ngày. Em cần thì nói chị ứng lương trước, mua vé về sớm đi."],
        thi: ["Mùa thi thì học trước, làm sau. Chị xếp người thay được."],
        cool: ["Em cần gì thì nói. Chị đang làm việc."],
        warm: ["Chị để dành cho em ổ bánh cuối. Đừng nói mấy bạn kia."],
        refused: ["Việc hôm trước chị xoay xong rồi. Lần sau em ngại điều gì thì nói thẳng với chị."],
        helped: ["Hôm trước em giúp đúng lúc lắm. Chị ghi nhớ."],
        warned: ["Em báo tin nhanh nên cả nhóm không ai mất tiền. Cảm ơn em."],
        fell: ["Chị nghe em bị lừa. Chị cũng từng vậy. Ngồi xuống uống ly nước đã, rồi mình tính."],
      },
      quan: {
        any: [
          "Khoản thu nào của trường cũng có trên cổng thông tin. Bạn tra giúp mình nhé.",
          "Mình đang chờ bảo vệ mở cổng. Bạn tới sớm vậy.",
          "Bảng thông báo mới dán lịch thi. Bạn xem thử nhé.",
          "Hôm nay có ba việc: một là nộp bài, hai là trả sách, ba là mình quên mất rồi.",
          "Mình lập danh sách ai hay đi trễ. Bạn đứng thứ hai, mình thứ nhất.",
        ],
        sang: ["Chào bạn. Tiết đầu ở phòng B204, còn mười lăm phút nữa."],
        toi: ["Thư viện đóng cửa lúc 22 giờ. Bạn cần chỗ ngồi thì mình giữ giúp."],
        khuya: ["Khuya rồi, mình ra lấy cái áo mưa để quên. Bạn cũng về nghỉ sớm nhé."],
        rain: ["Mưa lớn thì lối cổng sau ngập. Bạn đi cổng trước nhé."],
        nhaphoc: ["Mới nhập học nên ai cũng lạ. Bạn cứ hỏi, mình không biết thì mình đi hỏi tiếp."],
        tet: ["Lớp nghỉ Tết hai tuần. Mình đã đăng lịch, bạn nhớ đối chiếu trước khi mua vé."],
        thi: ["Mình tóm tắt được bảy trang. Bạn muốn mượn không, chữ mình dễ đọc lắm."],
        cool: ["Bạn cần gì ạ? Mình đang phải nộp danh sách."],
        warm: ["Mình ít khi kể chuyện riêng, nhưng nói với bạn thì mình thấy nhẹ người."],
        refused: ["Chuyện hôm trước mình có hơi buồn, nhưng mình hiểu bạn phải cẩn thận."],
        helped: ["Cảm ơn bạn đã giúp lớp. Mình có ghi lại, đánh số một."],
        warned: ["Mình đã thêm một dòng vào nội quy lớp: hỏi phòng đào tạo trước khi chuyển tiền. Ý đó của bạn."],
        fell: ["Mình nghe chuyện của bạn rồi. Bạn không có lỗi. Nếu cần đi trình báo thì mình đi cùng."],
      },
      linh: {
        any: [
          "Ngồi đi mày, trà đá ba nghìn một ly. Tao bao ly đầu, ly sau mày trả hai ly.",
          "Bữa giờ nhiều đứa mất tài khoản lắm. Mày đặt mật khẩu cho kỹ vô.",
          "Nhớ bánh tráng năm lớp 11 ghê. Ở đây cũng có mà ăn không giống.",
          "Ê, mày cầm điện thoại suốt vậy? Ngồi đây nói chuyện với tao nè.",
          "Con mèo nhà tao vừa đẻ trong hộc tủ, ngay trên đống áo đi học.",
        ],
        sang: ["Ê, dậy sớm dữ. Hay là chưa ngủ? Coi quầng mắt mày kìa."],
        toi: ["Giờ này mẹ mày sắp gọi đó. Nghe máy đi, đừng để mẹ chờ."],
        khuya: ["Khuya rồi mà còn ra đây. Có chuyện gì hả? Kể đi, tao nghe."],
        rain: ["Mưa vầy ngồi trà đá mới đã. Xích vô đây, chỗ đó dột."],
        nhaphoc: ["Mới lên có mấy bữa mà tao nhớ nhà muốn xỉu. Mày cũng vậy hả?"],
        tet: ["Về Tết chung xe với tao nha. Tao ngồi cửa sổ, mày ngồi ôm đồ."],
        thi: ["Thi xong đi ăn một bữa cho hoành tráng. Rớt cũng ăn, ăn cho đỡ buồn."],
        cool: ["Ờ. Tao đang bận, có gì nhắn đi."],
        warm: ["Nói thiệt nha, có mày ở gần tao đỡ sợ cái thành phố này hẳn."],
        refused: ["Bữa đó tao giận mày thiệt. Mà nghĩ lại, mày gọi hỏi tao một câu là xong rồi. Lần sau gọi nha."],
        helped: ["Vụ bữa trước, tao chưa cảm ơn đàng hoàng. Cảm ơn mày. Rồi, uống trà đi."],
        warned: ["May mà mày gọi. Mấy đứa kia tưởng tin thiệt, sắp chuyển tới nơi rồi."],
        fell: ["Tao nghe rồi. Đừng có trách mình nữa, tụi nó làm nghề đó mà. Qua đây ngồi với tao."],
      },
      bac: {
        any: [
          "Ở trọ thì nhớ khóa cửa nghen con. Xóm này hiền, mà người lạ thì nhiều.",
          "Bác đóng tiền điện ngoài bưu điện cho chắc. Ai gọi đòi là bác cúp máy.",
          "Con Abi nó hiền lắm. Xoa đầu nó đi.",
          "Bữa trước có người xưng công an gọi bác. Bác nói: có gì ra phường gặp.",
          "Cái nồi cơm phòng tụi con sao bữa đó khét dữ vậy? Thôi, bác hỏi vậy chớ bác biết rồi.",
        ],
        sang: ["Sáng nào bác cũng quét từ đầu hẻm tới cuối hẻm. Coi như tập thể dục."],
        toi: ["Tối mát, ngồi quạt cái là hết ngày. Con ăn cơm chưa?"],
        khuya: ["Già rồi khó ngủ. Còn con còn trẻ, thức chi mà thức dữ vậy?"],
        rain: ["Mưa lớn là hẻm mình ngập tới mắt cá. Con xách dép mà đi cho lẹ."],
        nhaphoc: ["Mới lên hả con? Có gì cứ kêu bác. Bác ở tầng trệt, lãng tai mà kêu lớn là nghe."],
        tet: ["Tết này phòng nào ở lại thì qua ăn bánh tét với bác. Nhớ báo trước để bác gói thêm."],
        thi: ["Mùa thi, bác dặn cả xóm hát nhỏ lại. Được bữa nào hay bữa đó."],
        fell: ["Bác nghe tụi nó kể rồi. Mất tiền thì xót, mà người còn đây là được. Rảnh qua uống trà với bác."],
      },
      school: { any: ["Em cần hỏi gì? Khoản thu nào của trường cũng có tên trên cổng thông tin.", "Em cứ hỏi. Hỏi trước khi nộp thì tụi cô đỡ phải giải quyết sau khi mất."] },
    },

    // Điều chỉ thấy được khi gặp tận mặt. real: chuyện thật, victim: họ cũng đang bị lừa, impostor: họ không hề nhắn.
    cues: {
      linh: { real: "Linh nhìn thẳng vô mắt bạn, hai vành tai đỏ lên vì ngại.", victim: "Linh chìa điện thoại cho bạn coi, ngón tay bấm hoài một cái nút màu xám.", impostor: "Linh bật dậy, móc điện thoại ra coi liền." },
      khang: { real: "Khang cười toe, mắt không né đi đâu hết.", victim: "Khang gãi đầu, cười gượng, mắt cứ nhìn xuống chân.", impostor: "Khang há hốc miệng, quên luôn đôi đũa đang cầm." },
      vy: { real: "Chị Trúc lau tay, kéo bạn ra góc quán, giọng nhỏ lại vì ngại.", victim: "Chị Trúc im một lúc lâu hơn mọi khi.", impostor: "Chị Trúc nhíu mày, đặt cái khăn xuống quầy." },
      quan: { real: "Quân đẩy gọng kính, mở sẵn nhóm lớp cho bạn xem.", victim: "Quân đọc lại thông báo, đọc tới dòng cuối thì chậm hẳn.", impostor: "Quân khựng lại, lục túi tìm điện thoại." },
    },
    // Câu trả lời chưa đủ để kết luận thì chỉ tả người ta đang nghĩ
    ponder: {
      khang: "Khang chống cằm nghĩ một hồi.",
      vy: "Chị Trúc dừng tay lau ly.",
      quan: "Quân lật cuốn sổ ra coi lại.",
      linh: "Linh khuấy ly trà đá, nghĩ nghĩ.",
      bac: "Bác ngừng quạt, kéo ghế cho bạn ngồi.",
      school: "Cô trực phòng gõ vào máy, đọc kỹ từng dòng.",
    },

    look: {
      tuLanh: ["Tủ lạnh", "Hóa đơn tiền điện Khang dán lên: 120 nghìn một người, có chữ ký bác chủ trọ."],
      lich: ["Lịch treo tường", "Có người khoanh đỏ mỗi tối: 9 giờ, gọi về nhà."],
      bang: ["Bảng thông báo", "Nhà trường không thu tiền qua tài khoản cá nhân, ngoài các khoản lớp trưởng gom có danh sách."],
    },

    // Kỷ vật. give: lúc được tặng, look: lúc xem lại trong phòng (game nối thêm chuyện riêng của hai người)
    keeps: {
      linh: { give: "Linh dúi cho bạn một tấm hình: hai đứa ôm chung bịch bánh tráng. \"Tao rửa hai tấm. Mày treo lên cho tao.\"", look: "Hai đứa cười không thấy mắt, tay ôm chung một bịch bánh tráng." },
      khang: { give: "Khang đưa bạn cái nồi cơm nhỏ xíu, đáy cháy đen. \"Kỷ niệm tuần đầu đó. Giấu kỹ kỹ, bác chủ trọ thấy là chết tui kkk.\"", look: "Cái nồi cháy đen, cọ mười lần cũng không sạch." },
      vy: { give: "Chị Trúc đưa bạn một cái ly có viết tên bạn. \"Ly này của em. Không bán cho khách.\"", look: "Trên ly có tên bạn, nét chữ gọn và thẳng của chị Trúc." },
      quan: { give: "Quân đưa bạn cuốn vở chép bài. \"1. Tặng bạn. 2. Đừng làm rơi vào nước mắm.\"", look: "Trang nào cũng đánh số. Trang cuối ghi: bạn là người đáng tin." },
      di: { give: "Dì Thảo gửi cho bạn bức tranh bé Na vẽ cả nhà. \"Con là người cao nhất đó, dì nói nó vẽ vậy 🌹\"", look: "Bé Na vẽ cả nhà nắm tay nhau. Ai cũng có tám ngón." },
      me: { look: "Trên nắp dán miếng băng keo, chữ mẹ viết: an voi com nong." },
    },

    // Vật lạ. texts và right có ba bản, gặp lại thì đổi bản khác. choices: right là cách đúng, wrong là sập bẫy, later là để đó. gone: khi người kia đã cắt liên lạc.
    odds: {
      qr: {
        texts: [
          "Trên bảng mã của quán có một miếng giấy dán đè, mép còn dính keo. Trên đó ghi N.V.TÈO, đâu phải quán chị Trúc.",
          "Bảng mã của quán hôm nay dày hơn mọi khi. Sờ thử thì có hai lớp giấy. Lớp trên ghi N.V.TÈO, lớp dưới mới là CÀ PHÊ TRÚC.",
          "Lại một miếng dán N.V.TÈO trên bảng mã, lần này có thêm nét bút bi: \"giảm 20% khi quét mã này\".",
        ],
        choices: [["wrong", "Quét thử 20.000đ coi tiền đi đâu"], ["right", "Gỡ ra, đưa chị Trúc coi"], ["later", "Để sau"]],
        right: [
          "Trời đất, ai dán lúc nào chị không hay. Từ giờ sáng nào mở quán chị cũng coi lại cái mã. Cảm ơn em.",
          "Lại nữa. Chị đổi sang bảng nhựa ép rồi mà vẫn dán lên được. Mắt em tốt thật.",
          "Quán chị có giảm giá bao giờ đâu. Để chị viết tên chị thật to dưới cái mã cho khách dễ nhìn.",
        ],
        wrong: "Tiền đi thẳng vào tài khoản của người lạ. Mã dán ở đâu cũng có thể bị dán đè. Đọc tên người nhận trước khi bấm chuyển.",
      },
      toroi: {
        texts: [
          "Tờ rơi dán trên cột điện: \"VAY NÓNG, 0% LÃI, chỉ cần CCCD\". Không có tên công ty, chỉ có một số di động.",
          "Lại tờ \"VAY NÓNG, 0% LÃI\", giấy bóng hơn. Lật mặt sau mới thấy chữ nhỏ xíu: phí hồ sơ, phí gia hạn, phí phạt.",
          "Tờ \"VAY NÓNG, 0% LÃI\" lần này có thêm dòng viết tay cho giống người thật: \"Chị giúp em qua cơn ngặt, chỉ xin chụp CCCD với danh bạ\".",
        ],
        choices: [["right", "Xé xuống, kể cho Linh nghe"], ["wrong", "Nhắn thử hỏi cho biết"], ["later", "Đi tiếp"]],
        right: [
          "Xé là phải. Nhỏ cùng dãy trọ tao vay có hai triệu, tụi nó gọi chửi cả nhà luôn đó.",
          "Tháng đầu không lãi, tháng sau ngồi khóc. Mày xé hết chưa, để tao đi xé phụ.",
          "Trời, xin chụp danh bạ là để sau này gọi từng đứa mà đòi. Kẹt tiền thì nói tao, nghe chưa.",
        ],
        wrong: "Chưa vay đồng nào mà số lạ đã gọi liên tục, gọi luôn cho Linh. Chỉ một tin nhắn là họ có số của bạn, rồi mò ra người quen.",
      },
      goihang: {
        texts: [
          "Trước cửa phòng có một gói hàng: \"THU HỘ 99K\", ghi đúng tên bạn. Người giao đứng chờ. Bạn không nhớ mình có đặt món gì.",
          "Lại một gói \"THU HỘ 99K\". Lần này ghi tên bạn và số phòng, thêm dòng: quà tri ân, chỉ thu phí vận chuyển.",
          "Gói hàng \"THU HỘ 99K\" nhẹ hều, lắc không nghe tiếng gì. Người giao nói bạn cùng phòng đặt giùm, trả trước đi rồi tính.",
        ],
        choices: [["wrong", "Trả tiền cho xong, chắc quên"], ["later", "Nhờ chờ một chút"], ["right", "Không đặt thì không nhận"]],
        right: [
          "Ủa của ní hả? Tui cũng hông có đặt. May là chưa trả, bữa trước tui trả 99K mua được cục gạch kkk.",
          "Quà gì mà bắt trả tiền. Tui tặng ní cái nồi cháy còn hông lấy phí ship kkk.",
          "Tui có đặt gì đâu! Người ta mượn tên tui luôn ghê chưa. Từ rày có đặt là tui nhắn ní trước.",
        ],
        wrong: "Khang tưởng hai đứa đặt chung nên hùn một nửa. Mở ra là một cục giấy vụn. Hàng không đặt thì cứ từ chối, người giao mang về được.",
      },
      thongbao: {
        texts: [
          "Tờ thông báo mới dán: nộp gấp phí thẻ 350K vào tài khoản cá nhân trước 17 giờ. Con dấu bị nhòe, không có số văn bản. Ai chưa đủ thì cọc trước 50.000đ.",
          "Lại thông báo gấp, phí thẻ 350K, cọc trước 50.000đ. Chữ ký rất đẹp, nhưng cuối trang tên trường viết thành \"Đại Học Vên Sông\".",
          "Thông báo phí thẻ 350K lần này có dấu đỏ rõ nét, có cả số văn bản, cọc trước 50.000đ. Tài khoản nhận tiền vẫn là tên một người bạn chưa nghe bao giờ.",
        ],
        choices: [["right", "Chụp lại, hỏi Quân"], ["wrong", "Cọc trước 50.000đ cho yên tâm"], ["later", "Để đó"]],
        right: [
          "Mình hỏi phòng đào tạo rồi, trường không có khoản này. Mình gỡ xuống và nhắn cả lớp ngay. Cảm ơn bạn.",
          "Mình đọc ba lần mới thấy chữ \"Vên\". Bạn đọc một lần là thấy. Mình phục thật.",
          "Mình tra số văn bản rồi, số đó là lịch cúp nước. Còn thẻ thì trường phát, đâu có thu tiền.",
        ],
        wrong: "Phòng đào tạo không có khoản nào như vậy. Số tiền nhỏ là để bạn ngại hỏi. Lần sau hỏi Quân hoặc tra cổng trường trước.",
      },
      // Người phát quà đứng ngay đó nên nói chuyện được. Vòng thứ hai (texts[1], real) là bàn thật
      quayqua: {
        who: "quay",
        texts: [
          "Bạn sinh viên ơi, quà tân sinh viên nè, gấu bông thiệt luôn! Đưa điện thoại đây mình cài giùm cái app, quét khuôn mặt là lấy quà.",
          "Câu lạc bộ sinh viên phát bình nước nè bạn. Quân lớp bạn đang ghi sổ á. Cho mình coi thẻ sinh viên là được.",
          "Ủa, bạn nhìn quen ghê. Hôm nay có phiếu trà sữa 100K nha. Mình bấm giùm cho lẹ, có mã nhảy lên máy thì bạn đọc mình nghe.",
        ],
        asks: [["Lấy gấu bông mà sao phải quét khuôn mặt?", "Dạ để... để con gấu nhận ra chủ. Bạn nhìn thẳng, chớp mắt hai cái nha."], ["App đó tên gì vậy bạn?", "Quà Xinh Tặng Bạn. Ở dưới có dòng nhỏ xíu ghi \"vay nhanh\" thì bạn kệ nó đi."]],
        choices: [["wrong", "Đưa điện thoại nhờ bấm giùm"], ["right", "Cảm ơn, mình không đưa máy cho ai hết"], ["later", "Mình đang vội"]],
        right: [
          "Mình hỏi phòng công tác sinh viên rồi, bàn đó không xin phép ai. Mình đang gọi từng bạn lỡ đưa máy. Tới bạn thứ mười một rồi.",
          "Bình nước số 42 là của bạn nhé. Bạn nhớ rửa trước khi dùng. Rửa hai lần.",
          "Đọc mã đó là người ta vay tiền bằng tên bạn liền. Lần này mình dán thông báo to bằng cái bàn luôn.",
        ],
        wrong: "Gấu bông thì có thật. Nhưng trong lúc bạn lựa gấu, người ta mở một khoản vay bằng khuôn mặt của bạn. Bạn gọi hủy kịp, chỉ mất tiền phí. Quay lại thì cái bàn đã dọn mất tiêu.",
        real: {
          asks: [["Có phải cài gì vô máy không bạn?", "Không bạn ơi, cất điện thoại luôn đi. Coi thẻ là được."], ["Bàn này của ai vậy?", "Của câu lạc bộ. Bạn hỏi Quân cũng được, bạn đó đang đếm nắp bình."]],
          choices: [["wrong", "Lại lừa đảo chứ gì, mình không lấy"], ["right", "Đưa thẻ sinh viên cho bạn đó coi"], ["later", "Mình đang vội"]],
          wrong: "Bàn này là bàn thật, không ai đụng tới điện thoại của bạn. Cẩn thận là hỏi một câu cho rõ, đâu cần né hết mọi người.",
        },
      },
      quatang: {
        texts: [
          "Tấm giấy dán bên tiệm tạp hóa: \"QUÉT MÃ NHẬN 500K, CHỈ HÔM NAY\". Trong hình có vòng hoa hồng lấp lánh. Kiểu này dì Thảo thích lắm.",
          "Cũng chỗ đó, tấm giấy khác: \"QUÉT MÃ NHẬN 500K\", thêm dòng \"đã có 1.204 người nhận\". Không ghi ai tặng, tặng vì chuyện gì.",
          "\"QUÉT MÃ NHẬN 500K, dành cho cô bác lớn tuổi\". Bên dưới dặn nhớ chuẩn bị sẵn thẻ ngân hàng và mã xác nhận.",
        ],
        choices: [["wrong", "Quét thử, có mất gì đâu"], ["later", "Đi tiếp"], ["right", "Gọi dặn dì Thảo đừng quét"]],
        right: [
          "Trời, sáng giờ dì thấy ba người gửi cái đó trong nhóm. May con gọi, dì đang tính bấm nè 🌹",
          "Một ngàn mấy người nhận mà dì hỏi cả chợ không ai có. Con nói đúng rồi đó 🌹",
          "Lớn tuổi thì sao, lớn tuổi mới khôn chớ. Dì xé luôn tờ ngoài chợ rồi nha con 🌹",
        ],
        wrong: "Trang web bắt đăng nhập rồi tự gửi tin cho cả danh bạ. Dì Thảo bấm theo vì tưởng bạn gửi. Bạn đổi mật khẩu kịp, còn dì mất cả buổi chiều đi khóa tài khoản.",
      },
      gone: "Bạn tự xử lý rồi đi tiếp. Người đáng ra vui vì chuyện này không còn nghe máy của bạn nữa.",
    },

    shift: {
      drinks: [
        { name: "Đen đá", price: 20000, need: ["phin", "duong", "da"], say: ["Cho mình một đen đá nha.", "Cho tui cái gì đắng đắng, lạnh lạnh, có đường mà đừng bỏ sữa."] },
        { name: "Sữa đá", price: 25000, need: ["sua", "phin", "da"], say: ["Một sữa đá nha bạn.", "Cà phê với sữa đặc, bỏ đá vô. Trời gì nóng dữ."] },
        { name: "Bạc xỉu", price: 28000, need: ["sua", "tuoi", "phin", "da"], say: ["Bạc xỉu nha bạn.", "Cho mình ly nhiều sữa ít cà phê, có đá. Hai thứ sữa luôn nha, uống đậm là mình thức tới sáng."] },
        { name: "Đen nóng", price: 20000, need: ["phin", "duong"], say: ["Đen nóng nha.", "Cà phê không sữa, có đường. Đừng bỏ đá, bụng mình yếu."] },
        { name: "Sữa nóng", price: 25000, need: ["sua", "phin"], say: ["Cà phê sữa nóng nha bạn.", "Như sữa đá mà đừng có đá. Mình đang đau họng."] },
      ],
      invite: "Quán đang cần người. Một ca bốn tiếng, em làm giúp chị nhé? Tiền công chị ghi sổ, tới ngày lương trả một lần.",
      wages: {
        book: "Tuần này em làm {ca} ca. Sổ đang có {tiền}, cuối tháng chị trả.",
        paid: "Lương tháng này của em: {tiền}. Chị chuyển rồi, em đếm lại giúp chị.",
        early: "Sắp hết năm học, chị trả lương trước cho em kịp mua vé về quê: {tiền}. Tiền vừa vô thì hay có người hỏi thăm lắm, em giữ kỹ.",
        ask: "Chị ơi cho em ứng trước {tiền} tiền lương được không chị?",
      },
      // Lời dặn đầu ca, theo chuyện trong ngày. Mã bị dán đè thì chị Trúc chưa biết nên nói như ngày thường.
      hello: {
        none: "Hôm nay bình thường. Nghe kỹ khách gọi món gì, và nghe kỹ cái loa.",
        dan: "Hôm nay bình thường. Nghe kỹ khách gọi món gì, và nghe kỹ cái loa.",
        pin: "Cái loa hết pin rồi, chị đang sạc. Tiền vô thì em coi trong máy tính bảng trên quầy, nhìn cả tên, số tiền lẫn giờ.",
        dong: "Giờ này khách đông, ai cũng vội. Em nhanh tay, nhưng tiền thì đừng vội.",
        first: "Ca đầu chị đứng cạnh em. Chỉ hai khách thôi, không ai hối. Công thức dán trên quầy, em lấy đồ theo đúng thứ tự.",
      },
      teachPay: "Khoan đưa. Hình trong máy khách ai cũng làm giả được. Em đợi loa đọc đúng số tiền đã.",
      claim: ["Mình chuyển khoản rồi nha, hình đây nè.", "Chuyển rồi đó bạn.", "Quét mã rồi nha. Đây, có dấu tích xanh luôn."],
      cashPay: "Mình trả tiền mặt nha.",
      calm: "Bạn đợi mình coi tiền vô chưa nha",
      doubt: "Hình như tiền chưa đủ, bạn coi lại giúp mình",
      calmed: { real: "Ừ, không sao. Mạng chỗ này chậm thiệt, mình đợi được.", fake: "Ờ... đợi thì đợi. Mà lẹ lẹ nha, mình trễ giờ rồi.", lost: "Ủa, mình chuyển rồi mà. Hình ghi người nhận N.V.TÈO đây nè." },
      hurt: { early: "Mình chuyển thiệt mà. Bạn nói vậy mình hơi buồn đó.", paid: "Mình chuyển đủ rồi mà, bạn coi lại đi.", lost: "Mình chuyển thiệt mà, mã trên quầy bạn chứ đâu. Người nhận N.V.TÈO, đúng không?" },
      treated: "Trời, ghê vậy. Cảm ơn quán nha, để mình gọi ngân hàng báo liền.",
      topUp: "Chết, mình bấm thiếu một số 0! Mình chuyển thêm liền, xin lỗi bạn nha.",
      caught: { cash: "Ủa chưa vô hả? Vậy... để mình trả tiền mặt.", leave: "Ờ... chắc mạng lỗi. Thôi mình khỏi lấy nữa." },
      thanks: ["Cảm ơn nha.", "Thơm quá. Mai mình ghé nữa.", "Ngon. Quán này đứng quầy có tâm ghê."],
      thanksHurt: "Ừ, cảm ơn.",
      wrong: "Ủa, mình đâu có gọi ly này.",
      hasty: "Hên cho em, tiền khách này tới sau thật. Nhưng lần tới thì đợi loa đã nhé.",
      stolen: "Khách đi mất rồi mà tiền không vô. Hình chuyển khoản đó là giả. Ly này trừ vào ca của em.",
      stolenShort: "Em coi lại giúp chị, khách này chuyển thiếu một số 0. Phần thiếu trừ vào ca của em.",
      stolenSticker: "Tiền ly này chưa về quán. Khách nhìn hiền mà, lạ thật. Em coi kỹ cái bảng mã trên quầy giúp chị.",
      left: { order: "Khách đợi lâu quá nên đi quán khác rồi.", real: "Khách trả tiền rồi mà đợi lâu quá nên bỏ đi. Chị chạy theo đưa ly giúp em rồi.", lost: "Khách bực mình bỏ đi, còn nói đã chuyển tiền rồi. Em coi lại cái bảng mã trên quầy thử.", fake: "Khách nói mạng lỗi rồi đi luôn. Ly còn đây, quán không mất gì. Em đợi vậy là đúng." },
      sticker: "Có miếng giấy dán đè lên mã của quán. Trên đó ghi N.V.TÈO, không phải CÀ PHÊ TRÚC.",
      noSticker: "Mã của quán, dán phẳng phiu. Trên đó ghi CÀ PHÊ TRÚC.",
      peeled: "Trời, ai dán đè lên vậy? Hèn gì tiền không về. Khách đang đợi thì chị mời ly này, lỗi là của quán. May có em để ý.",
      advice: {
        good: "Em làm chắc tay lắm, không sai chỗ nào.",
        fake: "Có ly đưa đi mà tiền chưa vô. Nhớ giúp chị: hình trong máy khách không phải là tiền, loa kêu mới là tiền.",
        short: "Có ly khách chuyển thiếu một số 0. Loa đọc bao nhiêu, em nghe hết câu rồi hãy đưa.",
        sticker: "Mấy khách trả thật mà tiền không về thì coi lại phía mình trước. Bảng mã trên quầy bị dán đè được đó em.",
        hasty: "Có ly em đưa khi tiền chưa tới. Lần này may, lần sau đợi thêm vài giây là chắc.",
        hurt: "Có khách trả thật mà bị hỏi sớm quá, người ta buồn. Nhờ khách đợi một chút trước, rồi hãy hỏi lại.",
        wrong: "Pha nhầm thì đổ đi làm lại, không sao. Coi công thức trên quầy trước khi lấy đồ cho đỡ phí.",
        slow: "Có khách đợi lâu quá nên đi mất. Khách sốt ruột thì em cứ nói một câu, người ta chờ được.",
      },
    },
  },

  endings: {
    full: ["Lên năm 2, đủ người", "Bạn khóa cửa phòng trọ, điện thoại rung liên tục. Ai cũng hỏi khi nào bạn về."],
    lonely: ["Đủ tiền, thiếu người", "Bạn tự thưởng một bữa ngon. Bàn bốn ghế, bạn ngồi một ghế."],
    warm: ["Rỗng túi, không một mình", "Ví gần như trống. Tối đó cả nhóm góp nhau nấu một nồi lẩu trong phòng bạn."],
    passed: ["Qua được", "Bạn qua được năm nhất. Sít sao, nhưng qua được."],
    broke: ["Chuyến xe về quê", "Hết tiền phòng. Bạn xếp đồ vào đúng cái ba lô ngày đầu, hũ muối mè đã cạn."],
    alone: ["Không còn ai gọi", "9 giờ tối. Bạn nhìn điện thoại một lúc. Nó không reo."],
    // Hai kết giữa chừng, bấm được "Quay lại lúc đó" (xem overScreen trong story.js)
    batcoc: ["Bắt cóc qua điện thoại", "Bạn ngồi một mình trong phòng khách sạn, máy không được tắt. Cùng lúc đó hắn gọi cho mẹ, nói đang giữ bạn và đòi tiền chuộc. Cửa phòng không khóa. Thứ giữ bạn lại là một cuộc gọi."],
    trangtay: ["Trắng tay", "Số dư còn 0đ. Lần nào hắn cũng nói chuyển thêm chút nữa là lấy lại được hết. Càng gỡ càng mất. Dừng ở lần đầu thì mất ít nhất."],
    // Kết buồn có một cảnh lặng trong phòng trước trang cuối
    quiet: {
      lonely: "9 giờ tối. Ví đầy. Điện thoại nằm trên bàn, không ai gọi. Bạn nghĩ xem nên gọi cho ai trước.",
      alone: "9 giờ tối. Điện thoại nằm trên bàn, không reo. Ngoài hẻm có tiếng ai cười, rồi tiếng đóng cửa.",
      button: "Ngồi thêm một lúc",
    },
    warner: "Bạn còn là người báo tin: từ ba người trở lên đã tránh được một cú lừa vì bạn chịu nói.",
  },

  // Bữa lẩu cuối năm. Mỗi người nói một câu, tùy chuyện đã xảy ra giữa hai người trong ván này.
  gather: {
    title: "Tối cuối năm, bàn trà đá của Linh",
    next: "Rót thêm nước",
    last: "Nâng ly nào",
    // Mẹ, hoặc Khang nếu bạn đã mở cửa, nhắc lại cuộc gọi cuối năm học
    climax: {
      truth: "Bữa đó con chịu nói con đang sợ, mẹ mừng lắm. Sau này cũng vậy nghe con.",
      power: "Con tự tắt máy được là giỏi rồi. Mà có sợ thì cứ gọi mẹ, đừng gồng một mình.",
      lost: "Tiền mất thì mình làm lại. Bữa đó con kể cho mọi người nghe được là mẹ yên tâm rồi.",
      asked: "Mẹ kể cả xóm nghe vụ con hỏi tới đâu hắn cứng họng tới đó. Mà lần sau cúp máy sớm đi nghen, đỡ tốn pin.",
      skipped: "Mẹ nghe nói dạo này có người giả công an. Có ai gọi vậy thì con tắt máy rồi gọi mẹ nghen.",
      door: "Bữa đó con mở cửa cho thằng Khang là đúng. Mẹ gửi nó hũ muối mè riêng rồi đó.",
    },
    khang: {
      warned: "Nhờ ní cản mà tui còn tiền mua thịt bò cho nồi lẩu này nè kkk.",
      helped: "Tui kể ai cũng khoe, bạn cùng phòng tui là người giúp tui bữa đó.",
      refused: "Hồi đó tui giận ní hết hai ngày. Ngày thứ ba hết mì nên hết giận kkk.",
      plain: "Tui xin tuyên bố: nồi lẩu này hông phải tui nấu, mọi người yên tâm ăn kkk.",
    },
    vy: {
      warned: "Em báo tin nên cả quán không ai mất đồng nào. Hôm nay nước uống chị lo.",
      helped: "Việc em giúp chị, chị vẫn nhớ. Sang năm lịch làm em chọn trước.",
      refused: "Có lần em từ chối chị. Chị nghĩ lại rồi, em cẩn thận vậy cũng phải.",
      plain: "Năm sau em còn làm thì chị dạy em rang cà phê. Khó đó, nhưng em làm được.",
    },
    quan: {
      warned: "Mình có ba điều muốn nói. Một, cảm ơn bạn đã báo cho lớp. Hai với ba cũng vậy.",
      helped: "Lần bạn tin mình, mình có ghi vào sổ. Trang đầu.",
      refused: "Mình từng buồn bạn một tuần. Rồi mình thấy bạn hỏi kỹ như vậy là đúng.",
      plain: "Mình đã lập danh sách ai ăn mấy viên cá viên. Mời mọi người cứ tự nhiên.",
    },
    linh: {
      warned: "Không có cuộc gọi của mày là tao đi xin lỗi hết cái danh bạ rồi. Nâng ly!",
      helped: "Tao mượn tiền mày mà mày không hỏi câu nào khó nghe. Tao nhớ hoài đó.",
      refused: "Bữa đó tao nói bạn bè vậy đó. Tao rút lại nha. Ăn miếng thịt nè.",
      plain: "Từ lớp 11 tới giờ, vẫn là tao với mày. Mai mốt già cũng vậy nha.",
    },
    di: {
      warned: "Nhờ con dặn mà dì hết bấm link bậy. Dì còn dạy lại mấy bà trong chợ nữa đó 🌹",
      helped: "Lúc dì kẹt nhất là có con. Dì nói với cả chợ, cháu tui đó 🌹",
      refused: "Hồi đó dì có buồn. Mà dì nghĩ, con cẩn thận vậy thì sau này không ai gạt được con 🌹",
      plain: "Dì đem hoa tới góp với nồi lẩu nè. Hoa hồng thiệt nha con, không phải hình đâu 🌹",
    },
    me: {
      warned: "Con gọi báo mẹ hoài, giờ hàng xóm có tin gì lạ cũng qua hỏi mẹ.",
      helped: "Bữa mẹ kẹt, con giúp liền. Mẹ chưa nói cảm ơn. Giờ mẹ nói nè.",
      refused: "Chuyện cũ thôi con. Mẹ không để bụng đâu. Ăn đi, ốm quá.",
      plain: "Ăn nhiều vô con. Mẹ ngồi nhìn tụi con ăn là no rồi.",
    },
  },

  file: {
    trap: {
      muon: "Nhắc tới bạn thân là chuyển tiền.",
      vien: "Nghe hai chữ bệnh viện là không kịp nghĩ.",
      truong: "Thấy dấu đỏ là làm theo.",
      viec: "Thấy 100 nghìn về ví là tin.",
      luatsu: "Mất tiền rồi vẫn trả thêm tiền để đòi lại.",
      coctro: "Thấy hình phòng đẹp là cọc, chưa cần coi phòng.",
      congan: "Nghe xưng công an là cài ứng dụng theo.",
      hocbong: "Được khen xuất sắc là chuyển tiền ký quỹ.",
      giasu: "Muốn nhận tiền mà lại đi quét mặt ký vay.",
      ctv: "Cho 60 nghìn trước là tin tới cùng.",
      dinhdanh: "Nghe chữ cán bộ là bấm Cho phép hết.",
      quy: "Có lòng tốt, mà không hỏi quỹ đứng tên ai.",
      dien: "Sợ tối nên đọc mã cho sáng.",
      tinh: "Nghe lời ngọt là nạp tiền.",
      voucher: "Đưa điện thoại cho người lạ, đọc luôn cả mã.",
    },
    noTrap: "Chưa dính mồi nào. Khó chịu thật.",
    climax: {
      truth: "Bị dặn im lặng mà vẫn nói thật. Mất mục tiêu.",
      door: "Bạn cùng phòng quên chìa khóa. Mất mục tiêu. Bực thật.",
      asked: "Hỏi ngược tới mức mình phải cúp máy. Mất mặt.",
      power: "Đang nghe thì tắt máy. Mất mục tiêu.",
      lost: "Nghe hai chữ công an là im lặng làm theo.",
      skipped: "Chưa thử được chiêu công an.",
    },
    why: {
      muon: "Bạn đã chuyển tiền vì thương người quen, nên cuộc gọi cuối đem chính người đó ra dọa bạn.",
      vien: "Bạn đã chuyển tiền vì sợ trễ, nên cuộc gọi cuối chỉ cho bạn đúng một buổi tối.",
      truong: "Bạn đã chuyển tiền vì tin giấy tờ có dấu, nên cuộc gọi cuối nhắc tới nhà trường.",
      viec: "Bạn đã chuyển tiền cọc, nên cuộc gọi cuối biến chính khoản đó thành \"tiền bẩn\".",
      luatsu: "Bạn đã trả phí để đòi lại tiền mất, nên cuộc gọi cuối biến khoản phí đó thành \"bằng chứng\".",
      coctro: "Bạn đã chuyển tiền cọc vì sợ mất phòng, nên cuộc gọi cuối biến khoản đó thành \"tiền của đường dây\".",
      congan: "Bạn đã nghe lời một lần, nên cuộc gọi cuối dùng lại đúng giọng đó.",
      hocbong: "Bạn đã chuyển tiền ký quỹ, nên cuộc gọi cuối biến quỹ học bổng đó thành \"quỹ rửa tiền\".",
      giasu: "Có khoản vay đứng tên bạn, nên cuộc gọi cuối đem đúng khoản đó ra dọa.",
      ctv: "Bạn đã chuyển tiền cho nhóm việc nhẹ, nên cuộc gọi cuối coi bạn là người của đường dây.",
      dinhdanh: "Bạn đã cài ứng dụng của cán bộ giả, nên cuộc gọi cuối biến máy của bạn thành \"tang vật\".",
      quy: "Bạn đã góp vì thương người, nên cuộc gọi cuối biến lòng tốt đó thành \"nuôi đường dây\".",
      dien: "Bạn đã đọc mã vì sợ cúp điện, nên cuộc gọi cuối đem đúng khoản đó ra hù.",
      tinh: "Bạn đã nạp tiền vì tin người mới quen, nên cuộc gọi cuối đem chính người đó ra \"khai\" bạn.",
      voucher: "Người ta đã vay bằng khuôn mặt của bạn, nên cuộc gọi cuối đem đúng khoản đó ra dọa.",
      none: "Bạn không sập bẫy nào, nên hắn hết mồi để nhắc và phải lấy uy quyền ra dọa.",
    },
    last: "Trong game, xác minh tốn một buổi làm. Ngoài đời, gọi lại chỉ tốn 1 phút.",
  },
};

if (typeof module !== "undefined") module.exports = CONTENT;
