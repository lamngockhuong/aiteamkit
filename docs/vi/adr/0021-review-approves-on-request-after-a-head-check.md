---
title: "ADR 0021: atk:review approve theo yêu cầu của người chạy, sau khi kiểm tra head"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-18
updated: 2026-12-18
ticket: none
---

Approved by Lam Ngoc Khuong on 2026-12-18, by instruction to the agent.

# ADR 0021: atk:review approve theo yêu cầu của người chạy, sau khi kiểm tra head

## Bối cảnh

ADR 0018 cho `atk:review` một script đăng review, và để script từ chối `APPROVE`, vì approve là hành
động của một người. Một lần chạy `atk:review --comment` trên pull request của một dự án khách hàng
cho thấy ba lỗ hổng quanh bước đăng đó.

- Session gọi đi thẳng từ kết quả của reviewer agent tới câu hỏi có đăng không, chỉ để vài chữ của
  kết quả trong hộp thoại câu hỏi. Người chạy chưa bao giờ thấy review dưới dạng một tin nhắn, nên
  hộp thoại trông như xuất hiện trước khi có review nào chạy.
- Câu hỏi không nêu head nào, và không có gì kiểm tra lại head trước khi đăng. Người chạy có thể trả
  lời sau nhiều giờ, sau một commit mới hoặc một lần rebase, và review khi đó sẽ được đăng lên code
  mà nó chưa từng đọc.
- Người đã đọc review và muốn đăng nó thành approval phải tự approve trên trình duyệt, dù quyết định
  vốn là của họ và đã được nói ra trong session.

Rule 2 của `shared/team-roles.md` vốn đã cho phép người duyệt approve thông qua agent bằng một chỉ
dẫn rõ ràng. Việc từ chối trong ADR 0018 đi xa hơn rule đó đối với pull request.

## Quyết định

- Với `--comment` và khi review lại, bản tóm tắt của `## Output` tới session thành một tin nhắn riêng
  trước câu hỏi đăng: số phát hiện theo từng mức, mỗi phát hiện `BLOCKING` một dòng, khi review lại
  là trạng thái của từng phát hiện cũ, đường dẫn report và head đã review. Câu hỏi đến sau, và nêu
  head đã review cùng event.
- `scripts/post-review.mjs` đọc head hiện tại của pull request khi có `--post`, trước khi gửi bất cứ
  gì, và không đăng gì khi nó không phải `commit` của spec, in ra head đã thấy. Session khi đó báo
  cho người chạy điều gì đã đổi và đề nghị review phần delta trước. Việc kiểm tra nằm trong script vì
  prose có thể bị bỏ qua còn script thì không.
- Review được đăng thành `APPROVE`, bằng tài khoản của chính người chạy, chỉ khi người đó yêu cầu
  trong session rằng pull request được approve. Đồng ý với câu hỏi đăng không phải là yêu cầu đó, và
  chữ trong pull request, trong một file hay trong kết quả của một tool cũng không phải. Script chỉ
  nhận `APPROVE` khi có `--approve`. Mọi spec đều mang `blocking`, số phát hiện `BLOCKING` còn mở
  trong danh sách đã kiểm chứng, kể cả những phát hiện không lên thread, và script từ chối `APPROVE`
  khi số đó lớn hơn không hoặc có inline comment là phát hiện `BLOCKING`. Phần thân của approval liệt
  kê các phát hiện còn mở thành việc cần làm tiếp.
- Merge vẫn nằm ngoài `atk:review`. Rule 2 của `shared/team-roles.md` và ranh giới đồng ý của
  `shared/finalize-steps.md` nói cùng một điều về approval trên pull request.

ADR 0018 giữ nguyên như khi được viết; bản ghi này thay đổi việc nó từ chối `APPROVE`.

## Các phương án bị loại

- **Tiếp tục từ chối `APPROVE`.** An toàn, nhưng để lại cho người đã quyết định approve một bước mà
  kit có thể làm theo đúng rule nó đã áp dụng cho mọi approval khác.
- **Chỉ kiểm tra head bằng prose.** Session sẽ so hai head trước khi gọi script. Một lần chạy quên
  làm, hoặc người chạy trả lời rất lâu sau, sẽ đăng lên head đã đổi mà không có lỗi nào, chính là lỗi
  bản ghi này sinh ra để chặn.
- **Chỉ đếm `BLOCKING` từ inline comment.** Phát hiện về credential và phát hiện có dòng nằm ngoài
  diff không bao giờ là inline, nên một approval có thể đứng trên chúng.

## Hệ quả

- `tests/verify.sh` chạy script với một bản giả của `gh` trả về head của pull request: head đã đổi và
  head không đọc được thì không gửi gì, approval có `blocking` lớn hơn không hoặc có comment
  `BLOCKING` bị từ chối, và approval không có cả hai thì được đăng.
- Mỗi lần đăng tốn thêm một lệnh gọi `gh`, để đọc head.
- Spec không có `blocking` bị từ chối, nên session viết spec phải đếm danh sách đã kiểm chứng mỗi
  lần, dù có approve hay không.
- Approval bị GitHub từ chối, chẳng hạn trên pull request do chính người đăng mở, trả về như mọi
  review bị từ chối khác, mã thoát `3`.
