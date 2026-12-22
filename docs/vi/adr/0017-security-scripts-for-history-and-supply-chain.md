---
title: "ADR 0017: atk:security dùng script Node để quét lịch sử git và chuỗi cung ứng"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-08
updated: 2026-11-09
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-11-09, qua chỉ thị cho agent.

# ADR 0017: atk:security dùng script Node để quét lịch sử git và chuỗi cung ứng

Design: `docs/records/design/261108-2243-security-scripts.md`

## Bối cảnh

`atk:security` chỉ đọc code tại một commit. Bí mật đã xóa khỏi cây thư mục vẫn còn trong lịch sử của
mọi bản clone, và nếu dự án không tình cờ có sẵn công cụ quét lịch sử thì record chỉ ghi được là
lịch sử chưa quét. Chuỗi cung ứng của CI gồm action trỏ vào một tag có thể bị dời,
`pull_request_target`, nội dung từ event đưa thẳng vào bước shell, script chạy lúc cài đặt, và nguồn
package thứ hai. Checklist của skill có nhắc tới các mục này nhưng chưa có gì kiểm tra. Khi bàn giao
repository, khách hàng nhận trọn lịch sử, có cả email nhân viên và host nội bộ trong đó, mà trước
lúc bàn giao cũng chưa skill nào xem lại.

Tới nay, các phép kiểm tra cho kết quả giống nhau ở mọi lần chạy của kit gồm một khối `sh`,
`shared/secret-scan.md`, và các script Node của `atkx`, theo điều kiện của ADR 0002. Chưa skill
`atk` nào có script. Ngày 2026-10-14, maintainer đã cho phép, với điều kiện skill đầu tiên phải có
design và ADR đi kèm.

## Quyết định

`atk:security` có thêm `scripts/`. `history-scan.mjs` đi qua mọi commit của mọi ref để tìm chuỗi có
dạng bí mật và file chứa thông tin đăng nhập, khi có `--identities` thì tìm cả email nhân viên và
host nội bộ. `supply-chain-scan.mjs` đọc các workflow, manifest và lockfile được git theo dõi. Cả
hai import `scripts/lib/secret-shapes.mjs`, chỉ dùng thư viện chuẩn của Node và `git`, in ra một đối
tượng JSON, không bao giờ in giá trị tìm thấy hay hash của giá trị đó, không gọi mạng, và thoát với
mã `0` khi chạy xong, `3` khi mới chạy được một phần, `2` khi không chạy được. Còn mỗi kết quả có ý
nghĩa gì thì vẫn do file tham chiếu quy định: `references/supply-chain.md` và
`references/delivery-readiness.md`.

Các dạng bí mật được viết lại trong module này. Để chúng luôn khớp với `shared/secret-scan.md`,
`tests/verify.sh` chạy cả hai trên cùng một tập dòng rồi so nhãn. Cách xử lý các file nêu ở quy tắc
9 cũng được giữ khớp như vậy; script quét lịch sử không bao giờ đọc các file này. Script luôn yêu
cầu git xuất diff ở đúng một dạng, bất kể người dùng cấu hình thế nào, với cùng các tùy chọn mà bản
quét `sh` đang dùng, và so commit merge với mọi commit cha.

Cờ mới `--delivery` chạy cả hai script trên toàn bộ repository, kèm `--identities`. Domain nội bộ do
người dùng đưa vào, hoặc được đề xuất từ lịch sử rồi người dùng xác nhận. Kết quả là `READY` hoặc
`NOT READY`, kèm các lựa chọn để người phụ trách quyết, và lần chạy không tự thực hiện lựa chọn nào.
Kết quả vẫn là `NOT READY` cho tới khi người phụ trách xác nhận các ref đã quét là toàn bộ những gì
sẽ bàn giao, vì một bản clone chỉ có những gì đã fetch. Báo cáo ghi vào một thư mục có file ignore
riêng để không vào git, không bao giờ ghi vào repository đang bàn giao. Còn stdout, vì phiên sẽ đọc,
không bao giờ có host đầy đủ hay phần đứng trước dấu @ của email.

## Hệ quả

- `atk:security` là skill `atk` đầu tiên có script. `CLAUDE.md` và `docs/system-architecture.md`
  không còn ghi là chưa skill nào có.
- Các dạng bí mật nằm ở hai nơi và được giữ khớp bằng cách so hành vi, tương tự các bản sao của
  `atkx:doc-audit` được giữ khớp bằng cách so văn bản.
- Lần chạy nào có Node cũng quét lịch sử, nên "lịch sử chưa quét" trở thành ngoại lệ. Bí mật chỉ còn
  trong lịch sử vẫn là Critical cho tới khi người phụ trách đổi bí mật đó.
- `plugins/atk/shared/artifact-paths.md` có thêm một dòng thuộc nhóm derived cho báo cáo bàn giao.
- Maintainer phải tự cập nhật danh sách tên package phổ biến, `references/popular-packages.tsv`;
  script in ra ngày cũ nhất trong dữ liệu đã dùng.
- Máy không có Node thì không chạy được cả hai bản quét, và record ghi rõ điều đó.

## Phương án đã loại

- **Dùng khối `sh` như phần quét bí mật.** Dùng lại được các dạng bí mật mà không phải chép, nhưng
  không đọc được YAML, JSON hay TOML, không đo được khoảng cách chỉnh sửa giữa hai tên, và không báo
  được là mới quét một phần. Maintainer loại ngày 2026-11-08.
- **Chỉ dùng công cụ quét mà dự án đã có.** Không phải viết gì, nhưng phần lớn dự án không có công
  cụ nào, còn hai dự án có thì lại nhận hai kết quả khác nhau cho cùng một câu hỏi.
- **Lúc chạy mới đọc các dạng bí mật từ `shared/secret-scan.md`.** Chỉ phải giữ một bản, nhưng ai đó
  sửa câu chữ trong một file Markdown là bản quét hỏng ở mọi dự án, mà không có test nào chặn trước.
- **Đưa báo cáo bàn giao vào record bảo mật.** Record được commit vào chính repository đang bàn
  giao, nên khách hàng sẽ nhận luôn danh sách những gì bị lộ cùng với chính những thứ bị lộ.
