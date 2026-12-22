---
title: "ADR 0009: Team chọn model cho các agent do atk tạo ra, khai báo trong profile"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-22
updated: 2026-10-23
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-10-23, qua chỉ thị cho agent.

# ADR 0009: Team chọn model cho các agent do atk tạo ra, khai báo trong profile

Design: `docs/records/design/261022-0830-agent-model-from-profile.md`

## Bối cảnh

Không skill hay agent nào của `atk` chỉ định model, nên agent do skill tạo ra đều chạy bằng model mà
harness chọn, thường là model của phiên. Trong khi đó, chi phí của một lần chạy bị nhân lên chính ở
các agent này: review tạo một agent mỗi vòng và nhiều hơn khi có `--parallel`, phản biện tạo một
agent cho mỗi góc nhìn, còn bảy skill giao phần đọc diện rộng cho một agent. Theo tài liệu đọc ngày
2026-10-22, Claude Code, Cursor và Codex đều cho bên gọi chỉ định model khi tạo agent. Chọn model rẻ
hơn là chấp nhận đánh đổi giữa chi phí và khả năng tìm ra lỗi của review. Quyết định đó thuộc về một
vai trò trong team, không phải của kit.

## Quyết định

Phần Team của `.atk/profile.md` có thêm hai dòng tùy chọn, `Reading agent model` và
`Review agent model`. Mỗi dòng là danh sách các cặp `<harness> <model>`, hoặc `inherit`. Khi tạo
agent thuộc loại nào trên harness nào, skill truyền model mà dòng tương ứng ghi cho harness đó; nếu
thiếu dòng này hoặc dòng không nhắc tới harness đang dùng thì không truyền gì. Lần chạy ghi model đã
yêu cầu ngay cạnh số agent nó tạo. Harness không nhận model lúc tạo agent thì vẫn tạo như hiện nay,
và lần chạy nói rõ là dòng đó không được áp dụng.

Model của phiên, reviewer band 1 của `atk:review` và mọi agent có ghi file, tức các job của
`atk:orchestrate`, không bao giờ thuộc phạm vi của hai dòng này. Kit không đưa sẵn tên model nào và
cũng không kiểm tra tên model.

## Hệ quả

- Dự án không ghi gì thì mọi harness vẫn chạy y như hiện nay.
- Team có thể giảm chi phí đọc diện rộng mà không đụng tới review, hoặc giảm cả hai, chỉ bằng cách
  sửa profile. Muốn quay lại thì xóa dòng đó đi.
- Trên Claude Code và Codex, model truyền lúc tạo agent được ưu tiên hơn model mặc định mà một người
  tự đặt cho subagent của mình. Điều này chỉ áp dụng cho agent của kit, và chỉ khi team đã ghi model
  cho harness đó. Tổng số agent mà lần chạy nêu ra có cho thấy điều này.
- Chưa đo xem model review rẻ hơn có bỏ sót finding hay không. Khi trả lời Q1 của design, Tech Lead
  vẫn cho phép cả hai dòng, và báo cáo review ghi rõ từng vòng chạy bằng model nào.
- Tài liệu của Cursor nói có dùng model được truyền lúc tạo agent, nhưng ở đây chưa đo.
  `docs/system-architecture.md` ghi rõ thông tin này lấy từ tài liệu, theo câu trả lời cho Q2 của
  design.

## Phương án đã loại

- **Chỉ hướng dẫn dùng model mặc định cho subagent của harness, không sửa skill nào.** Một giá trị
  sẽ áp cho mọi subagent, kể cả agent viết code của `atk:orchestrate`, nên không thể hạ model của
  phần đọc mà không hạ luôn các agent đó. Tài liệu của Cursor cũng không nói tới mặc định nào như
  vậy. Khi profile không ghi gì, mỗi người vẫn tự dùng được cách này.
- **Thêm một agent chỉ đọc thứ hai, khai báo model rẻ hơn trong frontmatter.** Khi đó kit là bên
  chọn model, tên model không có nghĩa gì trên Cursor hay Codex, và cứ mỗi đợt ra model mới lại lỗi
  thời.
- **Thêm trường `model:` vào từng `SKILL.md`.** Kit cũng là bên chọn, và trên Claude Code trường này
  đổi luôn model của phiên trong lượt đó, đè lên lựa chọn của người dùng.
