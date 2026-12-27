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
      },
      nodes: {
        start: [
          { say: "Dạ, có nhầm lẫn gì không anh?", back: ["Nhầm sao được. Tên em, lớp em, số phòng em, tôi đọc ra hết nè.", "Bật camera lên cho tôi xác minh. Không thì tối nay tôi gửi công văn về trường."], to: "ep" },
          { say: "Vậy sáng mai em cầm căn cước ra phường", back: ["Ra phường chi cho cực, xếp hàng cả buổi.", "Tôi gửi em cái link. Cài ứng dụng vô, hai phút là xong."], to: "link" },
          { say: "Công an phường mà gọi bằng số di động hả anh?", back: ["Số... số nghiệp vụ. Điện thoại bàn đang sạc pin.", "Không tin thì coi giấy triệu tập đi. Có dấu đỏ đàng hoàng."], to: "giay" },
        ],
        ep: [
          { say: "Dạ, để em bật camera", back: ["Tốt. Giờ cài thêm ứng dụng này cho nhanh. Tôi chỉ em từng nút."], to: "link" },
          { say: "Anh cứ gửi. Mai em hỏi thầy cô có công văn nào không", back: ["Em... em thách thức tôi hả? Em có biết tôi là ai không?"], to: "cuoi" },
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
        het: { page: ["Hắn tự cúp máy", "Bạn không nói câu nào. Hắn dọa đủ bốn câu, hết bài, rồi cúp. Hạn chót là do hắn đặt ra, qua giờ đó không có chuyện gì xảy ra."], news: "Số lạ bữa trước gọi tiếp qua nhà khác." },
      },
      lesson: "Công an không yêu cầu cài ứng dụng hay làm giấy tờ qua điện thoại. Cúp máy, tự tra số của phường rồi gọi lại.",
      // Tuần sau hắn gọi tới mẹ. Mẹ biết trước thì mẹ cúp máy, không biết thì mẹ mất tiền
      momSafe: ["Con oi hom qua co nguoi xung cong an goi me", "Me nho con ke nen me cup may lien. Me con la no mot cau"],
      momHit: ["Con oi hom qua co nguoi xung cong an goi me", "Me so qua chuyen 500 nghin roi. Con co nghe ai bi vay chua con"],
    },
    // Tuần sau khi mất tiền thì có người lạ hứa lấy lại giùm. {tien} là số vừa mất
    luatsu: {
      who: "luatsu", last: 3, late: "thoat", title: "Chuyện văn phòng hoàn tiền",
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
  threadOf: { luatsu: "Văn phòng hoàn tiền" },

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
