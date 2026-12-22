---
title: "ADR 0022: Tài liệu tham chiếu dẫn code theo khai báo, không theo số dòng"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-22
updated: 2026-12-22
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-12-22, qua chỉ thị cho agent.

# ADR 0022: Tài liệu tham chiếu dẫn code theo khai báo, không theo số dòng

## Bối cảnh

Trước đây, khi viết tài liệu tham chiếu loại `api`, `db`, `feature` và `screen`, `atk:spec` dẫn tới
code bằng `path:line`. Ở một dự án dùng skill này, trong 3.929 trích dẫn `path:line` kiểm tra được,
khoảng một phần tư đã trỏ sai dòng chỉ sau sáu ngày. Nội dung tài liệu không có gì sai: cứ mỗi lần
ai đó sửa phía trên dòng được dẫn thì dòng đó bị đẩy đi, còn trích dẫn vẫn đứng yên.

Số dòng thì hợp với record của một thời điểm, như review, báo cáo fix, báo cáo lệch hay plan, vì
người ta đọc nó cùng với commit ghi trong đó. Còn tài liệu tham chiếu thì được đọc cùng code hiện
tại, và được cập nhật ngay trên file cũ chừng nào code còn tồn tại. Vì vậy trích dẫn trong đó phải
còn đúng sau những lần sửa không làm đổi nội dung tài liệu.

Dự án đó có một quy ước dùng vẫn ổn: dẫn tới khai báo bằng tên. Nhưng `atkx:doc-audit` không đọc
được dạng này. `cite-check.mjs` bỏ qua `path#name` nằm trong backtick, còn bước xếp hạng lại đưa tài
liệu có ít trích dẫn số dòng lên đầu, nên tài liệu viết đúng quy ước sẽ bị xếp vào loại thiếu trích
dẫn.

## Quyết định

- Tài liệu tham chiếu dẫn tới khai báo bằng `path#name`; method hay trường thì dùng
  `path#Type.name`, file Markdown thì dùng anchor của heading. `#name` đứng ngay sau một trích dẫn
  khác là trỏ vào cùng file đó. Chỉ ghi `path` khi nội dung được dẫn không thuộc khai báo nào, như
  comment đầu file hay code ở cấp file. Nhiều khai báo liền nhau thì dẫn bằng tên đầu tiên. Không
  trích dẫn nào ghi số dòng. Quy tắc này nằm ở `shared/spec-docs.md`, cùng với cách dẫn code không
  có tên khai báo riêng: SQL migration dẫn theo đối tượng mà nó tạo hoặc sửa, file cấu hình dẫn theo
  đường dẫn key, bảng route ở cấp file thì chỉ ghi path.
- Mỗi lần ghi tài liệu, kể cả `--sync`, đều chuyển hết `path:line` còn sót trong toàn bộ tài liệu.
  Từng trích dẫn được đọc tại commit mà `git blame` chỉ ra cho đúng dòng tài liệu chứa nó, chứ không
  phải commit sửa tài liệu gần nhất, vì lần sửa sau có thể không đụng tới những trích dẫn khác vốn
  đã sai từ trước. Khai báo tìm thấy được đối chiếu với câu văn đang dẫn tới nó, vì số dòng có thể
  sai ngay từ hôm viết. Không khớp thì tìm khai báo đúng trong code; tìm không ra thì liệt kê trích
  dẫn đó trong phần tổng kết của lần chạy, không đoán. Việc chuyển đổi không làm đổi cam kết nào nên
  `status` giữ nguyên.
- `--check` báo trích dẫn có path hoặc tên không còn tồn tại là `stale citation`, mức `minor`, và
  vẫn kiểm tra mục đó theo nội dung nó viết: đổi tên khai báo chỉ là đổi địa chỉ, không đổi hành vi,
  nên không bao giờ tính là lệch. `path:line` còn sót trong tài liệu là `rule breach`, mức `minor`.
- `cite-check.mjs` đọc được `path#name` và `#name` đi sau, kiểm tra tên có trong file không, không
  có thì báo `name-missing`, và đếm `withName` bên cạnh `withLine`. Bước xếp hạng đưa lên đầu những
  tài liệu có ít trích dẫn chính xác, tính cả loại theo dòng lẫn loại theo tên.
- Trích dẫn theo số dòng vẫn dùng ở đúng chỗ của nó: mọi record của một thời điểm, kể cả các finding
  trong báo cáo lệch, vẫn giữ `path:line`.

## Phương án đã loại

- **Giữ `path:line` và cập nhật số dòng mỗi lần sync.** Sync chỉ đụng tới phần liên quan tới thay
  đổi, nên số dòng ở phần còn lại vẫn sai dần. Còn nếu lần ghi nào cũng cập nhật cả tài liệu thì
  thành một lần viết lại không ai review nổi, đúng kiểu viết lại mà phạm vi của sync được đặt ra để
  ngăn.
- **Chỉ ghi path.** Sửa code thế nào cũng không sai, nhưng người đọc phải tự dò trong một file dài
  xem câu văn nói tới đoạn nào. Dẫn theo tên cũng bền như vậy mà vẫn chính xác.
- **Chuyển đổi theo commit sửa tài liệu gần nhất.** Đơn giản hơn, nhưng sai đúng ở những trích dẫn
  mà lần sửa sau không đụng tới, vì chúng có thể đã sai sẵn ở commit đó.
- **Để nguyên `cite-check.mjs` và ghi chú lại.** Khi đó bước xếp hạng sẽ đưa chính những tài liệu
  viết đúng quy tắc lên đầu danh sách cần kiểm tra đầy đủ, như thể trích dẫn của chúng đã hỏng.

## Hệ quả

- Ở bất kỳ dự án nào, tài liệu tham chiếu sẽ bỏ trích dẫn theo số dòng ngay lần ghi đầu tiên sau
  thay đổi này, không ai phải tự chuyển bằng tay, và phần tổng kết nêu những trích dẫn không chuyển
  được.
- Tài liệu theo mẫu riêng của dự án cũng dùng dạng này, vì quy tắc nằm trong mục Rules that hold
  under any shape.
- Giờ trích dẫn có tên trong code, trong khi câu văn của template vẫn chỉ nêu những tên công khai;
  các template có ghi rõ chỗ nào theo cách nào.
- `doc-audit` báo anchor của heading không còn tồn tại trong link Markdown là `name-missing`; trước
  đây vẫn tính là hợp lệ.
