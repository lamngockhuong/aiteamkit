# Vòng đời artifact

Skill nào trong kit có ghi file thì đều ghi Markdown vào repo của bạn, trừ một ngoại lệ nêu ở dưới.
Riêng `atk:help` không ghi gì ngoài run trace, vì nó trả lời ngay trong phiên. Tuần đầu dùng `atk`,
team nào cũng hỏi hai câu: có phải commit hết không, và sau này có được xóa bớt không. Tài liệu này
trả lời cả hai và nói rõ mỗi lựa chọn mất gì, để team tự quyết chứ không phải đoán.

Đường dẫn của từng artifact nằm ở
[plugins/atk/shared/artifact-paths.md](../../plugins/atk/shared/artifact-paths.md); nếu hai bên nói
khác nhau thì theo file đó. Ở đây chỉ bàn chuyện sau khi công việc đã merge, các file nó để lại sẽ
ra sao.

## Ba câu hỏi để xếp nhóm một artifact

Muốn biết một tài liệu thuộc nhóm nào thì đừng nhìn vào chủ đề của nó. Hãy hỏi nó có phải bản duy
nhất không, và có nói về hiện trạng không.

```mermaid
flowchart TB
    Q1{"Bản gốc có nằm ở chỗ khác,<br/>hoặc chạy lại skill<br/>là có lại không?"}
    Q2{"Tên file có mã ticket,<br/>ngày, sprint hay số phiên bản không?"}
    D["Dẫn xuất<br/><small>docs/derived/</small>"]
    R["Record<br/><small>docs/records/</small>"]
    F["Tham chiếu<br/><small>cấp đầu của docs/</small>"]

    Q1 -->|Có| D
    Q1 -->|Không| Q2
    Q2 -->|Có, nó mô tả một thời điểm| R
    Q2 -->|Không, nó mô tả hệ thống| F
```

## Ba nhóm

| Nhóm | Gồm những gì | Commit | Sửa về sau | Xóa về sau |
|------|--------------|--------|------------|------------|
| Tham chiếu | `docs/api/`, `docs/database/`, `docs/features/`, `docs/screens/`, `docs/qa/`, `docs/security/`, `docs/standards/` và `docs/conventions.md`, các tài liệu onboarding, `docs/runbooks/`, `.atk/profile.md`, `.atk/overrides/` | Có, trừ dự án kiểu `workspace`: gốc dự án không thuộc repository nào nên git không theo dõi các file này | Lúc nào cũng được, sửa tại chỗ | Không. Chỉ nơi này nói hệ thống hôm nay làm gì, hoặc, với `Contract: first`, đã thống nhất sẽ làm gì |
| Record | mọi thứ trong `docs/records/`, cộng `docs/adr/` | Có | Không. Viết bản mới thay thế chứ không sửa. Thiết kế và ADR đi kèm được sửa tại chỗ cho tới khi `APPROVED`; tài liệu yêu cầu cũng vậy khi `atk:intake --decide` ghi câu trả lời; kế hoạch đã `APPROVED` được sửa tại chỗ cho tới khi có phase bắt đầu. Record của một lần chạy test chỉ được đổi `status`, các ô `Ticket` và phần che dữ liệu có ghi lại, ngoài ra không gì khác | Chỉ khi có người đứng ra quyết định, không bao giờ xóa hàng loạt theo quy tắc |
| Dẫn xuất | mọi thứ trong `docs/derived/` | Tùy team, trừ sáu thứ không bao giờ được stage: progress log, run trace, trang giải thích tài liệu của `atk:catchup` trong `docs/derived/catchup/documents/`, snapshot việc tương tự của `atk:estimate` trong `docs/derived/estimate/`, báo cáo kiểm tra trước bàn giao của `atk:security` trong `docs/derived/security/delivery/`, và media của một lần chạy trong `docs/derived/<skill>/<run-id>/media/` | Chạy lại skill | Được, cứ xóa thoải mái, trừ hai thứ. Xóa progress log chưa xong thì mất phần đã loại trừ được. Xóa snapshot việc tương tự thì lần ước lượng sau phải đọc lại toàn bộ tracker, và khi tracker sập thì không còn gì để dùng thay. Riêng báo cáo kiểm tra trước bàn giao thì phải xóa trước khi bàn giao bằng cách copy hay nén thư mục |

## Ba file không thuộc nhóm nào

`atk:convention` có thể soạn `CONTRIBUTING.md`, template pull request và `CODEOWNERS`, và chỉ soạn
file nào bạn chọn. Đây không phải artifact của kit nên không xếp vào nhóm nào ở trên. Chúng là file
cộng tác của chính dự án, giống như file cấu hình linter: code host đọc chúng, người chưa từng cài
`atk` vẫn phải theo, và một trong ba file không phải Markdown.

Trên thực tế thì rất gọn. **Luôn commit chúng.** Team muốn sửa lúc nào thì sửa, ngay tại chỗ, bằng
tay hoặc chạy lại skill đã soạn ra. Xóa file nào thì mất phần việc mà host đang làm giúp nhờ file
đó: không có template thì reviewer chỉ còn thấy diff, không có `CODEOWNERS` thì review không còn tự
chuyển tới đúng người.

## Record nêu một lỗ hổng chưa vá

Record bảo mật do `atk:security` viết cũng như mọi record khác, đã commit thì không bao giờ sửa. Chỉ
khác một điểm: khi các finding trong đó chưa được sửa, ai đọc cũng biết hệ thống đang yếu ở đâu. Vì
vậy hãy commit ở nơi chỉ những người được phép biết mới đọc được. Nếu khách hàng hoặc công chúng đọc
được repository, có thể phải đưa record sang một repository riêng tư hoặc tracker riêng tư của team;
skill sẽ hỏi người duyệt trước khi commit, không phải sau. Khi mọi finding đã được sửa hoặc được
chấp nhận, nó lại là một record bình thường.

## Xóa mỗi nhóm thì mất gì

**Tham chiếu.** Không còn chỗ nào trả lời "endpoint này hôm nay làm gì", cả team lại phải đọc code
để biết. Tài liệu tham chiếu được viết ra chính là để khỏi tốn công đó. Trong repo không có gì khác
nói thay được, và cũng vì vậy, một dòng cũ trong nhóm này là sai chứ không chỉ là lỗi thời.

**Record.** Không còn chỗ nào trả lời "vì sao lại làm như thế này". Code không nói điều đó, còn tài
liệu tham chiếu không có chỗ cho phương án đã bị loại. Rồi câu hỏi sẽ quay lại trong những tình
huống rất cụ thể: người mới đề xuất đúng cách làm mà một thiết kế cũ đã loại, vì lý do gì thì giờ
không ai nói được; khách hàng hỏi bản 1.4.2 có những gì; bên kiểm toán đòi postmortem và các hành
động khắc phục; người bàn giao đã nghỉ sáu tháng trước, chỉ còn lại file bàn giao; một nhánh không
ai nhớ mình đã mở, hóa ra từ một yêu cầu của khách, và chỉ bản đề xuất điều phối đã chạy nó mới cho
biết là yêu cầu nào.

**Dẫn xuất.** Không mất gì, trừ progress log, run trace, snapshot việc tương tự, báo cáo kiểm tra
trước bàn giao và media của một lần chạy, nói ở dưới. Record triển khai và record chuyển giao đều là
bản sao của nội dung trên pull request; record phản hồi là bản sao của nội dung đã gửi lên repo của
kit. Bản tóm tắt của `atk:catchup` thì chạy lại là có. Báo cáo review cũng vậy: chạy lại
`atk:review`, hoặc `atk:plan --review` nếu thứ được review là một kế hoạch, hoặc `atk:qa --review`
nếu là một file test case, hoặc `atk:intake --review` nếu là một tài liệu yêu cầu. Báo cáo lỗi thiết
lập thì chạy lại `atk:onboard` trên repository ở trạng thái lúc đó. Triage report và run log của
`atk:run-cases` thì đã được run record dựa trên chúng dẫn nguồn và tóm tắt. Nhưng điều cuối này chỉ
đúng khi đã có record. Có ba trường hợp không có: chạy thử, chạy trên harness không tự động hóa được
client cần dùng (trình duyệt hay thiết bị), hoặc lần chạy không viết record. Lúc đó triage report là
bản duy nhất ghi phạm vi đã thống nhất, còn run log là danh sách duy nhất những gì lần chạy có thể
đã để lại trên môi trường, nên hãy giữ cả hai cho tới khi có người xử lý xong. Ảnh chụp trong thư
mục `evidence/` thì chờ người khởi động lần chạy xác nhận; trong lúc chờ, đó là bản duy nhất và
không bao giờ được commit. Các lần review nói trên, nếu chạy không kèm `--comment`, không đăng gì
lên pull request, nên trước khi chạy lại, báo cáo là bản viết duy nhất. Đó là lý do để giữ thư mục,
không phải lý do để sợ xóa. Loại thứ chín là progress log mà `atk:fix`, `atk:verify`,
`atk:implement` và `atk:orchestrate` ghi dần trong lúc chạy, cùng các file kết quả job mà
`atk:orchestrate` giữ ở cùng đường dẫn trong worktree của từng job rồi chép về cạnh log của mình.
Xóa log này thì mất phần đã loại trừ được, lần chạy sau phải làm lại từ đầu; với `atk:orchestrate`
còn mất luôn ghi chép job nào của phần việc nào đã làm tới đâu. Loại thứ mười là run trace mà mọi
skill để lại trong `docs/derived/traces/<skill>/`, trừ khi profile ghi `Run trace: off`. Run trace
không bao giờ được stage, chỉ bị dọn về hai mươi bản cho mỗi skill khi `atk:tailor --feedback
--runs` đề nghị và có người đồng ý, và chỉ được đọc để cải thiện skill. Xóa một trace thì mất phần
bằng chứng ấy, không ảnh hưởng gì tới các bước sau. Loại thứ mười một là trang mà `atk:catchup` viết
ở chế độ tài liệu, trong `docs/derived/catchup/documents/`. Đây là trang tạm, thư mục có file ignore
riêng để git không theo dõi, và không bao giờ được đề nghị commit. Không lần chạy nào về sau đọc nó,
vì `atk:fix --findings` chỉ đi qua trang mà lời gọi `atk:catchup` của chính nó trả về trong cùng
phiên. Xóa một trang thì chỉ tốn công chạy lại skill. Loại thứ mười hai là snapshot việc tương tự mà
`atk:estimate` giữ trong `docs/derived/estimate/`, mỗi tracker và dự án một file; thư mục cũng có
file ignore riêng và snapshot không bao giờ được stage. Lần chạy sau của `atk:estimate` đọc snapshot
rồi chỉ cập nhật phần đã đổi, và dùng nó thay tracker khi tracker sập. Xóa đi thì lần chạy đó phải
đọc lại toàn bộ tracker, và khi tracker sập thì không còn gì để dùng thay. Loại thứ mười ba là báo
cáo mà `atk:security --delivery` viết trong `docs/derived/security/delivery/`, cùng file chi tiết
của phần quét lịch sử nằm cạnh. Thư mục có file ignore riêng, trước khi ghi phải xác nhận bằng `git
check-ignore -q`, và không lần chạy nào về sau đọc lại. Xóa đi thì phải hỏi lại chủ repo những câu
đã trả lời. Nhưng trước khi bàn giao repo bằng cách copy hay nén thư mục làm việc thì phải xóa, nếu
không báo cáo sẽ đi theo bản copy. Loại thứ mười bốn là thư mục media của một lần chạy trong
`docs/derived/<skill>/<run-id>/media/`, gồm bản quay, output thô và các script đã tạo ra chúng. Thư
mục có file ignore riêng, trước khi ghi từng file phải xác nhận bằng `git check-ignore -q`, và không
lần chạy nào về sau đọc lại. Xóa đi thì mất bản quay và các script QA dùng để chạy lại, còn những
dòng cần cho báo cáo đã được chép vào báo cáo khi lần chạy kết thúc. Giống báo cáo kiểm tra trước
bàn giao, thư mục này phải xóa trước khi bàn giao repo bằng cách copy hay nén, vì output thô và bản
quay trong đó chưa từng được che. Trong mười bốn loại này, mười hai skill có đọc lại năm loại:
progress log, run log của `atk:run-cases`, báo cáo review, run trace và snapshot việc tương tự. Bốn
skill có ghi progress log thì trước khi bắt đầu, mỗi skill đọc log chưa xong mới nhất của mình và đề
nghị chạy tiếp; nếu nhánh hoặc commit khởi đầu của log không còn khớp thì hỏi người dùng trước.
`atk:run-cases` đọc run log của lần chạy trước trên cùng file test case, để đề nghị chạy những case
lần đó đã hoãn và nêu dữ liệu đã tạo mà chưa có record nào ghi lại. Nếu lần đó có viết record thì
record đã liệt kê đủ, và người chạy tự nêu các case qua `--only`. Năm skill khác đọc báo cáo review.
`atk:review` chạy lần thứ hai trên cùng một đối tượng thì đọc báo cáo mới nhất của đối tượng đó để
giữ nguyên mã của các finding, cùng với bản tóm tắt mới nhất mà một lần chạy `--comment` trước đã
đăng trên cùng pull request; không có cả hai thì đánh số lại từ 1 và nói rõ điều đó. `atk:plan
--review` đọc báo cáo mới nhất của cùng kế hoạch, cũng để giữ mã, và để phân biệt kết quả mà tác giả
đã xem và từ chối sửa với kết quả mới phát sinh do các commit trong tuần qua. `atk:qa --review` đọc
báo cáo mới nhất của cùng file test case, cũng để giữ mã; `atk:intake --review` cũng làm vậy với báo
cáo của cùng tài liệu yêu cầu. `atk:convention` đọc mục `Convention gaps` trong báo cáo, nhờ đó quy
tắc mà lần review thấy cần có mới tới được file ghi quy tắc. `atk:fix`, một trong bốn skill đầu, còn
đọc báo cáo review được đưa vào qua `--findings`, để cùng tác giả đi qua từng finding. Còn
`atk:tailor --feedback --runs` đọc các run trace của một skill để đếm những gì lặp lại giữa các lần
chạy. Trong lúc đọc nó không xóa trace nào; đọc xong mới đề nghị xóa những trace cũ nhất, vượt quá
con số hai mươi. Xóa báo cáo review thì lần review sau mất bộ mã finding, trừ khi một lần chạy
`--comment` đã đăng chúng lên pull request; mất các quy ước còn thiếu đáng lẽ được chuyển tiếp; và
với một review chưa từng đăng thì `atk:fix --findings` không còn gì để đi qua. Chuỗi skill thì không
đứt bước nào.

## Đừng trông vào lịch sử git

Xóa file khỏi working tree rồi trông vào `git log` để lấy lại nghe thì an toàn, nhưng không phải.
Muốn tìm lại, phải biết là từng có file như vậy và đoán đúng tên nó. Người mới vào tháng trước tìm
khắp cây thư mục, không thấy gì, rồi kết luận là chưa ai từng nghĩ tới câu hỏi đó.

Dễ thấy nhất là ADR. Số ADR không bao giờ dùng lại, nên dãy số bị hụt một số nghĩa là có một quyết
định đã biến mất, không để lại dòng nào cho biết từng quyết điều gì.

## Thư mục duy nhất có thể để ngoài git

Trong cả cây thư mục, kit chỉ cho phép dự án để `docs/derived/` ngoài git. Thêm một dòng vào
`.gitignore` là các bản sao thôi chất đống. Chuỗi skill không đứt chỗ nào, vì mọi bản gốc vẫn nằm
trên pull request hoặc chỉ cần một lệnh là có lại. Dự án có commit thư mục này thì vẫn phải để sáu
thứ ở ngoài: progress log, run trace, trang giải thích tài liệu của `atk:catchup`, snapshot việc tương tự
của `atk:estimate`, báo cáo kiểm tra trước bàn giao của `atk:security` và thư mục media của một lần
chạy. Progress log là trạng thái làm việc của một người. Run trace kể lại một lần chạy. Trang
chế độ tài liệu chỉ là bản giải thích tạm. Snapshot là bản chép tracker của riêng một working tree,
commit lên thì đồng đội sẽ tưởng là mới nhất. Báo cáo bàn giao liệt kê những gì sẽ lộ ra cho khách.
Media là output chưa ai che. Dự án làm gì thì làm, cả sáu đều được giữ ngoài git.

Đừng thêm `docs/records/` vào dòng đó, vì hai lý do không liên quan gì tới dung lượng đĩa:

- **Artifact chưa commit thì không ai duyệt được.** Artifact nào cũng có `status` và một người duyệt
  không phải tác giả. Tài liệu yêu cầu ghi `IN REVIEW` mà chỉ nằm trên máy một người thì đâu có đang
  được duyệt; không ai khác nhìn thấy nó.
- **Skill đọc record ngay trong lúc đang làm việc.** `atk:qa` truy vết từng test case về tiêu chí
  nghiệm thu trong tài liệu yêu cầu, `atk:breakdown` đọc thiết kế, còn `atk:review` đối chiếu thay
  đổi với cả hai. Quy tắc giấu cả thư mục thì không phân biệt được tài liệu của sprint này với tài
  liệu ba năm trước.

## Thay thế một record mà không xóa

Record đã có bản thay thế thì giữ nguyên nội dung và chuyển sang `status: SUPERSEDED`, kèm link tới
bản mới, và bản mới có link ngược lại. Nội dung vẫn đúng với thời điểm nó mô tả, chỉ là không còn
được coi là bản hiện hành. Làm vậy để tránh cảnh hai file đọc vào đều tưởng là đang có hiệu lực, và
chỉ tốn hai cái link.

Dùng cách này khi thiết kế thứ hai làm lại phần mà thiết kế đầu đã bàn, hoặc khi tài liệu yêu cầu
được viết lại sau khi thương lượng lại phạm vi. `atk:intake --decide` cũng làm như vậy khi tài liệu
yêu cầu đã `APPROVED` rồi mới có câu trả lời về một kịch bản quan sát được. Khi có người nói "file
này cũ rồi", hãy làm như vậy thay vì xóa, vì về sau vẫn trả lời được câu "chuyện này đã từng được
cân nhắc chưa".

## Ba chính sách để team chọn

| Chính sách | Dành cho | Phải đánh đổi |
|------------|----------|---------------|
| Commit hết | Mặc định. Team có khách hàng, có kiểm toán, có người ra vào, hoặc có bất kỳ ai sẽ đọc repo mà không dự cuộc trao đổi ban đầu | Không mất gì, chỉ là cây docs lớn hơn |
| Commit hết trừ `docs/derived/` | Team đã có lịch sử review và triển khai trên pull request, không muốn thêm bản sao thứ hai trong repo | Mất bản sao tại chỗ. Muốn đọc thì mở pull request |
| Dọn record theo từng trường hợp | Repo đủ lâu năm để có record thật sự hết giá trị, ví dụ thiết kế của một module không còn tồn tại | Phải có người quyết định từng file. Đây không phải việc chạy theo lịch |

Cách thứ ba là một quyết định, không phải chính sách có thể tự động hóa. Một quy tắc xóa mọi record
quá một năm không phân biệt được thiết kế đã hết giá trị với bản postmortem giải thích vì sao có một
cảnh báo. Thư mục nào đã phình to tới mức khó chịu thì hãy chia theo năm trước đã, rồi mới tính
chuyện bỏ bớt.

## Những gì vẫn giữ nguyên

Dự án đang để các tài liệu này ở chỗ khác thì cứ để ở đó. Bố cục trên là mặc định của kit cho một
cây thư mục còn trống, không bắt dự án đã ghi vào `docs/design/` suốt một năm phải chuyển đổi. Tách
đôi một thư mục còn tệ hơn giữ nguyên bố cục nào trong hai, và `atk` luôn đọc bố cục của chính dự án
trước.
