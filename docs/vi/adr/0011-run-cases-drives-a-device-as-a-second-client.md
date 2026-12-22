---
title: "ADR 0011: atk:run-cases và atk:verify điều khiển thiết bị như client thứ hai"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-25
updated: 2026-10-25
ticket: none
---

# ADR 0011: atk:run-cases và atk:verify điều khiển thiết bị như client thứ hai

Design: `docs/records/design/261025-2110-run-cases-native-mobile.md`

## Bối cảnh

`atk:run-cases` chỉ chạy các test case đã duyệt bằng công cụ tự động hóa trình duyệt của harness. Ở
bước phân loại, case nào cần thiết bị đều bị 0 điểm ở tiêu chí 6 và buộc phải là `MANUAL`. Vì vậy
team test app native iOS hay Android không có lần chạy tự động nào, và phải chuyển toàn bộ case sang
`atk:qa --record`. `atk:verify` chạy local stack và thử thay đổi qua request hoặc trình duyệt, nên
thay đổi ở app native chỉ được kiểm chứng ở phía backend. `shared/host-capabilities.md` quy định tự
động hóa trình duyệt là khả năng duy nhất mà thiếu thì skill phải dừng, còn `CLAUDE.md` chỉ cho
`verify` và `orchestrate` quản lý tiến trình. Các artifact QA thì vốn đã có chỗ ghi thiết bị: mục
Compatibility của test plan, cột `Environment` của bảng case và phần đầu của run record.

Khi review, Tech Lead đưa thêm `atk:verify` vào phạm vi, chọn hỗ trợ thiết bị thật ngay từ phiên bản
đầu, yêu cầu thêm cột `Platform` vào mẫu case, và yêu cầu làm một spike có giới hạn thời gian trước
khi viết code.

## Quyết định

- Mỗi lần chạy, `atk:run-cases` và `atk:verify` chỉ dùng một client: `browser`, là mặc định, hoặc
  `device` (simulator, emulator hay thiết bị thật). Không thêm skill mới.
- `shared/host-capabilities.md` có thêm mục Device automation, gọi khả năng này theo việc nó làm và
  chỉ xác định công cụ cụ thể lúc dùng. Ngoại lệ phải dừng vẫn chỉ có một, và chỉ áp dụng cho một
  skill: `atk:run-cases` cần công cụ tự động hóa đúng với client của mình, thiếu thì dừng sau câu
  hỏi về phạm vi và chuyển phạm vi đó sang `atk:qa --record`. `atk:verify` thì xử lý như thường lệ
  khi thiếu: vẫn chạy phần còn lại và báo là app chưa được thử.
- Những gì cả hai skill làm trên thiết bị nằm trong một file shared mới,
  `shared/device-sessions.md`: phiên app, trạng thái sạch, thứ tự assertion, quy tắc cho thiết bị
  thật, và bước kiểm tra thanh trạng thái trên ảnh chụp màn hình.
- Với `run-cases`, người chạy chuẩn bị sẵn thiết bị đang bật và đã cài bản build. Lần chạy không bao
  giờ khởi động thiết bị, cài app hay xóa trắng thiết bị, và không để lại tiến trình nào sống lâu
  hơn một bước. Với `verify`, vốn đã biết quản lý tiến trình, lần chạy tự build thay đổi, cài lên
  thiết bị, khởi động simulator hay emulator nếu chưa có, và chỉ tắt những gì chính nó đã bật. Cả
  hai không bao giờ xóa trắng thiết bị thật, và `verify` chỉ cài lên thiết bị thật khi người chạy
  đồng ý.
- Với `run-cases`, đích vẫn là dòng môi trường backend: thiết bị nằm trên máy này không vì thế mà
  thành đích local, và bản build trỏ tới backend production, local hay một dòng khác thì bị từ chối.
  Với `verify`, backend của bản build phải là chính máy này.
- Mục Verify của profile có thêm dòng `App` tùy chọn, do `atk:init` dò ra. Mẫu case có thêm cột
  `Platform` tùy chọn; case dành cho nền tảng khác thì bỏ qua, không chấm điểm.
- Tiêu chí 2 và 6 của bước phân loại được viết riêng cho từng client. Cấu trúc record không đổi.
- Trước khi viết code, chạy một spike có giới hạn thời gian trên Claude Code, rồi dựa vào kết quả để
  sửa bảng phân loại và thứ tự assertion.
- Công cụ tự động hóa thiết bị không xóa dữ liệu app. Vì vậy trên emulator hay simulator, cả hai
  skill xóa bằng lệnh ghi ở dòng `App` của profile, trên đúng thiết bị người chạy đã xác nhận, và
  không bao giờ làm vậy trên thiết bị thật.
- Trên thiết bị, assertion đọc cây accessibility hoặc màn hình vừa mở tới, không bao giờ đọc log của
  app hay một request. Phiên bản của bản build lấy từ màn hình, không có thì lấy bằng lệnh xem phiên
  bản trong profile, sau cùng mới hỏi người chạy. Danh sách phần tử chép vào record phải bỏ các phần
  tử của thanh trạng thái. Trường nào cây accessibility không gọi được tên thì ghi thành một finding
  của bước phân loại. Lần chạy ghi ID thiết bị do công cụ tự động hóa cấp cạnh số serial của nền
  tảng.
- Phiên bản đầu hỗ trợ Android, trên emulator hoặc thiết bị thật, và đo trên Claude Code. iOS hoãn
  sang issue #155, còn phần đo trên Cursor và Codex hoãn sang issue #156.

## Hệ quả

- Case trên thiết bị mà quan sát được qua cây accessibility có thể là `AUTO` hoặc `SEMI-*`, và
  `verify` thử được thay đổi của app native với local stack.
- Các quy tắc về production, local, khóa tài khoản, dọn dẹp và ảnh chụp màn hình chỉ có một bản cho
  cả hai client. Quy tắc về thiết bị cũng chỉ có một bản cho cả hai skill.
- Lần chạy bằng trình duyệt, lần chạy `verify` không có dòng `App`, và file case không có cột
  `Platform` đều không đổi.
- Với `run-cases`, người chạy tự chuẩn bị thiết bị và bản build, nên có thể dùng nhầm bản build cũ.
  Bước đối chiếu bản build với cấu hình của repository, hoặc lời xác nhận của người chạy, sẽ phát
  hiện ra.
- Có thiết bị thật thì phải có quy tắc không xóa dữ liệu, và ảnh chụp màn hình nào cũng có rủi ro từ
  thanh trạng thái.
- Chạy trên thiết bị chậm hơn, và riêng phần build với khởi động của `verify` có thể mất vài phút.
  Với cùng các mức giới hạn, mỗi phiên sẽ phải hoãn lại nhiều case hơn.
- `plugins/atk/shared/` tăng lên hai mươi hai file.
- Spike đã chạy ngày 2026-10-25, trong đúng giới hạn một ngày, và chỉ trên một Android emulator.
- `run-cases` giờ có chạy một lệnh trên thiết bị, là lệnh xóa dữ liệu trong profile. Profile ghi sai
  lệnh thì có thể xóa nhầm app; lệnh này là của team và được review cùng profile.
- Team test app iOS chưa có client thiết bị cho tới khi issue #155 hoàn thành.

## Phương án đã loại

- **Làm skill mới, `atk:run-mobile-cases`.** Đây là phản xạ đầu tiên, vì chạy trên mobile có vẻ là
  một việc khác. Loại vì các quy tắc về đích, khóa tài khoản, dọn dẹp và ảnh chụp màn hình sẽ có hai
  bản, sửa một chỗ phải sửa cả chỗ kia. Ngoài ra còn tốn mười hai nhóm file cho một skill mới, trong
  khi skill đó đọc cùng file case và ghi cùng loại record.
- **Giữ các case trên thiết bị là thủ công và cải thiện bước bàn giao.** Rẻ nhất và an toàn nhất,
  nhưng không đáp ứng được phần nào của yêu cầu. Harness không có công cụ tự động hóa thiết bị thì
  vẫn chạy theo cách này.
- **Cho `run-cases` khởi động simulator hay emulator và cài bản build.** Loại vì `atk:run-cases` sẽ
  thành skill thứ ba phải quản lý tiến trình, lại cần đường dẫn SDK, chữ ký số và file build mà
  không profile nào ghi.
- **Cho `verify` chuyển app sang `run-cases`.** Loại vì `run-cases` từ chối local stack, nên phải có
  bản build đã deploy của một thay đổi chưa merge, trong khi `verify` sinh ra chính là để lấp khoảng
  trống này.
- **Cho `verify` chỉ kiểm tra backend, còn app để người kiểm tra.** Đây là hành vi hiện nay, không
  đáp ứng phần nào của yêu cầu khi review.
- **Viết quy tắc về thiết bị vào phần tham chiếu của từng skill.** Loại vì một quy tắc sẽ nằm ở hai
  nơi, trái với mục đích của lớp shared.
