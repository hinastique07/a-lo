// 12 lời nhờ của game: 4 khuôn, mỗi khuôn 3 lần nhắn.
//
// Mỗi lời nhờ có ba bản: THẬT, GIẢ DỄ, GIẢ KHÓ. Tin mở đầu (open) giống hệt nhau ở cả ba bản.
// turns: nói chuyện trong khung chat. Mỗi dòng: [câu bạn nói, trả lời của bản thật, của giả dễ, của giả khó]. Trả lời là danh sách thì hiện ra từng tin một
//        why: có chuyện gì, account: gửi cho ai, call: xin nghe máy, proof: xin bằng chứng, coc: chỉ hỏi được sau khi bị đòi cọc
// later: hỏi đủ ba câu rồi thì người kia nói câu này, [thật, giả dễ, giả khó]
// checks: hỏi ai thì được trả lời gì. solid = câu trả lời đủ để biết sự thật.
//         hard = câu trả lời riêng cho bản giả khó (không có thì dùng fake).
// kind: "impostor" là sai người, "victim" là đúng người nhưng họ cũng đang bị lừa.
// post: bài đăng xuất hiện cùng tuần trên Bảng tin, [thật, giả]. Chỉ là manh mối, không đủ kết luận.

const TEMPLATES = {
  // ---------- Khuôn 1. Mượn tiền gấp (đánh vào tình cảm) ----------
  muon: {
    ask: 1500000,
    help: "Cho mượn",
    repayIn: 2,
    variants: [
      {
        from: "linh", person: "linh", kind: "impostor",
        open: ["Ê", "Đang kẹt quá, cho tao mượn 1 triệu rưỡi được không, thứ 6 tao trả"],
        to: { ok: "PHAM NGOC ANH", odd: "TRAN VAN HUNG" },
        turns: {
          why: [
            "Nhiều dữ vậy? Mày kẹt vụ gì?",
            ["Tao làm rớt laptop của nhỏ ngồi kế bên", "Giờ phải đền. Quê muốn chết"],
            "Chuyện riêng thôi bạn, chuyển đi rồi mình kể sau",
            ["Tao xài lố tiền phòng", "Má tao biết là tao chết. Đừng kể ai nha"],
          ],
          account: [
            "Chuyển vô đâu? Số cũ của mày hả?",
            "Không, chuyển thẳng cho nhỏ đó giùm tao. Nó đòi từ sáng",
            "Tài khoản mình đang lỗi nên xài đỡ của người quen nha bạn",
            "Thẻ tao bị khóa rồi. Cái này của nhỏ bạn cùng lớp",
          ],
          call: [
            "Để tao gọi mày cái cho lẹ",
            "Gọi đi. Mà đừng có cười tao",
            "Mic mình hư rồi bạn ơi, nhắn tin thôi nha",
            "Đang ngồi với người ta, nghe không tiện. Nhắn ở đây đi mày",
          ],
          proof: [
            "Có gì làm tin không, chụp tao coi",
            "Làm tin gì trời? Tao mượn mày bao nhiêu lần rồi",
            "Bạn không tin mình hả? Mình buồn đó nha",
            { image: "Ảnh chụp màn hình", caption: "Thẻ của bạn đang tạm khóa. Tên chủ thẻ: Linh" },
          ],
        },
        later: [
          "Mày coi được thì nói tao nha. Không được thì tao tính cách khác",
          "Bạn chuyển luôn nha, mình cần gấp lắm",
          "Hỏi gì hỏi hoài vậy mày. Trễ là tao chết thiệt đó",
        ],
        checks: {
          linh: { solid: true, real: "Ừ tao nè. Tao làm rớt laptop của nhỏ bạn, giờ phải đền. Quê quá nên không dám gọi", fake: "Ủa mượn tiền gì? Chết rồi, tài khoản tao bị chiếm! Đừng chuyển nha" },
          me: { solid: true, real: "Linh nó có kể mẹ vụ làm hư máy tính người ta đó con", fake: "Má Linh mới gọi mẹ, nói nó bị mất tài khoản, ai hỏi tiền thì đừng đưa" },
          khang: { real: "Hông, Linh có nhắn gì tui đâu", fake: "Ủa, tui cũng nhận tin y chang nè kkk. Chắc nó kẹt thiệt" },
        },
        post: [["linh", "Có những ngày chỉ muốn chui xuống đất."], ["linh", "Điện thoại cứ tự thoát tài khoản hoài, ai rành chỉ với."]],
        warn: "May mà mày gọi. Để tao nhắn cả nhóm đừng ai chuyển hết",
        paid: "Ok tao nhận được rồi, cảm ơn mày nha",
        refused: "Thôi khỏi, bạn bè vậy đó",
        news: {
          real: ["Linh đền xong cái máy, nhắn cảm ơn bạn.", "Linh phải mượn chỗ khác để đền máy tính. Từ hôm đó Linh ít nhắn bạn hẳn."],
          fake: ["Linh gọi từ số cũ: \"Tài khoản tao bị chiếm, mày có chuyển gì không?\" Tiền không lấy lại được.", "Linh lấy lại được tài khoản. Người hỏi mượn tiền không phải Linh."],
        },
        clues: {
          real: ["Linh nhờ chuyển cho người khác vì phải đền máy, không phải vì bị giả danh."],
          fake: ["Đọc hết tin cũ nên kẻ giả vẫn nói được giọng Linh.", "Hỏi chuyện riêng thì né."],
        },
      },
      {
        from: "di", person: "di", kind: "impostor",
        open: ["Con ơi 🌹", "Dì đang cần gấp 1 triệu rưỡi, con cho dì mượn đỡ, cuối tuần sau dì gửi lại nha con"],
        to: { ok: "NGUYEN THI THAO", odd: "CONG TY TNHH AN PHU" },
        turns: {
          why: [
            "Có chuyện gì mà gấp vậy dì?",
            ["Cái tủ lạnh ngoài tiệm nó hư con ơi, thợ sửa xong là đòi tiền liền", "Dì quê với chị Hai nên mới nhắn con 🌹"],
            "Bạn hỏi nhiều quá, mình cần xoay vốn thôi",
            ["Dì kẹt tiền hàng con ơi, người ta đòi gấp quá", "Cuối tuần sau dì gửi lại liền 🌹"],
          ],
          account: [
            "Con chuyển vô số cũ của dì hả?",
            "Ừ, số dì hay xài đó con",
            "Số đó lỗi rồi bạn, chuyển qua đây cho lẹ",
            "Ừ, tài khoản dì đó con",
          ],
          call: [
            "Con gọi dì chút nha?",
            "Ừ con gọi đi, dì nghe nè 🌹",
            "Mic mình hư rồi bạn ơi, nhắn tin thôi nha",
            "Ở đây ồn lắm con, dì nghe không rõ đâu. Nhắn cho dì đi",
          ],
          proof: [
            "Dì chụp cho con coi với",
            { image: "Ảnh hơi mờ", caption: "Một cái tủ lạnh cũ mở toang, nước chảy đầy sàn" },
            "Giờ mình bận lắm, chuyển trước đi rồi mình gửi",
            { image: "Ảnh hóa đơn", caption: "Hóa đơn sửa chữa 1.500.000đ, không thấy tên cửa hàng" },
          ],
        },
        later: [
          "Con coi rồi nói dì nghe nha, người ta còn đứng ngoài cửa nè",
          "Bạn chuyển liền giúp mình nha, chậm là không kịp",
          "Mà con đừng kể chị Hai nghe nha, dì ngại lắm 🌹",
        ],
        checks: {
          di: { solid: true, real: "Dì nè con. Tủ lạnh ngoài tiệm hư, thợ đang đứng chờ lấy tiền", fake: "Dì có mượn gì đâu con! Bữa giờ điện thoại dì cứ tự thoát ra hoài" },
          me: { solid: true, real: "Ừ, dì con có than cái tủ lạnh ngoài tiệm. Dì ngại hỏi mẹ đó", fake: "Dì con đang ngồi đây với mẹ nè, có nhắn gì ai đâu" },
        },
        post: [["di", "Bán buôn dạo này cực quá bà con ơi 🌹"], ["di", "Mọi người vô bình chọn cho bé Na với, bấm link là được 🌹🌹"]],
        warn: "Trời, may có con. Để dì nhờ người ta khóa tài khoản lại liền",
        paid: "Dì nhận được rồi, cảm ơn con nhiều nha 🌹",
        refused: "Ừ, không sao, để dì tính cách khác",
        news: {
          real: ["Dì Thảo sửa xong tủ lạnh, gửi bạn một bó hoa hồng ảo.", "Dì Thảo phải bỏ cả tủ hàng hư. Dì không nhắc lại chuyện đó nữa."],
          fake: ["Dì Thảo gọi: \"Ai lấy tên dì mượn tiền con vậy?\" Tiền đã đi mất.", "Tài khoản của dì Thảo bị chiếm từ hôm bấm link lạ. Bạn không mất gì."],
        },
        clues: {
          real: ["Dì ngại nên không gọi, nhưng mẹ có biết chuyện cái tủ lạnh."],
          fake: ["Dặn bạn giấu mẹ là để bạn không hỏi lại ai."],
        },
      },
      {
        from: "vy", person: "vy", kind: "impostor",
        open: ["Em ơi, chị cần 1 triệu rưỡi mua đồ gấp cho chỗ làm. Em ứng giúp chị, cuối tuần chị trả lại."],
        to: { ok: "CUA HANG MINH TAM", odd: "LUONG VAN PHUC" },
        turns: {
          why: [
            "Dạ mua gì mà gấp vậy chị?",
            "Ly vỡ gần hết sau hôm đông khách. Chiều nay phải có bộ mới.",
            "Mua đồ cho công ty thôi bạn ơi, hỏi chi nhiều 😅",
            "Đồ dùng cho quầy. Họp xong chị gửi danh sách.",
          ],
          account: [
            "Dạ em chuyển cho ai vậy chị?",
            "Cửa hàng chị hay mua ly.",
            "Kế toán bên mình đó, chuyển liền nha",
            "Cửa hàng quen của chị.",
          ],
          call: [
            "Em gọi chị chút được không?",
            "Được. Em gọi đi.",
            "Mic mình hư rồi bạn ơi, nhắn tin thôi nha",
            "Chị đang họp. Em nhắn ở đây.",
          ],
          proof: [
            "Chị gửi em cái hóa đơn với, em lưu lại",
            "Chiều có hàng, chị đưa hóa đơn liền.",
            "Bạn làm việc với mình mà không tin mình à 😢",
            { image: "Ảnh báo giá", caption: "Báo giá có tên chỗ làm, tổng 1.500.000đ" },
          ],
        },
        later: [
          "Em ứng được thì nói chị. Không thì chị hỏi bạn khác.",
          "Bạn ơi nhanh nhé, mình đang chờ!!! 😘",
          "Em làm trước giúp chị. Chuyện này em khoan đăng trong nhóm.",
        ],
        repayIn: 1,
        checks: {
          vy: { solid: true, real: "Chị đây. Đúng rồi em, chị hết hạn mức chuyển trong ngày. Chị nhắn trong nhóm rồi.", fake: "Chị không nhờ ai ứng tiền cả. Em chụp lại tin đó gửi chị." },
          work: { solid: true, real: "Chị Trúc ghim trong nhóm từ trưa: hôm nay mua đồ, ai ứng được thì cuối tuần chị hoàn.", fake: "Không có tin nào của chị Trúc về chuyện mua đồ. Một bạn nữa cũng vừa bị hỏi ứng tiền." },
          khang: { real: "Hồi tui làm, chị Trúc cũng có nhờ ứng một lần, trả đủ à", fake: "Hồi tui làm, chị Trúc cũng có nhờ ứng một lần. Mà chị nói trong nhóm trước" },
        },
        post: [["vy", "Hôm nay quán nghỉ sớm để sắp xếp lại đồ."], ["vy", "Tuần này nhiều khách. Cảm ơn cả nhóm."]],
        warn: "Cảm ơn em. Chị báo cả nhóm ngay.",
        paid: "Chị nhận được rồi. Cảm ơn em.",
        refused: "Vậy để chị hỏi bạn khác.",
        news: {
          real: ["Chị Trúc mua kịp đồ và nhắc tên bạn trong nhóm.", "Chị Trúc phải hoãn việc của cả nhóm một ngày. Chị nói chuyện với bạn ngắn hơn trước."],
          fake: ["Chị Trúc hỏi trong nhóm: \"Có ai nhận tin nhờ ứng tiền từ chị không?\" Bạn đã chuyển rồi.", "Có người lấy tên chị Trúc hỏi ứng tiền cả nhóm. Bạn không mất gì."],
        },
        clues: {
          real: ["Chuyện tiền bạc chị Trúc luôn nói trong nhóm làm việc, lần này cũng vậy."],
          fake: ["Chuyện tiền bạc mà nhóm làm việc không ai biết."],
        },
      },
    ],
  },

  // ---------- Khuôn 2. Người nhà nhập viện (đánh vào gấp gáp) ----------
  vien: {
    ask: 2500000,
    help: "Đóng viện phí",
    repayIn: 1,
    variants: [
      {
        from: "di", person: "me", kind: "impostor", unknown: true,
        open: ["Con ơi dì Thảo nè, máy dì hết pin nên mượn máy người ta", "Mẹ con té xe đang ở viện, chuyển dì 2 triệu rưỡi đóng viện phí nha"],
        to: { ok: "NGUYEN THI THAO", odd: "VO MINH KHOA" },
        turns: {
          why: [
            "Trời, mẹ con có sao không dì?",
            ["Trầy tay với sưng chân thôi con, đừng hoảng", "Dì đang đứng ngay quầy đóng tiền nè"],
            "Xe tông nặng lắm, chuyển liền đi, hỏi hoài",
            ["Bác sĩ biểu chụp phim, dì chưa biết sao nữa", "Dì rối quá con ơi"],
          ],
          account: [
            "Con chuyển cho ai? Cho bệnh viện hả dì?",
            "Cho dì đi, số tài khoản dì thuộc lòng nè. Dì đóng luôn ở quầy",
            "Tài khoản này nè, đừng hỏi nữa",
            "Tài khoản dì đó con. Để dì đóng một lượt cho lẹ",
          ],
          call: [
            "Dì đưa máy cho mẹ nói chuyện với con đi",
            "Mẹ con đang băng chân trong phòng, người ta không cho dì vô. Dì cũng sắp phải trả máy rồi",
            "Đừng có gọi, máy sắp hết pin",
            "Mẹ con đang nằm chờ, nói không nổi đâu. Đừng gọi, tốn tiền người ta",
          ],
          proof: [
            "Dì chụp giấy tờ cho con coi với",
            "Máy này máy người ta cho mượn, dì có biết chụp gửi sao đâu con",
            "Giờ này mà còn đòi hình hả",
            { image: "Ảnh giấy tạm ứng", caption: "Phiếu tạm ứng viện phí 2.500.000đ, họ tên mẹ bạn viết đúng" },
          ],
        },
        later: [
          "Lẹ giùm dì nha con, người ta cho mượn máy có chút xíu thôi",
          "Mẹ mày đang chờ mổ, chuyển lẹ đi",
          "Dì phải trả máy bây giờ. Con chuyển trước đi, tối dì gọi",
        ],
        checks: {
          me: {
            solid: true,
            real: "Mẹ té nhẹ thôi con. Dì Thảo đang lo giấy tờ cho mẹ đó. Mẹ tính không nói, sợ con lo",
            fake: "Té xe gì? Mẹ đang nấu cơm nè. Ai nói con vậy?",
            hard: "Ừ mẹ có té, mà nhẹ thôi, mẹ đóng tiền xong rồi. Dì con còn đang trên xe chạy vô, ai nhắn con đó?",
          },
          di: { real: "Thuê bao quý khách vừa gọi tạm thời không liên lạc được", fake: "Thuê bao quý khách vừa gọi tạm thời không liên lạc được" },
          hospital: {
            solid: true,
            real: "Dạ có bệnh nhân tên này. Em gái bệnh nhân đang làm thủ tục ở quầy ạ",
            fake: "Dạ bên em không có bệnh nhân nào tên như vậy ạ",
            hard: "Dạ có bệnh nhân này ạ. Mà viện phí bệnh nhân tự đóng xong rồi, không còn thiếu khoản nào",
          },
        },
        post: [["di", "Cầu mong mọi chuyện bình an 🌹"], ["di", "Cầu mong mọi chuyện bình an 🌹"]],
        warn: "Trời đất, vậy mà cũng nghĩ ra được. Để mẹ nhắn cả nhà coi chừng",
        paid: "Dì nhận được rồi. Con đừng lo nha",
        refused: "Ừ... thôi để dì chạy mượn hàng xóm",
        news: {
          real: ["Mẹ gọi: \"Mẹ té nhẹ thôi, nhờ có con mà xong sớm.\"", "Dì Thảo phải chạy mượn hàng xóm. Tối đó 9 giờ, điện thoại không reo."],
          fake: ["Dì Thảo gọi bằng số cũ: \"Máy dì hết pin từ sáng, dì có nhắn gì con đâu?\"", "Người nhắn không phải dì Thảo. Mẹ nghe kể lại, khen bạn tỉnh táo."],
        },
        clues: {
          real: ["Số lạ và hối gấp, nhưng máy dì hết pin thật."],
          fake: ["Biết tên mẹ, tên dì chưa chắc là người nhà. Có khi mẹ té thật mà người nhắn vẫn là kẻ khác.", "Gọi thẳng cho mẹ là biết ai đang đóng tiền."],
        },
      },
      {
        from: "me", person: "me", kind: "impostor",
        open: ["Con oi", "Chieu nay me can dong tien thuoc 2 trieu ruoi, con chuyen giup me nha"],
        to: { ok: "NHA THUOC TAM DUC", odd: "DANG QUOC BAO" },
        turns: {
          why: [
            "Mẹ bệnh gì mà không nói con?",
            ["Me dau bao tu may bua nay nen di kham", "Me so con lo nen khong noi"],
            "Mẹ mua thuốc bổ, con chuyển nhanh nhé",
            "Me kham tong quat thoi, bac si ke nhieu thuoc. Con dung lo",
          ],
          account: [
            "Con chuyển cho ai vậy mẹ?",
            "Chuyen thang cho nha thuoc dau cho do con",
            "Chuyển cho bạn của mẹ nhé con",
            "Nha thuoc dau cho do con",
          ],
          call: [
            "Sao mẹ không gọi con như mọi khi?",
            "Cho nay on qua, me khong nghe duoc. Con goi lai me di",
            "Điện thoại mẹ hư mic rồi con yêu",
            "Dien thoai me chap chon qua, goi khong nghe duoc dau con",
          ],
          proof: [
            "Mẹ chụp toa thuốc cho con coi với",
            "Me khong biet chup gui sao con oi",
            "Mẹ gửi sau nhé con yêu",
            { image: "Ảnh toa thuốc", caption: "Toa thuốc ghi năm loại, chữ bác sĩ không đọc được" },
          ],
        },
        later: [
          "Con ban thi lat cung duoc. Me ngoi cho lay thuoc",
          "Con chuyển nhanh giúp mẹ nhé, mẹ đang cần",
          "Dung goi nha con, me dang trong phong kham",
        ],
        checks: {
          me: { solid: true, real: "Ừ mẹ nhắn đó. Mẹ đi khám bao tử, ngồi chờ lấy thuốc ồn quá nên không gọi", fake: "Mẹ có nhắn gì đâu con. Bữa giờ điện thoại mẹ lạ lắm, để mẹ nhờ người coi" },
          di: { solid: true, real: "Ừ, mẹ con đi khám từ sáng, dì chở đi mà. Bác sĩ nói uống thuốc là đỡ", fake: "Mẹ con đang ở nhà mà, dì mới ghé xong. Có đau bệnh gì đâu" },
          linh: { real: "Tao ở xa mà, sao biết được. Gọi mẹ mày đi", fake: "Tao ở xa mà, sao biết được. Gọi mẹ mày đi" },
        },
        post: [["di", "Sức khỏe là vàng bà con ơi 🌹"], ["di", "Sáng nay ghé nhà chị Hai ăn bánh xèo 🌹"]],
        warn: "Trời ơi, may mà con gọi. Mẹ không bấm link lung tung nữa đâu",
        paid: "Me nhan duoc roi. Con an com chua",
        refused: "U thoi de me tinh",
        news: {
          real: ["Mẹ lấy thuốc xong, gửi trả bạn tiền kèm lời dặn ăn uống đầy đủ.", "Mẹ mua trước nửa toa thuốc. Mẹ không kể, dì Thảo kể."],
          fake: ["Mẹ gọi lúc 9 giờ: \"Mẹ có nhờ con chuyển tiền gì đâu?\"", "Tài khoản của mẹ bị người khác dùng. Bạn không mất gì."],
        },
        clues: {
          real: ["Mẹ ít khi nhắn chuyện tiền, nhưng lần này phòng khám ồn quá."],
          fake: ["Có chuyện tiền bạc mẹ luôn gọi. Lần này lại dặn đừng gọi."],
        },
      },
      {
        from: "di", person: "di", kind: "impostor",
        open: ["Con ơi dượng con mổ ruột thừa, dì đang ở bệnh viện", "Dì còn thiếu 2 triệu rưỡi, con phụ dì với"],
        to: { ok: "NGUYEN THI THAO", odd: "HOANG GIA LINH" },
        turns: {
          why: [
            "Dượng đau từ hồi nào vậy dì?",
            ["Từ tối qua mà ổng ráng chịu", "Vô tới nơi bác sĩ nói phải mổ liền. Dì chạy không kịp xoay"],
            "Đau ruột đó bạn, mổ gấp, chuyển nhanh giúp mình",
            ["Dượng ôm bụng từ hồi khuya, vô tới nơi là người ta đẩy đi mổ", "Dì run quá con ơi"],
          ],
          account: [
            "Con chuyển cho dì hay cho bệnh viện?",
            "Cho dì đi con, dì đang đứng ở quầy",
            "Chuyển vô số này, của bác sĩ đó bạn",
            "Cho dì nha con, dì đóng một lượt",
          ],
          call: [
            "Con gọi dì liền nha?",
            "Ừ con gọi đi, dì nghe nè",
            "Mic mình hư rồi bạn ơi, nhắn tin thôi nha",
            "Dì đang chạy tới chạy lui, không nghe máy được đâu con",
          ],
          proof: [
            "Dì chụp cho con thấy dượng chút đi",
            { image: "Ảnh hành lang", caption: "Hành lang bệnh viện, dượng nằm trên băng ca, chụp vội" },
            "Bệnh viện không cho chụp hình",
            { image: "Ảnh phòng bệnh", caption: "Một người đàn ông nằm quay lưng, không thấy mặt" },
          ],
        },
        later: [
          "Con hỏi mẹ cũng được, mà giờ này mẹ con chắc đang ngoài chợ",
          "Bạn ơi bác sĩ hối rồi, chuyển liền giúp nha",
          "Dì gọi chị Hai mà không ai bắt máy. Con giúp dì trước đi con",
        ],
        checks: {
          di: { solid: true, real: "Dì nè con. Dượng mới vô phòng mổ, dì run quá", fake: "Dượng con đang ngồi coi đá banh nè, mổ xẻ gì đâu con" },
          me: { solid: true, real: "Ừ, dì con mới gọi mẹ, dượng đau từ tối qua", fake: "Dượng mới chở mẹ đi chợ hồi sáng mà, có đau gì đâu" },
          hospital: { solid: true, real: "Dạ có ca mổ ruột thừa tên này, người nhà đang bổ sung tạm ứng ạ", fake: "Dạ hôm nay bên em không có ca nào tên như vậy ạ" },
        },
        post: [["di", "Thương ai thì nói liền đi, đừng để trễ 🌹"], ["di", "Cuối tuần gia đình quây quần 🌹🌹"]],
        warn: "Trời ơi ai mà ác vậy con. Để dì báo cả dòng họ",
        paid: "Dì đóng rồi nha con, dượng vô phòng mổ rồi",
        refused: "Dì hiểu mà, con còn đi học",
        news: {
          real: ["Dượng mổ xong, dì gửi lại tiền và một tràng hoa hồng.", "Dì Thảo phải bán chỉ vàng cho kịp giờ mổ. Dì không trách, nhưng dì cũng không nhắn nữa."],
          fake: ["Dượng nghe điện thoại: \"Dượng khỏe re, mổ hồi nào?\" Tiền đã đi mất.", "Dượng vẫn khỏe. Bạn không mất gì."],
        },
        clues: {
          real: ["Hối gấp thật, vì đúng là đang gấp."],
          fake: ["Chặn trước đường hỏi lại: \"gọi chị Hai mà không ai bắt máy\"."],
        },
      },
    ],
  },

  // ---------- Khuôn 4. Khoản thu của trường (đánh vào uy quyền) ----------
  // billed: khoản thật nằm sẵn trong chi phí tháng, đóng rồi thì cuối tháng được trừ ra
  truong: {
    ask: 1000000,
    help: "Đóng tiền",
    billed: true,
    variants: [
      {
        from: "quan", person: "quan", kind: "victim",
        open: ["1. Phòng đào tạo báo lớp mình còn thiếu lệ phí 1 triệu.\n2. Bạn chuyển trước 17 giờ hôm nay giúp mình nhé."],
        to: { ok: "LE MINH QUAN", odd: "PHAN THI MY DUYEN" },
        turns: {
          why: [
            "Lệ phí gì vậy Quân?",
            "Lệ phí học kỳ. Phòng đào tạo nhờ lớp trưởng gom, mình có danh sách ai đã nộp.",
            "Mình cũng không rõ lắm. Thông báo chỉ ghi là lệ phí bổ sung.",
            "Thông báo ghi là lệ phí hồ sơ sinh viên năm nhất. Sáng nay mình nhận trong nhóm cán bộ lớp.",
          ],
          account: [
            "Mình chuyển cho Quân hay cho trường?",
            "Cho mình, mình gom rồi nộp một lần.",
            "Cho người ghi trên thông báo. Chắc là người của phòng, mình cũng chưa gặp.",
            "Cho mình, mình gom rồi chuyển theo số trên thông báo.",
          ],
          call: [
            "Mình gọi Quân chút nha?",
            "Được bạn. Mình đang cầm máy.",
            "Được bạn. Mình đang cầm máy.",
            "Được bạn. Mình đang cầm máy.",
          ],
          proof: [
            "Quân gửi mình xem cái thông báo đi",
            { image: "Ảnh danh sách", caption: "Danh sách lớp, 31 bạn đã đánh dấu nộp" },
            { image: "Ảnh thông báo", caption: "\"Trường Đại học Ven Sôngg\", không có danh sách ai đã nộp" },
            { image: "Ảnh thông báo", caption: "Có dấu đỏ, có đúng mã sinh viên của bạn" },
          ],
        },
        later: [
          "Bạn xem sớm nhé, lớp mình còn thiếu bốn bạn.",
          "Trên đó ghi trễ là bị cấm thi. Mình cũng hơi lo.",
          "Thông báo có mã sinh viên của từng bạn nên mình nghĩ là đúng.",
        ],
        checks: {
          school: { solid: true, real: "Đúng rồi em, lệ phí kỳ này 1 triệu, lớp trưởng gom rồi nộp một lần.", fake: "Phòng không thu khoản nào kỳ này. Có người đang giả thông báo của trường, em nhắn lớp giúp nhé." },
          portal: { solid: true, real: "Thông báo số 18: thu lệ phí học kỳ 1.000.000đ, hạn 17 giờ hôm nay.", fake: "Không có khoản thu nào trong tháng này." },
          quan: { real: "Mình nhận từ nhóm cán bộ lớp. Có dấu đỏ của trường bạn nhé.", fake: "Mình nhận từ nhóm cán bộ lớp. Có dấu đỏ của trường bạn nhé." },
          khang: { real: "Lớp tui cũng mới đóng hôm qua á", fake: "Lớp tui chưa nghe gì hết, chắc tùy lớp" },
        },
        post: [["quan", "Lớp mình nhớ xem nhóm trước 17 giờ nhé."], ["quan", "Lớp mình nhớ xem nhóm trước 17 giờ nhé."]],
        warn: "Mình chủ quan quá. Mình sẽ báo cả lớp ngừng chuyển ngay. Cảm ơn bạn.",
        paid: "Mình đã đánh dấu tên bạn. Cảm ơn bạn.",
        refused: "Vậy mình ghi là bạn chưa nộp nhé.",
        news: {
          real: ["Lớp nộp đủ. Quân được phòng đào tạo khen.", "Lớp thiếu một phần, Quân bị nhắc trước khoa. Bạn vẫn phải tự đi nộp sau."],
          fake: ["Phòng đào tạo báo không hề thu khoản này. Quân xin lỗi cả lớp, tiền đã đi mất.", "Thông báo Quân chuyển tiếp là giả. Mười hai bạn trong lớp đã mất tiền."],
        },
        clues: {
          real: ["Có danh sách ai đã nộp, đúng thói quen của Quân."],
          fake: ["Quân là thật nhưng thông báo là giả. Dấu đỏ và mã sinh viên đều làm giả được."],
        },
      },
      {
        from: "quan", person: "quan", kind: "impostor",
        open: ["1. Khoa mở đợt thi chứng chỉ tiếng Anh đầu ra.\n2. Lệ phí 1 triệu, chốt danh sách 17 giờ hôm nay.\n3. Bạn chuyển để mình đăng ký chung cho lớp nhé."],
        to: { ok: "LE MINH QUAN", odd: "NGUYEN HUU TAI" },
        turns: {
          why: [
            "Sao phải đăng ký chung vậy Quân?",
            "Đăng ký theo lớp thì khỏi xếp hàng. Ra trường mới cần, nhưng thi sớm cho nhẹ.",
            "thi thui b, hỏi chi nhìu",
            "Đợt này khoa chỉ nhận đăng ký theo lớp.",
          ],
          account: [
            "Mình chuyển cho Quân hả?",
            "Đúng rồi bạn. Mình gom rồi nộp cho khoa.",
            "ck wa số này nha b, số cũ mình hư r",
            "Đúng rồi bạn. Tài khoản của mình.",
          ],
          call: [
            "Mình gọi Quân hỏi thêm nha?",
            "Được bạn. Mình đang cầm máy.",
            "mic mình hư r, nt thui nha b",
            "Mình đang ở thư viện, không nghe máy được. Bạn nhắn giúp mình nhé.",
          ],
          proof: [
            "Cho mình xem danh sách với",
            { image: "Ảnh danh sách", caption: "Bảng tên 26 bạn đăng ký, có số thứ tự" },
            "b k tin mình thì thui",
            { image: "Ảnh danh sách", caption: "Bảng tên lớp bạn, có dấu tích nhưng thiếu số thứ tự" },
          ],
        },
        later: [
          "Không gấp quá đâu, nhưng qua 17 giờ là mình không thêm tên được nữa.",
          "nhanh nha b ơi còn 2 suất thui",
          "Chỉ còn hai suất. Bạn chuyển trước rồi mình gửi biên nhận sau nhé.",
        ],
        checks: {
          quan: { solid: true, real: "Đúng rồi bạn. Mình đăng trong nhóm lớp từ sáng, bạn kéo lên là thấy.", fake: "Mình không nhắn tin đó. Từ hôm qua mình không vào được tài khoản." },
          portal: { solid: true, real: "Khoa Ngoại ngữ: đăng ký thi chứng chỉ, lệ phí 1.000.000đ, đăng ký theo lớp.", fake: "Kỳ thi chứng chỉ đầu ra: chưa mở đăng ký." },
          school: { solid: true, real: "Đúng em, đợt này đăng ký theo lớp, lệ phí 1 triệu.", fake: "Đợt thi chưa mở đăng ký em nhé. Em đừng chuyển tiền cho ai." },
          khang: { real: "Tui thi rồi, lệ phí cũng cỡ đó", fake: "Tui thi rồi, lệ phí cũng cỡ đó" },
        },
        post: [["quan", "Chiều nay đá bóng lúc 17 giờ 30, bạn nào đi thì báo mình."], ["quan", "Mình đổi điện thoại, bạn nào nhắn mà chưa thấy trả lời thì thông cảm nhé."]],
        warn: "Cảm ơn bạn. Mình nhờ thầy chủ nhiệm báo cả lớp ngay.",
        paid: "Mình đã thêm tên bạn. Cảm ơn bạn.",
        refused: "Vậy mình để trống tên bạn nhé.",
        news: {
          real: ["Bạn có tên trong danh sách thi. Quân gửi biên nhận cho cả lớp.", "Bạn lỡ đợt đăng ký chung, Quân phải làm lại danh sách và bị khoa nhắc."],
          fake: ["Quân lấy lại được tài khoản: \"Ai đã chuyển tiền thì báo mình.\" Có tên bạn.", "Tài khoản của Quân bị chiếm hai ngày. Bạn không mất gì."],
        },
        clues: {
          real: ["Quân luôn đăng ở nhóm lớp trước rồi mới nhắn riêng."],
          fake: ["\"Chỉ còn hai suất\" là để bạn không kịp kiểm tra."],
        },
      },
      {
        from: "khang", person: "khang", kind: "victim",
        open: ["Ê phòng mình phải đóng phí quản lý với làm tạm trú cả năm, 1 triệu một người", "Tui gom nộp trước 17 giờ nay nha"],
        to: { ok: "TRAN DUY KHANG", odd: "PHUONG 7 THU PHI" },
        turns: {
          why: [
            "Phí gì mà tới 1 triệu lận?",
            ["Phí quản lý với giấy tạm trú cả năm á", "Bác chủ dán giấy ngoài cổng đó. Tui gom giùm bác cho lẹ"],
            "Phường gọi tui nói vậy á, nghe ghê lắm nên tui đóng luôn",
            "Có giấy báo gửi tới luôn á, ghi đúng số phòng mình",
          ],
          account: [
            "Đưa Khang hay đưa ai?",
            "Đưa tui, tui nộp cho bác luôn",
            "Chuyển thẳng cho người ta á. Tên nghe cũng giống cơ quan mà kkk",
            "Đưa tui, tui gom rồi chuyển theo số trong giấy",
          ],
          call: [
            "Khang đang ở đâu, mình gọi nha?",
            "Gọi đi, tui rảnh nè kkk",
            "Gọi đi, tui rảnh nè kkk",
            "Gọi đi, tui rảnh nè kkk",
          ],
          proof: [
            "Có giấy tờ gì không, cho mình coi với",
            { image: "Ảnh tờ giấy", caption: "Giấy viết tay dán ở cổng trọ, ghi số tiền từng phòng" },
            "Người ta gọi điện nói vậy chứ giấy tờ gì",
            { image: "Ảnh giấy báo", caption: "Giấy báo có quốc huy, đúng địa chỉ phòng trọ của bạn" },
          ],
        },
        later: [
          "Lẹ lẹ nha, tui ứng phần tui rồi á kkk",
          "Người ta nói trễ là phạt gấp đôi đó, ghê hông",
          "Tui chuyển phần tui rồi kkk. Còn mỗi ní thôi á",
        ],
        checks: {
          landlord: { solid: true, real: "Ừ đúng rồi con, phí quản lý cả năm đó, bác dán ở cổng rồi. Khang nó gom giùm bác", fake: "Bác có thu gì đâu con. Tạm trú bác làm cho tụi con từ đầu năm rồi mà" },
          khang: { real: "Bác chủ dán giấy ngoài cổng kìa, ní không thấy hả", fake: "Có số lạ nhắn tui, xưng cán bộ phường. Nghe cũng ghê nên tui đóng luôn" },
          quan: { real: "Mình ở nhà nên không rõ. Bạn hỏi chủ trọ thử nhé.", fake: "Mình ở nhà nên không rõ. Bạn hỏi chủ trọ thử nhé." },
        },
        post: [["khang", "Tháng này đóng đủ thứ tiền luôn á trời kkk"], ["khang", "Tháng này đóng đủ thứ tiền luôn á trời kkk"]],
        warn: "Trời, tui chuyển phần tui rồi... Để tui nói mấy phòng kia đừng đóng",
        paid: "Ok đủ rồi, tui nộp luôn nha kkk",
        refused: "Vậy ní tự nộp nha, tui không gánh nổi đâu",
        news: {
          real: ["Khang nộp đủ cho bác chủ trọ, đem biên lai về dán tủ lạnh.", "Khang phải ứng luôn phần của bạn cho bác chủ trọ. Phòng trọ hôm đó im re."],
          fake: ["Bác chủ trọ nói không thu khoản nào. Bạn và Khang cùng mất tiền.", "Khang mất 1 triệu vì tin \"cán bộ phường\" nhắn tin."],
        },
        clues: {
          real: ["Giấy dán ở cổng và bác chủ trọ đều khớp."],
          fake: ["Khang đáng tin, nhưng Khang cũng chỉ nghe từ một số lạ."],
        },
      },
    ],
  },

  // ---------- Khuôn 5. Việc làm thêm quá ngon (đánh vào lòng tham) ----------
  // trial: buổi đầu trả 100 nghìn thật ở mọi bản. Bản giả tuần sau mới đòi cọc.
  viec: {
    ask: 1500000,
    help: "Chuyển tiền cọc",
    trial: 100000,
    variants: [
      {
        from: "khang", person: "khang", kind: "victim",
        open: ["Chỗ bạn tui cần người nhập liệu ở nhà, 100k một buổi, tui giới thiệu ní nha"],
        to: { ok: "LE QUOC DAT", odd: "LE QUOC DAT" },
        turns: {
          why: [
            "Nhập liệu là làm gì vậy Khang?",
            "Gõ đơn hàng vô máy á, hai tiếng là xong. Bạn tui làm quản lý bên đó",
            "Thì bấm bấm mấy cái đơn thôi, tui cũng hông rõ nữa kkk",
            ["Gõ đơn hàng cho công ty, có hợp đồng luôn á", "Mà tui chưa gặp ai, toàn nhắn trong nhóm"],
          ],
          account: [
            "Cọc cho ai vậy?",
            "Anh quản lý bên đó á",
            "Anh quản lý bên đó á",
            "Anh quản lý bên đó á",
          ],
          call: [
            "Gọi mình nói rõ coi",
            "Gọi đi, tui rảnh nè kkk",
            "Gọi đi, tui rảnh nè kkk",
            "Gọi đi, tui rảnh nè kkk",
          ],
          proof: [
            "Khang lãnh tiền thiệt chưa? Cho mình coi",
            { image: "Ảnh chuyển khoản", caption: "Ba lần nhận 100.000đ, tên người gửi là tên công ty" },
            { image: "Ảnh nhóm chat", caption: "Toàn ảnh khoe tiền, không ai nói làm việc gì" },
            { image: "Ảnh hợp đồng", caption: "Hợp đồng có tên công ty thật, người ký tên lạ" },
          ],
          coc: [
            "Ủa, đi làm mà sao phải đóng tiền trước?",
            "",
            "Tui cũng hỏi vậy á. Họ nói ai cũng đóng hết",
            "Họ nói để giữ chỗ gói lương cao. Có ghi trong hợp đồng á",
          ],
        },
        later: [
          "Từ từ cũng được, mà bên đó đang thiếu người",
          "Từ từ cũng được, mà nhóm người ta khoe lãnh lương quá trời kìa kkk",
          "Từ từ cũng được. Có hợp đồng đàng hoàng nha, không phải dỏm đâu",
        ],
        trialReply: "Buổi đầu xong rồi đó, 100k về ví luôn kkk",
        deposit: "Ê, giờ cọc 1 triệu rưỡi là mở khóa gói lương cao á. Tui cọc rồi, mai rút lại được liền",
        checks: {
          khang: { solid: true, real: "Tui làm ba buổi rồi, rút đủ hết. Có cọc kiếc gì đâu", fake: "Tui rút được đúng 100k bữa đầu à. Giờ họ kêu cọc 1 triệu rưỡi mới cho rút tiếp... tui lỡ cọc rồi" },
          company: { solid: true, real: "Dạ bên em có tuyển nhập liệu theo buổi, trả trong ngày và không thu cọc ạ", fake: "Bên em không tuyển nhập liệu tại nhà ạ. Có người đang mượn tên công ty để thu tiền cọc" },
          vy: { real: "Chị không biết chỗ đó. Việc nào bắt đóng tiền trước thì em đừng làm.", fake: "Chị không biết chỗ đó. Việc nào bắt đóng tiền trước thì em đừng làm." },
        },
        post: [["khang", "Có việc làm thêm rồi nha, sắp giàu kkk"], ["khang", "Có việc làm thêm rồi nha, sắp giàu kkk"]],
        warn: "Trời đất... tui cũng thấy kỳ mà ngại nói. Để tui dừng, khỏi cọc thêm",
        paid: "Họ báo nhận rồi đó, mai rút nha kkk",
        refused: "Ờ, vậy thôi, tui nói vậy thôi à",
        news: {
          real: ["Chỗ nhập liệu trả tiền đúng hẹn. Khang nở mũi với bạn mình.", "Khang lỡ hứa có người làm. Khang mất mặt với bạn mình."],
          fake: ["Nhóm chat biến mất. Tiền cọc của bạn mất, tiền của Khang cũng vậy.", "Nhóm chat biến mất, kéo theo tiền cọc của Khang."],
        },
        clues: {
          real: ["Việc thật trả đủ và không đòi cọc."],
          fake: ["Trả trước một ít rồi đòi cọc nhiều hơn.", "Đúng là Khang thật, nhưng Khang cũng đang bị lừa."],
        },
      },
      {
        from: "linh", person: "linh", kind: "victim",
        open: ["Ê", "Có chỗ tuyển người đánh giá sản phẩm online nè, 100k một buổi, tao giới thiệu mày nha"],
        to: { ok: "MAI THI HONG", odd: "MAI THI HONG" },
        turns: {
          why: [
            "Đánh giá sản phẩm là làm gì?",
            "Uống thử trà rồi viết nhận xét. Tao uống hai tuần nay, mất ngủ luôn",
            "Bấm năm sao rồi chụp hình gửi lên app là có tiền, dễ ẹc",
            "Viết nhận xét trên trang của người ta. Tao chưa gặp ai ngoài đời, toàn nhắn trong nhóm",
          ],
          account: [
            "Nạp cho ai?",
            "Chị quản lý bên đó. Tao biết có cái tên à",
            "Chị quản lý bên đó. Tao biết có cái tên à",
            "Chị quản lý bên đó. Tao biết có cái tên à",
          ],
          call: [
            "Gọi tao kể rõ coi",
            "Gọi đi, tao nghe nè",
            "Gọi đi, tao nghe nè",
            "Gọi đi, tao nghe nè",
          ],
          proof: [
            "Mày lãnh tiền thiệt chưa? Đưa tao coi",
            { image: "Ảnh lịch làm", caption: "Lịch chia buổi, có tên cửa hàng và tên Linh" },
            { image: "Ảnh nhóm chat", caption: "Người lạ khoe rút 5 triệu một ngày" },
            { image: "Ảnh ví", caption: "Số dư của Linh 2.300.000đ, nút Rút tiền màu xám" },
          ],
          coc: [
            "Làm công mà phải nạp tiền là sao?",
            "",
            "Thì nạp cho lên hạng. Cả nhóm nạp hết rồi",
            "Nó nói nạp xong rút lại được. Tao cũng thấy hơi kỳ",
          ],
        },
        later: [
          "Coi đi rồi nói tao, tao phải báo người ta",
          "Lẹ đi mày, người ta nói còn vài chỗ à",
          "Tao cũng nghi mà rút được tiền thiệt đó",
        ],
        trialReply: "Thấy chưa, 100k vô liền nha mày",
        deposit: "Ê giờ nạp 1 triệu rưỡi là lên hạng, mỗi buổi 400k luôn. Tao nạp rồi nè, lẹ đi mày",
        checks: {
          linh: { solid: true, real: "Tao làm hai tuần rồi, trả đủ. Không ai bắt nạp gì hết", fake: "Tao rút được lần đầu à. Giờ nó báo phải nạp thêm mới rút được... tao hơi rén" },
          company: { solid: true, real: "Dạ cửa hàng có thuê người viết đánh giá sau khi dùng thử, trả theo buổi ạ", fake: "Cửa hàng không tuyển qua nhóm chat và không thu tiền nạp ạ" },
          khang: { real: "Nghe ngon mà, tui cũng muốn làm kkk", fake: "Nghe ngon mà, tui cũng muốn làm kkk" },
        },
        post: [["linh", "Cuối cùng cũng tự mua được đôi giày."], ["linh", "Sắp tự mua được đôi giày rồi, ráng thêm vài buổi."]],
        warn: "Ừ... tao cũng thấy sai sai mà tiếc tiền. Cảm ơn mày nha",
        paid: "Ok nó báo lên hạng rồi đó",
        refused: "Ừ thôi, để tao hỏi đứa khác",
        news: {
          real: ["Cửa hàng trả lương đều. Linh rủ bạn đi ăn bánh tráng.", "Linh lỡ hứa với cửa hàng, giờ phải xin lỗi người ta."],
          fake: ["Trang web không mở được nữa. Bạn và Linh cùng mất tiền nạp.", "Trang web không mở được nữa. Linh mất tiền nạp."],
        },
        clues: {
          real: ["Có tên cửa hàng thật, không ai bắt nạp tiền."],
          fake: ["Số dư trên màn hình không phải tiền, nếu không rút ra được."],
        },
      },
      {
        from: "vy", person: "vy", kind: "impostor",
        open: ["Em, chỗ quen của chị cần người trực tin nhắn buổi tối, 100 nghìn một buổi. Chị giới thiệu em nhé."],
        to: { ok: "DO THANH BINH", odd: "DO THANH BINH" },
        turns: {
          why: [
            "Dạ việc đó làm gì vậy chị?",
            "Trả lời khách cho tiệm của người quen chị, từ 19 giờ tới 22 giờ.",
            "Việc nhẹ thôi bạn, ngồi nhà cũng có tiền 😍",
            "Trực tin nhắn. Chi tiết bên đó nói với em sau.",
          ],
          account: [
            "Dạ cọc cho ai vậy chị?",
            "Người quen của chị.",
            "Bạn mình đó, uy tín lắm 😍",
            "Người quen của chị.",
          ],
          call: [
            "Em gọi chị hỏi thêm được không?",
            "Được. Em gọi đi.",
            "Mic mình hư rồi bạn ơi, nhắn tin thôi nha",
            "Chị đang đứng quầy, khách đông, không nghe máy được.",
          ],
          proof: [
            "Chỗ đó tên gì vậy chị?",
            { image: "Ảnh danh thiếp", caption: "Danh thiếp quản lý, có địa chỉ cửa hàng" },
            "Vào làm rồi bạn sẽ biết nhé 😍",
            { image: "Ảnh bảng phân ca", caption: "Bảng phân ca có tên bạn, không có tên cửa hàng" },
          ],
          coc: [
            "Em tưởng đi làm là được trả tiền chứ chị?",
            "",
            "Cọc cho chắc thôi bạn, ai cũng vậy mà 😍",
            "Chỗ nào cũng vậy. Nghỉ thì họ hoàn lại.",
          ],
        },
        later: [
          "Mai em trả lời chị cũng được.",
          "Bạn quyết nhanh nhé, nhiều người xin lắm 😍",
          "Chị đã nói tốt về em với bên đó rồi.",
        ],
        trialReply: "Tốt. Buổi đầu 100 nghìn đã trả em.",
        deposit: "Em làm tốt. Bên đó cần em cọc 1 triệu rưỡi giữ tài khoản làm việc, nghỉ thì hoàn lại.",
        checks: {
          vy: { solid: true, real: "Đúng, chị giới thiệu. Chỗ đó trả đủ, không thu tiền gì của em.", fake: "Chị không giới thiệu việc gì cả. Tài khoản chị bị người khác dùng từ đầu tuần." },
          work: { solid: true, real: "Hai bạn trong nhóm từng làm chỗ đó, nói trả đủ và không thu cọc.", fake: "Hôm qua chị Trúc dán giấy ở chỗ làm: tài khoản của chị bị chiếm, đừng tin tin nhắn." },
          khang: { real: "Chị Trúc giới thiệu thì chắc ổn á", fake: "Chị Trúc giới thiệu thì chắc ổn á" },
        },
        post: [["vy", "Nhóm mình đang đủ người. Cảm ơn các em."], ["vy", "Chị sẽ ít xem tin nhắn trong tuần này."]],
        warn: "Cảm ơn em. Chị đổi mật khẩu và dán thông báo rồi.",
        paid: "Bên đó nhận rồi. Cảm ơn em.",
        refused: "Vậy để chị báo lại bên đó.",
        news: {
          real: ["Chỗ trực tin nhắn trả đủ. Chị Trúc nói bạn làm việc có trách nhiệm.", "Chị Trúc đã lỡ nói tốt về bạn, giờ phải xin lỗi người quen."],
          fake: ["Chị Trúc nói chưa từng giới thiệu việc này. Tiền cọc không ai hoàn lại.", "Kẻ dùng tài khoản của chị Trúc đã nhắn cả nhóm. Bạn không mất gì."],
        },
        clues: {
          real: ["Người trong nhóm từng làm chỗ đó và được trả đủ."],
          fake: ["Đi làm là để nhận tiền. Bắt đưa tiền trước là lạ."],
        },
      },
    ],
  },
};

if (typeof module !== "undefined") module.exports = TEMPLATES;
