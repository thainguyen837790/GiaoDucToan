# GeoMath AI

Ứng dụng học hình học dùng React/Vite, Node.js/Express, PostgreSQL và Prisma 6.

## Chạy trên máy

Cần Node.js 20.19 trở lên và PostgreSQL. Tạo một cơ sở dữ liệu tên `geomath` bằng công cụ quản lý PostgreSQL của bạn.

```powershell
npm install
Copy-Item .env.example .env
```

Nếu đã có `.env`, giữ tệp hiện tại và thêm `DATABASE_URL` trỏ đến PostgreSQL của bạn. Mẫu có trong `.env.example`. Thay tên người dùng, mật khẩu, cổng và tên cơ sở dữ liệu cho phù hợp.

```powershell
npm run db:generate
npm run db:deploy
npm run db:seed
npm run dev
```

Vite in địa chỉ giao diện trong terminal, thường là http://127.0.0.1:5173. API mặc định chạy ở cổng 3001. `SEED_DEMO=true` cũng tạo hồ sơ và lớp mẫu khi cơ sở dữ liệu chưa có người dùng.

Để chạy bản build bằng Express trên cùng một địa chỉ

```powershell
npm run build
npm start
```

## Cơ sở dữ liệu

Schema nằm tại `prisma/schema.prisma`, migration tại `prisma/migrations/`. Khi sửa schema trong môi trường phát triển, dùng `npm run db:migrate -- --name ten_thay_doi`. Khi triển khai, dùng `npm run db:deploy` với migration đã lưu trong Git.

Nếu cần chuyển dữ liệu MongoDB cũ, xuất từng collection bằng `mongoexport --jsonArray` vào một thư mục riêng. Tên tệp cần là `users.json`, `students.json`, `classes.json`, `assignments.json`, `questions.json`, `submissions.json`, `submissionArchives.json`, `learningProgress.json`, `practice.json` và `practiceAttempts.json`. Ví dụ

```powershell
mongoexport --uri "$env:MONGODB_URI" --collection users --jsonArray --out .local/export/users.json
npm run db:import -- .local/export
```

Xuất các collection còn lại trước khi nhập. Công cụ nhập giữ ID và bỏ qua bản ghi trùng khóa. Nên nhập vào cơ sở dữ liệu trống trước khi chạy seed và đối chiếu số lượng bản ghi. Sao lưu dữ liệu gốc trước khi chuyển. Dữ liệu xuất có thể chứa thông tin cá nhân, hãy giữ ngoài Git.

## Kiểm tra

```powershell
npm test
npm run build
npm run test:integration
```

Kiểm thử tích hợp cần API đang chạy và tạo dữ liệu thử nghiệm. Chỉ chạy trên cơ sở dữ liệu thử. Có thể đặt `TEST_API_URL` để chọn địa chỉ API.

## Cấu trúc và giới hạn

- `src/` chứa giao diện React.
- `backend/` chứa Express, lớp truy cập Prisma và nghiệp vụ học tập.
- `server.js` khởi động API và phục vụ bản build Vite.
- `legacy/` lưu giao diện cũ.

Bản hiện tại sử dụng hồ sơ demo theo tên. Chưa có xác thực bằng mật khẩu hoặc phân quyền được xác thực ở máy chủ. Không dùng bản demo cho dữ liệu học sinh thật hoặc triển khai công khai. GeoMath AI là tên sản phẩm, hiện chưa tích hợp mô hình AI.
