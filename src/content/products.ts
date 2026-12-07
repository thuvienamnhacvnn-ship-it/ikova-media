/** Dữ liệu trang sản phẩm chuyên sâu + biểu mẫu đặt hàng của từng dịch vụ.
 *  Tuỳ chọn chỉ là gợi ý tham khảo; iKova xác nhận lại khi báo đơn. KHÔNG ghi giá, số lượng tối thiểu hay thời gian khi chưa có số thật. */
import type { PortalId } from "../lib/geometry";

export interface Field { key: string; label: string; type: "select" | "multi"; options: string[] }
export interface ProductInfo {
  /** dùng cho ai */
  fit: string[];
  /** các bước làm việc */
  steps: { t: string; d: string }[];
  fields: Field[];
  /** nhãn ô kích thước / số lượng */
  qtyLabel: string;
  sizeLabel: string;
  sizeHint: string;
  /** cần logo / thương hiệu? */
  brand: boolean;
  cta: string;
}

const STEPS_MENU = [
  { t: "Nhận logo & nội dung", d: "Gửi logo, danh sách món, giá. File chưa chuẩn thì iKova dựng lại." },
  { t: "Duyệt bản thiết kế", d: "Xem bản dựng đúng kích thước thật. Sửa đến khi hài lòng." },
  { t: "Làm mẫu thử", d: "Làm một chiếc thử trên đúng vật liệu để duyệt màu, độ sâu nét." },
  { t: "Sản xuất đồng loạt", d: "Làm cả lô đồng đều theo mẫu đã duyệt, kiểm từng chiếc." },
  { t: "Giao hàng", d: "Đóng gói và giao. Ảnh thành phẩm gửi trước khi giao." },
];
const STEPS_DIGI = [
  { t: "Khảo sát nhu cầu", d: "Hiểu quy trình hiện tại, ai dùng, dùng ở đâu." },
  { t: "Dựng bản chạy thử", d: "Một bản dùng được sớm để anh/chị xem và góp ý chỉnh." },
  { t: "Gắn dữ liệu thật", d: "Nhập dữ liệu của doanh nghiệp, kiểm câu trả lời / kết quả." },
  { t: "Chạy thử tại chỗ", d: "Chạy với người dùng thật, ghi lỗi, sửa." },
  { t: "Bàn giao & theo dõi", d: "Hướng dẫn sử dụng, báo cáo định kỳ, chỉnh khi nhu cầu đổi." },
];
const STEPS_MKT = [
  { t: "Khảo sát", d: "Xem hiện trạng: website, bản đồ, đánh giá, kênh mạng xã hội, đối thủ gần đó." },
  { t: "Lên kế hoạch", d: "Chọn kênh hợp ngành, lịch nội dung, ngân sách quảng cáo." },
  { t: "Thiết kế & dựng", d: "Làm hình ảnh, nội dung, trang đặt hẹn / đặt bàn." },
  { t: "Chạy & chăm", d: "Đăng bài, chạy quảng cáo, xin đánh giá, trả lời khách." },
  { t: "Đo & chỉnh", d: "Báo cáo ngắn mỗi kỳ: khách đến từ đâu, kênh nào đáng giữ." },
];

const STEPS_STUDIO = [
  { t: "Nghe ý tưởng", d: "Món chủ lực, phong cách quán, ảnh và video sẽ đăng ở đâu." },
  { t: "Lên khung hình", d: "Duyệt danh sách cảnh, góc chụp và đạo cụ." },
  { t: "Chụp / quay", d: "Sắp món, đánh đèn và thực hiện theo danh sách đã duyệt." },
  { t: "Dựng & chỉnh", d: "Chỉnh màu, dựng video, chèn logo và chữ." },
  { t: "Bàn giao", d: "Giao file đúng khổ cho từng kênh." },
];
const STEPS_SIGN = [
  { t: "Đo & chụp hiện trạng", d: "Gửi ảnh mặt tiền hoặc mảng tường kèm kích thước." },
  { t: "Phối cảnh", d: "Ghép mẫu lên đúng vị trí để duyệt trước." },
  { t: "Chốt vật liệu", d: "Chọn chất liệu, màu và kiểu đèn." },
  { t: "Gia công", d: "Cắt, dựng và hoàn thiện theo bản đã duyệt." },
  { t: "Giao & lắp", d: "Giao hàng; cách lắp đặt được xác nhận khi báo đơn." },
];
const STEPS_INTERIOR = [
  { t: "Khảo sát mặt bằng", d: "Kích thước, ảnh hiện trạng và cách quán vận hành." },
  { t: "Bố trí mặt bằng", d: "Chỗ ngồi, quầy, bàn làm móng và lối đi." },
  { t: "Phối cảnh 3D", d: "Xem từng khu, chỉnh đến khi ưng." },
  { t: "Vật liệu & ánh sáng", d: "Chốt vật liệu, đèn và đồ trang trí." },
  { t: "Bàn giao hồ sơ", d: "Giao bản thiết kế để thi công." },
];

const brandLang = { key: "lang", label: "Ngôn ngữ trên sản phẩm", type: "multi" as const, options: ["Tiếng Việt", "Tiếng Đức", "Tiếng Anh", "Khác"] };

export const PRODUCTS: Record<string, ProductInfo> = {
  "Menu gốc khắc": {
    fit: ["Nhà hàng Nhật, Việt, Á", "Quán cà phê, trà", "Quán muốn menu như một món đồ thủ công"], steps: STEPS_MENU, brand: true, cta: "Đặt menu khắc",
    qtyLabel: "Số lượng menu", sizeLabel: "Kích thước", sizeHint: "Ví dụ A4, A5 hoặc theo menu hiện có",
    fields: [
      { key: "mat", label: "Chất liệu gỗ", type: "select", options: ["Để iKova tư vấn", "Gỗ sồi", "Gỗ óc chó", "Tre", "Gỗ theo mẫu của quán"] },
      { key: "style", label: "Kiểu khắc", type: "select", options: ["Khắc nét mảnh", "Khắc sâu nhiều lượt", "Khắc + khò lửa tạo mảng đen", "Chưa chắc, cần xem mẫu"] },
      { key: "bind", label: "Cách đóng", type: "select", options: ["Kẹp trang", "Gáy sách", "Vòng còng", "Tấm đơn, không đóng"] },
      brandLang,
    ],
  },
  "Menu khảm": {
    fit: ["Nhà hàng cao cấp", "Quán muốn điểm nhấn kim loại hoặc vật liệu tương phản"], steps: STEPS_MENU, brand: true, cta: "Đặt menu khảm",
    qtyLabel: "Số lượng menu", sizeLabel: "Kích thước", sizeHint: "Ví dụ A4, A5",
    fields: [
      { key: "base", label: "Nền menu", type: "select", options: ["Gỗ", "Da", "Acrylic", "Để iKova tư vấn"] },
      { key: "inlay", label: "Vật liệu khảm", type: "select", options: ["Kim loại", "Gỗ tương phản", "Resin / đá", "Chưa chắc, cần xem mẫu"] },
      { key: "where", label: "Khảm ở đâu", type: "multi", options: ["Logo", "Viền", "Họa tiết góc", "Tên quán"] },
      brandLang,
    ],
  },
  "Menu da logo 3D": {
    fit: ["Nhà hàng, khách sạn, quán rượu", "Quán muốn cầm lên là nhận ra thương hiệu"], steps: STEPS_MENU, brand: true, cta: "Đặt menu da",
    qtyLabel: "Số lượng menu", sizeLabel: "Kích thước", sizeHint: "Ví dụ A4, A5",
    fields: [
      { key: "leather", label: "Loại da", type: "select", options: ["Để iKova tư vấn", "Da thật", "Da công nghiệp"] },
      { key: "logo", label: "Kiểu logo", type: "select", options: ["Ép nổi 3D", "Ép chìm", "Ép nhũ vàng", "Chưa chắc, cần xem mẫu"] },
      { key: "color", label: "Màu bìa", type: "select", options: ["Đen", "Nâu", "Be / kem", "Theo mẫu tôi gửi"] },
      { key: "bind", label: "Cách đóng", type: "select", options: ["Gáy sách", "Vòng còng", "Nẹp", "Kẹp trang"] },
      brandLang,
    ],
  },
  "Menu da và gỗ": {
    fit: ["Quán muốn hai chất liệu: ấm của gỗ, sang của da"], steps: STEPS_MENU, brand: true, cta: "Đặt menu da + gỗ",
    qtyLabel: "Số lượng menu", sizeLabel: "Kích thước", sizeHint: "Ví dụ A4, A5",
    fields: [
      { key: "face", label: "Mặt gỗ khắc", type: "multi", options: ["Logo", "Tên quán", "Họa tiết"] },
      { key: "leather", label: "Loại da", type: "select", options: ["Để iKova tư vấn", "Da thật", "Da công nghiệp"] },
      { key: "refill", label: "Ruột menu", type: "select", options: ["Thay được từng trang", "Cố định"] },
      brandLang,
    ],
  },
  "In ấn": {
    fit: ["Tiệm nail, spa, nhà hàng", "Doanh nghiệp cần ấn phẩm đúng khổ in"], steps: STEPS_MENU.map((s, i) => (i === 2 ? { t: "In thử", d: "In thử một bản để duyệt màu và chữ trước khi in cả lô." } : s)), brand: true, cta: "Đặt in ấn",
    qtyLabel: "Số lượng", sizeLabel: "Khổ / kích thước", sizeHint: "Ví dụ danh thiếp, A5, A4, banner 2 × 1 m",
    fields: [
      { key: "item", label: "Cần in gì", type: "multi", options: ["Danh thiếp", "Tờ rơi", "Thẻ tích điểm", "Bảng giá", "Voucher", "Tem nhãn", "Banner / backdrop", "Khác"] },
      { key: "paper", label: "Chất liệu", type: "select", options: ["Để iKova tư vấn", "Giấy mỹ thuật", "Giấy cứng", "Bạt / decal", "Nhựa"] },
      { key: "file", label: "File thiết kế", type: "select", options: ["Tôi có file sẵn", "Cần iKova thiết kế", "Có logo, cần dàn trang"] },
    ],
  },
  "Menu điện tử": {
    fit: ["Nhà hàng muốn đổi giá không cần in lại", "Quán nhiều khách quốc tế"], steps: STEPS_DIGI, brand: true, cta: "Đặt menu điện tử",
    qtyLabel: "Số bàn / điểm đặt mã QR", sizeLabel: "Số món ước tính", sizeHint: "Ví dụ 60 món",
    fields: [
      { key: "pack", label: "Chức năng", type: "multi", options: ["Xem menu qua QR", "Lọc món (cay, chay, không gluten…)", "Ảnh từng món", "Đặt bàn", "Gọi món tại bàn"] },
      { key: "lang", label: "Ngôn ngữ", type: "multi", options: ["Tiếng Việt", "Tiếng Đức", "Tiếng Anh", "Tiếng Nhật"] },
      { key: "qr", label: "Mã QR", type: "select", options: ["In sẵn mã QR kèm giá đỡ", "Chỉ cung cấp file mã QR"] },
    ],
  },
  "Marketing nhà hàng · nail · beauty": {
    fit: ["Nhà hàng, tiệm nail, spa của người Việt ở nước ngoài", "Tiệm mới mở cần có khách"], steps: STEPS_MKT, brand: false, cta: "Đặt kế hoạch marketing",
    qtyLabel: "Số cơ sở", sizeLabel: "Địa điểm / thành phố", sizeHint: "Ví dụ Berlin, Waldshut",
    fields: [
      { key: "sv", label: "Cần làm", type: "multi", options: ["Website đặt hẹn / đặt bàn", "Quảng cáo Facebook, Google", "Đánh giá Google, Facebook, Treatwell", "SEO Google Maps", "Quản lý đăng bài"] },
      { key: "biz", label: "Loại hình", type: "select", options: ["Nhà hàng", "Tiệm nail", "Spa / thẩm mỹ", "Khác"] },
      { key: "state", label: "Hiện trạng", type: "select", options: ["Chưa có gì", "Có website, chưa có khách", "Có khách, muốn tăng", "Đang chạy với đơn vị khác"] },
    ],
  },
  "Thiết kế đồ họa nhà hàng": {
    fit: ["Nhà hàng mới mở hoặc muốn làm mới hình ảnh"], steps: STEPS_MKT.map((s, i) => (i === 0 ? { t: "Nghe ý tưởng", d: "Quán muốn cảm giác thế nào, khách là ai." } : s)), brand: true, cta: "Đặt thiết kế nhà hàng",
    qtyLabel: "Số hạng mục", sizeLabel: "Khổ / vị trí dùng", sizeHint: "Ví dụ bảng hiệu 2 m, menu A4",
    fields: [{ key: "it", label: "Hạng mục", type: "multi", options: ["Logo", "Nhận diện", "Bảng hiệu", "Thực đơn", "Standee", "Voucher", "Poster, banner mùa lễ"] }],
  },
  "Thiết kế đồ họa nail & beauty": {
    fit: ["Tiệm nail, spa, thẩm mỹ"], steps: STEPS_MKT, brand: true, cta: "Đặt thiết kế nail & beauty",
    qtyLabel: "Số hạng mục", sizeLabel: "Khổ", sizeHint: "Ví dụ bảng giá A3, thẻ tích điểm",
    fields: [{ key: "it", label: "Hạng mục", type: "multi", options: ["Thẻ tích điểm", "Bảng giá", "Banner", "Poster liệu trình", "Bộ ảnh mẫu nail / spa"] }],
  },
  "Thiết kế cho doanh nghiệp": {
    fit: ["Doanh nghiệp vừa và nhỏ", "Đơn vị tổ chức sự kiện, hội thảo"], steps: STEPS_MKT, brand: true, cta: "Đặt thiết kế doanh nghiệp",
    qtyLabel: "Số hạng mục", sizeLabel: "Khổ", sizeHint: "Ví dụ profile A4 20 trang",
    fields: [{ key: "it", label: "Hạng mục", type: "multi", options: ["Nhận diện thương hiệu", "Hồ sơ công ty A4", "Banner", "Backdrop", "Ấn phẩm sự kiện"] }],
  },
  "Website thông minh + Agent chăm sóc khách hàng": {
    fit: ["Nhà hàng, tiệm nail, spa nhận nhiều tin nhắn hỏi lặp lại", "Trung tâm đào tạo, đơn vị tư vấn"], steps: STEPS_DIGI, brand: false, cta: "Đặt website + Agent",
    qtyLabel: "Số website", sizeLabel: "Tên / link website hiện tại (nếu có)", sizeHint: "Có thể để trống",
    fields: [
      { key: "ch", label: "Agent trả lời ở đâu", type: "multi", options: ["Trên website", "WhatsApp", "Facebook Messenger", "Email"] },
      { key: "do", label: "Agent làm gì", type: "multi", options: ["Trả lời câu hỏi", "Gợi ý món / liệu trình / khóa học", "Nhận đặt bàn, đặt hẹn", "Ghi nhận đăng ký tư vấn", "Chuyển cho nhân viên"] },
      { key: "lang", label: "Ngôn ngữ", type: "multi", options: ["Tiếng Việt", "Tiếng Đức", "Tiếng Anh"] },
    ],
  },
  "App tự động hóa doanh nghiệp": {
    fit: ["Doanh nghiệp đang làm tay bằng Excel, tin nhắn, giấy"], steps: STEPS_DIGI, brand: false, cta: "Đặt app tự động hóa",
    qtyLabel: "Số người dùng", sizeLabel: "Quy trình muốn tự động", sizeHint: "Ví dụ nhận đơn → nhắc lịch → báo cáo cuối tuần",
    fields: [{ key: "mod", label: "Cần quản lý", type: "multi", options: ["Đơn hàng", "Khách hàng", "Hồ sơ", "Nhân sự", "Nhắc lịch, gửi tin", "Báo cáo tự động", "Cổng cho cộng tác viên / đối tác"] }],
  },
  "Video quảng cáo món ăn": {
    fit: ["Nhà hàng, quán muốn có video đăng mạng và chạy quảng cáo"], steps: STEPS_STUDIO, brand: true, cta: "Đặt video quảng cáo",
    qtyLabel: "Số video", sizeLabel: "Món / nội dung muốn quay", sizeHint: "Ví dụ phở, sushi, không gian quán",
    fields: [
      { key: "ratio", label: "Khổ video", type: "multi", options: ["Dọc 9:16", "Vuông 1:1", "Ngang 16:9"] },
      { key: "style", label: "Phong cách", type: "select", options: ["Điện ảnh, nền tối", "Tươi sáng", "Cận cảnh món", "Chưa chắc, cần xem mẫu"] },
      brandLang,
    ],
  },
  "Chụp ảnh món ăn": {
    fit: ["Nhà hàng làm menu mới", "Quán cần ảnh cho website và ứng dụng giao đồ ăn"], steps: STEPS_STUDIO, brand: true, cta: "Đặt chụp ảnh món",
    qtyLabel: "Số món cần chụp", sizeLabel: "Địa điểm / thành phố", sizeHint: "Ví dụ Berlin",
    fields: [
      { key: "use", label: "Dùng cho", type: "multi", options: ["Menu in", "Menu điện tử", "Website", "Mạng xã hội", "Ứng dụng giao đồ ăn"] },
      { key: "bg", label: "Nền ảnh", type: "select", options: ["Nền tối", "Bàn gỗ", "Nền sáng", "Theo phong cách quán"] },
    ],
  },
  "Biển hiệu 3D & logo nổi": {
    fit: ["Nhà hàng, tiệm nail, spa muốn điểm nhấn trên tường"], steps: STEPS_SIGN, brand: true, cta: "Đặt logo nổi",
    qtyLabel: "Số bộ chữ / logo", sizeLabel: "Kích thước mảng tường", sizeHint: "Ví dụ rộng 2 m, cao 1 m",
    fields: [
      { key: "mat", label: "Chất liệu", type: "select", options: ["Inox vàng", "Inox xước", "Mica", "Gỗ", "Để iKova tư vấn"] },
      { key: "light", label: "Đèn", type: "select", options: ["Hắt sau", "Sáng trong chữ", "Không đèn"] },
      { key: "place", label: "Vị trí", type: "multi", options: ["Trong quán", "Ngoài trời", "Quầy lễ tân"] },
    ],
  },
  "Biển hiệu mặt tiền": {
    fit: ["Quán mới mở", "Quán muốn làm lại mặt tiền"], steps: STEPS_SIGN, brand: true, cta: "Đặt biển hiệu",
    qtyLabel: "Số biển", sizeLabel: "Kích thước mặt tiền", sizeHint: "Ví dụ rộng 4 m",
    fields: [{ key: "kind", label: "Loại biển", type: "multi", options: ["Biển hộp có đèn", "Chữ nổi", "Biển vẫy", "Decal kính", "Bảng đứng"] }],
  },
  "Cắt CNC trang trí nhà hàng": {
    fit: ["Nhà hàng cần ngăn khu, trang trí tường và trần"], steps: STEPS_SIGN, brand: false, cta: "Đặt cắt CNC",
    qtyLabel: "Số tấm / hạng mục", sizeLabel: "Kích thước", sizeHint: "Ví dụ vách 1,2 × 2,4 m",
    fields: [
      { key: "item", label: "Hạng mục", type: "multi", options: ["Vách ngăn", "Trần lam", "Tranh nhiều lớp", "Ốp quầy bar", "Khác"] },
      { key: "mat", label: "Vật liệu", type: "select", options: ["Gỗ", "MDF sơn", "Kim loại", "Để iKova tư vấn"] },
      { key: "pattern", label: "Hoạ tiết", type: "select", options: ["Hoa sen", "Tre trúc", "Sóng Nhật", "Theo logo quán"] },
    ],
  },
  "Thiết kế nội thất nhà hàng & tiệm nail": {
    fit: ["Chủ quán chuẩn bị mở mới hoặc sửa lại"], steps: STEPS_INTERIOR, brand: true, cta: "Đặt thiết kế nội thất",
    qtyLabel: "Số khu vực", sizeLabel: "Diện tích mặt bằng", sizeHint: "Ví dụ 120 m²",
    fields: [
      { key: "biz", label: "Loại hình", type: "select", options: ["Nhà hàng", "Quán cà phê", "Tiệm nail", "Spa"] },
      { key: "style", label: "Phong cách", type: "select", options: ["Việt hiện đại", "Nhật tối giản", "Kem và đồng sang trọng", "Xanh thiên nhiên", "Chưa chắc"] },
      { key: "need", label: "Cần làm", type: "multi", options: ["Mặt bằng", "Phối cảnh 3D", "Chọn vật liệu, đèn", "Đồ CNC và biển hiệu đi kèm"] },
    ],
  },
};

export const DEFAULT_PRODUCT: ProductInfo = {
  fit: [], steps: STEPS_DIGI, fields: [], qtyLabel: "Số lượng", sizeLabel: "Yêu cầu", sizeHint: "", brand: false, cta: "Đặt hàng",
};

export const CLIENT_KINDS: Record<PortalId, string> = { marketing: "Nhà hàng · Nail · Doanh nghiệp", webapp: "Website · App", print: "Menu · Ấn phẩm", design: "Quảng cáo · Không gian" };
