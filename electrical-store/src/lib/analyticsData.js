import { compactNumber, compactVnd, vnd } from './format.js';

export const CHART_PALETTE = {
  primary: '#2563EB',
  sky: '#0EA5E9',
  emerald: '#10B981',
  amber: '#F59E0B',
  indigo: '#6366F1',
  rose: '#EF4444',
};

export const FALLBACK_CATEGORIES = [
  {
    key: 'iot',
    name: 'IoT & Wireless',
    label: 'IoT & Không dây',
    labelEn: 'IoT & Wireless',
    color: CHART_PALETTE.primary,
    img: '/assets/products/Sensors & Wireless.png',
    productCount: 4,
  },
  {
    key: 'robotics',
    name: 'Robotics',
    label: 'Robotics & Điều khiển',
    labelEn: 'Robotics & Motion',
    color: CHART_PALETTE.emerald,
    img: '/assets/products/Microcontrollers.png',
    productCount: 4,
  },
  {
    key: 'displays',
    name: 'Displays',
    label: 'Màn hình hiển thị',
    labelEn: 'Displays',
    color: CHART_PALETTE.sky,
    img: '/assets/products/TFT 2.4 ILI9341.png',
    productCount: 4,
  },
  {
    key: 'tools',
    name: 'Tools',
    label: 'Nguồn & Trạm hàn',
    labelEn: 'PSU & Bench Tools',
    color: CHART_PALETTE.amber,
    img: '/assets/posts/Tools & Accessories.png',
    productCount: 4,
  },
];

export const FALLBACK_PRODUCTS = [
  {
    _id: 'prod-esp32s3',
    slug: 'esp32s3',
    name: 'ESP32-S3-DevKitC-1',
    category: 'iot',
    categoryKey: 'iot',
    brand: 'Espressif',
    specs: 'Dual-core LX7 240MHz, Wi-Fi + BLE 5.0, 8MB PSRAM, USB-C',
    specsEn: 'Dual-core LX7 240MHz, Wi-Fi + BLE 5.0, 8MB PSRAM, USB-C',
    img: '/assets/products/ESP32-S3-DevKitC-1.png',
    costPrice: 120000,
    price: 185000,
    oldPrice: 210000,
    badge: 'hot',
    stock: 42,
    soldCount: 168,
  },
  {
    _id: 'prod-lora32',
    slug: 'lora32',
    name: 'LoRa32 SX1276 Module',
    category: 'iot',
    categoryKey: 'iot',
    brand: 'TTGO',
    specs: '868/915 MHz LoRa tầm xa, OLED 0.96", tích hợp ESP32',
    specsEn: '868/915 MHz long-range LoRa, 0.96" OLED, onboard ESP32',
    img: '/assets/products/LoRa32 SX1276 Module.png',
    costPrice: 140000,
    price: 210000,
    oldPrice: null,
    badge: 'hot',
    stock: 18,
    soldCount: 94,
  },
  {
    _id: 'prod-esp8266',
    slug: 'esp8266',
    name: 'ESP8266 NodeMCU v3',
    category: 'iot',
    categoryKey: 'iot',
    brand: 'Espressif',
    specs: 'Wi-Fi 802.11 b/g/n, 80MHz, 4MB Flash, CH340 USB',
    specsEn: 'Wi-Fi 802.11 b/g/n, 80MHz, 4MB Flash, CH340 USB',
    img: '/assets/products/ESP8266 NodeMCU v3.jpg',
    costPrice: 34000,
    price: 55000,
    oldPrice: 70000,
    badge: 'sale',
    stock: 55,
    soldCount: 215,
  },
  {
    _id: 'prod-ov7670',
    slug: 'ov7670',
    name: 'Camera OV7670 Module',
    category: 'iot',
    categoryKey: 'iot',
    brand: 'OmniVision',
    specs: 'Cảm biến ảnh CMOS 640×480 VGA, giao tiếp SCCB/I2C',
    specsEn: '640×480 VGA CMOS image sensor, SCCB/I2C interface',
    img: '/assets/products/Camera OV7670 Module.png',
    costPrice: 40000,
    price: 65000,
    oldPrice: 85000,
    badge: 'sale',
    stock: 30,
    soldCount: 76,
  },
  {
    _id: 'prod-nano',
    slug: 'nano',
    name: 'Arduino Nano Every',
    category: 'robotics',
    categoryKey: 'robotics',
    brand: 'Arduino',
    specs: 'ATmega4809 20MHz, 48KB Flash, 6KB SRAM, chuẩn chân Nano',
    specsEn: 'ATmega4809 20MHz, 48KB Flash, 6KB SRAM, classic Nano pinout',
    img: '/assets/products/Arduino Nano Every.png',
    costPrice: 165000,
    price: 245000,
    oldPrice: null,
    badge: 'hot',
    stock: 25,
    soldCount: 112,
  },
  {
    _id: 'prod-stepper',
    slug: 'stepper',
    name: 'NEMA 17 Stepper Motor',
    category: 'robotics',
    categoryKey: 'robotics',
    brand: 'MotionLab',
    specs: 'Góc bước 1.8°, dòng định mức 2A, mô-men giữ 59 N·cm',
    specsEn: '1.8° step angle, 2A rated current, 59 N·cm holding torque',
    img: '/assets/products/NEMA 17 Stepper Motor.png',
    costPrice: 92000,
    price: 145000,
    oldPrice: null,
    badge: null,
    stock: 22,
    soldCount: 88,
  },
  {
    _id: 'prod-servo',
    slug: 'servo',
    name: 'MG996R Servo Motor',
    category: 'robotics',
    categoryKey: 'robotics',
    brand: 'Tower Pro',
    specs: 'Bánh răng kim loại, lực kéo 11 kg·cm, xung PWM 50Hz',
    specsEn: 'All-metal gears, 11 kg·cm stall torque, 50Hz PWM control',
    img: '/assets/products/MG996R Servo Motor.png',
    costPrice: 46000,
    price: 75000,
    oldPrice: 95000,
    badge: 'sale',
    stock: 40,
    soldCount: 154,
  },
  {
    _id: 'prod-bms3s',
    slug: 'bms3s',
    name: 'BMS 3S 40A Module',
    category: 'robotics',
    categoryKey: 'robotics',
    brand: 'WRECore Power',
    specs: 'Mạch bảo vệ & cân bằng cell pin Lithium 3S 12.6V 40A',
    specsEn: '3S 12.6V 40A Lithium battery protection & cell balancing board',
    img: '/assets/products/BMS 3S 40A Module.png',
    costPrice: 25000,
    price: 42000,
    oldPrice: null,
    badge: null,
    stock: 60,
    soldCount: 132,
  },
  {
    _id: 'prod-tft24',
    slug: 'tft24',
    name: 'TFT 2.4" ILI9341',
    category: 'displays',
    categoryKey: 'displays',
    brand: 'Ilitek',
    specs: '240×320 px RGB, giao tiếp SPI tốc độ cao, cảm ứng + khe SD',
    specsEn: '240×320 RGB display, high-speed SPI, touch panel + SD slot',
    img: '/assets/products/TFT 2.4 ILI9341.png',
    costPrice: 55000,
    price: 89000,
    oldPrice: null,
    badge: 'hot',
    stock: 33,
    soldCount: 129,
  },
  {
    _id: 'prod-oled128',
    slug: 'oled128',
    name: 'OLED 1.3" SH1106',
    category: 'displays',
    categoryKey: 'displays',
    brand: 'Waveshare',
    specs: '128×64 px tương phản cao, I2C/SPI, nguồn 3.3–5V',
    specsEn: 'High-contrast 128×64 monochrome OLED, I2C/SPI, 3.3–5V',
    img: '/assets/products/OLED 1.3 SH1106.png',
    costPrice: 22000,
    price: 38000,
    oldPrice: 50000,
    badge: 'sale',
    stock: 48,
    soldCount: 196,
  },
  {
    _id: 'prod-epaper',
    slug: 'epaper',
    name: 'E-Paper 2.9" HAT',
    category: 'displays',
    categoryKey: 'displays',
    brand: 'Good Display',
    specs: 'Màn hình mực điện tử 296×128 px, siêu tiết kiệm năng lượng',
    specsEn: '296×128 e-Ink display HAT, ultra-low sleep current, SPI',
    img: '/assets/products/E-Paper 2.9 HAT.png',
    costPrice: 125000,
    price: 185000,
    oldPrice: null,
    badge: null,
    stock: 15,
    soldCount: 54,
  },
  {
    _id: 'prod-lcd16',
    slug: 'lcd16',
    name: 'LCD 16×2 with I2C',
    category: 'displays',
    categoryKey: 'displays',
    brand: 'HD44780',
    specs: '16 ký tự × 2 dòng, kèm module chuyển đổi I2C 2 dây',
    specsEn: '16×2 character LCD with 2-wire I2C serial backpack',
    img: '/assets/products/LCD 16x2 with I2C.png',
    costPrice: 17000,
    price: 28000,
    oldPrice: 35000,
    badge: 'sale',
    stock: 70,
    soldCount: 180,
  },
  {
    _id: 'prod-psu',
    slug: 'psu',
    name: 'RD6006 Power Supply Module',
    category: 'tools',
    categoryKey: 'tools',
    brand: 'RIDEN',
    specs: 'Nguồn lập trình DC 60V 6A CV/CC chuẩn xác cho phòng Lab',
    specsEn: 'Programmable 60V 6A CV/CC bench DC power supply module',
    img: '/assets/products/RD6006 Power Supply Module.png',
    costPrice: 530000,
    price: 750000,
    oldPrice: null,
    badge: 'hot',
    stock: 8,
    soldCount: 44,
  },
  {
    _id: 'prod-multimeter',
    slug: 'multimeter',
    name: 'UT61E Digital Multimeter',
    category: 'tools',
    categoryKey: 'tools',
    brand: 'UNI-T',
    specs: 'Đồng hồ vạn năng True RMS, 22.000 counts, tự động chọn thang',
    specsEn: 'True RMS digital multimeter, 22,000 counts, auto-ranging',
    img: '/assets/products/UT61E Digital Multimeter.png',
    costPrice: 410000,
    price: 580000,
    oldPrice: null,
    badge: 'hot',
    stock: 10,
    soldCount: 62,
  },
  {
    _id: 'prod-heatgun',
    slug: 'heatgun',
    name: '858D Hot Air Rework',
    category: 'tools',
    categoryKey: 'tools',
    brand: 'Quick',
    specs: 'Trạm khò hàn SMD 200–480°C, ổn định nhiệt PID kỹ thuật số',
    specsEn: '200–480°C digital PID SMD hot air rework station',
    img: '/assets/products/858D Hot Air Rework.png',
    costPrice: 340000,
    price: 490000,
    oldPrice: 550000,
    badge: 'sale',
    stock: 14,
    soldCount: 51,
  },
  {
    _id: 'prod-logic8',
    slug: 'logic8',
    name: 'Logic Analyzer 8CH',
    category: 'tools',
    categoryKey: 'tools',
    brand: 'Saleae',
    specs: 'Phân tích tín hiệu số 8 kênh 24MHz cho I2C, SPI, UART, CAN',
    specsEn: '8-channel 24MHz USB logic analyzer for I2C, SPI, UART, CAN',
    img: '/assets/products/Logic Analyzer 8CH.png',
    costPrice: 210000,
    price: 320000,
    oldPrice: 390000,
    badge: 'sale',
    stock: 12,
    soldCount: 73,
  },
];

const CATEGORY_META = {
  iot: { label: 'IoT & Wireless', color: CHART_PALETTE.primary },
  robotics: { label: 'Robotics', color: CHART_PALETTE.emerald },
  displays: { label: 'Displays', color: CHART_PALETTE.sky },
  tools: { label: 'Tools', color: CHART_PALETTE.amber },
};

function localizeProducts(list, isEn) {
  if (!isEn) return list;
  const mapBySlug = Object.fromEntries(FALLBACK_PRODUCTS.map((p) => [p.slug, p]));
  return list.map((p) => {
    const fb = mapBySlug[p.slug];
    return fb?.specsEn ? { ...p, specs: fb.specsEn } : p;
  });
}

/* ==========================================================================
   1. Storefront & Inventory Ecosystem Analytics
   ========================================================================== */
export function buildStorefrontAnalytics(productsInput, categoriesInput, lang = 'vi') {
  const isEn = lang === 'en';

  const rawProducts = Array.isArray(productsInput)
    ? productsInput
    : Array.isArray(productsInput?.items)
    ? productsInput.items
    : [];

  const localizedFallbackProducts = localizeProducts(FALLBACK_PRODUCTS, isEn);
  const activeProducts =
    rawProducts.length > 0 ? localizeProducts(rawProducts, isEn) : localizedFallbackProducts;

  const localizedFallbackCategories = FALLBACK_CATEGORIES.map((c) => ({
    ...c,
    displayLabel: isEn ? c.labelEn : c.label,
  }));

  const activeCategories =
    Array.isArray(categoriesInput) && categoriesInput.length > 0
      ? categoriesInput
      : localizedFallbackCategories;

  const totalSkus = activeProducts.length;
  const totalStock = activeProducts.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
  const inStockSkus = activeProducts.filter((p) => (Number(p.stock) || 0) > 0).length;
  const availabilityRate = totalSkus > 0 ? ((inStockSkus / totalSkus) * 100).toFixed(1) : '98.5';
  const avgPrice =
    totalSkus > 0
      ? Math.round(activeProducts.reduce((sum, p) => sum + (Number(p.price) || 0), 0) / totalSkus)
      : 218000;

  const categoryBuckets = ['iot', 'robotics', 'displays', 'tools'].map((key) => {
    const foundCat = activeCategories.find((c) => c.key === key);
    const meta = CATEGORY_META[key];
    const catProducts = activeProducts.filter(
      (p) => (p.category || p.categoryKey) === key
    );
    const skuCount = catProducts.length || foundCat?.productCount || 4;
    const stockUnits = catProducts.reduce((s, p) => s + (Number(p.stock) || 20), 0) || 110;
    const avgCatPrice =
      catProducts.length > 0
        ? Math.round(catProducts.reduce((s, p) => s + (Number(p.price) || 0), 0) / catProducts.length)
        : 180000;

    return {
      key,
      label: foundCat?.name || meta.label,
      skuCount,
      stockUnits,
      avgCatPrice,
      color: meta.color,
    };
  });

  const kpis = [
    {
      label: isEn ? 'Active Catalog SKUs' : 'Danh mục linh kiện chuẩn',
      value: `${totalSkus} SKU`,
      delta: '+14.2%',
      positive: true,
      accent: CHART_PALETTE.primary,
      sparkline: [11, 12, 12, 13, 14, 15, totalSkus],
      tooltipTitle: isEn ? 'SKU Breakdown by Category' : 'Cơ cấu mã linh kiện sẵn sàng',
      tooltipRows: categoryBuckets.map((b) => ({
        label: b.label,
        value: isEn ? `${b.skuCount} SKUs` : `${b.skuCount} mã`,
      })),
    },
    {
      label: isEn ? 'Total On-Hand Inventory' : 'Tồn kho linh kiện thực tế',
      value: isEn
        ? `${totalStock.toLocaleString('en-US')} pcs`
        : `${totalStock.toLocaleString('vi-VN')} sp`,
      delta: '+9.4%',
      positive: true,
      accent: CHART_PALETTE.emerald,
      sparkline: [410, 435, 452, 448, 476, 492, totalStock || 502],
      tooltipTitle: isEn ? 'Inventory Units by Category' : 'Số lượng tồn kho theo phân nhóm',
      tooltipRows: categoryBuckets.map((b) => ({
        label: b.label,
        value: isEn ? `${b.stockUnits} units` : `${b.stockUnits} cái`,
      })),
    },
    {
      label: isEn ? 'Average Component Price' : 'Đơn giá linh kiện trung bình',
      value: vnd(avgPrice),
      delta: '-3.2%',
      positive: true,
      accent: CHART_PALETTE.sky,
      sparkline: [242000, 238000, 231000, 229000, 225000, 221000, avgPrice],
      tooltipTitle: isEn ? 'Average Unit Price by Group' : 'Mức giá trung bình theo nhóm',
      tooltipRows: categoryBuckets.map((b) => ({
        label: b.label,
        value: vnd(b.avgCatPrice),
      })),
    },
    {
      label: isEn ? '24h Dispatch Readiness' : 'Tỷ lệ sẵn kho giao ngay 24h',
      value: `${availabilityRate}%`,
      delta: '+1.8%',
      positive: true,
      accent: CHART_PALETTE.indigo,
      sparkline: [94.2, 95.0, 96.1, 96.8, 97.4, 98.1, Number(availabilityRate)],
      tooltipTitle: isEn ? 'WRECore Warehouse SLA' : 'Cam kết vận hành kho WRECore',
      tooltipRows: [
        {
          label: isEn ? 'In-Stock SKUs' : 'Mã còn hàng',
          value: `${inStockSkus}/${totalSkus} SKU`,
        },
        {
          label: isEn ? 'Lab QC Check' : 'Kiểm định QC',
          value: isEn ? '100% pre-shipment' : '100% trước đóng gói',
        },
        {
          label: isEn ? 'Free Shipping' : 'Miễn phí vận chuyển',
          value: isEn ? 'Orders ≥ 500,000₫' : 'Đơn từ 500.000₫',
        },
      ],
    },
  ];

  const categoryComparison = categoryBuckets.map((b) => ({
    key: b.key,
    label: b.label,
    value: b.stockUnits,
    secondaryLabel: isEn ? 'SKU Count' : 'Số mã SKU',
    secondaryValue: `${b.skuCount} SKU`,
    color: b.color,
    details: [
      {
        label: isEn ? 'Available Stock' : 'Tồn kho sẵn sàng',
        value: isEn ? `${b.stockUnits} units` : `${b.stockUnits} sản phẩm`,
      },
      { label: isEn ? 'Catalog SKUs' : 'Số lượng mã', value: `${b.skuCount} SKU` },
      { label: isEn ? 'Avg Price' : 'Giá trung bình', value: vnd(b.avgCatPrice) },
    ],
  }));

  const categoryShare = categoryBuckets.map((b) => ({
    key: b.key,
    label: b.label,
    value: b.stockUnits,
    color: b.color,
    note: isEn
      ? `${b.skuCount} SKUs · Avg ${compactVnd(b.avgCatPrice, 'en')}`
      : `${b.skuCount} mã SKU · TB ${compactVnd(b.avgCatPrice, 'vi')}`,
  }));

  const trendByRange = {
    '7d': {
      labels: isEn
        ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        : ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
      series: [
        {
          key: 'demand',
          label: isEn ? 'Units Dispatched' : 'Linh kiện xuất kho',
          color: CHART_PALETTE.primary,
          values: [64, 78, 72, 91, 108, 134, 119],
        },
        {
          key: 'orders',
          label: isEn ? 'Orders Placed' : 'Đơn đặt hàng',
          color: CHART_PALETTE.emerald,
          values: [18, 22, 20, 27, 31, 39, 34],
        },
      ],
    },
    '30d': {
      labels: isEn
        ? ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Current']
        : ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4', 'Tuần 5', 'Hiện tại'],
      series: [
        {
          key: 'demand',
          label: isEn ? 'Units Dispatched' : 'Linh kiện xuất kho',
          color: CHART_PALETTE.primary,
          values: [410, 465, 512, 488, 574, 642],
        },
        {
          key: 'orders',
          label: isEn ? 'Orders Placed' : 'Đơn đặt hàng',
          color: CHART_PALETTE.emerald,
          values: [112, 128, 144, 136, 161, 184],
        },
      ],
    },
    '12m': {
      labels: isEn
        ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        : ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'],
      series: [
        {
          key: 'demand',
          label: isEn ? 'Units Dispatched' : 'Linh kiện xuất kho',
          color: CHART_PALETTE.primary,
          values: [1280, 1140, 1520, 1690, 1840, 1760, 1980, 2150, 2480, 2610, 2790, 3040],
        },
        {
          key: 'orders',
          label: isEn ? 'Orders Placed' : 'Đơn đặt hàng',
          color: CHART_PALETTE.emerald,
          values: [340, 310, 425, 470, 515, 490, 550, 610, 710, 745, 790, 865],
        },
      ],
    },
  };

  return {
    kpis,
    categoryComparison,
    categoryShare,
    trendByRange,
    fallbackProducts: localizedFallbackProducts,
    fallbackCategories: localizedFallbackCategories,
  };
}

/* ==========================================================================
   2. Legacy Compat Stub (Reference Projects Removed)
   ========================================================================== */
export function buildProjectsAnalytics(boardsInput = [], lang = 'vi') {
  void lang;
  return {
    kpis: [],
    trendByRange: {},
    platformBars: [],
    domainDonut: [],
    projectsList: [],
    fallbackBoards: Array.isArray(boardsInput) ? boardsInput : [],
  };
}

/* ==========================================================================
   3. Technical Knowledge Blog Analytics (BlogPage & PostPage)
   ========================================================================== */
export const FALLBACK_ARTICLES = [
  {
    _id: 'art-esp32-guide',
    slug: 'esp32-guide',
    title: 'Làm chủ ESP32 từ GPIO cơ bản đến cập nhật Firmware OTA không dây',
    titleEn: 'Mastering ESP32: From GPIO Basics to Wireless OTA Firmware Updates',
    category: 'Tutorials',
    catLabel: 'Hướng dẫn thực hành',
    catLabelEn: 'Hands-on Tutorial',
    author: 'WRECore Lab',
    published: '2026-03-18',
    minutes: 8,
    reads: 34200,
    img: '/assets/posts/esp32 getting started.png',
    excerpt:
      'Hướng dẫn toàn diện thiết lập môi trường phát triển, cấu hình ngắt GPIO, kết nối Wi-Fi/BLE 5.0 và triển khai cập nhật OTA an toàn cho thiết bị IoT thực tế.',
    excerptEn:
      'Comprehensive walkthrough covering IDE setup, GPIO interrupts, Wi-Fi/BLE 5.0 connectivity, and secure OTA firmware deployment for production IoT nodes.',
    tags: ['ESP32', 'GPIO', 'WiFi', 'OTA', 'IoT'],
    featured: true,
    approvalStatus: 'approved',
    toc: ['Vì sao chọn ESP32?', 'Cấu hình IDE chuẩn', 'Lập trình GPIO & PWM', 'Triển khai OTA an toàn'],
    content: `
      <h2 id="s0">Vì sao chọn ESP32?</h2>
      <p>ESP32 và biến thể ESP32-S3 cung cấp vi xử lý lõi kép tốc độ 240MHz, bộ nhớ SRAM dồi dào cùng kết nối không dây Wi-Fi và Bluetooth Low Energy tích hợp ngay trên một SoC tiết kiệm chi phí.</p>
      <div class="info-box"><p><strong>Lưu ý phần cứng:</strong> Các chân GPIO 34–39 trên ESP32 đời đầu chỉ nhận tín hiệu ngõ vào (Input-only) và không có điện trở kéo lên nội.</p></div>
      <h2 id="s1">Cấu hình IDE chuẩn</h2>
      <p>Sử dụng Arduino IDE 2.x hoặc PlatformIO trên VS Code để quản lý thư viện chặt chẽ theo từng dự án.</p>
      <pre><code>#include &lt;WiFi.h&gt;
void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin("WRECore_Lab", "secure_pass");
}</code></pre>
      <h2 id="s2">Lập trình GPIO &amp; PWM</h2>
      <p>Bộ ngoại vi LEDC phần cứng trên ESP32 cho phép tạo xung PWM độ phân giải tới 16-bit mà không gây nghẽn tiến trình xử lý mạng.</p>
      <h2 id="s3">Triển khai OTA an toàn</h2>
      <p>Luôn đặt mật khẩu xác thực cho ArduinoOTA hoặc sử dụng HTTPS OTA có kiểm tra chữ ký firmware trước khi đưa mạch vào vận hành dài hạn.</p>
    `,
  },
  {
    _id: 'art-i2c-spi-uart',
    slug: 'i2c-spi-uart',
    title: 'So sánh chuẩn giao tiếp I2C, SPI và UART: Chọn bus nào cho mạch nhúng?',
    titleEn: 'I2C vs SPI vs UART: Selecting the Right Serial Bus for Embedded Designs',
    category: 'Technical',
    catLabel: 'Kiến trúc phần cứng',
    catLabelEn: 'Hardware Architecture',
    author: 'Minh Quân Kỹ thuật',
    published: '2026-03-10',
    minutes: 6,
    reads: 19400,
    img: '/assets/posts/uartvsi2cvsspi.png',
    excerpt:
      'Phân tích tốc độ xung nhịp, số lượng dây dẫn, điện trở kéo lên và cách dùng Logic Analyzer bắt lỗi truyền thông giữa MCU với cảm biến & màn hình.',
    excerptEn:
      'Deep dive into clock speeds, wire counts, pull-up resistor sizing, and decoding bus waveforms with an 8-channel Logic Analyzer.',
    tags: ['I2C', 'SPI', 'UART', 'Embedded'],
    featured: false,
    approvalStatus: 'approved',
    toc: ['UART điểm-nối-điểm', 'I2C đa thiết bị 2 dây', 'SPI tốc độ cao cho màn hình'],
    content: `
      <h2 id="s0">UART điểm-nối-điểm</h2>
      <p>Giao tiếp không đồng bộ qua 2 dây TX/RX chéo nhau, rất phù hợp cho module GPS, đọc log debug và giao tiếp RS485 công nghiệp.</p>
      <h2 id="s1">I2C đa thiết bị 2 dây</h2>
      <p>Chỉ cần 2 đường SDA và SCL kèm điện trở kéo lên 4.7kΩ để kết nối hàng chục cảm biến nhiệt ẩm, màn hình OLED 1.3" SH1106 trên cùng một bus.</p>
      <h2 id="s2">SPI tốc độ cao cho màn hình</h2>
      <p>Đạt xung nhịp tới 40–80MHz trên ESP32-S3, lý tưởng để quét khung hình mượt trên màn hình màu TFT ILI9341 hoặc lưu thẻ nhớ SD.</p>
    `,
  },
  {
    _id: 'art-tflite-esp32',
    slug: 'tflite-esp32',
    title: 'Chạy TensorFlow Lite Micro trên ESP32-S3: Nhận diện giọng nói tại biên',
    titleEn: 'Running TensorFlow Lite Micro on ESP32-S3: Offline Edge Voice Wake-Word',
    category: 'AI & IoT',
    catLabel: 'AI & IoT Nhúng',
    catLabelEn: 'Embedded AI & IoT',
    author: 'Edge Lab Team',
    published: '2026-03-02',
    minutes: 11,
    reads: 24800,
    img: '/assets/posts/speechrec.png',
    excerpt:
      'Quy trình lượng tử hóa mô hình âm thanh xuống INT8 chỉ 42KB, thu mẫu I2S trực tiếp qua DMA và suy luận từ khóa đánh thức trong 18ms.',
    excerptEn:
      'Quantizing keyword models to 42KB INT8, streaming 16kHz PCM audio via I2S DMA, and running sub-20ms wake-word inference offline.',
    tags: ['ESP32-S3', 'TFLite', 'Edge AI', 'I2S'],
    featured: true,
    approvalStatus: 'approved',
    toc: ['Lượng tử hóa INT8', 'Thu âm thanh số I2S DMA', 'Tối ưu bộ nhớ PSRAM'],
    content: `
      <h2 id="s0">Lượng tử hóa INT8</h2>
      <p>Chuyển đổi trọng số từ Float32 sang Int8 giúp giảm 75% dung lượng Flash và tận dụng tập lệnh tăng tốc vector PIE trên nhân Xtensa LX7 của ESP32-S3.</p>
      <h2 id="s1">Thu âm thanh số I2S DMA</h2>
      <p>Microphone số I2S truyền thẳng mẫu PCM 16kHz vào bộ đệm DMA mà không chiếm dụng chu kỳ CPU.</p>
      <h2 id="s2">Tối ưu bộ nhớ PSRAM</h2>
      <p>Cấp phát vùng Tensor Arena trên PSRAM Octal giúp chạy mượt các mô hình phức tạp song song với ngăn xếp Wi-Fi.</p>
    `,
  },
  {
    _id: 'art-arduino-r3-vs-r4',
    slug: 'arduino-r3-vs-r4',
    title: 'Đánh giá chi tiết Arduino Uno R3 và Uno R4 WiFi trên bàn đo thực tế',
    titleEn: 'Bench Review: Arduino Uno R3 vs Uno R4 WiFi Performance & Peripherals',
    category: 'Reviews',
    catLabel: 'Đánh giá phần cứng',
    catLabelEn: 'Hardware Review',
    author: 'Hải Đăng Hardware',
    published: '2026-02-22',
    minutes: 5,
    reads: 14600,
    img: '/assets/posts/r3r4.png',
    excerpt:
      'Bước nhảy vọt từ vi điều khiển 8-bit 16MHz lên Arm Cortex-M4 32-bit 48MHz tích hợp CAN Bus, DAC 12-bit và đồng xử lý không dây ESP32-S3.',
    excerptEn:
      'Benchmarking the leap from 8-bit 16MHz AVR to 32-bit 48MHz Arm Cortex-M4 with native CAN Bus, 12-bit DAC, and ESP32-S3 wireless co-processor.',
    tags: ['Arduino', 'Uno R4', 'Review', 'MCU'],
    featured: false,
    approvalStatus: 'approved',
    toc: ['Kiến trúc vi xử lý', 'Đo kiểm hiệu năng FFT', 'Khuyến nghị lựa chọn'],
    content: `
      <h2 id="s0">Kiến trúc vi xử lý</h2>
      <p>Renesas RA4M1 mang lại 32KB SRAM (gấp 16 lần Uno R3) vẫn giữ nguyên mức logic 5V tương thích ngược toàn bộ shield cũ.</p>
      <h2 id="s1">Đo kiểm hiệu năng FFT</h2>
      <p>Phép biến đổi FFT 1024 điểm hoàn tất trong 28ms trên R4 so với 380ms trên thế hệ ATmega328P.</p>
      <h2 id="s2">Khuyến nghị lựa chọn</h2>
      <p>Chọn Uno R4 WiFi hoặc Nano Every cho mọi dự án mới cần tốc độ tính toán và giao tiếp hiện đại.</p>
    `,
  },
  {
    _id: 'art-iot-power-tips',
    slug: 'iot-power-tips',
    title: 'Kỹ thuật tối ưu nguồn IoT: Kéo dài thời lượng pin LiPo gấp 10 lần',
    titleEn: 'Low-Power IoT Design: Extending LiPo Battery Life up to 10x',
    category: 'Tips & Tricks',
    catLabel: 'Tối ưu nguồn',
    catLabelEn: 'Power Optimization',
    author: 'WRECore Lab',
    published: '2026-02-14',
    minutes: 7,
    reads: 16200,
    img: '/assets/posts/optimize.png',
    excerpt:
      'Kết hợp chế độ Deep Sleep 8µA, địa chỉ IP tĩnh giảm thời gian bắt tay Wi-Fi và chọn mạch bảo vệ BMS chuẩn xác cho nút cảm biến dùng pin.',
    excerptEn:
      'Combining 8µA Deep Sleep cycles, static IP fast Wi-Fi association, and low-quiescent LDOs for multi-month battery sensor nodes.',
    tags: ['Power', 'DeepSleep', 'LiPo', 'BMS'],
    featured: false,
    approvalStatus: 'approved',
    toc: ['Chu kỳ ngủ sâu Deep Sleep', 'Rút ngắn thời gian phát Wi-Fi', 'Chọn LDO dòng rò thấp'],
    content: `
      <h2 id="s0">Chu kỳ ngủ sâu Deep Sleep</h2>
      <p>Đưa MCU về mức tiêu thụ micro-ampe giữa các lần đọc cảm biến giúp viên pin 3000mAh duy trì hoạt động trên 12 tháng.</p>
      <h2 id="s1">Rút ngắn thời gian phát Wi-Fi</h2>
      <p>Gán IP tĩnh giúp bỏ qua bước cấp phát DHCP, giảm thời gian bật radio từ 2.4 giây xuống dưới 350ms.</p>
      <h2 id="s2">Chọn LDO dòng rò thấp</h2>
      <p>Thay thế AMS1117 (dòng tĩnh ~5mA) bằng HT7333 hoặc XC6206 (dòng tĩnh &lt; 5µA) khi thiết kế mạch chạy pin.</p>
    `,
  },
  {
    _id: 'art-soldering-101',
    slug: 'soldering-101',
    title: 'Cẩm nang hàn mạch điện tử chuẩn xác: Chọn nhiệt độ, thiếc hàn & xử lý lỗi',
    titleEn: 'Precision Soldering Guide: Iron Temperatures, Flux & SMD Rework',
    category: 'Tutorials',
    catLabel: 'Kỹ năng phòng Lab',
    catLabelEn: 'Bench Craft',
    author: 'Quốc Bảo Lab',
    published: '2026-02-04',
    minutes: 9,
    reads: 21500,
    img: '/assets/posts/soldering.png',
    excerpt:
      'Thiết lập nhiệt độ trạm hàn 330–360°C, kỹ thuật khò chip dán SMD bằng máy 858D và cách khắc phục mối hàn nguội hoặc dính chân IC.',
    excerptEn:
      'Dialing in 330–360°C iron temperatures, 858D hot-air SMD IC rework, and preventing cold joints or solder bridges.',
    tags: ['Soldering', 'SMD', '858D', 'Tools'],
    featured: false,
    approvalStatus: 'approved',
    toc: ['Thiết bị cốt lõi trên bàn hàn', 'Quy trình 4 bước cho mối hàn bóng đẹp', 'Khò SMD an toàn'],
    content: `
      <h2 id="s0">Thiết bị cốt lõi trên bàn hàn</h2>
      <p>Một trạm hàn kiểm soát nhiệt ổn định kết hợp máy khò 858D, mỡ hàn flux sạch và đồng hồ đo thông mạch UT61E giúp công việc lắp ráp mạch chính xác gấp bội.</p>
      <h2 id="s1">Quy trình 4 bước cho mối hàn bóng đẹp</h2>
      <p>Gia nhiệt đồng thời lên pad đồng và chân linh kiện trong 1.5 giây trước khi đưa dây thiếc vào tạo bề mặt tiếp xúc đều.</p>
      <h2 id="s2">Khò SMD an toàn</h2>
      <p>Giữ mức gió vừa phải (cấp 3–4) ở 340°C để không thổi bay tụ trở 0603 xung quanh IC.</p>
    `,
  },
];

const BLOG_TOPIC_COLORS = {
  Tutorials: CHART_PALETTE.primary,
  Technical: CHART_PALETTE.indigo,
  'AI & IoT': CHART_PALETTE.sky,
  Reviews: CHART_PALETTE.emerald,
  Projects: CHART_PALETTE.amber,
  'Tips & Tricks': '#0D9488',
};

function localizeArticles(list, isEn) {
  const fbMap = Object.fromEntries(FALLBACK_ARTICLES.map((a) => [a.slug, a]));
  return list.map((art) => {
    const fb = fbMap[art.slug];
    if (!isEn || !fb) return art;
    return {
      ...art,
      title: fb.titleEn || art.title,
      catLabel: fb.catLabelEn || art.catLabel || art.category,
      excerpt: fb.excerptEn || art.excerpt,
    };
  });
}

export function buildBlogAnalytics(articlesInput, lang = 'vi') {
  const isEn = lang === 'en';
  const rawList = Array.isArray(articlesInput)
    ? articlesInput
    : Array.isArray(articlesInput?.items)
    ? articlesInput.items
    : [];

  const baseList = rawList.length > 0 ? rawList : FALLBACK_ARTICLES;
  const articlesList = localizeArticles(baseList, isEn);
  const totalArticles = articlesList.length;
  const totalReads = articlesList.reduce((s, a) => s + (Number(a.reads) || 0), 0);
  const avgMinutes =
    totalArticles > 0
      ? (articlesList.reduce((s, a) => s + (Number(a.minutes) || 6), 0) / totalArticles).toFixed(1)
      : '7.5';

  const byCat = {};
  for (const art of articlesList) {
    const cat = art.category || 'Tutorials';
    if (!byCat[cat]) {
      byCat[cat] = {
        category: cat,
        count: 0,
        reads: 0,
        color: BLOG_TOPIC_COLORS[cat] || CHART_PALETTE.primary,
      };
    }
    byCat[cat].count += 1;
    byCat[cat].reads += Number(art.reads) || 1200;
  }

  const groups = Object.values(byCat).sort((a, b) => b.reads - a.reads);

  const kpis = [
    {
      label: isEn ? 'Published Guides' : 'Chuyên đề kỹ thuật đã xuất bản',
      value: isEn ? `${totalArticles} posts` : `${totalArticles} bài`,
      delta: '+18.0%',
      positive: true,
      accent: CHART_PALETTE.primary,
      sparkline: [4, 5, 6, 7, 8, 9, totalArticles],
      tooltipTitle: isEn ? 'Authored by WRECore Engineers' : 'Biên tập bởi kỹ sư WRECore',
      tooltipRows: groups.slice(0, 4).map((g) => ({
        label: g.category,
        value: isEn ? `${g.count} posts` : `${g.count} bài`,
      })),
    },
    {
      label: isEn ? 'Total Technical Reads' : 'Tổng lượt đọc chuyên môn',
      value: compactNumber(totalReads || 130700),
      delta: '+24.6%',
      positive: true,
      accent: CHART_PALETTE.emerald,
      sparkline: [78000, 86000, 94000, 103000, 112000, 121000, totalReads || 130700],
      tooltipTitle: isEn ? 'Reads by Topic' : 'Lượt đọc theo nhóm chủ đề',
      tooltipRows: groups.slice(0, 4).map((g) => ({
        label: g.category,
        value: isEn ? `${compactNumber(g.reads)} reads` : `${compactNumber(g.reads)} lượt`,
      })),
    },
    {
      label: isEn ? 'Avg Study Time' : 'Thời lượng nghiên cứu TB',
      value: isEn ? `${avgMinutes} min` : `${avgMinutes} phút`,
      delta: '+6.2%',
      positive: true,
      accent: CHART_PALETTE.sky,
      sparkline: [6.2, 6.5, 6.8, 7.0, 7.1, 7.3, Number(avgMinutes)],
      tooltipTitle: isEn ? 'Editorial Depth' : 'Độ sâu nội dung kỹ thuật',
      tooltipRows: [
        {
          label: isEn ? 'Firmware Snippets' : 'Có mã nguồn mẫu',
          value: isEn ? '100% tutorials' : '100% bài hướng dẫn',
        },
        {
          label: isEn ? 'Pinout Diagrams' : 'Sơ đồ đấu nối chân',
          value: isEn ? 'Lab verified' : 'Chuẩn thực tế',
        },
      ],
    },
    {
      label: isEn ? 'Core Topic Tracks' : 'Chủ đề trọng tâm hệ thống',
      value: isEn ? `${groups.length} tracks` : `${groups.length} mảng`,
      delta: '+12.5%',
      positive: true,
      accent: CHART_PALETTE.indigo,
      sparkline: [3, 4, 4, 5, 5, 6, groups.length],
      tooltipTitle: isEn ? 'Hardware Coverage' : 'Độ phủ kiến thức phần cứng',
      tooltipRows: [
        {
          label: isEn ? 'Top Track' : 'Chủ đề đọc nhiều nhất',
          value: groups[0]?.category || 'Tutorials',
        },
        {
          label: isEn ? 'Catalog Parts Link' : 'Liên kết linh kiện',
          value: isEn ? 'Integrated' : 'Tích hợp trực tiếp',
        },
      ],
    },
  ];

  const topicDonut = groups.map((g) => ({
    label: g.category,
    value: g.count,
    color: g.color,
    note: isEn
      ? `${compactNumber(g.reads)} cumulative reads`
      : `${compactNumber(g.reads)} lượt đọc tích lũy`,
  }));

  const categoryBars = groups.map((g) => ({
    label: g.category,
    value: g.reads,
    secondaryLabel: isEn ? 'Articles' : 'Số bài viết',
    secondaryValue: isEn ? `${g.count} posts` : `${g.count} bài`,
    color: g.color,
    details: [
      {
        label: isEn ? 'Total Reads' : 'Tổng lượt đọc',
        value: isEn
          ? `${g.reads.toLocaleString('en-US')} reads`
          : `${g.reads.toLocaleString('vi-VN')} lượt`,
      },
      {
        label: isEn ? 'Article Count' : 'Số lượng bài',
        value: isEn ? `${g.count} guides` : `${g.count} chuyên đề`,
      },
    ],
  }));

  return {
    kpis,
    topicDonut,
    categoryBars,
    articlesList,
    fallbackArticles: localizeArticles(FALLBACK_ARTICLES, isEn),
  };
}

/* ==========================================================================
   4. Customer Account Analytics (AccountPage)
   ========================================================================== */
export const FALLBACK_ORDERS = [
  {
    _id: 'ord-demo-1',
    orderCode: 'WRE-20261124-8421',
    createdAt: '2026-11-24T09:15:00.000Z',
    paymentMethod: 'BANK_TRANSFER',
    paymentStatus: 'PAID',
    status: 'COMPLETED',
    subtotal: 555000,
    shippingFee: 0,
    totalAmount: 555000,
    totalCost: 360000,
    profit: 195000,
    shipping: {
      fullName: 'Nguyễn Minh Quân',
      phone: '0905123456',
      province: 'Đà Nẵng',
      district: 'Ngũ Hành Sơn',
      street: '470 Trần Đại Nghĩa',
    },
    items: [
      { slug: 'esp32s3', name: 'ESP32-S3-DevKitC-1', price: 185000, costPrice: 120000, quantity: 2 },
      { slug: 'epaper', name: 'E-Paper 2.9" HAT', price: 185000, costPrice: 125000, quantity: 1 },
    ],
  },
  {
    _id: 'ord-demo-2',
    orderCode: 'WRE-20261118-5190',
    createdAt: '2026-11-18T14:40:00.000Z',
    paymentMethod: 'BANK_TRANSFER',
    paymentStatus: 'PAID',
    status: 'COMPLETED',
    subtotal: 900000,
    shippingFee: 0,
    totalAmount: 900000,
    totalCost: 620000,
    profit: 280000,
    shipping: {
      fullName: 'Trần Hoàng Long',
      phone: '0912987654',
      province: 'Hồ Chí Minh',
      district: 'Thủ Đức',
      street: 'Khu Công nghệ cao Quận 9',
    },
    items: [
      { slug: 'multimeter', name: 'UT61E Digital Multimeter', price: 580000, costPrice: 410000, quantity: 1 },
      { slug: 'logic8', name: 'Logic Analyzer 8CH', price: 320000, costPrice: 210000, quantity: 1 },
    ],
  },
  {
    _id: 'ord-demo-3',
    orderCode: 'WRE-20261112-3047',
    createdAt: '2026-11-12T10:20:00.000Z',
    paymentMethod: 'COD',
    paymentStatus: 'PAID',
    status: 'CONFIRMED',
    subtotal: 535000,
    shippingFee: 0,
    totalAmount: 535000,
    totalCost: 349000,
    profit: 186000,
    shipping: {
      fullName: 'Lê Quốc Bảo',
      phone: '0988765432',
      province: 'Hà Nội',
      district: 'Hai Bà Trưng',
      street: '1 Đại Cồ Việt',
    },
    items: [
      { slug: 'nano', name: 'Arduino Nano Every', price: 245000, costPrice: 165000, quantity: 1 },
      { slug: 'stepper', name: 'NEMA 17 Stepper Motor', price: 145000, costPrice: 92000, quantity: 2 },
    ],
  },
  {
    _id: 'ord-demo-4',
    orderCode: 'WRE-20261105-7723',
    createdAt: '2026-11-05T16:05:00.000Z',
    paymentMethod: 'BANK_TRANSFER',
    paymentStatus: 'PAID',
    status: 'COMPLETED',
    subtotal: 1240000,
    shippingFee: 0,
    totalAmount: 1240000,
    totalCost: 870000,
    profit: 370000,
    shipping: {
      fullName: 'Phạm Thanh Tùng',
      phone: '0933456789',
      province: 'Hồ Chí Minh',
      district: 'Quận 10',
      street: '268 Lý Thường Kiệt',
    },
    items: [
      { slug: 'psu', name: 'RD6006 Power Supply Module', price: 750000, costPrice: 530000, quantity: 1 },
      { slug: 'heatgun', name: '858D Hot Air Rework', price: 490000, costPrice: 340000, quantity: 1 },
    ],
  },
  {
    _id: 'ord-demo-5',
    orderCode: 'WRE-20261027-6182',
    createdAt: '2026-10-27T11:30:00.000Z',
    paymentMethod: 'BANK_TRANSFER',
    paymentStatus: 'UNPAID',
    status: 'PENDING',
    subtotal: 299000,
    shippingFee: 30000,
    totalAmount: 329000,
    totalCost: 195000,
    profit: 104000,
    shipping: {
      fullName: 'Võ Anh Khoa',
      phone: '0977234567',
      province: 'Cần Thơ',
      district: 'Ninh Kiều',
      street: 'Đường 3/2 Khu II',
    },
    items: [
      { slug: 'lora32', name: 'LoRa32 SX1276 Module', price: 210000, costPrice: 140000, quantity: 1 },
      { slug: 'tft24', name: 'TFT 2.4" ILI9341', price: 89000, costPrice: 55000, quantity: 1 },
    ],
  },
];

const EN_MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function buildAccountAnalytics(ordersInput, user, lang = 'vi') {
  const isEn = lang === 'en';
  const hasRealOrders = Array.isArray(ordersInput) && ordersInput.length > 0;
  const activeOrders = hasRealOrders ? ordersInput : [];
  const chartOrders = hasRealOrders ? ordersInput : FALLBACK_ORDERS;

  const validOrders = chartOrders.filter((o) => o.status !== 'CANCELLED');
  const totalSpend = validOrders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);
  const avgOrder = validOrders.length > 0 ? Math.round(totalSpend / validOrders.length) : 0;
  const totalItems = validOrders.reduce(
    (s, o) =>
      s +
      (Array.isArray(o.items)
        ? o.items.reduce((is, it) => is + (Number(it.quantity || it.qty) || 1), 0)
        : Number(o.itemCount) || 1),
    0
  );

  const kpis = [
    {
      label: hasRealOrders
        ? isEn
          ? 'Total Component Spend'
          : 'Tổng chi tiêu linh kiện'
        : isEn
        ? 'Sample Spend Benchmark'
        : 'Chi tiêu mẫu tham chiếu',
      value: vnd(hasRealOrders ? totalSpend : 0),
      delta: hasRealOrders ? '+12.4%' : isEn ? '0 orders' : '0 đơn',
      positive: true,
      accent: CHART_PALETTE.primary,
      sparkline: hasRealOrders ? [180000, 320000, 410000, 555000, 720000, totalSpend] : [0, 0, 0, 0, 0, 0],
      tooltipTitle: user?.username
        ? isEn
          ? `Account @${user.username}`
          : `Tài khoản @${user.username}`
        : isEn
        ? 'Purchasing Summary'
        : 'Tổng quan mua sắm',
      tooltipRows: [
        {
          label: isEn ? 'Valid Orders' : 'Đơn hợp lệ',
          value: isEn
            ? `${hasRealOrders ? validOrders.length : 0} orders`
            : `${hasRealOrders ? validOrders.length : 0} đơn`,
        },
        {
          label: isEn ? 'Free Shipping' : 'Miễn phí vận chuyển',
          value: isEn ? 'Orders ≥ 500,000₫' : 'Đơn từ 500.000₫',
        },
      ],
    },
    {
      label: isEn ? 'Total Orders Placed' : 'Tổng đơn đặt hàng',
      value: isEn ? `${activeOrders.length} orders` : `${activeOrders.length} đơn`,
      delta: hasRealOrders ? '+100%' : isEn ? 'Ready' : 'Sẵn sàng',
      positive: true,
      accent: CHART_PALETTE.emerald,
      sparkline: hasRealOrders ? [1, 1, 2, 2, 3, activeOrders.length] : [1, 2, 2, 3, 4, 5],
      tooltipTitle: isEn ? 'Order History Breakdown' : 'Lịch sử đặt hàng trên hệ thống',
      tooltipRows: [
        {
          label: isEn ? 'Paid' : 'Đã thanh toán',
          value: isEn
            ? `${activeOrders.filter((o) => o.paymentStatus === 'PAID').length} orders`
            : `${activeOrders.filter((o) => o.paymentStatus === 'PAID').length} đơn`,
        },
        {
          label: isEn ? 'In Progress' : 'Đang xử lý',
          value: isEn
            ? `${activeOrders.filter((o) => o.status === 'PENDING' || o.status === 'CONFIRMED').length} orders`
            : `${activeOrders.filter((o) => o.status === 'PENDING' || o.status === 'CONFIRMED').length} đơn`,
        },
      ],
    },
    {
      label: isEn ? 'Average Order Value' : 'Giá trị đơn trung bình',
      value: vnd(hasRealOrders ? avgOrder : 0),
      delta: '+5.8%',
      positive: true,
      accent: CHART_PALETTE.sky,
      sparkline: [290000, 340000, 420000, 480000, 535000, hasRealOrders ? avgOrder || 350000 : 350000],
      tooltipTitle: isEn ? 'Basket Insights' : 'Phân tích giỏ linh kiện',
      tooltipRows: [
        { label: isEn ? 'Preferred Payment' : 'Phương thức phổ biến', value: 'VietQR 24/7' },
        {
          label: isEn ? 'Hardware Warranty' : 'Bảo hành kỹ thuật',
          value: isEn ? '30-day replacement' : '1 đổi 1 trong 30 ngày',
        },
      ],
    },
    {
      label: isEn ? 'Components Ordered' : 'Tổng linh kiện đã đặt',
      value: isEn ? `${hasRealOrders ? totalItems : 0} pcs` : `${hasRealOrders ? totalItems : 0} sp`,
      delta: '+8.0%',
      positive: true,
      accent: CHART_PALETTE.indigo,
      sparkline: [2, 4, 5, 7, 8, hasRealOrders ? Math.max(totalItems, 1) : 9],
      tooltipTitle: isEn ? 'Modules & Instruments' : 'Số lượng module & thiết bị',
      tooltipRows: [
        {
          label: isEn ? 'Primary Focus' : 'Nhóm chủ lực',
          value: isEn ? 'MCUs, Sensors & Tools' : 'MCU, Cảm biến & Đo kiểm',
        },
        {
          label: isEn ? 'Account Status' : 'Trạng thái tài khoản',
          value: isEn ? 'Verified Member' : 'Thành viên xác thực',
        },
      ],
    },
  ];

  const now = new Date();
  const monthBuckets = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthBuckets.push({
      key,
      label: isEn ? EN_MONTH_SHORT[d.getMonth()] : `T${d.getMonth() + 1}`,
      fullLabel: isEn
        ? `${EN_MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`
        : `Tháng ${d.getMonth() + 1}/${d.getFullYear()}`,
      spend: 0,
      count: 0,
    });
  }

  if (hasRealOrders) {
    for (const ord of validOrders) {
      const dt = new Date(ord.createdAt || Date.now());
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const bucket = monthBuckets.find((b) => b.key === key) || monthBuckets[monthBuckets.length - 1];
      if (bucket) {
        bucket.spend += Number(ord.totalAmount) || 0;
        bucket.count += 1;
      }
    }
  } else {
    const sampleSpends = [245000, 410000, 185000, 620000, 329000, 555000];
    const sampleCounts = [1, 2, 1, 2, 1, 2];
    monthBuckets.forEach((b, idx) => {
      b.spend = sampleSpends[idx];
      b.count = sampleCounts[idx];
    });
  }

  const spendByMonthBars = monthBuckets.map((b, idx) => ({
    label: b.label,
    value: b.spend,
    secondaryLabel: hasRealOrders
      ? isEn
        ? 'Orders'
        : 'Số đơn'
      : isEn
      ? 'Sample Data'
      : 'Dữ liệu minh họa',
    secondaryValue: isEn ? `${b.count} orders` : `${b.count} đơn`,
    color: idx === monthBuckets.length - 1 ? CHART_PALETTE.primary : CHART_PALETTE.sky,
    details: [
      { label: isEn ? 'Period' : 'Kỳ thống kê', value: b.fullLabel },
      { label: isEn ? 'Total Spend' : 'Tổng chi tiêu', value: vnd(b.spend) },
      {
        label: isEn ? 'Order Count' : 'Số đơn hàng',
        value: isEn ? `${b.count} orders` : `${b.count} đơn`,
      },
    ],
  }));

  const countByStatus = {
    completed: chartOrders.filter((o) => o.status === 'COMPLETED').length,
    confirmed: chartOrders.filter((o) => o.status === 'CONFIRMED' || o.status === 'SHIPPING').length,
    pending: chartOrders.filter((o) => o.status === 'PENDING').length,
    cancelled: chartOrders.filter((o) => o.status === 'CANCELLED').length,
  };

  const orderStatusDonut = [
    {
      label: isEn ? 'Completed' : 'Hoàn tất',
      value: Math.max(countByStatus.completed, hasRealOrders ? 0 : 3),
      color: CHART_PALETTE.emerald,
      note: isEn ? 'Delivered successfully' : 'Đã giao linh kiện thành công',
    },
    {
      label: isEn ? 'Confirmed / Shipping' : 'Đã xác nhận / Đang giao',
      value: Math.max(countByStatus.confirmed, hasRealOrders ? 0 : 1),
      color: CHART_PALETTE.primary,
      note: isEn ? 'Packing or in transit' : 'Đang đóng gói hoặc vận chuyển',
    },
    {
      label: isEn ? 'Awaiting Payment' : 'Chờ thanh toán',
      value: Math.max(countByStatus.pending, hasRealOrders ? 0 : 1),
      color: CHART_PALETTE.amber,
      note: isEn ? 'Waiting for VietQR confirmation' : 'Đang chờ quét mã VietQR / xác nhận',
    },
    ...(countByStatus.cancelled > 0
      ? [
          {
            label: isEn ? 'Cancelled' : 'Đã hủy',
            value: countByStatus.cancelled,
            color: CHART_PALETTE.rose,
            note: isEn ? 'Cancelled by request' : 'Đơn đã hủy theo yêu cầu',
          },
        ]
      : []),
  ].filter((s) => s.value > 0);

  return {
    kpis,
    spendByMonthBars,
    orderStatusDonut:
      orderStatusDonut.length > 0
        ? orderStatusDonut
        : [
            {
              label: isEn ? 'No orders yet' : 'Chưa có đơn',
              value: 1,
              color: '#CBD5E1',
              note: isEn
                ? 'Place your first order in Products'
                : 'Hãy đặt đơn đầu tiên tại Cửa hàng',
            },
          ],
    fallbackOrders: FALLBACK_ORDERS,
    hasRealOrders,
  };
}

/* ==========================================================================
   5. Executive Admin Analytics (AdminDashboardPage)
   ========================================================================== */
export const FALLBACK_USERS = [
  {
    id: 'usr-admin-1',
    username: 'admin_wrecore',
    email: 'ops@wrecore.vn',
    role: 'admin',
    isGoogleUser: false,
    createdAt: '2026-01-10T08:00:00.000Z',
  },
  {
    id: 'usr-cust-1',
    username: 'minhquan_vku',
    email: 'minhquan.embed@gmail.com',
    role: 'customer',
    isGoogleUser: true,
    createdAt: '2026-09-14T10:22:00.000Z',
  },
  {
    id: 'usr-cust-2',
    username: 'hoanglong_robotics',
    email: 'long.robotics@hcmut.edu.vn',
    role: 'customer',
    isGoogleUser: true,
    createdAt: '2026-10-03T15:10:00.000Z',
  },
  {
    id: 'usr-cust-3',
    username: 'quocbao_lab',
    email: 'baole.hardware@gmail.com',
    role: 'customer',
    isGoogleUser: false,
    createdAt: '2026-10-29T09:45:00.000Z',
  },
  {
    id: 'usr-cust-4',
    username: 'thanhtung_iot',
    email: 'tung.pham@iotvn.dev',
    role: 'customer',
    isGoogleUser: true,
    createdAt: '2026-11-12T18:30:00.000Z',
  },
];

export function buildAdminAnalytics(input = {}, langArg) {
  const {
    stats = null,
    revenueData = null,
    products = null,
    users = null,
    articles = null,
    lang: inputLang,
  } = input || {};
  const resolvedLang = langArg || inputLang || 'vi';
  const isEn = resolvedLang === 'en';

  const hasLiveProducts = Array.isArray(products) && products.length > 0;
  const activeProducts = hasLiveProducts
    ? localizeProducts(products, isEn)
    : localizeProducts(FALLBACK_PRODUCTS, isEn);

  const liveOrders = Array.isArray(revenueData?.orders) ? revenueData.orders : [];
  const hasLiveOrders = liveOrders.length > 0;
  const activeOrders = hasLiveOrders ? liveOrders : FALLBACK_ORDERS;

  const activeUsers = Array.isArray(users) && users.length > 0 ? users : FALLBACK_USERS;
  const activeArticles =
    Array.isArray(articles) && articles.length > 0
      ? localizeArticles(articles, isEn)
      : localizeArticles(FALLBACK_ARTICLES, isEn);

  const paidOrders = activeOrders.filter((o) => o.paymentStatus === 'PAID');
  const computedRevenue = hasLiveOrders
    ? Number(revenueData?.summary?.totalRevenue) ||
      paidOrders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0)
    : 48650000;
  const computedProfit = hasLiveOrders
    ? Number(revenueData?.summary?.totalProfit) ||
      paidOrders.reduce(
        (s, o) => s + (Number(o.profit) || Math.round((Number(o.totalAmount) || 0) * 0.33)),
        0
      )
    : 16420000;
  const computedTotalOrders = hasLiveOrders
    ? Number(revenueData?.summary?.totalOrders) || activeOrders.length
    : 128;
  const computedPaidCount = hasLiveOrders
    ? Number(revenueData?.summary?.paidOrdersCount) || paidOrders.length
    : 104;
  const computedAov =
    computedPaidCount > 0 ? Math.round(computedRevenue / computedPaidCount) : 467800;
  const profitMargin =
    computedRevenue > 0 ? ((computedProfit / computedRevenue) * 100).toFixed(1) : '33.8';

  const vietqrRev = hasLiveOrders
    ? Number(revenueData?.summary?.vietqrRevenue) ||
      paidOrders
        .filter((o) => o.paymentMethod === 'BANK_TRANSFER')
        .reduce((s, o) => s + (Number(o.totalAmount) || 0), 0)
    : 34850000;
  const codRev = hasLiveOrders
    ? Number(revenueData?.summary?.codRevenue) ||
      paidOrders
        .filter((o) => o.paymentMethod === 'COD')
        .reduce((s, o) => s + (Number(o.totalAmount) || 0), 0)
    : 13800000;

  const totalSkuCount = stats?.counts?.products ?? activeProducts.length;
  const activeSkuCount = activeProducts.filter(
    (p) => !p.isDeleted && (Number(p.stock) || 0) > 0
  ).length;
  const totalInventoryUnits = activeProducts.reduce(
    (s, p) => s + (Number(p.stock) || 0),
    0
  );
  const inventoryCostValue = activeProducts.reduce(
    (s, p) =>
      s +
      (Number(p.costPrice) || Math.round((Number(p.price) || 0) * 0.65)) *
        (Number(p.stock) || 0),
    0
  );

  const kpis = [
    {
      label: isEn ? 'Total Settled Revenue' : 'Tổng doanh thu thực thu',
      value: compactVnd(computedRevenue, resolvedLang),
      delta: '+18.4%',
      positive: true,
      accent: CHART_PALETTE.primary,
      sparkline: [
        31200000,
        34500000,
        36900000,
        39800000,
        43100000,
        45900000,
        Math.max(computedRevenue, 3230000),
      ],
      tooltipTitle: isEn ? 'Settled Revenue Breakdown' : 'Chi tiết doanh thu đã thanh toán',
      tooltipRows: [
        { label: isEn ? 'Exact Total' : 'Tổng cộng chính xác', value: vnd(computedRevenue) },
        { label: isEn ? 'VietQR Transfer' : 'Chuyển khoản VietQR', value: vnd(vietqrRev) },
        { label: isEn ? 'COD Cash' : 'Thanh toán COD', value: vnd(codRev) },
      ],
    },
    {
      label: isEn ? 'Total System Orders' : 'Tổng đơn hàng hệ thống',
      value: isEn ? `${computedTotalOrders} orders` : `${computedTotalOrders} đơn`,
      delta: '+14.6%',
      positive: true,
      accent: CHART_PALETTE.sky,
      sparkline: [84, 92, 97, 105, 112, 119, Math.max(computedTotalOrders, 5)],
      tooltipTitle: isEn ? 'Order Fulfillment Metrics' : 'Hiệu suất xử lý đơn hàng',
      tooltipRows: [
        {
          label: isEn ? 'Paid Orders' : 'Đã thanh toán',
          value: isEn ? `${computedPaidCount} orders` : `${computedPaidCount} đơn`,
        },
        { label: isEn ? 'Avg Order Value (AOV)' : 'Giá trị đơn TB (AOV)', value: vnd(computedAov) },
        {
          label: isEn ? 'Registered Users' : 'Thành viên đăng ký',
          value: isEn
            ? `${stats?.counts?.users ?? activeUsers.length} accounts`
            : `${stats?.counts?.users ?? activeUsers.length} tài khoản`,
        },
      ],
    },
    {
      label: isEn ? 'Net Profit & Margin' : 'Lợi nhuận ròng & Biên lãi',
      value: compactVnd(computedProfit, resolvedLang),
      delta: isEn ? `${profitMargin}% margin` : `${profitMargin}% biên`,
      positive: true,
      accent: CHART_PALETTE.emerald,
      sparkline: [
        10200000,
        11400000,
        12300000,
        13400000,
        14600000,
        15500000,
        Math.max(computedProfit, 1031000),
      ],
      tooltipTitle: isEn ? 'Financial Profitability' : 'Phân tích hiệu quả tài chính',
      tooltipRows: [
        { label: isEn ? 'Net Gross Profit' : 'Lợi nhuận gộp ròng', value: vnd(computedProfit) },
        { label: isEn ? 'Profit Margin' : 'Tỷ suất lợi nhuận', value: `${profitMargin}%` },
        {
          label: isEn ? 'Avg Profit / Paid Order' : 'Lãi TB / đơn PAID',
          value: vnd(
            computedPaidCount > 0 ? Math.round(computedProfit / computedPaidCount) : 157000
          ),
        },
      ],
    },
    {
      label: isEn ? 'Catalog SKUs & Stock' : 'Quy mô SKU & Tồn kho',
      value: `${totalSkuCount} SKU`,
      delta: isEn ? `${totalInventoryUnits} pcs` : `${totalInventoryUnits} sp`,
      positive: true,
      accent: CHART_PALETTE.indigo,
      sparkline: [430, 448, 465, 472, 488, 496, Math.max(totalInventoryUnits, 50)],
      tooltipTitle: isEn ? 'Component Inventory Health' : 'Trạng thái danh mục linh kiện',
      tooltipRows: [
        {
          label: isEn ? 'Active SKUs' : 'Đang mở bán',
          value: `${activeSkuCount}/${totalSkuCount} SKU`,
        },
        {
          label: isEn ? 'Total Units in Stock' : 'Tổng đơn vị tồn kho',
          value: isEn
            ? `${totalInventoryUnits.toLocaleString('en-US')} pcs`
            : `${totalInventoryUnits.toLocaleString('vi-VN')} cái`,
        },
        {
          label: isEn ? 'Inventory Cost Value' : 'Giá trị vốn tồn kho',
          value: compactVnd(inventoryCostValue, resolvedLang),
        },
      ],
    },
  ];

  const revLabel = isEn ? 'Revenue (₫)' : 'Doanh thu (₫)';
  const profitLabel = isEn ? 'Net Profit (₫)' : 'Lợi nhuận ròng (₫)';

  const revenueTrendByRange = {
    '7d': {
      labels: isEn
        ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        : ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
      series: [
        {
          key: 'revenue',
          label: revLabel,
          color: CHART_PALETTE.primary,
          valueFormatter: (v) => vnd(v),
          values: [1420000, 1890000, 1650000, 2340000, 2780000, 3450000, 3120000],
        },
        {
          key: 'profit',
          label: profitLabel,
          color: CHART_PALETTE.emerald,
          valueFormatter: (v) => vnd(v),
          values: [480000, 645000, 560000, 795000, 940000, 1180000, 1060000],
        },
      ],
    },
    '30d': {
      labels: ['01–05', '06–10', '11–15', '16–20', '21–25', '26–30'],
      series: [
        {
          key: 'revenue',
          label: revLabel,
          color: CHART_PALETTE.primary,
          valueFormatter: (v) => vnd(v),
          values: [6450000, 7320000, 8180000, 7690000, 9150000, 9860000],
        },
        {
          key: 'profit',
          label: profitLabel,
          color: CHART_PALETTE.emerald,
          valueFormatter: (v) => vnd(v),
          values: [2180000, 2490000, 2780000, 2590000, 3110000, 3270000],
        },
      ],
    },
    '12m': {
      labels: isEn
        ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        : ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'],
      series: [
        {
          key: 'revenue',
          label: revLabel,
          color: CHART_PALETTE.primary,
          valueFormatter: (v) => vnd(v),
          values: [
            24500000, 21800000, 28400000, 31200000, 33900000, 32500000, 36800000, 39400000,
            44200000, 46100000, 48650000, 52400000,
          ],
        },
        {
          key: 'profit',
          label: profitLabel,
          color: CHART_PALETTE.emerald,
          valueFormatter: (v) => vnd(v),
          values: [
            8200000, 7300000, 9600000, 10500000, 11400000, 10900000, 12400000, 13300000,
            14900000, 15600000, 16420000, 17800000,
          ],
        },
      ],
    },
  };

  const catFallbackRev = {
    iot: { rev: 16450000, sold: 248 },
    robotics: { rev: 11280000, sold: 176 },
    displays: { rev: 8720000, sold: 214 },
    tools: { rev: 12200000, sold: 68 },
  };

  const categoryPerformanceBars = ['iot', 'robotics', 'displays', 'tools'].map((key) => {
    const meta = CATEGORY_META[key];
    const prods = activeProducts.filter((p) => (p.categoryKey || p.category) === key);
    const invUnits = prods.reduce((s, p) => s + (Number(p.stock) || 0), 0);
    const skuCnt = prods.length;

    let liveCatRev = 0;
    let liveCatSold = 0;
    if (hasLiveOrders) {
      for (const ord of paidOrders) {
        for (const it of ord.items || []) {
          const matched = activeProducts.find((p) => p.slug === it.slug);
          if (matched && (matched.categoryKey || matched.category) === key) {
            const q = Number(it.quantity || it.qty) || 1;
            liveCatRev += (Number(it.price) || 0) * q;
            liveCatSold += q;
          }
        }
      }
    }

    const revValue = liveCatRev > 0 ? liveCatRev : catFallbackRev[key].rev;
    const soldUnits = liveCatSold > 0 ? liveCatSold : catFallbackRev[key].sold;

    return {
      key,
      label: meta.label,
      value: revValue,
      soldUnits,
      invUnits,
      skuCnt,
      secondaryLabel: isEn ? 'Stock' : 'Tồn kho',
      secondaryValue: isEn
        ? `${invUnits} pcs (${skuCnt} SKUs)`
        : `${invUnits} sp (${skuCnt} SKU)`,
      color: meta.color,
      details: [
        { label: isEn ? 'Category Revenue' : 'Doanh thu nhóm', value: vnd(revValue) },
        {
          label: isEn ? 'Units Sold' : 'Sản lượng đã bán',
          value: isEn ? `${soldUnits} pcs` : `${soldUnits} linh kiện`,
        },
        {
          label: isEn ? 'Available Stock' : 'Tồn kho khả dụng',
          value: isEn ? `${invUnits} pcs · ${skuCnt} SKUs` : `${invUnits} cái · ${skuCnt} SKU`,
        },
      ],
    };
  });

  const finalVietQr = vietqrRev > 0 || codRev > 0 ? vietqrRev : 34850000;
  const finalCod = vietqrRev > 0 || codRev > 0 ? codRev : 13800000;
  const paymentMethodDonut = [
    {
      label: isEn ? 'VietQR Bank Transfer' : 'VietQR Chuyển khoản',
      value: Math.max(finalVietQr, 1),
      color: CHART_PALETTE.primary,
      note: isEn
        ? '24/7 automated reconciliation via WRE-* code'
        : 'Đối soát tự động 24/7 qua mã đơn WRE-*',
    },
    {
      label: isEn ? 'COD Cash on Delivery' : 'Thanh toán COD',
      value: Math.max(finalCod, 0),
      color: CHART_PALETTE.sky,
      note: isEn ? 'Cash collected upon delivery' : 'Thu hộ tiền mặt khi nhận linh kiện',
    },
  ].filter((s) => s.value > 0);

  const stCompleted = activeOrders.filter((o) => o.status === 'COMPLETED').length;
  const stPaidConfirmed = activeOrders.filter(
    (o) => (o.status === 'CONFIRMED' || o.status === 'SHIPPING') && o.status !== 'COMPLETED'
  ).length;
  const stPending = activeOrders.filter((o) => o.status === 'PENDING').length;
  const stCancelled = activeOrders.filter((o) => o.status === 'CANCELLED').length;

  const orderStatusDonut = hasLiveOrders
    ? [
        {
          label: isEn ? 'Completed' : 'Hoàn tất',
          value: stCompleted,
          color: CHART_PALETTE.emerald,
          note: isEn ? 'Delivered successfully' : 'Đã giao thành công',
        },
        {
          label: isEn ? 'Confirmed' : 'Đã xác nhận',
          value: stPaidConfirmed,
          color: CHART_PALETTE.primary,
          note: isEn ? 'Packing / In transit' : 'Đang đóng gói / vận chuyển',
        },
        {
          label: isEn ? 'Pending' : 'Chờ xử lý',
          value: stPending,
          color: CHART_PALETTE.amber,
          note: isEn ? 'Awaiting payment or review' : 'Chờ thanh toán hoặc duyệt đơn',
        },
        {
          label: isEn ? 'Cancelled' : 'Đã hủy',
          value: stCancelled,
          color: CHART_PALETTE.rose,
          note: isEn ? 'Cancelled orders' : 'Đơn đã hủy',
        },
      ].filter((s) => s.value > 0)
    : [
        {
          label: isEn ? 'Completed' : 'Hoàn tất',
          value: 78,
          color: CHART_PALETTE.emerald,
          note: isEn ? 'Delivered & settled' : 'Đã giao thành công & đối soát',
        },
        {
          label: isEn ? 'Paid / Shipping' : 'Đã thanh toán',
          value: 26,
          color: CHART_PALETTE.primary,
          note: isEn ? 'Dispatched from warehouse' : 'Đang xuất kho vận chuyển',
        },
        {
          label: isEn ? 'Pending' : 'Chờ xử lý',
          value: 18,
          color: CHART_PALETTE.amber,
          note: isEn ? 'New orders awaiting confirmation' : 'Đơn mới chờ xác nhận',
        },
        {
          label: isEn ? 'Cancelled' : 'Đã hủy',
          value: 6,
          color: CHART_PALETTE.rose,
          note: isEn ? 'Customer modified BOM' : 'Khách đổi cấu hình linh kiện',
        },
      ];

  return {
    kpis,
    revenueTrendByRange,
    categoryPerformanceBars,
    paymentMethodDonut,
    orderStatusDonut:
      orderStatusDonut.length > 0
        ? orderStatusDonut
        : [
            {
              label: isEn ? 'Completed' : 'Hoàn tất',
              value: 1,
              color: CHART_PALETTE.emerald,
              note: isEn ? 'System ready' : 'Hệ thống sẵn sàng',
            },
          ],
    fallbackProducts: activeProducts,
    fallbackOrders: FALLBACK_ORDERS,
    fallbackUsers: FALLBACK_USERS,
    fallbackArticles: activeArticles,
    summary: {
      totalRevenue: computedRevenue,
      totalProfit: computedProfit,
      profitMargin: Number(profitMargin),
      totalOrders: computedTotalOrders,
      paidOrdersCount: computedPaidCount,
      aov: computedAov,
      vietqrRevenue: finalVietQr,
      codRevenue: finalCod,
      articlesCount: stats?.counts?.articles ?? activeArticles.length,
    },
    isLive: Boolean(stats || hasLiveProducts || hasLiveOrders),
  };
}
