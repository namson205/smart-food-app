<div align="center">

# 🥗 foodemon

**Ứng dụng Tư vấn Dinh dưỡng, Lập Lịch Trình Ăn Uống & Theo Dõi Calo Khoa Học**

[![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=white)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![TamaGUI](https://img.shields.io/badge/TamaGUI-3.3-FF6B6B)](https://tamagui.dev)
[![Supabase](https://img.shields.io/badge/Supabase-REST%20API-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Redux](https://img.shields.io/badge/Redux%20Toolkit-2.x-764ABC?logo=redux&logoColor=white)](https://redux-toolkit.js.org)

<img src="assets/icon.png" alt="foodemon Logo" width="120" height="120" style="border-radius: 24px;" />

> *"Ăn đúng cách — Sống khỏe mỗi ngày"*

</div>

---

## 📖 Giới thiệu

**foodemon** giúp người dùng đặt mục tiêu cân nặng, lập thực đơn từ kho món Việt và theo dõi tiến độ của kế hoạch. Ứng dụng chạy trên Android và Web, đồng bộ thực đơn giữa các thiết bị và dùng Gemini để trả lời câu hỏi dựa trên kho món và lịch hôm nay.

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
| Build Android | Expo EAS Build, Internal Distribution |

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

## 📂 Cấu trúc dự án

```text
smart-food-app/
├── assets/
│   ├── android-icon-background.png            # Ảnh nền biểu tượng Android có sẵn trong repo.
│   ├── android-icon-foreground.png            # Lớp hình chính của biểu tượng Android.
│   ├── android-icon-monochrome.png            # Lớp đơn sắc cho biểu tượng Android theo hệ thống.
│   ├── bun-thit-nuong.jpg                     # Ảnh minh họa trong phần tổng quan thực đơn.
│   ├── favicon.png                            # Biểu tượng tab trình duyệt.
│   ├── foodemon-logo.png                      # Logo thương hiệu trong giao diện.
│   ├── icon.png                               # Biểu tượng chính cấu hình cho ứng dụng Expo.
│   └── splash-icon.png                        # Ảnh splash có sẵn trong bộ tài nguyên.
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login.tsx                      # Form đăng nhập bằng email và mật khẩu.
│   │   │   ├── onboarding.tsx                 # Nhập hồ sơ, mục tiêu và ngày bắt đầu.
│   │   │   └── register.tsx                   # Form tạo tài khoản.
│   │   ├── (tabs)/
│   │   │   ├── _layout.tsx                    # Điều hướng và giao diện thanh tab.
│   │   │   ├── ai-chat.tsx                    # Cửa sổ chat, ô nhập và thẻ gợi ý món.
│   │   │   ├── dashboard.tsx                  # Bữa hôm nay, tổng kcal và ba vòng tiến độ.
│   │   │   ├── foods.tsx                      # Kho món, tìm kiếm, bộ lọc và món đã lưu.
│   │   │   └── schedule.tsx                   # Chọn tuần, ngày và chỉnh thực đơn.
│   │   ├── food/
│   │   │   └── [id].tsx                       # Chi tiết món, công thức và thao tác chọn bữa.
│   │   ├── _layout.tsx                        # Layout gốc, theme, font và khởi tạo phiên.
│   │   ├── analytics.tsx                      # Biểu đồ kcal và dinh dưỡng theo ngày, tuần.
│   │   ├── index.tsx                          # Điều hướng từ trang vào theo phiên và hồ sơ.
│   │   └── profile.tsx                        # Hồ sơ, mục tiêu và thực đơn đã lưu.
│   ├── components/
│   │   ├── auth/
│   │   │   ├── AuthField.tsx                  # Ô nhập dùng chung trong form xác thực.
│   │   │   ├── AuthHeader.tsx                 # Logo và tiêu đề màn hình xác thực.
│   │   │   ├── AuthIcon.tsx                   # Biểu tượng SVG cho form xác thực.
│   │   │   └── AuthScreen.tsx                 # Bố cục dùng chung cho các màn xác thực.
│   │   ├── AppText.tsx                        # Component chữ dùng font của ứng dụng.
│   │   ├── FoodPhoto.tsx                      # Hiển thị ảnh món và hình thay thế khi cần.
│   │   ├── MealEditor.tsx                     # Thêm, đổi, bỏ món và chỉnh khẩu phần.
│   │   ├── PressFeedback.tsx                  # Hiệu ứng phản hồi khi nhấn.
│   │   ├── ProgressRing.tsx                   # Vẽ vòng tiến độ theo tỷ lệ mốc đã qua.
│   │   ├── ScheduleOverview.tsx               # Thẻ tổng quan thực đơn.
│   │   ├── StartDatePicker.tsx                # Bộ chọn ngày bắt đầu.
│   │   ├── WebStackTransition.tsx             # Hiệu ứng chuyển màn hình trên Web.
│   │   ├── WeekComboBox.tsx                   # Danh sách thả xuống để chọn tuần.
│   │   └── ui.tsx                             # Thành phần giao diện và bảng màu dùng chung.
│   ├── services/
│   │   ├── authService.ts                     # Tạo Supabase Auth client và xử lý đăng nhập, đăng ký, đăng xuất.
│   │   ├── axiosClient.ts                     # Cấu hình Axios cho các yêu cầu HTTP.
│   │   ├── catalogAssistant.ts                # Tìm và gợi ý món từ kho khi Gemini gặp lỗi.
│   │   ├── foodService.ts                     # Tải món, buổi phù hợp và quy tắc ghép bữa.
│   │   ├── geminiService.ts                   # Các hàm gọi Gemini cho gợi ý, hội thoại và sinh lịch.
│   │   ├── notebookService.ts                 # Đọc và ghi thực đơn cá nhân theo phiên bản bản ghi.
│   │   ├── nutritionChatService.ts            # Gửi câu hỏi và ngữ cảnh thực đơn tới Edge Function.
│   │   ├── profileService.ts                  # Đọc và lưu hồ sơ người dùng trên Supabase.
│   │   └── supabaseConfig.ts                  # Đọc URL và publishable key từ biến môi trường.
│   ├── store/
│   │   ├── auth.ts                            # Quản lý kho món và thực đơn theo tài khoản, đồng bộ cache.
│   │   ├── authSession.ts                     # Khôi phục và theo dõi phiên Supabase cùng hồ sơ.
│   │   ├── authSlice.ts                       # Redux slice lưu trạng thái phiên và hồ sơ.
│   │   └── index.ts                           # Cấu hình Redux store dành cho xác thực.
│   ├── types/
│   │   ├── auth.ts                            # Kiểu dữ liệu phiên, hồ sơ và lỗi xác thực.
│   │   └── models.ts                          # Kiểu dữ liệu món, bữa, thực đơn và hồ sơ.
│   └── utils/
│       ├── catalogMigration.ts                # Ghép lại món đã lưu với danh mục hiện tại.
│       ├── goalProgress.ts                    # Tính mốc đã qua và tiến độ theo kế hoạch.
│       ├── mealPlan.ts                        # Sinh và chuẩn hóa thực đơn, ghép món và tính kcal.
│       └── nutritionCalculator.ts             # Tính BMR, TDEE và mục tiêu kcal.
├── supabase/
│   └── functions/
│       └── nutrition-chat/
│           └── index.ts                       # Xác thực yêu cầu, đọc kho món và gọi Gemini từ server.
├── .env.example                               # Mẫu biến môi trường Supabase cho ứng dụng.
├── .gitignore                                 # Khai báo các file Git bỏ qua.
├── .npmrc                                     # Cấu hình npm khi cài dependencies.
├── AGENTS.md                                  # Quy ước phát triển dành cho agent.
├── App.tsx                                    # Component gốc của entry Expo dự phòng.
├── CONTRIBUTING.md                            # Quy trình cộng tác, commit, push và review.
├── LICENSE                                    # Giấy phép của dự án.
├── PROJECT_PLAN.md                            # Kế hoạch tính năng và phân công.
├── README.md                                  # Tổng quan, hướng dẫn chạy và build.
├── app.json                                   # Cấu hình Expo, biểu tượng, package Android và liên kết EAS.
├── eas.json                                   # Profile preview để tạo APK và phân phối nội bộ.
├── eslint.config.js                           # Quy tắc lint cho mã nguồn.
├── index.ts                                   # Đăng ký App.tsx cho entry dự phòng.
├── package-lock.json                          # Khóa phiên bản dependency dùng bởi npm ci.
├── package.json                               # Khai báo dependencies, scripts và entry Expo Router.
├── supabase_setup.sql                         # SQL khởi tạo Supabase và dữ liệu ban đầu.
└── tsconfig.json                              # Cấu hình trình biên dịch TypeScript.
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

---

## 📦 Build và phân phối APK Android

**Cài bản demo.** Mở link trên thiết bị Android, tải file APK rồi mở file để cài. Nếu trình duyệt trong ứng dụng nhắn tin báo lỗi, dán link vào Chrome hoặc chuyển trực tiếp file APK đã tải. [Tải APK Foodemon](https://expo.dev/artifacts/eas/lKG5_g9joJSyznfI3wS0Ta4ea-RD-8SS1feMwSy9KtE.apk) · [Xem bản build trên Expo](https://expo.dev/accounts/namson205/projects/foodemon/builds/840921a1-266b-4ef5-ae1e-29ea4b1d14ad)

**Tạo bản build mới**

1. Trong Expo Dashboard, mở dự án `@namson205/foodemon` → **Environment variables**. Kiểm tra môi trường `preview` có `EXPO_PUBLIC_SUPABASE_URL` và `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Gemini dùng secret của Edge Function trên Supabase.
2. Từ thư mục gốc, đăng nhập bằng tài khoản Expo có quyền build rồi chạy:

   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest build --platform android --profile preview
   ```

3. Khi terminal báo **Build finished**, mở trang build để tải APK hoặc lấy URL tại dòng **Application Archive URL**:

   ```bash
   npx eas-cli@latest build:view <build-id>
   ```

Profile `preview` trong [eas.json](eas.json) dùng **Internal Distribution** và xuất APK. Bản APK cài trực tiếp trên Android và dùng Supabase qua Internet. [Hướng dẫn Internal Distribution của Expo](https://docs.expo.dev/build/internal-distribution/)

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
| Trần Nam Sơn | 23651831 | Core logic: types, services, store, utils, DB |
| Lại Minh Quân | bổ sung | UI: toàn bộ màn hình & components |

---

## 📄 License

MIT License — Dự án học thuật, môn **Lập trình Di động**.

---

<div align="center">
  Made with ❤️ by foodemon Team · 2026
</div>
