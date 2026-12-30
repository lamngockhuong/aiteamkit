---
title: "ADR 0026: Bộ quét giá trị bí mật tự ghi diff đã che cho agent đọc"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-26
updated: 2026-12-27
ticket: "#267"
---

Lam Ngoc Khuong duyệt ngày 2026-12-27, qua chỉ thị cho agent.

# ADR 0026: Bộ quét giá trị bí mật tự ghi diff đã che cho agent đọc

## Bối cảnh

Agent không có shell nên phải đọc thay đổi từ `diff.patch`, bản diff đã che nằm trong thư mục git. Trước
đây, phiên gọi agent ghi file này bằng hai dòng shell: một phép thế lệnh để hỏi git thư mục đó ở đâu, một
lệnh `mkdir`, rồi `secret-scan.sh mask` kèm hai lần chuyển hướng đầu ra.

Claude Code 2.1.358 từ chối hai dòng đó trong phiên không có người theo dõi, `claude -p`, khi chỉ một số
lệnh cụ thể được phép: "Quoted text in this command can't be checked before it runs". Một lần chạy
benchmark tốn phí ngày 2026-12-26 đã gặp lỗi này, và agent review vẫn làm tiếp dù không có diff. Cùng
ngày, lệnh được thử lại ở ngoài benchmark: mỗi ô trong bảng là một phiên, và mỗi phiên chạy đúng lệnh đó
một lần:

| Quyền | Hai dòng | Script tự ghi file | Chuyển hướng vào `docs/derived/` |
|---|---|---|---|
| từng lệnh cụ thể | bị từ chối | chạy được | bị từ chối |
| từng lệnh cụ thể, thêm lệnh cấm sửa `.git/` | bị từ chối | chạy được | bị từ chối |
| `acceptEdits` kèm từng lệnh cụ thể | bị từ chối | chạy được | chạy được |
| cho phép toàn bộ `Bash` | chạy được | chạy được | chạy được |

Trong cả bốn trường hợp, công cụ Read đều mở được file trong `.git/`.

## Quyết định

- **Script tự ghi file.** `mask <range> --to <skill>/<run-id>` tạo `atk/<skill>/<run-id>` trong thư mục
  git, ghi `diff.patch` và `masked.txt` vào đó, rồi in từng đường dẫn kèm số dòng. Không có `--to` thì
  `mask` vẫn in ra phiên như trước.
- **Tên chỉ gồm hai phần đơn giản.** Mọi dạng khác đều bị từ chối, kể cả `..` và đường dẫn tuyệt đối,
  nên script chỉ ghi được dưới `atk/` trong thư mục git.
- **Quét thất bại thì không để lại file nào**, vì một diff dở dang trông giống hệt diff đầy đủ.
- **Lệnh quét bị từ chối thì review dừng lại**, và cho biết cần thêm quy tắc cấp quyền nào.

## Hệ quả

- Một quy tắc cho script với `mask` là đủ, dù diff được in ra hay ghi vào file.
- Claude Code không thấy script ghi vào `.git/` nên không hỏi, kể cả khi có quy tắc cấm sửa `.git/`. Ai
  cho phép chạy script là cho phép luôn thao tác ghi đó.
- Các file vẫn ở chỗ cũ, nên agent không phải đọc từ nơi khác, và không commit nào kéo theo chúng.
- Bộ lọc lệnh Bash của benchmark cho phép dạng một dòng và bỏ dạng hai dòng.
- Pull request được đọc từ worktree riêng của lần chạy vẫn cần nhiều dạng lệnh shell khác; phần này tách
  sang issue #268.
- Mới đo trên Claude Code. Chưa thử trên Cursor và Codex.

## Phương án đã loại

- **Ghi vào `docs/derived/`.** Vẫn bị từ chối khi chỉ cho phép từng lệnh cụ thể, và dự án nào commit thư
  mục đó có thể đưa cả diff vào commit.
- **Điền sẵn đường dẫn, giữ nguyên hai chuyển hướng.** Bị từ chối kể cả khi cho phép toàn bộ `Bash`, vì
  đích nằm trong `.git/`.
- **Yêu cầu các team cho phép toàn bộ `Bash`.** Như vậy là mở mọi lệnh chỉ để ghi được một file.
- **Đưa diff vào prompt của agent.** Khi đó diff đi qua phiên, trong khi ghi ra file chính là để tránh
  chuyện này.
