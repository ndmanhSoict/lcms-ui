# TÀI LIỆU PHÂN TÍCH CHI TIẾT TỔNG QUAN HỆ THỐNG
## Learning Center Management System (LCMS)

---

> **Phiên bản:** 2.0 — Bản phân tích đã được xác nhận yêu cầu  
> **Cập nhật từ:** Phiên bản 1.0 (bản nháp)  
> **Ngày cập nhật:** 2025  
> **Công nghệ:** Node.js · Express · React (MUI) · MongoDB · GitHub  
> **Đối tượng tài liệu:** DBA (NoSQL) · TechLead BE · TechLead FE · UI Designer  
>
> **Ký hiệu:**
> - `✅ ĐÃ XÁC NHẬN` — Đã được product owner xác nhận
> - `⚠️ LƯU Ý KỸ THUẬT` — Điểm cần chú ý khi implement
> - `🔴 BLOCKER` — Phải quyết định trước khi dev bắt đầu

---

## MỤC LỤC

1. [Bức tranh toàn cảnh (System Overview)](#1-bức-tranh-toàn-cảnh)
2. [Kiến trúc Role & Phân quyền](#2-kiến-trúc-role--phân-quyền)
3. [Bản đồ chức năng hệ thống](#3-bản-đồ-chức-năng-hệ-thống)
4. [Luồng nghiệp vụ chi tiết](#4-luồng-nghiệp-vụ-chi-tiết)
5. [Hướng dẫn DBA — Thiết kế MongoDB](#5-hướng-dẫn-dba--thiết-kế-mongodb)
6. [Hướng dẫn TechLead Backend](#6-hướng-dẫn-techlead-backend)
7. [Hướng dẫn TechLead Frontend](#7-hướng-dẫn-techlead-frontend)
8. [Hướng dẫn UI Designer](#8-hướng-dẫn-ui-designer)
9. [Tích hợp hệ thống ngoài](#9-tích-hợp-hệ-thống-ngoài)
10. [Yêu cầu phi chức năng (NFR)](#10-yêu-cầu-phi-chức-năng)
11. [Phân tích rủi ro](#11-phân-tích-rủi-ro)
12. [Kế hoạch phân chia giai đoạn](#12-kế-hoạch-phân-chia-giai-đoạn)
13. [Các quyết định kiến trúc đã chốt](#13-các-quyết-định-kiến-trúc-đã-chốt)

---

## 1. BỨC TRANH TOÀN CẢNH

### Tổng quan hệ thống

**Web Application** — React (MUI) + Node.js/Express + MongoDB, responsive, ưu tiên desktop cho Admin/Giáo viên, mobile-friendly cho Học sinh/Phụ huynh.

### Quy mô đã xác nhận ✅

| Thông số | Giá trị |
|---|---|
| Số học sinh | 100–500 HS |
| Số cơ sở | 1–2 cơ sở (multi-branch từ Phase 1) |
| Giáo viên ước tính | 10–30 GV |
| Concurrent users (peak) | ~100–200 (giờ học cao điểm) |

### Mục tiêu nghiệp vụ

Số hóa toàn bộ vận hành trung tâm dạy học — tuyển sinh, xếp lớp, giảng dạy, kiểm tra, thu học phí — trên một nền tảng duy nhất, thay thế quy trình Excel/Zalo rời rạc hiện tại.

### Pain points cần giải quyết

- Đăng ký và xếp lớp thủ công, dễ nhầm lẫn, tốn thời gian
- Thông báo học phí, lịch học qua Zalo cá nhân — thiếu chính thống
- Không có kênh chính thức để GV giao bài, chấm điểm, báo cáo tiến độ đến PH
- Chủ trung tâm thiếu báo cáo tổng hợp để ra quyết định kịp thời
- Dữ liệu học sinh phân tán, không có lịch sử học tập tập trung

---

## 2. KIẾN TRÚC ROLE & PHÂN QUYỀN

### Cấu trúc role đã xác nhận ✅

Hệ thống có **5 role** theo mô hình phân cấp:

```
SYSTEM OWNER (Chủ hệ thống - tôi)
    └── BRANCH OWNER (Chủ cơ sở)
            └── STAFF (Nhân viên cơ sở)
            └── TEACHER (Giáo viên)
            └── STUDENT (Học sinh)
                    └── PARENT (Phụ huynh) ← tự động tạo cùng HS
```

### Ma trận phân quyền chi tiết

| Chức năng | System Owner | Branch Owner | Staff | Teacher | Student | Parent |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Quản lý toàn hệ thống | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Tạo/xóa cơ sở | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Cấu hình cơ sở | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Tạo tài khoản GV/NV | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Tạo tài khoản HS/PH | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Xếp lớp học sinh | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Thu/xác nhận học phí | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Điểm danh | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Giao bài, chấm điểm | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Tạo đề thi | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Làm bài thi/tập | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| Xem lịch học, điểm | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ (con) |
| Xem báo cáo tài chính | ✅ | ✅ (cơ sở) | ❌ | ❌ | ❌ | ❌ |
| Dashboard tổng hợp | ✅ | ✅ (cơ sở) | ❌ | ❌ | ❌ | ❌ |

### Luồng tạo tài khoản Phụ huynh ✅

> Staff/Branch Owner tạo hồ sơ Học sinh → Hệ thống **tự động tạo tài khoản Phụ huynh mặc định** (1 PH) → Trung tâm có thể **thêm tài khoản PH thứ 2** (ví dụ: cả bố lẫn mẹ) cho cùng 1 học sinh.

- Phụ huynh **không tự đăng ký** — tài khoản do trung tâm kiểm soát hoàn toàn
- Mỗi học sinh có thể liên kết **1–N tài khoản phụ huynh**
- Tài khoản PH chỉ xem được dữ liệu của con mình

---

## 3. BẢN ĐỒ CHỨC NĂNG HỆ THỐNG

```
LCMS
│
├── MODULE 0: AUTH & PHÂN QUYỀN (Prerequisite)
│   ├── 0.1  Đăng nhập / Đăng xuất (JWT)
│   ├── 0.2  Quản lý phiên đăng nhập (refresh token)
│   ├── 0.3  RBAC theo role + branch scope
│   └── 0.4  Audit log — ghi lại thao tác nhạy cảm
│
├── MODULE 1: QUẢN LÝ HỌC VIÊN & LỚP HỌC
│   ├── 1.1  Tạo hồ sơ học sinh (Staff/Admin)
│   ├── 1.2  Tự động tạo tài khoản Phụ huynh kèm theo
│   ├── 1.3  Thêm tài khoản Phụ huynh bổ sung
│   ├── 1.4  Xếp lớp thủ công (1 HS chỉ 1 lớp tại 1 thời điểm)
│   ├── 1.5  Điểm danh theo buổi (GV thực hiện)
│   ├── 1.6  Thông báo vắng học tự động → PH
│   └── 1.7  Lịch sử học tập của HS
│
├── MODULE 2: HỌC TẬP & ĐÁNH GIÁ
│   ├── 2.1  Giao & nộp bài tập về nhà
│   ├── 2.2  Chấm điểm bài tập (GV)
│   ├── 2.3  Ngân hàng câu hỏi (4 loại: trắc nghiệm, tự luận, điền chỗ trống, đúng/sai)
│   ├── 2.4  Tạo đề thi từ ngân hàng câu hỏi
│   ├── 2.5  Thi online (giới hạn thời gian, chống gian lận cơ bản)
│   ├── 2.6  Auto-chấm (trắc nghiệm, T/F, điền chỗ trống)
│   ├── 2.7  GV chấm tay (tự luận)
│   └── 2.8  Học bạ điện tử — tổng hợp điểm
│
├── MODULE 3: TÀI CHÍNH
│   ├── 3.1  Tính học phí theo số buổi thực tế ✅
│   ├── 3.2  Phát sinh phiếu học phí tự động
│   ├── 3.3  Thanh toán online — VNPay ✅
│   ├── 3.4  Xác nhận thu tiền mặt trên hệ thống ✅
│   ├── 3.5  Theo dõi công nợ, nhắc nợ tự động
│   └── 3.6  Báo cáo doanh thu theo cơ sở / toàn hệ thống
│
├── MODULE 4: TRUYỀN THÔNG & THÔNG BÁO
│   ├── 4.1  Thông báo in-app (real-time)
│   ├── 4.2  Email notification
│   ├── 4.3  Thông báo tự động: vắng học, học phí đến hạn, điểm mới
│   └── 4.4  Tin nhắn nội bộ GV ↔ PH
│
└── MODULE 5: QUẢN TRỊ HỆ THỐNG
    ├── 5.1  Quản lý cơ sở (multi-branch) ✅
    ├── 5.2  Cấu hình từng cơ sở: môn học, ca học, phòng học
    ├── 5.3  Quản lý danh sách GV, lịch dạy
    ├── 5.4  Dashboard tổng hợp (System Owner: xem toàn hệ thống)
    └── 5.5  Dashboard cơ sở (Branch Owner: xem theo cơ sở)
```

---

## 4. LUỒNG NGHIỆP VỤ CHI TIẾT

Lưu ý: Với các thao tác quản lí ở các branch khác nhau thì luôn có bước check branch, nếu giống thì mới thực hiện các thao tác tiếp, còn không sẽ trả về lỗi không có quyền thực hiện/truy cập.

### Luồng 1 — Tuyển sinh & xếp lớp

```
[Nhu cầu đăng ký học]
        ↓
Staff tiếp nhận → Nhập hồ sơ HS vào hệ thống
        ↓
Hệ thống tự động tạo tài khoản HS + PH (mặc định)
        ↓
[Staff có thể thêm tài khoản PH thứ 2 nếu cần]
        ↓
Staff/Branch Owner xếp lớp thủ công
(1 HS → 1 lớp; nếu HS đang học lớp khác → phải chuyển lớp)
        ↓
Thông báo lịch học → HS & PH (in-app + email)
        ↓
Phát sinh phiếu học phí đầu tiên
        ↓
[Kết quả: HS có tài khoản, xếp vào lớp, sẵn sàng học]
```

### Luồng 2 — Chu kỳ dạy học hàng tuần

```
[Đầu buổi học]
        ↓
GV điểm danh HS → Hệ thống ghi nhận
        ↓
[Nếu HS vắng] → Thông báo tự động → PH
        ↓
[Cuối buổi] GV giao bài tập / tài liệu
        ↓
HS làm bài → Nộp bài online trước hạn
        ↓
GV chấm điểm bài nộp → Hệ thống ghi nhận
        ↓
PH nhận thông báo kết quả
        ↓
[Điểm ghi vào học bạ điện tử]
```

### Luồng 3 — Thi & kiểm tra

```
[GV muốn tổ chức kiểm tra]
        ↓
GV tạo đề thi từ ngân hàng câu hỏi
(mix 4 loại: trắc nghiệm / tự luận / điền chỗ trống / đúng-sai)
        ↓
Đặt thời gian làm bài, xáo trộn câu hỏi
        ↓
HS vào làm bài thi online
(auto-save draft mỗi 30 giây, auto-submit khi hết giờ)
        ↓
Auto-chấm ngay: trắc nghiệm, T/F, điền chỗ trống
        ↓
GV chấm tay: câu tự luận → nhập điểm vào hệ thống
        ↓
Cập nhật điểm → học bạ điện tử
        ↓
PH/HS nhận thông báo có điểm mới
```

### Luồng 4 — Thu học phí (theo số buổi thực tế) ✅

```
[Cuối tháng / theo chu kỳ]
        ↓
Hệ thống tổng hợp số buổi học thực tế của HS
(dựa trên điểm danh đã ghi nhận)
        ↓
Tự động tạo phiếu học phí = số buổi × đơn giá/buổi
(có thể áp dụng miễn giảm nếu được cấu hình)
        ↓
Thông báo phiếu học phí → PH (in-app + email)
        ↓
PH thanh toán:
├── Online qua VNPay → webhook callback → tự động cập nhật trạng thái
└── Tiền mặt tại trung tâm → Staff xác nhận thủ công trên hệ thống
        ↓
Hệ thống cập nhật trạng thái công nợ
        ↓
[Nếu quá hạn] → Nhắc nợ tự động định kỳ
        ↓
[Branch Owner / System Owner xem báo cáo doanh thu real-time]
```

---

## 5. HƯỚNG DẪN DBA — THIẾT KẾ MONGODB

### Các quyết định kiến trúc DB đã chốt

| # | Quyết định | Lý do |
|---|---|---|
| 1 | **Multi-tenant từ đầu** — mọi collection đều có `branchId` | Đã có 2 cơ sở từ Phase 1 |
| 2 | **1 Hs có thể tham gia nhiều lớp tại 1 thời điểm** | Đã xác nhận - Học sinh sẽ có 1 mảng danh sách các lớp đang tham gia|
| 3 | **Học phí tính theo số buổi thực tế hoặc theo giá mặc định của từng lớp học (đóng 1 lần học phi chi lớp học đó)** | Dựa trên attendance records và giá mặc định của từng lớp học (đóng 1 lần) |
| 4 | **1 HS có thể có nhiều tài khoản PH** | Mảng `parentIds` trong User |
| 5 | **Phụ huynh do trung tâm tạo** — không self-register | Auth flow đơn giản hơn |

### Gợi ý Schema các Collection chính

#### Collection: `tenants` (Cơ sở / Chi nhánh)
```json
{
  "_id": "ObjectId",
  "name": "Tên cơ sở",
  "code": "CS01",
  "address": "string",
  "phone": "string",
  "ownerId": "ObjectId → users",
  "config": {
    "subjects": ["Toán", "Tiếng Anh", "..."],
    "shifts": [
      { "name": "Ca sáng", "startTime": "07:00", "endTime": "09:00" }
    ],
    "rooms": ["Phòng A", "Phòng B"],
    "feePerSession": 150000
  },
  "isActive": true,
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

#### Collection: `users`
```json
{
  "_id": "ObjectId",
  "fullName": "string",
  "phone": "string",
  "email": "string",
  "passwordHash": "string",
  "role": "system_owner | branch_owner | staff | teacher | student | parent",
  "branchId": "ObjectId → tenants (null nếu system_owner)",
  "isActive": true,
  "profile": {
    "dateOfBirth": "ISODate",
    "gender": "male | female | other",
    "address": "string",
    "avatarUrl": "string"
  },
  "studentRef": "ObjectId → students (chỉ có nếu role=student)",
  "parentOf": ["ObjectId → students (chỉ có nếu role=parent)"],
  "createdBy": "ObjectId → users",
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

#### Collection: `students`
```json
{
  "_id": "ObjectId",
  "userId": "ObjectId → users",
  "branchId": "ObjectId → tenants",
  "studentCode": "HS2025001",
  "currentClassId": "ObjectId → classes (null nếu chưa xếp lớp)",
  "enrollmentHistory": [
    {
      "classId": "ObjectId",
      "enrolledAt": "ISODate",
      "leftAt": "ISODate | null",
      "reason": "string"
    }
  ],
  "parentIds": ["ObjectId → users (role=parent)"],
  "status": "active | inactive | graduated | transferred",
  "notes": "string",
  "createdAt": "ISODate"
}
```

#### Collection: `classes`
```json
{
  "_id": "ObjectId",
  "branchId": "ObjectId → tenants",
  "name": "Lớp Toán 8A",
  "subject": "string",
  "teacherId": "ObjectId → users (role=teacher)",
  "schedule": [
    {
      "dayOfWeek": 2,
      "shiftId": "string",
      "roomId": "string"
    }
  ],
  "maxStudents": 20,
  "status": "active | completed | cancelled",
  "startDate": "ISODate",
  "endDate": "ISODate | null",
  "createdAt": "ISODate"
}
```

#### Collection: `attendances`
```json
{
  "_id": "ObjectId",
  "branchId": "ObjectId → tenants",
  "classId": "ObjectId → classes",
  "sessionDate": "ISODate",
  "teacherId": "ObjectId → users",
  "records": [
    {
      "studentId": "ObjectId → students",
      "status": "present | absent | late | excused",
      "note": "string"
    }
  ],
  "createdAt": "ISODate"
}
```
> ⚠️ **DBA lưu ý:** `sessionDate` + `classId` nên là **compound unique index** để tránh điểm danh trùng cùng 1 buổi.

#### Collection: `feeInvoices`
```json
{
  "_id": "ObjectId",
  "branchId": "ObjectId → tenants",
  "studentId": "ObjectId → students",
  "classId": "ObjectId → classes",
  "period": { "month": 3, "year": 2025 },
  "sessionsAttended": 12,
  "feePerSession": 150000,
  "subtotal": 1800000,
  "discount": { "type": "percent | fixed", "value": 0, "reason": "" },
  "totalAmount": 1800000,
  "status": "pending | partial | paid | overdue",
  "payments": [
    {
      "amount": 1800000,
      "method": "cash | vnpay",
      "paidAt": "ISODate",
      "confirmedBy": "ObjectId → users (Staff)",
      "transactionRef": "string (VNPay ref)"
    }
  ],
  "dueDate": "ISODate",
  "createdAt": "ISODate"
}
```

#### Collection: `questionBank`
```json
{
  "_id": "ObjectId",
  "branchId": "ObjectId → tenants",
  "createdBy": "ObjectId → users (teacher)",
  "subject": "string",
  "topic": "string",
  "level": "easy | medium | hard",
  "type": "multiple_choice | true_false | fill_blank | essay",
  "content": "string (hỗ trợ markdown/HTML cho hình ảnh)",
  "options": ["A", "B", "C", "D"],
  "correctAnswer": "A | [index] | string",
  "explanation": "string",
  "tags": ["string"],
  "createdAt": "ISODate"
}
```

#### Collection: `exams`
```json
{
  "_id": "ObjectId",
  "branchId": "ObjectId → tenants",
  "classId": "ObjectId → classes",
  "createdBy": "ObjectId → users (teacher)",
  "title": "Kiểm tra 15 phút Chương 2",
  "questions": [
    {
      "questionId": "ObjectId → questionBank",
      "score": 1,
      "order": 1
    }
  ],
  "settings": {
    "durationMinutes": 45,
    "shuffleQuestions": true,
    "shuffleOptions": true,
    "allowedAttempts": 1,
    "showResultAfter": "submit | graded"
  },
  "status": "draft | scheduled | open | closed | graded",
  "openAt": "ISODate",
  "closeAt": "ISODate",
  "createdAt": "ISODate"
}
```

#### Collection: `examSubmissions`
```json
{
  "_id": "ObjectId",
  "examId": "ObjectId → exams",
  "studentId": "ObjectId → students",
  "branchId": "ObjectId → tenants",
  "answers": [
    {
      "questionId": "ObjectId",
      "answer": "string",
      "isCorrect": "boolean | null (null = essay, chờ chấm)",
      "scoreEarned": "number | null"
    }
  ],
  "draftAnswers": {},
  "autoScore": 8.5,
  "manualScore": null,
  "finalScore": null,
  "status": "in_progress | submitted | graded",
  "startedAt": "ISODate",
  "submittedAt": "ISODate",
  "gradedAt": "ISODate",
  "gradedBy": "ObjectId → users"
}
```

### Index quan trọng cần tạo

```js
// users
db.users.createIndex({ branchId: 1, role: 1 })
db.users.createIndex({ phone: 1 }, { unique: true })

// students
db.students.createIndex({ branchId: 1, status: 1 })
db.students.createIndex({ currentClassId: 1 })
db.students.createIndex({ parentIds: 1 })

// attendances
db.attendances.createIndex({ classId: 1, sessionDate: 1 }, { unique: true })
db.attendances.createIndex({ branchId: 1, sessionDate: 1 })
db.attendances.createIndex({ "records.studentId": 1, sessionDate: 1 })

// feeInvoices
db.feeInvoices.createIndex({ branchId: 1, status: 1 })
db.feeInvoices.createIndex({ studentId: 1, "period.year": 1, "period.month": 1 })
db.feeInvoices.createIndex({ dueDate: 1, status: 1 })  // cho job nhắc nợ

// examSubmissions
db.examSubmissions.createIndex({ examId: 1, studentId: 1 }, { unique: true })
db.examSubmissions.createIndex({ studentId: 1, status: 1 })
```

### Aggregation Pipeline cần chuẩn bị

| Use case | Gợi ý |
|---|---|
| Tổng doanh thu theo tháng / cơ sở | `$match branchId + period` → `$group by month` → `$sum totalAmount` |
| Số buổi học của 1 HS trong tháng | `$match classId + studentId` → `$unwind records` → `$match status=present` → `$count` |
| Báo cáo HS có nguy cơ bỏ học | `$match vắng liên tiếp ≥ 3 buổi` từ attendances |
| Top HS có điểm cao | `$match classId` → `$lookup examSubmissions` → `$sort finalScore` |

---

## 6. HƯỚNG DẪN TECHLEAD BACKEND

### Kiến trúc đề xuất

```
src/
├── config/           # env, DB connection, constants
├── middlewares/      # auth, rbac, errorHandler, rateLimiter
├── modules/
│   ├── auth/         # login, refresh token, logout
│   ├── users/        # CRUD user, tạo PH tự động
│   ├── tenants/      # quản lý cơ sở
│   ├── classes/      # lớp học, xếp lịch
│   ├── students/     # hồ sơ HS, enroll/transfer
│   ├── attendance/   # điểm danh, báo vắng
│   ├── assignments/  # bài tập
│   ├── questions/    # ngân hàng câu hỏi
│   ├── exams/        # thi online
│   ├── finance/      # học phí, thanh toán
│   ├── notifications/# thông báo
│   └── reports/      # báo cáo tổng hợp
├── services/
│   ├── vnpay.service.js
│   ├── email.service.js
│   ├── notification.service.js
│   └── scheduler.service.js   # cron jobs
├── utils/
└── app.js
```

### Middleware RBAC

```
Request → [Auth JWT] → [Resolve User+Role+BranchId] → [Check Permission] → Controller
```

- Mọi request phải qua middleware verify JWT
- Middleware RBAC nhận `(role, action, resource)` — kiểm tra permission matrix
- **Branch scope**: Staff/Teacher/Student chỉ thấy data của `branchId` của mình; System Ownerchỉ quản lí cho tài khoản các chủ branch.

### Các API endpoint nhóm quan trọng

#### Auth
```
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
```

#### Users & Phụ huynh
```
POST   /api/students              → tạo HS + auto tạo PH mặc định
POST   /api/students/:id/parents  → thêm PH thứ 2 cho HS
GET    /api/students/:id
PATCH  /api/students/:id
POST   /api/students/:id/transfer-class  → chuyển lớp
```

#### Điểm danh
```
POST   /api/classes/:classId/attendance        → GV điểm danh buổi học
GET    /api/classes/:classId/attendance        → lịch sử điểm danh lớp
GET    /api/students/:id/attendance-summary    → tổng số buổi HS có mặt/vắng
```

#### Học phí
```
POST   /api/finance/invoices/generate          → tạo phiếu học phí (manual/auto)
GET    /api/finance/invoices?studentId=&month=
POST   /api/finance/invoices/:id/pay-cash      → xác nhận thu tiền mặt
POST   /api/finance/vnpay/create-payment       → tạo link thanh toán VNPay
POST   /api/finance/vnpay/webhook              → VNPay callback (idempotent!)
GET    /api/finance/reports/revenue?branchId=&month=
```

#### Thi online
```
POST   /api/exams
POST   /api/exams/:id/start       → HS bắt đầu làm bài, ghi startedAt
PATCH  /api/exams/:id/save-draft  → auto-save (idempotent)
POST   /api/exams/:id/submit      → nộp bài (idempotent bằng status check)
POST   /api/exams/:id/grade/:submissionId → GV chấm tự luận
```

### Cron Jobs cần implement

| Job | Tần suất | Mô tả |
|---|---|---|
| Tạo phiếu học phí | Ngày 1 hàng tháng | Tổng hợp buổi học tháng trước → tạo invoice |
| Nhắc nợ học phí | Hàng ngày 9:00 | Query invoice `status=pending & dueDate < today` → gửi thông báo |
| Nhắc vắng học | Sau mỗi buổi 30 phút | Gửi thông báo PH khi HS vắng |
| Auto-submit bài thi | Thời gian thực | Khi `closeAt` đến, auto-submit các submission `in_progress` |

### Bảo mật quan trọng

- JWT access token: TTL **15 phút**, refresh token: TTL **7 ngày** (lưu trong DB để revoke được)
- bcrypt cost factor: **12**
- VNPay webhook: verify checksum bắt buộc, xử lý idempotent (lưu `transactionRef` đã xử lý)
- Dữ liệu học sinh: không log raw trong console, không expose trong error response
- Audit log cho: chỉnh điểm, xóa HS, thay đổi học phí, đổi mật khẩu người khác

---

## 7. HƯỚNG DẪN TECHLEAD FRONTEND

### Cấu trúc ứng dụng theo Role

Ứng dụng React có **2 layout chính**:

```
/ (public)
├── /login

/admin  (System Owner dashboard)
├── /branches
├── /users
└── /reports/system

/branch  (Branch Owner + Staff)
├── /students
├── /classes
├── /attendance
├── /finance
└── /reports

/teacher
├── /my-classes
├── /attendance
├── /assignments
├── /exams
└── /gradebook

/student
├── /schedule
├── /assignments
├── /exams
└── /grades

/parent
├── /children          → chuyển giữa các con nếu có nhiều
├── /schedule
├── /grades
└── /invoices
```

### State Management đề xuất

```
- React Query (TanStack Query) — server state, caching, invalidation
- Zustand hoặc Context API — client state (user session, sidebar, notifications)
- React Hook Form + Zod — form validation
```

### Các màn hình ưu tiên xây dựng

#### Phase 1

| Màn hình | Role | Độ phức tạp |
|---|---|:---:|
| Login | All | Thấp |
| Dashboard tổng quan | Branch Owner | Trung bình |
| Quản lý danh sách HS | Staff | Trung bình |
| Form tạo HS + PH | Staff | Trung bình |
| Xếp lớp học sinh | Staff | Thấp |
| Điểm danh (GV) | Teacher | **Cao** |
| Quản lý học phí | Staff | **Cao** |
| Lịch học / Thông báo | Student/Parent | Thấp |

#### Phase 2

| Màn hình | Role | Độ phức tạp |
|---|---|:---:|
| Giao/nộp bài tập | Teacher/Student | Trung bình |
| Ngân hàng câu hỏi | Teacher | **Cao** |
| Tạo đề thi | Teacher | **Cao** |
| Thi online (exam room) | Student | **Cao nhất** |
| Học bạ điện tử | Teacher/Student/Parent | Trung bình |

### Exam Room — UI đặc biệt cần lưu ý

```
- Toàn màn hình (fullscreen API)
- Hiển thị timer đếm ngược (nổi bật, cảnh báo khi còn < 5 phút)
- Auto-save trạng thái answers mỗi 30 giây vào BE
- Disable right-click, text selection
- Detect visibilitychange → cảnh báo "Không được rời trang thi"
- Confirm dialog khi HS nhấn submit
- Loading state rõ ràng khi submit, tránh double-submit
```

### Component Library Strategy

```
- Base UI: MUI (Material UI) — đã xác nhận
- Icon: MUI Icons + Lucide React
- Chart: Recharts (nhẹ, phù hợp dashboard)
- Rich text editor (bài tập/tự luận): React Quill hoặc TipTap
- Date/time picker: MUI DatePicker (dùng sẵn)
- Table phân trang: MUI DataGrid
- Notification: Notistack hoặc MUI Snackbar
- Real-time: Socket.io-client (cho thông báo instant)
```

### Responsive breakpoints

| Breakpoint | Target | Ưu tiên |
|---|---|---|
| Desktop ≥1280px | Admin, Teacher | **Cao nhất** |
| Tablet 768–1279px | Tất cả | Trung bình |
| Mobile ≤767px | Student, Parent | Cao |

---

## 8. HƯỚNG DẪN UI DESIGNER

### Design Direction ✅

Dựa trên xác nhận của Product Owner:

> **"Thân thiện, hiện đại, tối giản, sinh động — tông màu mang năng lượng, nhẹ nhàng, không quá đậm, kết hợp gradient nhẹ."**

### Màu sắc đề xuất

```
Primary:     #4F8EF7  (Xanh dương tươi — năng lượng, tin tưởng)
Secondary:   #7C3AED  (Tím gradient — sáng tạo, học thuật)
Accent:      #F59E0B  (Vàng cam — điểm nhấn, thông báo)
Success:     #10B981  (Xanh lá — điểm tốt, đã nộp)
Warning:     #F97316  (Cam — cảnh báo nhẹ)
Error:       #EF4444  (Đỏ — lỗi, vắng học)
Background:  #F8FAFC  (Trắng xanh nhạt — nền nhẹ mắt)
Surface:     #FFFFFF
Text:        #1E293B  (Gần đen — dễ đọc)
Text muted:  #64748B
```

**Gradient đề xuất:**
```css
/* Hero / card nổi bật */
background: linear-gradient(135deg, #4F8EF7 0%, #7C3AED 100%);

/* Card học phí / tài chính */
background: linear-gradient(135deg, #F59E0B 0%, #EF4444 100%);

/* Card điểm số */
background: linear-gradient(135deg, #10B981 0%, #4F8EF7 100%);
```

### Typography

```
Font chính: Inter (Google Fonts) — clean, hiện đại
Font fallback: system-ui, sans-serif

Heading 1: 28px / Bold / #1E293B
Heading 2: 22px / SemiBold / #1E293B
Heading 3: 18px / SemiBold / #1E293B
Body:      14–16px / Regular / #1E293B
Caption:   12px / Regular / #64748B
```

### Nguyên tắc thiết kế

1. **Card-based layout** — mỗi thông tin trong card riêng, bo góc `border-radius: 12–16px`
2. **Whitespace rộng** — padding nội dung không dưới `24px`, tránh nhồi nhét
3. **Icon luôn đi kèm text** — không dùng icon đơn độc cho action quan trọng
4. **Màu semantic nhất quán** — xanh = tốt, đỏ = vắng/lỗi, cam = cảnh báo, xuyên suốt toàn app
5. **Gradient chỉ dùng ở header card / CTA button** — nên sử dụng với tính thẩm mĩ cao nhất
6. **Mobile-first cho Student/Parent/Teacher** — các màn hình này thiết kế mobile trước

### Màn hình cần thiết kế ưu tiên (Phase 1)

| Màn hình | Ghi chú thiết kế |
|---|---|
| **Login** | Đơn giản, logo trung tâm, background gradient nhẹ |
| **Dashboard Branch Owner** | 4–6 metric cards, biểu đồ doanh thu tháng, danh sách HS gần đây |
| **Danh sách học sinh** | Table + filter + search, badge trạng thái màu, |
| **Form tạo học sinh** | 2-step: thông tin HS → thông tin PH, progress indicator |
| **Điểm danh (Teacher)** | Danh sách HS lớp, tap/click để toggle present/absent, submit nhanh |
| **Phiếu học phí** | Rõ ràng số tiền, trạng thái thanh toán badge, nút "Thanh toán ngay" |
| **Lịch học (Student/Parent)** | Calendar view + list view, màu phân biệt theo môn |
| **Thông báo** | Bell icon badge, dropdown/panel, read/unread state |

### Màn hình đặc thù — Exam Room (Phase 2)

```
Layout đặc biệt, không dùng layout thông thường:
- Header: tên đề thi + timer + tiến độ (X/Y câu)
- Sidebar: danh sách câu, màu: trắng=chưa làm, xanh=đã làm, vàng=đánh dấu xem lại
- Main: nội dung câu hỏi + lựa chọn
- Footer: nút Trước / Tiếp theo / Nộp bài
Timer màu đỏ + pulse animation khi còn < 5 phút
```

---

## 9. TÍCH HỢP HỆ THỐNG NGOÀI

| Hệ thống | Loại | Trạng thái | Ghi chú |
|---|---|---|---|
| **VNPay** | Payment gateway | ✅ Phase 1 | Cần merchant account; xử lý webhook idempotent |
| **Email (SendGrid / AWS SES)** | Notification | Phase 1 cơ bản | Có thể dùng SMTP đơn giản trước |
| **SMS Gateway** | Notification | Phase 2 | Viettel/FPT ~500đ/SMS, optional |
| **GitHub Actions** | CI/CD | Internal | Source control + auto deploy |

### VNPay Integration Flow

```
FE tạo order → BE gọi VNPay tạo payment URL
        ↓
Redirect user → VNPay payment page
        ↓
User thanh toán thành công/thất bại
        ↓
VNPay redirect về returnUrl (FE hiện kết quả)
VNPay gọi ipnUrl/webhook (BE xử lý — đây là nguồn tin cậy)
        ↓
BE verify checksum → update invoice status
        ↓
BE emit socket event → FE cập nhật UI real-time
```

> ⚠️ **Quan trọng:** Chỉ tin vào webhook (IPN URL), không tin vào returnUrl để cập nhật trạng thái. Lưu `vnpayTransactionRef` để idempotent.

---

## 10. YÊU CẦU PHI CHỨC NĂNG

| Tiêu chí | Yêu cầu | Ghi chú kỹ thuật |
|---|---|---|
| **Performance** | API p95 < 2 giây; Page load < 3 giây | Index MongoDB kỹ, lazy-load components lớn |
| **Availability** | 99% uptime 6:00–22:00 | Health check endpoint; auto-restart PM2/Docker |
| **Security** | JWT + RBAC + HTTPS bắt buộc | bcrypt cost 12, rate limit login, audit log |
| **Scalability** | Thiết kế multi-branch từ đầu | `branchId` trên mọi collection |
| **Responsive** | Desktop-first Admin/Teacher; Mobile-first Student/Parent | MUI breakpoints |
| **Language** | Tiếng Việt là ngôn ngữ chính | i18n có thể bổ sung Phase 3 |
| **Exam integrity** | Chống mở tab, auto-save, auto-submit | visibilitychange API, Page Visibility API |
| **Audit log** | Ghi lại: chỉnh điểm, xóa HS, thay đổi học phí | Middleware log các action nhạy cảm |
| **Backup** | Backup MongoDB hàng ngày, lưu 30 ngày | MongoDB Atlas scheduled backup hoặc cron mongodump |
| **Concurrent exam** | Hỗ trợ cả lớp thi cùng lúc (~30 HS) | Auto-save lightweight, queue submit nếu cần |

---

## 11. PHÂN TÍCH RỦI RO

| # | Rủi ro | Khả năng | Mức độ | Hướng xử lý |
|:---:|---|:---:|:---:|---|
| 1 | Lộ dữ liệu học sinh (thông tin trẻ em) | TB | 🔴 Cao | RBAC chặt; không expose data HS ra ngoài branchId; audit log truy cập |
| 2 | Mất bài thi do lỗi mạng | TB | 🔴 Cao | Auto-save draft 30s; idempotent submit API; hiển thị trạng thái submit rõ |
| 3 | GV/NV không chịu dùng hệ thống | TB | 🔴 Cao | UX tối giản ít click; training; rollout từng cơ sở |
| 4 | Gian lận thi online | Cao | 🟡 TB | Xáo trộn câu hỏi + đáp án; disable right-click; auto-submit hết giờ |
| 5 | VNPay webhook bị duplicate | Thấp | 🟡 TB | Lưu transactionRef đã xử lý; check trước khi update |
| 6 | MongoDB chậm cho báo cáo tài chính | Thấp | 🟡 TB | Aggregation pipeline + index; Redis cache nếu cần |
| 7 | Scope creep liên tục | 🔴 Cao | 🔴 Cao | Phân phase rõ ràng; freeze req trước sprint; change request có quy trình |
| 8 | Multi-branch data leak (xem data cơ sở khác) | Thấp | 🔴 Cao | Middleware enforce branchId filter tất cả query |

---

## 12. KẾ HOẠCH PHÂN CHIA GIAI ĐOẠN

### Phase 1 — MVP (Ước tính: 10–14 tuần)

**Mục tiêu:** Thay thế quy trình thủ công hàng ngày, chạy được cả 2 cơ sở.

| Module | Chức năng | Assignee gợi ý |
|---|---|---|
| Auth + RBAC | Login, JWT, 5 role, branch scope | BE + FE |
| Multi-branch setup | Tạo cơ sở, cấu hình | BE + FE |
| Quản lý HS | Tạo HS, auto tạo PH, xếp lớp | BE + FE |
| Điểm danh | GV điểm danh, thông báo vắng | BE + FE |
| Học phí (cơ bản) | Tạo phiếu, thu tiền mặt, VNPay | BE + FE |
| Thông báo | In-app + email cơ bản | BE + FE |
| Dashboard | Metric cơ bản theo cơ sở | BE + FE |

### Phase 2 — Core Teaching (Ước tính: 6–8 tuần sau Phase 1)

| Module | Chức năng |
|---|---|
| Bài tập | Giao bài, nộp bài, chấm điểm |
| Thi online | Ngân hàng câu hỏi, thi 4 loại câu, auto-chấm + chấm tay tự luận |
| Học bạ | Tổng hợp điểm, xuất PDF |
| Báo cáo nâng cao | Doanh thu, học sinh có nguy cơ bỏ học |

### Phase 3+ — Scale (Tương lai)

- App mobile native (iOS/Android)
- Xếp lớp thông minh tự động
- Tích hợp Zoom/Google Meet học online
- Báo cáo dự báo AI

---

## 13. CÁC QUYẾT ĐỊNH KIẾN TRÚC ĐÃ CHỐT

| # | Quyết định | Giá trị đã chốt | Ảnh hưởng |
|:---:|---|---|---|
| 1 | Quy mô | 100–500 HS, 1–2 cơ sở | Index, infrastructure sizing |
| 2 | Multi-branch | ✅ Có ngay Phase 1 | `branchId` bắt buộc mọi collection |
| 3 | Role structure | 5 roles: system_owner, branch_owner, staff, teacher, student, parent | RBAC middleware |
| 4 | Tạo tài khoản PH | Trung tâm tạo — tự động khi tạo HS, có thể thêm PH thứ 2 | Auth flow, user schema |
| 5 | HS / lớp | 1 HS chỉ thuộc 1 lớp tại 1 thời điểm | `currentClassId` trong students |
| 6 | Học phí | Theo số buổi học thực tế | Phụ thuộc attendance records |
| 7 | Thanh toán | VNPay + tiền mặt (xác nhận thủ công) | Finance module, webhook |
| 8 | Loại câu hỏi thi | Trắc nghiệm, Tự luận, Điền chỗ trống, Đúng/Sai | Question schema, auto-grading logic |
| 9 | Design style | Thân thiện, tối giản, sinh động, gradient nhẹ | Color system, typography |
| 10 | Tech stack | React (MUI) + Node.js + MongoDB | Đã cố định |

---

*Tài liệu này được cập nhật từ bản phân tích v1.0 dựa trên phiên xác nhận yêu cầu với Product Owner. Mọi `[GIẢ ĐỊNH]` trong phiên bản cũ đã được thay thế bằng quyết định xác nhận. Bước tiếp theo: phân tích chi tiết từng module và thiết kế wireframe.*
