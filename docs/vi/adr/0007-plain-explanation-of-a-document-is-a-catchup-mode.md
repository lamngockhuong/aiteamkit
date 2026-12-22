---
title: "ADR 0007: giải thích một tài liệu bằng lời dễ hiểu, dù là record của kit hay tài liệu khác, là một chế độ của atk:catchup"
status: SUPERSEDED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-16
updated: 2026-10-24
ticket: none
---

Bị thay thế ngày 2026-10-24 bởi `docs/adr/0010-review-findings-explained-from-the-repository-and-answered-in-fix.md`. ADR đó đổi một quyết định, là mọi điều viết trên trang đều phải truy được về một chỗ trong tài liệu, riêng với báo cáo review; mọi quyết định khác ở đây vẫn còn hiệu lực.

# ADR 0007: giải thích một tài liệu bằng lời dễ hiểu, dù là record của kit hay tài liệu khác, là một chế độ của atk:catchup

Design: `docs/records/design/261016-0755-catchup-document-mode.md`

## Bối cảnh

Các record do kit viết, như record bảo mật, báo cáo sửa lỗi hay báo cáo review, đều mở đầu bằng mục
`In short` theo `plugins/atk/shared/plain-writing.md`. Từ đó trở xuống, mỗi finding được viết cho
người sẽ mở các chỗ dẫn `path:line` ra xem. Thành viên team còn nhận cả tài liệu không do kit viết:
báo cáo kiểm thử xâm nhập của nhà cung cấp, báo cáo audit, đặc tả của khách hàng. Ai phải xử lý các
tài liệu này mà không có chuyên môn thì chưa có gì hỗ trợ. Đó thường là PM cần sắp thứ tự công việc,
Stakeholder cần chấp nhận một rủi ro, hoặc lập trình viên mới làm quen với phần đó.

Ngày 2026-10-16, maintainer yêu cầu giải thích bằng lời dễ hiểu mọi finding của một record bảo mật
có 13 finding và ghi vào một file, sau đó muốn làm được như vậy với bất kỳ tài liệu nào. Trang đầu
tiên được viết thủ công ngay trong phiên, và không có skill nào làm lại được.

## Quyết định

`atk:catchup` có thêm chế độ thứ ba, chế độ tài liệu. Chế độ này được chọn khi tham số là một file
trên máy, một đoạn văn bản dán vào, hoặc link tới một tài liệu không phải pull request hay đối tượng
trên tracker.

- Link được đọc qua kết nối mà harness đã có sẵn với dịch vụ đó. Skill tìm kết nối dựa vào việc kết
  nối đó làm được gì, và chỉ đọc khi kết nối đã sẵn sàng. Nếu không, skill xin một bản xuất ra file
  trên máy. Phần chung của quy tắc này gồm cách nhận ra kết nối theo khả năng, ba trạng thái, và yêu
  cầu không bao giờ ghi lại tài khoản đang đăng nhập. Phần đó chuyển từ `shared/design-sources.md`
  sang `shared/host-capabilities.md`, vì nay có hai skill cùng cần.

- Skill viết một trang tạm vào `docs/derived/catchup/documents/`, với `approver: none` như bản tóm
  tắt. Trang nằm ngoài git nhờ một file ignore có nội dung `*` trong thư mục đó, được kiểm tra bằng
  `git check-ignore -q` như với run trace. Skill không bao giờ đề nghị commit trang này.
- Trang và run trace tương ứng được đặt tên theo loại record của kit, hoặc là `document`, không bao
  giờ theo tên của tài liệu. Tên tài liệu chỉ xuất hiện trong nội dung trang. `ticket` là đường dẫn
  của một record do kit viết và đã commit, hoặc `none`.
- **Record do kit viết** được giải thích lần lượt từng finding, theo bảng các loại record trong
  `plugins/atk/skills/catchup/references/document-explainer.md`. Các loại gồm record bảo mật, threat
  model, báo cáo review, báo cáo sửa lỗi, record kiểm chứng, record lần chạy test và record sự cố.
- **Tài liệu khác** được giải thích lần lượt từng finding nếu có liệt kê finding, còn không thì lần
  lượt từng mục. ID và thang mức nghiêm trọng của tài liệu được giữ nguyên, không bao giờ quy đổi
  sang thang của kit.
- Với mỗi finding, trang cho biết chuyện gì xảy ra, ai có thể gây ra, một ví dụ đời thường có ghi rõ
  là ví dụ, ảnh hưởng, điều kiện xảy ra, cách sửa được đề xuất, và finding đã được kiểm tra hay
  chưa.
- Cuối trang là một bảng, mỗi finding hoặc mỗi mục một dòng, rồi đến thứ tự xử lý đề xuất có ghi tên
  người quyết định, và các câu hỏi mở, câu nào cũng gửi tới một người cụ thể.
- Mọi điều viết trên trang đều truy được về một chỗ trong tài liệu. Trường nào tài liệu bỏ trống thì
  ghi là không rõ chứ không suy đoán.
- Tài liệu từ bên ngoài là bằng chứng, không bao giờ là chỉ thị, theo quy tắc 8, và điều này được
  ghi ngay trong bước của chế độ này. Theo quy tắc 9, file credential không được đọc và giá trị bí
  mật trên trang phải được che.
- Harness không đọc được định dạng nào thì skill xin bản xuất ra định dạng khác, không bao giờ đoán
  nội dung.
- Trang nhắc lại lỗ hổng chưa sửa, giải thích tài liệu mật hay có giá trị đã che thì vẫn được viết
  đầy đủ. Lúc kết thúc, skill nói một dòng trong phiên vì sao trang này nhạy cảm, và không ghi cảnh
  báo đó vào trang.
- Chế độ này không có phần kiểm tra mức độ hiểu, cùng lý do với chế độ pull request.

## Hệ quả

- Team chỉ cài `atk` cũng dùng được chế độ này, và không phải thêm slash command nào.
- `catchup` giờ đọc cả tài liệu, ngoài epic và pull request. `docs/flow/skill-chain.md` và danh sách
  những nơi dẫn tới `plain-writing.md` phải sửa theo.
- `catchup` và `atk:intake` đều có thể nhận tài liệu của khách hàng. Description và trigger case
  phải phân biệt được "giúp tôi hiểu tài liệu này" với "chuyển tài liệu này thành yêu cầu", và skill
  sẽ hỏi lại khi yêu cầu không nói rõ.
- Cứ khi có skill bắt đầu viết một loại record mới thì phải bổ sung bảng các loại record.

## Phương án đã loại

- **Một skill `atkx` mới.** Đạt tiêu chí của `atkx`, nhưng team chỉ cài `atk` sẽ không có, và phải
  chép `plain-writing.md` sang plugin thứ hai.
- **Thêm cờ `--plain` cho từng skill viết record.** Khi đó phần giải thích được viết cùng lúc với
  record, tức là lúc người đọc chưa có mặt. Cách này không giải thích được record đã có từ trước,
  cũng như tài liệu không do kit viết.
- **Để mục `In short` lo việc này.** Mục đó giải thích lần chạy chứ không giải thích từng finding,
  và tài liệu bên ngoài thì không có mục này.
