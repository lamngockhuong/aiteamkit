---
title: "ADR 0019: bằng chứng runtime trước và sau qua atk:verify --baseline"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-30
updated: 2026-12-01
ticket: none
---

Sửa ngày 2026-12-01 theo chỉ thị của Lam Ngoc Khuong, vì tính năng chưa được release: ref mặc định
của `--baseline`, và trace cùng trạng thái đăng nhập mà `atk:run-cases` giữ trên môi trường đã deploy.

# ADR 0019: bằng chứng runtime trước và sau qua atk:verify --baseline

## Bối cảnh

Một lần chạy `atk:fix` trên dự án của khách đã chứng minh bốn lỗi log bằng các test đỏ trên code cũ
và xanh trên code mới. Người yêu cầu vẫn không thấy được server in ra gì trước khi sửa và in ra gì bây
giờ. `atk:fix` nhận test đỏ làm bằng chứng "trước", báo cáo của nó đặt hai nửa ở mục 3 và mục 6 với
hai dạng khác nhau, còn `atk:verify` chỉ chạy working tree. Lời đề nghị chạy `atk:verify` sau vòng
review sạch đã bị lần chạy tự bỏ qua, và người dùng chỉ biết khi tự hỏi. Sau đó cặp bằng chứng được
tạo bằng tay, build và khởi động lần lượt cả hai commit. Mỗi bản mất dưới hai phút thời gian máy, và
cả bốn lỗi hiện ra trong log thật. Design nằm ở
`docs/records/design/261130-1036-before-after-evidence.md`.

## Quyết định

- Quy tắc cho một cặp bằng chứng trước/sau nằm trong file shared mới,
  `plugins/atk/shared/before-after-evidence.md`, được `atk:fix`, `atk:verify` và `atk:run-cases` cùng
  đọc. File quy định: bảng theo cặp, kèm output nguyên văn bên cạnh mọi bản tóm tắt; định dạng bằng
  chứng được đề xuất theo nơi lỗi lộ ra, văn bản luôn có; case đối chứng; dữ liệu tổng hợp và bước
  mask; media ở đường dẫn git bỏ qua; và quay trên môi trường không phải local hay develop chỉ sau khi
  người dùng xác nhận dữ liệu ở đó được phép quay.
- Báo cáo fix nào cũng có mục `Before and after`. Bước 1 của `atk:fix` lưu một mẫu runtime của code
  gốc khi triệu chứng là output runtime.
- Vòng review sạch hỏi trong chat có chạy `atk:verify` không, chọn sẵn `--baseline` cho triệu chứng
  runtime. Skill không bao giờ tự quyết là không đề nghị.
- `atk:verify --baseline <ref>` chạy cùng bộ case trên một worktree tạm ở `<ref>`, rồi trên
  working tree, lần lượt từng bản. Các câu hỏi được hỏi một lần ở
  đầu run, và việc dọn dẹp được xác nhận sau mỗi bản. `<ref>` mặc định là commit mà
  bản sửa bắt đầu, tức `start` trong progress log, khi `atk:fix` yêu cầu lần chạy, và là merge-base
  với nhánh chính trong các trường hợp khác.
- Hai dòng profile tuỳ chọn, `Start needs` và `Evidence log`, giữ những gì lần chạy baseline nếu
  không có sẽ phải hỏi.
- Khi lỗi hiện trên màn hình, video và Playwright trace được quay: `atk:verify` quay cả hai bản, còn
  `atk:run-cases` quay trạng thái hiện tại trên môi trường đã deploy. Ở đó, `atk:run-cases` chỉ giữ
  trace và file trạng thái đăng nhập khi người khởi động lần chạy đồng ý, sau một câu hỏi nói rõ
  chúng chứa session cookie và cả mật khẩu cổng HTTP Basic nếu có; không đồng ý thì chỉ giữ video.
- Giao theo ba đợt: quy tắc văn bản trước, rồi `--baseline`, rồi phần quay video.

## Hệ quả

- `atk:verify` có thêm một flag, kéo theo các file `CLAUDE.md` liệt kê cho việc đổi flag, và một
  reference, `references/baseline-run.md`.
- `plugins/atk/shared/` có thêm một file, nên bảng file shared trong `CLAUDE.md` và
  `docs/system-architecture.md` cùng bản tiếng Việt phải sửa theo.
- Báo cáo của `atk:fix` dài thêm một mục bắt buộc. Bản sửa không có output runtime điền mục này bằng
  output compiler hoặc một lý do.
- Lần chạy baseline cố ý tái hiện lỗi, kể cả lỗ hổng bảo mật, nên chỉ chạy local và dùng dữ liệu tổng
  hợp.
- Media không bao giờ vào git: bản quay ở lại đường dẫn bị bỏ qua, khác với ảnh chụp mà `atk:verify`
  và `atk:run-cases` giữ cạnh record đã commit.
- `shared/environment-safety.md`, lúc đó còn nằm trong references của `run-cases` cho tới khi ADR 0020
  chuyển nó sang lớp shared, vốn quy định credential không bao giờ được ghi
  ra đâu, có thêm một ngoại lệ có giới hạn cho trace và file trạng thái đăng nhập đó: chỉ ở thư mục
  media bị git bỏ qua, chỉ khi người dùng đồng ý, và file trạng thái đăng nhập bị xoá khi dọn dẹp.
- `atk:implement`, dùng chung mục vòng review sạch, từ nay hỏi thay vì chỉ đề nghị, và không chọn
  sẵn lựa chọn nào.

## Phương án bị loại

- **Một skill mới, `atk:evidence`.** Nó phải chép lại hoặc trích dẫn mọi quy tắc process của
  `atk:verify`, không có artifact hay người duyệt riêng, và phải sửa mười hai nhóm file của
  `CONV-001`.
- **`atk:fix` tự chạy cả hai commit.** Làm vậy phải chuyển `## Process management` sang một skill hiện
  không khởi động process chạy lâu nào, và một thay đổi hành vi từ `atk:implement` sẽ không có cách
  nào lấy được cặp bằng chứng.
- **Flag `--evidence` để chọn văn bản hay video.** Maintainer loại ngày 2026-11-30: skill đề xuất định
  dạng theo nơi lỗi lộ ra, và người dùng có thể đổi.
- **Tên flag `--compare <ref>`.** Trong `atk:verify`, "compare" đã mang nghĩa so màn hình với design
  dưới `--ui`.
