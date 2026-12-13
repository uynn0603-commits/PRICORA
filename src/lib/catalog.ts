// Pure metadata for every album template. Kept free of rendering imports so the data
// layer can read it without pulling in template code. Add a new template by adding an
// entry here and registering its component in components/templates/index.ts.
export const DEFAULT_TEMPLATE_ID = "album-flow";

export interface TemplateMeta {
  id: string;
  name: string;
  description: string;
  style: string[];
  bestFor: string[];
  swatch: { bg: string; ink: string; accent: string };
}

export const TEMPLATE_CATALOG: TemplateMeta[] = [
  {
    id: "wedding-luxury",
    name: "Wedding Luxury",
    description: "Khung ảnh lớn, nhiều khoảng thở cùng kiểu chữ serif tinh tế.",
    style: ["Sang trọng", "Thanh lịch", "Lãng mạn"],
    bestFor: ["Cưới", "Pre-wedding", "Lễ cưới"],
    swatch: { bg: "#FAF9F6", ink: "#29251F", accent: "#B99A72" },
  },
  {
    id: "editorial-magazine",
    name: "Editorial Magazine",
    description: "Bố cục bất đối xứng, ảnh đánh số và kiểu chữ như tạp chí thời trang.",
    style: ["Tạp chí", "Sáng tạo", "Hiện đại"],
    bestFor: ["Chân dung", "Thời trang", "Cặp đôi"],
    swatch: { bg: "#F4F1EC", ink: "#222222", accent: "#A18B76" },
  },
  {
    id: "album-flow",
    name: "Album linh hoạt",
    description: "Một bố cục masonry theo tỷ lệ từng ảnh; màu lấy từ thương hiệu studio; hiệu ứng xuất hiện khi lướt trên điện thoại.",
    style: ["Album", "Masonry", "Tùy màu"],
    bestFor: ["Mọi dịp", "Nhiều ảnh", "Giao nhanh"],
    swatch: { bg: "#FFFFFF", ink: "#202124", accent: "#7552F6" },
  },
  {
    id: "masonry-gallery",
    name: "Masonry (trắng)",
    description: "Album linh hoạt · nền trắng, accent tím.",
    style: ["Hiện đại", "Gọn gàng", "Tối giản"],
    bestFor: ["Tốt nghiệp", "Sự kiện", "Album nhiều ảnh"],
    swatch: { bg: "#FFFFFF", ink: "#202124", accent: "#7552F6" },
  },
  {
    id: "dark-cinematic",
    name: "Dark Cinematic",
    description: "Mở đầu toàn màn hình, nền tối và khung hình rộng như một bộ phim.",
    style: ["Điện ảnh", "Kịch tính", "Cao cấp"],
    bestFor: ["Pre-wedding", "Thời trang", "Chân dung nghệ thuật"],
    swatch: { bg: "#111111", ink: "#FFFFFF", accent: "#C8A96A" },
  },
  {
    id: "viet-lotus",
    name: "Sen Việt",
    description: "Album linh hoạt · preset nền kem, xanh sen.",
    style: ["Việt Nam", "Tinh tế", "Album ảnh"],
    bestFor: ["Cưới", "Gia đình", "Kỷ niệm"],
    swatch: { bg: "#F7F6F0", ink: "#1F2D24", accent: "#2F7D4E" },
  },
  {
    id: "viet-ao-dai",
    name: "Áo dài đỏ",
    description: "Album linh hoạt · preset đỏ son Việt.",
    style: ["Việt Nam", "Truyền thống", "Gọn"],
    bestFor: ["Cưới", "Lễ hội", "Chân dung"],
    swatch: { bg: "#FFFBF7", ink: "#3A1818", accent: "#B83228" },
  },
  {
    id: "viet-tea",
    name: "Trà sen",
    description: "Album linh hoạt · preset giấy trà, xanh tre.",
    style: ["Việt Nam", "Ấm áp", "Tối giản"],
    bestFor: ["Gia đình", "Sự kiện", "Cá nhân"],
    swatch: { bg: "#F4F0E6", ink: "#2C2419", accent: "#5C7A3A" },
  },
  {
    id: "cn-cinnabar",
    name: "Chu sa",
    description: "Album linh hoạt · preset chu sa Trung Hoa.",
    style: ["Trung Hoa", "Cát tường", "Album"],
    bestFor: ["Cưới", "Gia đình", "Lễ tết"],
    swatch: { bg: "#FAF6F4", ink: "#2B1512", accent: "#9E2B25" },
  },
  {
    id: "cn-ink",
    name: "Thủy mặc",
    description: "Album linh hoạt · preset thủy mặc.",
    style: ["Trung Hoa", "Tối giản", "Hiện đại"],
    bestFor: ["Chân dung", "Gia đình", "Sự kiện"],
    swatch: { bg: "#F5F5F3", ink: "#1C1C1A", accent: "#8C1F1C" },
  },
  {
    id: "eu-nordic",
    name: "Bắc Âu",
    description: "Album linh hoạt · preset Bắc Âu.",
    style: ["Châu Âu", "Bắc Âu", "Sạch"],
    bestFor: ["Sự kiện", "Tốt nghiệp", "Cá nhân"],
    swatch: { bg: "#F6F8FA", ink: "#1A2230", accent: "#3D6B9A" },
  },
  {
    id: "eu-classic",
    name: "Cổ điển",
    description: "Album linh hoạt · preset cổ điển châu Âu.",
    style: ["Châu Âu", "Cổ điển", "Thanh lịch"],
    bestFor: ["Cưới", "Chân dung", "Pre-wedding"],
    swatch: { bg: "#FAF8F5", ink: "#26221E", accent: "#6B5344" },
  },
  {
    id: "eu-olive",
    name: "Ô liu Địa Trung",
    description: "Album linh hoạt · preset ô liu Địa Trung.",
    style: ["Châu Âu", "Địa Trung", "Tự nhiên"],
    bestFor: ["Du lịch", "Sự kiện", "Gia đình"],
    swatch: { bg: "#F7F7F2", ink: "#222820", accent: "#4F6B3C" },
  },
];

const BY_OCCASION: Record<string, string> = {
  Wedding: "viet-ao-dai",
  "Pre-wedding": "eu-classic",
  Personal: "album-flow",
  Portrait: "cn-ink",
  Graduation: "eu-nordic",
  Event: "album-flow",
};

export function getTemplateMeta(id?: string): TemplateMeta {
  return TEMPLATE_CATALOG.find((item) => item.id === id) || TEMPLATE_CATALOG.find((item) => item.id === DEFAULT_TEMPLATE_ID)!;
}

export function isTemplateId(id?: string): boolean {
  return TEMPLATE_CATALOG.some((item) => item.id === id);
}

export function suggestTemplateId(occasion?: string): string {
  return (occasion && BY_OCCASION[occasion]) || DEFAULT_TEMPLATE_ID;
}
