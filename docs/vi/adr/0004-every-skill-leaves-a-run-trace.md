---
title: "ADR 0004: skill atk nào cũng mặc định để lại run trace, và atk:tailor --feedback đọc được nhiều run trace"
status: SUPERSEDED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-11
updated: 2026-10-14
ticket: none
---

Bị thay thế ngày 2026-10-14 bởi `docs/adr/0005-run-trace-started-from-the-workflow.md`. ADR đó đổi cách một lần chạy bắt đầu ghi trace và cách giữ trace ngoài git; mọi quyết định khác ở đây vẫn còn hiệu lực.

# ADR 0004: skill atk nào cũng mặc định để lại run trace, và atk:tailor --feedback đọc được nhiều run trace

Design: `docs/records/design/261011-1626-run-trace.md`

## Bối cảnh

Từ một lần chạy có vấn đề, `atk:tailor --feedback` rút ra một override, một record gửi cho tác giả
skill, hoặc kết luận là không cần gì. Nhưng nó chỉ đọc được lần chạy trong phiên hiện tại. Lần chạy
trong subagent, trong CLI của agent khác hay trong phiên trước đều không để lại gì để đọc, mà
`atk:orchestrate` sẽ tạo ra nhiều lần chạy như vậy cùng lúc. Maintainer muốn có dữ liệu từ mọi lần
chạy, mặc định bật và có thể tắt theo từng dự án.

Ba skill đã có progress log, nhưng log đó chỉ ghi những gì cần để chạy tiếp, không ghi những gì cần
để phân tích. Tên "run log" thì `atk:run-cases` đã dùng cho log riêng của mình.

## Quyết định

- **Lần chạy nào cũng để lại run trace.** Đây là file dẫn xuất ở
  `<docs root>/derived/traces/<skill>/<run-id>.md`, mỗi dòng có dạng cố định và ghi một sự kiện quan
  sát được:
  - một bước đã chạy hoặc bị bỏ qua;
  - một câu hỏi, đã hỏi ai, và chờ bao lâu;
  - một giới hạn đã làm lần chạy dừng lại;
  - số lượng finding của review;
  - một chỗ người dùng báo là phải sửa lại;
  - lúc lần chạy kết thúc.
- **Quy tắc và định dạng nằm trong `shared/`.** Quy tắc là quy tắc 10 của
  `plugins/atk/shared/team-roles.md`. Định dạng, những gì không bao giờ được ghi, và giới hạn giữ
  hai mươi trace cho mỗi skill nằm trong file mới `plugins/atk/shared/run-trace.md`.
- **Mặc định bật.** Profile không có dòng này, hay dự án không có profile, đều coi là bật. Dòng
  `Run trace: off` trong `.atk/profile.md` tắt cho cả dự án. Không có cách tắt riêng cho từng lần
  chạy.
- **Không bao giờ được commit.** Trace được giữ ngoài git nhờ một bước kiểm tra bắt buộc. Kiểm tra
  không đạt thì lần chạy không ghi trace.
- **`atk:tailor --feedback` có thêm `--runs`.** Lệnh này đọc nhiều trace của một skill, đếm các vấn
  đề lặp lại, rồi phân loại từng vấn đề theo đúng cách đang dùng.
- **`atk:orchestrate` giữ lại trace của các job.** Trước khi xóa worktree của job nào, nó chép trace
  của job đó ra ngoài.

## Hệ quả

- **Lần chạy không ai theo dõi vẫn có bằng chứng để cải thiện.** Trong đó có các lần chạy của
  `atk:orchestrate`.
- **Lần chạy nào cũng phải viết thêm vài dòng**, kể cả ở team không bao giờ đọc trace. Chi phí này
  được đo trước khi phát hành và ghi trong `shared/run-trace.md`.
- **"Chín quy tắc" thành "mười quy tắc"** trong `CLAUDE.md`, `docs/system-architecture.md`,
  `docs/codebase-summary.md` và các bản tiếng Việt tương ứng.
- **`.atk/profile.md` có thêm dòng thứ hai làm thay đổi hành vi**, bên cạnh `Contract`.
- **Trace không bao giờ vào git, nhưng vẫn nằm trong thư mục docs gốc.** Công cụ sinh tài liệu, bản
  lưu trữ hay bước build image nào đọc thư mục docs gốc thì cũng đọc luôn trace, trừ khi dự án loại
  `derived/` ra. Những gì `tailor` gửi về cho kit đều được viết trung tính theo `CONV-010`, và chỉ
  gửi khi được yêu cầu.

## Phương án đã loại

- **Giữ nguyên `tailor --feedback`.** Như vậy không thấy được các lần chạy không ai theo dõi.
- **Một skill viết nhật ký, gọi sau mỗi lần chạy.** Sau hàng chục job thì không ai còn gọi nữa. Nhật
  ký viết bằng văn xuôi nên không đếm được, lại trùng với phần đánh giá mà `tailor` đã làm.
- **Đọc bản ghi hội thoại của harness.** Bản ghi này có cả nội dung quy tắc 9 không cho đọc, và
  mỗi harness dùng một định dạng.
- **Để hook ghi trace.** Hook không bao giờ được chứa quy tắc, không thấy được các bước của skill,
  và không phải harness nào cũng chạy hook.
- **Cho tắt riêng từng lần chạy.** Maintainer loại phương án này ngày 2026-10-11. Xóa file trace dẫn
  xuất cũng cho kết quả như vậy mà không tốn gì.
