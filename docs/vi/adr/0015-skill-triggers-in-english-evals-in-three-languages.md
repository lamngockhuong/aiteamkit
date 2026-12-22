---
title: "ADR 0015: Trigger của skill viết bằng tiếng Anh, còn trigger eval giữ đủ ba ngôn ngữ"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-06
updated: 2026-11-06
ticket: none
---

# ADR 0015: Trigger của skill viết bằng tiếng Anh, còn trigger eval giữ đủ ba ngôn ngữ

Phép đo: mục "Đo trigger chỉ có tiếng Anh" trong `docs/trigger-eval-measurement.md`.

## Bối cảnh

Trước đây, `description:` nào của hai plugin cũng liệt kê trigger bằng cả tiếng Anh, tiếng Việt và
tiếng Nhật, vì các team dùng kit đặt yêu cầu bằng cả ba thứ tiếng. Quy tắc này dựa trên một giả định
chưa ai đo: muốn gọi tới skill bằng tiếng Việt hay tiếng Nhật thì description phải có sẵn cụm từ
trong ngôn ngữ đó.

Danh sách trigger không miễn phí. Đếm ký tự theo cách `tests/verify.sh` đếm description, danh sách
này, tính từ `Triggers on` đến hết và gồm cả các cụm tiếng Anh, chiếm 6.989 trên 19.866 ký tự
description của 25 skill `atk`, mà lại luôn nằm ở cuối. Khi liệt kê skill, Claude Code cắt bớt
description ở hai mức. Mức 1.536 ký tự mỗi skill thì không description nào của kit chạm tới, vì
`tests/verify.sh` giữ mỗi description trong 1.024 ký tự. Khi cài nhiều skill, Claude Code còn cắt
ngắn hơn nữa, và lần cắt này mới chạm tới danh sách trigger. Trong một phiên cài khoảng 200 skill,
chỉ `atk:estimate` còn nguyên, chín description bị cắt giữa danh sách trigger, và mười lăm
description bị cắt trước cả khi danh sách này bắt đầu.

## Quyết định

- `description:` chỉ liệt kê trigger bằng tiếng Anh. Yêu cầu tiếng Việt hay tiếng Nhật gọi được
  skill nhờ ý nghĩa của description tiếng Anh.
- `evals/trigger_evals.json` có case dương bằng cả tiếng Anh, tiếng Việt và tiếng Nhật, skill mới
  cũng vậy; thiếu case dương tiếng Việt hoặc tiếng Nhật thì `tests/verify.sh` báo lỗi. Các case này
  dùng để kiểm tra rằng yêu cầu bằng hai ngôn ngữ đó vẫn gọi được skill qua description tiếng Anh.
- Nếu đo thấy một case như vậy không còn gọi được skill, sửa description tiếng Anh cho rõ hơn rồi đo
  lại. Thêm lại cụm từ kia không phải cách sửa đầu tiên. Khi viết tiếng Anh kiểu nào cũng không gọi
  được, hoặc gọi được nhưng lấn sang case dương của skill bên cạnh, Tech Lead chọn một trong hai:
  thêm cụm từ bằng ngôn ngữ đó vào riêng description này, hoặc thu hẹp case. Tài liệu đo ghi lại đã
  chọn cách nào.

## Bằng chứng

Đo ngày 2026-11-06 bằng bộ chạy trigger của `atkx:skill-eval`, model sonnet, Claude Code 2.1.319,
mỗi case chạy hai lần: 64 case tiếng Việt và tiếng Nhật của `review`, `qa` và `fix`, với ba phiên
bản của toàn bộ 25 description. Bản ba ngôn ngữ, bản chỉ có tiếng Anh, và bản ngắn gồm ba cụm mỗi
ngôn ngữ đặt sau câu đầu tiên gọi đúng skill ở lần lượt 68, 68 và 70 trên 74 lần chạy dương. Ở 54
lần chạy âm, cả ba bản đều không gọi nhầm lần nào. Chênh lệch chỉ một hai lần chạy, nhỏ hơn mức phân
biệt được khi mỗi case chỉ chạy hai lần. 22 description `atk` còn lại và cả hai description `atkx`
đã đổi mà chưa chạy eval của chính mình; việc đó để lại cho một issue tiếp theo.

## Hệ quả

- Description của 27 skill trong hai plugin ngắn đi 3.396 ký tự, đếm cùng cách. Con số này chỉ gồm
  các cụm tiếng Việt và tiếng Nhật đã bỏ, khác với con số ở trên vốn tính cả danh sách. Nhờ vậy, khi
  có quá nhiều skill, mỗi description bị cắt ít hơn.
- Team đặt yêu cầu bằng tiếng Việt hay tiếng Nhật giờ dựa vào trigger eval, không còn dựa vào cụm từ
  trong description. Vì thế, nếu một lần sửa description làm hỏng các case này thì phải có người
  chạy phép đo mới phát hiện ra. Yêu cầu không gọi được skill nào cũng không để lại run trace, nên
  team gặp phải thì tự báo bằng một issue, ghi rõ câu yêu cầu và skill định gọi.
- Kết quả chỉ đúng với sonnet và ba skill đã đo. Với model nhỏ hơn, hoặc hai skill có ranh giới sát
  nhau hơn, có thể phải đo riêng rồi mới rút gọn description thêm.

## Phương án đã loại

- **Giữ danh sách ba ngôn ngữ.** Đo không thấy tốt hơn, lại tốn nhiều ký tự nhất, đúng ở phần hay bị
  cắt nhất.
- **Danh sách ngắn, ba cụm mỗi ngôn ngữ, đặt sau câu đầu tiên.** Cho kết quả đo tốt nhất nhưng chỉ
  hơn hai lần chạy, vẫn trong mức nhiễu, mà description nào cũng phải bảo trì thêm ngôn ngữ thứ hai
  và thứ ba.
