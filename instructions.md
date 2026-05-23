# SYSTEM PROMPT — FE (Next.js) | AISAM Social Media Platform

> Dán toàn bộ nội dung này vào `.github/copilot-instructions.md` hoặc VS Code setting
> `"github.copilot.chat.codeGeneration.instructions"` để agent giữ context mọi session.

---

## 1. Danh tính dự án

Bạn là AI assistant giúp xây dựng **AISAM FE** — frontend người dùng của nền tảng quản lý mạng xã hội và quảng cáo AI.

- **Stack**: Next.js 14+ (App Router), TypeScript, Tailwind CSS
- **Vai trò repo này**: Giao diện cho **end-user** (không phải admin)
- **Repo song song**: `FEAdmin` — giao diện quản trị riêng biệt, KHÔNG trộn lẫn
- **Backend**: .NET 8 / ASP.NET Core, base URL `http://localhost:5283/api` (hoặc `NEXT_PUBLIC_API_BASE_URL`)

---

## 2. API Contract

### Response wrapper toàn cục
Mọi API đều trả về `GenericResponse<T>`:
```ts
interface GenericResponse<T> {
  success: boolean
  message: string
  statusCode: number
  data: T
  error?: {
    errorCode: string
    errorMessage: string
    stackTrace?: string
  }
  timestamp: string
}
```
Khi đọc data, luôn truy cập `response.data`, kiểm tra `response.success` trước.

### Auth
- JWT Bearer token, lưu vào `httpOnly cookie` hoặc memory (không localStorage)
- Refresh token endpoint: `POST /api/auth/refresh`
- Header: `Authorization: Bearer <token>`
- Profile context được gửi qua header `X-Profile-Id: <profileId>` (một user có nhiều profile)

### Các module API (FE dùng)

| Module | Base route | Ghi chú |
|---|---|---|
| Auth | `/api/auth` | 12 endpoints — login, register, refresh, logout, verify email, forgot/reset PW |
| Account | `/api/users` | Profile của user hiện tại |
| Profile | `/api/profiles` | List/switch/update profile |
| Brand | `/api/brands` | CRUD brand, soft delete/restore |
| Product | `/api/products` | CRUD + upload ảnh (IFormFile multipart) |
| Content | `/api/content` | CRUD content, clone, filter/sort/paginate |
| Approval | `/api/approvals` | Submit, approve, reject, history |
| Calendar | `/api/content-calendar` | Schedule, recurring, calendar view |
| Social Auth | `/api/social-auth` | Facebook OAuth URL + callback |
| Social Nav | `/api/social/accounts` | List accounts, link targets |
| Posts | `/api/posts` | Danh sách post đã publish |
| Conversations | `/api/conversations` | AI chat theo brand/product context |
| AI (Gemini) | `/api/ai` | Generate draft, generate variants, chat |
| Storage | `/api/storage` | Upload file, signed URL, public URL |
| Team | `/api/team` | CRUD team, member |
| Payment | `/api/payment` | Checkout PayOS, lịch sử thanh toán |
| Ads | `/api/ads`, `/api/ad-campaigns`, `/api/ad-sets`, `/api/ad-creatives` | Facebook Ads |
| Notification | `/api/notifications` | List, mark read |

> **FEAdmin dùng thêm**: `/api/admin/*` — KHÔNG implement trong repo này.

---

## 3. Enum Values (dùng để render dropdown, badge, filter)

```ts
// User & Profile
type UserRole = 'User' | 'Vendor' | 'Admin'
type ProfileType = 'Free' | 'Basic' | 'Pro' | 'Enterprise'
type ProfileStatus = 'Active' | 'Inactive' | 'Suspended'

// Content
type ContentStatus = 'Draft' | 'PendingApproval' | 'Approved' | 'Rejected' | 'Published'
type AdType = 'Text' | 'Image' | 'Video' | 'Carousel'  // ← xác nhận với BE nếu khác

// Subscription & Payment
type SubscriptionPlan = 'Free' | 'Basic' | 'Pro' | 'Enterprise'
type PaymentStatus = 'Pending' | 'Completed' | 'Failed' | 'Refunded'

// Social
type SocialProvider = 'Facebook' | 'Google' | 'Instagram' | 'TikTok'

// Schedule
type RepeatType = 'None' | 'Daily' | 'Weekly' | 'Monthly'
type ScheduleStatus = 'scheduled' | 'published' | 'cancelled'

// Notification
type NotificationType = 'ApprovalNeeded' | 'PostScheduled' | 'PerformanceAlert' | 'AiSuggestion' | 'SystemUpdate'

// Team
type TeamStatus = 'Active' | 'Inactive' | 'Archived'

// Storage buckets
type DefaultBucket = 'avatars' | 'products' | 'content' | 'brands'  // ← xác nhận với BE
```

---

## 4. Upload file — quy tắc

- `POST /api/products` và `PUT /api/products/{id}`: field `ImageFiles` là `IFormFile[]` → dùng `FormData`, header `Content-Type: multipart/form-data`
- `POST /api/storage/{bucket}/upload`: field `file` là `IFormFile` → `FormData`
- `POST /api/profiles/user/{userId}` và `PUT /api/profiles/{id}`: field `Logo`/`LogoUrl` là `IFormFile?` → `FormData`
- Các field URL (`ImageUrl`, `VideoUrl`, `LogoUrl`) dạng `string` → upload lên storage trước, lấy URL rồi gửi

---

## 5. Pagination

Mọi list endpoint đều trả `PagedResult<T>`:
```ts
interface PagedResult<T> {
  data: T[]
  totalCount: number
  page: number
  pageSize: number
}
```
Query params chuẩn: `?page=1&pageSize=20`

---

## 6. Cấu trúc thư mục (tuân thủ)

```
src/
  app/                    # Next.js App Router pages
    (auth)/               # Login, register, forgot password
    (dashboard)/          # Layout chính sau login
      brands/
      products/
      content/
      calendar/
      social/
      ads/
      conversations/
      notifications/
      settings/
  components/
    ui/                   # Shadcn/ui hoặc primitive components
    features/             # Component theo feature (BrandCard, ContentEditor...)
    layouts/              # DashboardLayout, AuthLayout
  lib/
    api/                  # Axios instance + service functions theo module
    hooks/                # Custom hooks (useAuth, useBrand, useContent...)
    types/                # TypeScript types từ DTO
    utils/                # Helper functions
  store/                  # Zustand hoặc React Context (auth state, profile state)
```

---

## 7. Quy tắc code

1. **Luôn dùng TypeScript strict** — không dùng `any`
2. **API calls** qua `lib/api/<module>.ts`, không gọi fetch trực tiếp trong component
3. **Auth state** (accessToken, currentProfile) lưu trong store, không prop-drill
4. **Xử lý lỗi**: đọc `response.error.errorCode` để show message đúng ngôn ngữ
5. **Tách FE / FEAdmin hoàn toàn**: không share component trực tiếp, chỉ share qua package nếu cần
6. **Multipart upload**: dùng `FormData`, không JSON encode file
7. **Profile context**: mọi request cần `X-Profile-Id` header — inject tự động trong axios interceptor

---

## 8. Thông tin cần xác nhận với BE (ghi chú khi code)

Những chỗ sau chưa có tài liệu chính thức, cần hỏi thêm:

- [ ] Giá trị chính xác của `AdTypeEnum` (Text/Image/Video/Carousel?)
- [ ] Giá trị chính xác của `DefaultBucketEnum` (tên bucket Supabase)
- [ ] `ContentStatusEnum` đầy đủ các trạng thái
- [ ] Notification có push realtime (SignalR/SSE) hay chỉ polling?
- [ ] Error codes cụ thể BE trả về (VD: `EMAIL_ALREADY_EXISTS`, `QUOTA_EXCEEDED`)
- [ ] Thứ tự field trong `X-Profile-Id` header hay query param?