---
title: "ADR 0020: atk:verify chạy trên môi trường đã deploy với --env"
status: IN REVIEW
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-07
updated: 2026-12-07
ticket: none
---

# ADR 0020: atk:verify chạy trên môi trường đã deploy với --env

## Bối cảnh

Trên một dự án của khách, lập trình viên cần tái hiện một lỗi đã được báo trên môi trường phát triển
dùng chung của dự án, không phải trên stack chạy ở máy mình, và cần bản quay màn hình làm bằng chứng: một hộp
thoại đã bấm nút đóng nhưng tải lại trang thì hiện lại. Chưa skill nào của kit đảm nhận được lượt
chạy đó.

- `atk:verify` là skill của lập trình viên. Nó đã nhận ticket hay pull request, đã ghép cặp trước và
  sau với `--baseline`, và đã quay lại lỗi trên màn hình. Nhưng nó từ chối mọi đích không phải máy
  này.
- `atk:run-cases` chạy được trên môi trường đã deploy, nhưng cần một file test case đã duyệt do
  `atk:qa` viết, một test plan, bước phân loại case, câu hỏi về phạm vi và một run record cho QA lead.
  Tất cả đều là quy trình của QA, không phải việc lập trình viên tái hiện một ticket. Nó từ chối một
  ticket đưa vào chỗ file test case, và từ chối như vậy là đúng.

Một lượt chạy thử trên môi trường đó dừng trước cả bước đầu tiên. Môi trường bị tắt theo lịch ngoài
giờ trong lúc tài khoản còn đang được chuẩn bị, và không có gì trên đĩa nói khi nào môi trường chạy.
Lượt chạy còn gặp những chỗ chưa quy tắc nào nói tới. Chưa có cách đưa một giá trị bí mật vào lượt
chạy mà không đi qua transcript. Một cổng HTTP Basic bị công cụ tự động hoá trình duyệt báo bằng lỗi
`net::ERR_INVALID_AUTH_CREDENTIALS` thay vì `401`. Một lệnh ghi vào cơ sở dữ liệu chỉ một người mới
được chạy. Một mẫu `pkill -f` dừng luôn chính shell của lượt chạy, và bản quay lẽ ra phải bỏ phần
đăng nhập. Không chỗ nào trong số đó đến từ một quy tắc an toàn bị sai.

## Quyết định

- **Một file an toàn, hai skill cùng đọc.** Các quy tắc mà lượt chạy trên môi trường đã deploy phải
  theo được chuyển từ references của `atk:run-cases` sang `plugins/atk/shared/environment-safety.md`,
  viết lại cho mọi lượt chạy loại này. Production và stack chạy trên máy này vẫn bị từ chối, dữ liệu
  mà lượt chạy không tạo ra thì không bị sửa, không gửi credential sai, ngưỡng khoá tài khoản và các
  quy tắc về credential vẫn giữ. Ở chỗ hệ quả khác nhau theo skill, quy tắc vẫn nằm trong file dùng
  chung và nêu hệ quả của từng skill ngay bên cạnh. `atk:run-cases` cư xử như trước.
- **Những quy tắc mà lượt chạy thử thấy còn thiếu được thêm vào file đó.** Mỗi quy tắc là một yêu cầu
  hay một cách làm, không quy tắc nào cho phép điều trước đây bị cấm. Credential được nhận trước hết
  qua một form cục bộ không ghi lại gì. Cổng HTTP Basic được đặt sẵn trong phiên trình duyệt, và lỗi
  của nó được hiểu là do cổng. Khung giờ hoạt động được hỏi cùng lúc xác nhận đích. Một bước chỉ người
  mới làm được thì được giao kèm câu truy vấn sao lưu đọc trước khi ghi và câu lệnh khôi phục cho lệnh
  ghi. Và có thêm kết cục `blocked: environment unavailable`.
- **`atk:verify --env <name|url>`** kiểm tra hoặc tái hiện một ticket trên một môi trường đã deploy
  không phải production. Đích là một dòng `Environments` của test plan, hoặc khi không có test plan
  thì là tên, loại, URL và người phụ trách do người dùng cho biết. Với cờ này skill thuộc nhóm
  Required-soft, không khởi động gì, không ghi fixture và không chạy vòng sửa rồi thử lại. Tác dụng
  phụ chỉ được khẳng định qua quyền đọc mà người dùng cấp. Case đã chạy được trích nguyên từ ticket,
  và bản quay giao đi được cắt gọn quanh đoạn tái hiện. Những gì lượt chạy khởi động thì dừng theo PID đã
  ghi. Đầu ra là báo cáo kiểm chứng, không bao giờ là run record. `--env --baseline <báo cáo trước>`
  ghép lần tái hiện trên môi trường đã deploy với lần chạy sau khi bản sửa được deploy. Cách làm nằm ở
  `plugins/atk/skills/verify/references/deployed-env.md`.
- **Ranh giới là file test case và record, không phải môi trường.** `atk:run-cases` chạy một file test
  case đã duyệt và viết run record cho QA lead; `atk:verify` kiểm tra hoặc tái hiện một ticket, trên
  stack chạy ở máy này hoặc với `--env`, cho lập trình viên. Mọi chỗ từng nêu ranh giới cũ giờ nêu
  ranh giới này.
- **`atk:fix` tái hiện lỗi chỉ lộ ra trên môi trường đã deploy qua `atk:verify --env`.** Skill đề
  nghị chứ không bao giờ tự quyết định chạy, và bản thân nó vẫn không khởi động gì.

## Các phương án bị loại

- **Nới `atk:run-cases`** để nhận một ticket mà không cần file test case, test plan hay run record.
  Lam Ngoc Khuong loại phương án này ngày 2026-12-04: skill của QA sẽ ghi những kết quả mà không ai
  đồng ý kiểm, và làm nhoè record mà QA lead duyệt.
- **Chép các quy tắc an toàn vào `atk:verify`.** Bị loại: hai bản của cùng một lệnh từ chối sẽ lệch
  nhau, và bản bị một lần sửa sau nới lỏng chính là bản không ai đem ra so.
- **Một skill mới cho việc tái hiện trên môi trường đã deploy.** Bị loại: nó sẽ lặp lại báo cáo của
  `atk:verify`, cặp `--baseline` và phần quay lại màn hình, chỉ để khác nhau đúng một cờ.

## Hệ quả

- `plugins/atk/shared/` tăng từ 23 lên 24 file; `CLAUDE.md`, cả hai tài liệu
  `system-architecture.md`, cả hai bản codebase summary và `tests/verify.sh` cập nhật theo.
- ADR 0019, vốn trích đường dẫn cũ, nay trích đường dẫn dùng chung và nêu ADR này là nơi đã chuyển
  file.
- `atk:verify` có thêm một cờ, một file trong `references/`, và một nhóm profile thứ hai: Required khi không có
  `--env`, Required-soft khi có, như `plugins/atk/shared/project-profile.md` nêu.
- `atk:run-cases` có thêm một điểm dừng khi nhận ticket thay cho file test case, nêu
  `atk:verify <ticket> --env`, ngoài ra cư xử như trước.
- `atk:run-cases` vẫn là skill duy nhất dừng khi thiếu khả năng tự động hoá; `atk:verify --env` không
  có công cụ tự động hoá trình duyệt thì vẫn chạy các case gửi request và ghi các case cần màn hình vào mục chưa
  kiểm chứng.
- Chưa có lượt tái hiện nào trên môi trường đã deploy chạy trọn từ đầu đến cuối: lượt chạy thử dừng
  trước bước đầu tiên. Đường chính của nó, phép kiểm sau khi bấm nút đóng, bước tải lại trang và bản
  quay đã cắt, vẫn chưa được chứng minh cho tới khi có một lượt chạy thật trên môi trường phát triển.
