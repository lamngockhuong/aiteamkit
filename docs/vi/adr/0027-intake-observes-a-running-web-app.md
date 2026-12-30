---
title: "ADR 0027: atk:intake quan sát một ứng dụng web đang chạy, và chỉ xem khi đó là production"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-27
updated: 2026-12-27
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-12-27, qua chỉ thị cho agent.

# ADR 0027: atk:intake quan sát một ứng dụng web đang chạy, và chỉ xem khi đó là production

Bản thiết kế: `docs/records/design/261227-0122-intake-reads-running-web-app.md`.

## Bối cảnh

Khách muốn làm lại một hệ thống "giống cái này" mà không có tài liệu nào nói nó hoạt động ra sao. Trong
kit chưa có skill nào mở một hệ thống đang chạy để tìm hiểu nó làm gì. Hệ thống đó lại thường là
production, của khách hoặc của đối thủ, trong khi mọi skill làm việc với môi trường đã deploy đều từ chối
production. Lời từ chối này có lý: `atk:run-cases` và `atk:verify --env` tạo dữ liệu và đăng nhập bằng
tài khoản thật.

## Quyết định

- **`atk:intake` có thêm một nguồn, `--observe <url|file|dir>`.** Từ nguồn này, tài liệu yêu cầu có thêm
  các kịch bản; mỗi kịch bản gồm trạng thái ban đầu, thao tác, kết quả nhìn thấy được, nhãn bằng chứng và
  quyết định. Chỉ khi người duyệt tài liệu yêu cầu, hoặc người được họ chỉ định, chọn giữ hoặc đổi thì
  kịch bản mới thành tiêu chí nghiệm thu.
- **Trên production chỉ xem, không bao giờ thao tác.** Quyền này chỉ được ghi trong một file reference
  của `atk:intake`, không skill nào khác đọc. Nút nào có dấu hiệu gây tác động, hoặc không khớp quy tắc
  nào, thì không bấm; phần lẽ ra xem được nhờ nút đó ghi là `Not observed`, kèm tên người trả lời được.
  Trên môi trường thử, skill được thao tác trên dữ liệu do chính nó tạo ra.
- **Các skill khác vẫn từ chối production như cũ.** Giới hạn số lần đăng nhập sai và các quy tắc về thông
  tin đăng nhập đúng với mọi môi trường, nên được chuyển nguyên văn từ `shared/environment-safety.md`
  sang một file mới, `shared/account-safety.md`. Nhờ vậy, khi xem production, skill không phải làm theo
  chính file cấm production.
- **Chuyện kit không phán xét được thì phải có người chịu trách nhiệm.** Trước khi agent AI đọc dữ liệu
  của người thật, dù trên màn hình hay trong tư liệu, một người cụ thể bên khách phải đồng ý. Với hệ
  thống của bên thứ ba, một người cụ thể phải đứng ra chịu trách nhiệm và xác nhận trước khi skill mở bất
  kỳ trang nào, kể cả trang công khai (câu hỏi 1 của bản thiết kế). Kit không đưa ra kết luận pháp lý.
- **Khi không có tài khoản hoặc không có trình duyệt thì dùng tư liệu do người dùng đưa.** Đây cũng là
  phần được làm ở đợt đầu tiên.

## Phương án đã loại

- **Mở rộng `atk:spec`.** Tài liệu tham chiếu mô tả hệ thống của mình, dẫn tới code của mình và luôn được
  cập nhật cho đúng. Hệ thống được quan sát thì không có code để dẫn, và khi hệ thống của mình ra đời thì
  cũng không còn ai cần tới nó.
- **Làm một skill mới.** Đây là cách khoanh rủi ro gọn nhất, nhưng một quyết định lại đẻ ra hai file và
  hai lần duyệt, và description của skill mới sẽ tranh đúng những yêu cầu vốn thuộc về `atk:intake`.
- **Chỉ dùng tư liệu.** An toàn nhất, nhưng không thể nói một kết quả đã được thấy hai lần. Cách này được
  giữ lại để dùng khi không mở được ứng dụng.
- **Thêm ngoại lệ "chỉ xem" vào `environment-safety.md`.** Khi đó hai skill có nhiệm vụ từ chối
  production lại đọc thấy ngoại lệ này ở mọi lần chạy.
- **Chặn mọi request không phải để đọc.** Nhiều hệ thống dùng `POST` để đọc, một số lại dùng `GET` để
  ghi, và không phải công cụ điều khiển trình duyệt nào cũng chặn được.

## Hệ quả

- Từ nay agent có thể mở một hệ thống đang chạy thật của người khác. Nó làm được gì ở đó chỉ phụ thuộc
  vào chỉ dẫn và quyền của tài khoản được cấp, nên bao giờ cũng xin tài khoản chỉ đọc trước.
- Một link có tên nghe vô hại vẫn có thể làm thay đổi dữ liệu một lần. Vừa thấy dấu hiệu là skill dừng
  lại và nêu tên người phụ trách cần báo.
- Trên production sẽ có nhiều kịch bản ghi `Not observed`. Tốt hơn là xin khách một môi trường thử.
- `atk:intake` có thêm `--decide`, để ghi những thông tin và quyết định đến sau khi phiên đã kết thúc.
- `plugins/atk/shared/` tăng từ 28 lên 29 file, và số điều override không được gỡ bỏ tăng từ mười lên
  mười một.
- Ở đợt 1, trước khi phát hành description mới, có một lần đo trigger tốn phí cho `intake`, `spec`,
  `verify` và `run-cases` (câu hỏi 2 của bản thiết kế).
- Chưa phần nào được chạy thử. Đợt 2 và đợt 3 chỉ bắt đầu sau khi chạy thử riêng trên một ứng dụng mẫu và
  đạt cả ba lần.
