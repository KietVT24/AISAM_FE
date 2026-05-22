# AISAM_FE

> User-facing frontend cho nền tảng AISAM — AI-powered Social Media Management.

---

## Tech Stack

| Mục | Công nghệ |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| State (server) | TanStack React Query |
| State (client) | Zustand |
| Form | React Hook Form + Zod |
| UI Primitives | Radix UI |
| Animation | Framer Motion |
| HTTP Client | Axios |
| Icon | Lucide React |
| Test | Vitest + React Testing Library + Playwright |
| Package Manager | pnpm |

---

## Yêu cầu môi trường

- Node.js >= 20
- pnpm >= 9

---

## Cài đặt

```bash
# Clone repo
git clone <repo-url>
cd AISAM_FE

# Cài dependencies
pnpm install

# Copy env
cp .env.example .env.local
```

Chỉnh `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5283/api
```

---

## Chạy dự án

```bash
# Development (Turbopack)
pnpm dev

# Build production
pnpm build

# Chạy production build
pnpm start

# Lint
pnpm lint

# Format
pnpm format

# Test unit
pnpm test

# Test E2E
pnpm test:e2e
```

---

## Cấu trúc thư mục

```
AISAM_FE/
├── app/                        # Next.js App Router — route layer
│   ├── layout.tsx              # Root layout, wrap providers
│   ├── page.tsx                # Homepage
│   ├── globals.css
│   ├── not-found.tsx
│   ├── (auth)/                 # Route group — không ảnh hưởng URL
│   ├── dashboard/
│   ├── campaign/
│   ├── posts/
│   ├── profile/
│   ├── overview/
│   ├── onboarding/
│   ├── checkout/
│   ├── notifications/
│   ├── analyze-url/
│   └── oauth/
│
├── features/                   # Business modules — core logic
│   ├── auth/
│   │   ├── components/         # UI thuần, nhận props
│   │   ├── hooks/              # useLogin, useLogout, useRegister
│   │   ├── service/            # authApi.ts — axios calls
│   │   ├── types/              # AuthUser, LoginPayload
│   │   └── index.ts            # Barrel export duy nhất
│   ├── campaign/
│   ├── analytics/
│   ├── social/
│   ├── billing/
│   └── notifications/
│
├── components/                 # Shared UI components
│   ├── ui/                     # Button, Input, Badge, Select, Modal...
│   ├── layout/                 # Header, Sidebar, Footer, PageWrapper
│   └── shared/                 # ErrorBoundary, LoadingSpinner, EmptyState
│
├── design-system/              # Design tokens và primitives
│   ├── tokens/                 # colors, spacing, typography, shadows
│   ├── themes/                 # light / dark theme config
│   └── primitives/             # Base components không có business logic
│
├── service/                    # API layer dùng chung
│   ├── api-client.ts           # Axios instance + interceptors
│   ├── auth.service.ts         # login, logout, refreshToken, getProfile
│   └── interceptors/           # request/response interceptors
│
├── store/                      # Zustand stores
│   ├── index.ts                # Re-export tất cả stores
│   ├── auth.store.ts           # token, user, isAuthenticated
│   └── ui.store.ts             # theme, sidebarOpen
│
├── hooks/                      # Global custom hooks
│   ├── useAuth.ts
│   ├── useMediaQuery.ts
│   └── useDebounce.ts
│
├── lib/                        # Utilities và helpers
│   ├── utils.ts
│   ├── validators.ts
│   └── formatters.ts
│
├── providers/                  # React context providers
│   ├── QueryProvider.tsx       # React Query setup
│   ├── ThemeProvider.tsx
│   └── AuthProvider.tsx        # Load session từ localStorage on mount
│
├── types/                      # Global TypeScript types
│   ├── index.ts
│   ├── api.types.ts            # ApiResponse<T>, PaginatedResponse<T>
│   └── auth.types.ts
│
├── constants/                  # Hằng số toàn app
│   ├── routes.ts               # ROUTES object — tất cả path strings
│   ├── config.ts               # API_URL, APP_NAME, TOKEN_KEY
│   └── query-keys.ts           # QUERY_KEYS cho React Query
│
├── utils/                      # Pure utility functions
│   ├── cn.ts                   # clsx + tailwind-merge
│   ├── storage.ts              # localStorage wrapper
│   └── date.ts                 # formatDate, formatRelative
│
├── middleware.ts               # Route protection
├── tests/                      # Test setup và utils
├── public/
│   ├── images/
│   └── icons/
├── .env.example
├── .eslintrc.json
├── .prettierrc
├── next.config.ts
└── tsconfig.json
```

---

## Convention

### Tổ chức feature

Mỗi feature trong `features/` phải tuân theo cấu trúc:

```
features/campaign/
├── components/       ← UI thuần, nhận props, không gọi API trực tiếp
├── hooks/            ← useCreateCampaign, useCampaignList (wrap React Query)
├── service/          ← campaignApi.ts — axios calls, Zod-validated response
├── types/            ← Campaign, CampaignForm, CampaignStatus
└── index.ts          ← barrel export duy nhất ra ngoài feature
```

> **Rule**: Component trong `features/` chỉ import từ `index.ts` của feature khác, không import deep vào sub-folder.

### State management

```
Server state  →  React Query (useQuery / useMutation)
Client state  →  Zustand store
Local UI state →  useState / useReducer trong component
```

> **Không dùng** Redux hay Redux Toolkit.

### API call

```ts
// ✅ Đúng — gọi qua service
import { campaignApi } from '@/features/campaign'

// ❌ Sai — fetch trực tiếp trong component
fetch('/api/campaigns')
```

### Naming

| Loại | Convention | Ví dụ |
|---|---|---|
| Component | PascalCase | `CampaignCard.tsx` |
| Hook | camelCase, prefix `use` | `useCampaignList.ts` |
| Service | camelCase, suffix `Api` | `campaignApi.ts` |
| Store | camelCase, suffix `Store` | `auth.store.ts` |
| Type | PascalCase | `CampaignStatus` |
| Constant | SCREAMING_SNAKE | `QUERY_KEYS.CAMPAIGNS` |

### Import alias

```ts
import { Button } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/constants/routes'
```

---

## Auth flow

```
Login → lưu token vào localStorage (auth_session)
      → mirror vào cookie (auth_token, refresh_token) cho middleware
      → Zustand auth.store cập nhật state

Request → api-client.ts attach Bearer token tự động
        → 401 → tự động gọi /auth/refresh
        → Refresh fail → clear session → redirect /auth/login

Middleware → check cookie auth_token
           → Không có → redirect /auth/login
```

---

## Protected routes

Các route được bảo vệ bởi `middleware.ts`:

- `/dashboard`
- `/overview`
- `/campaign`
- `/profile`
- `/checkout`
- `/notifications`

---

## Môi trường và biến env

| Biến | Mô tả | Bắt buộc |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Base URL của backend API | ✅ |

---

## Git workflow

```bash
# Branch naming
feature/ten-tinh-nang
fix/mo-ta-loi
chore/ten-task

# Commit format (Conventional Commits)
feat: thêm tính năng tạo campaign
fix: sửa lỗi refresh token loop
chore: cập nhật dependencies
```

Husky tự động chạy lint-staged trước mỗi commit.

---

## Liên quan

- Backend API: `http://localhost:5283/api`
- Admin portal: [AISAM_FEAdmin](../AISAM_FEAdmin)
- API docs: xem `API_PAYLOADS.json` và backend swagger