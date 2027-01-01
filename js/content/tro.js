// Đoạn mở đầu ván 9 tháng: xuống xe, đi coi bốn phòng trọ có thật và một phòng chỉ có trên mạng.
// Giá và phút rảnh của từng phòng nằm ở HOMES trong js/game/rules.js. Luật đi coi phòng nằm ở js/game/tro.js.
// look: [tọa độ tính như trong phòng 04, chỗ nên ngó, thấy gì]. ask: [mình hỏi, chủ trả lời].

const TRO = {
  khang: {
    hello: "Ní ơi, tui nè! Khang đồng hương, người đòi ở ghép á. Xe chạy sáu tiếng, tui ngủ hết năm tiếng rưỡi. Giờ tụi mình chưa có chỗ ở. Ní đi coi phòng đi, tui ngồi đây giữ vali. Việc nặng cứ để tui.",
    again: "Sao rồi ní? Vali vẫn còn đủ. Tui thì bớt một ổ bánh mì.",
    tips: [
      ["Coi phòng thì coi cái gì?", "Mẹ tui dặn ba điều: gặp chủ thiệt, bước chân vô phòng thiệt, lấy giấy thiệt. Đủ ba cái đó rồi mới tới cái thứ tư là tiền."],
      ["Ở đâu thì hợp?", "Gần thì mắc mà rảnh nhiều. Xa thì rẻ mà đi lại hết giờ. Ở đâu tui cũng ngáy như nhau, khỏi tính."],
      ["Lỡ có ai đòi cọc trước thì sao?", "Chưa thấy cái phòng mà đòi tiền thì cái phòng đó ở trong tưởng tượng. Mà tiền thì ở trong ví ní."],
    ],
    go: "Để mình đi coi",
  },
  rooms: [
    { id: "chungcu", who: "doi", name: "Chung Cư Mini Bờ Bắc", room: "Phòng 1A", at: "ngay cạnh bến xe", owner: "chú Đợi bảo vệ",
      ad: "Phòng mới, máy giặt riêng, thang máy tùy tâm trạng.", good: "Gần trạm xe buýt, có máy giặt trong phòng", bad: "Mắc nhất, tháng nào cũng phải đi làm đều",
      ask: [["Cháu qua coi phòng được không chú?", "Được chớ. Chú ngồi ngay sảnh. Coi đã rồi hãy tính, phòng không chạy đi đâu, thang máy cũng vậy."], ["Có phải cọc trước không chú?", "Cọc thì ký giấy tại bàn này, có dấu. Ai nhắn riêng đòi cọc là không phải chú."]],
      hello: "Cháu coi phòng 1A hả? Cửa kế bên đó, mở sẵn. Chú trông tòa nhà, hợp đồng có tên chủ, có dấu. Tiền phòng đầu tháng đóng cho bác chủ trọ hẻm 417, bác thu giùm cả mấy dãy.",
      look: [[[-2.75, 1.1, 18.8], "Cái máy giặt", "Máy giặt chạy thiệt. Trong lồng còn một chiếc vớ của người thuê trước, đang chờ đoàn tụ."], [[-2.7, 1.85, 18.3], "Sau lưng bức tranh", "Nhấc tranh lên coi có giấu vết nứt không. Tường khô rang. Đằng sau chỉ có tờ giấy ghi: ngó kỹ dữ."]] },
    { id: "ktx", who: "nghiem", name: "Ký Túc Xá Bờ Bắc", room: "Phòng 101", at: "cuối khu Bờ Bắc", owner: "chú Nghiêm quản lý",
      ad: "Rẻ nhất thành phố. Nội quy dài nhất thành phố.", good: "Rẻ nhất, tiền dư để dành được", bad: "Xa trường nhất, đi lại tốn giờ",
      ask: [["Em qua coi phòng được không chú?", "Được, trước 10 giờ rưỡi. Sau giờ đó thì coi cái cổng."], ["Có phải cọc trước không chú?", "Ký túc xá không nhận cọc qua tin nhắn. Tới phòng quản lý, đóng tiền, lấy biên lai đỏ."]],
      hello: "Tới coi phòng hả? Phòng 101 sát bên, cửa mở. Đổ rác theo lịch dán trên tường. Tiền phòng thì bác chủ trọ hẻm 417 thu giùm đầu tháng, có biên lai. Tên chú là Nghiêm, chú nói trước vậy thôi.",
      look: [[[-2.7, 1.95, 19.1], "Bảng phân công đổ rác", "Thứ Hai Khang, thứ Ba Khang, thứ Tư Khang. Chưa dọn vô mà Khang đã có lịch rồi, chắc trùng tên."], [[-2.95, 0.95, 18.2], "Tủ khóa sắt", "Khóa chắc, mỗi người một ngăn. Ngăn số 3 còn nguyên gói mì với mảnh giấy: của để dành cho người tới sau."]] },
    { id: "kenh", who: "suong", name: "Trọ Bờ Kênh cô Sương", room: "Phòng nhìn ra kênh", at: "đầu phía tây bờ kênh", owner: "cô Sương",
      ad: "Gió mát, nước lặng, cô chủ hiền. Mưa lớn thì có thêm âm thanh.", good: "Rẻ, mát, ngó ra kênh", bad: "Mái dột một chỗ, hơi xa trường",
      ask: [["Con qua coi phòng được không cô?", "Qua đi con, cô ngồi trước cửa nè. Đi đường bờ kênh cho mát."], ["Có phải cọc trước không cô?", "Coi đã con. Ưng thì đưa cọc, cô viết giấy. Chưa ưng thì ngồi uống miếng nước rồi về."]],
      hello: "Con coi phòng hả? Vô đi, cửa mở đó. Cô nói thiệt là có một chỗ dột, cô để sẵn cái xô. Tiền phòng đầu tháng con đóng cho bác chủ trọ bên hẻm 417, bác với cô tính chung sổ.",
      look: [[[-2.8, 0.55, 19.05], "Cái xô dưới vết ố", "Ngay trên đầu là vết ố hình con vịt. Cô Sương nói thiệt: mưa lớn mới dột, mỗi lần được nửa xô."], [[-2.75, 1.75, 18.2], "Vách ván với cây chèo", "Gõ thử, vách kín, không mọt. Cây chèo treo chắc. Cô Sương nói nước lên cao quá thì nó hết là đồ trang trí."]] },
    { id: "hem", who: "bac", name: "Phòng 04, hẻm 417", room: "Phòng 04", at: "bên kia cầu, giữa hẻm", owner: "bác chủ trọ",
      ad: "Gần trường, hàng xóm đông vui. Có gà.", good: "Gần trường, gần quán, hàng xóm hay giúp nhau", bad: "Con gà gáy không theo giờ nào hết",
      ask: [["Con qua coi phòng được không bác?", "Qua đi con, qua cầu rồi đi thẳng vô hẻm. Bác ngồi trước nhà, cái quạt nan là bác."], ["Có phải cọc trước không bác?", "Chưa coi mà cọc gì con. Coi xong, ưng rồi, bác viết giấy, ký tên, con cầm một tờ."]],
      hello: "Coi phòng 04 hả con? Cửa mở kế bên đó, vô coi cho kỹ. Giấy tờ bác viết tay mà đủ chữ ký. Mỗi tội có con gà, nó gáy theo cảm hứng.",
      look: [[[-2.7, 1.1, 22.3], "Ổ khóa cửa", "Ổ khóa chắc, chìa có hai cái. Bác chủ trọ nói cái thứ ba bác đang kiếm."], [[-2.75, 1.5, 18.85], "Cửa sổ ngó ra hẻm", "Mở ra là nghe tiếng chổi, tiếng rao bánh mì, tiếng gà. Ồn vừa đủ để khỏi buồn."]] },
  ],
  fake: { id: "gia", who: "bong", name: "Studio Ánh Trăng Cao Cấp", owner: "Chủ Nhà Dễ Thương", at: "địa chỉ gửi riêng",
    price: 900000, ad: "Full nội thất, máy lạnh, ban công ngắm trăng. Chỉ 900K. Còn đúng 1 phòng, 7 người đang hỏi!!!",
    open: ["Chào em iu, phòng đẹp như hình luôn nha", "Mà sáng giờ 7 người hỏi rồi. Em chuyển cọc 500K giữ chỗ liền, chị gỡ tin cho"],
    ask: [
      ["Mình qua coi phòng trước được không?", "Chị đang đi công tác, chìa khóa cũng đi công tác. Em cọc đi rồi chị chỉ chỗ lấy chìa nha."],
      ["Cho mình xin số nhà", "Số 9 Bờ Bắc nha em. Mà khỏi qua mắc công, cọc là có phòng liền à."],
      ["Ủa, hình này giống hình Chung Cư Mini lật ngược?", "Ờ... hai phòng đó là chị em sinh đôi. Em hỏi kỹ quá, sáng giờ có ai hỏi đâu. Cọc đi em."],
    ],
    paid: ["Chị nhận rồi nha. Giờ chị đi tìm cái phòng, à nhầm, cái chìa khóa", "Người này đã chặn bạn."],
    nine: "Số 9 là tiệm giặt của cô mà con. Ở đây cho thuê được mỗi cái máy sấy. Con là đứa thứ ba cầm địa chỉ này tới trong tuần, mấy đứa kia lỡ cọc hết rồi.",
    nineAsk: "Cô ơi, số 9 có phòng cho thuê không?",
    flagged: "Sàn đã gỡ tin này. Cảm ơn bạn, có thêm 6 người đang hỏi vừa thoát.",
    lesson: "Chưa gặp chủ, chưa bước vô phòng, chưa có giấy thì chưa cọc.",
  },
  ready: "Coi hai chỗ trong phòng rồi quay lại đây. Người coi kỹ thì trả giá được.",
  haggle: "Coi kỹ vậy thì bớt 200K tháng đầu, coi như tiền công ngó.",
  hurry: "Chưa coi kỹ mà thuê luôn hả? Cũng được, mà khỏi trả giá nha.",
  done: { hem: "Chìa phòng 04 nè con. Mất thì kiếm trong túi áo hôm qua trước.", kenh: "Chìa nè con. Cái xô thì cô cho luôn, khỏi trả.", ktx: "Ký vô đây. Chìa 101. Khang có tên trong lịch đổ rác sẵn rồi.", chungcu: "Chìa 1A của cháu. Thang máy thì cháu khỏi cần, may ghê." },
};

if (typeof module !== "undefined") module.exports = TRO;
