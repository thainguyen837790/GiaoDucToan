# GeoMath AI

Ứng dụng học hình học gồm frontend React và API Express kết nối MongoDB.

## Chạy trên máy

Cần Node.js 20.19 trở lên và một MongoDB đang hoạt động.

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Mở địa chỉ Vite in trong terminal, thường là `http://127.0.0.1:5173`. API chạy ở cổng 3001. Trong `.env`, đặt `MONGODB_URI` trỏ đến cơ sở dữ liệu cần dùng. `SEED_DEMO=true` tạo hồ sơ và lớp mẫu khi cơ sở dữ liệu chưa có người dùng.

Để chạy bản đã build trên máy

```powershell
npm run build
npm start
```

Express phục vụ thư mục `dist` tại địa chỉ API. Có thể dùng `npm run client` và `npm run server` để chạy riêng từng phần.

## Chức năng

- Phòng hình học SVG hỗ trợ kéo đỉnh, di chuyển hình, xoay, thu phóng, vẽ điểm và hiển thị số đo.
- Máy tính chu vi, diện tích và luyện tập có phản hồi.
- Học sinh mở bài, lưu tiến trình, nộp bài và xem kết quả.
- Giáo viên quản lý lớp, tạo và giao bài, sửa bài chưa có lượt nộp, xóa bài, xem trạng thái và báo cáo.
- Hồ sơ cá nhân, danh sách hồ sơ và bảng tổng quan.
- Dữ liệu chính lưu trong MongoDB. Giao diện tải lại dữ liệu định kỳ mỗi 5 giây.

## Cấu trúc

- `src/` chứa React, các trang học tập, phòng SVG, phép tính và thành phần giao diện theo mẫu shadcn/ui.
- `src/components/ui/` chứa Button, Input và Card dùng chung.
- `backend/models/` chứa các schema Mongoose.
- `backend/services/`, `controllers/` và `routes/` phân tách nghiệp vụ và API.
- `server.js` khởi động Express và kết nối MongoDB.
- `legacy/` lưu mã JavaScript của bản trước.

## Giới hạn quan trọng

Bản hiện tại dùng hồ sơ demo theo tên. Chưa có đăng nhập bằng email và mật khẩu, JWT, khôi phục mật khẩu hoặc phân quyền được xác thực ở máy chủ. Việc ẩn mục điều hướng theo vai trò chỉ phục vụ trải nghiệm giao diện. API hiện trả dữ liệu demo chung. Không dùng bản này cho dữ liệu học sinh thật hoặc triển khai công khai.

Chưa tích hợp mô hình AI. Tên GeoMath AI là tên sản phẩm, không có chức năng trợ lý AI giả lập.

## Kiểm tra

```powershell
npm test
node scripts/check-ui.js
npm run build
```

`npm run test:integration` kiểm tra tạo lớp, giao bài, cập nhật tiến trình, nộp bài và xóa bài qua API đang chạy. Bài kiểm thử tạo hồ sơ và lớp mới, vì vậy chỉ chạy với cơ sở dữ liệu thử nghiệm.
