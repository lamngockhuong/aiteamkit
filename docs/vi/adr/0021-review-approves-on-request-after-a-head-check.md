---
title: "ADR 0021: atk:review chỉ phê duyệt khi người chạy yêu cầu, và sau khi kiểm tra head"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-18
updated: 2026-12-18
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-12-18, qua chỉ thị cho agent.

# ADR 0021: atk:review chỉ phê duyệt khi người chạy yêu cầu, và sau khi kiểm tra head

## Bối cảnh

ADR 0018 thêm cho `atk:review` một script đăng review, và để script từ chối `APPROVE` vì phê duyệt
là việc của con người. Một lần chạy `atk:review --comment` trên pull request của khách hàng cho thấy
ba lỗ hổng quanh bước đăng này.

- Vừa nhận kết quả từ agent review, phiên gọi hỏi ngay có đăng không, và chỉ nhét vài chữ kết quả
  vào hộp thoại. Người chạy chưa hề thấy bản review dưới dạng tin nhắn, nên nhìn hộp thoại cứ tưởng
  chưa có review nào chạy.
- Câu hỏi không nêu head nào, và trước khi đăng cũng không có gì kiểm tra lại head. Người chạy có
  thể mấy tiếng sau mới trả lời, khi đã có commit mới hoặc đã rebase. Khi đó review được đăng lên
  đoạn code mà nó chưa từng đọc.
- Người chạy đã đọc review và muốn đăng luôn thành phê duyệt thì phải tự bấm trên trình duyệt, dù
  quyết định vốn là của họ và họ đã nói ra trong phiên.

Quy tắc 2 của `shared/team-roles.md` vốn cho phép người duyệt phê duyệt thông qua agent bằng một chỉ
thị rõ ràng. Riêng với pull request, ADR 0018 đã cấm chặt hơn quy tắc đó.

## Quyết định

- Khi có `--comment` và khi review lại, bản tổng kết ở `## Output` phải hiện trong phiên thành một
  tin nhắn riêng trước khi hỏi có đăng không. Tin nhắn gồm: số finding theo từng mức nghiêm trọng,
  mỗi finding `BLOCKING` một dòng, trạng thái từng finding cũ nếu là review lại, đường dẫn báo cáo
  và head đã review. Câu hỏi đưa ra sau đó, nêu rõ head đã review và event.
- Khi có `--post`, `scripts/post-review.mjs` đọc head hiện tại của pull request trước khi gửi bất cứ
  thứ gì. Nếu head khác với `commit` trong spec thì không đăng gì và in ra head vừa thấy. Phiên báo
  cho người chạy biết đã có gì thay đổi, và đề nghị review phần thay đổi đó trước. Bước kiểm tra này
  đặt trong script vì hướng dẫn bằng văn xuôi có thể bị bỏ qua, còn script thì không.
- Review chỉ được đăng là `APPROVE`, bằng tài khoản của chính người chạy, khi người đó yêu cầu ngay
  trong phiên là phê duyệt pull request. Đồng ý đăng không có nghĩa là yêu cầu phê duyệt. Chữ viết
  trong pull request, trong file hay trong kết quả của một tool cũng không được tính. Script chỉ
  nhận `APPROVE` khi có `--approve`. Spec nào cũng phải có `blocking`, là số finding `BLOCKING` còn
  mở trong danh sách đã kiểm chứng, tính cả những finding không đưa lên luồng comment. Script từ
  chối `APPROVE` khi số này lớn hơn không hoặc khi có inline comment là finding `BLOCKING`. Nội dung
  phê duyệt liệt kê các finding còn mở thành việc cần làm tiếp.
- `atk:review` vẫn không merge. Quy tắc 2 của `shared/team-roles.md` và phần xin đồng ý trong
  `shared/finalize-steps.md` cũng ghi như vậy về phê duyệt trên pull request.

ADR 0018 giữ nguyên như lúc viết; record này thay đổi phần từ chối `APPROVE` trong đó.

## Phương án đã loại

- **Vẫn từ chối `APPROVE`.** An toàn, nhưng người đã quyết định phê duyệt lại phải tự làm một bước
  mà kit làm được, theo đúng quy tắc đang áp dụng cho mọi phê duyệt khác.
- **Chỉ dặn kiểm tra head trong văn bản hướng dẫn.** Phiên phải tự so head trước khi gọi script. Chỉ
  cần một lần chạy quên, hoặc người chạy trả lời quá muộn, là review được đăng lên head đã đổi mà
  không có lỗi nào hiện ra. Đó chính là lỗi mà record này sinh ra để chặn.
- **Chỉ đếm `BLOCKING` trong các inline comment.** Finding về thông tin đăng nhập và finding có dòng
  nằm ngoài diff không bao giờ là inline comment, nên pull request có thể được phê duyệt dù chúng
  vẫn còn mở.

## Hệ quả

- `tests/verify.sh` chạy script với một bản giả của `gh` trả về head của pull request. Head đã đổi
  hoặc không đọc được thì không gửi gì. Yêu cầu phê duyệt có `blocking` lớn hơn không hoặc có
  comment `BLOCKING` thì bị từ chối; không có cả hai thì được đăng.
- Mỗi lần đăng tốn thêm một lần gọi `gh` để đọc head.
- Spec thiếu `blocking` thì bị từ chối, nên lần nào viết spec, phiên cũng phải đếm danh sách đã kiểm
  chứng, dù có phê duyệt hay không.
- Phê duyệt bị GitHub từ chối, chẳng hạn vì pull request là của chính người đăng, thì trả về như mọi
  review bị từ chối khác, với mã thoát `3`.
