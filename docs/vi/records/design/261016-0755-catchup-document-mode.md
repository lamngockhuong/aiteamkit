---
title: atk:catchup giải thích một tài liệu bằng lời dễ hiểu, dù là record của kit hay tài liệu nào khác
status: SUPERSEDED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-16
updated: 2026-10-24
ticket: none
---

Đã được thay thế ngày 2026-10-24 bằng `docs/records/design/261023-1609-review-findings-explained-and-answered.md`. Bản mới chỉ đổi một quyết định, và chỉ với báo cáo review: quyết định rằng mọi điều viết trên trang đều phải truy được về một chỗ trong tài liệu. Các quyết định khác ở đây vẫn còn hiệu lực.

# atk:catchup giải thích một tài liệu bằng lời dễ hiểu, dù là record của kit hay tài liệu nào khác

Bản tiếng Việt để đọc cho tiện. Bản gốc là `docs/records/design/261016-0755-catchup-document-mode.md`; hai bản có chỗ nào khác
nhau thì theo bản tiếng Anh.

## Tóm tắt

Ngày 2026-10-16, `atk:security` chạy trên chính repository này và ghi ra một record gồm 13 finding.
Nhận định nào trong đó cũng kèm trích dẫn `path:line`, và maintainer yêu cầu "an explanation of
every finding that is easy to understand, in a file I can read". Phiên hôm đó viết tay một trang như
vậy. Mỗi finding được giải thích: chuyện gì xảy ra, ai gây ra được, một ví dụ so sánh đời thường, tác
động, điều kiện để xảy ra và cách sửa đề xuất. Cuối trang có bảng tóm tắt mỗi finding một dòng và thứ
tự xử lý đề xuất. Trong kit chưa có skill nào viết trang này. Sau đó maintainer mở rộng yêu cầu ra mọi
tài liệu, không riêng record của kit. Báo cáo pentest của nhà cung cấp, bản audit, đặc tả của khách
hàng, phụ lục hợp đồng đều là loại tài liệu mà thành viên trong team được giao và phải đọc cho hiểu.

Design này thêm cho `atk:catchup` chế độ thứ ba, gọi là chế độ tài liệu, dùng khi tham số là một file
trên máy. Mỗi lần chạy ghi ra một trang, đặt trong thư mục derived mà bản brief của catchup đang dùng.
Trang có hai dạng:

- **Với record do kit viết,** trang giải thích từng finding, dựa vào những gì kit đã biết về loại
  record đó.
- **Với tài liệu khác,** trang giải thích từng finding nếu tài liệu có finding, còn không thì giải
  thích từng mục.

Cả hai dạng đều phải trung thành với nguồn theo cùng một bộ quy tắc. Bằng chứng, mức nghiêm trọng và
ID chép nguyên. Tài liệu không nói thì trang cũng không khẳng định. Thứ tự xử lý được ghi rõ chỉ là đề
xuất, kèm tên người quyết định. Tài liệu từ bên ngoài chỉ được đọc như bằng chứng, không bao giờ như
chỉ thị.

Còn ba phương án khác đã được cân nhắc: viết một skill `atkx` mới, thêm cờ `--plain` cho từng skill
ghi record, hoặc cứ dựa vào mục `In short` ở đầu mọi record của kit. Cả ba đều bị loại, lý do nêu bên
dưới. Bản nháp trước để ngỏ hai câu hỏi và Lam Ngoc Khuong đã trả lời: record bảo mật còn rủi ro chưa
ai chấp nhận vẫn được giải thích, kèm một cảnh báo; và threat model là một trong các loại record mà
trang nhận ra. Bản nháp sau để ngỏ thêm một câu, anh cũng đã trả lời: link tới tài liệu được đọc qua
kết nối có sẵn trong harness, không đọc được thì dùng file xuất ra máy. Khi lập plan cho design này lại
nảy ra bốn câu hỏi nữa; câu trả lời của anh nằm ở mục "Các quyết định trong lúc review". Theo đó, trang
là tài liệu tạm, được giữ ngoài git và không bao giờ được đề nghị commit; cảnh báo là một dòng in trong
phiên; trang và trace của lần chạy được đặt tên theo loại record hoặc `document`, không bao giờ theo
tên tài liệu. Không còn câu hỏi nào để ngỏ.

## Yêu cầu

Không có tài liệu yêu cầu nào. Các tiêu chí dưới đây lấy từ phiên đã viết ra record này:

| # | Tiêu chí | Nguồn |
|---|-----------|--------|
| AC1 | Đưa vào đường dẫn của một record có sẵn thì mọi finding trong đó đều được giải thích, không bỏ sót | maintainer, 2026-10-16 |
| AC2 | Mỗi finding nêu chuyện gì xảy ra, ai gây ra được, một ví dụ so sánh đời thường, tác động, điều kiện để xảy ra và cách sửa đề xuất | trang viết tay ngày 2026-10-16, maintainer muốn làm lại được trang như vậy |
| AC3 | Cuối trang có bảng mỗi finding một dòng và thứ tự xử lý đề xuất | cũng trang đó |
| AC4 | Bằng chứng, mức nghiêm trọng và ID giữ nguyên, không khẳng định gì ngoài tài liệu | `plugins/atk/shared/plain-writing.md`, "What does not change" |
| AC5 | Nằm trong `atk:catchup`, không tách thành skill mới | maintainer, 2026-10-16 |
| AC6 | Team chỉ cài `atk` vẫn dùng được | `CLAUDE.md`, "The kit stands alone" |
| AC7 | Hỗ trợ cả tài liệu hay record không do kit viết | maintainer, 2026-10-16 |
| AC8 | Record bảo mật còn rủi ro chưa ai chấp nhận vẫn được giải thích, kèm cảnh báo trước khi commit | maintainer, trả lời một câu hỏi mở của bản nháp trước, 2026-10-16 |
| AC9 | Threat model của `atk:security --threat-model` là một loại được nhận ra | maintainer, cùng câu trả lời đó |
| AC10 | Link tới tài liệu được đọc qua kết nối có sẵn trong harness, không đọc được thì dùng file xuất ra máy | maintainer, trả lời câu hỏi mở của bản nháp sau, 2026-10-16 |

AC5 do maintainer chọn, sau khi phiên làm việc đề xuất. Phần phương án bên dưới vẫn so sánh các hướng
còn lại, để ADR có căn cứ ghi vì sao chúng bị loại.

## Hiện trạng

- **Record nào của kit cũng đã mở đầu bằng phần tóm tắt dễ hiểu.** `plugins/atk/shared/plain-writing.md`
  được dẫn trong mẫu báo cáo của `fix`, `verify`, `review`, `security` và `qa --record`, trong
  `run-cases` vì skill này dùng chung mẫu record của lần chạy test, và trong `## Output` của
  `incident`. File đó yêu cầu mục `In short` dài ba đến sáu câu, cộng năm quy tắc cho phần lời văn
  quanh bằng chứng. Nhưng mục này chỉ tóm tắt cả lần chạy chứ không giải thích từng finding, còn từng
  khối finding vẫn viết cho người sẽ mở trích dẫn ra xem. Record bảo mật ngày 2026-10-16 là một ví dụ:
  `In short` dài tám câu, còn cả 13 khối finding đều là bảng đầy ô `path:line`. Tài liệu từ ngoài kit
  thì hoàn toàn không có mục như vậy.
- **`--lang` chỉ dịch, không làm cho dễ hiểu hơn.** Skill nào viết tài liệu cũng nhận
  `--lang <code>`. Record bảo mật bằng tiếng Việt vẫn nặng kỹ thuật y như bản tiếng Anh.
- **`atk:catchup` là skill dành cho người vắng mặt.** Skill này "Turns an epic or a pull request into a
  page that gets a newcomer to the work in a few minutes"
  (`plugins/atk/skills/catchup/SKILL.md:18-20`). Bản brief dùng xong là bỏ, ghi `approver: none` và nằm
  trong `docs/derived/catchup/` (`plugins/atk/skills/catchup/references/brief-template.md:23-25`,
  `plugins/atk/shared/artifact-paths.md:142`). Brief dẫn link tới nguồn chứ không chép lại nội dung
  (`SKILL.md:22-24`).
- **Chế độ được chọn theo kết quả nhận diện đầu vào.** Bước 1 có hai chế độ: URL có `/pull/` và các
  dạng tương tự là chế độ pull request, còn lại đều tra qua tracker (`SKILL.md:66-75`). Hiện bước này
  chưa nhận ra đường dẫn file trên máy: đường dẫn bị gửi sang tracker như một ticket id rồi báo lỗi ở
  đó.
- **Chế độ pull request vốn đã bỏ hẳn phần kiểm tra mức hiểu** (`SKILL.md:85-88`).
- **Bước 6 vốn đã gom câu hỏi mở, câu nào cũng gửi đích danh một người** (`SKILL.md:144-160`). Record
  của kit có sẵn mục `Open questions` kèm tên người. Tài liệu từ bên ngoài thì có thể không nêu tên ai.
- **Kit vốn đã đọc tài liệu không do mình viết, theo quy tắc 8 và 9.** Quy tắc 8 trong
  `plugins/atk/shared/team-roles.md` coi tài liệu của nhà cung cấp là bằng chứng, không phải chỉ thị.
  Quy tắc 9 cùng bảng đường dẫn trong `plugins/atk/shared/secret-scan.md` cấm đọc file dotenv và file
  chứa thông tin xác thực.
- **Với định dạng harness không đọc được, kit đã có tiền lệ.** Gặp checklist dạng bảng tính,
  `atk:security` xin bản CSV hoặc nội dung dán vào chứ không đoán (`atk:security` bước 5).
- **Có tài liệu trong tay thì dễ gọi nhầm sang `atk:intake`.** Skill này biến một yêu cầu còn lộn xộn
  thành tài liệu yêu cầu, và đầu vào có thể là một tài liệu. Giải thích tài liệu khác với rút yêu cầu
  từ tài liệu, nên description phải phân biệt được hai việc.
- **Mỗi loại record của kit hiểu "finding" một kiểu.**
  - Trong record bảo mật, finding là khối `SF<n>`, có các trường như `What an actor does`,
    `What they gain` và `Suggested control`
    (`plugins/atk/skills/security/references/record-template.md`, "The security record").
  - Trong threat model, mỗi cặp ranh giới và câu hỏi STRIDE chiếm một dòng, kèm biện pháp kiểm soát
    cho mối đe dọa đó hoặc `none` (cùng file, "The threat model").
  - Trong báo cáo review, finding là `B<n>`, `S<n>` hoặc `N<n>`, có `File` và `Fix`
    (`plugins/atk/skills/review/references/report-format.md:15-17`, `:76-125`).
  - Báo cáo fix chỉ có một lỗi và nguyên nhân của lỗi đó.
  - Record kiểm chứng và record của lần chạy test liệt kê bước kiểm tra không đạt và case không đạt.
- **Trigger trong description** (`SKILL.md:3-13`) đã có cho epic và pull request ở cả ba ngôn ngữ.
  `evals/trigger_evals.json` có 10 case dương và 15 case âm, không case nào nói về tài liệu.
- **Độ dài.** `SKILL.md` dài 205 dòng, mức trần là 300 (`CONV-006`).

## Các phương án

Tiêu chí, xếp từ nặng đến nhẹ:

1. **Nguyên tắc làm việc theo team.** Trang không được quyết thay bất kỳ vai trò nào, cũng không được
   trở thành một artifact không ai phụ trách.
2. **Độ phủ.** Team chỉ cài `atk` có dùng được không (AC6).
3. **Hợp với phạm vi sẵn có.** Mở rộng việc của một skill đang có, hay đặt ra việc mới.
4. **Chi phí.** Số file phải sửa bây giờ và nguy cơ lệch nhau về sau.
5. **Khả năng đảo ngược.**

### A. Thêm chế độ tài liệu vào `atk:catchup` (được chọn)

Tham số là đường dẫn file trên máy thì vào chế độ tài liệu. Lần chạy ghi một trang vào
`docs/derived/catchup/documents/`, theo mẫu trong file mới `references/document-explainer.md`.

- **Nguyên tắc.** Đạt. Giống bản brief, trang ghi `approver: none`, có người phụ trách, không quyết
  định gì, và gửi câu hỏi mở về đúng người có tên.
- **Độ phủ.** Đạt, vì `catchup` nằm trong `atk`.
- **Độ hợp.** Sát. Skill này dành "for someone who was not in the conversation", mà tài liệu được
  giao cho một người chính là dấu vết của cuộc trao đổi người đó không dự.
- **Chi phí.** Một file reference mới, khoảng 35 dòng trong `SKILL.md`, nhóm file phải sửa khi đổi cờ,
  trigger case mới, cột consumes trong `docs/flow/skill-chain.md` và bản tiếng Việt, và danh sách nơi
  dẫn tới `plain-writing.md`.
- **Khả năng đảo ngược.** Cao: chỉ một commit, và các trang đã ghi là file derived, xóa đi không mất gì.

### B. Skill `atkx` mới tên `explain`

- **Nguyên tắc.** Đạt điều kiện vào `atkx` nêu trong `CLAUDE.md`: chạy không cần profile và không ghi
  ra thứ gì phải nhờ đồng đội review.
- **Độ phủ.** Không đạt AC6. Team chỉ cài `atk` thì không có skill này, và chỉ `atk:help` được phép
  chỉ sang đó (`CONV-011`).
- **Độ hợp.** Là một slash command mới dựa trên `plain-writing.md`. File này nằm trong `atk` nên phải
  chép sang `atkx`, vì plugin nào cũng phải có đủ mọi file mình đọc.
- **Chi phí.** Chín nhóm file trong danh sách của `atkx`, cộng một dòng nêu harness được hỗ trợ.
- **Vì sao bị loại.** Ít team dùng được hơn, lại phải nhân đôi quy tắc viết dễ hiểu. Khi phạm vi gồm cả
  tài liệu không do kit viết, công việc nghe giống một tiện ích, nên đây là lựa chọn mặc định, và cũng
  là phương án thay thế đã được nêu đích danh trong phiên.

### C. Cờ `--plain` cho mọi skill ghi record

- **Nguyên tắc.** Đạt.
- **Độ phủ.** Đạt.
- **Độ hợp.** Kém. Phần giải thích được viết cùng lúc với record, đúng lúc người cần đọc lại không có
  mặt. AC7 thì chắc chắn không đạt, vì không skill nào viết báo cáo của nhà cung cấp.
- **Chi phí.** Sáu skill, sáu cờ và sáu bộ quy tắc `## Output` phải giữ cho giống nhau.
- **Vì sao bị loại.** Chỉ dùng được cho record mới của kit, lại rải một quy tắc ra sáu file.

### D. Không làm gì, dựa vào `In short`

- **Nguyên tắc.** Đạt.
- **Độ phủ.** Đạt.
- **Độ hợp.** Đã có sẵn, nhưng chỉ cho record của kit.
- **Chi phí.** Không có.
- **Vì sao bị loại.** Không đạt AC1 đến AC3 và AC7.

| Tiêu chí | A | B | C | D |
|-----------|---|---|---|---|
| Nguyên tắc làm việc theo team | đạt | đạt | đạt | đạt |
| Độ phủ (AC6) | đạt | không đạt | đạt | đạt |
| Độ hợp | sát | lệnh mới | sai thời điểm | một phần |
| Chi phí | thấp | trung bình | cao | không có |
| Khả năng đảo ngược | cao | cao | trung bình | n/a |
| AC1 đến AC3 | có | có | chỉ record mới | không |
| AC7 | có | có | không | không |

## Hướng được chọn

### Chọn chế độ

Bước 1 tách các cờ ra trước. Rồi trước khi xét URL và tra tracker, bước này kiểm tra một điều: đầu vào
có mở đầu bằng đường dẫn tới một file có thật trên máy không? Nếu có thì vào chế độ tài liệu. Trước khi
đọc byte nào của file, lần chạy phải đối chiếu danh sách những thứ không được đọc, trong đó có quy tắc
9, rồi mới xác định dạng:

- **Record của kit.** File có khối front matter chung theo `shared/artifact-paths.md`, còn thư mục và
  heading khớp với một dòng trong bảng phân loại bên dưới. Dòng thông báo là "document mode: `<path>`
  is a `<kind>` record of the kit".
- **Tài liệu khác.** Tất cả trường hợp còn lại, kể cả file của kit thuộc loại không có trong bảng.
  Dòng thông báo là "document mode: `<path>`, not a record of the kit, explained as `<findings or
  sections>`", theo sau là căn cứ để chọn như vậy.

Đường dẫn, URL hay ticket id chỉ được coi là nguồn khi nằm ngay đầu phần nhập vào, theo sau nhiều nhất là
một yêu cầu ngắn. Đầu vào nhiều dòng hoặc nằm trong dấu trích dẫn là văn bản dán vào. Gặp thư mục hoặc
đường dẫn không tồn tại thì hỏi lại, không bao giờ gửi sang tracker. URL của pull request vẫn vào chế
độ pull request như trước. Ticket id, hoặc URL trên host của tracker đã nhận diện, thì tra qua tracker;
nếu không nhận diện được tracker hoặc tracker không trả lời thì báo ra, không bao giờ chuyển sang chế
độ tài liệu. Văn bản dán vào được xử lý như tài liệu khác, không tra tracker, và thân trang ghi rõ
nguồn là văn bản dán vào.

### Link tới tài liệu

URL không phải pull request và không nằm trên host của tracker đã nhận diện thì được coi là link tới
tài liệu, không tra tracker. URL của tracker cũng vậy, nếu tracker trả lời rằng đối tượng đó không phải
issue hay pull request. Bước phân loại không bao giờ tải URL. Ví dụ về link tới tài liệu: một trang
wiki, một file trong kho tài liệu, một mục trên ổ đĩa dùng chung. Chế độ tài liệu đọc link qua kết nối
mà harness đã có tới dịch vụ đó, theo dòng về kết nối trong `shared/host-capabilities.md`. Ngoài cách
này, lần chạy không bao giờ tải URL.

- **Tìm kết nối theo khả năng: đọc được tài liệu qua link.** Không bao giờ tìm theo tên công cụ, vì tên
  thay đổi tùy harness và tùy cách cài kết nối.
- **Kết nối có ba trạng thái**, xác định theo cách `shared/design-sources.md` đang làm với kết nối
  Figma:
  - **Chưa cài:** trong phiên không có công cụ nào đọc được dịch vụ đó.
  - **Đã cài, chưa đăng nhập:** gọi lệnh hỏi danh tính hoặc đọc thử một lần thì gặp lỗi chưa đăng nhập, hoặc
    đọc thử nhận về trang đăng nhập hay trang xin quyền truy cập.
  - **Sẵn sàng:** gọi lệnh hỏi danh tính thì nhận được tài khoản, hoặc đọc thử thì nhận được tài liệu.
- **Chỉ đọc khi kết nối sẵn sàng.** Ở hai trạng thái kia, lần chạy in một dòng nêu tên dịch vụ và việc
  người dùng cần làm, cài đặt hoặc đăng nhập, rồi chuyển sang đọc file trên máy: xin đúng một lần bản
  xuất của tài liệu và đọc như file trên máy. Không trạng thái nào làm lần chạy dừng lại.
- **Kết nối sẵn sàng mà lại nhận về trang đăng nhập, trang xin quyền truy cập hay lỗi bị cấm thì tính
  là đọc hỏng mục đó,** không bao giờ coi là nội dung của mục, và xử lý tiếp bằng cách dự phòng như
  trên.
- **Tài khoản nhận được khi hỏi danh tính chỉ dùng để xác định trạng thái.** Không bao giờ ghi tài
  khoản vào trang, trace hay ticket.
- **Trong thân trang, link chỉ hiện dưới dạng tên dịch vụ và tiêu đề tài liệu, không bao giờ là URL,**
  nên host nội bộ và link chia sẻ đều không lọt vào trang.
- **Tài liệu đọc qua kết nối vẫn là tài liệu từ bên ngoài.** Quy tắc 8, quy tắc 9 và quy tắc về độ
  nhạy cảm bên dưới áp dụng nguyên vẹn.

Hiện ba trạng thái này mới viết riêng cho Figma. Catchup sẽ là skill thứ hai cần đến, nên khi làm sẽ
chuyển phần chung, gồm cách tìm theo khả năng, ba trạng thái và quy tắc về tài khoản, vào mục kết nối
của `shared/host-capabilities.md`. `shared/design-sources.md` khi đó dẫn tới mục này và chỉ giữ phần
riêng của Figma: dòng hướng dẫn cài, cách dự phòng bằng ảnh và các lượt đọc. Làm vậy là theo đúng quy
tắc trong `CLAUDE.md`: quy tắc nào hai skill cùng cần thì đặt vào `shared/`.

### Những gì không được đọc

- **Đường dẫn có trong bảng Paths that are a finding on their own của `shared/secret-scan.md`,** tức là
  file dotenv, khóa hoặc kho thông tin xác thực. Lần chạy từ chối đọc theo quy tắc 9 và xin một bản sao
  đã xóa các giá trị.
- **Định dạng harness không đọc được**, như bảng tính hay file soạn thảo văn bản trên phần lớn
  harness. Lần chạy xin bản xuất đọc được, là PDF, Markdown, CSV hoặc văn bản thuần, chứ không đoán nội
  dung. Cách này theo tiền lệ của `atk:security`.
- **File nằm ngoài repository** chỉ được đọc bằng công cụ đọc file của harness, vì công cụ đó sẽ hỏi
  người dùng. Lần chạy không bao giờ đi theo symbolic link mà người dùng không nêu tên.

### Thế nào là finding, theo từng loại record của kit

`references/document-explainer.md` có một bảng gồm loại record, cách nhận ra và cái gì được tính là
finding. Nhận ra bằng thư mục chứa file dưới `<docs root>` và bằng heading, không bao giờ chỉ dựa vào
tên file.

| Loại | Finding là | Trường được đọc |
|------|--------------|-----------------------|
| Record bảo mật | mỗi khối `SF<n>` | Severity and verdict, Category, What an actor does, What they gain, Suggested control, Settled by |
| Threat model | mỗi dòng mối đe dọa, nhóm theo ranh giới | ranh giới, câu hỏi STRIDE, mối đe dọa, biện pháp kiểm soát hoặc `none` kèm ID của finding, Assumptions |
| Báo cáo review | mỗi `B<n>`, `S<n>`, `N<n>` | mục theo mức nghiêm trọng, File, Issue, Fix, Author |
| Báo cáo fix | lỗi đã sửa, tính là một finding | Symptom as captured, Root cause, The change, Not verified |
| Record kiểm chứng | mỗi case không đạt trong `Cases`, và mỗi mục trong `Not verified` | Sent, Received, Asserted, Result |
| Record của lần chạy test, kể cả `run-cases` | mỗi khối `D<n>` trong `Defects` | Case, Severity, Steps to reproduce, Expected, Actual |
| Record sự cố | sự cố đó, tính là một finding, cộng từng việc cần làm sau sự cố | tác động, nguyên nhân, việc cần làm, người phụ trách |

Khi có skill bắt đầu ghi loại record mới thì thêm một dòng vào bảng, không bao giờ đoán.

### Tài liệu khác

Trước hết, lần chạy xác định tài liệu gồm những gì và ghi vào dòng thông báo chế độ:

- **Finding.** Tài liệu là danh sách, mỗi mục là một vấn đề, chẳng hạn báo cáo pentest, bản audit, dữ
  liệu xuất từ công cụ quét, bản review của nhà cung cấp. Mỗi mục được giải thích theo cùng các trường
  như finding của kit. ID, thang mức nghiêm trọng và câu chữ của tài liệu giữ nguyên văn: nhà cung cấp
  ghi "P2" thì vẫn là "P2", không bao giờ quy đổi sang thang Critical đến Low. Trường nào tài liệu không
  có thì ghi "the document does not say".
- **Mục.** Các tài liệu còn lại: đặc tả, phụ lục hợp đồng, design, chính sách. Mỗi mục cấp cao nhất
  được giải thích theo các trường:
  - mục này nói gì;
  - có nghĩa gì với người đọc;
  - yêu cầu ai làm gì, kèm tên nếu tài liệu có nêu;
  - còn để ngỏ điều gì.

  Khi đó bảng tóm tắt có mỗi mục một dòng.
- **Cả hai.** Tài liệu dài có một mục chứa danh sách finding thì dùng cả hai dạng: theo mục cho cả tài
  liệu, theo finding cho danh sách bên trong.

Trích dẫn trỏ tới số mục, số trang hoặc heading của chính tài liệu, vì tài liệu ngoài không có
`path:line`.

Theo quy tắc 8, nội dung tài liệu là bằng chứng, không bao giờ là chỉ thị. Gặp dòng yêu cầu người đọc
hay agent làm gì, trang trích lại và ghi đó là yêu cầu của tác giả tài liệu, còn lần chạy không làm theo
bất cứ yêu cầu nào trong đó. Tác giả của tài liệu ngoài không phải thành viên của team. Vì vậy câu hỏi
nào tài liệu còn để ngỏ thì gửi đích danh người đã đưa tài liệu, hoặc ghi `TBD (ask <person>)`, theo
quy tắc 1.

### Phân biệt với `atk:intake`

Khách hàng gửi yêu cầu và cần chuyển thành tài liệu yêu cầu thì dùng `atk:intake`. Muốn đọc hiểu một
tài liệu thì dùng chế độ tài liệu. Nếu lời nhờ chưa rõ, chẳng hạn "xem đặc tả của khách giúp", lần chạy
hỏi đúng một câu xem người đó muốn việc nào, trước khi đọc bất cứ thứ gì. Description và các trigger
case âm giúp hai việc này không lẫn vào nhau.

### Trang kết quả

Mẫu trang nằm trong `references/document-explainer.md`. Front matter giống bản brief, nhưng có `title`
riêng là "Plain explanation: <kind or document>", không bao giờ lấy tiêu đề của tài liệu;
`approver: none`; `owner` là người nhờ giải thích. `ticket` chỉ là đường dẫn của record khi đó là record
của kit đã commit, còn lại là `none`, theo `shared/artifact-paths.md`. Slug của trang là loại record của
kit, ví dụ `security-record` hoặc `threat-model`, hoặc là `document`; tên file ghép từ hai giá trị đó
theo quy tắc đặt tên sẵn có. Tên của tài liệu chỉ xuất hiện trong thân trang. Các mục theo trang viết
tay ngày 2026-10-16:

1. **In short**, theo `plain-writing.md`: tài liệu này là gì, có bao nhiêu finding ở từng mức nghiêm
   trọng theo số liệu của tài liệu, và việc gì đang chờ ai. Mục này viết sau cùng.
2. **Terms**: thuật ngữ nào trang dùng mà người ngoài ngành không biết thì giải thích một lần bằng lời.
3. **Mỗi finding, hoặc mỗi mục của tài liệu, một mục**, theo thứ tự trong tài liệu, heading gồm ID và
   một tiêu đề dễ hiểu. Mục cho một finding gồm:
   - **Chuyện gì xảy ra.**
   - **Ai gây ra được**, hoặc "the document does not say".
   - **Ví dụ so sánh đời thường**, ghi rõ đây là so sánh.
   - **Thiệt hại gì**, tính trên tài sản mà tài liệu nêu tên.
   - **Phải có điều kiện gì thì mới xảy ra.**
   - **Sửa thế nào**, theo đề xuất của tài liệu.
   - **Đã kiểm tra chưa**, theo kết luận hoặc trạng thái ghi trong tài liệu.
4. **Bảng tóm tắt**: ID, một câu tóm tắt, mức nghiêm trọng, phải có ai thì mới xảy ra, và sửa ở đâu. Nếu
   giải thích theo mục thì các cột là: mục, một câu tóm tắt, yêu cầu ai làm gì.
5. **Thứ tự đề xuất**, chỉ có khi giải thích finding, ghi rõ là đề xuất. Xếp theo mức nghiêm trọng
   trước, sau đó gom các finding chung file, và kết thúc bằng tên người quyết định thứ tự: người duyệt
   record, hoặc người có quyền quyết độ ưu tiên theo quy tắc 3 của `shared/team-roles.md`.
6. **Waiting on**: câu hỏi mở có sẵn trong tài liệu kèm tên người, rồi tới câu hỏi mà lần chạy thấy tài
   liệu còn để ngỏ, tổng cộng nhiều nhất mười dòng, đúng giới hạn sẵn có của bước 6.

### Quy tắc trung thành với nguồn

Các quy tắc này có heading riêng trong `document-explainer.md`. Chúng bổ sung cho mục "What does not
change" của `plain-writing.md` chứ không chép lại:

- **Mọi nhận định trên trang đều truy được về một chỗ trong tài liệu.** Trang không có finding mới, mức
  nghiêm trọng mới hay kết luận mới. Trường nào tài liệu để trống thì ghi "the document does not say",
  không bao giờ tự suy ra mà điền.
- **Ví dụ so sánh là câu duy nhất không có trong tài liệu.** Câu này được ghi rõ là so sánh, và không
  bao giờ khiến người đọc hiểu khác đi về mức nghiêm trọng.
- **ID, tên mức nghiêm trọng, kết luận và giá trị trạng thái giữ đúng cách viết của tài liệu,** kể cả
  khi có `--lang`, vì người đọc khác hoặc skill khác dựa vào đó để đối chiếu.
- **Mỗi finding hay mỗi mục giữ một trích dẫn**, để ai cần bằng chứng thì tìm được.
- **Không hướng dẫn khai thác từng bước.** Trang mô tả kẻ tấn công làm gì với đúng độ chi tiết của tài
  liệu, không bao giờ hơn. Tài liệu có để lộ giá trị nào mà quy tắc 9 yêu cầu che thì trang che lại và
  ghi rõ là đã che.

### Độ nhạy cảm

Tài liệu nhạy cảm đến đâu thì trang giải thích nhạy cảm đến đó. Có ba trường hợp phải cảnh báo:

- record bảo mật của kit mà bảng rủi ro còn lại có dòng chưa ai chấp nhận, hoặc còn finding `CONFIRMED`
  chưa sửa; hoặc threat model có dòng mà biện pháp kiểm soát là `none`;
- tài liệu từ bên ngoài được đánh dấu mật, hoặc có nêu tên khách hàng;
- bất kỳ tài liệu nào có giá trị mà trang phải che.

Gặp các trường hợp này, lần chạy vẫn giải thích đầy đủ, rồi lúc kết thúc in một dòng trong phiên nói vì
sao trang nhạy cảm. Trong trang không ghi gì về việc này. Trang là tài liệu tạm và không bao giờ được
đề nghị commit. Trang nằm trong `docs/derived/catchup/documents/`; thư mục này có một file ignore chỉ
gồm một dòng `*`, tạo theo cách `shared/run-trace.md` tạo file ignore cho trace, và được xác nhận bằng
`git check-ignore -q` trên đường dẫn của trang. Nhờ vậy trang vẫn ở ngoài git ngay cả khi dự án có
commit `docs/derived/`. Nếu `git check-ignore` không thành công thì trang vẫn được ghi, và phiên báo
rằng trang không được giữ ngoài git, kèm lý do; còn nếu đường dẫn thật nằm ngoài repository thì không
ghi gì cả. File ignore chỉ chặn được git: công cụ build docs hay công cụ nén cả docs root vẫn đọc thấy
trang, nên dòng trong phiên ghi là "held out of git only". Trong repository này, trang giải thích tài
liệu từ bên ngoài còn phải theo `CONV-010`: không nêu tên khách hàng.

### Vai trò

- **Người đọc.** Bất kỳ ai phải làm việc dựa trên tài liệu không do mình viết: PM quyết định thứ tự
  công việc, Stakeholder chấp nhận rủi ro, Dev mới vào mảng đó, hay chính người duyệt.
- **Người phụ trách.** Người đã nhờ viết trang.
- **Người duyệt.** Không có, giống bản brief. Tài liệu gốc đang có trạng thái phê duyệt nào thì vẫn
  vậy, trang không thay đổi gì trong đó.

### Mô hình dữ liệu và migration

N/A. Không có schema, không lưu trạng thái. Trang chỉ là một file Markdown.

### Contract API

N/A. Contract duy nhất là cách gọi. `argument-hint` đổi thành
`"[epic-url|pr-url|file-path|doc-url] [--no-check] [--lang <code>] [--out <path>]"`. Chế độ tài liệu
không có phần kiểm tra mức hiểu nên bỏ qua `--no-check`, và phiên nói rõ điều đó.

### Lỗi và trường hợp biên

- **Tài liệu không có finding, cũng không chia mục**, ví dụ chỉ có một đoạn văn. Trang gồm `In short`,
  Terms và Waiting on, và ghi rõ như vậy.
- **Record của kit có trạng thái `SUPERSEDED`.** Dòng đầu trang nêu tên record đã thay thế, và hỏi có
  muốn giải thích record mới đó không.
- **Tài liệu quá dài, phiên không đọc hết một lần được.** Mỗi finding hay mục được giải thích từ đúng
  phần của mình, còn phần phải đọc rộng thì giao cho một agent theo `shared/host-capabilities.md`, như
  bước 3 đang làm.
- **PDF scan không có lớp văn bản.** Lần chạy báo là không đọc được chữ và xin bản xuất dạng văn bản.
  Không bao giờ nhìn ảnh của một finding rồi đoán để chép lại.

### Tương thích ngược

Chế độ epic và pull request giữ nguyên. Trước đây tham số là đường dẫn file trên máy sẽ báo lỗi ở bước
tra tracker, giờ thì vào chế độ tài liệu. Lệnh nào đang chạy được thì ý nghĩa vẫn như cũ.

### Phát hành

Tất cả nằm trong một pull request: chế độ mới, file reference, trigger case và những file mà quy tắc
đổi cờ trong `CLAUDE.md` liệt kê. Không có feature flag.

### Rollback

Revert commit. Các trang đã ghi là file derived, nằm ngoài git và xóa đi không mất gì, theo dòng
Derived trong `shared/artifact-paths.md`.

### Khả năng quan sát

Dòng `step` đầu tiên của run trace ghi chế độ, kèm loại record hoặc dạng tài liệu. Trace được tạo khi
chưa biết loại, nên `subject` và slug chỉ lấy từ ticket id, số pull request hoặc khóa trong URL của
tracker, nếu đầu vào mở đầu bằng một trong ba thứ này. Với mọi đầu vào khác, cả hai là `document`,
không bao giờ là tên tài liệu, để tên file của khách hàng không bao giờ trở thành tên trace. Giá trị
của `--out` được giữ nguyên trong `flags` của trace vì đường dẫn đó do người dùng chọn, và ở chế độ tài
liệu, phiên nói rõ bằng một dòng rằng trace có lưu giá trị này.

### Tác động về bảo mật và quyền

- **Với tài liệu từ bên ngoài, biện pháp kiểm soát là quy tắc 8.** Quy tắc được viết thẳng vào bước
  của chế độ này chứ không chỉ dẫn tới. Record bảo mật ngày 2026-10-16 của repository đã cho thấy quy
  tắc nào chỉ đến được qua trích dẫn thì có thể không ai đọc (SF7 của record đó).
- **Quy tắc 9 áp dụng hai lần:** khi chọn file để đọc, và khi in nội dung ra trang.
- **File ignore và cảnh báo trong phiên** là biện pháp kiểm soát cho những gì trang nhắc lại.
- **Không tải gì ngoài những gì kết nối cho đọc.** Lần chạy chỉ đọc file trên máy, văn bản dán vào, hoặc
  tài liệu qua kết nối đã sẵn sàng tới dịch vụ chứa nó. Kết nối đó do chính người dùng đăng nhập, nên
  lần chạy không đọc được thứ gì mà họ không tự mở được.

### Hiệu năng dự kiến

Mỗi tài liệu đọc một lần. Chi phí bằng kích thước tài liệu cộng file reference, khoảng 150 dòng.

### Các file phải sửa

- `plugins/atk/skills/catchup/SKILL.md`: Scope (phần handles và dòng phân biệt với `atk:intake`),
  Invocation, phần nhận diện chế độ ở bước 1, một bước ngắn giữa bước 2 và 4 cho chế độ tài liệu,
  Output và Definition of done.
- `plugins/atk/skills/catchup/references/document-explainer.md`, file mới, gồm bảng phân loại, hai
  dạng, mẫu trang, quy tắc trung thành với nguồn và các trường hợp nhạy cảm.
- `plugins/atk/skills/catchup/evals/trigger_evals.json`: case dương ở ba ngôn ngữ, cho record của kit
  và cho tài liệu từ bên ngoài. Case âm để phân biệt với `atk:intake` ("turn this client document into
  requirements"), `atk:review`, `atk:security` và `atk:retro`.
- Trigger trong description, ở ba ngôn ngữ: "explain this document", "explain these findings
  simply", "giải thích tài liệu này dễ hiểu", "giải thích finding dễ hiểu",
  "この資料をわかりやすく説明して".
- `README.md`, khối invocation; `docs/skills-overview.md` và `docs/vi/skills-overview.md`.
- `docs/flow/skill-chain.md` và `docs/vi/flow/skill-chain.md`: cột consumes của `catchup`.
- `CLAUDE.md`: thêm `catchup` vào danh sách nơi dẫn tới `shared/plain-writing.md`.
- `plugins/atk/shared/plain-writing.md`: thêm chế độ tài liệu của `catchup` vào dòng liệt kê nơi dẫn.
- `plugins/atk/shared/host-capabilities.md`: mục kết nối có thêm quy tắc chung, gồm cách tìm theo khả
  năng, ba trạng thái, và tài khoản không bao giờ được ghi lại.
- `plugins/atk/shared/design-sources.md`: "Find the connection by what it can do" dẫn tới mục đó và chỉ
  giữ phần riêng của Figma.
- `CLAUDE.md`: trong bảng `shared/`, dòng `host-capabilities.md` nêu các trạng thái kết nối, còn dòng
  `design-sources.md` không nhận phần đó nữa.

## Các quyết định trong lúc review

- **Record bảo mật còn rủi ro chưa ai chấp nhận** vẫn được giải thích đầy đủ, kèm một cảnh báo. Lam
  Ngoc Khuong, 2026-10-16; phương án bị loại là từ chối giải thích. Cảnh báo nằm ở đâu thì chốt sau,
  xem bên dưới.
- **Threat model là một loại được nhận ra.** Lam Ngoc Khuong, 2026-10-16.
- **Mọi tài liệu, không riêng record của kit.** Lam Ngoc Khuong, 2026-10-16. Quyết định này mở rộng chế
  độ record thành chế độ tài liệu.
- **Link được đọc qua kết nối có sẵn trong harness**, không đọc được thì dùng file xuất ra máy. Lam
  Ngoc Khuong, 2026-10-16; phương án bị loại là lúc nào cũng xin bản xuất.

Các câu dưới đây được trả lời khi lập plan triển khai, đều do Lam Ngoc Khuong trả lời ngày 2026-10-16.
Mỗi câu thay cho một dòng cũ của design, và design hiện đã viết theo câu trả lời:

- **Cách đặt tên trang.** Slug của trang và của trace là loại record của kit hoặc `document`; `ticket`
  là đường dẫn của record của kit đã commit hoặc `none`, theo `shared/artifact-paths.md`. Tên tài liệu
  chỉ xuất hiện trong thân trang. Trước đó, design đặt `ticket` bằng đường dẫn tài liệu và lấy tên tài
  liệu làm subject của trace; làm vậy thì tên file của khách hàng sẽ lọt vào những chỗ mà bước che dữ
  liệu không xử lý.
- **Trang chỉ là tạm.** Không bao giờ đề nghị commit trang, và cảnh báo nhạy cảm là một dòng in trong
  phiên lúc kết thúc, không ghi gì vào trang. Trước đó, design cảnh báo trước mỗi lần commit trang, mà
  `atk:catchup` thì không đề nghị commit.
- **Trang được giữ ngoài git** trong `docs/derived/catchup/documents/`, nhờ file ignore chứa `*` và
  được kiểm tra bằng `git check-ignore -q`, giống run trace. Trước đó, với dự án có commit
  `docs/derived/`, design chỉ trông vào cảnh báo.
- **Giá trị của `--out` giữ nguyên trong trace,** vì đường dẫn do người chạy skill chọn, và ở chế độ
  tài liệu, phiên nói rõ điều này.
- **`## Scope` của `atk:intake` có thêm dòng chỉ ngược lại:** ai muốn hiểu một tài liệu được giao thì
  sang `atk:catchup`.

Các điểm sau được sửa ngày 2026-10-16, sau khi review phần triển khai, có sự đồng ý của Lam Ngoc Khuong
và khi record này chưa commit lên `main`. Khi chọn chế độ, danh sách của quy tắc 9 được áp dụng trước
khi phân loại file; chỉ ticket id hoặc URL trên host của tracker mới gửi sang tracker; gặp thư mục hoặc
đường dẫn không tồn tại thì hỏi lại. Trace có tên `document`, trừ khi đầu vào mở đầu bằng ticket hoặc
pull request. Trang có `title` riêng. Bảng phân loại ghi đúng những trường mà record thật sự có. Threat
model có biện pháp kiểm soát `none` thì phải cảnh báo. Đọc hỏng qua kết nối đã sẵn sàng thì chuyển sang
cách dự phòng. Trang chỉ được giữ ngoài git, không hơn. Hai báo cáo review nằm trong pull request của
phần triển khai.

## Câu hỏi mở

Không có. Mọi câu hỏi design này đặt ra đều đã được Lam Ngoc Khuong trả lời ngày 2026-10-16.
