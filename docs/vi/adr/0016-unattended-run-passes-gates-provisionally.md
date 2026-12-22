---
title: "ADR 0016: Chạy không người trực, atk:orchestrate chỉ tạm cho qua các gate đủ điều kiện, không bao giờ trả lời thay"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-08
updated: 2026-11-08
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-11-08, qua chỉ thị cho agent.

# ADR 0016: Chạy không người trực, atk:orchestrate chỉ tạm cho qua các gate đủ điều kiện, không bao giờ trả lời thay

Design: `docs/records/design/261108-1246-orchestrate-unattended-run.md`. Tài liệu yêu cầu:
`docs/records/requirements/261105-0310-auto-run-with-batched-decisions.md`.

## Bối cảnh

Một lần chạy dài của `atk:orchestrate` mà không ai theo dõi thì gặp gate nào cũng đứng lại: gate nào
cần một người không có mặt trong phiên thì cả chuỗi việc của gate đó phải gác lại, và trong lúc đó
không có gì được làm tiếp. Yêu cầu ban đầu là để agent quyết định nhân danh Tech Lead hay PM. Làm
vậy sẽ phá ba quy tắc nền tảng của kit: phê duyệt là việc của chính người duyệt (quy tắc 2 của
`plugins/atk/shared/team-roles.md`), không skill nào được ghi lại một quyết định mà team chưa đưa ra
(quy tắc 3), và skill điều phối chỉ chuyển gate tới người chứ không bao giờ trả lời thay
(`plugins/atk/shared/host-capabilities.md`, "A gate is relayed, never answered"). Maintainer chọn
cách khác: agent chỉ đề xuất, lần chạy tạm đi tiếp, và sau đó một người quyết định từng gate như
vậy. Sáu câu hỏi của tài liệu yêu cầu đã được maintainer trả lời ngày 2026-11-05.

## Quyết định

`atk:orchestrate` có thêm `--unattended`. Khi bật cờ này, chỉ các gate thuộc một bảng điều kiện cố
định mới được tạm cho qua: một lựa chọn trong bản nháp không làm đổi phạm vi, bước xác nhận plan mức
medium của một job sửa lỗi, hoặc bước chờ duyệt một artifact mà skill sau phải đợi. Điều kiện bắt
buộc là mọi lens agent của các vai trò phụ trách gate đó, không biết gì trước và không được cho xem
đề xuất của skill, đều chọn đúng phương án mà skill của job đề xuất. Job ghi câu hỏi là còn mở, đứng
tên người phụ trách, kèm một dòng `Provisional:`, và gate trở thành một mục trong hàng đợi quyết
định thuộc trạng thái của lần chạy. Mọi gate khác, và mọi trường hợp bất đồng, đều gác chuỗi việc
lại như hiện nay. Một chuỗi chỉ được làm tiếp trên tối đa một artifact loại đó chưa duyệt, và mỗi
lần chạy tạm cho qua tối đa tám gate. Mục nào bị từ chối thì làm lại từ commit gốc, theo một
proposal record mới đã được duyệt; nhánh tạm được giữ lại làm bằng chứng. Khi có người trả lời một
gate ngay trong phiên, lần chạy từ đó trở thành có người trực, và chỉ quay lại chế độ không người
trực khi người đó nói mình không còn ở đó nữa.

Quy tắc này nằm trong một file tham chiếu của `atk:orchestrate`. Các file shared chỉ thêm những gì
job, skill và run trace buộc phải biết: một gạch đầu dòng trong `host-capabilities.md`, một mệnh đề
trong quy tắc 5, một trường ở dòng `stop:` của job, và kết quả `provisional` cho dòng `gate` của run
trace.

## Hệ quả

- Người vắng mặt quay lại sẽ thấy việc đã làm xong cùng một hàng đợi cần quyết, chứ không phải một
  loạt chuỗi việc đang gác lại.
- Agent không quyết thay ai điều gì: không đổi trạng thái nào, không làm việc nào phải xin đồng ý,
  và record nào cũng ghi rõ lens agent là agent, câu trả lời của nó là đề xuất.
- Phần làm dựa trên một gate tạm cho qua có thể phải bỏ đi. Bị từ chối thì tốn công làm lại trên
  máy, và kit không bao giờ tự chạy lại khi chưa được yêu cầu.
- Mỗi lần chạy dùng tối đa 24 lens agent, con số này được nêu trong proposal trước khi chạy.
- Hộp hỏi quyền của CLI vẫn cần người trả lời. Trong chế độ này, job nào chạy theo cách có thể hiện
  hộp hỏi quyền thì hoặc hết thời gian chờ (pane), hoặc chỉ được đề xuất khi người duyệt xác nhận là
  sẽ không hiện (subagent).
- Dòng `gate` của run trace có thêm kết quả thứ tư; `atk:tailor` đọc được mà không cần thêm loại sự
  kiện.

## Phương án đã loại

- **Cho agent quyết định nhân danh vai trò.** Đây là yêu cầu ban đầu. Làm vậy là ghi lại những quyết
  định không ai đưa ra, trái quy tắc 3, và một phê duyệt không ai cho, trái quy tắc 2.
- **Thêm cờ `--provisional` vào từng skill có gate.** Người dùng có thể chạy riêng skill với cờ này
  và cho skill vượt qua gate của chính nó mà không ai kiểm tra; job chạy bằng subagent thì lại không
  tạo được lens agent.
- **Gác lại tất cả, cuối lần chạy mới gom câu hỏi.** Giữ được mọi quy tắc nhưng không làm được gì
  khi người dùng vắng mặt, mà đó mới là nhu cầu.
- **Đi tiếp theo đa số lens agent.** Các agent chạy cùng một model mà đồng ý với nhau thì không nói
  lên nhiều, còn nghiêng về một agent là coi agent đó như chính vai trò.
- **Một file ủy quyền duyệt trước, cho phép agent tự chọn ở một số gate.** Đã cân nhắc khi phỏng vấn
  để viết yêu cầu nhưng lần này chưa chọn; sau này có yêu cầu thì có thể thêm.
