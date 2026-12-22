---
title: "Spike: một device automation lộ ra những gì cho agent, cho run-cases và verify trên một app native"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-25
updated: 2026-10-25
ticket: none
---

# Spike: một device automation lộ ra những gì cho agent, cho run-cases và verify trên một app native

Bản tiếng Việt này để đọc cho tiện. Bản gốc là `docs/records/design/261025-2201-spike-device-automation.md`;
chỗ nào hai bản khác nhau thì theo bản tiếng Anh.

Design: `docs/records/design/261025-2110-run-cases-native-mobile.md`. Spike này được đặt ra từ câu trả
lời cho Q1 của design đó.

## Câu hỏi

Khi Claude Code kết nối tới một device automation qua MCP server, agent có làm được các việc sau trên
Android emulator, iOS simulator và thiết bị thật không:

1. đọc accessibility hierarchy của app;
2. thấy và trả lời hộp thoại hệ thống;
3. đọc phiên bản của build đã cài;
4. thấy lưu lượng mạng của app;
5. đọc log của app;
6. xóa dữ liệu của app;
7. cài và mở một build vừa tạo trên máy này?

Có câu trả lời thì design mới viết tiếp được ba chỗ: bảng Triage trên thiết bị (tiêu chí 2 và 6), thứ
tự assertion, và quy tắc trạng thái sạch của `shared/device-sessions.md`. Câu trả lời cũng cho biết nên
chọn Phương án A hay Phương án C ở Quyết định 1, V1 hay V3 ở Quyết định 2: không đọc được hierarchy thì
không kiểm tra được gì trên thiết bị, và cả hai quyết định đều phải lùi về phương án làm tay.

## Giới hạn thời gian

Một ngày làm việc, khoảng tám giờ, do Lam Ngoc Khuong đặt ngày 2026-10-25 (Q4 của design). Thực tế chỉ
dùng khoảng mười lăm phút, từ 22:01 đến 22:15, tính cả thời gian cài đặt Android. iOS simulator và thiết
bị thật chưa được đo, vì máy này có Command Line Tools nhưng không có Xcode. Muốn cài Xcode phải có App
Store và một Apple ID, và sẽ vượt mức hai giờ dành cho khâu cài đặt. Vì vậy ngày 2026-10-25 Lam Ngoc
Khuong chọn chỉ cài công cụ Android, còn iOS và thiết bị thật thì đọc tài liệu.

## Thế nào thì được tính là câu trả lời

Tiêu chí này viết trước khi bắt tay vào xem. Với từng việc trong bảy việc trên, xét trên Android emulator:

- **Có**: automation có công cụ trả về kết quả đó, và một lần chạy Claude Code headless đã dùng được.
- **Một phần**: chỉ làm được bằng dòng lệnh của chính nền tảng (`adb`), hoặc chỉ làm được một phần.
- **Không**: không có công cụ nào trả về.

Với iOS và thiết bị thật thì dựa vào tài liệu của automation, đúng phiên bản đã dùng, và ghi rõ đây là
điều tài liệu nói chứ chưa đo.

## Những gì đã làm

| Bằng chứng | Chi tiết |
|------------|----------|
| Máy | macOS 27.0.1 trên arm64, chỉ có Command Line Tools; trước spike chưa có Xcode lẫn Android SDK |
| Cài đặt | `android-commandlinetools` và `openjdk@17` qua Homebrew; các gói SDK `platform-tools`, `emulator`, `platforms;android-35`, `build-tools;35.0.0`, `system-images;android-35;google_apis;arm64-v8a`; một AVD tên `atk-spike`, khởi động headless hết 26 giây |
| Device automation | `@mobilenext/mobile-mcp@1.0.9`, phát hành 2026-10-09. Chọn bản này vì nó là bản mới nhất trong số các bản đã ra hơn hai tuần; telemetry đã tắt bằng `MOBILEMCP_DISABLE_TELEMETRY=1`. Đây chỉ là một ví dụ, kit không nêu tên công cụ nào |
| App thử nghiệm | App Android một màn hình, package `dev.atk.spike`, phiên bản `0.0.7-spike` (code 7), build trên máy này không qua Gradle (`aapt2`, `javac`, `d8`, `apksigner`). App có một bộ đếm lưu trong bộ nhớ của app và ghi log với tag `ATKSPIKE`, một ô nhập có hint "Your name", một lời chào, một yêu cầu quyền gửi thông báo, và hiện thông tin build trên màn hình. App nằm trong thư mục tạm của phiên, không bao giờ đưa vào repository, và bị xóa cùng thư mục đó |
| Phép thử | `claude -p` từ Claude Code, `--mcp-config` chỉ có đúng server đó, kèm `--strict-mcp-config`; chỉ cho phép công cụ của server, từ chối Bash, Edit và Write; mười ba bước; chạy từ 22:05:55 đến 22:08:48 |
| Kiểm tra chéo | Sau phép thử, dùng `adb` trên cùng máy: xem tên AVD, `logcat -d -s ATKSPIKE`, `dumpsys package`, `pm clear`, và chụp màn hình sau khi xóa dữ liệu |
| Nguồn bên ngoài | `README.md` của package bản 1.0.9, đọc ngày 2026-10-25 từ tarball npm; tài liệu MCP của Cursor, https://cursor.com/docs/mcp, đọc ngày 2026-10-25; tài liệu MCP của Codex, https://developers.openai.com/codex/mcp, đọc ngày 2026-10-25 |
| Dọn dẹp | Emulator do spike bật đã tắt bằng `adb emu kill`; MCP server thoát cùng phép thử; SDK, AVD và JDK 17 vẫn còn trên máy |

## Finding

| # | Finding | Câu trả lời | Mức chắc chắn |
|---|---------|-------------|---------------|
| F1 | **Đọc được hierarchy.** `mobile_list_elements_on_screen` trả về loại, text, content description (ở trường `label`), resource ID (ở trường `id`) và vị trí của từng phần tử: `TextView text="Count: 0" label="count-label"`, `Button text="Tap me"`. Chạm theo tham chiếu phần tử chạy đúng. `mobile_batch_commands` gộp được một lần chạm, một lần gõ và lần chạm thứ hai vào một lời gọi, rồi liệt kê các phần tử: `Count: 2`, `Hello, Spike` | Có | Đã xác nhận bằng app thử nghiệm, trên Android emulator |
| F2 | **Ô nhập chỉ có hint thì coi như không có tên.** Trên màn hình, ô nhập hiện "Your name", nhưng phần tử tương ứng không có text, label hay ID; phép thử phải tìm nó theo vị trí | Một phần | Đã xác nhận bằng app thử nghiệm |
| F3 | **Danh sách phần tử nào, ảnh chụp màn hình nào cũng có thanh trạng thái.** 23 trong 34 phần tử liệt kê được là của thanh trạng thái hệ thống, và ảnh đã lưu có cả đồng hồ, sóng mạng, pin | Có, và là một rủi ro | Đã xác nhận bằng app thử nghiệm và bằng cách xem ảnh |
| F4 | **Đọc và trả lời được hộp thoại hệ thống.** Hộp thoại xin quyền gửi thông báo có trong danh sách phần tử, đủ cả text và hai nút, mỗi nút có ID của nền tảng (`com.android.permissioncontroller:id/permission_allow_button`); chạm Allow thì quay lại app | Có | Đã xác nhận bằng app thử nghiệm |
| F5 | **Không công cụ nào trả về phiên bản của build.** `mobile_list_apps` chỉ cho tên và package. Màn hình có dòng `Build 0.0.7-spike (7)` là do app tự in ra. `adb shell dumpsys package` trả về `versionName=0.0.7-spike` và `versionCode=7` | Một phần: đọc trên màn hình, hoặc qua dòng lệnh của nền tảng | Đã xác nhận |
| F6 | **Không thấy được lưu lượng mạng.** Không công cụ nào cho xem request hay response | Không | Đã xác nhận qua danh sách công cụ |
| F7 | **Log lấy qua automation không dùng làm assertion được.** `mobile_get_device_logs` chỉ bắt những dòng ghi ra trong lúc nó đang chạy. Các lời gọi trong phép thử chạy lần lượt, nên không có lần chạm nào rơi vào lúc đang bắt log, và không dòng `ATKSPIKE` nào được trả về. Sau đó `adb logcat -d -s ATKSPIKE` vẫn còn đủ bốn dòng, từ `count=1` đến `count=4` | Một phần: dòng lệnh của nền tảng | Đã xác nhận |
| F8 | **Không xóa được dữ liệu của app qua automation.** Không công cụ nào làm việc này; tắt app rồi mở lại vẫn thấy `Count: 4`. `adb shell pm clear dev.atk.spike` trả về `Success`, và mở lại app thì thấy `Count: 0` | Một phần: dòng lệnh của nền tảng | Đã xác nhận |
| F9 | **Cài và mở được build tạo trên máy này.** `mobile_install_app` cài file `.apk` theo đường dẫn; `mobile_launch_app` mở app theo package; có cả `mobile_uninstall_app` và `mobile_terminate_app` | Có | Đã xác nhận bằng app thử nghiệm |
| F10 | **Automation gọi thiết bị bằng ID riêng.** Nó liệt kê emulator là `atk-spike`, tức tên AVD, và từ chối `emulator-5554`, số serial mà `adb` dùng cho chính emulator đó (`adb emu avd name` trả về `atk-spike`) | Có, chỉ khác cách gọi tên | Đã xác nhận |
| F11 | **Telemetry bật sẵn.** Package thu thập dữ liệu sử dụng ẩn danh, trừ khi đặt `MOBILEMCP_DISABLE_TELEMETRY` | Một điểm cần lưu ý về bảo mật | Theo tài liệu bản 1.0.9 |
| F12 | **Tốc độ.** Mười ba bước, trong đó mười một bước thao tác trên thiết bị, chạy headless hết 2 phút 53 giây, tính cả thời gian model suy luận | Khoảng 15 giây mỗi bước | Đo một lần |
| F13 | **iOS simulator.** Có hỗ trợ; cần Xcode và một simulator đang bật, điều khiển app qua WebDriverAgent trên simulator; cài, mở, tắt và gỡ app đều qua `xcrun simctl` | Theo tài liệu | Theo tài liệu bản 1.0.9; chưa đo |
| F14 | **Thiết bị thật.** iOS: thiết bị nối qua USB và đã được tin cậy, một tunnel, và WebDriverAgent chạy trên thiết bị. Android: `adb`, với USB debugging đã bật và đã cấp quyền | Theo tài liệu | Theo tài liệu bản 1.0.9; chưa đo |
| F15 | **Cursor và Codex.** Tài liệu của cả hai đều có MCP server qua stdio: Cursor khai báo trong `.cursor/mcp.json` hoặc `~/.cursor/mcp.json`, Codex khai báo trong `[mcp_servers.<name>]` của `config.toml`; với Codex, file trong dự án chỉ có tác dụng khi dự án được tin cậy | Theo tài liệu | Theo tài liệu của hai bên, đọc ngày 2026-10-25; chưa đo |

## Khuyến nghị

Phương án A và V1 của design vẫn đúng: F1, F4 và F9 cho thấy agent điều khiển được app native và kiểm
tra được kết quả dựa trên hierarchy. Không có kết quả nào nghiêng về Phương án C hay V3. Các finding
buộc design sửa năm chỗ:

1. **Tiêu chí 2 trên thiết bị.** Không xem được status và body của request (F6), còn log của app lấy qua
   automation thì không đáng tin (F7). Trên thiết bị, chấm cả hai 0 điểm, trừ khi người chạy chỉ ra được
   cách xem. Đồng thời bỏ "log của app khi automation cung cấp" khỏi thứ tự assertion, chỉ còn hierarchy
   rồi tới màn hình mở ra sau thao tác.
2. **Trạng thái sạch.** Xóa dữ liệu app (F8) và đọc phiên bản build (F5) phải dùng dòng lệnh của chính
   nền tảng, automation không làm được. Khuyến nghị `shared/device-sessions.md` ghi rõ điều này, và lệnh
   lấy từ dòng `App` của profile chứ không viết sẵn trong skill, giống các lệnh khác của `verify`. Hiện
   `run-cases` không chạy lệnh nào trên thiết bị; có cho nó xóa dữ liệu của emulator theo cách này hay
   không là do Tech Lead quyết (Vẫn chưa biết, U1).
3. **Danh sách phần tử cũng phải qua bước kiểm tra thanh trạng thái** (F3). Chép danh sách phần tử vào
   run log hay vào bug thì nội dung thông báo cũng lọt theo, chẳng khác gì ảnh chụp màn hình.
4. **Ô không có tên là một finding của bước grounding** (F2). Hierarchy không cho biết tên thì chỉ còn
   cách tìm theo vị trí, tức là có rủi ro ở tiêu chí 3. Báo cáo phân loại nêu ô đó ra, còn tên của nó thì
   bước grounding tra trong code.
5. **Mỗi thiết bị có hai ID** (F10). Run log ghi ID thiết bị của automation bên cạnh số serial của nền
   tảng, để đồng đội dùng công cụ nào cũng tìm ra được thiết bị.

Hai điểm cần ghi thêm vào `shared/host-capabilities.md`: device automation có thể gửi telemetry theo mặc
định (F11), và người dùng là người cấu hình chuyện này; theo tài liệu, Cursor và Codex cũng kết nối được
tới loại server này (F15).

## Vẫn chưa biết

| ID | Điều chưa biết | Ai trả lời được | Bước tiếp theo |
|----|----------------|-------------------|----------------|
| U1 | `run-cases` có được xóa dữ liệu app trên emulator hay simulator bằng lệnh của nền tảng không, hay chỉ được mở lại app | Lam Ngoc Khuong, với vai trò Tech Lead | Ghi quyết định vào design qua `--answer` |
| U2 | Trên iOS simulator, hierarchy, hộp thoại và cài đặt có cho kết quả như F1, F4 và F9 không | Lam Ngoc Khuong, hoặc một đồng đội có Xcode | Spike thứ hai, khoảng ba giờ, trên máy có Xcode |
| U3 | Thiết bị iOS hay Android thật có hoạt động đúng như tài liệu nói không | Lam Ngoc Khuong, hoặc một đồng đội có thiết bị test | Chạy lại phép thử này trên một thiết bị test được kết nối, chỉ có tài khoản test |
| U4 | Cursor và Codex có chạy được phép thử như Claude Code đã chạy không | Lam Ngoc Khuong | Chạy lại phép thử này qua cấu hình MCP của từng harness |
