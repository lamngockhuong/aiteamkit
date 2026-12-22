---
title: "ADR 0022: Tài liệu tham chiếu trích khai báo, không trích số dòng"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-22
updated: 2026-12-22
ticket: none
---

Approved by Lam Ngoc Khuong on 2026-12-22, by instruction to the agent.

# ADR 0022: Tài liệu tham chiếu trích khai báo, không trích số dòng

## Bối cảnh

`atk:spec` từng viết tài liệu tham chiếu thuộc các kind `api`, `db`, `feature` và `screen` với trích
dẫn code dạng `path:line`. Ở một dự án dùng skill này, trong 3.929 trích dẫn `path:line`
kiểm tra được của các tài liệu đó, khoảng một phần tư đã trỏ sai dòng chỉ sáu ngày sau khi viết.
Điều tài liệu nói không hề sai: mỗi lần sửa code phía trên một dòng được trích đều đẩy dòng đó đi
chỗ khác, còn trích dẫn thì đứng yên.

Với một bản ghi tại một thời điểm, như review, báo cáo fix, báo cáo drift hay plan, số dòng là đúng,
vì người ta đọc bản ghi đó đối chiếu với commit mà nó nêu. Tài liệu tham chiếu thì được đọc đối
chiếu với code hiện tại và được cập nhật tại chỗ suốt đời của code, nên trích dẫn của nó phải đứng
vững qua những lần sửa không làm đổi điều nó nói.

Dự án đó giữ một quy ước đã chạy ổn: trích một khai báo bằng tên. `atkx:doc-audit` không đọc được
dạng này. `cite-check.mjs` bỏ qua `path#name` nằm trong backtick, còn bước xếp hạng lại đưa tài liệu
ít trích dẫn có số dòng lên đầu, nên một tài liệu viết đúng quy ước sẽ bị coi là trích dẫn kém.

## Quyết định

- Tài liệu tham chiếu trích một khai báo dạng `path#name`; phương thức hoặc trường thì là
  `path#Type.name`, file Markdown thì là anchor của tiêu đề. `#name` đứng ngay sau một trích dẫn
  khác thì chỉ cùng file đó. Chỉ ghi `path` khi trích thứ không thuộc khai báo nào, như chú thích
  đầu file hay code ở cấp file. Một dãy khai báo liền nhau thì trích tên đầu tiên. Không trích dẫn
  nào mang số dòng. Quy tắc này nằm trong `shared/spec-docs.md`, kèm cách trích code không có tên
  khai báo riêng: migration SQL trích theo đối tượng mà nó tạo hoặc sửa, file cấu hình trích theo
  đường dẫn key, bảng route ở cấp file chỉ ghi path.
- Mỗi lần ghi một tài liệu, kể cả `--sync`, đều chuyển mọi `path:line` còn sót trên toàn tài liệu.
  Mỗi trích dẫn được đọc tại commit mà `git blame` chỉ ra cho dòng tài liệu chứa nó, không đọc tại
  commit cuối cùng sửa tài liệu, vì một lần sửa sau có thể để nguyên các trích dẫn khác vốn đã sai
  ở commit đó. Khai báo tìm được ở đó được đối chiếu với câu văn trích nó, vì số dòng có thể sai
  ngay từ ngày viết. Nếu không khớp thì tìm khai báo đúng trong code; không tìm được thì liệt kê
  trích dẫn đó trong summary của lần chạy, không đoán. Chuyển đổi không làm đổi cam kết nào, nên
  `status` giữ nguyên.
- `--check` báo một trích dẫn mà path hoặc tên không còn tồn tại là `stale citation`, mức `minor`,
  và vẫn kiểm tra mục đó bằng chính điều nó nói. Đổi tên một khai báo chỉ dời một địa chỉ chứ không
  đổi hành vi, nên không bao giờ là drift. Một `path:line` còn trong tài liệu là `rule breach`, mức
  `minor`.
- `cite-check.mjs` đọc `path#name` và `#name` đi theo sau, kiểm tra tên có trong file, báo
  `name-missing` khi không có, và đếm `withName` bên cạnh `withLine`. Bước xếp hạng đưa lên trước
  những tài liệu có ít trích dẫn chính xác, tức có số dòng hoặc có tên.
- Trích dẫn theo số dòng vẫn ở đúng chỗ của nó: mọi bản ghi tại một thời điểm, kể cả các phát hiện
  trong báo cáo drift, vẫn giữ `path:line`.

## Các phương án bị loại

- **Giữ `path:line` và làm mới số dòng ở mỗi lần sync.** Một lần sync chỉ chạm tới phần mà thay đổi
  của nó chạm tới, nên số dòng ở phần còn lại tiếp tục sai dần. Còn làm mới toàn tài liệu ở mỗi lần
  ghi chính là kiểu viết lại không review được mà phạm vi của sync sinh ra để ngăn.
- **Chỉ ghi path.** Đứng vững qua mọi lần sửa, nhưng người đọc phải lục cả một file dài để tìm đoạn
  code mà câu văn muốn nói. Tên ổn định không kém mà vẫn chính xác.
- **Chuyển đổi tại commit cuối cùng sửa tài liệu.** Đơn giản hơn, nhưng sai đúng với những trích
  dẫn mà lần sửa sau không chạm tới, vốn có thể đã sai ở commit đó.
- **Để nguyên `cite-check.mjs` và chỉ ghi chú.** Khi đó bước xếp hạng sẽ đưa chính những tài liệu
  theo quy tắc lên đầu hàng chờ audit đầy đủ, như thể trích dẫn của chúng đã hỏng.

## Hệ quả

- Tài liệu tham chiếu của mọi dự án rời bỏ trích dẫn theo số dòng ngay lần đầu được ghi sau thay
  đổi này, không ai phải chuyển tay, và summary nêu những gì không chuyển được.
- Tài liệu theo hình dạng riêng của dự án cũng theo dạng này, vì quy tắc nằm trong nhóm quy tắc áp
  dụng cho mọi hình dạng tài liệu của `shared/spec-docs.md`.
- Trích dẫn giờ có thể mang tên trong code, còn câu văn của template vẫn chỉ nêu những gì công khai;
  các template ghi rõ đâu là trích dẫn, đâu là câu văn.
- `doc-audit` báo anchor tiêu đề không còn tồn tại trong một link Markdown là `name-missing`, trong
  khi trước đây vẫn tính là phân giải được.
