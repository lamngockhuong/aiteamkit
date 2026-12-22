---
title: "ADR 0002: atkx:skill-eval viết các phép kiểm tra cần lặp lại thành script Node"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-01
updated: 2026-10-01
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-10-01, qua chỉ thị cho agent.

# ADR 0002: atkx:skill-eval viết các phép kiểm tra cần lặp lại thành script Node

Design: `docs/records/design/261001-1510-atkx-skill-eval.md`

## Bối cảnh

`atkx:skill-eval` đánh giá một skill qua các phần: kiểm tra tĩnh kèm gate bảo mật, đối chiếu với quy
tắc riêng của dự án, đo trigger trên Claude Code, soạn nháp trigger case, xem lại một lần chạy, và
chấm một điểm tổng hợp. Các skill mẫu đi kèm phải cho cùng kết luận ở mọi lần chạy. Có như vậy, khi
một thay đổi làm bộ đánh giá chấm sai thì mới phát hiện được.

Các skill hiện có trong kit đều chỉ gồm hướng dẫn. Code duy nhất mà kit phân phối là hai hook viết
bằng Node, vì Node chạy giống nhau trên Linux, macOS và Windows. Còn phương pháp đo trigger mà repo
tin dùng thì chưa có công cụ nào được lưu lại: code được dán vào `docs/trigger-eval-measurement.md`,
mỗi lần đo lại phải dựng bằng tay.

## Quyết định

Phép kiểm tra nào cần cho cùng kết quả ở mọi lần chạy thì viết thành script Node trong
`plugins/atkx/skills/skill-eval/scripts/`: kiểm tra tĩnh và gate bảo mật, công cụ đo trigger cùng
hook của công cụ này, và phần tính điểm. Phép kiểm tra nào cần phán đoán thì vẫn do agent làm, mỗi
phần theo một file tham chiếu: quy ước của dự án, soạn nháp case, xem lại một lần chạy, viết báo
cáo. Máy không có Node vẫn dùng được mọi chế độ trừ đo trigger, bằng cách làm tay theo các file tham
chiếu đó, và báo cáo ghi rõ như vậy.

## Hệ quả

- Kết luận về các skill mẫu là một lệnh mà maintainer chạy được, liệt kê cùng các lệnh kiểm tra khác
  của repo.
- `skill-eval` là skill đầu tiên trong cả hai kit có thư mục `scripts/`. `CLAUDE.md` cho phép điều
  này với `atkx`, chỉ dùng Node, và chỉ cho các phép kiểm tra cần lặp lại.
- Công cụ đo trigger nằm trong skill, nên `docs/trigger-eval-measurement.md` trỏ tới đó thay vì giữ
  một bản riêng.
- Phải bảo trì thêm bốn script bên cạnh các file tham chiếu, nhưng vẫn dùng runtime mà kit vốn đã
  yêu cầu.

## Phương án đã loại

- **Chỉ dùng hướng dẫn, như mọi skill khác.** Nếu để agent tự che giá trị bí mật, đối chiếu tên host
  và đếm kết quả của sáu mươi phiên thì mỗi lần chạy sẽ ra một khác. Kết luận về skill mẫu khi đó có
  đúng cũng chỉ là may, và toàn bộ các phiên con đều chiếm chỗ trong ngữ cảnh của agent.
- **Script Python.** Lặp lại được như Node, nhưng kit phải có thêm runtime thứ hai không dùng vào
  việc gì khác, mà Windows mặc định lại không có.
