# Tổng quan dự án (PDR)

## atk là gì

`atk` (AI Team Kit) là plugin gồm 25 skill, đi theo trọn vòng đời phát triển phần mềm của **một team
dự án trong công ty**. Claude Code, Cursor và OpenAI Codex CLI dùng chung một bộ nội dung.

Phần lớn skill cho ra một tài liệu Markdown để team review, phê duyệt rồi chuyển cho người chưa từng
tham gia cuộc trao đổi ban đầu: tài liệu yêu cầu, bản tóm tắt cho người mới nhận việc, bảng ước lượng,
thiết kế kỹ thuật, tài liệu tham chiếu của một API hay một bảng dữ liệu, bảng chia task, tài liệu quy
ước, kế hoạch triển khai, kết quả review, test plan, báo cáo kiểm chứng, bản phát hành, postmortem sự
cố, biên bản retro, tài liệu onboarding và tài liệu bàn giao.

Có một skill không viết tài liệu nào: `atk:init` chỉ ghi lại thông tin của dự án, để các skill khác
dùng đúng lệnh test và cách chia tầng của dự án đó chứ không phải đoán.

Có một skill chỉ để lại run trace: `atk:help` đọc profile nói trên, các tài liệu cùng trạng thái phê
duyệt của chúng và nhánh hiện tại, rồi cho biết nên chạy skill nào tiếp theo và việc gì đang chờ ai.

Các skill còn lại sửa code. Làm ticket, sửa bug, kiểm chứng kết quả đều là việc hằng ngày của một
team, nên bộ kit có đủ. Khác với trợ lý lập trình cho một người, chúng biết dừng đúng chỗ: gặp quyết
định thuộc về một vai trò nào đó thì dừng lại chờ, và chỉ kết thúc khi người review đã có cái để đọc.

Nói vậy là nói về điểm dừng của skill, không phải về số người trong dự án. Một người kiêm mọi vai trò
vẫn dùng được kit, nhưng các gate không vì thế mà nới lỏng: người đó vẫn phải tự mình duyệt, như bất
kỳ người duyệt nào. Quy tắc này nằm ở `plugins/atk/shared/team-roles.md`.

## Vấn đề mà atk giải quyết

Phần lớn công cụ AI hỗ trợ lập trình được làm ra cho một lập trình viên làm việc một mình. Team dự án
trong công ty lại vấp ở chỗ khác, và đó là lỗi quy trình chứ không phải lỗi code:

- Yêu cầu chỉ là ba câu chat, đến tay dev mà không có tiêu chí nghiệm thu.
- Ước lượng chỉ có con số, không có căn cứ, nên chẳng ai phản biện được và lần sau cũng chẳng rút ra
  được gì.
- Quyết định thiết kế chốt trong một luồng chat, sáu tháng sau không ai tìm lại được.
- Review để lỗi mất dữ liệu nằm lẫn với góp ý đặt tên trong cùng một danh sách comment.
- Bản phát hành lên production mà không ai ghi lại cách rollback.
- Phân tích sự cố lại thành chuyện lỗi của ai, thay vì tìm ra lỗ hổng của hệ thống.
- Một người nghỉ việc, và chỉ người đó biết cách xử lý một bước deploy rất dễ hỏng.

`atk` biến các bước này thành quy trình lặp lại được, có bằng chứng đi kèm và có tên người chịu trách
nhiệm.

## Mục tiêu

1. **Mặc định làm việc theo kiểu team.** Người viết và người duyệt tách riêng. Tài liệu nào cũng có
   trạng thái phê duyệt. Câu hỏi mở nào cũng ghi tên người phải trả lời.
2. **Có bằng chứng rồi mới khẳng định.** Skill đọc repo, lịch sử git, CI và tracker trước khi hỏi, và
   dẫn nguồn cho những gì tìm được.
3. **Ai có quyền thì người đó quyết.** Skill chỉ soạn thảo và so sánh. Phạm vi, độ ưu tiên, deadline,
   báo giá, tuân thủ và quyết định go hay no-go là việc của từng vai trò.
4. **Không phụ thuộc công cụ.** Nội dung gốc luôn là file Markdown, tracker chỉ giữ đường dẫn tới đó.
5. **Người vắng mặt đọc vẫn hiểu.** Tài liệu nào cũng được viết cho người không dự buổi họp.
6. **Gọi được bằng ba ngôn ngữ.** Yêu cầu bằng tiếng Anh, tiếng Việt hay tiếng Nhật đều gọi đúng cùng
   một skill. Description chỉ ghi trigger tiếng Anh, còn trigger eval có case ở cả ba ngôn ngữ để kiểm
   tra điều đó. Mới đo cho `review`, `qa` và `fix`; với các skill khác, phải có người chạy phép đo thì
   mới phát hiện được sai lệch (ADR 0015).

## Không nằm trong phạm vi

- **Vận hành hạ tầng của team.** `atk` viết checklist phát hành và runbook. Chạy deploy, chạy pipeline
  và quản lý tài khoản cloud vẫn do công cụ riêng của team đảm nhận.
- **Phụ thuộc vào bộ kit khác.** Skill chỉ cần những gì có sẵn trong `atk` và chính dự án đang làm.
  Không skill nào giao việc cho lệnh của kit khác, vì team chỉ cài mỗi `atk` sẽ bị kẹt ở đó.
- **Thay thế tracker hay công cụ quản lý test.** `atk` tạo ra nội dung, còn lưu trữ là việc của công cụ.
- **Quyết định thay team.** Không skill nào tự duyệt kết quả của mình, cam kết thay team hay tuyên bố
  bản phát hành đã sẵn sàng. Dự án một người cũng vậy: tác giả và người duyệt là cùng một người, nhưng
  duyệt hay không vẫn do người đó quyết.
- **Đánh giá nhân sự.** Không skill nào đưa ra nhận xét về một cá nhân, và skill retro cấm hẳn điều đó.
- **Áp đặt một phương pháp luận.** Cách dùng từ nghiêng về Scrum (sprint, story, point), nhưng skill
  nào cũng làm việc được với person-day, milestone và phase.

## Đối tượng sử dụng

Các team dự án ở công ty phần mềm, thường từ năm đến mười lăm người, hay làm với khách hàng bên ngoài
và thường dùng lẫn tiếng Việt, tiếng Nhật, tiếng Anh. Danh sách vai trò nằm trong
`plugins/atk/shared/team-roles.md`.

## Tiêu chí thành công

- Người mới vào dùng được kết quả của bất kỳ skill nào mà không phải hỏi lại tác giả.
- Đọc tài liệu nào cũng biết các câu hỏi mở đang do ai phụ trách.
- Team có thể dùng thử từng skill một, không cần dùng cả hai mươi tư skill còn lại.
