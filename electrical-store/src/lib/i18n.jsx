/* eslint-disable react-refresh/only-export-components */

import { createContext, useContext, useEffect, useState } from 'react';

const TRANSLATIONS = {
  vi: {
    nav: {
      home: 'Trang chủ',
      products: 'Sản phẩm',
      shop: 'Sản phẩm',
      projects: 'Dự án mẫu',
      boards: 'Mạch MCU',
      blog: 'Kiến thức',
      cart: 'Giỏ hàng',
      login: 'Đăng nhập',
      signup: 'Đăng ký',
      logout: 'Đăng xuất',
      account: 'Tài khoản',
      admin: 'Quản trị',
      hi: 'Xin chào',
      searchPlaceholder: 'Tìm nhanh ESP32-S3, STM32, OLED, nguồn...',
    },
    common: {
      loading: 'Đang tải dữ liệu...',
      retry: 'Thử lại',
      back: 'Quay lại',
      close: 'Đóng',
      reads: 'lượt đọc',
      minRead: 'phút đọc',
      stock: 'Còn hàng',
      outOfStock: 'Tạm hết hàng',
      all: 'Tất cả',
      save: 'Lưu thay đổi',
      cancel: 'Hủy',
    },
    cart: {
      title: 'Giỏ hàng linh kiện',
      empty: 'Giỏ hàng đang trống',
      emptyDesc: 'Chọn vi điều khiển, cảm biến hoặc trạm nguồn để bắt đầu.',
      subtotal: 'Tạm tính',
      checkout: 'Thanh toán đơn hàng',
      clear: 'Xóa toàn bộ',
      remove: 'Xóa',
    },
    shop: {
      viewDetails: 'Xem thông số & đặt mua nhanh',
      quickAdd: 'Thêm vào giỏ',
      specs: 'Thông số kỹ thuật',
      quantity: 'Số lượng',
      addToCart: 'Thêm vào giỏ hàng',
      addedToCart: 'Đã thêm vào giỏ hàng',
      addedWishlist: 'Đã lưu vào danh sách quan tâm',
      removedWishlist: 'Đã bỏ khỏi danh sách quan tâm',
      stockRemaining: 'Sẵn kho ({count})',
      outOfStock: 'Tạm hết hàng',
      authenticated: 'Linh kiện kiểm định chuẩn kỹ thuật bởi WRECore Lab',
      aboutDevice: 'Tài liệu & Bài viết liên quan',
      aboutDeviceTooltip: 'Tra cứu bài viết hướng dẫn kỹ thuật liên quan đến linh kiện này',
    },
    footer: {
      tagline:
        'Hệ thống cung ứng vi điều khiển, cảm biến công nghiệp, module IoT và thiết bị đo kiểm chuẩn xác dành cho kỹ sư, phòng lab và sinh viên kỹ thuật.',
      shopTitle: 'Danh mục cốt lõi',
      supportTitle: 'Dịch vụ & Hỗ trợ',
      exploreTitle: 'Tài nguyên kỹ thuật',
      allRights: '© 2026 WRECore Electronics. Thiết kế tối giản chuẩn kỹ thuật.',
    },
    articleBuilder: {
      tabBuilder: 'Trình dựng khối nội dung',
      tabPreview: 'Xem trước bài viết',
      totalBlocks: 'Tổng: {count} khối',
      totalH2: 'Mục lục (H2): {count} mục',
      moveUp: 'Di chuyển lên',
      moveDown: 'Di chuyển xuống',
      deleteBlock: 'Xóa khối',
      previewLabel: 'Xem trước hiển thị',
      formatFeatures: 'Định dạng khối',
      addBlockBtn: 'Thêm khối nội dung',
      quickAdd: 'Thêm nhanh:',
      previewSlugHeader: 'Xem trước bố cục bài đọc (/blog/:slug)',
      types: {
        h2: 'Tiêu đề mục (H2)',
        h2Desc: 'Tự động trích xuất vào mục lục bài viết',
        h3: 'Tiêu đề phụ (H3)',
        h3Desc: 'Phân đoạn kỹ thuật con',
        p: 'Đoạn văn (P)',
        pDesc: 'Nội dung giải thích chi tiết',
        code: 'Mã nguồn (Code)',
        codeDesc: 'Đoạn mã C/C++, Python, YAML...',
        info: 'Ghi chú kỹ thuật',
        infoDesc: 'Khối lưu ý quan trọng khi đấu nối',
        quote: 'Trích dẫn',
        quoteDesc: 'Khuyến nghị thực tế tại phòng lab',
        list: 'Danh sách',
        listDesc: 'Mỗi dòng tương ứng một gạch đầu dòng',
        image: 'Hình minh họa',
        imageDesc: 'Sơ đồ chân hoặc ảnh chụp thực tế',
      },
      placeholders: {
        h2: 'Ví dụ: Sơ đồ chân giao tiếp SPI',
        h3: 'Ví dụ: Cấu hình tốc độ xung nhịp',
        p: 'Nhập nội dung phân tích kỹ thuật...',
        code: '#include <WiFi.h>\nvoid setup() {\n  Serial.begin(115200);\n}',
        info: 'Lưu ý nối chung GND giữa nguồn ngoài và mạch điều khiển...',
        quote: 'Luôn kiểm tra áp đầu ra bằng đồng hồ đo trước khi cấp nguồn cho MCU.',
        list: 'ESP32-S3 DevKitC-1\nMàn hình OLED 1.3 SH1106\nNguồn 5V 2A ổn định',
      },
    },
    createPost: {
      initialHeading: 'Tổng quan kỹ thuật',
      uploadCoverBtn: 'Chọn ảnh từ máy',
      coverUrlPlaceholder: 'https://... hoặc /assets/posts/...',
      removeCoverBtn: 'Xóa ảnh',
    },
  },
  en: {
    nav: {
      home: 'Home',
      products: 'Products',
      shop: 'Products',
      projects: 'Reference Designs',
      boards: 'MCU Boards',
      blog: 'Knowledge',
      cart: 'Cart',
      login: 'Sign in',
      signup: 'Sign up',
      logout: 'Sign out',
      account: 'Account',
      admin: 'Admin',
      hi: 'Hi',
      searchPlaceholder: 'Search ESP32-S3, STM32, OLED, PSU...',
    },
    common: {
      loading: 'Loading...',
      retry: 'Retry',
      back: 'Back',
      close: 'Close',
      reads: 'reads',
      minRead: 'min read',
      stock: 'In stock',
      outOfStock: 'Out of stock',
      all: 'All',
      save: 'Save changes',
      cancel: 'Cancel',
    },
    cart: {
      title: 'Component Cart',
      empty: 'Your cart is empty',
      emptyDesc: 'Add microcontrollers, sensors, or bench tools to begin.',
      subtotal: 'Subtotal',
      checkout: 'Proceed to Checkout',
      clear: 'Clear all',
      remove: 'Remove',
    },
    shop: {
      viewDetails: 'Inspect specs & quick order',
      quickAdd: 'Add to cart',
      specs: 'Technical Specifications',
      quantity: 'Quantity',
      addToCart: 'Add to Cart',
      addedToCart: 'Added to cart',
      addedWishlist: 'Saved to watchlist',
      removedWishlist: 'Removed from watchlist',
      stockRemaining: 'In stock ({count})',
      outOfStock: 'Out of stock',
      authenticated: 'Lab-verified electronic component by WRECore',
      aboutDevice: 'Related Technical Guides',
      aboutDeviceTooltip: 'Find engineering articles related to this component',
    },
    footer: {
      tagline:
        'Precision supplier of microcontrollers, industrial sensors, IoT modules, and bench instruments for engineers, labs, and builders.',
      shopTitle: 'Core Catalog',
      supportTitle: 'Customer Care',
      exploreTitle: 'Engineering Hub',
      allRights: '© 2026 WRECore Electronics. Precision minimalist platform.',
    },
    articleBuilder: {
      tabBuilder: 'Block Builder',
      tabPreview: 'Live Preview',
      totalBlocks: 'Total: {count} blocks',
      totalH2: 'TOC (H2): {count} sections',
      moveUp: 'Move up',
      moveDown: 'Move down',
      deleteBlock: 'Delete block',
      previewLabel: 'Live block preview',
      formatFeatures: 'Block Type',
      addBlockBtn: 'Add content block',
      quickAdd: 'Quick add:',
      previewSlugHeader: 'Article reading layout preview (/blog/:slug)',
      types: {
        h2: 'Section Heading (H2)',
        h2Desc: 'Automatically indexed in TOC',
        h3: 'Sub-heading (H3)',
        h3Desc: 'Technical subsection',
        p: 'Paragraph (P)',
        pDesc: 'Body explanation',
        code: 'Code Block',
        codeDesc: 'C/C++, Python, YAML firmware code',
        info: 'Technical Callout',
        infoDesc: 'Important wiring or voltage note',
        quote: 'Lab Note',
        quoteDesc: 'Bench recommendation',
        list: 'Bullet List',
        listDesc: 'One item per line',
        image: 'Figure / Diagram',
        imageDesc: 'Pinout or hardware photo',
      },
      placeholders: {
        h2: 'e.g. SPI Bus Pinout',
        h3: 'e.g. Clock Frequency Setup',
        p: 'Write technical explanation...',
        code: '#include <WiFi.h>\nvoid setup() {\n  Serial.begin(115200);\n}',
        info: 'Always share a common GND between external PSU and MCU...',
        quote: 'Verify buck converter output voltage before connecting sensitive logic.',
        list: 'ESP32-S3 DevKitC-1\nOLED 1.3 SH1106\n5V 2A Regulated Supply',
      },
    },
    createPost: {
      initialHeading: 'Technical Overview',
      uploadCoverBtn: 'Upload image',
      coverUrlPlaceholder: 'https://... or /assets/posts/...',
      removeCoverBtn: 'Remove',
    },
  },
};

const LanguageContext = createContext({
  lang: 'vi',
  setLang: () => {},
  toggleLang: () => {},
  t: (key) => key,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem('wrecore_lang');
      if (saved === 'vi' || saved === 'en') return saved;
      return 'vi';
    } catch {
      return 'vi';
    }
  });

  const setLang = (newLang) => {
    if (newLang !== 'vi' && newLang !== 'en') return;
    setLangState(newLang);
    try {
      localStorage.setItem('wrecore_lang', newLang);
      document.documentElement.lang = newLang;
    } catch {
      /* ignore */
    }
  };

  const toggleLang = () => setLang(lang === 'vi' ? 'en' : 'vi');

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (key, params = {}) => {
    if (!key) return '';
    const parts = key.split('.');
    let val = TRANSLATIONS[lang];
    for (const part of parts) {
      if (val && typeof val === 'object' && part in val) {
        val = val[part];
      } else {
        let fb = TRANSLATIONS.vi;
        for (const p of parts) {
          fb = fb && typeof fb === 'object' && p in fb ? fb[p] : null;
        }
        val = fb ?? key;
        break;
      }
    }
    if (typeof val === 'string' && params && typeof params === 'object') {
      return Object.entries(params).reduce(
        (str, [k, v]) => str.replaceAll(`{${k}}`, String(v)),
        val
      );
    }
    return typeof val === 'string' ? val : key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function useTranslation() {
  const { t, lang, setLang, toggleLang } = useLanguage();
  return { t, lang, setLang, toggleLang };
}
