---
title: "ADR 0010: Giải thích finding của review dựa trên repository, và trả lời lần lượt từng finding trong atk:fix"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-23
updated: 2026-10-24
ticket: none
---

# ADR 0010: Giải thích finding của review dựa trên repository, và trả lời lần lượt từng finding trong atk:fix

Design: `docs/records/design/261023-1609-review-findings-explained-and-answered.md`

Thay thế `docs/adr/0007-plain-explanation-of-a-document-is-a-catchup-mode.md`.
ADR 0007 chỉ đổi một quyết định: riêng với báo cáo review, không còn bắt buộc mọi điều trên trang
phải truy về được một chỗ trong tài liệu. Các quyết định khác của ADR 0007 vẫn giữ nguyên.

## Bối cảnh

Ngày 2026-10-22, `atk:review` đăng 35 finding lên pull request của một dự án khách hàng. Tác giả đọc
mà không hiểu. Sang phiên `atk:fix`, finding nào cũng phải giải thích xong mới quyết được, và lần
nào cũng cần đủ bốn điều:

- một kịch bản có nhân vật cụ thể;
- thực tế có xảy ra không;
- vì sao code lại viết như vậy;
- cách sửa được gợi ý thật ra tốn những gì.

Cả bốn đều phải tra repository mới trả lời được: đoạn code được dẫn, một quyết định trong plan, đặc
tả nghiệp vụ, pipeline deploy.

Chế độ tài liệu của `atk:catchup` không trả lời được điều nào, vì ADR 0007 buộc trang giải thích chỉ
dùng đúng những gì tài liệu viết. Chế độ này cũng không đọc được một review chỉ nằm trên pull
request. Còn `atk:fix` chưa có cách xử lý nhiều finding cùng lúc, nên phiên đó phải tự nghĩ ra cách
phân loại và tự tạo một file quyết định nằm ngoài mọi đường dẫn của kit.

## Quyết định

- **Phần giải thích.** Với `review-report`, chế độ tài liệu thêm vào mỗi finding một lớp có nhãn
  riêng, What the repository says, gồm: một kịch bản, thực tế có xảy ra không, vì sao code viết như
  vậy, và cách sửa tốn những gì. Chỗ nào khác với báo cáo thì đánh dấu.
  - Lớp này chỉ đọc trong một danh sách cố định: các dòng code được dẫn, record mà dòng `Decision`
    của finding nêu tên, plan hay design mà thay đổi nêu tên, tài liệu tham chiếu ứng với đoạn code
    được dẫn, file cấu hình mà finding nêu tên, và định nghĩa của những gì các dòng đó dùng, chỉ lần
    theo đúng một bước.
  - Đường dẫn plan hay design lấy từ nội dung pull request chỉ được mở nếu nằm trong thư mục plan
    hay design của repository.
  - Lớp này đọc code tại đúng commit đã review; nếu đọc commit khác thì phải nói rõ là commit nào.
  - Mỗi dòng dẫn `path:line`, hoặc ghi "the repository does not say". Mọi nội dung in ra đều được
    che giá trị nhạy cảm, và finding về thông tin đăng nhập thì không có lớp này.
  - Trang giải thích vẫn không thêm finding, mức nghiêm trọng hay kết luận nào.
  - Mọi loại record khác vẫn theo quy tắc của ADR 0007, kể cả `security-record`: record này vốn đã
    đối chiếu từng finding với code, và viết kịch bản cho một lỗ hổng chưa sửa có thể lộ nhiều chi
    tiết hơn chính record.
- **Review đã đăng.** `/atk:catchup <pr-url> --findings` giải thích review mới nhất mà `atk:review`
  đã đăng trên pull request. Cách đọc giống hệt cách `atk:review` đọc lại một review cũ, và một bản
  tổng kết chỉ được tính khi người đăng có tên trong phần Team hoặc được người đang chạy xác nhận.
  Chỉ đưa `<pr-url>` thì vẫn là bản tóm tắt diff như trước.
- **Phân loại.** `/atk:fix <pr-url | review report> --findings` tự gọi phần giải thích, rồi cùng tác
  giả đi qua từng finding một và trả lời câu hỏi thêm, cũng từ những nguồn trên.
  - Với mỗi finding, tác giả trả lời theo một trong bốn loại mà `atk:review` đọc lại được: fixed,
    deferred, declined hay disputed. Finding chưa ai trả lời được thì đăng là deferred, kèm người và
    câu hỏi đang chờ. "Skip" ghi thành declined. Từ nào ngoài bốn loại này sẽ bị lần review sau coi
    là chưa trả lời.
  - Mỗi câu trả lời là một dòng `gate`.
  - Mỗi luồng comment có một bản nháp phản hồi, đã che giá trị nhạy cảm, chỉ gồm câu trả lời, lý do
    và đường dẫn, và chỉ đăng khi được đồng ý. Phản hồi `fixed` phải chờ push xong. Finding về thông
    tin đăng nhập thì không có phản hồi. Bảng các việc cần xin đồng ý có thêm dòng này.
  - Các finding cần sửa đi qua bước 1 đến 7 như những lỗi của lần chạy đó. Mỗi dòng `Fix` chỉ là một
    nhận định phải kiểm tra lại, và giới hạn số giả thuyết tính riêng cho từng finding. Bản sửa được
    commit ngay trên nhánh của pull request: không mở pull request thứ hai, và không bao giờ thay
    phần mô tả do tác giả viết.
  - Câu trả lời được lưu ở progress log, ở mục Findings answered của báo cáo fix (đã dùng cờ này thì
    luôn có báo cáo), và trên luồng comment. Không thêm loại artifact nào.

## Hệ quả

- Không có skill mới nên tổng số vẫn là 25. `atk:catchup` và `atk:fix` mỗi skill thêm một cờ.
  `atk:fix` thêm một file tham chiếu, và báo cáo của skill này thêm một mục.
- Trang giải thích một review tốn công viết hơn vì phải đọc repository. Phần đọc giao cho agent đọc
  diện rộng, và danh sách cố định ở trên giới hạn lượng phải đọc.
- Trên trang có những nhận định mà reviewer chưa từng nói. Chúng có nhãn, có dẫn nguồn và nằm dưới
  tiêu đề riêng, nên người đọc phân biệt được đâu là lời reviewer, đâu là phần lần chạy tự đọc ra.
- Lần `atk:review` sau đọc được các câu trả lời mà không phải đổi cách đọc, vì chúng thuộc đúng bốn
  loại mà `atk:review` nhận.
- `/atk:catchup <review-report-path>` đổi hành vi từ bản phát hành này dù không thêm cờ nào, và ghi
  chú phát hành có nói rõ.
- Rollback kit thì các phản hồi đã đăng vẫn còn đó, và những lần review sau vẫn đọc chúng như câu
  trả lời.
- Finding đang chờ ai đó sẽ hiện là `deferred` ở lần review sau, chứ không hiện là đang chờ. Người
  và câu hỏi nằm ở dòng `Author` của finding, nhờ vậy `atk:review` không phải sửa gì.
- ADR 0007 và design của nó được đánh dấu `SUPERSEDED`, có link hai chiều, ngay trong pull request
  đưa quyết định này vào.

## Phương án đã loại

- **Vẫn giới hạn trang trong nội dung báo cáo.** Chính cách này đã thất bại: người đọc hỏi gì cũng
  nhận lại "the document does not say".
- **Chỉ đọc repository ở bước phân loại.** Phần giải thích bị chia cho hai skill, và trang mà Tech
  Lead đọc để phân xử tranh chấp lại là trang ít thông tin hơn.
- **Thấy anchor của review trong URL thì tự chuyển sang chế độ tài liệu.** Phải thêm một ngoại lệ
  vào bước nhận diện đầu vào, mà anchor này chỉ GitHub mới có. Dùng cờ thì chạy được trên mọi host
  mà phần kết nối tracker đọc được.
- **Đưa phần phân loại vào `atk:review` thành một chế độ.** `atk:review` là skill của reviewer, mà
  reviewer thì không bao giờ là tác giả. Skill này cũng không viết code, nên các finding cần sửa rốt
  cuộc vẫn phải chuyển sang `atk:fix`.
- **Làm hẳn một skill riêng.** Phải sửa đủ mọi nhóm file của `CONV-001`, thành skill thứ 26, mà
  skill này lại phải dẫn lại cách đọc luồng comment, bước kiểm tra ý định, giới hạn giả thuyết và
  báo cáo mà `atk:fix` đã có.
- **Một file quyết định riêng, đặt dưới `docs/records/` hay `docs/derived/`.** Đó sẽ là bản sao thứ
  tư của những câu trả lời đã nằm trên luồng comment, trong progress log và trong báo cáo fix, đồng
  thời thêm một loại mới vào tài liệu về vòng đời artifact.
