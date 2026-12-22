---
title: "ADR 0008: atk:review xét lỗ hổng trong quy tắc cho agent có hay gặp không, và khi sửa thì để tình huống chưa có quy tắc cho một mặc định chung"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-21
updated: 2026-10-21
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-10-21, qua chỉ thị cho agent. Cùng ngày 2026-10-21, theo chỉ thị của
người duyệt, ADR quay về `IN REVIEW` để bổ sung Q3 và Q4, hai câu được trả lời trong lúc viết code,
rồi được duyệt lại. Cũng trong ngày 2026-10-21 và theo chỉ thị của người duyệt, ADR được sửa để bổ
sung Q5 đến Q8 của design, trả lời khi review PR #141, và vẫn giữ `APPROVED`.

# ADR 0008: atk:review xét lỗ hổng trong quy tắc cho agent có hay gặp không, và khi sửa thì để tình huống chưa có quy tắc cho một mặc định chung

Design: `docs/records/design/261021-0450-review-severity-by-reach.md`

## Bối cảnh

`atk:review` chỉ căn cứ vào hậu quả để xếp mức nghiêm trọng của finding, và không cho bác một nghi
vấn với lý do nó khó xảy ra. Với code thì như vậy là đúng. Nhưng phần lớn quy tắc của kit là văn
xuôi để agent làm theo. Muốn xác nhận một lỗ hổng trong loại quy tắc này chỉ cần đọc, nên lỗ hổng
nào cũng lên tới `SHOULD FIX`, dù hiếm khi có ai gặp. Mục `Fix` của mỗi finding lại phải là một thay
đổi cụ thể, mà với tình huống chưa được định nghĩa thì thay đổi đó là viết thêm một mệnh đề. Vòng
review và sửa thì sửa hết mọi `SHOULD FIX`.

Ở PR #139, cách làm này kéo theo bốn vòng review. Có hai lần, finding `BLOCKING` của vòng sau sinh
ra từ chính cách sửa mà vòng trước gợi ý và người sửa làm theo nguyên văn. File
`plugins/atk/shared/run-trace.md`, lần chạy nào cũng phải đọc, phình từ 21.028 lên 24.781 byte.

## Quyết định

- Finding về một quy tắc viết cho agent phải ghi `Reach: ordinary` hoặc `Reach: edge`. Finding
  `edge` chỉ là `NIT`, trừ khi hậu quả thuộc năm loại mà kit không bao giờ chấp nhận: quyết định hay
  phê duyệt của một vai trò bị đưa ra mà không qua người phụ trách; lộ bí mật hay dữ liệu của một
  người; làm một việc phải xin đồng ý mà chưa được đồng ý; mất lịch sử hoặc phần việc chưa commit;
  phá vỡ một contract công khai. Năm loại này ghi cố định trong `review/SKILL.md`, là mức sàn của
  kit. Dự án muốn thêm loại của mình thì ghi một quy tắc có mức nghiêm trọng vào review checklist
  của dự án, và `Reach` không bao giờ hạ được mức đó. Tình huống đã thấy trong một lần chạy thì tính
  là `ordinary`, không có giá trị thứ ba. Cách xếp mức cho code giữ nguyên như hiện nay.
- Quy tắc 5 của `shared/team-roles.md` có thêm mặc định cho tình huống chưa quy tắc nào nói tới: nói
  rõ là chưa có quy tắc; hỏi người đang chạy skill nếu họ có quyền trả lời, còn không thì hỏi người
  mà quy tắc 3 giao quyết định đó; nếu người này không có mặt trong phiên thì ghi một câu hỏi mở
  đứng tên họ; không hỏi được ai thì dừng. Với quy tắc mà một lần chạy `atk` tuân theo, lỗ hổng nào
  mặc định này đã xử lý đúng thì không phải là finding. File agent của riêng dự án không có mặc định
  đó, nên lỗ hổng ở đấy được xếp theo mức độ hay gặp, và `ordinary` tính theo người dùng của bất cứ
  thứ gì chạy theo quy tắc đó.
- Mục `Fix` của finding có ba dạng: sửa câu sai; nhường cho mặc định, tức là bỏ câu đang đoán cách
  xử lý một tình huống mà mặc định đã trả lời; hoặc thêm quy tắc. Nếu câu sai cũng chính là một câu
  đoán như vậy và mặc định trả lời đúng, thì bỏ câu đó chứ không viết lại. Chỉ thêm quy tắc khi mặc
  định cho kết quả sai trong một trường hợp thường gặp, hoặc trong bất kỳ trường hợp nào có hậu quả
  thuộc năm loại trên, hoặc khi file agent không chịu quy tắc 5 có một tình huống cần câu trả lời mà
  file chưa nêu. Quy tắc được thêm phải kể ra những tình huống mới mà nó mở ra.
- `atk:fix` cùng vòng review và sửa chọn dạng đầu tiên đủ để xóa finding. Cách sửa được gợi ý chỉ là
  gợi ý, và record ghi lại dạng đã chọn.

## Hệ quả

- Finding `SHOULD FIX` về quy tắc cho agent sẽ ít đi, và mỗi vòng sửa viết thêm ít mệnh đề hơn. Đây
  mới là kỳ vọng, chưa đo.
- Mỗi lần chạy đọc thêm khoảng 400 byte, nằm ở quy tắc 5.
- Người review phải tự đánh giá mức độ hay gặp, nên có thể đánh giá sai. Finding nào không đánh giá
  được thì tính là `ordinary`: có sai cũng chỉ tốn thêm một `SHOULD FIX`, chứ không để lọt lỗi ở mức
  `NIT`.
- Báo cáo cũ không ghi `Reach`, và được hiểu là chưa đánh giá.

## Phương án đã loại

- **Chỉ sửa `atk:fix` và vòng review và sửa.** Cách xếp mức vẫn sai. Mỗi `SHOULD FIX` mà người sửa
  từ chối sẽ thành một tranh chấp phải đưa lên Tech Lead.
- **Giới hạn số finding của mỗi lần review, hoặc chỉ cho review một vòng.** Giới hạn kiểu này bỏ
  finding theo số lượng chứ không theo mức nặng nhẹ. Finding `BLOCKING` của lần review lúc 04:08 nằm
  trong số 58 finding.
- **Không làm gì, chờ run trace làm lộ lỗ hổng.** Khi đó, chuyện duyệt nhầm người chỉ được phát hiện
  sau khi đã xảy ra trong một team.
