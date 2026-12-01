<div align="center">

# 🥗 SmartFood

**Ứng dụng Tư vấn Dinh dưỡng, Lập Lịch Trình Ăn Uống & Theo Dõi Calo Khoa Học**

[![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=white)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![TamaGUI](https://img.shields.io/badge/TamaGUI-3.3-FF6B6B)](https://tamagui.dev)
[![Supabase](https://img.shields.io/badge/Supabase-REST%20API-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Redux](https://img.shields.io/badge/Redux%20Toolkit-2.x-764ABC?logo=redux&logoColor=white)](https://redux-toolkit.js.org)

<img src="assets/icon.png" alt="SmartFood Logo" width="120" height="120" style="border-radius: 24px;" />

> *"Ăn đúng cách — Sống khỏe mỗi ngày"*

</div>

---

## 📖 Giới thiệu

**SmartFood (Foodemon)** giúp người dùng đặt mục tiêu cân nặng, lập thực đơn từ kho món Việt và theo dõi tiến độ của kế hoạch. Ứng dụng chạy trên Android và Web, đồng bộ thực đơn giữa các thiết bị và dùng Gemini để trả lời câu hỏi dựa trên kho món và lịch hôm nay.

---

## ✨ Tính năng (11 chức năng)

| # | Chức năng | Mô tả |
|---|-----------|-------|
| 1 | 🔐 **Đăng ký và đăng nhập** | Tạo tài khoản và duy trì phiên bằng Supabase Auth |
| 2 | 📋 **Thiết lập hồ sơ** | Nhập thông số cơ thể để tính BMR và TDEE |
| 3 | 🎯 **Đặt mục tiêu** | Chọn mức thay đổi cân nặng, số tuần và ngày bắt đầu để tính kcal mục tiêu mỗi ngày |
| 4 | 🗓️ **Lập thực đơn** | Tự sinh mẫu tuần từ kho món, ghép nhiều món theo bữa, xem trước và áp dụng lịch mới |
| 5 | ⏱️ **Theo dõi tiến độ** | Xem ba vòng Hôm nay, Chu kỳ tuần và Toàn kỳ dựa trên mốc của kế hoạch |
| 6 | 📊 **Thống kê Ngày và Tuần** | So sánh kcal theo thực đơn với mục tiêu và xem tỷ lệ đạm, tinh bột, chất béo |
| 7 | 🍽️ **Chỉnh bữa ăn** | Thêm, đổi, bỏ món hoặc chỉnh khẩu phần. Xem mức kcal trước khi lưu |
| 8 | 🔍 **Tìm kiếm và bộ lọc** | Tìm theo tên, lọc theo buổi, danh mục và khoảng kcal |
| 9 | 🍜 **Chi tiết món** | Xem ảnh, khẩu phần, dinh dưỡng, nguyên liệu và cách nấu |
| 10 | 🔖 **Lưu và đồng bộ** | Xem món đã lưu trong Kho món, mở bản sao thực đơn trong Hồ sơ và đồng bộ theo tài khoản |
| 11 | 💬 **Trợ lý Gemini** | Hỏi về lịch hôm nay hoặc gợi ý món. Bấm thẻ gợi ý để mở chi tiết món |

---

## 🛠️ Tech Stack

| Hạng mục | Công nghệ |
|---|---|
| Framework | React Native 0.88, Expo SDK 58, React Native Web |
| Ngôn ngữ | TypeScript 6.0 |
| Điều hướng | Expo Router |
| Giao diện | Tamagui 3.3, React Native SVG |
| Trạng thái và lưu cục bộ | Redux Toolkit 2.x, AsyncStorage |
| HTTP client | Axios 1.x |
| Backend | Supabase Auth, PostgreSQL, REST API, Edge Functions |
| AI | Google Gemini 3.5 Flash-Lite |

---

## 📱 Màn hình (10 màn hình nghiệp vụ)

```
(auth) Stack
├── login.tsx          — Đăng nhập
├── register.tsx       — Đăng ký
└── onboarding.tsx     — Nhập chỉ số + mục tiêu (2 bước)

(tabs) Bottom Navigation
├── dashboard.tsx      — 🏠 Dashboard (tiến độ hôm nay)
├── schedule.tsx       — 🗓️  Thực đơn theo tuần và ngày
├── foods.tsx          — 🍜 Khám phá & tìm kiếm món
└── ai-chat.tsx        — 🤖 Trợ lý AI

Standalone Screens
├── food/[id].tsx      — Chi tiết món ăn & công thức
├── profile.tsx        — Hồ sơ và bản sao thực đơn đã lưu
└── analytics.tsx      — Biểu đồ thống kê Ngày và Tuần
```

---

## 🗃️ Database Schema (Supabase)

```
profiles            — Hồ sơ, mục tiêu và chỉ số dinh dưỡng theo tài khoản
foods               — Kho món Việt, khẩu phần, dinh dưỡng và công thức
food_meal_slots     — Các buổi phù hợp với từng món
meal_templates      — Các tổ hợp món cho từng loại bữa
meal_template_items — Món bắt buộc và tùy chọn của từng tổ hợp
meal_notebooks      — Lịch đang áp dụng, mốc bắt đầu, món đã lưu và bản sao thực đơn
```

Kho món dùng chung. Chính sách Row Level Security giới hạn quyền đọc và sửa hồ sơ, lịch và mục đã lưu theo tài khoản. Khi lưu lịch, app kiểm tra phiên bản bản ghi để tránh ghi đè thay đổi từ thiết bị khác.

---

## 🏗️ Kiến trúc

- **Giao diện** trong `src/app/` và `src/components/` sử dụng Expo Router, Tamagui và React Native.
- **Trạng thái và nghiệp vụ** trong `src/store/` và `src/utils/` quản lý phiên, sinh lịch, tính BMR/TDEE và tính các mốc tiến độ.
- **Truy cập dữ liệu** trong `src/services/` dùng Supabase Auth và Axios để đọc kho món, đồng bộ hồ sơ và thực đơn, gọi Edge Function.
- **Trợ lý AI** gửi câu hỏi, vài tin nhắn gần nhất và tóm tắt lịch hôm nay tới `nutrition-chat`. Function xác minh phiên đăng nhập, đọc kho món và gọi Gemini bằng secret phía server. Nếu Gemini gặp lỗi, app gợi ý từ kho món và hiển thị rõ nguồn trả lời.

---

## 📂 Cấu trúc thư mục

```text
smartfood-app/
├── src/
│   ├── app/
│   │   ├── (auth)/                # Đăng nhập, đăng ký, nhập hồ sơ và mục tiêu
│   │   ├── (tabs)/                # Hôm nay, Thực đơn, Kho món, Trợ lý
│   │   ├── food/[id].tsx          # Chi tiết món
│   │   ├── profile.tsx            # Hồ sơ và bản sao thực đơn
│   │   └── analytics.tsx          # Thống kê Ngày và Tuần
│   ├── components/                # Giao diện dùng chung, bộ chọn và trình chỉnh bữa
│   ├── services/                  # Auth, Axios, hồ sơ, kho món, đồng bộ và chat
│   │   ├── notebookService.ts     # Đọc và ghi dữ liệu thực đơn cá nhân
│   │   └── nutritionChatService.ts # Gọi Edge Function từ app
│   ├── store/                     # Redux Toolkit và dữ liệu phiên
│   ├── types/                     # Kiểu dữ liệu TypeScript
│   └── utils/                     # Ghép bữa, tính dinh dưỡng và tiến độ
├── supabase/functions/
│   └── nutrition-chat/index.ts    # Tra cứu kho món và gọi Gemini
├── assets/                        # Ảnh và tài nguyên giao diện
├── .env.example                   # Mẫu cấu hình Supabase cho app
└── PROJECT_PLAN.md                # Kế hoạch và phân công
```

---

## ⚙️ Hướng dẫn Cài đặt & Chạy

### 1. Chuẩn bị repo

Dùng Node.js 22.13+ trên nhánh 22 hoặc Node.js 24.3+ trên nhánh 24. Expo CLI đi kèm project.

```bash
git clone https://github.com/namson205/smart-food-app.git
cd smart-food-app
npm ci
```

Nếu đã cài dependencies và `package-lock.json` chưa đổi, chạy ngay bước khởi động.

### 2. Kết nối Supabase

Với nhóm đang dùng project **SmartFood**, dùng cùng **Project URL** và **Publishable key** trong mục **Connect** của Supabase. Tạo `.env.local` ở thư mục gốc theo [.env.example](.env.example):

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
```

Git bỏ qua `.env.local`. Dùng project Supabase chung đã có kho món, quy tắc ghép bữa và bảng `meal_notebooks`. Nếu triển khai backend riêng, cần chuẩn bị các bảng và quyền truy cập trong mục Database Schema.

Chatbot cần Edge Function `nutrition-chat` đã deploy. Trong **Supabase → Edge Functions → Secrets**, lưu `GEMINI_API_KEY` và đặt `GEMINI_MODEL` là `gemini-3.5-flash-lite`.

### 3. Chạy Web và Android từ cùng một terminal

```bash
npm start
```

- **Web:** Nhấn `w` để mở địa chỉ localhost mà Expo hiển thị.
- **Android:** Trên cùng mạng Wi-Fi có kết nối LAN, mở **Expo Go tương thích SDK 58** rồi quét QR trong terminal.
- **Mạng chặn LAN hoặc điện thoại dùng 4G/5G:** Dừng server bằng `Ctrl+C`, chạy lệnh dưới đây, rồi nhấn `w` cho Web và quét **QR mới** cho Android.

```bash
npx expo start --tunnel ngrok
```

Giữ terminal mở trong lúc demo. Nếu Metro vẫn dùng cache cũ sau khi đổi cấu hình hoặc route, có thể thêm `--clear` vào lệnh khởi động. Sau khi đổi `.env.local`, tải lại app để nhận giá trị mới.

**Chạy thử trên lớp**

1. Đăng ký hoặc đăng nhập. Lần đầu, nhập hồ sơ, chọn mục tiêu và ngày bắt đầu, rồi bấm **Hoàn tất và tạo thực đơn**.
2. Mở **Thực đơn**, chọn tuần và ngày, rồi thử đổi món hoặc chỉnh khẩu phần. Ngày ngoài kế hoạch được làm mờ. Tuần đầu và tuần cuối chỉ hiện các bữa thuộc kế hoạch.
3. Vào **Hôm nay → Xem thống kê** để xem kcal theo lịch và tỷ lệ dinh dưỡng. Mở **Kho món → Đã lưu** để xem món đã lưu, hoặc **Hồ sơ** để mở bản sao thực đơn.
4. Vào **Trợ lý**, hỏi “Trong kho có món nào khoảng 400 kcal mỗi khẩu phần?” và bấm thử thẻ món được gợi ý.

Khi đăng nhập trên thiết bị khác, app tải lịch đang áp dụng, ngày bắt đầu và các mục đã lưu từ Supabase. Redux Toolkit giữ dữ liệu trong phiên, còn AsyncStorage giữ bản sao theo tài khoản.

### 4. Kiểm tra trước khi demo

```bash
npm run lint
npx tsc --noEmit
```

Các route nằm ở `src/app/`. App cho phép xoay dọc/ngang. Khi thêm màn hình Tamagui, kiểm tra layout trên Web, điện thoại xoay ngang và tablet. Với API riêng của thiết bị, dùng phương án tương thích Web. Cài thư viện bằng `npx expo install <tên-gói>` và kiểm tra gói native có trong Expo Go của SDK 58. Nếu gói cần native module ngoài Expo Go, dùng development build.

---

## 🧮 Công thức Dinh dưỡng

### BMR — Mifflin-St Jeor
```
Nam: BMR = (10 × kg) + (6.25 × cm) - (5 × tuổi) + 5
Nữ: BMR = (10 × kg) + (6.25 × cm) - (5 × tuổi) - 161
```

### TDEE
```
TDEE = BMR × Hệ số vận động
  1.2   → Ít vận động
  1.375 → Nhẹ (1-3 ngày/tuần)
  1.55  → Trung bình (3-5 ngày/tuần)
  1.725 → Nhiều (6-7 ngày/tuần)
  1.9   → Rất nhiều (vận động viên)
```

### Mục tiêu calo & cảnh báo
```
Chênh lệch kcal/ngày = làm tròn((thay đổi kg × 7.700) / (số tuần × 7))
Kcal mục tiêu/ngày = làm tròn(TDEE + chênh lệch kcal/ngày)
Cảnh báo khi độ lớn chênh lệch vượt 1.000 kcal/ngày
```

Mức thay đổi cân nặng nhập vào công thức mang dấu âm khi giảm, dương khi tăng và bằng 0 khi duy trì. Hệ số 7.700 kcal/kg dùng để ước tính mục tiêu.

### Mốc theo dõi thực đơn

| Buổi | Bắt đầu | Tính mốc tiến độ | Tỷ lệ kcal mục tiêu |
|---|---|---|---:|
| Sáng | 06:00 | 07:00 | 25% |
| Trưa | 10:00 | 11:00 | 35% |
| Xế | 14:00 | 15:00 | 10% |
| Tối | 18:00 | 19:00 | 30% |

Ba vòng phản ánh thời gian đã qua theo kế hoạch. Số kcal trên màn Hôm nay và Thống kê là ước tính theo thực đơn dự kiến.

---

## 👥 Thành viên nhóm & Phân công

| Thành viên | MSSV | Phân công |
|-----------|------|-----------|
| Thành viên A | _(bổ sung)_ | Core logic: types, services, store, utils, DB |
| Thành viên B | _(bổ sung)_ | UI: toàn bộ màn hình & components |

---

## 📄 License

MIT License — Dự án học thuật, môn **Lập trình Di động**.

---

<div align="center">
  Made with ❤️ by SmartFood Team · 2026
</div>
