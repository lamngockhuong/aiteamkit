---
title: "ADR 0028: atk:orchestrate đọc điểm dừng của job từ file kết quả, chỉ gửi khi ô nhập trống, và tự cài phụ thuộc"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-27
updated: 2026-12-27
ticket: "#274"
---

Lam Ngoc Khuong duyệt ngày 2026-12-27, qua chỉ thị cho agent.

# ADR 0028: atk:orchestrate đọc điểm dừng của job từ file kết quả, chỉ gửi khi ô nhập trống, và tự cài phụ thuộc

Design: `docs/records/design/261227-0555-274-orchestrate-pane-job-gaps.md`. ADR này bổ sung cho ADR 0003
và ADR 0016, không thay thế ADR nào.

## Bối cảnh

`atk:orchestrate` chạy job bằng agent trong các pane của terminal, và đánh giá chúng chủ yếu theo trạng thái
mà multiplexer báo. Trạng thái đó không nói đủ:

- agent vừa hỏi bằng văn bản thường trông giống agent đã làm xong, nên câu hỏi có thể bị ghi thành job hỏng,
  kể cả khi chạy với `--unattended`;
- agent có một lệnh dài bị harness chuyển sang nền cũng trông như vậy, dù nó sẽ tự làm tiếp khi lệnh xong, như đã
  thấy ngày 2026-12-27 ở ngoài skill này;
- pane trông như sẵn sàng có thể đang chứa một dòng người dùng gõ dở, hoặc một câu hỏi không được nhận ra;
- trong lúc chờ, coordinator giữ luôn lượt, và người dùng không nói chuyện được với nó;
- worktree mới không có phụ thuộc, và không chỗ nào nói ai cài.

Các chỗ thiếu này rút ra từ việc đọc skill, trong issue #274. Chưa điểm nào được tái hiện khi chạy thật skill này.

## Quyết định

- **File cho biết vì sao job dừng.** Trong mọi lần chạy, job ghi dòng `stop:` và `state: needs-person` trước
  khi hỏi, và ghi `state: running` là việc đầu tiên sau khi được trả lời. Agent đang nghỉ mà còn dòng `stop:`
  chưa được trả lời là một gate. Agent đang chờ lệnh của chính nó thì ghi điều đó vào dòng `waiting on:`, kèm giờ
  cần xem lại: coordinator tiếp tục chờ, và thời gian vẫn tính vào thời hạn của job. Agent đang nghỉ mà không có cả
  hai, hoặc đã quá giờ đó, thì được nhắc một lần bằng câu cố định, sau đó tính là hỏng nếu file không đổi.
  `agent ended` mà không nhắc chỉ dành cho agent không còn nữa.
- **Không gửi gì vào ô nhập đang có chữ.** Coordinator đọc ô nhập trước mỗi lần gửi. Có chữ thì không gửi,
  không xóa, và nêu tên pane. Nếu không đọc được ô nhập thì không gửi câu trả lời hay câu nhắc vào pane đang
  nghỉ, và bản đề xuất nói rõ điều đó; với `--unattended`, câu hỏi ở pane như vậy được gác lại, lý do
  `input not readable`, không gửi câu tạm cho qua.
- **Lệnh chờ mặc định chạy ở nền** nếu harness báo khi một lệnh kết thúc, và bản đề xuất nói rõ điều đó. Chỉ được
  kết thúc lượt trong lúc còn job chạy khi có một lệnh chờ đang sống bao trùm job đó. Với pane vốn đang nghỉ thì chờ
  tới khi nó rời trạng thái nghỉ, không bao giờ chờ tới khi nó nghỉ. Ở nơi khác, lệnh chờ vẫn nằm trong lượt.
- **Coordinator cài phụ thuộc**, bằng lệnh `Setup` của profile, trước job code đầu tiên của phần việc, sau khi
  bản đề xuất nêu lệnh đó được duyệt, với các bước kiểm tra sẵn có chạy trước và sau. Các lệnh nặng chỉ lần
  lượt chạy qua một lệnh do người duyệt chỉ định. Kit không nêu tên lệnh nào, và bản đề xuất nói rõ khi không
  có; khi đó các job code vẫn chạy song song.

## Hệ quả

- Câu hỏi bằng văn bản thường tới được người cần trả lời, và câu trả lời có đường về job.
- Quy tắc không gõ vào pane không có câu hỏi đang mở có thêm hai ngoại lệ hẹp: câu trả lời cho một dòng
  `stop:` chưa được trả lời, và câu nhắc.
- Gợi ý mà agent hiện trong ô nhập của chính nó có thể bị nhầm là chữ đã gõ, khiến job đứng chờ tới khi có
  người xem. Một spike sẽ đo điều này trước.
- Lệnh đã xong mà agent không được gọi dậy thì chỉ được phát hiện vào giờ job đã ghi, không phải ngay lập tức.
- Lệnh cài tốn đĩa và thời gian cho mỗi phần việc có code. Lần cài đầu trong một bản clone có thể làm đổi cấu
  hình git, và người dùng sẽ được hỏi về việc đó.
- Trong repo có trình quản lý hook, worktree đã cài sẽ chạy hook khi commit, nên một lần chạy không người trực
  ở đó sẽ gác lại những chuỗi mà hiện nay đi qua được. Bản đề xuất nói rõ điều này.
- ADR 0016 giữ nguyên: không có thêm gate nào đủ điều kiện, và không gì trả lời thay người.

## Phương án đã loại

- **Đoán từ màn hình của pane đang nghỉ.** Phải đoán đâu là câu hỏi, trong khi một file ghi rõ được.
- **Chỉ dặn job đừng kết thúc lượt khi còn lệnh đang chạy.** Harness vẫn có thể kết thúc lượt.
- **Thêm trạng thái thứ năm cho lần chờ đó, hoặc dựa vào thông tin tiến trình của multiplexer.** Job vẫn đang chạy,
  và không phải multiplexer nào cũng báo tiến trình. Thông tin đó chỉ là bằng chứng thêm nếu có.
- **Bắt mọi câu hỏi đi qua hộp thoại.** Không phải CLI nào của agent cũng có, và câu hỏi dài không vừa.
- **Xóa ô nhập trước khi gửi.** Làm mất chữ người ta viết.
- **Kết thúc lượt mà không có lệnh chờ**, trông vào việc người dùng hỏi. Sẽ có gate không ai thấy.
- **Để mỗi job tự cài.** Cache của package và cấu hình git chung nằm ngoài worktree của job.
- **Tạo liên kết tới package của cây chính.** Job sẽ ghi vào cây chính qua liên kết đó.
- **Một file khóa dùng chung giữa các job.** File nằm ngoài worktree của chúng, và job chết sẽ giữ khóa mãi.
- **Mỗi lúc chỉ một job code.** Bỏ mất lý do để chạy các phần việc song song.
