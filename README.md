# 📱 CRUD-ReactNative: Product Management App

Ứng dụng quản lý sản phẩm đa nền tảng (Android/iOS/Web) được phát triển bằng React Native (Expo). App hỗ trợ đồng bộ dữ liệu theo thời gian thực (Real-time) và xử lý hình ảnh tối ưu thông qua Cloudinary.

## 🚀 Tính năng nổi bật

* **Xác thực người dùng:** Đăng nhập an toàn với Firebase Authentication. Luồng Navigation được bảo vệ chặt chẽ dựa trên trạng thái đăng nhập.
* **Quản lý sản phẩm (CRUD):** Thêm, xem, sửa, xóa sản phẩm trực tiếp với Firestore Database.
* **Xử lý hình ảnh:** Tích hợp Cloudinary API để tải lên hình ảnh từ thiết bị thông qua chuỗi Base64 (Unsigned Upload).
* **Tìm kiếm & Điều hướng:**
  * Tìm kiếm bao quát theo Tên hoặc Phân loại sản phẩm.
  * Lọc nhanh theo các mốc giá (Dưới 100k, 100k-500k, Trên 500k).
* **Sắp xếp:** Hỗ trợ sắp xếp giá tăng/giảm dần bằng thuật toán xử lý Local State.
* **Thống kê Real-time:** Bảng điều khiển tự động tính toán tổng số lượng, tổng giá trị tồn kho và phân bổ số lượng theo từng danh mục ngay khi có thay đổi dữ liệu.

## 🛠 Tech Stack

| Thành phần | Công nghệ / Thư viện | Vai trò |
| :--- | :--- | :--- |
| **Framework** | React Native (Expo) | Xây dựng giao diện UI/UX đa nền tảng. |
| **Backend/BaaS** | Firebase (Auth, Firestore)| Quản lý User và Cơ sở dữ liệu NoSQL Real-time. |
| **Lưu trữ ảnh** | Cloudinary API | Cloud Storage chuyên dụng để lưu trữ và phân phối ảnh. |
| **Navigation** | React Navigation | Quản lý luồng chuyển màn hình (Nested Stack & Bottom Tabs). |
| **State Management**| Zustand | Quản lý Global State (Trạng thái Auth của User). |

## ⚙️ Hướng dẫn cài đặt (Step-by-step)

**Bước 1: Clone dự án**
```bash
git clone <link-repo-github-cua-nhi>
cd CRUD-reactnative

**Bước 2: Cài đặt thư viện phụ thuộc**
```bash
npm install

**Bước 3: Thiết lập Cấu hình API**
* Dự án yêu cầu các keys cấu hình từ Firebase và Cloudinary. Bạn cần tự tạo các Project tương ứng và cập nhật thông tin vào 2 file sau:

* Firebase: Cập nhật file src/services/firebaseConfig.js với firebaseConfig của bạn (Nhớ bật Authentication Email/Password và Firestore).

* Cloudinary: Cập nhật CLOUD_NAME và UPLOAD_PRESET vào file src/services/cloudinaryConfig.js.

**Bước 4: Khởi chạy ứng dụng**
```bash
# Khởi chạy trên Web Browser
npx expo start -w

# Khởi chạy trên Android Emulator
npx expo start -a