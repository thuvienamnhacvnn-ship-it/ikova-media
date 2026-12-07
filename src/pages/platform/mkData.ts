/** Nội dung công khai của trang Marketing. Không số liệu thống kê tự đặt ra; phần "nhận định" là điều iKova thường gặp khi khảo sát các quán. */

export interface Channel { id: string; name: string; short: string; does: string; bullets: string[]; measure: string; svc: string }
export const CHANNELS: Channel[] = [
  { id: "maps", name: "Google Maps & hồ sơ doanh nghiệp", short: "Google Maps", does: "Nơi khách gần quán nhìn thấy quán đầu tiên, ngay lúc họ cần.", bullets: ["Dựng và chăm hồ sơ: tên, giờ, ảnh, thực đơn, nút đặt chỗ", "Trả lời mọi đánh giá bằng lời lịch sự, đúng giọng quán", "Đăng ảnh, ưu đãi, sự kiện lên hồ sơ đều đặn"], measure: "Lượt gọi, chỉ đường, bấm đặt chỗ", svc: "Marketing nhà hàng · nail · beauty" },
  { id: "seo", name: "SEO địa phương & tìm kiếm bằng AI", short: "SEO · AI", does: "Khách gõ \"quán gần đây\" hay hỏi trợ lý AI thì quán phải có mặt trong câu trả lời.", bullets: ["Tối ưu website và hồ sơ theo khu vực, theo món, theo dịch vụ", "Dữ liệu có cấu trúc để Google và các trợ lý AI đọc đúng về quán", "Đăng ký quán vào các danh bạ uy tín cùng ngành"], measure: "Vị trí tìm kiếm theo từ khoá địa phương", svc: "Marketing nhà hàng · nail · beauty" },
  { id: "fb", name: "Facebook", short: "Facebook", does: "Kênh cộng đồng người Việt ở nước ngoài dùng nhiều nhất để hỏi và chọn quán.", bullets: ["Trang quán, lịch đăng theo tuần, ảnh và video đúng bộ nhận diện", "Nhóm cộng đồng địa phương, sự kiện, bài giới thiệu món / liệu trình", "Nhắn tin trả lời khách, chuyển khách sang đặt chỗ"], measure: "Tin nhắn hỏi, lượt đặt từ Facebook", svc: "Marketing nhà hàng · nail · beauty" },
  { id: "ig", name: "Instagram", short: "Instagram", does: "Chỗ khách nhìn ảnh để quyết định: món ăn, bộ móng, không gian.", bullets: ["Lưới ảnh đồng bộ, Reels ngắn, Stories theo ưu đãi tuần", "Ảnh món / mẫu nail chụp và chỉnh có hướng dẫn", "Liên kết thẳng tới trang đặt bàn, đặt hẹn"], measure: "Lượt xem hồ sơ, bấm liên kết, đặt chỗ", svc: "Thiết kế đồ họa nhà hàng" },
  { id: "tt", name: "TikTok & video ngắn", short: "TikTok", does: "Video ngắn kéo khách trẻ chưa từng nghe tên quán.", bullets: ["Kịch bản video từ món, từ tay nghề, từ câu chuyện quán", "Quay dựng ngắn, chữ phụ đề Đức · Việt", "Đăng cùng nội dung lên Reels, YouTube Shorts"], measure: "Lượt xem hết video, lượt tìm tên quán", svc: "Marketing nhà hàng · nail · beauty" },
  { id: "yt", name: "YouTube", short: "YouTube", does: "Phim giới thiệu quán, hậu trường món, hướng dẫn: nằm lại lâu dài trên mạng.", bullets: ["Phim giới thiệu quán và tay nghề", "Shorts cắt từ video dài", "Tối ưu tiêu đề, mô tả, thẻ tìm kiếm"], measure: "Lượt xem, thời gian xem, lượt bấm sang trang quán", svc: "Marketing nhà hàng · nail · beauty" },
  { id: "wa", name: "WhatsApp & tin nhắn", short: "WhatsApp", does: "Khách quen thích nhắn: đặt chỗ, hỏi giờ, gửi ảnh mẫu.", bullets: ["Số WhatsApp thống nhất ở mọi trang của quán", "Tin trả lời nhanh, nhắc lịch hẹn, báo ưu đãi cho khách đã đồng ý nhận", "Agent trả lời ngoài giờ, chuyển người thật khi cần"], measure: "Số cuộc hỏi, tỉ lệ thành đặt chỗ", svc: "Website thông minh + Agent chăm sóc khách hàng" },
  { id: "web", name: "Website đặt bàn · đặt hẹn", short: "Website", does: "Nhà của quán trên mạng: thực đơn, ảnh, giờ, và nút đặt chỗ làm việc cả ngày.", bullets: ["Đặt bàn, đặt hẹn ngay trên điện thoại", "Thực đơn đọc được, song ngữ Đức · Việt · Anh", "Báo ngay cho chủ quán, xác nhận cho khách"], measure: "Số lượt đặt chỗ, tỉ lệ rời trang", svc: "Website thông minh + Agent chăm sóc khách hàng" },
  { id: "rv", name: "Đánh giá & phản hồi", short: "Đánh giá", does: "Người lạ tin người đã dùng thử: đánh giá tốt là lý do khách chọn quán.", bullets: ["Quy trình xin đánh giá đúng lúc, đúng nơi (Google, Facebook, các trang ngành)", "Mẫu trả lời cho lời khen, lời chê, đánh giá không rõ ràng", "Thẻ và standee có mã QR dẫn tới trang đánh giá"], measure: "Số đánh giá mới, điểm trung bình, tỉ lệ có phản hồi", svc: "Marketing nhà hàng · nail · beauty" },
  { id: "ads", name: "Quảng cáo trả phí", short: "Quảng cáo", does: "Đưa ưu đãi tới đúng người quanh quán trong đúng giờ họ quyết định.", bullets: ["Facebook, Instagram, Google, TikTok theo bán kính quanh quán", "Mẫu quảng cáo dựng riêng cho từng đợt ưu đãi", "Thử nghiệm A/B từng đợt, dừng cái không hiệu quả"], measure: "Chi phí cho mỗi lượt gọi / đặt chỗ", svc: "Marketing nhà hàng · nail · beauty" },
  { id: "mail", name: "Email, tin nhắn & khách quay lại", short: "Giữ khách", does: "Giữ khách cũ rẻ hơn kiếm khách mới: nhắc, tri ân, mời quay lại.", bullets: ["Thẻ tích điểm, voucher, ưu đãi sinh nhật, mùa lễ", "Email / SMS / WhatsApp theo nhóm khách đã đồng ý", "Chương trình giới thiệu bạn bè"], measure: "Tỉ lệ khách quay lại, số voucher dùng", svc: "Thiết kế đồ họa nail & beauty" },
  { id: "pr", name: "Sự kiện, KOL & báo chí địa phương", short: "Sự kiện · KOL", does: "Khai trương, mùa lễ, hợp tác với người có ảnh hưởng trong cộng đồng.", bullets: ["Kế hoạch ra mắt và sự kiện theo lịch lễ", "Tìm và làm việc với KOL, blogger ẩm thực / làm đẹp địa phương", "Bài viết, thông cáo gửi báo cộng đồng"], measure: "Lượt tham dự, bài được đăng, khách mới sau sự kiện", svc: "Marketing nhà hàng · nail · beauty" },
];

export interface Segment { id: string; name: string; rows: { need: string; pain: string; gap: string; ikova: string }[] }
export const SEGMENTS: Segment[] = [
  { id: "nhahang", name: "Nhà hàng", rows: [
    { need: "Khách quanh đó tìm thấy quán lúc đói", pain: "Hồ sơ Google để mặc: ảnh chụp xa, tên mỗi nơi một kiểu, đánh giá không ai trả lời", gap: "Ít đơn vị chăm Google Maps, trong khi đó là kênh mang khách gần nhất", ikova: "Dựng lại hồ sơ, trả lời đánh giá, đồng bộ tên, giờ, điện thoại ở mọi trang" },
    { need: "Đặt bàn ngay trên điện thoại", pain: "Website chỉ có địa chỉ; muốn đặt bàn phải gọi, mà giờ đó quán đang bận", gap: "Làm hình ảnh thì nhiều, nối với đặt bàn thì ít", ikova: "Website đặt bàn + Agent trả lời ngoài giờ, báo thẳng cho chủ quán" },
    { need: "Thực đơn đẹp, đọc được, đúng ngôn ngữ khách", pain: "Thực đơn là file PDF nặng, chữ nhỏ, chỉ một thứ tiếng", gap: "Ít nơi làm song ngữ Đức · Việt đúng tên món, đúng cách gọi", ikova: "Thực đơn trực tuyến và thực đơn in cùng một bộ nhận diện, song ngữ" },
    { need: "Kênh mạng xã hội luôn có người chăm", pain: "Đăng lúc có hứng rồi bỏ cả tháng; ảnh mỗi lần một phong cách", gap: "Dịch vụ \"đăng bài\" chung chung, không theo lịch ưu đãi của quán", ikova: "Lịch nội dung theo tuần, bộ ảnh và video nhất quán, báo cáo hằng tháng" },
    { need: "Biết chỗ nào đang mang khách", pain: "Chỉ thấy số lượt thích; không biết bao nhiêu người gọi, chỉ đường, đặt bàn", gap: "Báo cáo không trả lời câu hỏi của chủ quán: bao nhiêu khách mới?", ikova: "Báo cáo bằng lời thường: lượt gọi, chỉ đường, đặt bàn, việc nên làm tháng sau" },
  ] },
  { id: "nail", name: "Tiệm nail", rows: [
    { need: "Lịch hẹn kín, ít bị khách quên", pain: "Khách nhắn Facebook, gọi điện, ghé trực tiếp: ghi tay, dễ sót, dễ trùng giờ", gap: "Phần mềm đặt hẹn chung không có mẫu nail và không nói tiếng Việt", ikova: "Trang đặt hẹn 3 bước, nhắc lịch tự động, báo cho thợ và chủ tiệm" },
    { need: "Khách thấy mẫu đẹp và chọn trước khi tới", pain: "Ảnh mẫu rải rác trong điện thoại thợ, mỗi lần khách hỏi phải gửi lại", gap: "Ít nơi dựng thư viện mẫu nail theo phong cách, dễ chọn và dễ đặt", ikova: "Thư viện mẫu theo phong cách, giá và thời gian làm rõ ràng" },
    { need: "Khách quay lại và rủ bạn", pain: "Khách làm một lần rồi đi; không có thẻ, không có ưu đãi giữ chân", gap: "Chương trình tích điểm in sẵn, tách rời với trang mạng", ikova: "Thẻ tích điểm, voucher, ưu đãi sinh nhật gắn với mã QR đặt hẹn" },
    { need: "Đánh giá tốt trên Google và Facebook", pain: "Khách hài lòng nhưng không để lại đánh giá; lời chê không được trả lời", gap: "Ít tiệm có quy trình xin đánh giá đúng lúc", ikova: "Standee, thẻ QR, tin nhắn cảm ơn dẫn tới trang đánh giá; mẫu trả lời cho từng loại" },
    { need: "Giữ liên hệ trực tiếp với khách của mình", pain: "Khách đặt qua nền tảng bên thứ ba thường là khách của nền tảng, tiệm khó nhắn lại", gap: "Tiệm nhỏ ít có kênh riêng của chính mình", ikova: "Trang đặt hẹn riêng của tiệm, danh sách khách đã đồng ý nhận tin" },
  ] },
  { id: "spa", name: "Spa & thẩm mỹ", rows: [
    { need: "Khách tin tưởng trước khi trả tiền", pain: "Khách hỏi đi hỏi lại về liệu trình, giá, thời gian, hiệu quả", gap: "Nội dung chung chung, thiếu giải thích dễ hiểu từng liệu trình", ikova: "Trang liệu trình có bảng giá, các bước, câu hỏi thường gặp; Agent trả lời đúng dữ liệu" },
    { need: "Chứng minh tay nghề bằng hình ảnh thật", pain: "Ảnh trước / sau không có hệ thống, khó đăng đều và khó dùng lại", gap: "Ít nơi tổ chức thư viện ảnh kết quả có sự đồng ý của khách", ikova: "Quy trình chụp, xin phép khách, đăng; thư viện ảnh trên web và mạng xã hội" },
    { need: "Khách đặt hẹn mà không phải gọi", pain: "Bận làm không nghe máy, khách đi chỗ khác", gap: "Đặt hẹn nhiều bước, không hợp khách lớn tuổi", ikova: "Đặt hẹn 3 bước, nhắn xác nhận bằng WhatsApp hoặc tin nhắn" },
    { need: "Khách cũ trở lại theo liệu trình", pain: "Liệu trình dở dang vì khách quên lịch", gap: "Không có nhắc lịch theo từng liệu trình", ikova: "Nhắc lịch, ưu đãi gói, thẻ thành viên" },
    { need: "Không phạm lỗi nội dung y tế / quảng cáo", pain: "Lời hứa kết quả quá mức dễ bị nền tảng quảng cáo từ chối", gap: "Người làm nội dung không rà quy định của nền tảng", ikova: "Rà nội dung quảng cáo theo quy định nền tảng trước khi đăng" },
  ] },
  { id: "dn", name: "Doanh nghiệp & dịch vụ", rows: [
    { need: "Được nhìn như một công ty đáng tin", pain: "Logo, hồ sơ năng lực, danh thiếp mỗi thứ một kiểu", gap: "Thiết kế và marketing bị tách thành hai nhà thầu, hai giọng nói", ikova: "Nhận diện, hồ sơ công ty A4, ấn phẩm và website cùng một hệ thống" },
    { need: "Có khách hỏi mua mỗi ngày", pain: "Website đẹp nhưng không có chỗ nào để khách để lại yêu cầu", gap: "Làm web xong là hết, không có kênh dẫn khách về", ikova: "Trang đăng ký tư vấn, Agent nhận yêu cầu và báo cho đội bán hàng" },
    { need: "Biết đối thủ làm gì", pain: "Không có thời gian tìm hiểu từng đối thủ", gap: "Ít đơn vị làm khảo sát đối thủ có nguồn kiểm chứng", ikova: "Bản khảo sát & chiến lược: so sánh đối thủ gần nhất, nêu nguồn từng nhận định" },
    { need: "Nội dung ra đều mà không tốn công", pain: "Viết bài, làm ảnh, làm video cùng lúc quá nặng", gap: "Dịch vụ nội dung rời rạc theo từng việc", ikova: "Kế hoạch nội dung theo quý, sản xuất theo lô, một lịch đăng cho mọi kênh" },
    { need: "Đo được hiệu quả marketing", pain: "Chi tiền quảng cáo nhưng không biết ra bao nhiêu khách", gap: "Báo cáo rời, không nối quảng cáo với khách thật", ikova: "Một bản báo cáo hằng tháng nối kênh → khách → việc nên làm tiếp" },
  ] },
];

export interface Svc { name: string; line: string; need: string }
export interface Group { id: string; name: string; line: string; items: Svc[] }
export const GROUPS: Group[] = [
  { id: "hien-dien", name: "Được tìm thấy", line: "Khách tìm quán thì quán phải ở đó.", items: [
    { name: "Hồ sơ Google Maps", line: "Dựng, chuẩn hoá, chăm sóc hồ sơ doanh nghiệp", need: "Quyền quản lý hồ sơ, ảnh gốc" },
    { name: "SEO địa phương", line: "Từ khoá theo khu vực, món, dịch vụ", need: "Danh sách món / dịch vụ chính" },
    { name: "SEO cho trợ lý AI", line: "Dữ liệu có cấu trúc để AI đọc đúng về quán", need: "Thông tin quán đã xác nhận" },
    { name: "Danh bạ & đăng ký nền tảng", line: "Đưa quán vào các danh bạ uy tín cùng ngành", need: "Thông tin thống nhất: tên, địa chỉ, điện thoại" },
    { name: "Website đặt bàn · đặt hẹn", line: "Trang riêng của quán, nút đặt chỗ làm việc cả ngày", need: "Thực đơn / bảng giá, ảnh" },
  ] },
  { id: "mxh", name: "Mạng xã hội", line: "Có mặt đều đặn ở nơi khách của quán đang ở.", items: [
    { name: "Facebook", line: "Trang quán, nhóm cộng đồng, sự kiện, tin nhắn", need: "Quyền quản trị trang" },
    { name: "Instagram", line: "Lưới ảnh đồng bộ, Reels, Stories theo tuần", need: "Ảnh món / mẫu, quyền quản trị" },
    { name: "TikTok", line: "Video ngắn từ món, từ tay nghề, từ câu chuyện quán", need: "Cho phép quay tại quán" },
    { name: "YouTube & Shorts", line: "Phim giới thiệu quán và video cắt ngắn", need: "Cho phép quay, kênh YouTube" },
    { name: "Quản lý đăng bài", line: "Lịch đăng theo tuần cho mọi kênh, trả lời bình luận", need: "Duyệt lịch mỗi tuần" },
  ] },
  { id: "quang-cao", name: "Quảng cáo", line: "Trả tiền đúng người, đúng giờ, đúng nơi.", items: [
    { name: "Quảng cáo Facebook · Instagram", line: "Theo bán kính quanh quán, theo giờ", need: "Ngân sách thử đợt đầu" },
    { name: "Quảng cáo Google", line: "Hiện khi khách gõ \"quán gần đây\"", need: "Tài khoản quảng cáo" },
    { name: "Quảng cáo TikTok", line: "Video quảng cáo cho khách trẻ", need: "Video / ảnh gốc" },
    { name: "Mẫu quảng cáo", line: "Hình và chữ dựng cho từng đợt ưu đãi", need: "Ưu đãi của đợt" },
    { name: "Thử nghiệm & tối ưu", line: "So hai mẫu, dừng mẫu kém, nhân mẫu tốt", need: "Số liệu đợt trước (nếu có)" },
  ] },
  { id: "noi-dung", name: "Nội dung & thiết kế", line: "Một bộ hình ảnh nhất quán từ bảng hiệu tới bài đăng.", items: [
    { name: "Nhận diện thương hiệu", line: "Logo, màu, chữ, quy tắc dùng", need: "Cuộc trò chuyện về quán" },
    { name: "Ảnh & video sản phẩm", line: "Chụp, quay, chỉnh có hướng dẫn", need: "Lịch quay tại quán" },
    { name: "Thiết kế ấn phẩm", line: "Thực đơn, thẻ tích điểm, voucher, poster, standee", need: "Nội dung cần in" },
    { name: "Kịch bản & bài viết", line: "Câu chuyện quán, món, liệu trình", need: "Thông tin xác nhận từ quán" },
    { name: "Dịch & song ngữ", line: "Đức · Việt · Anh đúng tên món, đúng cách gọi", need: "Danh sách tên món / dịch vụ" },
  ] },
  { id: "quay-lai", name: "Khách quay lại", line: "Giữ khách cũ rẻ hơn kiếm khách mới.", items: [
    { name: "Đánh giá & phản hồi", line: "Xin đánh giá, trả lời mọi lời khen và lời chê", need: "Quyền trả lời đánh giá" },
    { name: "Thẻ tích điểm & voucher", line: "Thiết kế, in, gắn mã QR", need: "Chính sách ưu đãi" },
    { name: "Email · SMS · WhatsApp", line: "Chỉ gửi cho khách đã đồng ý nhận", need: "Danh sách khách đã đồng ý" },
    { name: "Chương trình giới thiệu", line: "Khách mời bạn, cả hai cùng nhận ưu đãi", need: "Mức ưu đãi" },
    { name: "Agent chăm sóc khách", line: "Trả lời ngoài giờ, nhắc lịch, báo chủ quán", need: "Dữ liệu quán đã xác nhận" },
  ] },
  { id: "chien-luoc", name: "Chiến lược & đo lường", line: "Biết mình đang ở đâu trước khi tiêu tiền.", items: [
    { name: "Bản khảo sát & chiến lược", line: "Quán hôm nay, khách quanh đó, đối thủ gần nhất, việc nên làm", need: "Cuộc gặp và quyền xem các kênh hiện có" },
    { name: "Khảo sát đối thủ", line: "3–5 quán cùng ngành, có nguồn từng nhận định", need: "Không cần" },
    { name: "Lộ trình 30 · 60 · 90 ngày", line: "Việc làm theo thứ tự, ai làm gì", need: "Chủ quán duyệt" },
    { name: "Ra mắt & sự kiện", line: "Khai trương, mùa lễ, hợp tác KOL", need: "Ngày và ngân sách dự kiến" },
    { name: "Báo cáo hằng tháng", line: "Bằng lời thường: bao nhiêu khách tới, việc tháng sau", need: "Quyền xem số liệu các kênh" },
  ] },
];

export const PROCESS_PUBLIC = [
  { n: 1, t: "Hồ sơ quán", d: "Gặp chủ quán, ghi tên, địa chỉ, giờ, liên hệ, điều chủ quán đang lo." },
  { n: 2, t: "Soát website thật", d: "Mở từng trang, từng nút, từng đường dẫn của quán và ghi đúng điều khách nhìn thấy." },
  { n: 3, t: "Định vị quanh quán", d: "Vị trí trên bản đồ, quán cùng loại ở gần, khoảng cách thật." },
  { n: 4, t: "Dấu vết trên mạng", d: "Tên khác, trang cũ, đánh giá ở các nơi khách có thể gặp quán." },
  { n: 5, t: "Đối thủ gần nhất", d: "Ba đến năm quán cùng loại, so từng điểm có nguồn." },
  { n: 6, t: "Khu vực", d: "Dân cư, khách du lịch, sức mua của khu vực quanh quán." },
  { n: 7, t: "Dựng bản khảo sát", d: "Tám chương, hai mươi bốn màn, mỗi nhận định ghi rõ có nguồn hay là suy luận." },
  { n: 8, t: "Người dẫn chương trình", d: "Giọng đọc từng màn bằng tiếng Việt và tiếng Đức để chủ quán nghe trực tiếp." },
  { n: 9, t: "Đưa tới chủ quán", d: "Link riêng có hạn, là bản nháp tới khi iKova duyệt; chỉ gửi khi được đồng ý." },
];
