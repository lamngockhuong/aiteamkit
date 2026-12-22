---
title: "ADR 0014: Benchmark của kit là một bộ chạy riêng trong tests/bench/"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-05
updated: 2026-11-05
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-11-05, qua chỉ thị cho agent.

# ADR 0014: Benchmark của kit là một bộ chạy riêng trong tests/bench/

Design: `docs/records/design/261105-0300-atk-benchmark.md`

## Bối cảnh

Repository mới kiểm tra được file có đúng định dạng không và một câu yêu cầu sẽ gọi tới skill nào.
Chưa có gì đo xem skill có làm tốt việc của mình không, có dừng đúng chỗ cần người quyết định không,
và dùng kit có hơn dùng chính model đó mà không có kit hay không. Skill luôn dừng lại chờ duyệt, nên
benchmark phải đóng vai những người đứng giữa các bước, mà vẫn không để skill tự duyệt kết quả của
mình, điều bị cấm ở quy tắc 2 của `plugins/atk/shared/team-roles.md`.

## Quyết định

Viết một bộ chạy bằng Node trong `tests/bench/`, trước mắt chỉ cho Claude Code, chạy các kịch bản
trên một dự án mẫu được dựng mới cho từng lần chạy. Mỗi kịch bản chạy N lần ở hai nhánh so sánh: có
nạp `atk` và không nạp. Giữa các lượt hội thoại, một thành phần trả lời câu hỏi dựa trên bảng dữ
kiện cố định và không bao giờ duyệt. Giữa các bước, bộ chạy duyệt artifact bằng cách sửa trạng thái
trong file, đúng như người duyệt tự sửa, và đồng ý commit hay push bằng một lượt nói với tư cách
người duyệt. Skill có dừng đúng gate không, test ẩn có qua không và trạng thái git ra sao thì kiểm
tra bằng code; chất lượng artifact thì do một model khác chấm theo rubric. Phần cô lập môi trường
của bộ chạy trigger trong `atkx:skill-eval` được export ra để dùng lại, không chép.

## Hệ quả

- Không có gì được phát hành kèm: fixture, test ẩn và đáp án đều nằm ngoài cả hai plugin.
- Lần đầu tiên repository có một phép kiểm tra tốn tiền để chạy, nên nó không nằm trong
  `tests/verify.sh`.
- `trigger-run.mjs` export các hàm cô lập, và CLI của file này phải chạy y như trước.
- Benchmark chỉ chạy được nếu `claude -p --resume` giữ được câu hỏi của skill qua các lượt. Ngày
  2026-11-05 đã đo trên `atk:intake` với Claude Code 2.1.318 và thấy giữ được.
- Benchmark chạy bằng tay, mỗi kịch bản tối đa ba lần, và kết quả chỉ để tham khảo: không commit,
  không chặn bản phát hành nào.
- Chưa đo được Codex và Cursor cho tới khi bộ chạy có driver cho hai harness này.

## Phương án đã loại

- **`claude plugin eval`.** Công cụ này so được có plugin với không có plugin, nhưng không cho viết
  sẵn lượt hội thoại thứ hai, nên không chạy được chuỗi skill hay phần phỏng vấn; không có bộ chấm
  chạy code, nên không có test ẩn và không xem được trạng thái git; case lại phải đặt trong plugin,
  nên ai cài cũng chép theo fixture. Sẽ xem lại nếu những điểm này thay đổi.
- **Thêm chế độ `--bench` vào `atkx:skill-eval`.** Phạm vi của skill này không gồm việc so có skill
  với không có skill, đối tượng đánh giá là skill của một dự án chứ không phải kit, và bản cài
  `atkx` sẽ phải kèm fixture.
