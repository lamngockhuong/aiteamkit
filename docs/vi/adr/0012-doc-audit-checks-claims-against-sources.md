---
title: "ADR 0012: atkx:doc-audit đối chiếu từng nhận định trong tài liệu với nguồn"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-03
updated: 2026-11-03
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-11-03, qua chỉ thị cho agent.

Đổi số từ ADR 0011 thành ADR 0012 ngày 2026-11-03, trước khi merge và được người duyệt đồng ý, vì
trong lúc đó `main` đã có ADR 0011; nội dung quyết định không đổi.

# ADR 0012: atkx:doc-audit đối chiếu từng nhận định trong tài liệu với nguồn

Design: `docs/records/design/261103-1035-atkx-doc-audit.md`

## Bối cảnh

Các team giữ những tài liệu do agent viết mà chưa ai kiểm tra. Nhờ một agent khác review thì chỉ
biết tài liệu đọc có xuôi không, chứ không biết có đúng không, vì không có gì được đem ra đối chiếu.
Lần thử trên ba tài liệu của một dự án khách hàng, đối chiếu từng nhận định với code, cho thấy 29
trên 132 nhận định bị sai. Riêng một tài liệu tự nhận là nguồn chuẩn đã chiếm 22 nhận định sai.
Trong khi đó, mỗi tài liệu chỉ có hai đến bốn nhận định không tìm được nguồn trong repository.

Hiện chưa skill nào làm việc này. `atk:spec --check` so bốn loại tài liệu tham chiếu với code;
`atk:catchup` giải thích tài liệu nhưng không đánh giá; còn chế độ `--challenge` của
`atk:design-doc` và `atk:plan` chỉ phản biện bản nháp của chính kit trước khi review.

## Quyết định

Thêm skill `doc-audit` vào plugin `atkx`. Skill liệt kê mọi nhận định kiểm tra được trong tài liệu
và cho mỗi nhận định đúng một kết luận: `CORRECT` hoặc `WRONG`, kèm `path:line` hoặc đoạn trích từ
nguồn; hoặc `UNVERIFIABLE`, kèm tên nguồn có thể phân định và người phải trả lời. Skill cũng liệt kê
các chỗ mâu thuẫn trong một tài liệu và giữa các tài liệu với nhau. Mọi kết luận `WRONG`, cùng một
mẫu bằng một phần mười số kết luận `CORRECT`, được giao cho một agent khác đọc lại mà không cho xem
lập luận của agent đầu; cỡ mẫu này đã chốt ở câu hỏi mở 1 của design.

Nếu nhận vào một thư mục, trước hết skill chạy một vòng ít tốn kém, không đọc code: một script Node
kiểm tra mọi trích dẫn, và một agent đọc từng tài liệu để tìm chỗ tự mâu thuẫn. Sau đó skill xếp
hạng các tài liệu, và một người chọn tài liệu nào được kiểm tra đầy đủ.

`--red-team` thêm ý phản biện về những điều không nguồn nào phân định được. Các agent phản biện đọc
tài liệu mà không được cho biết gì trước, mỗi agent xét một kiểu thất bại. Ý phản biện nằm ở mục
riêng, không lẫn với các kết luận.

Skill không sửa tài liệu nào, chỉ đọc trong repository chứa tài liệu, và không tải địa chỉ nào ngoài
issue của chính repository đó. Dòng nào trích ra cũng được che giá trị bí mật. Báo cáo ghi vào
`<docs root>/derived/doc-audit/`, với điều kiện đường dẫn thật nằm trong repository và
`git check-ignore` xác nhận git bỏ qua nó; nếu không thì ghi vào một thư mục nằm trong thư mục tạm,
chỉ người dùng đó đọc được. `--out` cũng phải qua đúng các bước kiểm tra này. Tài liệu thuộc loại do
`atk:spec` quản lý vẫn được kiểm tra như mọi tài liệu khác; báo cáo nhắc tới `atk:spec --check`
nhưng không gọi.

## Hệ quả

- `atkx` có skill thứ hai dùng script, gồm `cite-check.mjs` và `tally.mjs`, theo điều kiện của ADR
  0002.
- `atkx` phải chép bốn phần của `atk` cần dùng lúc chạy: bảng đường dẫn không được đọc trong
  `plugins/atk/shared/secret-scan.md`; quy tắc che giá trị, lấy từ bảng các loại dữ liệu trong
  `plugins/atk/skills/qa/references/test-run.md` và dòng nói về che giá trị ở mục What happens on a
  hit của `plugins/atk/shared/secret-scan.md`; quy tắc viết prompt cho agent trong
  `plugins/atk/shared/host-capabilities.md`; và quy tắc phản biện trong
  `plugins/atk/shared/independent-challenge.md`. Mỗi bản sao ghi nguồn gốc bằng link GitHub, vì
  `tests/verify.sh` không cho file của plugin này nêu đường dẫn của plugin khác. Script này cũng có
  thêm một bước kiểm tra, báo lỗi khi bản sao khác bản gốc.
- `atk` chỉ đổi một chỗ: thêm một dòng vào `plugins/atk/skills/help/references/atkx-skills.md`. Dòng
  này phát hành theo gói `atk`, nên bản phát hành `atkx` phải merge trước, còn khi rollback thì làm
  ngược lại.
- `--red-team` và `atk:design-doc --challenge` đều cho agent chưa biết gì phản biện một tài liệu.
  Hai bên khác nhau ở đối tượng và góc nhìn: một bên xét bất kỳ tài liệu nào đã viết, chia theo kiểu
  thất bại; bên kia xét bản nháp của `atk`, chia theo vai trò ký duyệt. Người đọc vẫn có thể nhầm,
  nên `atk:help` nói rõ cái nào dùng khi nào.
- Báo cáo trích nội dung tài liệu và nêu tên người, nên không đưa vào git và cũng không đưa vào
  repository này.
- Kiểm tra đầy đủ hàng trăm tài liệu thì quá tốn. Vòng ít tốn kém quyết định nên chi tiền vào đâu,
  và các dấu hiệu xếp hạng của nó mới chỉ dựa trên một lần thử, cho tới khi có lần chạy thứ hai kiểm
  nghiệm.

## Phương án đã loại

- **Mở rộng `atk:spec --check` cho mọi tài liệu.** Quy tắc về độ lệch ở đó giả định tài liệu có cấu
  trúc và trường `implemented` của tài liệu tham chiếu. Ghi chú yêu cầu thì chưa có code để mà lệch,
  còn design vốn viết ra là sẽ lỗi thời. Có sáu skill đang dẫn tới contract đó.
- **Làm skill mới trong `atk`, có record được commit.** Kiểm tra tài liệu là bước đọc trước khi
  quyết định, chứ không phải một quyết định. Nếu ghi thành record phải duyệt thì mỗi lần chạy team
  lại thêm một artifact phải xử lý, mà artifact đó không thuộc giai đoạn nào của dự án.
- **Chỉ viết hướng dẫn, một trang trong `docs/`.** Lần thử phải dùng lại cùng một prompt ba lần, đếm
  lại một lần và đọc lại mọi kết luận sai. Chỉ có một trang hướng dẫn thì bước nào cũng phải trông
  vào trí nhớ.
- **Chỉ đọc lại kết luận, không có `--red-team`.** Đã cân nhắc. Ngày 2026-11-03, maintainer chọn
  thêm cờ này cho những tài liệu có lập luận mà không nguồn nào kiểm chứng được.
