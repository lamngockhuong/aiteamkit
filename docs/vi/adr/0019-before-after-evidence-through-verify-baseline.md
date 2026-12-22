---
title: "ADR 0019: Bằng chứng trước và sau khi sửa, lấy từ lúc chạy thật bằng atk:verify --baseline"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-30
updated: 2026-12-01
ticket: none
---

Sửa ngày 2026-12-01 theo chỉ thị của Lam Ngoc Khuong, vì tính năng chưa phát hành. Phần được sửa là
ref mặc định của `--baseline`, cùng trace và trạng thái đăng nhập mà `atk:run-cases` giữ lại trên
môi trường đã deploy.

# ADR 0019: Bằng chứng trước và sau khi sửa, lấy từ lúc chạy thật bằng atk:verify --baseline

## Bối cảnh

Trong một dự án khách hàng, một lần chạy `atk:fix` đã chứng minh bốn lỗi ghi log bằng các test đỏ
trên code cũ và xanh trên code mới. Vậy mà người yêu cầu vẫn không thấy được server in ra gì trước
khi sửa và in ra gì bây giờ. `atk:fix` chấp nhận test đỏ làm bằng chứng "trước", báo cáo thì để hai
nửa ở mục 3 và mục 6 theo hai dạng khác nhau, còn `atk:verify` chỉ chạy working tree. Sau vòng
review sạch đáng ra phải mời chạy `atk:verify`, nhưng lần chạy đó tự ý bỏ qua, và người dùng hỏi mới
biết. Sau đó cặp bằng chứng phải tạo bằng tay, lần lượt build và khởi động cả hai commit. Mỗi bên
tốn chưa tới hai phút thời gian máy, và cả bốn lỗi đều hiện ra trong log thật. Design nằm ở
`docs/records/design/261130-1036-before-after-evidence.md`.

## Quyết định

- Quy tắc cho một cặp bằng chứng trước và sau nằm trong file shared mới,
  `plugins/atk/shared/before-after-evidence.md`, dùng chung cho `atk:fix`, `atk:verify` và
  `atk:run-cases`. File quy định: bảng xếp theo cặp, bản tóm tắt nào cũng kèm output nguyên văn;
  dạng bằng chứng đề xuất theo nơi lỗi lộ ra, và luôn có dạng văn bản; case đối chứng; dữ liệu giả
  lập và bước che giá trị nhạy cảm; bản quay đặt ở đường dẫn git bỏ qua; và ở môi trường không phải
  local hay develop thì chỉ quay sau khi người dùng nói dữ liệu ở đó được phép quay.
- Báo cáo fix nào cũng có mục `Before and after`. Nếu triệu chứng là output lúc chạy, bước 1 của
  `atk:fix` lưu lại một mẫu output của code gốc.
- Sau vòng review sạch, skill hỏi ngay trong chat có chạy `atk:verify` không, và chọn sẵn
  `--baseline` nếu triệu chứng lộ ra lúc chạy. Skill không bao giờ tự quyết định bỏ qua câu hỏi này.
- `atk:verify --baseline <ref>` chạy cùng một bộ case, trước trên một worktree tạm tại `<ref>`, sau
  đó trên working tree, lần lượt từng bên. Câu hỏi được hỏi một lần lúc bắt đầu, và dọn dẹp được xác
  nhận riêng cho từng bên. Khi `atk:fix` yêu cầu chạy, `<ref>` mặc định là commit lúc bắt đầu sửa,
  tức `start` trong progress log của lần sửa đó; các trường hợp khác thì là merge-base với nhánh
  chính.
- Profile có thêm hai dòng tùy chọn, `Start needs` và `Evidence log`, ghi sẵn những thông tin mà lần
  chạy baseline sẽ phải hỏi nếu không có.
- Khi lỗi hiện trên màn hình thì quay video và Playwright trace: `atk:verify` quay cả hai bên, còn
  `atk:run-cases` quay trạng thái hiện tại trên môi trường đã deploy. Ở môi trường này,
  `atk:run-cases` chỉ giữ trace và file trạng thái đăng nhập khi người khởi động lần chạy đồng ý,
  sau câu hỏi nói rõ là chúng chứa session cookie và cả mật khẩu HTTP Basic nếu có; không đồng ý thì
  chỉ giữ video.
- Làm thành ba đợt: quy tắc bằng văn bản trước, rồi `--baseline`, rồi phần quay.

## Hệ quả

- `atk:verify` có thêm một cờ, kéo theo các file mà `CLAUDE.md` yêu cầu sửa khi đổi cờ, và thêm một
  file tham chiếu, `references/baseline-run.md`.
- `plugins/atk/shared/` có thêm một file, nên phải sửa bảng file shared trong `CLAUDE.md`, và sửa
  `docs/system-architecture.md` cùng bản tiếng Việt.
- Báo cáo của `atk:fix` dài thêm một mục bắt buộc. Bản sửa không có output lúc chạy thì điền output
  của compiler hoặc nêu lý do.
- Lần chạy baseline cố ý tái hiện lỗi, kể cả lỗ hổng bảo mật, nên chỉ chạy trên máy local và dùng dữ
  liệu giả lập.
- Bản quay không bao giờ vào git mà nằm yên ở đường dẫn bị bỏ qua, khác với ảnh chụp màn hình mà
  `atk:verify` và `atk:run-cases` lưu cạnh record đã commit.
- `shared/environment-safety.md`, lúc đó còn nằm trong phần tham chiếu của `atk:run-cases` và đến
  ADR 0020 mới chuyển sang lớp shared, vốn cấm ghi thông tin đăng nhập ra bất cứ đâu. File này có
  thêm một ngoại lệ hẹp cho trace và trạng thái đăng nhập nói trên: chỉ ở đường dẫn chứa bản quay mà
  git bỏ qua, chỉ khi đã được đồng ý như trên, và trạng thái đăng nhập phải xóa khi dọn dẹp.
- `atk:implement` dùng chung mục vòng review sạch, nên từ nay cũng hỏi thay vì chỉ mời, và không
  chọn sẵn phương án nào.

## Phương án đã loại

- **Làm skill mới, `atk:evidence`.** Skill này phải chép lại hoặc dẫn lại mọi quy tắc về tiến trình
  của `atk:verify`, không có artifact hay người duyệt riêng, và tốn mười hai nhóm file của
  `CONV-001`.
- **Cho `atk:fix` tự chạy cả hai commit.** Phải đưa `## Process management` vào một skill hiện không
  khởi động tiến trình chạy lâu nào, trong khi thay đổi hành vi từ `atk:implement` lại không có cách
  nào lấy được cặp bằng chứng.
- **Thêm cờ `--evidence` để chọn văn bản hay video.** Maintainer loại ngày 2026-11-30: lần chạy đề
  xuất dạng bằng chứng theo nơi lỗi lộ ra, và người dùng có thể đổi.
- **Đặt tên cờ là `--compare <ref>`.** Trong `atk:verify`, so sánh vốn đã có nghĩa là so màn hình
  với design khi dùng `--ui`.
