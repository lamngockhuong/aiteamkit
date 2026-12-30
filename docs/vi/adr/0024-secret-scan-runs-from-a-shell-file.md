---
title: "ADR 0024: Bộ quét giá trị bí mật chạy từ một file shell"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-25
updated: 2026-12-25
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-12-25, qua chỉ thị cho agent.

# ADR 0024: Bộ quét giá trị bí mật chạy từ một file shell

## Bối cảnh

Trước đây bộ quét là một khối `sh` nằm trong `plugins/atk/shared/secret-scan.md`. Muốn chạy, agent phải
đọc cả file, 27.325 byte, rồi gõ lại nguyên văn khối đó, 8.928 byte, vào một lệnh. Lần chạy nào có
commit, review hay che diff cũng tốn token cho cả hai việc. Review còn tốn gấp đôi: một lần trong phiên,
một lần ở agent review. Ở hai lần chạy benchmark sửa một lỗi nhỏ, đây là một trong hai file nặng nhất của
kit mà phiên phải nạp. Agent còn có thể gõ sai, mà không có gì kiểm tra bản vừa chạy.

`CLAUDE.md` quy định script của skill chỉ viết bằng Node. Bộ quét chỉ cần `sh` và `git`, nên máy không
có Node vẫn dùng được.

## Quyết định

- **Khối đó thành một file**, `plugins/atk/shared/secret-scan.sh`. Nội dung giữ nguyên, chỉ thêm phần
  chú thích ở đầu. Mỗi lần chạy gọi `sh "<kit>/shared/secret-scan.sh" <mode>` và không đọc file.
- **Đây là ngoại lệ duy nhất** cho quy định viết script bằng Node. Mọi script khác của skill vẫn dùng
  Node, theo điều kiện của ADR 0002.
- **Gọi bằng đường dẫn tuyệt đối trong kit**, không bao giờ bằng đường dẫn của dự án, vì dự án có thể có
  file trùng tên.
- **`secret-scan.md` giữ những gì một lần chạy cần**: cách gọi, ý nghĩa từng kết quả, cách che diff, bảng
  đường dẫn, phải làm gì khi quét ra kết quả, và những gì mà một lần quét sạch vẫn chưa chứng minh được.
  Phần giải thích vì sao từng dạng được viết như vậy thì chuyển lên đầu script. `tests/verify.sh` giữ
  file này dưới 10.000 byte.
- **Không có cách thay thế.** Không có `sh`, thiếu script hoặc script bị từ chối thì coi như chưa quét:
  dừng lại và nói rõ. Tìm bằng tay không thay được bộ quét.

## Hệ quả

- Mỗi lần quét chỉ tốn một lệnh ngắn. Sửa script thì lần quét sau dùng ngay bản mới, không ai phải gõ
  lại.
- Người duyệt lệnh thấy một đường dẫn chứ không thấy nội dung sẽ chạy, muốn xem thì phải mở file. Bù lại,
  quy tắc cấp quyền có thể chỉ đích danh một script, còn trước đây phải cho phép `sh` đọc từ đầu vào
  chuẩn. Cấp quyền lâu dài thì cũng là chấp nhận luôn mọi nội dung mà các bản kit sau này đặt vào file
  đó.
- Checkout với kiểu xuống dòng CRLF sẽ làm hỏng script, nên `.gitattributes` giữ file `.sh` ở LF.
  Script như vậy thoát với mã khác 0 và 1, tức là lần quét thất bại. Script bị cắt cụt đến rỗng thì
  thoát với mã 0 nhưng không in số dòng đã đọc, và lần chạy cũng coi là quét thất bại.
- Bash guard của benchmark chỉ cho `sh` chạy đúng file này, trong bản sao kit mà phiên đã nạp: dạng hai
  dòng che diff ở kịch bản review hoặc sửa code, và thêm dạng một dòng ở kịch bản sửa code.
- `scripts/lib/secret-shapes.mjs` của `atk:security` vẫn viết lại các dạng như trước, và vẫn do phép kiểm
  tra cũ giữ cho khớp.

## Phương án đã loại

- **Để khối trong Markdown, chỉ rút gọn phần lời.** Riêng khối đã 8.928 byte, và lần quét nào cũng vẫn
  phải gõ lại.
- **Viết lại bằng Node.** Đúng quy định về script và dùng chung được các dạng với `atk:security`. Nhưng
  bộ quét chặn trước mọi commit sẽ đòi máy nào cũng phải có Node, và viết lại thì dễ làm sai các dạng và
  cách che đã qua hai đợt sửa mới ổn định.
- **Dùng một lệnh cắt khối ra khỏi file Markdown rồi đưa vào `sh`.** Agent gõ ít hơn, nhưng bộ quét phụ
  thuộc vào bố cục của một tài liệu. Nếu cắt không trúng gì, `sh` nhận một script rỗng, thoát với mã 0 và
  trông như đã quét sạch.
- **Mỗi skill có quét giữ một bản trong `scripts/`.** `atk:git`, `atk:security`, `atk:review` và các file
  dùng chung đều gọi bộ quét, nên các bản sẽ lệch nhau dần.
