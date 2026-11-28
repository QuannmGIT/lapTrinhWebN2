# Phương án bật và sử dụng web WRECore (`NEWWEB`)

`NEWWEB` là phiên bản tái thiết kế tối giản, sáng sủa và trực quan hóa dữ liệu bằng biểu đồ SVG tương tác của nền tảng linh kiện điện tử **WRECore**.

---

## 1. Tổng quan & Tính độc lập của hệ thống

- **Tách biệt hoàn toàn với mã nguồn cũ:** Thư mục `NEWWEB` sở hữu cả Backend (`NEWWEB\server`) và Frontend (`NEWWEB\electrical-store`) độc lập với `wwe-refactor`, giúp bạn chạy thử, nâng cấp hoặc triển khai mà không làm ảnh hưởng tới hệ thống cũ.
- **Tối ưu luồng cốt lõi:** Giao diện tập trung trực tiếp vào tìm kiếm, mua sắm linh kiện, thanh toán VietQR/COD, tra cứu thư viện kiến thức kỹ thuật và bảng điều hành phân tích dành riêng cho Quản trị viên (đã lược bỏ hoàn toàn các trang `Dự án mẫu` / `/projects`, `/boards`, diễn đàn và trang tạo bài viết công khai).

```text
NEWWEB/
├── DESIGN.md                 # Hệ thống thiết kế (màu sắc, font, tỷ lệ, biểu đồ SVG)
├── README.md                 # Tài liệu hướng dẫn bật & sử dụng web (tệp này)
├── server/                   # Express + Mongoose API & phục vụ bản build SPA
│   ├── server.js             # Điểm khởi chạy máy chủ
│   ├── .env.example          # Mẫu biến môi trường
│   └── src/                  # API Auth, Catalog, Orders, Admin, Models, Seed
└── electrical-store/         # React 19 + Vite SPA (Storefront, Blog, Account, Admin)
    ├── index.html            # Nạp Google Fonts (Plus Jakarta Sans, Inter, JetBrains Mono)
    ├── vite.config.js        # Cấu hình Vite & proxy /api -> http://127.0.0.1:3000
    └── src/                  # Trang, biểu đồ SVG, giỏ hàng, i18n song ngữ VI/EN
```

---

## 2. Cấu hình môi trường (`NEWWEB\server\.env`)

Trước khi chạy máy chủ, kiểm tra tệp `NEWWEB\server\.env` (tham khảo từ `NEWWEB\server\.env.example`):

| Biến môi trường | Ý nghĩa | Ghi chú |
|---|---|---|
| `PORT` | Cổng HTTP của Backend (mặc định `3000`) | Có thể ghi đè qua biến môi trường PowerShell |
| `MONGODB_URI` | Chuỗi kết nối MongoDB Atlas hoặc MongoDB cục bộ | Nếu bỏ trống, mặc định dùng `mongodb://localhost:27017/wrecore_db` |
| `SESSION_SECRET` | Khóa bí mật ký cookie phiên đăng nhập (`>= 24` ký tự) | Nên đặt chuỗi ngẫu nhiên mạnh khi chạy Production |
| `GOOGLE_CLIENT_ID` | Client ID phục vụ đăng nhập Google OAuth 2.0 | Tùy chọn; để trống nếu chỉ dùng tài khoản thường |
| `GOOGLE_CLIENT_SECRET` | Client Secret của Google OAuth 2.0 | Tùy chọn |
| `GOOGLE_REDIRECT_URI` | Callback URL (`http://localhost:3000/api/auth/google/callback`) | Khớp với cấu hình trên Google Cloud Console |
| `FRONTEND_URL` | Địa chỉ Frontend khi chạy Dev (`http://localhost:5173`) | Dùng khi tách riêng Vite Dev Server |

> **Cơ chế dự phòng thông minh khi MongoDB ngoại tuyến (Offline):**
> - **Phiên đăng nhập (`ResilientSessionStore`):** Tự động chuyển sang `MemoryStore` trong bộ nhớ khi chưa kết nối được MongoDB, giúp máy chủ không bị sập tiến trình.
> - **Dữ liệu hiển thị & Biểu đồ:** Các trang cửa hàng, bài viết, đơn hàng và biểu đồ phân tích tự động sử dụng dữ liệu linh kiện/mẫu chuẩn (`analyticsData.js` và `seed.js`) để giao diện luôn hoạt động mượt mà.

---

## 3. Ba phương án bật web WRECore (`NEWWEB`)

### Phương án 1 — Chạy gộp Production (Khuyến nghị, 1 cổng duy nhất)

Express tại `NEWWEB\server` tự động phục vụ bản build tĩnh của Frontend (`NEWWEB\electrical-store\dist`) kèm toàn bộ `/api/*`.

1. **Build giao diện Frontend:**
   ```powershell
   cd c:\Users\Dell\Documents\GitHub\bwd\NEWWEB\electrical-store
   npm run build
   ```
2. **Khởi động máy chủ tại cổng mặc định `3000`:**
   ```powershell
   cd c:\Users\Dell\Documents\GitHub\bwd\NEWWEB\server
   node server.js
   ```
   Truy cập: `http://localhost:3000`

   > **Chạy song song không xung đột cổng `3000`:** Nếu web cũ đang chiếm cổng `3000`, hãy khởi động `NEWWEB` ở cổng khác (ví dụ `3100`):
   > ```powershell
   > cd c:\Users\Dell\Documents\GitHub\bwd\NEWWEB\server
   > $env:PORT=3100; node server.js
   > ```
   > Sau đó truy cập `http://localhost:3100`.

---

### Phương án 2 — Chế độ Dev (Vite HMR + API Proxy)

Phù hợp khi phát triển giao diện và muốn tự động tải lại trang tức thì (Hot Module Replacement).

- **Terminal 1 — Khởi chạy Backend API (cổng `3000` khớp với `vite.config.js` proxy `/api` → `http://127.0.0.1:3000`):**
  ```powershell
  cd c:\Users\Dell\Documents\GitHub\bwd\NEWWEB\server
  npm run dev
  ```
- **Terminal 2 — Khởi chạy Vite Dev Server:**
  ```powershell
  cd c:\Users\Dell\Documents\GitHub\bwd\NEWWEB\electrical-store
  npm run dev
  ```
  Truy cập giao diện Dev tại: `http://localhost:5173`

---

### Phương án 3 — Mở công khai qua tên miền cố định Cloudflare Tunnel

Dùng để đưa bản `NEWWEB` lên các tên miền công khai (`https://hanabi.id.vn` và `https://voltcore.hanabi.id.vn`).

1. **Tắt máy chủ cũ đang chiếm cổng `3000`** (nếu có tiến trình Node từ `wwe-refactor` đang chạy).
2. **Build bản Frontend mới nhất và bật `NEWWEB\server` trên cổng `3000`:**
   ```powershell
   cd c:\Users\Dell\Documents\GitHub\bwd\NEWWEB\electrical-store
   npm run build

   cd c:\Users\Dell\Documents\GitHub\bwd\NEWWEB\server
   node server.js
   ```
3. **Mở cửa sổ PowerShell khác và chạy Cloudflare Tunnel:**
   ```powershell
   cloudflared tunnel run --url http://localhost:3000 voltcore
   ```

---

## 4. Hướng dẫn sử dụng Web

### A. Dành cho Khách hàng

1. **Thanh điều hướng rộng 3 vùng & Chuyển đổi song ngữ `VI | EN`:**
   - **Bên trái:** Logo **WRECore** dẫn về Trang chủ `/`.
   - **Ở giữa:** 3 mục cốt lõi — **Trang chủ** (`/`), **Sản phẩm** (`/shop`), **Kiến thức** (`/blog`).
   - **Bên phải:** Ô tìm kiếm nhanh linh kiện, nút chuyển đổi ngôn ngữ trực tiếp **`VI | EN`** (tự động dịch toàn bộ giao diện, danh mục và biểu đồ theo thời gian thực), nút **Giỏ hàng** mở ngăn kéo trượt `CartDrawer`, và khu vực **Đăng nhập / Tài khoản**.
   - **Trên điện thoại (`360px+`):** Thanh điều hướng dưới cùng hiển thị gọn 4 mục: *Trang chủ*, *Sản phẩm* (kèm huy hiệu số lượng giỏ), *Kiến thức* và *Tài khoản / Đăng nhập*.

2. **Trang chủ (`/`) & Cửa hàng (`/shop`):**
   - Tìm kiếm thông minh (fuzzy search) theo tên linh kiện, mã chip hoặc giao thức (ví dụ: `ESP32-S3`, `LoRa`, `OLED`, `RD6006`) ngay từ Trang chủ hoặc trên `/shop`.
   - Lọc theo nhóm danh mục (`IoT & Không dây`, `Robotics`, `Màn hình hiển thị`, `Nguồn & Trạm hàn`) và sắp xếp theo độ phổ biến, giá tăng/giảm hoặc tình trạng còn hàng.
   - Nhấp vào thẻ sản phẩm để xem thông số chi tiết, chọn số lượng, thêm vào `CartDrawer` hoặc nhấn **Mua ngay & Thanh toán**.

3. **Thanh toán (`/checkout`) & Hóa đơn VietQR (`/payment/:orderCode` / `/invoice/:orderCode`):**
   - Kiểm tra giỏ hàng (tự động miễn phí vận chuyển cho đơn từ `500.000₫`, dưới mức này phí `30.000₫`), nhập thông tin giao nhận và chọn **Chuyển khoản VietQR** hoặc **COD**.
   - Sau khi tạo đơn (mã chuẩn `WRE-YYYYMMDD-XXXX`), trang hóa đơn hiển thị mã QR VietQR chuẩn xác theo số tiền và nội dung chuyển khoản, hỗ trợ sao chép nhanh thông tin ngân hàng và tự động kiểm tra trạng thái thanh toán.

4. **Thư viện Kiến thức (`/blog` & `/blog/:slug`):**
   - Tra cứu các bài viết kỹ thuật (Hướng dẫn thực hành, Kiến trúc phần cứng, AI & IoT, Đánh giá, Tối ưu nguồn), lọc theo chuyên mục và từ khóa.
   - Khu vực đầu trang tích hợp biểu đồ KPI và biểu đồ cơ cấu chủ đề trực quan; trang đọc bài chi tiết (`/blog/:slug`) có thanh tiến độ đọc, mục lục cố định và gợi ý bài liên quan.

5. **Tài khoản cá nhân (`/login`, `/signup`, `/account`):**
   - Đăng ký/đăng nhập bằng tên tài khoản, email hoặc Google OAuth (nếu đã cấu hình `GOOGLE_CLIENT_ID`).
   - Trong `/account`, theo dõi tổng quan chi tiêu cá nhân qua 4 thẻ KPI, biểu đồ cột chi tiêu 6 tháng, biểu đồ tròn trạng thái đơn hàng, bảng lịch sử đơn hàng và mục đổi mật khẩu.

---

### B. Dành cho Quản trị viên (`/admin`, `/admin/login`)

#### Quy chế bảo mật & Kiểm soát truy cập
- **Chỉ tài khoản có `role === 'admin'` mới được phép truy cập.**
- Khách vãng lai và tài khoản khách hàng thông thường (`role !== 'admin'`) **không nhìn thấy** liên kết Quản trị trên Navbar hay Footer.
- Mọi truy cập trực tiếp vào `/admin`, `/admin/revenue`, `/admin/blog`, `/dev`, `/dev/revenue`, `/dev/blog` khi chưa xác thực quyền Admin sẽ **tự động chuyển hướng về `/admin/login`** mà không render bất kỳ biểu đồ hay bảng dữ liệu quản trị nào.
- Tất cả các API quản trị (`/api/admin/stats`, `/api/admin/revenue`, `/api/admin/products`, `/api/admin/articles`, `/api/admin/users`,...) đều chặn ở tầng máy chủ và trả về **`403 Forbidden`** đối với khách hoặc tài khoản thường.

#### Tài khoản Quản trị mặc định (Seed)
- Khi máy chủ kết nối MongoDB lần đầu, `NEWWEB\server\src\database\seed-mongo.js` tự động khởi tạo tài khoản Admin mặc định:
  - **Tên đăng nhập:** `gay`
  - **Mật khẩu:** `mafugay`
  - *Khuyến nghị:* Hãy đổi mật khẩu hoặc tạo tài khoản quản trị riêng trước khi triển khai công khai dài hạn trên Internet.

#### Các tab điều hành trong `/admin`
1. **Tổng quan Phân tích (Mặc định):**
   - 4 thẻ KPI kèm Sparkline & Tooltip chi tiết (Doanh thu thực thu, Tổng đơn hàng, Lợi nhuận ròng & Biên lãi, Quy mô SKU & Tồn kho).
   - Bộ chọn khung thời gian đồng bộ (`7 ngày` / `30 ngày` / `12 tháng` — hoặc `7D / 30D / 12M` khi ở chế độ `EN`).
   - Biểu đồ Đường xu hướng doanh thu & lợi nhuận, biểu đồ Cột so sánh hiệu suất nhóm linh kiện, và 2 biểu đồ Tròn (tỷ trọng VietQR vs COD và cơ cấu trạng thái đơn hàng).
2. **Kho linh kiện (`/admin` → tab `Kho linh kiện`):**
   - Hiển thị cụm biểu đồ **Tổng quan Hệ sinh thái Linh kiện WRECore** (4 KPI Sparkline, biểu đồ xu hướng xuất kho, biểu đồ cột tồn kho theo nhóm và biểu đồ tròn cơ cấu danh mục).
   - Bên dưới là bảng quản lý CRUD linh kiện (thêm mới, chỉnh sửa giá nhập/giá bán/tồn kho, tải ảnh tự nén WebP, ẩn/hiện hoặc xóa).
3. **Đơn hàng & Doanh thu (`/admin/revenue`):**
   - Theo dõi doanh thu, giá vốn, lợi nhuận từng đơn hàng, cập nhật trạng thái xử lý (`PENDING` → `CONFIRMED` → `SHIPPING` → `COMPLETED`) và xác nhận gạch nợ thanh toán (`PAID`).
4. **Bài viết (`/admin/blog`):**
   - Duyệt/từ chối bài viết, soạn thảo bài kỹ thuật mới bằng `ArticleContentBuilder` theo khối, ẩn/hiện hoặc xóa bài.
5. **Người dùng:**
   - Theo dõi danh sách tài khoản đăng ký (tài khoản thường và Google OAuth) và quản lý tài khoản hệ thống.

---

## 5. Kiểm tra nhanh trước khi vận hành

Trước khi khởi chạy bản Production hoặc sau mỗi lần chỉnh sửa mã nguồn trong `NEWWEB`, chạy hai lệnh kiểm tra sau tại `NEWWEB\electrical-store`:

```powershell
cd c:\Users\Dell\Documents\GitHub\bwd\NEWWEB\electrical-store
npm run lint
npm run build
```

Cả hai lệnh đều phải kết thúc với `0` lỗi trước khi khởi động `node server.js`.
