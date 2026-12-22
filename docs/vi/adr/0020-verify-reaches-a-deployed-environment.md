---
title: "ADR 0020: atk:verify chạy được trên môi trường đã deploy khi dùng --env"
status: IN REVIEW
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-07
updated: 2026-12-07
ticket: none
---

# ADR 0020: atk:verify chạy được trên môi trường đã deploy khi dùng --env

## Bối cảnh

Trong một dự án khách hàng, một lập trình viên phải tái hiện lỗi được báo ngay trên môi trường phát
triển dùng chung của dự án, không phải trên local stack, và cần video làm bằng chứng: hộp thoại đã
bấm nút đóng nhưng tải lại trang thì hiện lại. Không skill nào của kit làm được việc này.

- `atk:verify` là skill dành cho lập trình viên. Skill này đã nhận ticket hay pull request, đã có
  `--baseline` để ghép cặp trước và sau, và đã quay được lỗi trên màn hình. Nhưng nó từ chối mọi
  đích không phải máy đang chạy.
- `atk:run-cases` chạy được trên môi trường đã deploy, nhưng lại cần file case đã duyệt từ `atk:qa`,
  test plan, bước phân loại, câu hỏi về phạm vi và run record cho QA Lead. Đó đều là quy trình của
  QA, không phải việc của một lập trình viên cần tái hiện một ticket. Khi được đưa ticket thay cho
  file case, skill này từ chối, và từ chối như vậy là đúng.

Lần chạy thử trên môi trường đó dừng lại khi chưa làm được bước nào. Môi trường tắt theo lịch ngoài
giờ trong lúc tài khoản còn đang chuẩn bị, mà không file nào ghi giờ hoạt động của nó. Lần chạy còn
gặp một loạt vướng mắc kỹ thuật chưa có quy tắc: đưa giá trị bí mật vào lần chạy thế nào để không
lọt vào transcript; lớp xác thực HTTP Basic bị công cụ tự động hóa trình duyệt báo là
`net::ERR_INVALID_AUTH_CREDENTIALS` chứ không phải `401`; một lệnh ghi cơ sở dữ liệu chỉ con người
mới được chạy; một mẫu `pkill -f` tắt luôn shell của chính lần chạy; và video đáng ra không được có
đoạn đăng nhập. Không vướng mắc nào là do một quy tắc an toàn bị sai.

## Quyết định

- **Một file an toàn, hai skill cùng đọc.** Các quy tắc phải tuân theo khi chạy trên môi trường đã
  deploy chuyển từ phần tham chiếu của `atk:run-cases` sang
  `plugins/atk/shared/environment-safety.md`, viết lại để dùng cho mọi lần chạy loại này. Vẫn từ
  chối production và local stack, không đổi dữ liệu mà lần chạy không tạo ra, không gửi thông tin
  đăng nhập sai, và giữ nguyên ngưỡng khóa tài khoản cùng các quy tắc về thông tin đăng nhập. Quy
  tắc nào có hệ quả khác nhau tùy skill thì vẫn nằm trong file shared, kèm hệ quả của từng skill
  ngay bên cạnh. `atk:run-cases` hoạt động như trước.
- **Các quy tắc mà lần chạy thử cho thấy còn thiếu được thêm vào file đó.** Quy tắc nào cũng là một
  yêu cầu hoặc một cách làm, không quy tắc nào nới thêm quyền: ưu tiên nhận thông tin đăng nhập qua
  một form local không ghi lại gì; khai báo HTTP Basic ngay trong browser context và hiểu lỗi nói
  trên là do lớp xác thực này; hỏi khung giờ hoạt động cùng lúc với đích; khi có bước chỉ con người
  làm được thì giao lại cho người, nếu là lệnh ghi thì kèm câu lệnh đọc để sao lưu trước và câu lệnh
  khôi phục; và thêm kết quả `blocked: environment unavailable`.
- **`atk:verify --env <name|url>`** kiểm tra hoặc tái hiện một ticket trên môi trường đã deploy
  không phải production. Đích là một dòng trong bảng `Environments` của test plan; không có test
  plan thì là tên, loại, URL và người phụ trách do người dùng cung cấp. Khi dùng cờ này, skill thuộc
  nhóm Required-soft, không khởi động gì, không ghi fixture và không chạy vòng sửa rồi thử lại. Tác
  dụng phụ chỉ được kiểm tra bằng quyền đọc mà người dùng cấp. Case đã chạy được trích nguyên văn từ
  ticket, và video bàn giao được cắt còn đúng đoạn tái hiện. Tiến trình nào do lần chạy khởi động
  thì dừng theo PID đã ghi. Kết quả là báo cáo kiểm chứng, không bao giờ là run record.
  `--env --baseline <báo cáo trước>` ghép lần tái hiện trên môi trường đã deploy với lần chạy sau
  khi bản sửa được deploy. Quy trình nằm ở `plugins/atk/skills/verify/references/deployed-env.md`.
- **Ranh giới giữa hai skill là file case và record, không phải môi trường.** `atk:run-cases` chạy
  một file case đã duyệt và viết run record cho QA Lead. `atk:verify` kiểm tra hoặc tái hiện một
  ticket cho lập trình viên, trên local stack hoặc với `--env`. Chỗ nào từng ghi ranh giới cũ thì
  nay ghi theo ranh giới này.
- **`atk:fix` tái hiện lỗi chỉ có trên môi trường đã deploy thông qua `atk:verify --env`.** Skill
  chỉ đề nghị, không bao giờ tự quyết định chạy, và vẫn không tự khởi động gì.

## Phương án đã loại

- **Nới `atk:run-cases`** để nhận ticket mà không cần file case, test plan hay run record. Lam Ngoc
  Khuong loại ngày 2026-12-04: skill của QA sẽ ghi ra những kết quả mà chưa ai đồng ý test, và
  record mà QA Lead duyệt không còn rõ nghĩa.
- **Chép các quy tắc an toàn vào `atk:verify`.** Loại vì hai bản của cùng một điều cấm sớm muộn cũng
  lệch nhau, và bản bị nới lỏng ở lần sửa nào đó lại chính là bản không ai so lại.
- **Làm skill mới cho việc tái hiện trên môi trường đã deploy.** Loại vì sẽ lặp lại báo cáo, cặp
  `--baseline` và phần quay màn hình của `atk:verify`, trong khi khác biệt chỉ đáng một cờ.

## Hệ quả

- `plugins/atk/shared/` tăng từ 23 lên 24 file. `CLAUDE.md`, hai bản `system-architecture.md`, hai
  bản codebase summary và `tests/verify.sh` sửa theo.
- ADR 0019 trước đây dẫn đường dẫn cũ, nay dẫn tới file shared và ghi rõ ADR này đã chuyển file đi.
- `atk:verify` có thêm một cờ, một file tham chiếu và một nhóm profile thứ hai: không có `--env` thì
  là Required, có thì là Required-soft, như `plugins/atk/shared/project-profile.md` quy định.
- `atk:run-cases` có thêm một điểm dừng khi được đưa ticket thay cho file case, và chỉ sang
  `atk:verify <ticket> --env`. Ngoài ra vẫn hoạt động như trước.
- `atk:run-cases` vẫn là skill duy nhất phải dừng khi thiếu công cụ tự động hóa. `atk:verify --env`
  mà thiếu công cụ tự động hóa trình duyệt thì vẫn chạy các case bằng request, và ghi các case trên
  màn hình là chưa kiểm chứng.
- Chưa có lần tái hiện nào trên môi trường đã deploy chạy trọn từ đầu đến cuối, vì lần chạy thử dừng
  trước cả bước đầu tiên. Phần cốt lõi, gồm assertion sau khi bấm nút đóng, bước tải lại trang và
  video đã cắt, vẫn chưa được chứng minh cho tới khi có một lần chạy thật trên môi trường phát
  triển.
