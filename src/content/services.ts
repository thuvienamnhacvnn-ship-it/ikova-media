/** Nội dung 4 cổng dịch vụ iKova (iKova không bán thiết bị điện tử / máy móc). Ảnh = ảnh chụp THẬT các website/sản phẩm đã làm. Chưa có ảnh thật → `img: null` (hiện khung chờ). */
import type { PortalId } from "../lib/geometry";

export interface Service { title: string; line: string; points: string[]; imgs: string[] }
export interface Work {
  name: string;
  kind: string;
  note: string;
  img: string | null;
  /** ảnh chụp bản điện thoại (nếu có) */
  imgM?: string;
  url?: string;
  /** khung chờ: chữ hiện trong ô */
  slot?: string;
}
export interface PageData {
  id: PortalId;
  tag: string;
  title: string;
  sub: string;
  services: Service[];
  worksTitle: string;
  works: Work[];
}

const W = (n: string) => `/assets/work/${n}.jpg`;

export const SITES: Work[] = [
  { name: "SoRa Restaurant", kind: "Nhà hàng Nhật–Việt · Bad Säckingen", note: "Thực đơn, đặt bàn, thư viện ảnh, trợ lý Master Chef, hai ngôn ngữ Đức – Việt.", img: W("sora1"), imgM: W("sora1-m"), url: "https://sora-restaurant.de" },
  { name: "SoRa Waldshut", kind: "Nhà hàng Nhật–Việt · chi nhánh 2", note: "Thực đơn riêng của chi nhánh, đặt bàn, thư viện ảnh, bản dành cho điện thoại.", img: W("sora2"), imgM: W("sora2-m"), url: "https://sora2-restaurant.de" },
  { name: "XIGON 1987", kind: "Nhà hàng Việt · Berlin", note: "Web kiểu ứng dụng: không gian quán, thực đơn, đặt bàn, đặt món, ưu đãi, trợ lý gợi ý, liên hệ.", img: W("xigon"), imgM: W("xigon-m"), url: "https://www.1987xigon.com" },
  { name: "Rạng Đông", kind: "Nhà hàng Nhật & Việt · Berlin", note: "Video món ăn, thực đơn có giỏ hàng, tư vấn món, đặt bàn, trang tiệc và sự kiện.", img: W("rangdong"), imgM: W("rangdong-m"), url: "https://rangdong-restaurant.de" },
  { name: "Vegan Garden", kind: "Nhà hàng chay Việt · Berlin", note: "Thực đơn, đặt bàn, đặt món online, thư viện ảnh, tiếng Đức và tiếng Anh.", img: W("vegan"), imgM: W("vegan-m"), url: "https://vegan-garden.vercel.app" },
  { name: "Lucky Nails Berlin", kind: "Tiệm nail", note: "Đặt hẹn online, thư viện mẫu nail theo phong cách, voucher quà tặng.", img: W("lucky-nails"), imgM: W("lucky-nails-m"), url: "https://luckynails.vip" },
  { name: "Hoàng Beauty-Cosmetic", kind: "Spa & thẩm mỹ", note: "Đặt hẹn 3 bước, bảng liệu trình, sản phẩm, trợ lý AI Beauty.", img: W("hoang-beauty"), imgM: W("hoang-beauty-m"), url: "https://beauty-cosmetic-hoang.de" },
  { name: "ITW Berlin", kind: "Đào tạo & tiếng Đức", note: "Khóa học, tư vấn lộ trình, trợ lý AI Coach, đăng ký tư vấn.", img: W("itw-berlin"), imgM: W("itw-berlin-m"), url: "https://itw-berlin.de" },
];
const site = (name: string) => SITES.find((s) => s.name === name)!;

export const PAGES: Record<PortalId, PageData> = {
  marketing: {
    id: "marketing",
    tag: "MARKETING · THIẾT KẾ ĐỒ HỌA",
    title: "Marketing & Thiết kế cho nhà hàng, tiệm nail và doanh nghiệp",
    sub: "Từ nhận diện thương hiệu đến khách đặt hẹn: một đầu mối lo hình ảnh, quảng cáo và đánh giá.",
    services: [
      { title: "Marketing nhà hàng · nail · beauty", imgs: ["/assets/svc/mk-social-1.jpg", "/assets/svc/mk-social-2.jpg", "/assets/work/hoang-termin.jpg"], line: "Kéo khách mới và giữ khách cũ bằng các kênh hiệu quả với tiệm người Việt ở nước ngoài.",
        points: ["Website đặt hẹn / đặt bàn", "Chạy quảng cáo Facebook, Google", "Đánh giá 5 sao Google, Facebook, Treatwell", "SEO Google Maps", "Quản lý đăng bài, tăng người theo dõi"] },
      { title: "Thiết kế đồ họa nhà hàng", imgs: ["/assets/work/sora1.jpg", "/assets/work/sora-reservierung.jpg", "/assets/work/sora-menu.jpg"], line: "Bộ hình ảnh nhất quán từ bàn ăn đến mạng xã hội.",
        points: ["Logo, nhận diện, bảng hiệu", "Thực đơn, standee, voucher", "Poster, banner mùa lễ"] },
      { title: "Thiết kế đồ họa nail & beauty", imgs: ["/assets/work/lucky-nails.jpg", "/assets/work/hoang-beauty.jpg", "/assets/work/lucky-designs.jpg"], line: "Mẫu thiết kế đúng ngành, dễ in và dễ đăng.",
        points: ["Thẻ tích điểm, bảng giá", "Banner, poster liệu trình", "Bộ ảnh mẫu nail, spa"] },
      { title: "Thiết kế cho doanh nghiệp", imgs: ["/assets/work/itw-berlin.jpg"], line: "Hồ sơ năng lực và ấn phẩm chuẩn khổ in.",
        points: ["Nhận diện thương hiệu", "Hồ sơ công ty (profile) A4", "Banner, backdrop, ấn phẩm sự kiện"] },
    ],
    worksTitle: "Đã làm cho khách",
    works: [site("Lucky Nails Berlin"), site("Hoàng Beauty-Cosmetic"), site("SoRa Restaurant"),
      { name: "Bộ thẻ tích điểm & bảng giá", kind: "Thiết kế đồ họa", note: "Ảnh sản phẩm in thật sẽ cập nhật.", img: null, slot: "Thẻ tích điểm" },
      { name: "Hồ sơ năng lực doanh nghiệp", kind: "Thiết kế đồ họa", note: "Ảnh hồ sơ đã in sẽ cập nhật.", img: null, slot: "Profile A4" },
      { name: "Banner · backdrop · poster", kind: "Thiết kế đồ họa", note: "Ảnh thực tế sẽ cập nhật.", img: null, slot: "Banner" }],
  },
  webapp: {
    id: "webapp",
    tag: "WEBSITE · AGENT · TỰ ĐỘNG HÓA",
    title: "Website thông minh có Agent chăm sóc khách và app tự động hóa doanh nghiệp",
    sub: "Website không chỉ để xem: tự trả lời khách, nhận đặt hẹn, ghi nhận yêu cầu và báo về cho chủ.",
    services: [
      { title: "Website thông minh + Agent chăm sóc khách hàng", imgs: ["/assets/svc/web-agent-1.jpg", "/assets/svc/web-agent-3.jpg"], line: "Agent trả lời đúng theo dữ liệu của doanh nghiệp, ngày và đêm, nhiều ngôn ngữ.",
        points: ["Trả lời câu hỏi, gợi ý món / liệu trình / khóa học", "Nhận đặt bàn, đặt hẹn, đăng ký tư vấn", "Chuyển cho nhân viên khi cần người thật", "Đa ngôn ngữ Việt · Đức · Anh"] },
      { title: "App tự động hóa doanh nghiệp", imgs: [], line: "Thay việc lặp lại bằng quy trình chạy tự động, có báo cáo.",
        points: ["Quản lý đơn, khách, hồ sơ, nhân sự", "Nhắc lịch, gửi tin, tổng hợp báo cáo", "Cổng riêng cho cộng tác viên, đối tác", "Kết nối WhatsApp, email, biểu mẫu"] },
    ],
    worksTitle: "Website đã làm — bấm để xem trực tiếp",
    works: SITES,
  },
  print: {
    id: "print",
    tag: "IN ẤN · MENU KHẮC · MENU DA · MENU ĐIỆN TỬ",
    title: "In ấn và sản xuất menu: khắc, khảm, da, gỗ và menu điện tử",
    sub: "Menu là thứ khách cầm trên tay. Làm bằng vật liệu thật, logo thật, từ bản thiết kế đến thành phẩm.",
    services: [
      { title: "In ấn", imgs: ["/assets/shop/dago-15.jpg", "/assets/shop/dago-16.jpg", "/assets/shop/dago-17.jpg", "/assets/shop/dago-18.jpg", "/assets/shop/dago-19.jpg"], line: "Ấn phẩm cho tiệm và doanh nghiệp, chuẩn file in.", points: ["Danh thiếp, tờ rơi, thẻ tích điểm", "Bảng giá, voucher, tem nhãn", "Banner, backdrop khổ lớn"] },
      { title: "Menu gốc khắc", imgs: ["/assets/menu/sora-ca-chep.jpg", "/assets/menu/tre-xanh.jpg", "/assets/menu/huong-viet.jpg", "/assets/menu/beef-house.jpg", "/assets/menu/koi-garden.jpg"], line: "Khắc laser trực tiếp lên gỗ: chữ sắc, nét mảnh, có thể khò lửa tạo mảng đen.", points: ["Khắc nét và chữ trên gỗ tự nhiên", "Khắc 1–2 lượt tạo chiều sâu", "Làm hàng loạt đồng đều"] },
      { title: "Menu khảm", imgs: ["/assets/menu/sora-hoa-dao.jpg", "/assets/menu/rang-dong-chua.jpg", "/assets/menu/sora-torii.jpg"], line: "Chi tiết khảm làm điểm nhấn cho bìa menu cao cấp.", points: ["Khảm họa tiết, logo", "Kết hợp gỗ và vật liệu tương phản"] },
      { title: "Menu da logo 3D", imgs: ["/assets/menu/moc-an.jpg", "/assets/menu/mizumi.jpg", "/assets/menu/oliva.jpg", "/assets/menu/rang-dong-do.jpg", "/assets/menu/pho-an.jpg"], line: "Bìa da với logo nổi 3D, cầm là nhận ra thương hiệu.", points: ["Da thật hoặc da công nghiệp", "Logo ép nổi 3D", "May, viền, gáy theo yêu cầu"] },
      { title: "Menu da và gỗ", imgs: ["/assets/menu/sora-den.jpg", "/assets/menu/viet-fusion.jpg", "/assets/menu/tram-viet-tre.jpg", "/assets/menu/sora-kem.jpg", "/assets/menu/tram-viet-dong.jpg"], line: "Kết hợp hai chất liệu: bìa da, mặt gỗ khắc.", points: ["Mặt gỗ khắc logo / tên quán", "Bìa da, gáy sách, ruột thay được"] },
      { title: "Menu điện tử", imgs: ["/assets/svc/menu-dt-1.jpg", "/assets/svc/menu-dt-3.jpg", "/assets/work/sora-menu.jpg"], line: "Thực đơn trên điện thoại: quét mã là xem, có lọc món và đặt bàn.", points: ["QR trên bàn", "Lọc món, ảnh món, đa ngôn ngữ", "Cập nhật giá không cần in lại"] },
    ],
    worksTitle: "Sản phẩm",
    works: [
      { name: "Menu điện tử SoRa", kind: "Menu điện tử", note: "Thực đơn 200+ món, lọc theo loại, món cay, chay, không gluten.", img: W("sora-menu"), url: "https://sora.57-129-45-199.sslip.io/vi/speisekarte" },
      { name: "Menu khắc gỗ", kind: "Khắc laser", note: "Ảnh thành phẩm thật sẽ cập nhật sau đợt khắc đầu.", img: null, slot: "Menu khắc gỗ" },
      { name: "Menu khảm", kind: "Khảm", note: "Ảnh thành phẩm sẽ cập nhật.", img: null, slot: "Menu khảm" },
      { name: "Menu da logo 3D", kind: "Da", note: "Ảnh thành phẩm sẽ cập nhật.", img: null, slot: "Menu da logo 3D" },
      { name: "Menu da và gỗ", kind: "Da + gỗ", note: "Ảnh thành phẩm sẽ cập nhật.", img: null, slot: "Menu da và gỗ" },
    ],
  },
  design: {
    id: "design",
    tag: "VIDEO ADS · ẢNH MÓN · BIỂN HIỆU · CNC · NỘI THẤT",
    title: "Quảng cáo và không gian cho nhà hàng, tiệm nail",
    sub: "Hình ảnh bán món, biển hiệu để khách nhận ra quán và không gian để khách muốn quay lại.",
    services: [
      { title: "Video quảng cáo món ăn", imgs: ["/assets/studio/video-1.jpg", "/assets/studio/video-2.jpg", "/assets/studio/video-3.jpg", "/assets/studio/video-4.jpg"], line: "Video ngắn cho nhà hàng: cảnh bếp, cận món và không khí quán, dựng theo khổ đăng mạng xã hội.",
        points: ["Kịch bản ngắn theo món chủ lực", "Quay cận món, cảnh bếp, cảnh khách", "Dựng khổ dọc và ngang, chèn logo và chữ"] },
      { title: "Chụp ảnh món ăn", imgs: ["/assets/studio/mon-1.jpg", "/assets/studio/mon-2.jpg", "/assets/studio/mon-3.jpg", "/assets/studio/mon-4.jpg"], line: "Ảnh món đúng màu, đúng vị cho menu, website, quảng cáo và ứng dụng giao đồ ăn.",
        points: ["Sắp món và ánh sáng tại quán", "Ảnh cho menu in và menu điện tử", "Bộ ảnh đăng mạng xã hội"] },
      { title: "Biển hiệu 3D & logo nổi", imgs: ["/assets/studio/bien3d-1.jpg", "/assets/studio/bien3d-2.jpg", "/assets/studio/bien3d-3.jpg", "/assets/studio/bien3d-4.jpg"], line: "Logo và chữ nổi bằng inox, mica, gỗ — có đèn hắt, hợp tường trong và ngoài quán.",
        points: ["Dựng phối cảnh trên đúng bức tường của quán", "Chữ nổi inox, mica, gỗ", "Đèn hắt sau, đèn trong chữ"] },
      { title: "Biển hiệu mặt tiền", imgs: ["/assets/studio/bien-1.jpg", "/assets/studio/bien-2.jpg", "/assets/studio/bien-3.jpg", "/assets/studio/bien-4.jpg"], line: "Biển hộp, biển vẫy, decal kính và bảng đứng đồng bộ cho mặt tiền.",
        points: ["Biển hộp có đèn, biển vẫy treo ngang", "Decal kính, giờ mở cửa", "Bảng đứng trước cửa"] },
      { title: "Cắt CNC trang trí nhà hàng", imgs: ["/assets/studio/cnc-1.jpg", "/assets/studio/cnc-2.jpg", "/assets/studio/cnc-3.jpg", "/assets/studio/cnc-4.jpg"], line: "Vách ngăn, trần lam, tranh nhiều lớp và tấm kim loại cắt theo hoạ tiết riêng của quán.",
        points: ["Vách ngăn gỗ hoạ tiết riêng", "Trần lam, tranh tường nhiều lớp", "Tấm kim loại cắt laser"] },
      { title: "Thiết kế nội thất nhà hàng & tiệm nail", imgs: ["/assets/studio/noithat-1.jpg", "/assets/studio/noithat-2.jpg", "/assets/studio/noithat-3.jpg", "/assets/studio/noithat-4.jpg"], line: "Phối cảnh không gian trước khi thi công: bố trí bàn ghế, ánh sáng, vật liệu và nhận diện.",
        points: ["Mặt bằng bố trí chỗ ngồi / bàn làm móng", "Phối cảnh 3D từng khu", "Chọn vật liệu, đèn, đồ trang trí"] },
    ],
    worksTitle: "Mẫu trưng bày",
    works: [],
  },
};
