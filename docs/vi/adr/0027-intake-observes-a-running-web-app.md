---
title: "ADR 0027: atk:intake quan sát ứng dụng web đang chạy, và chỉ xem trên production"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-27
updated: 2026-12-27
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-12-27, qua chỉ thị cho agent.

# ADR 0027: atk:intake quan sát ứng dụng web đang chạy, và chỉ xem trên production

Bản thiết kế: `docs/records/design/261227-0122-intake-reads-running-web-app.md`.

## Bối cảnh

Khách muốn làm lại một hệ thống "giống cái này" mà không có tài liệu nào nói nó làm gì. Chưa skill nào của kit
đọc một hệ thống đang chạy để biết hành vi của nó. Hệ thống đó thường ở production, của khách hoặc của đối thủ,
và mọi skill có chạm tới môi trường đã deploy đều từ chối production, với lý do chính đáng: `atk:run-cases` và
`atk:verify --env` tạo dữ liệu và đăng nhập bằng tài khoản thật.

## Quyết định

- **Thêm một nguồn cho `atk:intake`, `--observe <url|file|dir>`.** Nguồn này cho ra các kịch bản trong tài liệu
  yêu cầu, mỗi kịch bản có trạng thái đầu, thao tác, kết quả nhìn thấy được, nhãn bằng chứng và quyết định. Kịch
  bản chỉ thành tiêu chí chấp nhận khi người duyệt tài liệu yêu cầu, hoặc người được họ chỉ định, chọn giữ hoặc
  đổi.
- **Trên production thì xem, không bao giờ thao tác.** Quyền này nằm trong một file tham chiếu của `atk:intake`,
  không skill nào khác đọc. Nút nào có dấu hiệu gây tác động, hoặc không khớp quy tắc nào, thì không dùng; điều
  nó sẽ cho thấy được ghi là `Not observed`, kèm người trả lời được. Trên bản để thử, lần chạy được thao tác trên
  dữ liệu do nó tạo ra.
- **Lời từ chối của các skill khác không đổi.** Ngưỡng khóa tài khoản và quy tắc thông tin đăng nhập không phụ
  thuộc đích đến, nên chuyển nguyên từng chữ từ `shared/environment-safety.md` sang file mới
  `shared/account-safety.md`. Nhờ vậy lần chạy trên production không bao giờ làm theo file cấm chính nó.
- **Điều kit không phán xét được thì con người chịu trách nhiệm.** Một người có tên phía khách đồng ý trước khi
  agent AI đọc dữ liệu của người thật, dù trên màn hình hay trong tư liệu. Một người có tên chịu trách nhiệm cho
  lần quan sát hệ thống của bên thứ ba, và xác nhận trước khi mở bất kỳ trang nào của nó, kể cả trang công khai
  (câu hỏi 1 của bản thiết kế). Kit không đưa ra kết luận pháp lý.
- **Tư liệu do người dùng đưa là đường lùi** khi không có tài khoản hoặc trình duyệt, và cũng là đợt đầu tiên.

## Các phương án đã loại

- **Mở rộng `atk:spec`.** Tài liệu tham chiếu mô tả hệ thống của ta, dẫn tới mã của ta và luôn được giữ đúng. Hệ
  thống được quan sát không có mã để dẫn, và hết ý nghĩa khi hệ thống của ta ra đời.
- **Làm skill mới.** Cô lập rủi ro tốt nhất, nhưng sinh ra hai file và hai lần duyệt cho một quyết định, cùng một
  description tranh nhau đúng loại yêu cầu của `atk:intake`.
- **Chỉ dùng tư liệu.** An toàn nhất, nhưng không ai nói được một kết quả đã thấy hai lần. Giữ lại làm đường lùi.
- **Thêm ngoại lệ "chỉ xem" vào `environment-safety.md`.** Hai skill phải từ chối sẽ đọc nó ở mỗi lần chạy.
- **Chặn mọi yêu cầu không phải đọc.** Nhiều hệ thống đọc qua `POST`, một số ghi qua `GET`, và không phải công cụ
  tự động hóa trình duyệt nào cũng làm được.

## Hệ quả

- Từ nay agent có thể mở hệ thống đang chạy thật của người khác. Nó làm được gì ở đó phụ thuộc vào chỉ dẫn và vào
  quyền của tài khoản được cấp, nên luôn xin tài khoản chỉ đọc trước.
- Một đường dẫn tên vô hại vẫn có thể làm thay đổi dữ liệu một lần. Lần chạy dừng ở dấu hiệu đầu tiên và nêu tên
  người phụ trách.
- Nhiều kịch bản trên production sẽ là `Not observed`. Xin khách một bản để thử là cách tốt hơn.
- `atk:intake` có thêm `--decide`, cho sự việc và quyết định đến sau phiên làm việc.
- `plugins/atk/shared/` tăng từ 28 lên 29 file, và số điều override không được gỡ tăng từ mười lên mười một.
- Một lượt đo trigger trả phí cho `intake`, `spec`, `verify` và `run-cases` chạy ở đợt 1, trước khi phát hành
  description mới (câu hỏi 2 của bản thiết kế).
- Chưa có gì được chạy thử. Đợt 2 và đợt 3 mỗi đợt phải chờ một lượt thử trên ứng dụng mẫu, đạt ba lần trên ba.
