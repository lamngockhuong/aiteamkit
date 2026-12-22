---
title: atk:estimate đọc dữ liệu đối chiếu một lần mỗi lần chạy, có giới hạn, và giữ một snapshot có ngày
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-03
updated: 2026-11-03
ticket: none
---

# atk:estimate đọc dữ liệu đối chiếu một lần mỗi lần chạy, có giới hạn, và giữ một snapshot có ngày

Người review bắt buộc: Tech Lead, Lam Ngoc Khuong, đồng thời là người duyệt. Profile không ghi ai
làm BrSE/BA, QA hay SRE nên không cần thêm vai trò nào ký.

## Tóm tắt

Ở bước 2, `atk:estimate` đọc tracker để tìm các item đã đóng giống item đang ước lượng, kèm thời
gian thực tế (actual) đã bỏ ra. Nhưng skill không quy định đọc bao nhiêu, đọc mấy lần, hay làm gì
khi tracker không trả lời. Trên GitHub, actual là một number field của Project, mà issue search
không lọc được theo field này. Thế là mỗi lần chạy phải lật từng trang qua mọi item của Project, và
lặp lại từ đầu cho từng item cần ước lượng: mười task là mười lần đọc toàn bộ. GitHub mà chậm hay
sập thì lần chạy phải chờ, hoặc mất sạch dữ liệu đối chiếu cùng một lúc.

Thiết kế này thay đổi ba điểm, đều do maintainer quyết định ngày 2026-11-03:

- **Mỗi lần chạy chỉ đọc một lần.** Bước 2 đọc tập item đã đóng đúng một lần, trước khi đối chiếu,
  rồi dùng tập đó cho mọi item.
- **Có giới hạn.** Chỉ đọc item đã đóng và có ghi actual, chỉ lấy những field cần để đối chiếu, và
  để tracker tự lọc nếu nó lọc được. Không cắt theo ngày, theo yêu cầu review R1.
- **Snapshot có ngày.** Tập này được lưu trong `<docs root>/derived/estimate/`, mỗi cặp tracker và
  project một file, không bao giờ được stage. Lần chạy sau chỉ đọc phần đã thay đổi và bỏ những item
  không còn khớp bộ lọc. Khi tracker sập thì dùng snapshot và ghi rõ ngày của snapshot trên bảng ước
  lượng.

## Yêu cầu

Không có tài liệu yêu cầu. Các tiêu chí rút ra từ phản ánh của maintainer trong phiên ngày
2026-11-03: skill "cào dữ liệu từ tất cả ticket cho mỗi task được ước lượng", vừa tốn query vừa phải
chờ, và không chạy nổi khi GitHub gặp sự cố hay khi ước lượng nhiều task cùng lúc.

| # | Tiêu chí | Nguồn |
|---|----------|-------|
| AC1 | Số lần đọc tracker để lấy dữ liệu đối chiếu trong một lần chạy không tăng theo số item cần ước lượng | phản ánh: "mỗi lần estimate cho một task thì đều lấy all dữ liệu" |
| AC2 | Chỉ đọc những item dùng làm căn cứ được, tức là đã đóng và có actual, và để tracker lọc nếu tracker lọc được (viết lại theo R1) | phản ánh: số query và thời gian chờ |
| AC3 | Từ lần chạy thứ hai trở đi, chỉ đọc phần đã thay đổi kể từ lần đọc trước | phản ánh: số query; quyết định giữ snapshot |
| AC4 | Không đọc được tracker thì vẫn còn dữ liệu đối chiếu của lần đọc gần nhất, và bảng ước lượng cho biết dữ liệu đó đã cũ bao lâu | phản ánh: "nếu github project bị sự cố" |
| AC5 | Nhiều lần chạy cùng lúc không làm hỏng snapshot, và không cùng đọc toàn bộ khi chỉ cần một lần là đủ | phản ánh: "estimate nhiều task cùng lúc" |
| AC6 | Bảng ước lượng vẫn giữ mọi cam kết hiện có: item đối chiếu nào cũng dẫn ticket, kèm nguồn của actual và bước kiểm tra số đo ở bước 2 | `references/estimate-template.md`, Appendix B |

## Hiện trạng

- `plugins/atk/skills/estimate/SKILL.md:85-90`: bước 2 đọc "the tracker first, for closed items like
  it and the time actually spent on them, from the field `shared/ticket-adapters.md` maps as Actual
  time". Câu này viết cho từng item ("like it"), và không giới hạn gì về số lượng, khoảng thời gian
  hay field cần đọc.
- `plugins/atk/skills/estimate/SKILL.md:92-95`: một item đối chiếu chỉ đủ làm căn cứ cho mức `HIGH`
  khi được làm theo cùng cách, và "where the override records when the team's way of working
  changed, samples from before that date were not built the same way". Như vậy đã có mốc ngày, nhưng
  mốc này chỉ lọc mẫu sau khi đọc xong, không hề lọc lúc đọc.
- `plugins/atk/skills/estimate/SKILL.md:97-100`: ở bước kiểm tra số đo, skill đếm trong các item đối
  chiếu được dẫn có bao nhiêu item mà actual bằng đúng estimate, và "a project-wide share may be
  given beside that count". Muốn có tỉ lệ toàn dự án thì phải đọc cả tập, nên đây là lý do thứ hai
  khiến lần chạy đọc rộng.
- `plugins/atk/shared/ticket-adapters.md:101`: trên GitHub, Actual time là "a number field on a
  Project, when the team added one; none by default". Jira có Time Spent, Backlog có Actual hours,
  Redmine có Spent time, đều nằm ngay trên issue.
- `plugins/atk/shared/ticket-adapters.md:43-51`: mỗi lần chạy dùng một lệnh nhẹ để kiểm tra quyền
  truy cập. Đọc được issue rồi vẫn có thể không đọc được field của Project.
- `plugins/atk/shared/ticket-adapters.md:62-67`: đã qua bước kiểm tra đó mà đọc vẫn lỗi thì item
  được xếp vào dòng "detected but unreachable" và lần chạy đi tiếp. Nhưng lúc này không còn nguồn
  nào để dựa vào.
- `plugins/atk/skills/estimate/references/estimate-template.md:144-154`: Appendix B liệt kê mọi item
  đối chiếu cùng "Source of the actual", bên dưới là bước kiểm tra số đo.
- `plugins/atk/shared/artifact-paths.md:144` và `:267`: `estimate` chỉ viết một record, không có
  file derived nào. Nhóm Derived liệt kê mọi loại nằm trong `docs/derived/`.
- `docs/artifact-lifecycle.md:37` và `:93-97`: tài liệu vòng đời đếm số loại derived và liệt kê
  những loại không bao giờ được stage.

Cách sửa dễ thấy nhất lại khó áp dụng trên GitHub. Issue search (`gh issue list --search`) không lọc
được theo field của Project, nên không thể lấy "các item đã đóng và có actual" bằng một lần tìm
kiếm. `ProjectV2.items` của GraphQL có tham số `query`, nhưng chỉ được mô tả là "Search query for
filtering items" (đọc từ schema ngày 2026-11-03). Tham số này nhận những qualifier (điều kiện lọc)
nào là câu hỏi mở 1. Câu hỏi đó đã được đo ngày 2026-11-03 trên GitHub Project của một dự án khách
hàng, có khoảng 3.600 item, trong đó khoảng 1.900 item đã đóng và có actual; câu trả lời nằm ở mục
Đã trả lời bên dưới. Tóm lại, `query` lọc được theo trạng thái đóng, theo khoảng giá trị của một
number field gọi bằng slug, và theo thời điểm cập nhật của item trong Project. Gặp qualifier lạ thì
GitHub không báo lỗi mà trả về danh sách rỗng.

## Các phương án

Có ba quyết định, chấm theo cùng bộ tiêu chí:

- đáp ứng những tiêu chí nghiệm thu nào;
- mỗi lần chạy gọi tracker bao nhiêu lần, nếu ước lượng N item trên tập P item đã đóng;
- bảng ước lượng có còn trung thực về nguồn gốc con số không;
- chi phí: số file phải sửa, thêm một loại artifact mới, giới hạn số dòng của `SKILL.md` (hiện 189
  dòng).

### Quyết định 1: đọc tập đối chiếu khi nào

| | 1A. Đọc theo từng item, như hiện nay | 1B. Đọc một lần mỗi lần chạy, trước khi đối chiếu | 1C. Người dùng tự chỉ ra item đối chiếu |
|---|---|---|---|
| AC | không đạt | AC1, AC5 trong phạm vi một lần chạy | AC1, nhưng mất phần actual lấy từ tracker của AC6, trừ khi người dùng cung cấp luôn |
| Số lần gọi | N lần đọc, mỗi lần tới P item | một lần đọc, tới P item | không cần gọi để tìm |
| Bảng ước lượng trung thực | có | có | có, nhưng căn cứ chỉ còn là trí nhớ của người đó về những việc giống nhau |
| Chi phí | không có | viết lại bước 2, thêm một file reference | viết lại bước 2, mỗi lần chạy thêm một lượt hỏi |

**1A** là cách mặc định và cũng chính là vấn đề được phản ánh. **1C** bớt được query nhưng tốn thời
gian của người dùng, lại bỏ mất phần tìm việc tương tự, vốn là lý do bước này tồn tại. **Chọn: 1B.**
Chỉ đọc những field cần để đối chiếu, rồi đối chiếu mọi item với tập đó ngay trong phiên.

### Quyết định 2: đọc bao nhiêu phần của tracker

| | 2A. Mọi item đã đóng | 2B. Đóng sau ngày đổi cách làm việc, tracker lọc | 2C. Khoảng gần đây cố định, ví dụ sáu tháng | 2D. Đã đóng và có actual, tracker lọc, không theo ngày |
|---|---|---|---|---|
| AC | AC1 nếu đi cùng 1B, không đạt AC2 | AC2 theo cách viết ban đầu | AC2 theo cách viết ban đầu, nhưng khoảng thời gian là con số do kit tự chọn | AC2 theo cách viết lại ở R1 |
| Số lần gọi | mọi trang của P | các trang của item trong khoảng đó, ít hơn nếu tracker lọc | các trang của khoảng cố định | các trang của item đã đóng và có actual, ít hơn nếu tracker lọc; chỉ một lần, nhờ quyết định 3 |
| Bảng ước lượng trung thực | có | không: theo `SKILL.md:92-95`, mẫu trước ngày đó vẫn làm căn cứ được ở mức dưới `HIGH`; cắt ngay lúc đọc là bỏ mẫu mà bảng không hề nói | không: mẫu ngoài khoảng đó âm thầm biến mất, và bảng không giải thích được vì sao | có; khi đối chiếu, ngày đổi cách làm việc vẫn giới hạn độ tin cậy như hiện nay |
| Chi phí | không có | trong reference mới phải có bộ lọc cho từng tracker | cùng bộ lọc đó, cộng một giá trị mặc định mà team phải để ý thấy mới đổi được | trong reference mới phải có bộ lọc cho từng tracker |

**2C** đưa vào ước lượng một khoảng thời gian không ai trong team chọn, đúng điều quy tắc 2 của
`shared/team-roles.md` cấm. **2B** được chọn lúc đầu, sau bị thay theo R1 vì ba lý do. Mốc ngày ở
`SKILL.md:92-95` chỉ hạ độ tin cậy của mẫu chứ không loại mẫu, nên dự án có ít item sau ngày đó sẽ
mất gần hết dữ liệu đối chiếu. Phần lớn dự án không ghi ngày nào, khi đó 2B chẳng giới hạn được gì.
Và nhờ quyết định 3, việc đọc toàn bộ chỉ tốn một lần, nên sau đó mốc ngày không tiết kiệm được bao
nhiêu. **Chọn: 2D.** Ngày đổi cách làm việc vẫn giữ nguyên vai trò khi đối chiếu. Bộ lọc cho từng
tracker:

- **Jira.** JQL `statusCategory = Done AND timespent > 0`, chỉ lấy những field cần để đối chiếu.
- **Backlog và Redmine.** Lọc theo trạng thái đóng mà danh sách issue hỗ trợ, và chỉ lấy issue có
  spent time nếu API lọc được theo giá trị này.
- **GitHub.** `ProjectV2.items(query: "is:closed <field-slug>:>0")`, trong đó `<field-slug>` là tên
  field actual time viết thường, mỗi khoảng trắng đổi thành một dấu gạch nối. Khi đo, đặt tên field
  trong ngoặc kép kèm khoảng giá trị thì không trả về gì, còn dùng slug thì ra đúng các item mong
  đợi (câu hỏi mở 1). Qualifier lạ hay slug viết sai đều trả về rỗng mà không báo lỗi. Vì vậy, nếu
  đọc có lọc ra rỗng trong khi chỉ dùng `is:closed` vẫn có item thì phải coi là bộ lọc hỏng, không
  bao giờ coi là tập rỗng, và không được dựa vào đó để bỏ bất cứ thứ gì khỏi snapshot (câu hỏi mở
  1).

### Quyết định 3: có giữ tập đối chiếu lại sau lần chạy không

| | 3A. Không có snapshot | 3B. Snapshot derived, mỗi working tree một bản, cập nhật phần thay đổi kể từ ngày của nó | 3C. Snapshot được commit, cả team dùng chung |
|---|---|---|---|
| AC | AC1, AC2 | AC1, AC2, AC4, AC6; AC3, kể cả trên GitHub vì qualifier `updated:` lọc theo thời điểm của item trong Project (O1, câu hỏi mở 1); AC5 một phần: các lần chạy bắt đầu cùng lúc ở những working tree khác nhau đều phải tự đọc toàn bộ lần đầu (O3) | như 3B |
| Số lần gọi ở lần chạy thứ hai | như lần đầu | một lần đọc phần thay đổi kể từ ngày của snapshot, cộng một lần chỉ đọc key để bỏ những item không còn khớp bộ lọc (O2) | như 3B, với ai đã pull bản mới nhất |
| Bảng ước lượng trung thực | có | có, nếu chỗ nào dùng snapshot bảng cũng ghi rõ snapshot và ngày của nó, và snapshot bỏ những gì tracker không còn giữ (O2) | có, nếu cũng ghi như vậy, nhưng cả team sẽ tưởng bản cũ trên `main` là bản hiện hành |
| Chi phí | không có | một loại derived mới: `artifact-paths.md`, cả hai file `artifact-lifecycle.md`; một ignore file | như 3B, cộng thêm mỗi lần ước lượng lại để lại một diff phải review, dù trong đó chẳng có quyết định nào để duyệt |

**3A** không đạt cả AC3 lẫn AC4, trong khi chuyện GitHub gặp sự cố chiếm một nửa phản ánh. **3C**
biến cache thành thứ người review phải đọc trong mọi pull request có chạy ước lượng, và ai pull về
cũng nhận luôn dữ liệu cũ. **Chọn: 3B**, để ngoài git giống như run trace, nên không bao giờ được
stage và xóa đi cũng không mất gì. Mỗi working tree một snapshot, không dùng chung cả team, theo câu
hỏi mở 2.

```mermaid
flowchart TD
    A[Bắt đầu bước 2] --> B{Đã có snapshot<br/>cho tracker và project này?}
    B -- chưa --> C[Đọc tập một lần:<br/>đã đóng, có actual, có lọc]
    B -- có --> D[Đọc phần thay đổi kể từ<br/>ngày của snapshot, và các key]
    C --> E{Đọc đủ mọi trang?}
    D --> E
    E -- đủ --> F[Ghi snapshot<br/>với ngày mới]
    E -- chưa đủ: mất kết nối hoặc quá thời gian,<br/>có snapshot --> G[Dùng snapshot,<br/>ghi ngày của nó lên bảng ước lượng]
    E -- chưa đủ: lỗi khác,<br/>hoặc không có snapshot --> H[Không dùng snapshot:<br/>trường hợp thứ ba, chỉ dựa vào repository]
    F --> I[Đối chiếu mọi item<br/>với tập]
    G --> I
    H --> I
```

## Chi tiết phương án được chọn

### Đọc tracker ở bước 2

Bước 2 bắt đầu bằng việc chuẩn bị tập đối chiếu, trước khi đối chiếu bất kỳ item nào:

1. Nạp snapshot của tracker và project này theo đường dẫn bên dưới, nếu file tồn tại và header ghi
   cùng cách ánh xạ field với lần chạy này. Nếu không thì coi như chưa có, và để file đó bị thay
   thế.
2. Đọc từ tracker, lọc theo quyết định 2, có phân trang:
   - chưa có snapshot thì đọc mọi item đã đóng và có actual, theo R1;
   - có snapshot thì đọc mọi item được cập nhật kể từ thời điểm `read` lùi lại một ngày, bất kể
     trạng thái. Nhờ vậy item bị mở lại hoặc bị xóa actual sẽ xuất hiện trong kết quả và được loại
     ra. Đồng thời đọc riêng key của mọi item hiện khớp bộ lọc, để loại nốt item đã bị xóa, chuyển
     thành riêng tư hoặc chuyển khỏi project (O2). Tracker nào không lọc được theo thời điểm cập
     nhật thì phải đọc toàn bộ, và tập cũ được thay hẳn chứ không gộp (O1).
   `updated` là thời điểm cập nhật của bản ghi chứa actual: trên Jira, Backlog và Redmine là issue,
   trên GitHub là item của Project. Khi đo cho câu hỏi mở 1, trong 100 item đã đóng và có actual thì
   20 item có actual được sửa sau thời điểm cập nhật của chính issue, còn thời điểm của item trong
   Project chưa lần nào cũ hơn thời điểm của actual. Nếu dùng thời điểm của issue thì cứ năm lần sửa
   sẽ bỏ sót một. Qualifier `updated:` của GitHub lọc theo thời điểm của item trong Project (O1).
3. Chỉ khi lấy đủ mọi trang mới tính là đọc thành công. Khi đó, gộp theo ticket key, bản có
   `updated` mới hơn được giữ, bỏ các key đã loại ở bước 2, rồi ghi snapshot. Lỗi giữa chừng tính là
   đọc thất bại: không ghi gì vào snapshot, các trang đã lấy chỉ dùng để đối chiếu trong lần chạy
   này, mỗi dòng ghi `partial read <date>` ở Appendix B và phần còn thiếu được nêu ở Appendix C
   (O5). Đọc thất bại thì làm theo phần dự phòng bên dưới.
4. Đối chiếu mọi item với tập ngay trong phiên, rồi tìm trong repository và lịch sử git như hiện
   nay. Phần tìm trong repository không thay đổi.

Query cho từng tracker và các field của snapshot nằm trong một reference mới,
`plugins/atk/skills/estimate/references/comparables-pool.md`, được bước 2 trỏ tới. `SKILL.md` chỉ
thêm vài dòng và vẫn còn cách mốc 300 dòng khá xa.

Title và label, dù đọc từ tracker hay từ snapshot, đều là văn bản từ bên ngoài cuộc trao đổi, nên
phải theo quy tắc 8 của `shared/team-roles.md`: chỉ được trích làm bằng chứng, không bao giờ được
làm theo như một mệnh lệnh (O9).

### Mô hình dữ liệu: snapshot

`<docs root>/derived/estimate/comparables-<tracker>-<project>.tsv`. Docs root được xác định theo mục
Root trong `shared/artifact-paths.md`. Nếu project trải trên nhiều repository thì đây là loại
artifact cấp project. Trong `<tracker>-<project>`, mọi ký tự không phải chữ cái, chữ số hay dấu gạch
nối đều đổi thành dấu gạch nối, giống cách `atk:tailor` đặt tên feedback record. Mỗi cặp tracker và
project có một file, nên project dùng hai tracker giữ được cả hai, và chạy với tracker này không bao
giờ làm mất phần dự phòng của tracker kia (O4). File phân tách bằng tab, mỗi item một dòng, đứng sau
phần header gồm các dòng bắt đầu bằng `#`:

```
# tracker: github | project: <owner>/<number> | actual field: <field name> | unit: hours
# read: 2026-11-03T06:29Z | filter: server | items: 214
key	title	labels	estimate	actual	closed	pr	updated
```

- `key` là ticket, viết theo dạng quy định trong `shared/ticket-adapters.md`; `pr` là pull request
  liên kết, nếu tracker có ghi; `updated` theo bước 2 ở trên.
- `filter` là `server` khi tracker lọc, là `session` khi lần chạy tự lật trang và tự lọc, để người
  đọc sau biết file được tạo từ kiểu đọc nào.
- Không lưu nội dung ticket, comment, người được giao, hay custom field nào ngoài hai field đã ánh
  xạ.
- `title` và `labels` được ghi theo quy tắc 9 của `shared/team-roles.md`: giá trị bí mật nhận ra qua
  tên hoặc qua dạng, dữ liệu của người thật và host nội bộ đều được thay bằng `<redacted: kind>`.
  Danh sách cần che nằm ở mục The data a record must not carry trong
  `skills/qa/references/test-run.md`, giống như progress log (O6). Tab, ký tự xuống dòng và mọi ký
  tự điều khiển khác được thay bằng khoảng trắng, để title không thể làm lệch field hay tự mở một
  dòng mới. Chỉ những dòng đứng trước item đầu tiên mới được đọc là header (O9).
- File được ghi trọn vẹn vào `.comparables-<tracker>-<project>-<run-id>.tmp` trong cùng thư mục, với
  tên không lần chạy nào khác dùng, rồi đổi tên đè lên file cũ. Nhờ vậy, lần chạy chết giữa chừng
  không làm hỏng snapshot trước đó, và hai lần chạy không bao giờ ghi chung một file tạm (O3).

Đọc lại tracker là dựng lại được snapshot, nên theo câu hỏi đầu tiên ở mục Persistence trong
`shared/artifact-paths.md`, nó thuộc nhóm Derived.

### Ignore file

`<docs root>/derived/estimate/.gitignore` chứa `*`, được tạo và kiểm tra đủ ba bước như mục Where it
lives trong `shared/run-trace.md` quy định cho trace (O7):

- đường dẫn thật của `<docs root>/derived/estimate/`, hoặc của phần gần nhất đã tồn tại, sau khi lần
  theo mọi liên kết, phải nằm trong thư mục mà `git rev-parse --show-toplevel` in ra;
- nếu chưa có ignore file thì tạo bằng chức năng ghi file của chính harness; đã có rồi thì không bao
  giờ ghi vào;
- `git check-ignore -q` phải đạt với cả đường dẫn snapshot lẫn đường dẫn file tạm, trước khi ghi bất
  kỳ file nào trong hai file đó.

Chỉ cần một trong ba bước không đạt thì lần chạy vẫn đọc tập một lần, nhưng không ghi snapshot hay
file tạm nào, và báo lại bằng một dòng.

### Dự phòng khi không đọc được tracker

Snapshot chỉ thay cho tracker khi tracker sập, tức là khi loại lỗi theo `shared/ticket-adapters.md`
là không kết nối được host hoặc request quá thời gian. Forbidden, not found và đăng nhập hết hạn
không phải sự cố. Các lỗi này có thể có nghĩa là người đang chạy đã bị thu hồi hoặc thu hẹp quyền;
nếu dùng snapshot đọc từ lúc quyền còn rộng, họ sẽ tiếp tục thấy một board mà tracker không còn cho
xem. Gặp những lỗi đó, lần chạy không dùng snapshot, vẫn thuộc trường hợp thứ ba như hiện nay và nêu
rõ loại lỗi (O8).

Khi dùng dữ liệu dự phòng, bảng ước lượng phải nói rõ ở ba chỗ:

- Appendix B, "Source of the actual": `snapshot read <date>` ở mọi dòng lấy từ snapshot.
- Appendix C, một mục: không đọc được tracker, loại lỗi, ngày của snapshot và snapshot đã cũ bao
  lâu.
- Các câu hỏi mở ở mục 2: có chạy lại khi tracker hoạt động trở lại không; người trả lời là người
  chấp nhận bảng ước lượng.

Item đối chiếu lấy từ snapshot vẫn được giữ nguyên độ tin cậy của mẫu. Ở lần đọc thành công gần
nhất, snapshot đã bỏ mọi item không còn khớp bộ lọc (O2), và bảng có ghi ngày nên người đọc tự đánh
giá được độ cũ. Không có snapshot thì lần chạy thuộc trường hợp thứ ba của `ticket-adapters.md` như
hiện nay, chỉ ước lượng dựa vào repository và cách chia nhỏ công việc.

### Nhiều lần chạy cùng lúc

Trong phạm vi một lần chạy, quyết định 1 đã gom thành một lần đọc. Nếu hai lần chạy diễn ra trong
cùng một working tree, mỗi lần đọc snapshot lúc bắt đầu và thay cả file lúc kết thúc, qua file tạm
riêng. Lần đổi tên sau cùng được giữ. Cả hai kết quả đều phản ánh dữ liệu của tracker, cách nhau
không quá một ngày, nên không bên nào sai. Mỗi worktree giữ snapshot riêng, vì vậy N worktree bắt
đầu cùng lúc thì cả N đều phải đọc toàn bộ lần đầu: AC5 đạt trong một working tree, còn giữa các
worktree thì chỉ đạt sau lần đọc đầu tiên của từng worktree (O3). Không dùng khóa, vì khóa do một
lần chạy đã chết để lại sẽ chặn mọi lần chạy sau, còn tốn hơn là đọc thêm một lần.

### Tỉ lệ toàn dự án

Tỉ lệ toàn dự án ở bước kiểm tra số đo, `SKILL.md:97-100`, được tính từ chính tập đối chiếu nên
không phải đọc thêm. Bảng ước lượng ghi kích thước của tập và ngày đọc ngay bên cạnh.

### Các mục còn lại

- **API contract.** `N/A`: kit không có API. Contract thay đổi ở đây là cách viết Appendix B và C
  của bảng ước lượng, như đã nêu ở trên.
- **Lỗi và trường hợp biên.** Snapshot có cách ánh xạ field khác với lần chạy này thì bỏ qua và thay
  thế. Snapshot có header không parse được thì coi như chưa có. Đọc được issue nhưng không đọc được
  field của Project thì tính là đọc thất bại, theo `ticket-adapters.md:49-51`. Lỗi giữa chừng cũng
  tính là đọc thất bại, theo bước 3 ở trên.
- **Tương thích ngược.** Dự án chưa có snapshot vẫn chạy như lần đầu hiện nay, chỉ bớt các lần đọc
  lặp lại. Những bảng ước lượng đã viết là record nên không bị sửa.
- **Phát hành.** `N/A` ngoài release-please: một commit `feat:` trong `plugins/atk/`.
- **Rollback.** Revert commit. Snapshot còn lại trên các máy là file derived và đã được ignore. Xóa
  `<docs root>/derived/estimate/` thì tốn thêm một lần đọc toàn bộ, và nếu đang có sự cố thì mất
  luôn phần dự phòng.
- **Khả năng quan sát.** Trong run trace, dòng của bước 2 cho biết tập đến từ lần đọc toàn bộ, lần
  đọc phần thay đổi, lần đọc dở dang hay chỉ từ snapshot, ghi theo loại, đúng dạng sự kiện của
  `shared/run-trace.md`.
- **Bảo mật và quyền.** Snapshot chứa ticket key, title và label đã che, estimate và actual, đều là
  những gì người chạy skill vốn xem được trên tracker. Snapshot không bao giờ thay cho tracker đã từ
  chối người này (O8), không bao giờ được stage, và thư mục chứa nó được kiểm tra là nằm trong
  repository (O7). Nội dung lỗi của công cụ không được đưa vào bảng ước lượng hay snapshot, theo
  `ticket-adapters.md:69-75`.
- **Hiệu năng.** Lần đọc đầu tốn bằng một lần đọc cho từng item hiện nay. Các lần chạy sau tốn một
  lần đọc phần thay đổi, thường chỉ một trang, cộng một lần chỉ đọc key, lật hết tập đã lọc nhưng
  mỗi item chỉ lấy một field. Kết quả đo trên GitHub cho câu hỏi mở 1: lần đọc toàn bộ đầu tiên
  khoảng 19 trang, mỗi trang 100 item, thay vì 36 trang của cả Project; thay đổi trong hai ngày là
  136 item, tức hai trang.

### Các file phải sửa

- `plugins/atk/skills/estimate/SKILL.md`, bước 2 và `## Output`.
- `plugins/atk/skills/estimate/references/comparables-pool.md`, file mới.
- `plugins/atk/skills/estimate/references/estimate-template.md`, cách viết Appendix B và C.
- `plugins/atk/shared/artifact-paths.md`, dòng `estimate`, nhóm Derived và danh sách các loại
  derived không bao giờ được stage.
- `docs/artifact-lifecycle.md` và `docs/vi/artifact-lifecycle.md`, các loại derived và số lượng.
- `docs/codebase-summary.md` và `docs/vi/codebase-summary.md`, thêm một dòng cho reference mới;
  `tests/verify.sh` có kiểm tra dòng này.

## Câu hỏi mở

Không còn câu hỏi nào chưa trả lời, và cũng không còn ý phản biện nào để ngỏ ở mục Pre-review
objections.

### Đã trả lời

| Câu hỏi | Câu trả lời | Người trả lời | Ngày | Người chuyển lời |
|---------|-------------|---------------|------|------------------|
| 1. `ProjectV2.items(query:)` nhận những qualifier nào: trạng thái đóng, khoảng giá trị của number field, ngày cập nhật? Và khi sửa một number field của Project, thời điểm cập nhật của item trong Project có đổi còn của issue thì giữ nguyên không (O1)? Cần đo trên một Project có field actual time. Đề xuất: đo trong lúc triển khai; khi chưa xác nhận được thì trên GitHub mỗi lần chạy lật trang một lần rồi lọc trong phiên, như quyết định 2 đã nêu | "Đo đi, trên project của <redacted: client issue URL>, nhớ không được đề cập đến thông tin dự án". Lần chạy đã đo theo chỉ đạo này ngày 2026-11-03, chỉ dùng query đọc, trên GitHub Project khoảng 3.600 item của một dự án khách hàng. `is:closed`, `is:open`, `has:"<field name>"`, `<field-slug>:>0`, `updated:>` và `closed:>` đều lọc được, dùng riêng hay kết hợp; `"<field name>":>0` và qualifier lạ trả về rỗng mà không báo lỗi. Mọi item do `is:closed <field-slug>:>0` trả về đều đã đóng và có actual lớn hơn không. Mọi item do `updated:>` trả về đều có thời điểm của item trong Project sau mốc, trong đó 34 trên 100 item có thời điểm của chính issue trước mốc. Trong 100 item đã đóng và có actual, 20 item có actual được sửa sau thời điểm cập nhật của issue, không item nào có actual được sửa sau thời điểm của item trong Project | Lam Ngoc Khuong, phép đo do lần chạy thực hiện | 2026-11-03, đã trả lời | |
| 2. Mỗi working tree một snapshot đã đủ chưa, hay team cần một bản dùng chung? Đề xuất: mỗi working tree một bản, như quyết định 3 đã chọn; khi nào có team yêu cầu thì mới làm bản dùng chung | "Riêng" | Lam Ngoc Khuong | 2026-11-03, đã trả lời | |
| 3. Snapshot cũ quá một mức nào đó thì có nên thôi dùng làm dự phòng không? Đề xuất: không giới hạn, vì bảng ước lượng đã ghi ngày của snapshot và actual của item đã đóng hiếm khi đổi | "Không" | Lam Ngoc Khuong | 2026-11-03, đã trả lời | |
| R1, yêu cầu review do Lam Ngoc Khuong nêu trong phiên ngày 2026-11-03: vì sao khi đọc lại phải dựa vào ngày đổi cách làm việc? Lần chạy đề xuất bỏ mốc ngày khỏi quyết định 2, vì mốc này chỉ giới hạn độ tin cậy của mẫu lúc đối chiếu, phần lớn dự án không ghi ngày, và nhờ snapshot thì chỉ phải đọc toàn bộ một lần; vẫn giữ bộ lọc của tracker theo item đã đóng và có actual, và vẫn chỉ lấy field cần dùng. Người phụ trách: Tech Lead | "Ok sửa đi": bỏ mốc ngày | Lam Ngoc Khuong | 2026-11-03, đã trả lời | |

## Pre-review objections

Mỗi vai trò có một agent đọc bản nháp và nêu ý phản biện. Đây là góc nhìn mô phỏng, không phải
review và cũng không phải phê duyệt.

| ID | Vai trò | Mục | Ý phản biện | Trả lời |
|----|-----|-----|-----------|---------|
| O1 | TL | Quyết định 3; Hiệu năng | Trên GitHub, khi câu hỏi mở 1 chưa có lời giải thì chưa thể đọc riêng phần thay đổi, nên lần chạy nào cũng đọc toàn bộ. Vậy mà 3B được chấm đạt AC1 đến AC6 và phần Hiệu năng hứa chỉ một trang. Ngoài ra, sửa field của Project có thể không làm đổi thời điểm cập nhật của issue, nên actual đã sửa sẽ không bao giờ được đọc lại | Đã sửa: trên GitHub, 3B chỉ đạt AC3 khi câu hỏi mở 1 đã đóng; bước 2 nêu rõ `updated` cho từng tracker, trên GitHub là của item trong Project; phần Hiệu năng ghi chi phí trên GitHub; câu hỏi mở 1 đo cả thời điểm cập nhật |
| O2 | TL, Security | Đọc tracker ở bước 2 | Khi gộp chỉ có thêm hoặc thay dòng. Item bị mở lại, bị xóa actual, bị xóa hẳn, chuyển thành riêng tư hay chuyển đi nơi khác vẫn nằm trong snapshot, và về sau vẫn được dẫn làm item đối chiếu dù tracker không còn giữ, kể cả những actual chép lại đã bị xóa sau bước kiểm tra số đo | Đã sửa: khi đọc phần thay đổi thì lấy mọi item được cập nhật, bất kể trạng thái, cùng key của tập hiện khớp bộ lọc, rồi bỏ những item không còn trong đó; phần chấm điểm 3B và đoạn về dự phòng đều nói rõ |
| O3 | TL | Nhiều lần chạy cùng lúc; Mô hình dữ liệu | AC5 được ghi là đạt trọn vẹn, nhưng các lần chạy bắt đầu cùng lúc ở những worktree khác nhau đều phải đọc toàn bộ lần đầu. File tạm lại có tên cố định, nên một lần chạy có thể đổi tên đúng file mà lần chạy kia đang ghi dở | Đã sửa: tên file tạm có `<run-id>` của lần chạy; 3B chỉ đạt AC5 một phần, và mục đó nói rõ là phần nào |
| O4 | TL | Mô hình dữ liệu | Đường dẫn snapshot cố định và gắn với một tracker, nên project dùng hai tracker sẽ ghi đè snapshot qua lại, mất phần dự phòng của tracker đầu. `docs/` cũng bị viết cứng thay vì dùng docs root | Đã sửa: mỗi cặp tracker và project một file, trong `<docs root>/derived/estimate/`, là loại artifact cấp project |
| O5 | TL | Đọc tracker ở bước 2; sơ đồ | Đọc nhiều trang mà lỗi giữa chừng thì chưa được xếp là thành công hay thất bại. Nếu ghi như thành công thì snapshot nhận là đã đọc đủ, và các lần đọc phần thay đổi sau này không bao giờ lấy những item còn thiếu | Đã sửa: chỉ khi lấy đủ mọi trang mới là đọc thành công; lần đọc dở dang không ghi gì vào snapshot, chỉ dùng cho lần chạy này và được ghi `partial read` trên bảng ước lượng |
| O6 | Security | Mô hình dữ liệu | Title của ticket được lưu nguyên văn, trong khi progress log và trace đều che giá trị bí mật, dữ liệu của người thật và host nội bộ theo quy tắc 9 | Đã sửa: `title` và `labels` được che theo quy tắc 9 và danh sách của test-run trước khi ghi |
| O7 | Security | Ignore file | Trace có ba bước bảo đảm file nằm trong repository, ở đây chỉ nêu hai, thiếu bước kiểm tra đường dẫn thật. Nếu `docs/derived` là liên kết trỏ ra ngoài repository thì snapshot sẽ bị ghi ra đó. File tạm cũng chưa hề được đối chiếu với quy tắc ignore | Đã sửa: nêu đủ ba bước, và `git check-ignore` chạy cả trên đường dẫn file tạm |
| O8 | Security | Dự phòng | Loại lỗi nào cũng dùng dữ liệu dự phòng, nên người đã bị thu hồi quyền vẫn đọc tiếp được board qua snapshot, rồi dữ liệu đó vào một bảng ước lượng được commit | Đã sửa: chỉ dùng dự phòng khi không kết nối được host hoặc quá thời gian; forbidden, not found và đăng nhập hết hạn thì không dùng snapshot |
| O9 | Security | Mô hình dữ liệu; Đọc tracker ở bước 2 | Title là văn bản không đáng tin, lại nằm trong file phân tách bằng tab mà không có quy tắc escape. Một tab hay ký tự xuống dòng trong title của issue công khai có thể giả thành một actual hoặc một dòng header, và title đã lưu còn đi vào các phiên sau | Đã sửa: ký tự điều khiển trong `title` và `labels` đổi thành khoảng trắng, chỉ những dòng trước item đầu tiên là header, và quy tắc 8 được nêu cho mọi title đọc vào |

Đã chạy hai agent, đều là `atk:read-only-reviewer`, tối đa hai agent cùng lúc, không chỉ định model
vì profile không có dòng `Review agent model`. Một agent đóng vai Tech Lead, vai trò duy nhất phải
ký; agent còn lại đọc theo góc nhìn bảo mật, vì snapshot là một nơi mới lưu nội dung tracker trên
đĩa. Không có agent cho BrSE/BA, QA hay SRE vì profile không ghi ai giữ các vai trò đó. Không ý phản
biện nào bị loại vì thiếu căn cứ. Hai agent trả về mười ý; O2 gộp hai ý, mỗi agent một ý, về cùng
một lỗi.

ADR: `docs/adr/0013-estimate-reads-comparables-once-and-keeps-a-snapshot.md`
