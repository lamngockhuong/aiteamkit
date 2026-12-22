---
title: "ADR 0006: agent tự ghi run trace cho đến khi đo được là dùng script không phải hỏi quyền nhiều hơn"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-14
updated: 2026-10-14
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-10-14, qua chỉ thị cho agent.

# ADR 0006: agent tự ghi run trace cho đến khi đo được là dùng script không phải hỏi quyền nhiều hơn

Design: `docs/records/design/261014-0335-run-trace-writer.md`

## Bối cảnh

Theo ADR 0005, agent tự ghi từng dòng của run trace theo `shared/run-trace.md`. Kết quả đo ngày
2026-10-14 cho thấy phải viết lại file này chặt chẽ hơn thì trace mới đúng định dạng. Ngoài ra, ở
mọi lần chạy không tương tác, `way` đều bị ghi là `session`, vì agent không phân biệt được prompt
chạy tự động với người gõ trực tiếp. Hiện skill `atk` đã được phép có script Node. Một script thử
nghiệm ghi trace đúng định dạng và đọc được `way` từ `CLAUDE_CODE_ENTRYPOINT`, nhưng mỗi lần gọi
script là một lệnh shell, mà ở chế độ mặc định thì Claude Code hỏi quyền với lệnh shell.

## Quyết định

- **Agent vẫn là bên ghi trace** trong bản phát hành có run trace. Ở chế độ mặc định, cách này chỉ
  hỏi quyền một lần mỗi phiên, và là cách duy nhất đã được đo trên Codex.
- **Sau này chỉ thay bằng một script trong `plugins/atk/shared/` nếu** một phiên Claude Code tương
  tác ở chế độ mặc định, chạy `atk:help` và `atk:plan` với script đó, hỏi quyền không quá một lần
  trong cả phiên. Khi ấy agent vẫn là phương án dự phòng cho máy không có `node` trong `PATH`.

## Hệ quả

- Trong bản phát hành này, `way` vẫn do lần chạy tự khai, như `shared/run-trace.md` đã ghi.
- Trace sai định dạng thì `atk:tailor --feedback --runs` báo lại, chứ không ngăn được từ đầu.
- Lần chạy nào có trace cũng vẫn phải đọc `shared/run-trace.md`, khoảng 3.400 token.
- Trong bản phát hành này, không skill nào chạy script của kit thông qua agent.

## Phương án tạm thời chưa chọn

- **Để script ghi mọi dòng ngay từ bây giờ.** Chưa đo được trong phiên tương tác script phải hỏi
  quyền bao nhiêu lần. Dù sao cũng vẫn cần agent làm dự phòng, tức là có hai bên cùng ghi một định
  dạng.
- **Script tạo trace, agent ghi tiếp.** Một lệnh shell và một lần ghi file là hai lần hỏi quyền ở
  chế độ mặc định, vượt giới hạn maintainer đặt ra, mà agent vẫn phải đọc định dạng.
- **Script chỉ kiểm tra trace.** Kiểm tra sau khi ghi thì phát hiện được trace sai nhưng không ngăn
  được, mà việc đó `atk:tailor --feedback --runs` đã làm rồi.
