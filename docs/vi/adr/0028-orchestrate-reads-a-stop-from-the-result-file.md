---
title: "ADR 0028: atk:orchestrate đọc file kết quả để biết vì sao job dừng, chỉ gửi khi ô nhập trống, và tự cài phụ thuộc"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-27
updated: 2026-12-27
ticket: "#274"
---

Lam Ngoc Khuong duyệt ngày 2026-12-27, qua chỉ thị cho agent.

# ADR 0028: atk:orchestrate đọc file kết quả để biết vì sao job dừng, chỉ gửi khi ô nhập trống, và tự cài phụ thuộc

Design: `docs/records/design/261227-0555-274-orchestrate-pane-job-gaps.md`. ADR này bổ sung cho ADR 0003
và ADR 0016, không thay thế ADR nào.

## Bối cảnh

`atk:orchestrate` chạy job bằng các agent trong pane của terminal, và chủ yếu dựa vào trạng thái mà
multiplexer báo để biết job tới đâu. Trạng thái đó không cho biết đủ:

- agent vừa hỏi một câu bằng văn bản thường trông giống hệt agent đã làm xong, nên câu hỏi có thể bị ghi
  thành job hỏng, kể cả khi chạy với `--unattended`;
- agent có lệnh chạy lâu bị harness chuyển sang nền cũng trông như vậy, dù khi lệnh xong nó sẽ tự làm
  tiếp; trường hợp này đã gặp ngày 2026-12-27, ở ngoài skill này;
- pane trông như đang sẵn sàng có thể đang chứa một dòng người dùng gõ dở, hoặc một câu hỏi mà
  multiplexer không nhận ra;
- trong lúc chờ, bên điều phối chiếm luôn lượt nên người dùng không nói chuyện được với nó;
- worktree mới chưa cài phụ thuộc nào, và không chỗ nào nói ai phải cài.

Những chỗ thiếu này được tìm ra khi đọc lại nội dung skill, trong issue #274. Chưa điểm nào được tái hiện
bằng cách chạy thật skill này.

## Quyết định

- **File kết quả cho biết vì sao job dừng.** Ở mọi lần chạy, trước khi hỏi, job ghi dòng `stop:` và
  `state: needs-person`; được trả lời thì việc đầu tiên là ghi `state: running`. Agent đang nghỉ mà còn
  dòng `stop:` chưa được trả lời thì đó là một gate. Agent đang chờ lệnh của chính nó thì ghi vào dòng
  `waiting on:`, kèm giờ cần xem lại; bên điều phối chờ tiếp, và thời gian đó vẫn tính vào thời hạn của
  job. Agent đang nghỉ mà không có dòng nào trong hai dòng trên, hoặc đã quá giờ hẹn, thì được nhắc một
  lần bằng một câu cố định; nhắc rồi mà file vẫn không đổi thì job bị coi là hỏng. Chỉ khi agent không
  còn nữa mới ghi `agent ended` mà không cần nhắc.
- **Ô nhập còn chữ thì không gửi gì.** Lần nào trước khi gửi, bên điều phối cũng đọc ô nhập. Nếu còn chữ,
  nó không gửi, không xóa, và báo tên pane. Nếu không đọc được ô nhập, nó không gửi câu trả lời hay câu
  nhắc vào pane đang nghỉ, và bản đề xuất nói rõ điều đó. Với `--unattended`, câu hỏi ở một pane như vậy
  được gác lại với lý do `input not readable`, và câu tạm cho qua không được gửi.
- **Mặc định chờ ở nền** nếu harness có báo khi một lệnh kết thúc, và bản đề xuất ghi rõ điều đó. Khi còn
  job đang chạy, bên điều phối chỉ được kết thúc lượt nếu có một lệnh chờ còn sống theo dõi job đó. Với
  pane vốn đang nghỉ, lệnh chờ đợi lúc pane hết nghỉ, không bao giờ đợi lúc nó nghỉ. Nếu harness không
  báo được thì vẫn chờ trong lượt như trước.
- **Bên điều phối cài phụ thuộc** bằng lệnh `Setup` của profile, trước job code đầu tiên của mỗi phần
  việc. Lệnh này được nêu trong bản đề xuất và chỉ chạy sau khi bản đó được duyệt; các bước kiểm tra sẵn
  có chạy cả trước lẫn sau. Các lệnh nặng chỉ xếp lượt chạy khi người duyệt chỉ định một lệnh làm việc
  đó. Kit không nêu tên lệnh nào. Không có lệnh xếp lượt thì bản đề xuất nói rõ, và các job code vẫn chạy
  song song.

## Hệ quả

- Câu hỏi viết bằng văn bản thường tới được đúng người, và câu trả lời quay lại được với job.
- Quy tắc không gõ vào pane khi pane không hỏi gì có thêm hai ngoại lệ hẹp: câu trả lời cho một dòng
  `stop:` chưa được trả lời, và câu nhắc.
- Gợi ý do agent tự hiện trong ô nhập có thể bị nhầm là chữ người dùng gõ, khiến job đứng chờ cho tới khi
  có người xem. Một spike sẽ đo chuyện này trước.
- Nếu lệnh đã xong mà agent không được gọi dậy, phải tới giờ hẹn job đã ghi mới phát hiện ra, chứ không
  biết ngay.
- Mỗi phần việc có code tốn thêm dung lượng đĩa và thời gian cài. Lần cài đầu tiên trong một bản clone có
  thể làm đổi cấu hình git, và khi đó người dùng được hỏi.
- Trong repo có trình quản lý hook, worktree đã cài sẽ chạy hook mỗi khi commit. Vì vậy, một lần chạy
  không người trực ở đó sẽ phải gác lại những chuỗi mà hiện nay vẫn chạy qua được. Bản đề xuất nói rõ
  điều này.
- ADR 0016 giữ nguyên: không thêm gate nào đủ điều kiện, và không gì được trả lời thay người.

## Phương án đã loại

- **Nhìn màn hình của pane đang nghỉ rồi đoán.** Phải đoán xem đâu là câu hỏi, trong khi file có thể ghi
  rõ.
- **Chỉ dặn job đừng kết thúc lượt khi lệnh còn chạy.** Harness vẫn có thể tự kết thúc lượt.
- **Thêm trạng thái thứ năm cho lúc chờ đó, hoặc dựa vào thông tin tiến trình của multiplexer.** Job vẫn
  đang chạy, và không phải multiplexer nào cũng báo tiến trình. Nơi nào có báo thì cũng chỉ dùng làm bằng
  chứng phụ.
- **Bắt mọi câu hỏi phải qua hộp thoại.** Không phải CLI nào của agent cũng có hộp thoại, và câu hỏi dài
  thì không vừa.
- **Xóa ô nhập trước khi gửi.** Làm mất chữ người dùng đã gõ.
- **Kết thúc lượt mà không có lệnh chờ**, trông vào việc người dùng tự hỏi. Sẽ có gate không ai thấy.
- **Để mỗi job tự cài.** Cache của package và cấu hình git dùng chung đều nằm ngoài worktree của job.
- **Tạo liên kết tới package của cây chính.** Job sẽ ghi vào cây chính qua liên kết đó.
- **Dùng chung một file khóa giữa các job.** File đó nằm ngoài worktree của chúng, và job chết giữa chừng
  thì khóa bị giữ mãi.
- **Mỗi lúc chỉ chạy một job code.** Như vậy thì không còn lý do gì để chạy các phần việc song song.
