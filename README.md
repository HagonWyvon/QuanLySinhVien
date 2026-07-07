# Student Management Backend

## Cài đặt & chạy
```
npm install
npm start
```
Server chạy tại http://localhost:3000

## Cấu trúc
- `server.js` — điểm khởi động, gắn các route
- `data/store.js` — "database" trong bộ nhớ (mảng), dùng chung cho mọi route
- `routes/students.js` — CRUD sinh viên + xem bảng điểm/xếp loại (`/students/:id/transcript`)
- `routes/classes.js` — CRUD lớp học
- `routes/grades.js` — CRUD điểm số theo sinh viên/môn học
- `routes/search.js` — tìm kiếm theo mã SV, họ tên, hoặc tên lớp
- `routes/summary.js` — thống kê: tổng SV, số lượng theo lớp, xếp loại học lực toàn trường
- `utils/validate.js` — kiểm tra dữ liệu đầu vào
- `utils/gpa.js` — tính điểm trung bình và xếp loại (Giỏi/Khá/Trung bình/Yếu)

## API chính
| Method | Endpoint | Mô tả |
|---|---|---|
| GET/POST | /students | Danh sách / thêm sinh viên |
| GET/PUT/DELETE | /students/:id | Xem / sửa / xóa 1 sinh viên |
| GET | /students/:id/transcript | Thông tin + điểm + xếp loại |
| GET/POST | /classes | Danh sách / thêm lớp học |
| GET/PUT/DELETE | /classes/:id | Xem (kèm ds SV) / sửa / xóa lớp |
| GET/POST | /grades | Danh sách / thêm điểm (lọc bằng ?studentId=) |
| PUT/DELETE | /grades/:id | Sửa / xóa điểm |
| GET | /search?query= | Tìm theo mã SV, họ tên, tên lớp |
| GET | /summary | Báo cáo thống kê tổng hợp |

## Lưu ý
Dữ liệu lưu trong bộ nhớ (mảng) theo yêu cầu — sẽ mất khi restart server.
Chưa có đăng nhập/phân quyền (auth) — có thể bổ sung sau nếu cần.
