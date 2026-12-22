---
title: "ADR 0013: atk:estimate chỉ đọc item đối chiếu một lần mỗi lần chạy, có giới hạn, và lưu một snapshot có ghi ngày"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-03
updated: 2026-11-03
ticket: none
---

# ADR 0013: atk:estimate chỉ đọc item đối chiếu một lần mỗi lần chạy, có giới hạn, và lưu một snapshot có ghi ngày

Design: `docs/records/design/261103-0629-estimate-comparables-read-once.md`

## Bối cảnh

Ở bước 2, `atk:estimate` tra tracker để tìm các item đã đóng giống với item đang ước lượng, nhưng
không có giới hạn nào về đọc bao nhiêu, đọc mấy lần, hay phải làm gì khi tracker không trả lời. Trên
GitHub, thời gian thực tế là một trường số của Project mà tìm kiếm issue không lọc được, nên mỗi lần
chạy phải lật hết các trang của Project, và cứ mỗi item cần ước lượng lại lật một lượt. Ngày
2026-11-03, maintainer báo rằng cách này tốn query, phải chờ lâu, và hỏng hẳn khi GitHub gặp sự cố
hoặc khi ước lượng nhiều task cùng lúc.

## Quyết định

- **Mỗi lần chạy đọc một lần.** Trước khi đối chiếu, bước 2 đọc tập item đã đóng đúng một lần, rồi
  so mọi item với tập đó.
- **Có giới hạn.** Chỉ đọc item đã đóng có ghi thời gian thực tế, chỉ lấy các trường cần cho việc
  đối chiếu, và để tracker lọc nếu tracker lọc được. Không cắt theo ngày: ngày đổi cách làm việc ghi
  trong override vẫn chỉ dùng để hạ độ tin cậy tối đa của một mẫu lúc đối chiếu (thay đổi khi
  review, R1 của design).
- **Snapshot có ghi ngày.** Tập item được lưu tại
  `<docs root>/derived/estimate/comparables-<tracker>-<project>.tsv`, mỗi cặp tracker và project một
  file. File này không vào git nhờ một file ignore chứa `*`, tạo sau khi qua ba bước kiểm tra vị trí
  giống như run trace. Tiêu đề và label được che theo quy tắc 9 và bỏ ký tự điều khiển. Mỗi lần cập
  nhật thay nguyên cả file, qua một file tạm đặt tên theo lần chạy. Lần chạy sau đọc những gì đã
  thay đổi kể từ ngày của snapshot, lùi thêm một ngày, cùng danh sách key đang khớp bộ lọc, rồi bỏ
  những item không còn trong đó; tracker không lọc được theo ngày cập nhật thì đọc lại toàn bộ. Chỉ
  khi nhận đủ mọi trang thì lần đọc mới được tính.
- **Chỉ dùng snapshot thay tracker khi có sự cố.** Tracker không kết nối được hoặc quá thời gian chờ
  thì lần chạy dùng snapshot, và bảng ước lượng ghi ngày của snapshot ở Appendix B và C. Gặp
  forbidden, not found hay phiên đăng nhập hết hạn thì không dùng snapshot, vì đó có thể là quyền
  truy cập đã bị thu hồi.

## Hệ quả

- Số lần gọi tracker để lấy item đối chiếu không còn tăng theo số item cần ước lượng.
- Có thêm một loại file derived, không bao giờ được stage. `shared/artifact-paths.md` và
  `docs/artifact-lifecycle.md` phải liệt kê và đếm thêm loại này.
- Nhìn vào là biết bản ước lượng làm từ snapshot cũ hơn bản làm từ tracker. Có chạy lại hay không là
  do người chấp nhận bản ước lượng quyết.
- Trên GitHub, `ProjectV2.items(query:)` lọc được theo trạng thái đóng, theo trường số (gọi bằng
  slug) và theo thời điểm cập nhật của item trong Project, đo ngày 2026-11-03. Gặp điều kiện lọc
  không nhận ra, nó trả về không item nào chứ không báo lỗi. Vì vậy nếu kết quả rỗng trong khi lọc
  riêng `is:closed` vẫn có item, thì đó là bộ lọc hỏng và không được bỏ item nào khỏi snapshot.
- Các lần chạy ở những working tree khác nhau có snapshot riêng, nên nơi nào cũng phải đọc toàn bộ
  một lần đầu.

## Phương án đã loại

- **Đọc riêng cho từng item, như hiện nay.** Chính là vấn đề được báo.
- **Để người dùng tự chỉ ra item đối chiếu.** Bớt được query nhưng tốn thời gian của người, và bỏ
  mất phần tìm kiếm vốn là lý do có bước này.
- **Chỉ đọc item đóng sau ngày đổi cách làm việc.** Ngày này chỉ hạ độ tin cậy mà một mẫu có thể
  đạt chứ không loại mẫu, nên cắt ngay lúc đọc sẽ mất những item mà bảng ước lượng vẫn dùng được ở
  mức dưới `HIGH`. Phần lớn dự án cũng không ghi ngày này, và nhờ có snapshot thì lần đọc toàn bộ
  chỉ tốn một lần. Ban đầu chọn cách này, đến khi review thì thay.
- **Kit tự chọn một khoảng thời gian gần đây cố định.** Không ai trong team chọn khoảng đó, và các
  mẫu nằm ngoài khoảng biến mất mà bảng ước lượng không nói lý do.
- **Không có snapshot.** Khi có sự cố thì vẫn bế tắc, và lần chạy nào cũng phải đọc toàn bộ.
- **Commit snapshot để cả team dùng chung.** Lần ước lượng nào cũng để lại một diff phải review, và
  bản cũ trên `main` trông vẫn như bản mới nhất với mọi người pull về.
