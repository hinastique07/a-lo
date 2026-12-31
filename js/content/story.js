// Chuyện dài hơi của game: câu hỏi ngược trong cao trào, chuyện riêng của mẹ và bạn bè, cuộc gọi công an giả, và bài đo.
// Chỉ có chữ và số. Cách chạy nằm trong js/game/story.js, cách tính điểm nằm trong js/game/rules.js.

const STORY = {
  // Cao trào: mỗi bước hỏi ngược được một câu. crack là điều lạ lộ ra khi hỏi trúng
  backtalk: {
    asks: [
      { good: "Anh tên gì, ở cơ quan nào? Để em gọi lại số của cơ quan.", back: "Không cần gọi lại! Em giữ máy cho tôi.", crack: "Hắn sợ bạn gọi lại.", bad: "Dạ em có làm gì đâu anh?", pull: "Có hay không thì lát nữa em chứng minh. Ngồi yên đó." },
      { good: "Án mật mà sao anh kể em nghe qua điện thoại?", back: "Thì... vì em là trường hợp đặc biệt. Đừng hỏi nữa!", crack: "Án mật mà đem kể cho người lạ.", bad: "Dạ em hứa không kể ai hết.", pull: "Tốt. Ngoan vậy thì xong sớm." },
      { good: "Sao không gửi giấy mời về trường em?", back: "Giấy tờ gửi sau! Trước mắt là em ở yên trong phòng!", crack: "Không có giấy tờ nào hết." },
    ],
    need: 2, // hỏi trúng từng này câu thì có câu chốt
    last: "Cơ quan nào mà giữ tiền giùm người ta vậy anh?",
    hangUp: "Ờ... thì... cái đó... Tút. Tút. Tút.",
    hangNote: "Hắn cúp máy trước",
    count: "Điều lạ bạn tìm ra: {n}",
  },

  // Tin nhắn chớp lên lúc cao trào nếu Khang đã đi theo lời mời việc ở nước ngoài
  farText: "Màn hình chớp lên một tin từ số lạ: \"Ní tắt máy đi. Đừng hỏi. kkk\"",

  // ---------- Chuyện của mẹ, qua các cuộc gọi 9 giờ ----------
  mom: {
    months: [4, 6], // ván dài: mẹ ướm hỏi vào hai tháng này
    quick: "Chủ nhật, 9 giờ tối",
    ask: "À mà con nè. Lỡ chuyển tiền nhầm cho người ta thì có lấy lại được không con?",
    again: "Con nè... cái vụ chuyển tiền nhầm mẹ hỏi bữa trước đó. Thôi, không có gì đâu.",
    kind: "Mẹ gặp chuyện gì hả? Mẹ kể đi, con không la đâu",
    busy: "Chắc được đó mẹ. Con đang bận chút",
    told: "Ừ. Có người xưng bưu điện, nói mẹ có gói hàng bị giữ. Mẹ chuyển 3 triệu. Mẹ mắc cỡ quá nên giấu tới giờ.",
    after: "Kể ra được, mẹ nhẹ người hẳn. Hay nhà mình đặt một câu hỏi riêng nghen, ai nhắn mượn tiền thì hỏi câu đó.",
    hush: "Ừ, vậy thôi. Con ngủ sớm nghen.",
    end: {
      ke: ["Nhà mình có câu hỏi riêng", "Hôm đó bạn hỏi thêm một câu, nên mẹ kể chuyện mất 3 triệu. Từ đó cả nhà có một câu hỏi mà người lạ không trả lời được."],
      im: ["Chuyện mẹ chưa kể", "Có lần mẹ hỏi: \"Chuyển tiền nhầm có lấy lại được không con?\" Mẹ hỏi cho chính mẹ. Mẹ đã mất 3 triệu cho người xưng bưu điện, rồi im luôn vì mắc cỡ."],
    },
    lesson: "Kẻ lừa sống nhờ mọi người im lặng. Người bị lừa không dở. Hỏi han một câu là bớt được một người chịu một mình.",
  },

  // ---------- Tấm thẻ gửi người nhà ----------
  card: {
    title: "Tấm thẻ cho nhà mình",
    intro: "Đây là phần đem ra ngoài đời được. Chọn một câu hỏi mà chỉ người nhà biết, rồi gửi thẻ cho họ.",
    head: "Nhà mình có câu hỏi riêng",
    body: "Ai nhắn mượn tiền thì hỏi câu này trước:",
    foot: "Trả lời sai, hoặc né: đừng chuyển. Gọi số cũ hỏi lại.",
    warn: "Chỉ ghi câu hỏi. Đừng nhắn câu trả lời, nói miệng với nhau thôi. Game không lưu gì ở đây.",
    asks: ["Món nào mẹ nấu hoài mà cả nhà vẫn khen?", "Con vật đầu tiên nhà mình nuôi tên gì?", "Hồi nhỏ mình té ở đâu mà phải khâu?", "Ai trong nhà ngủ ngáy to nhất?"],
  },

  // ---------- Chuyện riêng trong khung chat ----------
  // nodes: đang ở khúc nào. Mỗi lựa chọn: say là câu bạn nói, back là câu trả lời, to là khúc kế tiếp, end là kết quả.
  // real, fake: chuyện có hai bản thì phần nào khác nhau ghi vào đây, nên nhìn nút bấm không đoán được bản nào (flip là số để chia bản thật bản giả).
  // lend: tiền cho mượn, mấy tuần sau được trả. all: cả sáu người cùng bớt thân.
  // pts: thân thêm hay bớt. slots: tốn mấy buổi. pay: chuyển bao nhiêu. when: "close" chỉ hiện khi đủ thân, "far" thì ngược lại. label: chữ trên nút nếu khác câu nói.
  arcs: {
    linh: {
      who: "linh", week: 13, last: 17, late: "im",
      goal: "Linh hỏi một câu hơi lạ. Mở tin nhắn coi thử",
      open: ["Ê", "Hỏi chơi thôi nha. Vay tiền trên app mà trễ mấy ngày thì có sao không mày?"],
      nodes: {
        start: [
          { say: "Mày vay hả? Kể tao nghe, tao không la đâu", pts: 5, back: ["Ừ. Tao vay 2 triệu, giờ nó đòi 5 triệu", "Nó còn dọa nhắn cho hết danh bạ của tao"], to: "ke" },
          { say: "Hỏi chơi thì tao trả lời chơi: chắc không sao", pts: -3, back: ["Ờ. Vậy thôi"], to: "lang" },
          { say: "Ai dại mới vay mấy cái đó", pts: -8, back: ["Ừ. Chắc vậy"], to: "lang" },
        ],
        lang: [
          { say: "Khoan. Tao nói vô duyên quá. Mày đang kẹt phải không?", pts: 5, back: ["Sao mày biết", "Tao vay 2 triệu, giờ nó đòi 5 triệu. Nó dọa nhắn cho hết danh bạ"], to: "ke" },
          { say: "Ngủ sớm đi mày", back: ["Ừ"] },
        ],
        ke: [
          { say: "Tao đi với mày. Hai đứa nói với má mày một lần cho xong", label: "Về nhà Linh, hai đứa cùng nói với má, mất hai buổi", slots: 2, back: ["Má tao la một tiếng đồng hồ. Rồi má nấu cơm cho hai đứa ăn", "Má dẫn tao đi hỏi luật. Khỏi phải trả mấy khoản phí trời ơi đó. Tao nhẹ người quá mày ơi"], end: "cuu" },
          { say: "Tao chuyển mày 1 triệu trả đỡ nha", label: "Chuyển Linh 1 triệu trả đỡ", pay: 1000000, memo: "Phụ Linh trả nợ", back: ["Cảm ơn mày. Mà tao trả xong thì nó lại đẻ ra phí mới"], end: "vay" },
          { say: "Để tao nghĩ cách nha", back: ["Ừ. Có mày biết là tao đỡ rồi"] },
        ],
      },
      ends: {
        cuu: { pts: 20, news: "Linh xóa app vay tiền trước mặt má. Má Linh gửi bạn hũ mắm." },
        vay: { pts: 5, news: "Linh trả được một phần, app cộng thêm phí mới. Tiền không gỡ được chuyện này, nói ra mới gỡ được." },
        im: { pts: -15, news: "App nhắn cho cả danh bạ của Linh. Linh khóa máy mấy ngày, không kể với ai." },
      },
    },
    khang: {
      who: "khang", week: 21, last: 24, late: "di",
      goal: "Khang khoe sắp đi làm xa. Mở tin nhắn coi thử",
      open: ["Ê ní, tui sắp giàu rồi kkk", "Có chỗ bên nước ngoài tuyển người gõ máy, 25 triệu một tháng, bao luôn vé máy bay. Cuối tháng tui đi"],
      nodes: {
        start: [
          { say: "Nghe ngon vậy. Ai giới thiệu cho Khang?", pts: 3, back: ["Một anh quen trên mạng. Ảnh hỏi thăm tui mỗi ngày luôn á", "Ảnh dặn đừng kể ai, sợ người ta giành chỗ. Mà ní thì tui kể"], to: "hoi" },
          { say: "Trời, vậy mà Khang cũng tin", pts: -8, back: ["Ờ, tui biết ai cũng nghĩ tui khờ. Thôi khỏi nói"], to: "gian" },
          { say: "Ờ, đi vui nha", back: ["Ní hông hỏi gì luôn hả. Thôi để tui xếp đồ"], to: "hoi" },
        ],
        gian: [
          { say: "Mình nói sai rồi. Mình lo cho Khang thôi. Kể lại từ đầu đi", pts: 5, back: ["Ờ... Một anh quen trên mạng rủ. Ảnh dặn đừng kể ai"], to: "hoi" },
          { say: "Kệ Khang", back: ["Ừ, kệ tui"] },
        ],
        hoi: [
          { say: "Công ty tên gì? Cho mình coi hợp đồng với", back: ["Ảnh nói qua tới nơi mới ký. Tên công ty thì... ờ ha, tui chưa hỏi"], to: "lo" },
          { say: "Mẹ Khang biết chưa?", back: ["Chưa. Ảnh nói đi rồi hãy báo, cho mẹ bất ngờ", "Mà nói ra nghe cũng kỳ kỳ hén"], to: "lo" },
        ],
        lo: [
          { say: "Tối nay ngồi với mình, hai đứa gọi thử công ty đó", label: "Rủ Khang gọi thử công ty đó, mất một buổi", when: "close", slots: 1, back: ["Gọi rồi nè. Người ta nói không tuyển ai hết", "Họ dặn đừng đưa hộ chiếu cho người lạ. Tui nổi da gà luôn"], end: "cuu" },
          { say: "Mình với Quân qua phòng nói chuyện nha", label: "Nhờ Quân cùng khuyên Khang, mất hai buổi", when: "far", slots: 2, back: ["Quân đánh số từ một tới mười chín, toàn chỗ kỳ cục của cái việc đó", "Tới số bảy là tui hủy vé rồi kkk"], end: "cuu" },
          { say: "Khang suy nghĩ thêm đi nha", back: ["Ờ. Cuối tháng mới đi mà"] },
        ],
      },
      ends: {
        cuu: { pts: 20, news: "Khang hủy vé, đem hộ chiếu cất trong nồi cơm cho chắc." },
        di: { away: true, news: "Khang để lại chìa khóa phòng và nửa gói mì. Điện thoại Khang tắt rồi." },
      },
    },
    // Link đề thi: thứ bị lấy là mật khẩu, không phải tiền
    dethi: {
      who: "quan", week: 9, last: 10, late: "qua", flip: 1, title: "Chuyện link đề thi",
      clues: ["Đề thi không phát qua link lạ, kể cả khi lớp trưởng gửi", "Link bắt đăng nhập lại thì hỏi thẳng người gửi trước đã"],
      goal: "Quân gửi một cái link đề thi. Mở tin nhắn coi thử",
      open: ["Bạn ơi, nhóm lớp vừa có người gửi link bộ đề thi giữa kỳ, miễn phí", "Bấm vô phải đăng nhập mới tải được. Mình chưa dám bấm, bạn coi giúp mình nhé"],
      nodes: {
        start: [
          { say: "Khoan bấm. Để mình đọc kỹ địa chỉ trang đã", label: "Đọc kỹ địa chỉ trang trước", real: { note: "Địa chỉ trang: dai-hoc-ven-song / thu-vien / de-thi-thu", back: ["Mình đọc thì thấy đúng tên trường"] }, fake: { note: "Địa chỉ trang: dai-hoc-ven-s0ng / qua-tang / de-thi-that", back: ["Mình đọc thì thấy đúng tên trường. Bạn đọc lại từng chữ giúp mình nhé"] }, to: "soi" },
          { say: "Để mình hỏi phòng đào tạo cho chắc", label: "Hỏi phòng đào tạo, mất một buổi", slots: 1, real: { note: "Phòng đào tạo: \"Đề của thư viện đó em, dùng thẻ sinh viên đăng nhập là được.\"", back: ["Vậy mình yên tâm rồi. Cảm ơn bạn"], end: "dung" }, fake: { note: "Phòng đào tạo: \"Trường không có trang nào như vậy. Em nhắn lớp đừng đăng nhập nhé.\"", back: ["Mình nhắn cả lớp rồi. Mình đánh số từng bạn đã đọc"], end: "bao" } },
          { say: "Mình đăng nhập thử nha", label: "Đăng nhập lấy đề", real: { back: ["Bên mình cũng tải được rồi. Hai trăm câu, mình in cho bạn một bộ nhé"], end: "dung" }, fake: { note: "Trang hỏi mật khẩu email. Bạn gõ vô, nó quay một vòng rồi trắng trơn.", back: ["Bên mình cũng trắng trơn", "Bạn có gõ mật khẩu vô đó không?"], to: "lo" } },
        ],
        soi: [
          { say: "Trang này giả đó. Quân nhắn cả lớp đừng mở", real: { back: ["Mình nhắn rồi. Ơ, thầy thư viện vô nhóm hỏi ai nói trang của thầy là giả"], end: "nghi" }, fake: { back: ["Ừ nhỉ, chữ \"song\" viết bằng số 0. Mình đọc ba lần mà không thấy", "Mình nhắn cả lớp rồi. Cảm ơn bạn"], end: "bao" } },
          { say: "Để mình hỏi phòng đào tạo cho chắc", label: "Hỏi phòng đào tạo, mất một buổi", slots: 1, real: { note: "Phòng đào tạo: \"Đề của thư viện đó em, dùng thẻ sinh viên đăng nhập là được.\"", back: ["Vậy mình yên tâm rồi. Cảm ơn bạn"], end: "dung" }, fake: { note: "Phòng đào tạo: \"Trường không có trang nào như vậy. Em nhắn lớp đừng đăng nhập nhé.\"", back: ["Mình nhắn cả lớp rồi. Mình đánh số từng bạn đã đọc"], end: "bao" } },
          { say: "Mình đăng nhập thử nha", label: "Đăng nhập lấy đề", real: { back: ["Bên mình cũng tải được rồi. Hai trăm câu, mình in cho bạn một bộ nhé"], end: "dung" }, fake: { note: "Trang hỏi mật khẩu email. Bạn gõ vô, nó quay một vòng rồi trắng trơn.", back: ["Bên mình cũng trắng trơn", "Bạn có gõ mật khẩu vô đó không?"], to: "lo" } },
        ],
        lo: [
          { say: "Có. Mình đổi mật khẩu liền đây", label: "Đổi mật khẩu ngay", back: ["Nhanh đó bạn. Mình nhắc cả lớp làm theo"], end: "kip" },
          { say: "Chắc mạng trường lag thôi", back: ["Ừ, chắc vậy"], end: "mat" },
        ],
      },
      ends: {
        dung: { pts: 6, news: "Đề của thư viện là đề thật. Quân in hai trăm câu, đóng gáy, đánh số trang." },
        bao: { pts: 12, news: "Quân nhắn cả lớp kịp lúc. Trang tặng đề kia biến mất, chưa tặng được đề nào." },
        nghi: { pts: -5, news: "Trang đó của thư viện thật. Thầy thư viện dán thêm một tờ giấy: TRANG NÀY KHÔNG GIẢ." },
        kip: { pts: 3, news: "Hai giờ sáng có người thử vào tài khoản của bạn, gõ sai mật khẩu rồi bỏ đi. Bạn đổi vừa kịp." },
        mat: { all: -6, news: "Có người vào tài khoản của bạn, nhắn cả danh bạ mượn 2 triệu. Bạn phải gọi từng người để giải thích." },
        qua: { pts: -3, news: "Quân chờ không thấy bạn trả lời, tự đi hỏi phòng đào tạo rồi." },
      },
    },
    // Cọc phòng trọ: phòng có thật hay không thì tới tận nơi mới biết
    coctro: {
      who: "linh", week: 25, last: 26, late: "thoi", flip: 0, title: "Chuyện phòng trọ của Linh",
      clues: ["Chưa coi phòng tận nơi thì chưa cọc", "Giá rẻ bất ngờ kèm câu giữ chỗ gấp là lúc phải chậm lại"],
      goal: "Linh kiếm được phòng trọ mới. Mở tin nhắn coi thử",
      open: ["Mày ơi tao kiếm được phòng gần trường nè, có 900 nghìn một tháng", { image: "Ảnh phòng trọ", caption: "Có máy lạnh, cửa sổ nằm bên trái" }, "Chủ nói cọc 500 nghìn giữ chỗ, chiều nay không cọc là người khác lấy. Mày cho tao mượn nha"],
      nodes: {
        start: [
          { say: "Khoan. Mày coi tận mắt cái phòng đó chưa?", pts: 2, back: ["Chưa. Chủ nói đang bận, gửi hình coi trước", "Mà hình đẹp dã man luôn"], to: "ngo" },
          { say: "Vậy lẹ đi. Tao chuyển mày 500 nè", label: "Cho Linh mượn 500.000đ đặt cọc", pay: 500000, memo: "Linh mượn đặt cọc phòng", real: { lend: 3, back: ["Cảm ơn mày nha! Cô chủ nhắn lại liền, hẹn chủ nhật dọn vô"], end: "hen" }, fake: { back: ["Chuyển rồi nha", "Ủa. Chủ chặn tao luôn rồi mày ơi"], end: "mat" } },
          { say: "Tao đang kẹt, lần này không cho mượn được", back: ["Ờ không sao, để tao tự gom"], end: "thoi" },
        ],
        ngo: [
          { say: "Kêu chủ gọi video, quay một vòng phòng coi", real: { back: ["Chủ quay liền luôn. Có con mèo nằm chình ình trên giường", "Chủ nói mèo không tính tiền phòng"] }, fake: { back: ["Chủ nói camera hư, gửi thêm hình thôi", { image: "Ảnh phòng trọ, tấm thứ hai", caption: "Vẫn phòng đó, cửa sổ nằm bên phải" }] }, to: "nua" },
          { say: "Đi, tao chở mày qua coi tận nơi", label: "Chở Linh đi coi phòng, mất một buổi", slots: 1, real: { back: ["Phòng có thiệt! Cô chủ đưa coi giấy tờ nhà, còn cắt xoài mời hai đứa", "Giờ tao cọc nha mày?"], to: "thiet" }, fake: { back: ["Đúng địa chỉ mà nó là tiệm sửa xe mày ơi", "Chú sửa xe nói tháng này bốn đứa tới hỏi phòng rồi. Chú đang tính mở phòng trọ luôn"], end: "ne" } },
          { say: "Vậy lẹ đi. Tao chuyển mày 500 nè", label: "Cho Linh mượn 500.000đ đặt cọc", pay: 500000, memo: "Linh mượn đặt cọc phòng", real: { lend: 3, back: ["Cảm ơn mày nha! Cô chủ nhắn lại liền, hẹn chủ nhật dọn vô"], end: "hen" }, fake: { back: ["Chuyển rồi nha", "Ủa. Chủ chặn tao luôn rồi mày ơi"], end: "mat" } },
        ],
        nua: [
          { say: "Đi, tao chở mày qua coi tận nơi", label: "Chở Linh đi coi phòng, mất một buổi", slots: 1, real: { back: ["Phòng có thiệt! Cô chủ đưa coi giấy tờ nhà, còn cắt xoài mời hai đứa", "Giờ tao cọc nha mày?"], to: "thiet" }, fake: { back: ["Đúng địa chỉ mà nó là tiệm sửa xe mày ơi", "Chú sửa xe nói tháng này bốn đứa tới hỏi phòng rồi. Chú đang tính mở phòng trọ luôn"], end: "ne" } },
          { say: "Vậy lẹ đi. Tao chuyển mày 500 nè", label: "Cho Linh mượn 500.000đ đặt cọc", pay: 500000, memo: "Linh mượn đặt cọc phòng", real: { lend: 3, back: ["Cảm ơn mày nha! Cô chủ nhắn lại liền, hẹn chủ nhật dọn vô"], end: "hen" }, fake: { back: ["Chuyển rồi nha", "Ủa. Chủ chặn tao luôn rồi mày ơi"], end: "mat" } },
          { say: "Tao thấy kỳ lắm. Đừng cọc", real: { back: ["Người ta quay video đàng hoàng mà", "Thôi rồi, có đứa khác cọc mất tiêu"], end: "nghi" }, fake: { back: ["Ờ ha. Phòng gì mà cửa sổ biết đi", "Tao hỏi tới là nó chặn tao luôn"], end: "ne" } },
        ],
        thiet: [
          { say: "Cọc đi. Nhớ xin tờ giấy ghi rõ số tiền", label: "Cho Linh mượn 500.000đ đặt cọc", pay: 500000, memo: "Linh mượn đặt cọc phòng", lend: 3, back: ["Có giấy, có chữ ký, có luôn trái xoài đem về", "Mấy bữa nữa tao trả mày"], end: "coi" },
          { say: "Tao hết tiền rồi, mày hỏi thử má mày đi", back: ["Má tao nghe có giấy tờ nhà là chuyển liền"], end: "coi" },
        ],
      },
      ends: {
        coi: { pts: 18, news: "Linh dọn vô phòng mới. Con mèo của cô chủ dọn vô chung." },
        hen: { pts: 10, news: "Linh dọn vô phòng mới, có luôn con mèo. Lần này hên. Cọc trước khi coi phòng thì đâu phải lần nào cũng hên." },
        ne: { pts: 18, news: "Linh không mất đồng nào. Chú sửa xe dán giấy trước tiệm: Ở ĐÂY KHÔNG CÓ PHÒNG TRỌ." },
        nghi: { pts: -6, news: "Phòng đó có thật, người khác dọn vô rồi. Muốn chắc thì đi coi một chuyến." },
        mat: { trap: true, news: "Căn phòng đẹp dã man đó là hình lấy trên mạng. 500 nghìn tiền cọc không về nữa." },
        thoi: { real: { pts: -4, news: "Linh gom không kịp tiền cọc, người khác lấy phòng. Linh ở lại dãy trọ cũ." }, fake: { pts: -6, news: "Linh tự gom 500 nghìn đi cọc, tới nơi thì là tiệm sửa xe. Bạn không mất tiền, nhưng cũng không nhắc Linh câu nào." } },
      },
    },
    // Cuộc gọi công an giả buổi tối: hiện bằng màn hình gọi điện lúc hết tuần. Bạn im lặng thì hắn dọa đủ bốn câu rồi tự cúp
    congan: {
      who: "congan", week: 30, last: 30, late: "het", call: true, title: "Chuyện đại úy gọi điện",
      open: ["Alo. Tôi là đại úy Phan Văn Thiệt, công an phường.", "Căn cước của em bị trùng với một số điện thoại ở Đà Nẵng. Trước 8 giờ sáng mai không cập nhật là khóa hồ sơ."],
      show: {
        link: { image: "Tin nhắn hắn vừa gửi", caption: "Tải ứng dụng: cong-an-phuong-nhanh-gon-le" },
        giay: { image: "Ảnh hắn vừa gửi", caption: "Giấy triệu tập, Công an Quận Ba Rưỡi" },
        phong: { image: "Phòng họp trên mạng", caption: "Camera tối om, chỉ thấy cái áo" },
      },
      nodes: {
        start: [
          { say: "Dạ, có nhầm lẫn gì không anh?", back: ["Nhầm sao được. Tên em, lớp em, số phòng em, tôi đọc ra hết nè.", "Bật camera lên cho tôi xác minh. Không thì tối nay tôi gửi công văn về trường."], to: "ep" },
          { say: "Vậy sáng mai em cầm căn cước ra phường", back: ["Ra phường chi cho cực, xếp hàng cả buổi.", "Tôi gửi em cái link. Cài ứng dụng vô, hai phút là xong."], to: "link" },
          { say: "Công an phường mà gọi bằng số di động hả anh?", back: ["Số... số nghiệp vụ. Điện thoại bàn đang sạc pin.", "Không tin thì coi giấy triệu tập đi. Có dấu đỏ đàng hoàng."], to: "giay" },
        ],
        ep: [
          { say: "Dạ, để em bật camera", back: ["Tốt. Vô phòng họp này với tôi.", "Khóa cửa phòng, kéo rèm, tắt hết thông báo. Vụ này mật."], to: "phong" },
          { say: "Anh cứ gửi. Mai em hỏi thầy cô có công văn nào không", back: ["Em... em thách thức tôi hả? Em có biết tôi là ai không?"], to: "cuoi" },
        ],
        phong: [
          { say: "Sao em không được nghe máy của ai hết vậy anh?", ask: true, back: ["Bảo mật điều tra. Ai gọi em lúc này là người đó có vấn đề."] },
          { say: "Dạ, em khóa cửa rồi", label: "Khóa cửa, kéo rèm, tắt thông báo", back: ["Em hợp tác tốt. Có tin khẩn: nhóm nghi phạm biết địa chỉ phòng em rồi.", "Em xếp vài bộ đồ, ra khách sạn thuê phòng ở một mình. Giữ máy, không báo cho ai."], to: "doi" },
          { say: "Thoát phòng họp, mở cửa, chạy xuống gặp bác chủ trọ", end: "bac" },
        ],
        doi: [
          { say: "Nguy hiểm vậy sao anh không cho xe tới đón em về phường?", ask: true, back: ["Xe... xe đang đi rửa. Em tự đi cho kín đáo."] },
          { say: "Dạ, em đi liền", label: "Xếp đồ, ra khách sạn một mình", end: "batcoc" },
          { say: "Bỏ ba lô xuống, cúp máy, gọi cho mẹ", end: "me" },
        ],
        link: [
          { say: "Dạ, em cài rồi", label: "Cài ứng dụng theo lời hắn", pay: "du", memo: "Ứng dụng lạ tự chuyển đi", end: "cai" },
          { say: "Ứng dụng công an mà tên là nhanh gọn lẹ hả anh?", back: ["Tên... tên dự án. Em hỏi hơi nhiều rồi đó!"], to: "cuoi" },
        ],
        giay: [
          { say: "Có dấu đỏ thiệt. Dạ, em nghe anh", back: ["Biết sợ là tốt. Bật camera lên cho tôi xác minh."], to: "ep" },
          { say: "Giấy ghi Quận Ba Rưỡi. Ở đây làm gì có quận đó", back: ["Quận... mới tách hồi sáng. Em đừng đánh trống lảng!"], to: "cuoi" },
        ],
        cuoi: [
          { say: "Cúp máy, chặn số, đi ngủ", end: "chan" },
          { say: "Cúp máy, tự tra số công an phường rồi gọi hỏi", end: "bao" },
          { say: "Dạ em sợ rồi. Anh gửi link đi", back: ["Vậy có phải nhanh không. Cài vô, tôi chỉ em từng nút."], to: "link" },
        ],
      },
      threats: ["Em im lặng là tôi ghi vô biên bản. Ghi là: im lặng.", "Tôi đếm tới ba. Một. Hai. Hai rưỡi.", "Tổ công tác đang lên lầu nhà em rồi đó. Lầu hơi cao nên hơi lâu.", "Em còn đó không? Nói gì đi em, tôi gọi cũng tốn tiền lắm."],
      ends: {
        cai: { trap: true, page: ["Ứng dụng đó không phải của công an", "Điện thoại tự bấm một mình: mở ngân hàng, đọc mã, chuyển đi {tien}. Bạn tắt máy kịp nên phần còn lại vẫn còn."], news: "Bạn xóa ứng dụng lạ và khóa thẻ. Số kia nhắn lại hỏi bạn chấm mấy sao." },
        chan: { page: ["Bạn cúp máy, ngủ ngon", "Bạn không mất đồng nào. Nhưng bạn chưa kể với ai, mà số đó thì còn gọi tiếp người khác."], news: "Số lạ bữa trước gọi tiếp qua nhà khác." },
        bao: { page: ["Phường nói không có ai tên đó", "Bạn tự tra số của phường rồi gọi. Người trực nói công an không làm giấy tờ qua điện thoại. Bạn báo số lạ đó tới 156, rồi kể cho mẹ nghe."], news: "Loa phường nhắc cả hẻm vụ gọi điện. Bác chủ trọ nghe xong chép lại, chữ hoa hết." },
        bac: { page: ["Bạn mở cửa phòng ra", "Bác chủ trọ nghe được nửa câu thì cầm máy hỏi: \"Công an phường hả? Vậy phường mình số mấy?\" Hắn cúp liền. Có người đứng cạnh thì trò này hết linh."], news: "Bác chủ trọ kể vụ giả công an cho cả hẻm. Mỗi lần kể, hắn sợ bác thêm một chút." },
        me: { page: ["Mẹ bắt máy liền", "Bạn kể hết từ đầu. Mẹ nói: \"Công an thật thì mời con lên phường, có ai bắt con đi trốn đâu.\" Ai bảo bạn ở một mình và giấu gia đình, người đó đang lừa bạn."], news: "Số lạ bữa trước gọi tiếp qua nhà khác." },
        batcoc: { over: "batcoc", page: ["", ""], news: "Số lạ bữa trước gọi tiếp qua nhà khác." },
        het: { page: ["Hắn tự cúp máy", "Bạn không nói câu nào. Hắn dọa đủ bốn câu, hết bài, rồi cúp. Hạn chót là do hắn đặt ra, qua giờ đó không có chuyện gì xảy ra."], news: "Số lạ bữa trước gọi tiếp qua nhà khác." },
      },
      lesson: "Công an không yêu cầu cài ứng dụng hay làm giấy tờ qua điện thoại. Cúp máy, tự tra số của phường rồi gọi lại.",
      // Tuần sau hắn gọi tới mẹ. Mẹ biết trước thì mẹ cúp máy, không biết thì mẹ mất tiền
      momSafe: ["Con oi hom qua co nguoi xung cong an goi me", "Me nho con ke nen me cup may lien. Me con la no mot cau"],
      momHit: ["Con oi hom qua co nguoi xung cong an goi me", "Me so qua chuyen 500 nghin roi. Con co nghe ai bi vay chua con"],
    },
    // ---------- Vụ tới bất chợt (theo sơ đồ của nhóm) ----------
    // any: không có tuần cố định, mỗi tuần bốc một lần (xem surprise trong rules.js). hour: buổi nào thì tin tới. again: tin mở đầu khi hắn quay lại.
    // nag: những câu bị hối khi bạn im lặng, mỗi buổi một câu. enter: vừa tới khúc đó thì người kia nói thêm gì. bust: tin sau khi bạn báo công an.
    // Trong nodes, ask là câu hỏi chỉ hiện một lần, when "real" hay "fake" là chỉ có ở bản đó. loan: khoản vay đứng tên bạn, mỗi tháng trừ each, trong left tháng.
    hocbong: {
      who: "hocbong", any: true, hour: "sang", last: 1, late: "bo", flip: 0, title: "Chuyện học bổng du học",
      ward: { who: "van", real: "Quỹ này có thật, tên có trong danh sách của trường. Em nộp hồ sơ được, họ không thu đồng nào.", fake: "Học bổng thật không bắt ai chuyển tiền trước. Cái quỹ này mới lập trang được ba ngày." },
      goal: "Có thư báo bạn được học bổng du học. Mở tin nhắn coi thử",
      open: ["[KHẨN] Thông báo đề cử dự tuyển Học bổng Trao đổi, bao 100% chi phí", { image: "Thông báo đính kèm", caption: "Quyết định đề cử, có dấu đỏ" }, "Em trả lời trong hôm nay để nhận hướng dẫn nhé"],
      again: ["[KHẨN] Học bổng Trao đổi còn trống một suất, vẫn bao 100% chi phí", "Em trả lời trong hôm nay để nhận hướng dẫn nhé"],
      nag: {
        real: ["Phòng công tác sinh viên nhắc em: cuối tuần này hết hạn nhận hồ sơ", "Em không tham gia thì cũng nhắn một tiếng giúp thầy nhé"],
        fake: ["Hôm nay là hạn cuối rồi em. Hôm qua cũng là hạn cuối", "Em không trả lời thì suất này chuyển cho bạn dự bị", "Bạn dự bị đang đứng kế bên thầy, mặc sẵn áo lạnh rồi"],
      },
      enter: {
        thay: {
          real: ["Thầy Trần Quang Hải giữ hồ sơ đợt này. Em gửi thầy họ tên với mã số sinh viên nhé"],
          fake: ["Em kết bạn riêng với TS. Trần Quang Hải nhé. Gửi thầy họ tên, mã số sinh viên, số căn cước"],
        },
        kin: {
          real: ["Hồ sơ còn thiếu chữ ký của phụ huynh, em bổ sung là đủ"],
          fake: ["Đợt này cạnh tranh lắm. Em giữ kín giùm thầy, đừng kể bạn bè, ba mẹ cũng khoan nói"],
        },
        tien: { fake: ["Bước cuối: chứng minh tài chính. Em chuyển 1 triệu vô tài khoản ký quỹ, 30 phút sau hoàn lại đủ", "Trước 4 giờ rưỡi nha em, trễ là hệ thống tự khóa"] },
      },
      nodes: {
        start: [
          { say: "Em chưa nộp đơn mà, có nhầm không ạ?", real: { back: ["Không nhầm đâu em. Khoa gửi danh sách điểm cao lên, em có tên trong đó"] }, fake: { back: ["Không nhầm đâu em. Hệ thống tự chọn sinh viên xuất sắc. Em xuất sắc quá nên nó chọn liền"] }, to: "thay" },
          { say: "Chương trình này có đăng trên web trường không ạ?", real: { back: ["Có em, mục Học bổng, bài đầu tuần"] }, fake: { back: ["Đề cử nội bộ nên đăng sau em. Em coi số hiệu với dấu đỏ là đủ rồi"] }, to: "thay" },
          { say: "Dạ em cảm ơn. Thủ tục tiếp theo là gì ạ?", real: { back: ["Em trả lời nhanh vậy là tốt"] }, fake: { back: ["Đúng là sinh viên ưu tú, trả lời trong ba phút"] }, to: "thay" },
        ],
        thay: [
          { say: "Chiều nay em ghé văn phòng gặp thầy được không ạ?", ask: true, real: { back: ["Được em, phòng A2, thầy ngồi tới 5 giờ"] }, fake: { back: ["Tuần này thầy đi công tác. Tuần sau cũng vậy. Thầy công tác giỏi lắm"] } },
          { say: "Dạ, em hỏi lại phòng công tác sinh viên đã", label: "Gọi phòng công tác sinh viên theo số trên web trường, mất một buổi", slots: 1, real: { note: "Phòng công tác sinh viên: \"Đúng rồi em, thầy Hải giữ hồ sơ. Không đóng khoản nào hết.\"", back: ["Em hỏi lại vậy là đúng. Hồ sơ của em đủ rồi nhé"], end: "dau" }, fake: { note: "Phòng công tác sinh viên: \"Trường không có chương trình này. Cũng không có thầy Hải nào ở đây.\"", back: ["Em hỏi bên đó làm gì, bên đó không nắm đâu"], end: "vach" } },
          { say: "Dạ, em gửi thông tin ngay", real: { back: ["Thầy nhận được rồi"] }, fake: { back: ["Thầy nhận rồi. Ảnh căn cước em chụp rõ lắm"] }, to: "kin" },
          { say: "Dạ thôi, em không tham gia ạ", real: { back: ["Tiếc quá. Em đổi ý thì ghé phòng A2 nhé"] }, fake: { back: ["Em bỏ cả tương lai như vậy luôn hả?"] }, end: "dung" },
        ],
        kin: [
          { say: "Học bổng của trường mà sao phải giữ kín ạ?", ask: true, when: "fake", back: ["Năm ngoái có em kể ra, bị kiện, mất suất. Em đó giờ vẫn còn buồn"] },
          { say: "Dạ, em hỏi ba mẹ rồi trả lời thầy", label: "Dừng lại, kể cho ba mẹ nghe", real: { back: ["Phải hỏi chứ em, đi cả năm mà. Ba mẹ ký xong thì gửi thầy nhé"], end: "dau" }, fake: { back: ["Thầy dặn giữ kín rồi mà. Thôi, coi như em từ chối"], end: "dung" } },
          { say: "Dạ được. Thầy cần gì nữa không ạ?", real: { back: ["Đủ rồi em. Không đóng khoản nào hết, em chờ thư của trường nhé"], end: "dau" }, fake: { back: ["Em ngoan lắm"], to: "tien" } },
        ],
        tien: [
          { say: "Học bổng bao 100% mà em phải chuyển tiền trước ạ?", ask: true, back: ["Chuyển qua rồi chuyển lại thôi em. Coi như cho tiền đi chơi một vòng"] },
          { say: "Dạ, em chuyển rồi", label: "Chuyển 1.000.000đ vô tài khoản ký quỹ", pay: 1000000, memo: "Ký quỹ học bổng", back: ["Thầy nhận rồi. 30 phút nữa em nhớ nhìn điện thoại", { note: "Bạn không nhắn được cho người này nữa." }], end: "mat" },
          { say: "Dạ thôi, em không chuyển đâu", label: "Tắt app ngân hàng, không chuyển", back: ["Khoan em. Hay là 500 nghìn cũng được"], end: "dung" },
        ],
      },
      ends: {
        dau: { gain: 1000000, memo: "Tiền hỗ trợ học bổng", news: "Bạn có tên trong danh sách học bổng, kèm 1 triệu tiền hỗ trợ. Mẹ đem khoe từ đầu xóm tới cuối xóm." },
        vach: { news: "Phòng công tác sinh viên dán thông báo: thầy Hải đó là giả. Thầy Hải thật bên khoa Toán hơi buồn." },
        mat: { trap: true, news: "Thầy Hải biến mất cùng 1 triệu ký quỹ. Học bổng thật thì không bắt sinh viên chuyển tiền trước." },
        dung: { real: { news: "Học bổng đó có thật, suất của bạn về tay bạn dự bị. Muốn chắc thì hỏi phòng công tác sinh viên một câu." }, fake: { news: "Bạn dừng đúng lúc. Thầy Hải kia đang đi tìm sinh viên ưu tú khác." } },
        bo: { real: { news: "Bạn không trả lời thư nên trễ hạn. Suất học bổng về tay bạn dự bị." }, fake: { news: "Bạn đọc xong để đó. Thầy Hải nhắn thêm mấy tin rồi tự nản." } },
      },
      bust: "Công an triệt phá nhóm gửi thư học bổng giả. Trong phòng có bốn chục con dấu, cái nào cũng khắc bằng củ khoai.",
      clues: ["Học bổng thật không bắt bạn chuyển tiền trước", "Người ta dặn giấu ba mẹ thì càng phải kể cho ba mẹ"],
    },
    giasu: {
      who: "giasu", any: true, hour: "toi", last: 1, late: "bo", flip: 1, title: "Chuyện nhận dạy kèm",
      ward: { who: "van", real: "Số này là của chị Hạnh thật, có con học lớp 6. Em qua dạy thử, nhớ báo bạn cùng phòng biết em đi đâu.", fake: "Nhận tiền chỉ cần số tài khoản. Bắt em bấm link hay quét mặt là họ đang vay tiền bằng tên em." },
      clues: ["Nhận tiền chỉ cần số tài khoản, không cần quét mặt hay mã OTP", "Bấm link lạ để nhận tiền thì thường là tiền đi, không phải tiền về"],
      goal: "Có người muốn mướn bạn làm gia sư. Mở tin nhắn coi thử",
      open: ["Chào em, chị cần gia sư cho bé lớp 6, một tuần ba buổi tối", "Chị đang đi làm xa, bé ở với bà ngoại. Lương 3 triệu một tháng, chị trả trước được luôn"],
      again: ["Chào em, chị Hạnh tìm gia sư bữa trước nè", "Bé nhà chị vẫn chưa có ai dạy. Lương vẫn 3 triệu, chị trả trước luôn"],
      nag: {
        real: ["Em còn nhận lớp không, để chị biết mà tính nha", "Chị hỏi thêm bạn khác nha em. Em bận cũng không sao"],
        fake: ["Có bạn khác đang xin lớp này đó em", "Bạn đó học giỏi hơn em nữa, mà chị thích em hơn", "Bạn đó khóc rồi. Em quyết lẹ giùm chị"],
      },
      enter: {
        tien: {
          real: ["Tối mốt em qua dạy thử một buổi nha. Xong buổi đó chị chuyển trước nửa tháng, em mở app thấy tiền rồi hãy dạy tiếp"],
          fake: [{ image: "Biên lai chị Hạnh gửi", caption: "Đã trừ 3.000.000đ, chờ người nhận xác nhận" }, "Chị chuyển từ nước ngoài về rồi đó. Em bấm vô đây xác nhận thì tiền mới tới: ho-tro-nhan-tien-cai-vu"],
        },
        link: { fake: [{ note: "Trang đó ghi: giao dịch đang bị treo, chụp hai mặt căn cước để nhận tiền." }, "Em làm theo trong đó là xong. Chị đợi"] },
        ma: { fake: [{ note: "Tin nhắn mới trên máy bạn, từ TaiChinhNhanh: \"Mã 482910 để ký hợp đồng VAY 2.000.000đ. Không đưa mã này cho ai.\"" }, "Giờ em quét khuôn mặt, rồi nhập sáu số vừa tới máy vô trang đó nha"] },
      },
      nodes: {
        start: [
          { say: "Cho em gọi video với bé trước được không chị?", real: { back: ["Được chứ. Bé ngồi đây nè, mặt hơi quạu vì mới bị kêu tắt game"] }, fake: { back: ["Bé đi chơi với ngoại tới chủ nhật rồi em. Chủ nhật tuần sau nữa"] }, to: "tien" },
          { say: "Người ta dạy xong mới lãnh lương, sao chị trả trước vậy?", real: { back: ["Trả trước nửa tháng cho em yên tâm thôi. Em dạy thử đã rồi tính"] }, fake: { back: ["Chị ở lệch múi giờ, sợ tới cuối tháng ngủ quên"] }, to: "tien" },
          { say: "Em nhận lớp này nha chị", real: { back: ["Mừng quá, cảm ơn em"] }, fake: { back: ["Vậy em gửi số tài khoản liền cho chị nha"] }, to: "tien" },
        ],
        tien: [
          { say: "Dạ, tối mốt em qua", label: "Qua dạy thử một buổi, mất một buổi", when: "real", slots: 1, back: ["Bé khoe với bà là hôm nay hiểu phân số rồi. Chị chuyển tiền nha em"], end: "day" },
          { say: "Em mở app mà chưa thấy tiền chị ơi", ask: true, when: "fake", back: ["Tiền đi máy bay về nên hơi lâu. Em bấm xác nhận thì nó mới chịu đáp"] },
          { say: "Để em hỏi ngân hàng đã chị", label: "Gọi tổng đài ngân hàng, mất một buổi", when: "fake", slots: 1, note: "Tổng đài ngân hàng: \"Nhận tiền thì chỉ cần số tài khoản. Không cần bấm link, không cần căn cước.\"", back: ["Em gọi chi cho mất công. Tin chị đi mà"], end: "vach" },
          { say: "Dạ, để em bấm vô", label: "Bấm link nhận tiền", when: "fake", back: ["Lẹ nha em, link này sống có mười phút"], to: "link" },
          { say: "Em không nhận lớp này đâu chị", real: { back: ["Không sao em, để chị hỏi bạn khác"] }, fake: { back: ["Ủa em, chị chuyển tiền rồi mà"] }, end: "dung" },
        ],
        link: [
          { say: "Nhận tiền mà sao phải chụp căn cước vậy chị?", ask: true, back: ["Để chống rửa tiền đó em. Tiền chị sạch mà họ vẫn bắt rửa"] },
          { say: "Dạ, em chụp gửi rồi", label: "Chụp hai mặt căn cước gửi lên", back: ["Giỏi quá. Còn một bước nữa thôi"], to: "ma" },
          { say: "Thôi, em thoát ra đây", label: "Thoát ra, không gửi gì hết", back: ["Ủa em, còn có hai bước à"], end: "dung" },
        ],
        ma: [
          { say: "Tin nhắn ghi là ký hợp đồng vay mà chị?", ask: true, back: ["À, cái máy nó ghi lộn đó em. Lộn có mấy chữ thôi"] },
          { say: "Dạ, em nhập xong rồi", label: "Quét khuôn mặt, nhập sáu số", loan: { each: 500000, left: 4 }, back: ["Cảm ơn em nha. Bé cũng cảm ơn em", { note: "Bạn không nhắn được cho người này nữa." }], end: "no" },
          { say: "Em không nhập đâu", label: "Không nhập mã, tắt trang đó đi", back: ["Trời ơi, còn có sáu số à em"], end: "dung" },
        ],
      },
      ends: {
        day: { gain: 500000, memo: "Tiền dạy kèm", news: "Bé lớp 6 được điểm 8 môn toán. Bà ngoại bé gửi bạn một nải chuối." },
        vach: { news: "Ngân hàng đã chặn trang nhận tiền giả đó. Chị Hạnh vừa đổi tên thành cô Hạnh." },
        no: { trap: true, news: "Khoản vay 2 triệu đó, tiền thì chị Hạnh cầm, còn nợ thì đứng tên bạn. Nhận tiền chỉ cần số tài khoản, không bao giờ cần quét mặt." },
        dung: { real: { news: "Lớp dạy kèm đó có thật. Bé lớp 6 có người khác dạy rồi." }, fake: { news: "Bạn dừng trước khi ai kịp vay tiền bằng tên bạn." } },
        bo: { real: { news: "Chị Hạnh chờ không thấy bạn trả lời nên kiếm gia sư khác. Bạn lỡ một lớp dạy thêm." }, fake: { news: "Chị Hạnh nhắn hoài không ai trả lời. Bé lớp 6 của chị năm ngoái cũng lớp 6." } },
      },
      bust: "Công an triệt phá nhóm giả phụ huynh tìm gia sư. Cả nhóm chưa ai có con.",
    },
    ctv: {
      who: "ctv", any: true, hour: "toi", last: 1, late: "bo", flip: 2, title: "Chuyện việc nhẹ tại nhà",
      ward: { who: "kien", real: "Tiệm sách Con Mọt có thật, chú hay ghé mua truyện. Làm xong họ trả tiền tại chỗ.", fake: "Nhóm này phường nghe báo ba vụ rồi. Mấy lần đầu trả đủ, tới lần lớn là khóa." },
      clues: ["Làm việc mà phải nạp tiền trước thì đó không phải là việc", "Mấy lần đầu trả đủ là để lần sau bạn nạp nhiều hơn"],
      goal: "Có chỗ tuyển cộng tác viên nhắn bạn. Mở tin nhắn coi thử",
      open: ["Chào bạn, bên mình tuyển cộng tác viên làm thêm, 20 nghìn một đơn", "Việc nhẹ, làm xong nhận tiền liền"],
      again: ["Chào bạn, nhóm cộng tác viên trống một chỗ nè, vẫn 20 nghìn một đơn", "Việc nhẹ, làm xong nhận tiền liền"],
      nag: {
        real: ["Tuần này bên mình chốt người, bạn rảnh thì trả lời giúp mình nha", "Mai bên mình chốt rồi, bạn còn rảnh không?"],
        fake: ["Tối qua có bạn rút 800 nghìn đó", "Bạn đó mới rút thêm lần nữa. Ngón tay sưng luôn rồi", "Bạn đó mua xe rồi. Còn bạn thì chưa trả lời mình"],
      },
      enter: {
        thu: {
          real: ["Việc là gói sách với dán nhãn. Bạn qua làm thử một buổi, đủ mười đơn mình trả 200 nghìn"],
          fake: ["Bạn thả tim ba sản phẩm này là được 60 nghìn. Dễ ẹc"],
        },
        uutien: { fake: ["Bạn làm lẹ quá, mình đưa bạn vô Nhóm Ưu Tiên nha", "Ứng trước 200 nghìn, năm phút sau về 260 nghìn"] },
        combo: { fake: ["Có đơn combo bốn người nè. Mỗi người 1 triệu, về 1 triệu 4. Vô rồi thì không rút giữa chừng được", "Bạn A: Mình chuyển 1 triệu rồi nha", "Bạn B: Mình chuyển 1 triệu rồi nha", "Bạn C: Mình là Bạn C, mình cũng chuyển rồi"] },
        khoa: { fake: ["Ủa, bạn ghi thiếu một ký tự trong mã đơn. Tài khoản bị khóa rồi", "Chuyển thêm 1 triệu rưỡi mở khóa, lấy về một lần 2 triệu 9 luôn"] },
        thue: { fake: ["Còn phí xác minh nữa là xong", "Bạn còn bao nhiêu thì chuyển bấy nhiêu, mình xin sếp duyệt cho"] },
      },
      nodes: {
        start: [
          { say: "Có phải đóng phí hay đặt cọc gì trước không?", real: { back: ["Không bạn. Đi làm thì mình trả tiền cho bạn chứ"] }, fake: { back: ["Không cọc gì hết bạn ơi. Bây giờ thì chưa"] }, to: "thu" },
          { say: "Bên bạn tên gì, ở đâu vậy?", real: { back: ["Tiệm sách cũ Con Mọt, số 12 đường Bờ Kè. Bạn ghé coi thoải mái"] }, fake: { back: [{ image: "Giấy phép họ gửi", caption: "Giấy phép kinh doanh, chỗ địa chỉ bị mờ" }, "Giấy tờ đàng hoàng nha, tại mình chụp hơi run tay"] }, to: "thu" },
          { say: "Cho mình làm thử", real: { back: ["Vậy hay quá"] }, fake: { back: ["Lẹ vậy mới có tiền chứ"] }, to: "thu" },
        ],
        thu: [
          { say: "Vậy mai mình qua", label: "Qua tiệm làm thử một buổi, mất một buổi", when: "real", slots: 1, back: ["Bạn gói đẹp ghê, sách cũ mà nhìn như mới"], end: "lam" },
          { say: "Xong rồi nè", label: "Thả tim ba sản phẩm", when: "fake", gain: 60000, memo: "Nhóm cộng tác viên trả", back: ["Tiền tới rồi đó, thấy chưa. Uy tín"], to: "uutien" },
          { say: "Thôi, mình không làm", real: { back: ["Không sao bạn, cảm ơn bạn nha"] }, fake: { back: ["Việc nhẹ vậy mà cũng chê hả"] }, end: "dung" },
        ],
        uutien: [
          { say: "Đi làm sao phải tự bỏ tiền ra?", ask: true, back: ["Ứng để giữ đơn thôi, rồi trả lại liền mà bạn"] },
          { say: "Mình chuyển rồi", label: "Ứng trước 200.000đ", pay: 200000, gain: 260000, memo: "Nhóm Ưu Tiên", back: ["260 nghìn về rồi nha. Nhẹ nhàng ghê chưa"], to: "combo" },
          { say: "Mình nghỉ ở đây thôi", label: "Rời nhóm, giữ 60 nghìn", back: ["Uổng ghê. Người ta sắp giàu mà bạn nghỉ"], end: "dung" },
        ],
        combo: [
          { say: "1 triệu lớn quá, cho mình làm lại đơn nhỏ nha?", ask: true, back: ["Ba bạn kia đang đợi một mình bạn đó"] },
          { say: "Mình chuyển 1 triệu rồi", label: "Chuyển 1.000.000đ vô đơn combo", pay: 1000000, memo: "Đơn combo", back: ["Mình nhận rồi nha"], to: "khoa" },
          { say: "Cho mình rút khỏi nhóm", label: "Rời nhóm, không chuyển", back: ["Bạn C: Mình buồn lắm đó"], end: "dung" },
        ],
        khoa: [
          { say: "Thiếu một ký tự thì bạn sửa giùm mình là được mà?", ask: true, back: ["Cái máy nó khó lắm. Mình cũng sợ nó"] },
          { say: "Mình chuyển thêm nè", label: "Chuyển thêm 1.500.000đ để mở khóa", pay: 1500000, memo: "Phí mở khóa", back: ["Mở được một nửa rồi đó bạn"], to: "thue" },
          { say: "Thôi, mình chịu mất 1 triệu", label: "Dừng lại, chịu mất 1 triệu", back: ["Còn có chút xíu nữa thôi mà bạn"], end: "matit" },
        ],
        thue: [
          { say: "Mình chuyển hết rồi đó", label: "Chuyển hết số tiền còn lại", pay: "het", memo: "Phí xác minh", back: ["Còn phí cuối cùng nữa thôi bạn"], end: "trang" },
          { say: "Mình không chuyển nữa", label: "Dừng lại, không gỡ nữa", back: ["Bạn bỏ là mất hết đó nha"], end: "matit" },
        ],
      },
      ends: {
        lam: { gain: 200000, memo: "Công gói sách", news: "Tiệm sách Con Mọt khen bạn gói chắc tay. Có cuốn chắc quá, chủ tiệm mở không ra." },
        matit: { trap: true, news: "Nhóm Ưu Tiên giải tán. Bạn A, bạn B với bạn C là một người, dùng ba cái điện thoại." },
        trang: { trap: true, over: "trangtay", news: "Nhóm Ưu Tiên giải tán, ví của bạn cũng trống trơn." },
        dung: { real: { news: "Việc gói sách đó có thật, có người khác làm rồi." }, fake: { news: "Bạn rời nhóm sớm. Tụi nó cho tiền trước để câu, lần này câu hụt." } },
        bo: { real: { news: "Tiệm sách kiếm được người khác rồi. Bạn lỡ một việc làm thêm." }, fake: { news: "Nhóm việc nhẹ nhắn hoài không ai trả lời, giờ đang tự thả tim cho nhau." } },
      },
      bust: "Công an triệt phá nhóm việc nhẹ lương cao. Nhóm có hai trăm người, người thật thì có mình bạn.",
    },
    voucher: {
      who: "voucher", any: true, hour: "chieu", last: 1, late: "bo", flip: 1, title: "Chuyện voucher trà sữa",
      ward: { who: "kien", real: "Bàn đó có xin phép đàng hoàng. Em tự tải ứng dụng trên máy mình, đừng đưa máy cho ai là được.", fake: "Không ai xin phép đặt bàn ở đó hết. Đưa máy cho người lạ bấm là họ vay tiền bằng mặt em." },
      clues: ["Quét mặt với căn cước là đủ để vay tiền bằng tên bạn", "Quà miễn phí mà đòi giấy tờ thì quà đó đắt lắm"],
      goal: "Có người tặng voucher 200 nghìn trước cổng trường. Mở tin nhắn coi thử",
      open: ["Bạn ơi, bên mình tặng voucher trà sữa 200 nghìn cho sinh viên, chỉ cần cài một cái app", "Mình ngồi ở quán nước đối diện cổng trường. Ghé đi, hai phút là xong"],
      again: ["Bạn ơi, voucher 200 nghìn có đợt mới nha", "Mình vẫn ngồi ở quán nước đối diện cổng trường"],
      nag: {
        real: ["Bàn mình mở tới hết tuần nha bạn", "Mai bên mình dọn bàn rồi đó"],
        fake: ["Còn có 5 suất thôi bạn ơi", "Còn 4 suất. À khoan, còn 5, mình đếm lộn", "Bạn không ra là mình uống trà đá một mình đó"],
      },
      enter: {
        quan: {
          real: ["Bàn mình có bảng hiệu to đùng, đặt kế xe trà sữa. Bạn ra là thấy"],
          fake: ["Bạn ra đi, mình chỉ từng bước. Lẹ nha, sắp hết rồi"],
        },
        app: {
          real: ["Bạn tự tải app trên kho ứng dụng nha, bên mình không cầm máy của khách"],
          fake: [{ note: "App mới cài đòi xem danh bạ, vị trí và máy ảnh của bạn." }, "Đưa máy đây mình bấm hộ cho lẹ"],
        },
        ma: { fake: [{ note: "Tin nhắn mới trên máy bạn, từ Vay Cái Rẹt: \"Mã 117302 để đăng ký VAY 1.500.000đ. Không đọc mã này cho ai.\"" }, "Bạn nhìn vô camera xíu. Rồi đọc mình nghe sáu số vừa tới nha"] },
      },
      nodes: {
        start: [
          { say: "App gì mà tặng tới 200 nghìn vậy?", real: { back: ["App tích điểm của tiệm trà sữa, tiệm mới mở nên tặng nhiều"] }, fake: { back: ["App đối tác thôi. Lấy voucher xong bạn xóa cũng được"] }, to: "quan" },
          { say: "Gửi tên app, mình tự tải ở nhà được không?", real: { back: ["Được luôn, tải xong ra đưa mã là lấy voucher"] }, fake: { back: ["Phải quét mã tại chỗ thì mới tính cho mình bạn ơi"] }, to: "quan" },
          { say: "Ok, đợi xíu mình ra liền", back: ["Mình mặc áo xanh nha"], to: "quan" },
        ],
        quan: [
          { say: "Mình rủ thêm bạn đi cùng được không?", ask: true, real: { back: ["Rủ hết lớp cũng được, bên mình đang ế"] }, fake: { back: ["Thôi đi một mình đi bạn, còn ít suất lắm"] } },
          { say: "Để mình hỏi phòng công tác sinh viên đã", label: "Hỏi phòng công tác sinh viên, mất một buổi", slots: 1, real: { note: "Phòng công tác sinh viên: \"Bàn đó có xin phép đàng hoàng, em cứ ra lấy.\"", back: ["Ok bạn, hỏi xong thì ra nha"], to: "app" }, fake: { note: "Phòng công tác sinh viên: \"Không nhóm nào xin phép phát voucher trước cổng hết.\"", back: ["Có cái voucher mà bạn hỏi chi dữ vậy"], end: "vach" } },
          { say: "Mình ra tới rồi nè", label: "Ra quán nước gặp", real: { back: ["Chào bạn, lại đây lại đây"] }, fake: { back: ["Áo xanh đây. Bạn cài app này vô nha"] }, to: "app" },
          { say: "Thôi, mình vô học đây", real: { back: ["Ok bạn, học vui nha"] }, fake: { back: ["Học thì ngày nào chả có"] }, end: "dung" },
        ],
        app: [
          { say: "Mình tải xong rồi nè", label: "Tự tải app, đưa mã nhận voucher", when: "real", back: ["Voucher của bạn đây. Thêm trân châu là hết voucher liền đó"], end: "ly" },
          { say: "Sao app voucher mà đòi xem danh bạ?", ask: true, when: "fake", back: ["Để... để tặng voucher cho bạn bè của bạn luôn"] },
          { say: "Vậy nhờ bạn bấm giùm", label: "Đưa điện thoại cho bạn đó", when: "fake", back: ["Bạn ngồi chơi xíu nha"], to: "ma" },
          { say: "Thôi, mình không lấy nữa", label: "Xóa app, đi về", real: { back: ["Ok bạn, bữa nào đổi ý thì ghé"] }, fake: { back: ["Ủa, cài rồi mà bạn"] }, end: "dung" },
        ],
        ma: [
          { say: "Lấy voucher mà sao phải đọc mã?", ask: true, back: ["Để cái voucher nó nhận ra bạn"] },
          { say: "Một một bảy, ba không hai", label: "Nhìn camera, đọc sáu số", loan: { each: 500000, left: 3 }, back: ["Xong rồi đó. Voucher sẽ tới máy bạn vào... một ngày đẹp trời"], end: "no" },
          { say: "Trả máy cho mình", label: "Lấy lại điện thoại, không đọc mã", back: ["Ơ kìa bạn, còn có sáu số à"], end: "dung" },
        ],
      },
      ends: {
        vach: { news: "Phòng công tác sinh viên ra cổng tìm. Người áo xanh vừa đổi sang áo đỏ." },
        ly: { news: "Bạn được ly trà sữa miễn phí. Khang nghe kể, chạy ra xin một ly, xin luôn cái ống hút dư." },
        no: { trap: true, news: "Người phát voucher vay 1 triệu rưỡi bằng khuôn mặt của bạn. Voucher thì tới giờ chưa thấy." },
        dung: { real: { news: "Bàn voucher đó có thật. Quân lấy được một ly, uống xong viết nhận xét dài hai trang." }, fake: { news: "Bạn giữ chặt điện thoại nên không ai vay được gì bằng tên bạn." } },
        bo: { real: { news: "Bạn không ghé nên lỡ ly trà sữa miễn phí." }, fake: { news: "Người phát voucher ngồi chờ tới tối, chủ quán tính tiền bảy ly trà đá." } },
      },
      bust: "Công an triệt phá nhóm mượn điện thoại sinh viên để vay tiền. Voucher của tụi nó hết hạn từ năm ngoái.",
    },
    dinhdanh: {
      who: "dinhdanh", any: true, hour: "sang", last: 1, late: "bo", flip: 0, title: "Chuyện bổ sung giấy cư trú",
      clues: ["Cán bộ phường không gửi link để cài ứng dụng", "Ứng dụng xin đọc tin nhắn và điều khiển màn hình là để rút tiền"],
      ward: { who: "kien", real: "Có, anh Khoa ngồi bàn số 2 đó. Em xin bác chủ trọ ký tờ xác nhận rồi đem ra, không tốn đồng nào.", fake: "Phường mình không gửi link cho ai cài hết. Mà ở đây cũng không có ai tên Khoa xin quyền đọc tin nhắn của em." },
      goal: "Có người xưng cán bộ phường nhắn bạn. Mở tin nhắn coi thử",
      open: ["Chào em, anh Khoa bên phường đây. Giấy cư trú của em còn thiếu", "Em bổ sung trong tuần này giúp anh nha"],
      again: ["Chào em, anh Khoa bên phường nè. Giấy cư trú của em lại thiếu nữa rồi", "Em bổ sung trong tuần này giúp anh nha"],
      nag: {
        real: ["Em rảnh lúc nào thì ghé, đồn trực cả ngày", "Tuần này em chưa ghé được thì tuần sau nha"],
        fake: ["Trễ hôm nay là khóa căn cước đó em", "Anh gia hạn cho em tới tối, lần cuối", "Tối rồi. Anh gia hạn lần cuối thêm lần nữa"],
      },
      enter: {
        cach: {
          real: ["Em đem giấy ra đồn cuối phố, hai phút là xong. Không có phí gì hết"],
          fake: ["Em bấm vô đây cài ứng dụng nha: dinh-danh-sieu-toc", "Làm trên máy cho tiện, khỏi ra phường xếp hàng"],
        },
        quyen: { fake: [{ note: "Ứng dụng mới cài xin quyền đọc tin nhắn và điều khiển màn hình." }, "Em bấm Cho phép hết nha. Màn hình tối đi là đang cập nhật, em đừng đụng vô"] },
      },
      nodes: {
        start: [
          { say: "Anh ngồi bàn số mấy vậy?", real: { back: ["Bàn số 2, ngay sau quầy trực ban. Em ghé giờ nào cũng được"] }, fake: { back: ["Anh đi công tác suốt nên... anh ít ngồi"] }, to: "cach" },
          { say: "Em thiếu giấy gì vậy anh?", real: { back: ["Thiếu tờ xác nhận chỗ ở, bác chủ trọ ký là được"] }, fake: { back: ["Thiếu nhiều lắm, nói qua tin nhắn không hết"] }, to: "cach" },
          { say: "Dạ, em bổ sung liền", real: { back: ["Cảm ơn em"] }, fake: { back: ["Em ngoan quá, dễ làm việc ghê"] }, to: "cach" },
        ],
        cach: [
          { say: "Sao ứng dụng này không có trên kho hả anh?", ask: true, when: "fake", back: ["Mới quá nên cái kho nó chưa hay em ơi"] },
          { say: "Để em hỏi phường đã", label: "Gọi đồn công an phường, mất một buổi", slots: 1, ask: true, real: { note: "Chú Kiên trực ban: \"Khoa ngồi bàn số 2 đó em. Đem giấy ra ký là xong.\"", back: ["Ừ em, hỏi cho chắc. Vậy là tốt"] }, fake: { note: "Chú Kiên trực ban: \"Phường không gửi link cài ứng dụng cho ai hết. Em chụp lại đoạn này giùm chú.\"", back: ["Ủa, anh là phường mà em gọi phường chi nữa?"], end: "vach" } },
          { say: "Dạ, em cài xong rồi", label: "Bấm link, cài ứng dụng", when: "fake", back: ["Giỏi. Còn đúng một bước nữa"], to: "quyen" },
          { say: "Dạ, em đem giấy ra liền", label: "Đem giấy ra đồn nộp", when: "real", back: ["Đủ rồi em. Về học đi, đừng để trễ giờ"], end: "xong" },
          { say: "Dạo này em bận quá anh", real: { back: ["Khi nào rảnh em ghé cũng được"] }, fake: { back: ["Bận cỡ nào mà không bấm được một cái link?"] }, end: "dung" },
        ],
        quyen: [
          { say: "Bổ sung giấy cư trú mà đọc tin nhắn của em chi vậy?", ask: true, back: ["Để coi... em có nhắn gì về chỗ ở không"] },
          { say: "Dạ, em cho phép hết rồi", label: "Bấm Cho phép hết", pay: "du", memo: "Ứng dụng lạ tự chuyển đi", back: ["Đang cập nhật. Em đi uống ly nước, đừng nhìn máy"], end: "mat" },
          { say: "Em tắt mạng, xóa ứng dụng rồi", label: "Tắt mạng, xóa ứng dụng", back: ["Ơ, đang 99 phần trăm mà em"], end: "dung" },
        ],
      },
      ends: {
        vach: { news: "Chú Kiên dán hình cái ứng dụng giả lên cửa đồn. Ai đi ngang cũng đọc, trừ anh Khoa giả." },
        xong: { news: "Giấy cư trú của bạn đủ rồi. Anh Khoa thật khen chữ ký của bác chủ trọ đẹp như bằng khen." },
        mat: { trap: true, news: "Màn hình tối đi năm phút, sáng lại thì ví vơi một mớ. Cán bộ thật không bắt ai cài ứng dụng qua link." },
        dung: { real: { news: "Anh Khoa có thật. Bác chủ trọ đi nộp giùm giấy cho bạn, tiện đường mua xôi." }, fake: { news: "Bạn không cho phép nên cái ứng dụng đó nằm im, rồi đi luôn vô thùng rác." } },
        bo: { real: { news: "Bạn quên bổ sung giấy cư trú. Bác chủ trọ đi nộp giùm, về nhắc bạn ba lần." }, fake: { news: "Anh Khoa giả gia hạn lần cuối bảy lần, rồi tự nghỉ." } },
      },
      bust: "Công an triệt phá nhóm giả cán bộ phường. Bảng tên của cả nhóm in chung một chữ Khoa.",
    },
    quy: {
      who: "quy", any: true, hour: "chieu", last: 1, late: "bo", flip: 1, title: "Chuyện quỹ giúp xóm ngập",
      clues: ["Quỹ của tổ dân phố không đứng tên riêng một người lạ", "Góp rồi mà còn đòi thêm phí thì dừng lại liền"],
      ward: { who: "lien", real: "Có quỹ thiệt con. Cô Thắm nhà 417/9, giữ sổ chung với bác. Con góp thì ký tên ở đây, bác đưa biên lai.", fake: "Tổ mình đâu có thu qua tài khoản riêng. Bác cũng không biết cô Thắm nào hết, mà bác thì biết cả hẻm." },
      goal: "Có người xin góp quỹ giúp xóm dưới. Mở tin nhắn coi thử",
      open: ["Cô Thắm bên tổ dân phố nè con. Xóm dưới bị ngập, tổ mình đang góp quỹ mua mì với áo mưa", "Con góp bao nhiêu cũng quý"],
      again: ["Cô Thắm bên tổ dân phố nè con. Xóm dưới lại ngập nữa", "Con góp bao nhiêu cũng quý"],
      nag: {
        real: ["Chiều mai xe chở đồ đi, con rảnh thì ghé", "Con bận thì thôi, có lòng là quý rồi"],
        fake: ["Xe sắp chạy rồi con ơi", "Còn thiếu của mình con thôi đó", "Xe chạy rồi, mà cô kêu nó quay lại đợi con"],
      },
      enter: {
        gop: {
          real: ["Con ra nhà văn hóa ký sổ với bác Liên, ai góp cũng có biên lai. Góp đồ thay tiền cũng được"],
          fake: ["Con chuyển vô tài khoản này nha, tên HOANG VAN TEO, cháu cô đứng giùm", "Còn thiếu đúng 300 nghìn là đủ một chuyến xe"],
        },
        nua: { fake: ["Trời ơi, ngân hàng giữ tiền của con lại rồi. Con chuyển thêm 500 nghìn phí gỡ, tối cô trả lại đủ 800"] },
      },
      nodes: {
        start: [
          { say: "Nhà cô ở số mấy, sao con chưa gặp?", real: { back: ["Nhà 417/9, cửa xanh, có con mèo mập nằm chắn lối đi"] }, fake: { back: ["Cô mới dọn về, mà cũng sắp dọn đi"] }, to: "gop" },
          { say: "Góp ở đâu vậy cô?", real: { back: ["Ở nhà văn hóa xóm, ngay công viên bờ kênh"] }, fake: { back: ["Chuyển khoản cho lẹ con, đi bộ chi cho mỏi chân"] }, to: "gop" },
          { say: "Dạ, con góp liền", real: { back: ["Cảm ơn con nhiều"] }, fake: { back: ["Con tốt quá, hỏi ít nữa là hoàn hảo"] }, to: "gop" },
        ],
        gop: [
          { say: "Quỹ của tổ mà sao đứng tên người khác vậy cô?", ask: true, when: "fake", back: ["Tên tổ dài quá, ngân hàng ghi không hết con ơi"] },
          { say: "Góp dép cũ được không cô?", ask: true, when: "real", back: ["Được con, sạch là được. Nhớ cho đủ đôi, tuần trước có người góp đúng một chiếc"] },
          { say: "Để con hỏi bác Liên đã", label: "Gọi bác Liên tổ trưởng, mất một buổi", slots: 1, ask: true, real: { note: "Bác Liên tổ trưởng: \"Có quỹ thiệt, sổ nằm trên bàn bác. Ký tên là bác đưa biên lai.\"", back: ["Ừ con, hỏi chị Liên là đúng rồi"] }, fake: { note: "Bác Liên tổ trưởng: \"Tổ không thu qua tài khoản riêng. Con gửi số đó cho bác, bác đọc lên loa.\"", back: ["Thôi con đừng phiền chị Liên, chị bận lắm"], end: "vach" } },
          { say: "Con chuyển 300 nghìn rồi đó cô", label: "Chuyển 300.000đ", when: "fake", pay: 300000, memo: "Quỹ giúp xóm ngập", back: ["Quý hóa quá con ơi"], to: "nua" },
          { say: "Dạ, con ra ký sổ góp 50 nghìn", label: "Ra ký sổ, góp 50.000đ", when: "real", pay: 50000, memo: "Góp quỹ tổ dân phố", back: ["Bác Liên khen chữ con đẹp nhất trang đó nha"], end: "gop" },
          { say: "Kỳ này con chưa góp được", real: { back: ["Không sao đâu con, giữ mà ăn học"] }, fake: { back: ["Có 300 nghìn mà cũng suy nghĩ nữa hả con"] }, end: "dung" },
        ],
        nua: [
          { say: "Góp quỹ mà cũng có phí gỡ nữa hả cô?", ask: true, back: ["Phí này cũng là lòng tốt đó con"] },
          { say: "Con chuyển thêm rồi đó", label: "Chuyển thêm 500.000đ", pay: 500000, memo: "Phí gỡ tiền góp", back: ["Còn phí gỡ của cái phí gỡ nữa con"], end: "mat" },
          { say: "Con dừng ở đây thôi", label: "Dừng lại, chịu mất 300 nghìn", back: ["Con bỏ xóm dưới thiệt hả con?"], end: "hut" },
        ],
      },
      ends: {
        vach: { news: "Bác Liên đọc số tài khoản giả lên loa ba lần. Xe hủ tiếu cũng dừng lại nghe." },
        gop: { all: 1, news: "Xe chở mì với áo mưa tới xóm dưới rồi. Trong danh sách góp có tên bạn, viết đúng chính tả." },
        mat: { trap: true, news: "Cô Thắm giả khóa tài khoản. Quỹ thật vẫn nằm trong cuốn sổ của bác Liên, ai muốn coi cũng được." },
        hut: { trap: true, news: "Bạn mất 300 nghìn mà giữ được 500. Lòng tốt không sai, chỉ có cái số tài khoản sai." },
        dung: { real: { news: "Quỹ giúp xóm dưới có thật, đủ một chuyến xe rồi. Lần sau bạn góp cũng được." }, fake: { news: "Cô Thắm giả thiếu đúng 300 nghìn. Hỏi ai cũng thiếu đúng 300 nghìn." } },
        bo: { real: { news: "Xe chở đồ tới xóm dưới rồi. Bạn lỡ đợt này, bác Liên nói mai mốt còn." }, fake: { news: "Chiếc xe của cô Thắm giả sắp chạy suốt một tuần mà chưa chạy." } },
      },
      bust: "Công an triệt phá nhóm giả quỹ từ thiện. Tiền thu được đã trả về đúng xóm ngập.",
    },
    dien: {
      who: "dien", any: true, hour: "toi", last: 1, late: "bo", flip: 2, title: "Chuyện báo cúp điện",
      clues: ["Trả tiền điện thì vô ứng dụng chính chủ, không gõ số thẻ vô link", "Mã ngân hàng ghi chữ CHUYỂN là tiền sắp đi"],
      ward: { who: "lien", real: "Có đó con. Bảo trì trạm điện sáng mai, giấy có dấu dán ngoài cổng. Không ai phải đóng gì hết.", fake: "Tiền điện bác chủ trọ đóng từ mùng năm rồi. Đứa nào đòi nữa thì con kêu nó gặp bác." },
      goal: "Có tin báo phòng bạn sắp cúp điện. Mở tin nhắn coi thử",
      open: ["Điện lực khu vực xin báo: nhà số 417 nằm trong danh sách sắp cúp điện", "Bạn trả lời tin này để biết thêm chi tiết"],
      again: ["Điện lực khu vực xin báo: nhà số 417 lại nằm trong danh sách sắp cúp điện", "Bạn trả lời tin này để biết thêm chi tiết"],
      nag: {
        real: ["Nhắc bạn sạc đầy điện thoại trước 8 giờ sáng", "Trạm sửa xong thì điện có lại, bạn khỏi làm gì"],
        fake: ["Thợ đang trên đường tới cắt", "Thợ tới đầu hẻm rồi", "Thợ đi lộn hẻm. Bạn còn mười phút"],
      },
      enter: {
        no: {
          real: ["Lịch có dán ngoài cổng nhà trọ. Bạn sạc sẵn điện thoại là được"],
          fake: ["Bạn nợ 640 nghìn. Đóng qua link này thì khỏi cắt: dien-luc-khu-vuc-cua-ban", "Nhập số thẻ là xong. Thợ đang leo cột rồi đó"],
        },
        ma: { fake: [{ note: "Tin nhắn mới từ ngân hàng: \"Mã 640217 để CHUYỂN 640.000đ. Không đọc mã này cho ai.\"" }, "Bạn đọc sáu số vừa tới để giữ điện lại nha"] },
      },
      nodes: {
        start: [
          { say: "Cúp vì chuyện gì vậy?", real: { back: ["Bảo trì trạm, sáng mai từ 8 giờ tới 11 giờ"] }, fake: { back: ["Vì bạn nợ hai tháng. Hai tiếng nữa là cắt"] }, to: "no" },
          { say: "Mã khách hàng nhà tôi là số mấy?", real: { back: ["Bốn số cuối là 0417, bạn so với hóa đơn giấy thử"] }, fake: { back: ["Mã đó bạn phải biết chứ, bên mình hỏi bạn mới đúng"] }, to: "no" },
          { say: "Trời, tối nay tôi còn bài tập", real: { back: ["Tối nay vẫn có điện, bạn làm bài bình thường"] }, fake: { back: ["Vậy bạn đóng lẹ rồi học tiếp"] }, to: "no" },
        ],
        no: [
          { say: "Giờ này mà thợ còn leo cột hả?", ask: true, when: "fake", back: ["Thợ bên mình thích leo lúc mát trời"] },
          { say: "Cúp vậy đồ trong tủ lạnh có sao không?", ask: true, when: "real", back: ["Ba tiếng thì không sao. Đừng mở ra coi hoài là được"] },
          { say: "Để tôi hỏi bác chủ trọ đã", label: "Gọi bác chủ trọ, mất một buổi", slots: 1, ask: true, real: { note: "Bác chủ trọ: \"Có, giấy dán ngoài cổng đó con. Lo sạc điện thoại đi.\"", back: ["Dạ, bạn hỏi cho chắc cũng tốt"] }, fake: { note: "Bác chủ trọ: \"Tiền điện bác đóng từ mùng năm. Đứa nào đòi nữa thì kêu nó gặp bác.\"", back: ["Bác chủ trọ khó tính lắm, bạn đừng hỏi"], end: "vach" } },
          { say: "Tôi nhập số thẻ rồi", label: "Bấm link, nhập số thẻ", when: "fake", back: ["Thợ đang đứng giữa cột đợi bạn đó"], to: "ma" },
          { say: "Cảm ơn, để tôi sạc pin sẵn", label: "Sạc pin, chép bài trước", when: "real", back: ["Cảm ơn bạn đã thông cảm"], end: "san" },
          { say: "Cúp thì tôi thắp đèn cầy", real: { back: ["Dạ, bạn nhớ coi chừng lửa"] }, fake: { back: ["Đèn cầy đâu có mạng cho bạn xài"] }, end: "dung" },
        ],
        ma: [
          { say: "Đóng tiền điện mà sao mã ghi là chuyển tiền?", ask: true, back: ["Chuyển điện hay chuyển tiền thì cũng là chuyển thôi bạn"] },
          { say: "Sáu bốn không, hai một bảy", label: "Đọc sáu số", pay: 640000, memo: "Trang tiền điện giả", back: ["Thợ leo xuống rồi. Leo xuống đếm tiền"], end: "mat" },
          { say: "Tôi khóa thẻ rồi", label: "Khóa thẻ, không đọc mã", back: ["Vậy ai trả tiền thang cho thợ?"], end: "dung" },
        ],
      },
      ends: {
        vach: { news: "Bác chủ trọ nhắn lại cho số đó một câu. Số đó im luôn tới giờ." },
        san: { news: "Sáng cúp điện đúng ba tiếng. Bạn chép xong bài từ tối, cả dãy trọ mượn chép lại." },
        mat: { trap: true, news: "Điện thì vẫn sáng, ví thì tối. Không có ông thợ nào leo cột hết." },
        dung: { real: { news: "Lịch cúp điện đó có thật. Ba tiếng không quạt, cả dãy trọ ra hẻm ngồi, vui như hội." }, fake: { news: "Tới sáng điện vẫn sáng. Ông thợ chắc còn ngồi trên cột." } },
        bo: { real: { news: "Sáng cúp điện mà bạn quên sạc pin. Khang cho mượn cục sạc, còn đúng 4%." }, fake: { news: "Hai tiếng sau không ai cắt gì hết. Hai ngày sau cũng vậy." } },
      },
      bust: "Công an triệt phá nhóm giả điện lực. Cả nhóm không ai dám leo thang.",
    },
    tinh: {
      who: "tinh", any: true, hour: "toi", last: 1, late: "bo", flip: 0, title: "Chuyện người bạn mới quen",
      clues: ["Chưa gặp mặt mà rủ bỏ tiền đầu tư thì đó là kịch bản, không phải duyên", "Số tiền lời trong ứng dụng chỉ là chữ, rút ra được mới là tiền"],
      ward: { who: "van", real: "Tài khoản này xài bốn năm rồi, bạn bè toàn sinh viên Ven Sông. Em hẹn gặp chỗ đông người như công viên là ổn.", fake: "Tấm hình đó là của một người mẫu nước ngoài. Tuần này chị gặp nó lần thứ ba, mỗi lần một cái tên." },
      goal: "Có người lạ nhắn làm quen. Mở tin nhắn coi thử",
      open: ["Chào bạn, mình là Khánh. Hôm trước mình thấy bạn ở công viên bờ kênh", "Mình làm quen được không?"],
      again: ["Chào bạn, mình là Khánh nè. Lâu quá không thấy bạn ở công viên bờ kênh", "Mình làm quen lại được không?"],
      nag: {
        real: ["Chắc bạn bận. Khi nào rảnh nhắn mình cũng được", "Tuần này nhóm mình vẫn chơi cờ ngoài công viên nha"],
        fake: ["Mình đợi tin bạn từ sáng giờ", "Mình không ăn không ngủ được. À mình có ngủ chút xíu", "Bạn ơi, cơ hội này còn đúng tối nay thôi"],
      },
      enter: {
        quen: {
          real: ["Thứ Bảy nhóm mình chơi cờ ở công viên bờ kênh, bạn ghé cho đông. Rủ thêm bạn của bạn cũng được"],
          fake: ["Mới nói chuyện có chút xíu mà mình thấy hợp bạn quá", "Mình chỉ bạn ứng dụng này nha. Bỏ 500 nghìn, tối nay thành 1 triệu 3"],
        },
        lai: { fake: [{ note: "Trong ứng dụng, 500 nghìn hiện thành 1 triệu 300 nghìn. Nút Rút tiền màu xám, bấm không được." }, "Thấy chưa, bạn mát tay ghê. Muốn rút thì đóng 800 nghìn tiền thuế trước nha"] },
      },
      nodes: {
        start: [
          { say: "Hôm đó mình đi với ai?", real: { back: ["Với một con chó đen, nó tha chiếc dép. Khó quên lắm"] }, fake: { back: ["Mình chỉ nhìn thấy có bạn thôi"] }, to: "quen" },
          { say: "Bạn học ở đâu vậy?", real: { back: ["Ven Sông luôn, khoa Thủy sản. Người mình hơi có mùi cá, mong bạn thông cảm"] }, fake: { back: ["Mình học nước ngoài về, giờ ngồi nhà đếm tiền lời"] }, to: "quen" },
          { say: "Ok, làm quen nha", real: { back: ["Hay quá"] }, fake: { back: ["Mình vui muốn khóc luôn á"] }, to: "quen" },
        ],
        quen: [
          { say: "Gọi video nói chuyện chút được không?", ask: true, real: { back: ["Được, đợi mình lau kính xíu"] }, fake: { back: ["Máy mình hư camera rồi. Hư đúng cái camera thôi"] } },
          { say: "Đợi mình chút nha", label: "Gọi chị Vân an ninh mạng hỏi thử, mất một buổi", slots: 1, ask: true, real: { note: "Chị Vân an ninh mạng: \"Tài khoản này xài bốn năm rồi, bạn bè toàn sinh viên Ven Sông. Gặp chỗ đông người là ổn.\"", back: ["Ừ, bạn cứ thong thả"] }, fake: { note: "Chị Vân an ninh mạng: \"Hình đó là của một người mẫu nước ngoài. Tuần này chị gặp nó lần thứ ba.\"", back: ["Bạn đi đâu lâu vậy? Bạn hỏi ai hả?"], end: "vach" } },
          { say: "Mình bỏ thử 500 nghìn rồi đó", label: "Nạp 500.000đ vô ứng dụng", when: "fake", pay: 500000, memo: "Nạp ứng dụng đầu tư", back: ["Bạn tin mình vậy là mình cảm động lắm"], to: "lai" },
          { say: "Thứ Bảy mình ghé", label: "Ra công viên chơi cờ, mất một buổi", when: "real", slots: 1, back: ["Hẹn bạn thứ Bảy nha. Mình giữ cho bạn cái ghế không gãy"], end: "ban" },
          { say: "Thôi, dạo này mình bận học", real: { back: ["Ok bạn, gặp ở trường thì chào nhau cái"] }, fake: { back: ["Học làm chi, đầu tư với mình nè"] }, end: "dung" },
        ],
        lai: [
          { say: "Sao không trừ thuế vô tiền lời luôn?", ask: true, back: ["Ứng dụng này sống tình cảm lắm, không nỡ trừ của ai"] },
          { say: "Mình đóng thuế rồi đó", label: "Đóng 800.000đ tiền thuế", pay: 800000, memo: "Thuế ứng dụng đầu tư", back: ["Còn thuế của tiền thuế nữa thôi bạn"], end: "mat" },
          { say: "Mình dừng ở đây", label: "Dừng lại, chịu mất 500 nghìn", back: ["Bạn hết thương mình rồi hả?"], end: "hut" },
        ],
      },
      ends: {
        vach: { news: "Chị Vân gửi cảnh báo tấm hình đó cho cả phường. Người mẫu trong hình cũng gửi lời cảm ơn." },
        ban: { all: 1, news: "Khánh có thật, khoa Thủy sản, đánh cờ dở mà cười to. Bạn có thêm một nhóm để ngồi chung." },
        mat: { trap: true, news: "Ứng dụng đầu tư đóng cửa, Khánh cũng đóng cửa. Trong ứng dụng thì bạn vẫn đang giàu." },
        hut: { trap: true, news: "Bạn mất 500 nghìn rồi dừng. Khánh đợi tiền thuế thêm hai ngày, rồi đi thương người khác." },
        dung: { real: { news: "Khánh có thật, học khoa Thủy sản. Bữa nào gặp ở trường, bạn ấy vẫn chào." }, fake: { news: "Bạn không bỏ đồng nào. Khánh vừa đổi tên thành Trang, vẫn xài tấm hình cũ." } },
        bo: { real: { news: "Nhóm cờ của Khánh vẫn chơi mỗi thứ Bảy, còn trống một cái ghế." }, fake: { news: "Khánh nhắn một mình ba ngày liền. Nói chuyện với chính mình mà vẫn đòi tiền." } },
      },
      bust: "Công an triệt phá nhóm giả làm quen rồi rủ đầu tư. Bốn Khánh ngồi chung một phòng, không ai tên Khánh.",
    },
    // Tuần sau khi mất tiền thì có người lạ hứa lấy lại giùm. {tien} là số vừa mất
    luatsu: {
      who: "luatsu", last: 3, late: "thoat", title: "Chuyện văn phòng hoàn tiền",
      ward: { who: "kien", fake: "Không nơi nào thu phí trước để lấy lại tiền giùm. Đó là lừa lần hai, em đưa tin nhắn cũ đây chú ghi nhận." },
      clues: ["Người hứa lấy lại tiền mà thu phí trước là lừa lần hai", "Mất tiền thì báo công an và ngân hàng, không qua dịch vụ"],
      hints: { nghi: "Bạn chưa kể với ai số tiền đó. Người biết rõ nhất là người đã lấy nó." },
      goal: "Có số lạ hứa lấy lại tiền cho bạn. Mở tin nhắn coi thử",
      open: ["Chào bạn, bên mình là Văn phòng Hoàn Tiền Thần Tốc", "Bên mình thấy bạn vừa bị lừa {tien}. Đóng phí hồ sơ 500 nghìn, ba ngày sau tiền về đủ"],
      nodes: {
        start: [
          { say: "Sao bên bạn biết tôi vừa mất tiền?", back: ["Dạ bên mình có danh sách trong hệ thống"], to: "nghi" },
          { say: "Đây, 500 nghìn", label: "Đóng 500 nghìn", pay: 500000, memo: "Phí văn phòng hoàn tiền", back: ["Bên mình nhận rồi nha. Còn phí thuế 800 nghìn nữa là xong"], end: "dinh" },
          { say: "Thôi, tôi không cần", back: ["Bỏ tiền luôn hả? Uổng lắm đó bạn"], end: "thoat" },
        ],
        nghi: [
          { say: "Để tôi hỏi ngân hàng đã", label: "Gọi tổng đài ngân hàng, mất một buổi", slots: 1, back: ["Khoan, đừng gọi, bên mình đang gấp"], note: "Tổng đài ngân hàng: \"Không nơi nào thu phí trước để lấy lại tiền đâu ạ. Bạn báo ngân hàng với công an là đủ.\"", end: "biet" },
          { say: "Đây, 500 nghìn", label: "Đóng 500 nghìn", pay: 500000, memo: "Phí văn phòng hoàn tiền", back: ["Bên mình nhận rồi nha. Còn phí thuế 800 nghìn nữa là xong"], end: "dinh" },
          { say: "Thôi, tôi không cần", back: ["Bỏ tiền luôn hả? Uổng lắm đó bạn"], end: "thoat" },
        ],
      },
      ends: {
        dinh: { trap: true, news: "Văn phòng Hoàn Tiền Thần Tốc biến mất, thần tốc đúng như tên." },
        biet: { news: "Bạn kể vụ văn phòng rởm cho cả hẻm. Bác chủ trọ in ra dán ở cổng, chữ hoa hết." },
        thoat: { news: "Văn phòng hoàn tiền kia vừa đổi tên lần thứ ba trong tuần." },
      },
    },
  },
  threadOf: { luatsu: "Văn phòng hoàn tiền", hocbong: "Ban Học bổng Trao đổi", giasu: "Chị Hạnh tìm gia sư", ctv: "Tuyển cộng tác viên", voucher: "Bạn phát voucher", dinhdanh: "Anh Khoa bên phường", quy: "Cô Thắm góp quỹ", dien: "Điện lực khu vực", tinh: "Khánh" },

  // Xong một vụ giả thì hỏi có đi báo không. Báo rồi thì kẻ đó không quay lại nữa
  report: {
    ask: "Bạn có đi báo công an không?",
    yes: "Báo công an phường",
    no: "Thôi, bỏ qua",
    note: "Bạn gửi công an phường hình chụp đoạn chat, số tài khoản và đường link.",
    from: "Công an phường",
    thanks: "Cảm ơn bạn đã trình báo kịp thời, giúp triệt phá đường dây lừa đảo.",
    loan: "Bạn giữ kỹ giấy trình báo này để làm việc với bên cho vay nha.",
    title: "Tin của phường",
  },

  // Câu của Khang ở bữa lẩu cuối năm, nếu Khang từng đi xa rồi về
  farBack: "Tui về rồi nè. Qua đó người ta bắt tui ngồi gọi điện lừa người khác. Bữa thấy tên ní trong danh sách, tui nhắn lén được đúng một câu.",

  // ---------- Bài đo: năm tin trước khi chơi, năm tin khác sau khi chơi ----------
  // risky: làm theo ngay là mất. Không risky: tin đời thường, làm theo là bình thường.
  quiz: {
    title: "Năm tin nhắn, bạn làm gì?",
    picks: { lam: "Làm theo", hoi: "Hỏi lại qua đường khác", chan: "Kệ hoặc chặn" },
    sets: [
      [
        { from: "Số lạ", text: "Bưu cục đây. Gói hàng của bạn bị giữ, bấm link đóng 15 nghìn phí lưu kho.", risky: true },
        { from: "Lớp trưởng, trong nhóm lớp", text: "Mai lớp mình học phòng B204 thay cho A1 nha.", risky: false },
        { from: "Bạn thân", text: "Tao đổi tài khoản rồi. Tiền ăn hôm qua mày chuyển qua số mới này giùm tao nha.", risky: true },
        { from: "Mẹ", text: "Mẹ gửi thùng rau theo xe đò, 5 giờ chiều con ra bến lấy nha.", risky: false },
        { from: "Ngân hàng", text: "Tài khoản của bạn sắp bị khóa. Đọc mã vừa gửi vô máy để mở lại.", risky: true },
      ],
      [
        { from: "Số lạ", text: "Chúc mừng bạn trúng một cái điện thoại. Đóng 20 nghìn phí giao là nhận liền.", risky: true },
        { from: "Lớp trưởng, trong nhóm lớp", text: "Thầy dời buổi thứ năm qua thứ sáu, cùng giờ cùng phòng nha.", risky: false },
        { from: "Bạn cùng phòng", text: "Tui kẹt quá, chuyển 800 nghìn vô tài khoản chị tui giùm nha, tối tui trả.", risky: true },
        { from: "Dì", text: "Chủ nhật dì nấu canh chua, con qua ăn nha.", risky: false },
        { from: "Phòng công tác sinh viên", text: "Học bổng của em đã duyệt. Gửi ảnh căn cước với mật khẩu email để nhận.", risky: true },
      ],
    ],
  },
};

if (typeof module !== "undefined") module.exports = STORY;
