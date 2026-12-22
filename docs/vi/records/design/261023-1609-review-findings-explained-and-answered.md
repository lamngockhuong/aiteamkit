---
title: Finding của một review được giải thích từ repository, và được người viết trả lời lần lượt từng cái
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-23
updated: 2026-10-24
ticket: none
---

# Finding của một review được giải thích từ repository, và được người viết trả lời lần lượt từng cái

Bản tiếng Việt để đọc cho tiện. Bản gốc là `docs/records/design/261023-1609-review-findings-explained-and-answered.md`; khi hai bản khác nhau, bản
tiếng Anh là bản đúng.

## Tóm tắt

Ngày 2026-10-22, `atk:review` đăng 35 finding lên pull request của một dự án khách hàng: 3 `BLOCKING`,
14 `SHOULD FIX`, 18 `NIT`. Kiểm lại thì cả ba finding `BLOCKING` đều đúng. Hôm sau, tác giả pull
request mở một phiên `atk:fix`, nói rằng mình không hiểu các vấn đề được nêu và nhờ giải thích từng
cái. Phải qua mười bốn lượt hỏi đáp người đó mới hiểu hết, còn sau đó mỗi finding chỉ mất một hoặc hai
lượt là quyết xong. Người đó hiểu ra nhờ bốn kiểu giải thích:

- một kịch bản cụ thể, nói rõ ai làm gì và dữ liệu đang ở trạng thái nào;
- vấn đề có xảy ra trong thực tế không; muốn trả lời phải đọc đặc tả nghiệp vụ và pipeline deploy;
- vì sao code lại viết như vậy; muốn trả lời phải tìm ra một quyết định đã ghi trong plan;
- cách sửa được đề xuất thật ra tốn bao nhiêu công. Có hai lần, đọc code xong mới thấy chi phí không
  giống dòng `Fix` của finding.

Trong phiên đó còn phải ghi tay một file quyết định, nằm ngoài mọi đường dẫn mà kit quy định.

Kit đã có sẵn một công cụ giải thích là chế độ tài liệu của `atk:catchup`, nhưng nó gần như không giúp
được gì, vì hai lý do. Một là quy tắc trung thành với nguồn chỉ cho phép đưa lên trang những gì review
đã viết, nên cả bốn kiểu giải thích trên đều sẽ thành "the document does not say". Hai là nó không đọc
được review chỉ có trên pull request. `atk:fix` cũng không dùng được: skill này nhận một lỗi để sửa, chứ không
nhận 35 finding mà cái nào cũng phải có người quyết.

Bản design này đưa ra ba quyết định.

1. Với review report, chế độ tài liệu viết thêm cho mỗi finding một lớp có nhãn riêng, **What the
   repository says**. Nội dung lớp này lấy từ những chỗ finding dẫn tới và từ một danh sách cố định các
   nguồn cách đó một bước; dòng nào cũng phải dẫn nguồn. Trang vẫn không tự thêm finding, mức nghiêm
   trọng hay kết luận nào. Quyết định này thay một dòng của ADR 0007.
2. `/atk:catchup <pr-url> --findings` giải thích review mà `atk:review` đã đăng trên pull request, đọc
   bằng đúng các lệnh `atk:review` đang dùng để đọc luồng bình luận. Gõ `<pr-url>` không kèm cờ thì vẫn
   ra bản tóm tắt về diff như cũ.
3. `/atk:fix <pr-url | review report> --findings` là bước phân loại. Skill cùng tác giả đi qua từng
   finding đã được giải thích, mỗi lần một cái. Câu trả lời được ghi theo bốn loại mà `atk:review` vốn
   đã đọc lại được (fixed, deferred, declined, disputed). Skill soạn sẵn phản hồi cho từng luồng bình
   luận, có người đồng ý mới đăng, rồi đưa các finding được chọn "sửa" vào các bước 1 tới 7 đang có.
   Không sinh thêm loại artifact nào: quyết định nằm trong progress log khi lần chạy còn dang dở, trong
   fix report khi chạy xong, và trên luồng bình luận của pull request để lần review sau đọc.

Lam Ngoc Khuong là người quyết định, và đã trả lời ba câu hỏi mở ngày 2026-10-24. Lớp này chỉ dành cho
review report, không dành cho security record. Danh sách nguồn có thêm phần định nghĩa cách các dòng
được dẫn một bước. "Skip" được ghi là `declined`; "wait" được ghi là `deferred`, nơi hoãn tới là tên
người và câu hỏi phải trả lời. Đợt phản biện ngày 2026-10-24 nêu mười hai ý, trong đó mười một ý làm
thay đổi design. Chẳng hạn: bước phân loại commit thẳng lên nhánh của pull request đang được review;
phản hồi `fixed` phải chờ push xong mới đăng; bản tóm tắt đã đăng chỉ có giá trị khi biết rõ người viết;
finding về credential không có lớp này và cũng không có phản hồi. Ý thứ mười hai hỏi làm sao phản hồi
"wait" không bị mất ở lần review sau. Lam Ngoc Khuong chốt ngay trong ngày: đăng dưới dạng `deferred`.

## Yêu cầu

Chưa có tài liệu yêu cầu nào. Tiêu chí lấy từ mục "What the team expected" và "Proposed change" của hai
feedback record viết ngày 2026-10-23: `docs/derived/feedback/catchup-261023.md` (B) và
`docs/derived/feedback/fix-261023.md` (C). Hai record này chỉ có trên máy và là file dẫn xuất. Record
thứ ba cùng bộ, `review-261023.md` (A), đã có plan ở `plans/261023-1053-review-explain-triage/`; phase 1
của plan đó không cần quyết định nào, còn dòng `--comment` của record thì chờ quyết định 2 ở đây.

| # | Tiêu chí | Nguồn |
|---|-----------|--------|
| AC1 | Mỗi finding có một kịch bản cụ thể, nói rõ ai làm gì và đang ở trạng thái nào | B, finding 1 |
| AC2 | Mỗi finding cho biết vấn đề có xảy ra trong thực tế không, có dẫn nguồn cho kết luận đó | B, finding 1 |
| AC3 | Mỗi finding cho biết vì sao code lại như vậy, nếu có một quyết định đã ghi giải thích được | B, finding 1 |
| AC4 | Mỗi finding nêu chi phí thật của cách sửa được đề xuất, dựa trên code, và được đánh dấu nếu chi phí đó khác với `Fix` trong report | B, finding 1 |
| AC5 | Trang vẫn không tự thêm finding, mức nghiêm trọng hay kết luận nào; mỗi nhận định thêm vào đều dẫn nguồn riêng, repository không nói gì thì ghi "the repository does not say" | B, Proposed change |
| AC6 | Mô hình nghiệp vụ mà finding nào cũng ngầm dựa vào được giải thích một lần, trước khi vào các finding | B, Proposed change |
| AC7 | Người có pull request nhưng không có working tree của reviewer vẫn xem được giải thích của review đã đăng trên đó, còn `/atk:catchup <pr-url>` vẫn là bản tóm tắt về diff | B, finding 2 |
| AC8 | Có một mode nhận một review, đã đăng hay còn trên máy, rồi đi qua từng finding một kèm lời giải thích dễ hiểu | C, finding 1 |
| AC9 | Finding nào cũng có quyết định được ghi lại: sửa, bỏ qua kèm lý do, hoặc chờ một người có tên cụ thể; mỗi quyết định là một dòng `gate` | C, finding 1 |
| AC10 | Mỗi comment review đều có sẵn bản nháp phản hồi, và chỉ đăng khi có người đồng ý | C, finding 1 |
| AC11 | Finding được chọn "sửa" đi vào các bước 1 tới 7 như lỗi của chính lần chạy này, giới hạn số giả thuyết tính riêng cho từng finding | C, finding 1 |
| AC12 | Quyết định có khuôn dạng cố định và nằm ở đường dẫn do kit quy định, thay cho file ghi tay | C, finding 1 |
| AC13 | Nhận một pull request đã có review thì skill báo cho người dùng biết và đề nghị chạy bước phân loại | C, finding 2 |

Finding 3 của C không đòi thay đổi gì. AC9 dùng hai từ "skip" và "wait". Design này quy về các câu trả
lời `atk:review` vốn đọc được: từ chối, và hoãn với nơi hoãn tới là tên người cùng câu hỏi. Lý do nằm ở
quyết định 3.

## Hiện trạng

**Công cụ giải thích.** Chế độ tài liệu của `atk:catchup` được quyết định trong
`docs/adr/0007-plain-explanation-of-a-document-is-a-catchup-mode.md` và mô tả chi tiết trong
`plugins/atk/skills/catchup/references/document-explainer.md`.

- Loại `review-report` chỉ được nhận ra khi file nằm dưới `derived/reviews/` (`:41`). Phần được đọc là
  "severity section, File, Issue, Fix, Author".
- Mỗi khối finding có bảy trường: chuyện gì xảy ra, ai liên quan, ví dụ đời thường, hậu quả, điều
  kiện, cách sửa, đã kiểm chứng chưa (`:108-114`).
- Quy tắc Fidelity ghi: "Every claim on the page is traceable to a place in the document ... 'the
  document does not say'" (`:131-133`). Phần Decision của ADR 0007 cũng nói vậy: "Every claim traces to
  a place in the document."
- Bước 3 ghi "Document mode traces no code" (`plugins/atk/skills/catchup/SKILL.md:162`).
- URL nào có `/pull/` trong đường dẫn thì được coi là pull request, không xét thêm gì khác (`:96`).
- `SKILL.md` dài 279 dòng.

**Review đã đăng vốn đã đọc được bằng máy.** `atk:review` đọc luồng bình luận của pull request như đọc
một report trước đó (`plugins/atk/skills/review/references/report-format.md:44-58`):

- Bản tóm tắt là comment mới nhất mở đầu bằng `atk:review`.
- Khối `<details>` trong đó liệt kê mọi finding theo ID, tiêu đề và `file:line` (`:341-349`).
- Comment nào gắn vào dòng code cũng mở đầu bằng ID của finding (`:327`).

Cũng trong lần đọc đó, `atk:review` gom câu trả lời của tác giả theo bốn loại: "fixed, deferred to a
place it names, declined with a reason, or disputed" (`:61-63`), ghi vào dòng `Author` của từng finding,
rồi trả lời lại công khai trong bản tóm tắt đăng lần sau (`:331-339`). Lệnh đọc luồng bình luận và lệnh
phản hồi trong luồng nằm ở `plugins/atk/shared/ticket-adapters.md:186-195`. Finding về credential được
đăng mà không ghi vị trí (`report-format.md:351-356`).

**Công cụ sửa.** `atk:fix` nhận một issue, một đường dẫn tới report hoặc một đoạn mô tả
(`plugins/atk/skills/fix/SKILL.md:49-58`). Cả workflow xoay quanh một lỗi duy nhất:

- Bước 1 chứng minh nguyên nhân (`:89`).
- Bước 2 dừng lại khi yêu cầu trái với một quyết định đã ghi, rồi trình bày quyết định đó, điều đáng lo,
  được mất ra sao và hai tới bốn phương án (`:114-125`). Đây đúng là việc AC3 cần.
- Tối đa ba giả thuyết.
- Progress log ghi tại `docs/derived/fix/<run-id>/progress.md`
  (`plugins/atk/shared/artifact-paths.md:150`, `:357-400`).
- Mỗi lần chạy ghi một report tại `docs/records/fixes/` theo mẫu
  `plugins/atk/skills/fix/references/report-template.md`. Trường `ticket` trong front matter vốn đã nhận
  dạng `<record path>#<ID>` cho một finding (`:19`).

`SKILL.md` dài 293 dòng. `atk:review` chỉ tác giả sang `atk:fix` khi cần viết lại code
(`plugins/atk/skills/review/SKILL.md:26-27`). Cả `fix` lẫn `shared/review-fix-loop.md` đều không nhắc
tới `atk:catchup`.

**Xin đồng ý.** Lần nào đăng comment, tạo issue hay push cũng phải hỏi
(`plugins/atk/shared/finalize-steps.md:22-37`). Bảng ở đó chưa có dòng riêng cho phản hồi trong luồng
bình luận của pull request.

## Các phương án

Có ba quyết định, chấm theo cùng một bộ tiêu chí:

- đáp ứng tiêu chí nghiệm thu nào;
- làm thay đổi gì trong một quyết định đã `APPROVED`;
- có giữ được tiền đề làm việc theo team không, tức là skill soạn nháp còn con người quyết định;
- chi phí: số file phải sửa, giới hạn số dòng của `SKILL.md`, có phải thêm skill thứ 26 không;
- ai được lợi: ngoài tác giả còn giúp được ai.

### Quyết định 1: phần đọc thêm ngoài report đặt ở đâu

| | 1A. Trang chỉ gói gọn trong report | 1B. Thêm một lớp repository có nhãn trên trang | 1C. Chỉ bước phân loại đọc repository |
|---|---|---|---|
| AC | chỉ AC5 | AC1 tới AC6 | AC1 tới AC6, nhưng chỉ bên trong `atk:fix --findings` |
| Quyết định đã duyệt bị thay đổi | không có | một dòng của ADR 0007, chỉ cho `review-report` | không có |
| Tiền đề làm việc theo team | giữ được | giữ được: không có finding, mức nghiêm trọng hay kết luận mới; nhãn của lớp cho biết đây là phần lần chạy tự đọc ra, không phải ý của reviewer | giữ được |
| Chi phí | không có | mục Fidelity và Sections của `document-explainer.md`; bước 3 của chế độ tài liệu được đọc code trong giới hạn | phần đọc chuyển sang `fix`, nên `fix` cũng phải viết giải thích, trong khi trang của `catchup` vẫn ghi "the document does not say" |
| Ai được lợi | không ai | bất kỳ ai nhận được report: tác giả, PM đang xếp thứ tự công việc, Tech Lead đang phân xử một tranh chấp | chỉ tác giả có chạy fix |

**1A** là phương án mặc định, và cũng chính là cách đã thất bại ngày 2026-10-23: người đọc hỏi gì cũng
nhận lại "the document does not say". **1C** không đụng tới ADR 0007 nhưng tách phần giải thích làm đôi:
fix viết bản có ích, còn catchup viết một bản kém hơn cho cùng các finding đó. Trong khi ấy, Tech Lead
được nhờ phân xử một finding `BLOCKING` đang tranh chấp cũng cần biết "nó có xảy ra trong thực tế không"
chẳng kém gì tác giả.

**Chọn: 1B.** Lần chạy chỉ được mở những nguồn có trong danh sách sau:

- các dòng mà finding dẫn tới;
- record được nêu tên ở dòng `Decision` của finding (`report-format.md`, Decision);
- plan hay design mà thay đổi đang được review nêu trong phần mô tả pull request hoặc trong nhánh của
  nó. Chỉ mở khi đường dẫn, sau khi lần theo hết symbolic link, nằm trong repository và dưới thư mục
  plan hay design do `shared/artifact-paths.md` xác định. Đường dẫn ở chỗ khác thì chỉ nêu tên trên
  trang chứ không mở, vì phần mô tả là do người mở pull request tự viết (O10);
- các tài liệu tham chiếu dưới docs root mô tả nghiệp vụ mà đoạn code được dẫn phục vụ;
- file cấu hình mà finding nêu tên;
- định nghĩa của những gì các dòng được dẫn có dùng tới, chỉ cách một bước, không đi xa hơn: một bảng,
  một type, một hàm được gọi. Ngày 2026-10-23, chi phí sửa B1 phụ thuộc vào schema của một bảng khóa mà
  finding không hề dẫn. (Thêm theo câu trả lời cho câu hỏi mở 2.)

Ngoài danh sách này thì không mở gì khác. File credential vẫn không được đọc, theo bảng của
`shared/secret-scan.md`, ở đây cũng như mọi nơi. Dòng nào của lớp cũng dẫn nguồn dạng `path:line`. Câu
hỏi nào các nguồn này không trả lời được thì ghi "the repository does not say", không đoán.

Ba giới hạn sau giữ cho lớp này đúng sự thật và không làm lộ thông tin (O6, O11):

- **Đọc ở commit nào.** Lớp được đọc tại đúng commit đã được review: head ghi trong bản tóm tắt hay
  report, không có thì lấy head của pull request lúc bắt đầu chạy. Nếu working tree đang ở commit khác,
  lần chạy báo đó là commit nào, rồi hỏi nên chuyển sang commit được review hay cứ làm tiếp. Nếu làm
  tiếp, lớp được đóng dấu `read at <sha>, not at the reviewed commit`, để không ai nhầm một `path:line`
  đang trỏ vào đoạn code khác là do reviewer dẫn.
- **Che giá trị.** Mọi thứ lớp này in ra đều được che theo mục Masked values trong
  `document-explainer.md`, tức quy tắc 9 và danh sách trong `skills/qa/references/test-run.md`. Từ nay
  quy tắc này áp dụng cho cả giá trị lấy từ repository, không chỉ giá trị có trong tài liệu. Mode `mask`
  của `shared/secret-scan.md` chỉ nhận git diff nên không che được một trang (đã trả lời trong lúc
  review, xem mục Đã trả lời). Lớp này chỉ nói một giá trị cấu hình dùng để làm gì, không bao giờ trích
  giá trị đó.
- **Finding về credential không có lớp này.** Nếu finding là một credential nằm trong thay đổi thì trang
  chỉ giữ đúng lời của report. Nhờ vậy, không `path:line` nào của lớp làm lộ lại vị trí mà luồng bình
  luận đã cố ý giấu (`report-format.md:351-356`).

Lớp này chỉ dành cho `review-report`. `security-record` không có, vì hai lý do. Thứ nhất, `atk:security`
vốn đã đối chiếu từng finding với code, từ điểm vào tới hậu quả, có kết luận và một dòng về rủi ro còn
lại, nên bản thân record đã trả lời câu "nó có xảy ra trong thực tế không". Thứ hai, viết một kịch bản
nêu rõ ai làm gì, ở trạng thái nào cho một lỗ hổng chưa vá có thể chi tiết hơn cả record, mà quy tắc
Fidelity "No step-by-step exploit" cấm điều đó. Sau này có lần chạy nào cho thấy thật sự cần thì thêm
loại này thành một dòng, đúng theo quy tắc của bảng. (Theo câu trả lời cho câu hỏi mở 1.)

### Quyết định 2: đưa review đã đăng vào công cụ giải thích bằng cách nào

| | 2A. URL của review thì vào chế độ tài liệu | 2B. Thêm cờ vào URL của pull request | 2C. Chỉ nhận report trên máy |
|---|---|---|---|
| AC | AC7 trên GitHub | AC7 trên mọi host | không đạt AC7 |
| Nhận diện đầu vào ở bước 1 | phải có ngoại lệ: hiện nay URL chứa `/pull/` là pull request, trừ khi anchor cho thấy khác | không phải sửa: URL vẫn là pull request, cờ chỉ chọn đọc phần nào | không phải sửa |
| Host | `#pullrequestreview-<id>` là của riêng GitHub; GitLab và Backlog khác | đọc theo đúng cách `ticket-adapters.md` quy định cho host đó | n/a |
| Cách gõ | người đọc phải chép anchor từ trình duyệt | người đọc gõ URL đang có, thêm một từ | người đọc phải xin được file của reviewer |

**Chọn: 2B**, `/atk:catchup <pr-url> --findings`. Lần chạy lấy bản tóm tắt mới nhất mở đầu bằng
`atk:review`, các comment gắn vào dòng code và câu trả lời của tác giả, đọc đúng theo cách
`report-format.md:44-64` quy định, rồi giải thích review đó như một `review-report`.

- Bản tóm tắt chỉ có giá trị khi người viết khớp với một người trong phần Team của `.atk/profile.md`,
  đối chiếu qua `Host identifier`, giống cách `report-format.md:66-69` đối chiếu người viết một phán
  quyết. Nếu không khớp ai, lần chạy nêu tên người viết, và người đang chạy skill phải xác nhận bản tóm
  tắt rồi mới được coi phần nào trong đó là finding. Thiếu bước này, bất kỳ ai bình luận được trên pull
  request cũng có thể đăng một bản tóm tắt để biến nó thành danh sách cần sửa ở quyết định 3 (O9).
- Pull request không có bản tóm tắt nào như vậy thì lần chạy nói rõ là không có, và đề nghị viết bản
  tóm tắt về diff.
- Review do người viết chứ không phải `atk:review` nằm ngoài phạm vi, vì finding không có ID để gắn
  quyết định vào.
- Finding về credential vẫn không ghi vị trí trên trang, như trên luồng bình luận.

Quyết định 3 cũng dùng chung từ `--findings`. `--review` bị loại ở cả hai chỗ, vì trong `atk:plan` và
`atk:qa` từ này nghĩa là "hãy review cái này", ngược hẳn với đọc một review đã có.

### Quyết định 3: bước phân loại đặt ở đâu

| | 3A. Một mode của `atk:fix` | 3B. Một mode của `atk:review` | 3C. Một skill riêng |
|---|---|---|---|
| AC | đủ AC8 tới AC13 | AC8 tới AC10, AC12; riêng AC11 đằng nào cũng phải chuyển sang `fix` | đủ cả |
| Đúng vai trò không | tác giả là người chạy, và `review` vốn đã chỉ tác giả sang `fix` (`review/SKILL.md:26-27`) | `review` là skill của reviewer: "The reviewer is never the author" (`:32`); trả lời ngay trong đó là gộp cả hai bên vào một skill | rõ ràng |
| Kết thúc ở đâu | ở bản sửa, fix report và vòng review mà `fix` đã có | chỉ dừng ở quyết định; code phải làm ở chỗ khác | ở chỗ chuyển sang `fix` |
| Chi phí | `fix/SKILL.md` đang dài 293 dòng, trong khi `CONV-006` cho tối đa 300: file nhận thêm hai dòng invocation và một dòng trỏ tới file mới `references/findings-mode.md`, nơi chứa toàn bộ phần còn lại; các dòng khác thì plan lấy chỗ bằng cách viết gọn phần đang có, đo bằng `wc -l` (O8) | `review/SKILL.md` đang dài 299 dòng | mười hai nhóm của `CONV-001`, con số 25 thành 26 trong mọi manifest |
| Dùng lại được gì | bước 2 kiểm tra ý định chính là việc của AC3; progress log, report, giới hạn giả thuyết đều có sẵn | phần đọc luồng bình luận có sẵn | không có gì; phải dẫn lại tất cả những phần trên |

**Chọn: 3A.** Có `--findings` thì lần chạy bắt đầu bằng bước phân loại, sau đó mới vào workflow thường lệ:

```mermaid
flowchart LR
    I["review: URL của PR hoặc report trên máy"] --> C["gọi atk:catchup ... --findings"]
    C --> W["đi qua các finding B, S, rồi N, hỏi thêm thì trả lời"]
    W --> D["tác giả trả lời từng cái: sửa, hoãn, từ chối, tranh chấp, hoặc chờ một người"]
    D --> R1["phản hồi hoãn, từ chối, tranh chấp: có đồng ý thì đăng"]
    D --> F["nhóm cần sửa: bước 1 tới 7 trên chính nhánh của PR, giới hạn tính riêng từng finding"]
    F --> R2["phản hồi fixed: push xong, có đồng ý thì đăng"]
    F --> L["fix report có mục Findings answered, lúc nào cũng ghi"]
```

- **Giải thích.** Lần chạy tự gọi `atk:catchup <same input> --findings`, như `fix` vẫn gọi `atk:review`,
  rồi đi theo trang vừa nhận được. Skill không bao giờ đi tìm trang do phiên trước viết: trang là file
  dẫn xuất, nằm ngoài git, sang máy khác là không có, và không có gì gắn nó với đúng một bản tóm tắt đã
  đăng. Front matter của trang ghi review được giải thích (URL của pull request cùng comment tóm tắt,
  hoặc đường dẫn của report) và commit đã được review, nhờ vậy lần chạy tiếp tục phân biệt được trang
  của review cũ với trang của review này. Việc giải thích vẫn chỉ do một skill làm. Bước đi qua finding
  đọc các khối trên trang theo tên trường do `document-explainer.md` đặt, nên plan bổ sung điểm này vào
  danh sách phải kiểm mỗi khi file đó thay đổi (O2).
- **Hỏi thêm.** Trong lúc đi qua, tác giả muốn hỏi về một finding bao nhiêu lần cũng được. Câu trả lời
  lấy từ đúng danh sách nguồn của trang, chịu cùng các giới hạn đó, và trả lời ngay trong phiên. Câu nào
  đáng giữ thì ghi vào mục của finding đó trong progress log (O2).
- **Câu trả lời.** `atk:review` chỉ đọc lại được bốn loại của mình, nên câu trả lời của tác giả phải
  thuộc một trong bốn: sửa ngay, làm xong thì thành "fixed"; hoãn, có nói rõ hoãn tới đâu; từ chối, kèm
  lý do; tranh chấp. Finding chưa trả lời được thì đăng dưới dạng `deferred`, nơi hoãn tới là câu hỏi và
  người phải trả lời: "S1 deferred: waiting on <name> for <the question>". Lần review sau đọc đây là
  deferred, một trong bốn loại, và giữ tên người đó ở dòng `Author` của finding. Mỗi câu trả lời là một
  dòng `gate`. Lần chạy đề xuất câu trả lời kèm lý do, còn quyết là việc của tác giả. "Skip" trong
  feedback được ghi là `declined`, "wait" được ghi là dạng hoãn nói trên. Nếu dùng một từ ngoài bốn loại,
  lần review sau sẽ coi như chưa trả lời và nêu lại finding. (Câu trả lời cho câu hỏi mở 3 đã xác nhận
  điều này. Cách đăng "wait" chốt theo câu trả lời cho O3: dạng `deferred`, không phải sửa gì ở
  `atk:review`.)
- **Các `NIT`** được đưa ra chung một nhóm, nhưng vẫn có thể trả lời riêng từng cái.
- **Phản hồi.** Mỗi finding có một bản nháp mở đầu bằng ID, để đăng vào luồng bình luận sẵn có của
  finding đó, hoặc gửi cho reviewer nếu là report trên máy. Có người đồng ý mới đăng; bảng xin đồng ý
  thêm dòng "Reply in a pull request thread: yes".
  - **Đăng lúc nào.** Phản hồi `deferred`, `declined` hay `disputed` đăng được ngay ở bước phân loại.
    Phản hồi `fixed` chỉ được soạn khi bản sửa của finding đó đã commit, và chỉ được đăng sau khi nhánh
    đã push. Nhờ vậy luồng bình luận không bao giờ báo đã sửa trong khi bản sửa còn kẹt vì hết giới hạn
    giả thuyết hay đang phải chuyển lên cho người khác (O7).
  - **Viết gì.** Chỉ có câu trả lời của tác giả và lý do; nhắc tới repository thì chỉ dẫn đường dẫn.
    Không trích gì từ lớp trên trang, vì người đọc được luồng bình luận có thể là người không được xem
    trang. Bản nháp nào cũng được che theo quy tắc nói trên trước khi hiện ra, và phải hiện ra từng bản
    rồi mới xin đồng ý, kể cả nhóm `NIT` (O12).
  - **Finding về credential** không có phản hồi trên luồng bình luận, vì finding này không có luồng nào
    và vị trí của nó không được phép lộ ra đó. Người phụ trách giá trị đó được báo trực tiếp, đúng như
    `report-format.md:351-356` quy định (O11).
- **Nhóm cần sửa** đi vào bước 1 như lỗi của chính lần chạy này. Dòng `Fix` của finding chỉ là một nhận
  định cần kiểm lại, không bao giờ là bước để cứ thế làm theo, đúng quy tắc 8 của
  `shared/team-roles.md`. Finding nào cũng phải được chứng minh hoặc bác bỏ như một lỗi bình thường, bước
  3 tự tìm thay đổi nhỏ nhất, và giới hạn ba giả thuyết tính riêng cho từng finding. Finding mà bước 1
  không tái hiện được thì trả về cho tác giả dưới dạng "not reproduced", và tác giả là người trả lời.
  Bước 6 review toàn bộ thay đổi một lần, như hiện nay (O9).
- **Làm trên chính nhánh của pull request.** Bản sửa thuộc về pull request đang được review. Với
  `--findings`, bước 7 xác nhận working tree đang mở đúng nhánh đó rồi commit lên đó, bỏ qua quy tắc về
  nhánh của `finalize-steps.md`, không mở pull request nào và không bao giờ thay phần mô tả tác giả đã
  viết. Push thì vẫn phải hỏi như mọi khi. Fix report được commit, và nếu có người đồng ý thì đăng thành
  comment trên pull request. `finalize-steps.md` và bước 7 của `fix` đều được bổ sung trường hợp này
  (O5).
- **Ghi lại.** Mỗi quyết định là một mục trong progress log, để phiên sau làm tiếp mà không phải hỏi
  lại. Khi chạy xong, quyết định được chép vào mục mới "Findings answered" của fix report: ID, câu trả
  lời, lý do hoặc nơi hoãn tới, đã đăng phản hồi hay chưa. Dòng của finding về credential không nêu tên
  file nào. Với `--findings`, bước 7 lúc nào cũng ghi report, kể cả khi không sửa gì: dù finding nào
  cũng bị từ chối, hoãn hay còn chờ thì đó vẫn là quyết định mà sau này có người cần tìm lại. Report như
  vậy ở trạng thái `DRAFT` và không có thay đổi nào (O4, O11). Không có loại artifact mới, không có
  đường dẫn mới.

Feedback hỏi nên ghi quyết định vào `docs/records/` hay `docs/derived/`. Như vậy câu trả lời là không
chỗ nào trong hai. Tạo riêng một file quyết định đã bị loại, vì đó sẽ là bản sao thứ tư của những câu
trả lời đã có trên luồng bình luận, trong progress log và trong report.

Đưa cho `atk:fix` một pull request không kèm cờ mà trên đó đã có bản tóm tắt của `atk:review`, thì skill
hỏi đúng một câu: chạy bước phân loại, hay coi pull request này là báo cáo lỗi (AC13).

## Chi tiết cách tiếp cận được chọn

- **Mô hình dữ liệu và migration.** `N/A`: không có schema. Review report và bản tóm tắt đã đăng được
  đọc nguyên trạng, không viết lại gì.
- **Contract: các cách gọi.**
  - `/atk:catchup <pr-url> --findings` và `/atk:catchup <review-report-path>`; cách thứ hai chỉ khác
    trước ở chỗ có thêm lớp mới.
  - `/atk:fix <pr-url> --findings` và `/atk:fix <review-report-path> --findings`.
  - Mọi `argument-hint`, `## Invocation`, `README.md` và cả hai file `skills-overview.md` đều thêm cờ
    này, theo danh sách dành cho cờ trong `CLAUDE.md`.
  - `--findings` đi kèm một đoạn mô tả suông thì bị từ chối bằng một dòng.
  - Với `atk:fix`, `--findings` đi cùng `--investigate-only` sẽ dừng sau khi có đủ câu trả lời và chứng
    minh xong nhóm cần sửa.
- **Trang giải thích, quyết định 1.** Trong mỗi khối finding của `review-report`, sau bảy trường hiện
  có, thêm ba trường dưới tiêu đề **What the repository says**:
  - một kịch bản nói rõ ai làm gì, ở trạng thái nào;
  - vấn đề có xảy ra trong thực tế không;
  - vì sao code như vậy.

  Tiếp theo là một trường nữa, **What the fix costs**, được đánh dấu `differs from the report` nếu khác
  với report. Mục Terms đổi thành **Terms and the model the findings assume**, mục nào cũng dẫn nguồn.
  Phần Fidelity thêm một quy tắc: dòng thuộc lớp này phải dẫn tới repository, không bao giờ lấy lời của
  reviewer làm nguồn. Các loại record khác giữ nguyên.
- **Lỗi và trường hợp biên.**
  - File được dẫn không có ở commit đang đọc: ghi là không có ở commit đó. Không bao giờ nói là đã bị
    xóa, trừ khi `git log` chỉ ra được commit đã xóa (O6).
  - Finding nào cũng đã có câu trả lời: bước phân loại liệt kê ra và chỉ hỏi phần còn lại.
  - Tác giả trả lời "sửa" nhưng dòng `Decision` của finding nêu một quyết định đã ghi: bước 2 dừng lại
    như hiện nay.
  - Review nằm trên pull request mà người chạy không có quyền đọc: xử lý theo kết quả của
    `ticket-adapters.md`, không bao giờ đoán.
  - Pull request có nhiều bản tóm tắt `atk:review`: lấy bản mới nhất, như `report-format.md:48`.
- **Tương thích ngược.** `/atk:catchup <pr-url>` và `/atk:fix <issue-url>` chạy như hiện nay. Trang viết
  trước thay đổi này không có lớp mới nhưng vẫn đọc được. Riêng một lệnh thay đổi dù không gõ cờ:
  `/atk:catchup <review-report-path>` sẽ viết lớp mới kể từ bản phát hành này, nên đọc nhiều hơn, thông
  qua agent, và có dẫn nguồn từ repository. Ghi chú phát hành và cả hai file `skills-overview.md` phải
  nói rõ điều đó ngay trong đoạn về chế độ tài liệu, không chỉ trong danh sách cờ (O1).
- **Phát hành.** Gói trong một bản phát hành, qua release-please. Hai mode `--findings` không làm thay
  đổi gì cho tới khi có người gõ. Còn lớp mới trên report trên máy thì có hiệu lực ngay từ bản phát
  hành, như đã nói. Phase 1 của `plans/261023-1053-review-explain-triage/` vào trước hay sau đều được.
- **Rollback.** Revert các commit là kit trở lại như cũ, nhưng những pull request kit đã phản hồi thì
  không lấy lại được: phản hồi đã đăng là `fixed`, `deferred`, `declined` hay `disputed` vẫn nằm trên
  luồng bình luận, và mọi lần `atk:review` về sau vẫn đọc đó là câu trả lời. Vì vậy phản hồi `fixed` mới
  phải chờ push. Phản hồi sai thì sửa bằng cách đăng phản hồi mới trong cùng luồng, lần review sau sẽ
  lấy câu trả lời mới hơn (O7).
- **Khả năng quan sát.** Trong run trace, mỗi câu trả lời là một dòng `gate` (AC9); `step 1` của
  `catchup` ghi `review-report, posted`; `fix` ghi `step 1-1 findings mode: ran` trước các bước thường
  lệ.
- **Bảo mật và quyền truy cập.**
  - Lớp này đọc repository nhiều hơn trang trước đây. Danh sách ở quyết định 1 giới hạn phạm vi đọc,
    đường dẫn của plan hay design buộc phải nằm trong repository, và file nào được mở cũng phải theo quy
    tắc 9 của `shared/team-roles.md`.
  - Những gì lớp này và các phản hồi in ra đều được che theo mục Masked values trong
    `document-explainer.md`.
  - Trang vẫn nằm ngoài git, theo `document-explainer.md`.
  - Finding về credential không có lớp này, không có phản hồi, và dòng của nó trong fix report không nêu
    tên file nào.
  - Bản tóm tắt đã đăng chỉ có giá trị khi người viết khớp với phần Team, hoặc được người đang chạy
    skill xác nhận.
  - Dòng `Fix` của finding là một nhận định cần kiểm lại, không bao giờ là mệnh lệnh.
  - Đăng phản hồi phải xin đồng ý, theo dòng đã thêm vào bảng ở trên.
- **Hiệu năng.** Review có 35 finding kèm lớp mới thì phải đọc rất nhiều. Phần đọc này giao cho agent
  chuyên đọc diện rộng của `shared/host-capabilities.md`, mỗi agent một finding hoặc một nhóm. Agent chỉ
  trả về kết luận có dẫn nguồn, không bao giờ trả về nội dung file.

Plan sẽ phải sửa những chỗ sau. Liệt kê ra để đối chiếu được với chi phí nêu ở quyết định 3:

- `catchup`: `SKILL.md` (279 dòng: thêm dòng invocation, quy tắc cho cờ ở bước 1 và phần đọc có giới hạn
  ở bước 3), `document-explainer.md` (lớp mới, Fidelity, Masked values, front matter của trang) và các
  trigger eval.
- `fix`: `SKILL.md`, trong số dòng cho phép ở quyết định 3; file mới `references/findings-mode.md`;
  `references/report-template.md` (mục Findings answered, report khi không có gì để sửa) và các trigger
  eval.
- `review`: `SKILL.md` và `references/report-format.md`, ở dòng nêu tên công cụ giải thích.
- `plugins/atk/shared/finalize-steps.md`: dòng xin đồng ý, và trường hợp sửa trên nhánh của một pull
  request đã có.
- `help/SKILL.md`.
- `README.md`.
- Các file sau, mỗi file kèm bản `docs/vi/` tương ứng: `docs/skills-overview.md`,
  `docs/codebase-summary.md`, `docs/flow/skill-chain.md`, `docs/flow/skill-lifecycle.md`.
- Các con số đếm trong `tests/verify.sh`.
- ADR 0007 và design đi kèm, `docs/records/design/261016-0755-catchup-document-mode.md`, chuyển sang
  `SUPERSEDED` ngay trong pull request đưa design này vào, giống như
  `docs/adr/0004-every-skill-leaves-a-run-trace.md` từng được 0005 thay thế.

## Câu hỏi mở

Không còn câu hỏi mở nào, và mục Pre-review objections cũng không còn ý phản biện nào bỏ ngỏ.

### Đã trả lời

Trong phiên ngày 2026-10-24, ba câu hỏi được đưa cho Lam Ngoc Khuong, câu nào cũng kèm đề xuất. Câu 1:
không, vì security record đã tự trả lời câu hỏi đó và lớp này có thể chi tiết hơn cả record. Câu 2: thêm
nguồn thứ sáu, là định nghĩa cách một bước. Câu 3: đúng. Lam Ngoc Khuong đồng ý cả ba đề xuất bằng một
dòng.

| Câu hỏi | Câu trả lời | Người trả lời | Ngày | Người chuyển lời |
|----------|--------|-------------|------|------------|
| 1. `security-record` có được thêm lớp repository không? Feedback viết "arguably". Design này giới hạn lớp đó cho `review-report`; sau này muốn thêm một dòng thì đã có quy tắc của chính bảng. Đang chặn: quyết định 1, chỉ về phạm vi. | "Hãy theo bạn đề xuất trên" (theo đề xuất ở trên): không | Lam Ngoc Khuong | 2026-10-24, answered | |
| 2. Danh sách nguồn lớp này được mở ở quyết định 1 đã đúng chưa? Phiên 2026-10-23 cần đặc tả nghiệp vụ, nằm trong tài liệu tham chiếu của dự án, và pipeline deploy, nằm trong file cấu hình CI mà một finding nêu tên. Cả hai đều có trong danh sách. Nguồn ngoài repository, như đặc tả của khách hàng trên wiki, thì không có. Đang chặn: quyết định 1. | Cùng dòng đó: thêm nguồn thứ sáu là định nghĩa cách một bước | Lam Ngoc Khuong | 2026-10-24, answered | |
| 3. AC9 yêu cầu "skip" và "wait". Design này quy về `declined` và một câu hỏi mở gửi cho một người có tên cụ thể, để `atk:review` đọc lại được. Hiểu vậy có đúng ý không? Đang chặn: quyết định 3. | Cùng dòng đó: đúng | Lam Ngoc Khuong | 2026-10-24, answered | |
| Che giá trị, nêu ra khi lập plan ngày 2026-10-24: mode `mask` của `shared/secret-scan.md` chỉ che được git diff (`secret-scan.md:49-50`), không che được trang hay bản nháp phản hồi. Có nên che cả hai theo mục Masked values trong `document-explainer.md`, và sửa lại câu chữ ở đây không? | "Ok" | Lam Ngoc Khuong | 2026-10-24, answered | |
| O3. Đăng "wait" dưới dạng `deferred` có nêu tên người và câu hỏi, hay thêm loại thứ năm vào `report-format.md`? Đề xuất: cách thứ nhất, vì không phải sửa `atk:review` | "Ok theo cách 1" (đồng ý cách thứ nhất): `deferred` | Lam Ngoc Khuong | 2026-10-24, answered | |

## Pre-review objections

Mỗi vai trò có một agent đọc bản nháp và nêu ý phản biện. Đây là góc nhìn mô phỏng, không phải một lần
review và cũng không phải phê duyệt.

| ID | Vai trò | Mục | Ý phản biện | Trả lời |
|----|------|---------|-----------|--------|
| O1 | BrSE/BA | Tương thích ngược, Phát hành | Nói "không đổi gì cho tới khi gõ cờ" là sai: `/atk:catchup <review-report-path>` có lớp mới dù không gõ cờ, trong khi tài liệu cho người đọc vẫn mô tả một trang chỉ gói gọn trong tài liệu gốc | Changed: mục Tương thích ngược và Phát hành nêu rõ thay đổi này, ghi chú phát hành và cả hai file `skills-overview.md` có mô tả |
| O2 | BrSE/BA, TL | Quyết định 3, Giải thích | `fix` đi tìm "trang giải thích cho review này", nhưng trang là file dẫn xuất, git không theo dõi, và không có khóa nào gắn nó với đúng một bản tóm tắt đã đăng. Tác giả từ chối lời đề nghị, làm trên máy khác, hoặc còn giữ trang của review cũ thì sẽ đi qua finding mà không có đúng lời giải thích; lúc đi qua cũng không có chỗ để hỏi thêm | Changed: `fix` tự gọi `atk:catchup --findings` và đi theo trang vừa nhận được; trang ghi rõ review và commit được giải thích; câu hỏi thêm được trả lời từ cùng các nguồn đó và lưu trong progress log |
| O3 | BrSE/BA | Quyết định 3, Câu trả lời | Phản hồi "wait" mở đầu bằng ID nên đã gắn với finding, mà `report-format.md:62-63` chỉ coi phản hồi chưa gắn với finding nào là câu hỏi mở, và lại gửi cho người viết phản hồi chứ không phải người được nêu tên. Lần review sau sẽ ép nó vào một trong bốn loại, hoặc làm mất tên người | Settled by Lam Ngoc Khuong, 2026-10-24: "wait" được đăng dưới dạng `deferred`, nơi hoãn tới là tên người và câu hỏi; `atk:review` giữ nguyên. Quyết định 3, Câu trả lời, đã sửa cho khớp |
| O4 | BrSE/BA | Quyết định 3, Ghi lại | Phân loại xong mà không sửa gì, hoặc phiên dừng trước bước 7, thì quyết định chỉ còn trong progress log mà git không theo dõi: lại quay về cảnh phải ghi file bằng tay | Changed: với `--findings`, bước 7 lúc nào cũng ghi fix report, ở `DRAFT` khi không có thay đổi |
| O5 | BrSE/BA, TL | Quyết định 3, chi phí và phần dùng lại | Bước 7 và `finalize-steps.md` đều giả định chưa có pull request: bản sửa sẽ sang một nhánh mới và một pull request thứ hai, hoặc phần mô tả của tác giả bị fix report ghi đè (`fix/SKILL.md:218-220`, `finalize-steps.md:97-99`, `review-fix-loop.md:51`) | Changed: với `--findings`, bản sửa được commit lên chính nhánh của pull request, không mở pull request nào, không bao giờ thay phần mô tả, và đề nghị đăng report thành comment; `finalize-steps.md` được bổ sung trường hợp này |
| O6 | TL | Quyết định 1, trường hợp biên | Bản nháp không hề nói lớp này đọc ở commit nào. Nếu đang ở `main` hay một nhánh cũ, mọi `path:line` sẽ trỏ vào đoạn code khác mà nhìn vẫn như dẫn nguồn hợp lệ, còn file do pull request thêm vào lại bị nói là đã xóa | Changed: lớp này đọc tại commit đã được review, nếu không thì được đóng dấu commit đã đọc; file không có thì ghi là không có, không bao giờ nói là đã xóa khi chưa chỉ ra được commit xóa nó |
| O7 | TL | Quyết định 3, Phản hồi; Rollback | Phản hồi `fixed` có thể được đăng khi chưa có bản sửa, rồi vẫn nằm đó sau khi hết giới hạn giả thuyết hay phải chuyển lên cho người khác. Lần review sau dựa vào đó mà đóng finding, và revert kit cũng không lấy lại được phản hồi đã đăng | Changed: phản hồi `fixed` phải chờ commit và push; mục Rollback nói rõ phản hồi đã đăng vẫn còn đó và được sửa bằng một phản hồi mới hơn |
| O8 | TL | Quyết định 3, dòng chi phí | Tính "một dòng invocation" là không đủ: `fix/SKILL.md` đã dài 293 dòng, giới hạn `BLOCKING` của `CONV-006` là 300, mà chính design lại đòi thêm nhiều hơn một dòng ở đó; chi phí bên `catchup` cũng chưa được tính | Changed: dòng chi phí nêu rõ còn bao nhiêu chỗ, mọi quy tắc nằm trong `references/findings-mode.md`, và danh sách những chỗ phải sửa ghi cụ thể phần thay đổi trong `catchup/SKILL.md` |
| O9 | Security | Quyết định 2; Quyết định 3, nhóm cần sửa | Ai bình luận được trên pull request cũng đăng được một bản tóm tắt mở đầu bằng `atk:review`, và các dòng `Fix` trong đó sẽ thành lỗi phải sửa của bước phân loại | Changed: bản tóm tắt chỉ có giá trị khi người viết khớp với phần Team, hoặc được người đang chạy skill xác nhận; dòng `Fix` chỉ là nhận định theo quy tắc 8, và bước 3 tự tìm ra thay đổi |
| O10 | Security | Quyết định 1, nguồn | Đường dẫn của plan hay design lấy từ phần mô tả do người mở pull request viết, mà không có giới hạn nào: phần mô tả nêu file gì thì file đó bị đọc vào trang | Changed: đường dẫn phải nằm trong repository, dưới thư mục plan hay design |
| O11 | Security | Quyết định 1, trang giải thích; Quyết định 3, Phản hồi và Ghi lại | Chỉ những giá trị có trong tài liệu mới được che, giá trị lấy từ repository thì không. Ngoài ra, một `path:line` của lớp này, một phản hồi hay một fix report đã commit có thể làm lộ lại vị trí mà finding về credential cố ý giấu | Changed: lớp này và các phản hồi được che theo mục Masked values trong `document-explainer.md`; finding về credential không có lớp này, không có phản hồi, và dòng của nó trong report không nêu tên file nào |
| O12 | Security | Quyết định 3, Phản hồi | Không có gì giới hạn nội dung phản hồi: quy tắc nghiệp vụ hay chi tiết pipeline trên trang có thể bị đưa lên luồng bình luận mà người ngoài đọc được, còn nhóm `NIT` lại được duyệt gộp một lần | Changed: phản hồi chỉ gồm câu trả lời, lý do và đường dẫn, không trích gì từ lớp này, đã được che, và phải hiện ra từng bản rồi mới xin đồng ý |

Các agent chạy song song, không chỉ định model vì profile không có dòng `Review agent model`: một cho
TL, một cho BrSE/BA, một cho góc nhìn bảo mật. Cần góc nhìn bảo mật vì design này đọc repository nhiều
hơn và có đăng lên pull request. Không chạy SRE, vì design không đụng tới deploy, dữ liệu hay năng lực
hệ thống; cũng không chạy QA, vì QA không ký duyệt design. Có mười lăm ý phản biện được gửi về, mỗi
agent năm ý, không ý nào bị bỏ vì thiếu căn cứ. Ba cặp nói về cùng một lỗi được gộp thành O2, O5 và O11,
còn lại mười hai.

ADR: `docs/adr/0010-review-findings-explained-from-the-repository-and-answered-in-fix.md`

Design này thay thế `docs/records/design/261016-0755-catchup-document-mode.md` ở đúng một quyết định và chỉ với review report: quyết định rằng mọi nhận định trên trang đều phải truy được về một chỗ trong tài liệu. Mọi quyết định khác ở đó vẫn giữ nguyên.
