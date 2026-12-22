---
title: "ADR 0005: run trace bắt đầu từ một dòng trong workflow của mọi skill, và được giữ ngoài git nhờ một file ignore ngay trong thư mục của trace"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-13
updated: 2026-10-14
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-10-14, qua chỉ thị cho agent.

# ADR 0005: run trace bắt đầu từ một dòng trong workflow của mọi skill, và được giữ ngoài git nhờ một file ignore ngay trong thư mục của trace

Design: `docs/records/design/261013-2358-run-trace-reached-from-the-workflow.md`

Thay thế `docs/adr/0004-every-skill-leaves-a-run-trace.md`. Mọi quyết định của ADR 0004 vẫn còn hiệu
lực, trừ hai điểm dưới đây.

## Bối cảnh

ADR 0004 chỉ ghi nghĩa vụ để lại run trace ở quy tắc 10 của `plugins/atk/shared/team-roles.md`, và
giữ trace ngoài git bằng một dòng trong `.git/info/exclude` của bản clone. Thử ngày 2026-10-13 thì
cả hai đều không được:

- `/atk:help` chạy hai lần trên hai model, không lần nào mở `team-roles.md` và không ghi trace nào,
  dù chính `SKILL.md` của skill này có nhắc đến quy tắc 10.
- Claude Code không cho lần chạy không tương tác sửa `.git/info/exclude`, nên lần chạy trong
  subagent hay trong pane không bao giờ qua được bước kiểm tra bắt buộc trước khi ghi trace.

## Quyết định

- **`SKILL.md` nào cũng mở đầu workflow bằng một dòng để bắt đầu trace**, ngay dưới dòng về
  override: tạo trace của lần chạy này ở đúng đường dẫn, và làm theo `shared/run-trace.md` trước khi
  tạo file, ở từng bước và lúc kết thúc. Quy tắc 10 vẫn là nơi ghi nghĩa vụ này, và vẫn là điều thứ
  mười mà override không được bỏ.
- **Trace được giữ ngoài git nhờ file `<docs root>/derived/traces/.gitignore` có nội dung `*`.**
  File này được ưu tiên hơn dòng phủ định trong `.gitignore` ở thư mục gốc dự án, tự bỏ qua chính
  nó, và nằm trong working tree nên lần chạy không tương tác ghi được. Vẫn bắt buộc chạy
  `git check-ignore -q` trước khi ghi trace.

## Hệ quả

- **Trace đã được ghi ra** trong lần chạy nháp dùng để thử: trace dài 8 dòng, 520 byte, không có gì
  bị stage.
- **`SKILL.md` nào cũng dài thêm hai dòng**, cả kit là 48 dòng. `review` và `verify` đang ở 299 dòng
  nên mỗi file phải bớt hai dòng để vẫn dưới 300.
- **Skill mới phải có dòng này**, và `CLAUDE.md` nêu yêu cầu đó ở chỗ liệt kê những gì một skill
  phải theo.
- **Không ghi gì vào thư mục git** cho trace. Progress log thì vẫn ghi vào đó, nên cũng gặp vấn đề
  tương tự khi chạy không tương tác; ADR này không thay đổi điều đó.

## Phương án đã loại

- **Chỉ dựa vào quy tắc 10, hoặc nhắc đến nó trong phần văn xuôi của skill.** Thử hai lần thì cả hai
  lần đều không được đọc.
- **Nối thêm vào dòng về override để trỏ tới file trace.** Phần override được làm, phần trace thì
  không.
- **Dùng hook để bắt đầu trace.** Hook không chạy khi người dùng gõ slash command, cũng không chạy
  trên Cursor, và không hành vi nào được phép chỉ dựa vào hook.
- **Chép toàn bộ quy trình vào mọi `SKILL.md`.** Sẽ có hai mươi bốn bản sao, mà hai skill đã chạm
  giới hạn độ dài.
- **Dùng file exclude trên máy.** Lần chạy không tương tác không được phép ghi.
- **Đặt trace ngoài repo.** Khi đó dự án không còn trace để `atk:tailor --feedback --runs` đọc.
