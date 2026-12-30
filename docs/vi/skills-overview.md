# Tổng quan các skill

Bộ kit có hai mươi lăm skill, đi theo trọn vòng đời dự án của một team. Mỗi mục dưới đây cho biết
skill tạo ra kết quả gì, khi nào nên dùng và khi nào không nên.

Nên đọc trang này trước khi đưa bộ kit vào dùng. Skill nào cũng chạy độc lập được, nên team có thể
bắt đầu với đúng một skill.

`atkx`, plugin đi cùng `atk`, có thêm ba skill không thuộc giai đoạn nào là `atkx:skill-eval`,
`atkx:doc-audit` và `atkx:request-audit`. Phần giới thiệu ba skill này nằm sau skill cuối cùng của `atk`.

## Vị trí trong vòng đời

```mermaid
flowchart TD
    subgraph L0["0. Thiết lập"]
        direction LR
        I["init"] --> T["tailor"]
    end
    subgraph L1["1-2. Yêu cầu và ước lượng"]
        direction LR
        IN["intake"] --> C["catchup"] --> E["estimate"]
    end
    subgraph L2["3-4. Thiết kế, chia việc, xếp thứ tự"]
        direction LR
        D["design-doc"] --> SP["spec"] --> B["breakdown"] --> CV["convention"] --> P["plan"]
    end
    subgraph L3["5-6. Viết code và kiểm thử"]
        direction LR
        IM["implement"] --> V["verify"] --> R["review"] --> Q["qa"] --> RC["run-cases"]
        R -.->|Có finding phải sửa| IM
    end
    subgraph L4["7-8. Phát hành, vận hành, rút kinh nghiệm"]
        direction LR
        RL["release"] --> IC["incident"] --> RT["retro"]
    end
    L0 --> L1 --> L2 --> L3 --> L4
    L4 -.-> NC["Chu kỳ sau<br/><small>bắt đầu lại từ intake</small>"]
```

Có bốn skill chạy theo sự kiện chứ không theo giai đoạn: `fix` khi có người báo lỗi, bất kể lúc nào;
`security` theo lịch định kỳ, hoặc trước hay sau một bản phát hành; `onboard` khi có người mới vào;
`handover` khi có người rời team hoặc khi một giai đoạn kết thúc. Còn `help` để trả lời câu hỏi: nó
đọc trạng thái dự án rồi cho biết nên chạy skill nào trong số còn lại. `orchestrate` đưa nhiều phần
việc đi qua các giai đoạn cùng lúc, bằng cách chạy các skill khác thành từng job.

Mỗi dự án chỉ cần chạy `atk:init` một lần. Skill này tạo file `.atk/profile.md`, ghi cách dự án
test, build và chia tầng, để các skill động tới code đọc theo. Thiếu file đó, `atk:implement`,
`atk:fix` và `atk:verify` sẽ dừng; `atk:plan` vẫn chạy tiếp nhưng ghi rõ trong artifact phần nào là
suy đoán. Các skill còn lại không có profile vẫn chạy được.

---

## `atk:help`

**Kết quả.** Không có file nào, chỉ có câu trả lời ngay trong phiên: nên chạy skill nào tiếp theo và
gõ lệnh gì, căn cứ vào đâu trong dự án, skill đó cần chuẩn bị gì trước và ai duyệt kết quả của nó.
Câu trả lời cũng liệt kê mọi artifact đang chờ một người cụ thể: người duyệt, hoặc tác giả nếu đó là
bản thiết kế còn nháp.

**Dùng khi.** Bạn không biết skill nào hợp với việc của mình, muốn biết dự án đang chờ gì và bước
tiếp theo là gì, hoặc muốn tìm hiểu một skill trước khi chạy. `/atk:help <skill>` giải thích một
skill; còn nếu bạn hỏi bằng một câu, nó sẽ chỉ ra một skill hợp với tình huống đó. Nếu không skill
`atk` nào lo được mà `atkx` có, câu trả lời nêu skill của `atkx`, kèm lệnh cài khi máy chưa cài.

**Không dùng khi.** Bạn đã biết mình cần làm gì. "Giúp tôi sửa bug này" là việc của `atk:fix`. Thành
viên mới bắt đầu vào dự án thì dùng `atk:onboard`, skill viết sẵn tài liệu để họ làm theo.

**Nguyên tắc cốt lõi.** Skill dựa vào trạng thái phê duyệt chứ không chỉ xem có những file nào. Tài
liệu yêu cầu còn ở `IN REVIEW` thì chưa thể dùng để thiết kế, nên câu trả lời sẽ là đang chờ ai
duyệt chứ không phải chạy skill gì tiếp. Nó đọc thẳng các skill của bộ kit lúc chạy nên không bao
giờ gợi ý theo một bản sao đã cũ. Nó cũng không bao giờ tự chạy skill mình gợi ý: chạy hay không là
do người hỏi quyết định.

---

## `atk:orchestrate`

**Kết quả.** Một record đề xuất tại `docs/records/orchestration/<YYMMDD-HHMM>-<ticket>-<slug>.md`. Với mỗi
phần việc, record ghi nó đang ở bước nào và còn cần chuỗi job `atk` nào, mỗi job kèm agent, cách
chạy và người trả lời câu hỏi. Khi đề xuất được duyệt thì đến lượt các job: mỗi phần việc chạy trong
worktree và nhánh riêng, artifact ở đúng trạng thái mà skill tạo ra nó đặt cho, còn code dừng ở một
commit cục bộ kèm báo cáo `atk:review`. Trạng thái của lần chạy lưu trong
`docs/derived/orchestrate/`, không bao giờ được đưa vào git.

**Dùng khi.** Có một hay nhiều phần việc cần đi qua bộ kit, chẳng hạn vừa có yêu cầu mới của khách,
vừa có thiết kế đã duyệt và một bản plan sẵn sàng, và bạn muốn một đầu mối điều phối thay vì tự tay
chạy từng skill. Bản chia task đã xác nhận người phụ trách cũng dùng được: mỗi task thành một phần
việc. `--concurrency <n>` giới hạn số phần việc chạy cùng lúc, `--sequential` chạy lần lượt từng
job, còn `--resume` liệt kê các lần chạy dừng giữa chừng để bạn chọn một lần chạy tiếp.

Trước khi hỏi, job ghi câu hỏi vào file kết quả. Nhờ vậy, một câu hỏi viết bằng văn bản thường trong
pane vẫn đến được bạn, không bị ghi nhầm thành job hỏng. Bạn có thể gõ trong pane của job: khi ô nhập
còn chữ, bên điều phối không gửi, không xóa gì ở đó và báo cho bạn biết là pane nào. Nếu không đọc được
ô nhập của một agent, bản đề xuất nói rõ điều đó, và bạn trả lời câu hỏi của agent ngay trong pane của nó.

Trong lúc các job chạy trong pane, bạn vẫn nói chuyện được với bên điều phối, miễn là harness của nó báo
khi một lệnh chạy nền kết thúc. Khi đó bên điều phối chờ ở nền, và job nào dừng lại để hỏi thì câu hỏi
tự đến với bạn, không cần bạn nhắc. Nếu harness không báo được, hoặc khi chạy với `--unattended`, bên
điều phối chờ ngay trong lượt của mình. Bản đề xuất ghi rõ lần chạy này chờ theo cách nào.

Worktree mới tạo chưa có package nào được cài. Vì vậy, với phần việc có viết code, bên điều phối cài sẵn
bằng lệnh `Setup` trong profile trước khi job code đầu tiên bắt đầu. Bản đề xuất ghi rõ đó là lệnh gì,
chạy cho những phần việc nào và có thể đụng tới gì, để bạn duyệt cùng lúc. Nếu cài xong mà cấu hình git
hoặc lockfile bị đổi, bạn được hỏi trước khi job nào chạy; phần nào cài hỏng thì chỉ phần đó dừng. Nếu
không muốn hai job cùng lúc chạy trọn bộ test, bạn chỉ định một lệnh xếp lượt cho các lệnh nặng; không
có thì bản đề xuất nói rõ là các lệnh nặng không chờ nhau.

`--unattended` cho phép làm tiếp khi không có ai ngồi đó trả lời. Chỉ một danh sách gate (điểm dừng
chờ người quyết định) ngắn và cố định được tạm cho qua: chọn phương án trong bản nháp thiết kế hoặc
plan mà không làm thay đổi story hay tiêu chí nào; xác nhận plan cỡ vừa của một job sửa lỗi; chờ
duyệt một bản nháp, và chỉ được làm tiếp thêm đúng một tầng artifact trên bản nháp đó. Điều kiện là
mọi agent chỉ đọc, mỗi agent đại diện cho một vai trò có quyền quyết ở gate đó và không được cho
biết trước điều gì, đều chọn đúng phương án mà skill của job đề xuất; với gate chờ duyệt bản nháp
thì phương án cố định là cứ làm tiếp theo bản nháp như đang viết. Câu hỏi vẫn để mở trong artifact,
ghi tên người có quyền quyết. Mọi gate gặp trong lần chạy, dù tạm cho qua hay gác lại, đều được ghi
vào một hàng đợi quyết định, và `--resume` hỏi hàng đợi này trước tiên: mục tạm cho qua thì người có
quyền chấp nhận hoặc từ chối, mục gác lại thì người đó trả lời, còn mục mà người đó không thể trả
lời thì người duyệt lần chạy đóng lại. Chế độ này không bao giờ trả lời thay ở một gate, không bao
giờ duyệt artifact, không bao giờ vượt qua bước xin phép trước khi đưa gì ra ngoài repo, và mỗi lần
chạy chỉ tạm cho qua tối đa tám gate. Gặp gate khác, chuỗi job dừng chờ như bình thường. Mục nào bị
từ chối thì phần việc dựa trên nó được làm lại từ commit gốc của mục đó, theo phương án người đó
chọn.

**Không dùng khi.** Chỉ có một phần việc và bạn muốn biết bước tiếp theo: dùng `atk:help`. Muốn chia
epic thành các task có người phụ trách: dùng `atk:breakdown`. Công việc không có artifact của team
cũng không có người duyệt thì nằm ngoài bộ kit này. Dự án trải trên nhiều repo thì hiện skill còn từ
chối.

**Nguyên tắc cốt lõi.** Đề xuất trước, chạy sau; chuyển lời chứ không trả lời thay. Mọi câu hỏi
phỏng vấn, lời xin duyệt và xác nhận plan mà job gặp phải đều được chuyển nguyên văn đến đúng người
được nêu tên. Artifact nào cũng phải chờ người duyệt của mình rồi job sau mới được dựa vào, và không
có gì ra khỏi repo cục bộ. Máy có công cụ chia màn hình terminal thì job chạy bằng agent trong từng
pane; không có thì chạy bằng subagent của harness; không có cả hai thì chạy lần lượt ngay trong
phiên, nên không team nào bị kẹt vì thiếu công cụ. Lời xin quyền của chính CLI chạy agent không phải
là gate: bạn trả lời ngay trong pane của job đó, bên điều phối không bao giờ trả lời hộ. Khi kết
thúc, working tree của bạn trở về nhánh ban đầu. Trước đó, bạn được hỏi lần lượt từng nhánh xem có
chạy `atk:verify` không; nhánh nào sửa lỗi có triệu chứng thấy được khi chạy thì `--baseline` được
chọn sẵn.

---

## `atk:init`

**Kết quả.** File `.atk/profile.md` trong dự án, ghi: hình thái của dự án, kèm bảng các repo thành
viên nếu dự án trải trên nhiều repo; lệnh test, build và lint của từng app; cách chia tầng, mỗi tầng
kèm tài liệu chuẩn và module mẫu; các thư mục docs; tracker và nơi đặt spec; ai duyệt cái gì; cách
khởi động ứng dụng và cách xác nhận dữ liệu đã thật sự thay đổi. Dự án có template spec riêng thì
bảng loại tài liệu ghi từng template ở cột `Template`; skill đề xuất từ những file tìm thấy, còn
người dùng xác nhận.

**Dùng khi.** Team cài `atk` vào dự án lần đầu, hoặc dự án đã thay đổi so với những gì profile ghi.
`--audit` đối chiếu profile hiện có với repo mà không sửa gì, đồng thời báo đường dẫn `Template`
không còn tồn tại hay không được git theo dõi, và dòng `Version rule` đã lỗi thời do template của
loại tài liệu đó. Nếu người dùng trả lời luôn các điểm lệch trong phiên, skill báo rõ rồi chuyển
sang cập nhật profile.

**Không dùng khi.** Bạn muốn cấu hình một lần cho mọi dự án. Profile chỉ đúng với một dự án và được
commit cùng dự án đó; bản thân bộ kit không lưu thông tin của dự án nào.

**Nguyên tắc cốt lõi.** Đọc repo trước, hỏi sau. File manifest, workflow CI hay thư mục test đã trả
lời được câu nào thì skill không đem câu đó ra hỏi. Chỗ không file nào trả lời được thì ghi `TBD`
kèm tên người phải trả lời, không bao giờ đoán. Skill cũng xác định gốc dự án trước khi đọc bất cứ
thứ gì. Nếu đó là repo cha chứa nhiều repo của team, hoặc một thư mục không thuộc repo nào, nó nói
thẳng ra, kèm việc profile đặt ở đó làm được gì và không làm được gì, rồi mới ghi file.

---

## `atk:tailor`

**Kết quả.** File `.atk/overrides/<skill>.md` trong dự án, ghi những điểm team muốn một skill làm
khác đi, trong mục `## Before`, mục `## After` hoặc cả hai. Người duyệt là vai trò phụ trách kết quả
của skill đó, và file chỉ có hiệu lực từ khi người này chuyển nó sang `APPROVED`. Với `--feedback`,
kết quả lại là một record tại `docs/derived/feedback/<skill>-<YYMMDD-HHMM>.md` theo khuôn cố định: một bảng
tóm tắt lần chạy; số finding, chia theo nơi xử lý; mỗi finding một dòng, ghi mức nghiêm trọng và
dòng nào trong định nghĩa skill liên quan; mỗi finding một mục riêng; và số bước đã chạy trên tổng
số bước của skill.

**Dùng khi.** Team cứ phải sửa đi sửa lại cùng một chỗ trong kết quả của một skill; khách hàng hoặc
chuẩn nội bộ yêu cầu thêm một bước mà bộ kit không biết; hoặc file override viết từ trước không còn
khớp với skill. `--audit` kiểm tra mọi file override trong dự án mà không sửa gì. `--feedback` xem
lại một lần chạy có vấn đề rồi phân loại từng finding: đưa vào override của team, ghi vào record gửi
người viết skill, hoặc không thuộc loại nào; record chỉ gửi ra ngoài dự án khi có người yêu cầu.
Skill đó không nhất thiết phải của bộ kit: lần chạy skill riêng của dự án hay của kit khác cũng được
ghi lại y như vậy, chỉ thiếu phần override, vì chỉ skill `atk` mới đọc file này. Nếu gọi
`--feedback` mà không nêu tên skill, nó lấy skill vừa chạy trong phiên; có nhiều skill của bộ kit đã
chạy thì hỏi là skill nào, còn không có skill nào thì hỏi thẳng. `--feedback <skill> --runs [<dir>]`
không đọc phiên hiện tại mà đọc các run trace mà mọi skill để lại trong
`docs/derived/traces/<skill>/`. Nó đếm những gì lặp lại giữa các lần chạy, như một bước bị bỏ qua,
một lần chờ lâu, một lần chạm mức trần, một chỗ phải sửa lại lần nữa, ghi dưới dạng "9 trên 12 lần
chạy" kèm danh sách các lần đó, rồi phân loại như trên. `--since <YYYY-MM-DD>` chỉ lấy các trace từ
ngày đó về sau. Trong lúc đọc, skill không xóa gì. Ghi xong record, nó mới đề nghị xóa các trace cũ
nhất của skill đó, phần vượt quá hai mươi, và chỉ xóa khi bạn đồng ý. Ngoài lần chạy này, không lần
chạy nào khác xóa trace.

**Không dùng khi.** Quy tắc nói về code chứ không phải về skill. "Mọi pull request phải có test" là
điều ai cũng kiểm tra được dù không cài bộ kit, nên đó là một dòng `CONV-NNN` do `atk:convention`
viết và `atk:review` áp dụng. Còn "`atk:review` nên kiểm tra thêm helper i18n của team" là nói về
skill, nên thuộc về đây. Nếu hiểu cách nào cũng được thì coi đó là quy tắc về code.

**Nguyên tắc cốt lõi.** Skill này biết từ chối. `plugins/atk/shared/project-overrides.md` liệt kê
mười một thứ override không bao giờ được bỏ, trong đó có dòng người duyệt, quy tắc skill không quyết
thay vai trò có thẩm quyền, và bước xin phép trước khi đưa bất cứ gì ra khỏi repo cục bộ. Khi từ
chối một chỉ dẫn, skill không lẳng lặng bỏ qua: nó nói rõ chỉ dẫn đó phạm điều nào trong mười một điều,
rồi gợi ý cách gần nhất mà không phạm. Thường đó là một chỉ dẫn đưa quyết định ra cho người có quyền
sớm hơn, thay vì để skill tự quyết.

---

## `atk:intake`

**Kết quả.** Một tài liệu yêu cầu gồm: nguyên văn yêu cầu gốc, hành vi hiện tại kèm đường dẫn file
làm chứng, các user story, tiêu chí nghiệm thu dạng `Given / When / Then`, danh sách ngoài phạm vi,
các giả định được ghi rõ là giả định, và các câu hỏi mở, câu nào cũng có tên người phải trả lời.

**Dùng khi.** Yêu cầu đến dưới dạng tin nhắn chat, biên bản họp, mail hay một ticket vỏn vẹn một
dòng, và team chưa thể bắt tay vào làm. Cũng dùng khi hai người đọc cùng một ticket mà hiểu khác
nhau, hoặc khi yêu cầu là một thiết kế Figma: `--design <figma-url>` đọc thiết kế, ghi lại đã đọc
những frame nào và chuyển những gì người dùng nhìn thấy trên đó thành story. Chỗ thiết kế không thể
hiện thì skill đề xuất kèm nguồn, hoặc hỏi lại. Bảng thành phần của màn hình là việc của
`atk:spec --kind screen`, không phải của skill này. Khi yêu cầu đến từ nhiều nguồn mà các nguồn nói
khác nhau, chẳng hạn tin nhắn ghi 5 ảnh còn thiết kế ghi 10 ảnh, tài liệu trích cả hai và hỏi đích
danh người quyết định; skill không tự chọn bên nào.

Dùng cả khi khách muốn làm lại một ứng dụng đang có mà không có tài liệu nào nói nó hoạt động ra sao.
`--observe <file|dir>` đọc ảnh chụp, video và hướng dẫn sử dụng của ứng dụng đó, rồi viết ba đến năm
kịch bản cho mỗi hành vi. Kịch bản nào cũng có trạng thái ban đầu, thao tác, kết quả nhìn thấy được và
một nhãn cho biết vì sao biết kết quả đó: `From material` (đọc trong tư liệu), `Inferred` (suy ra), `Not
observed` (chưa biết), hoặc `Results differ` khi hai tư liệu nói khác nhau. Chỉ khi người duyệt, hoặc
người được người duyệt chỉ định, quyết định giữ hoặc đổi thì kịch bản mới thành tiêu chí nghiệm thu. Câu
trả lời đến sau thì ghi bằng `--decide` trên tài liệu yêu cầu đã viết. Tư liệu có dữ liệu của người thật
chỉ được đọc khi một người cụ thể bên khách đã đồng ý. Skill không mở URL: được đưa URL thì nó nói rõ
điều đó và xin tư liệu thay thế.

Trước khi duyệt một tài liệu yêu cầu, dùng `--review` để đọc lại bản đã viết, dù nằm trong file,
ticket hay pull request, do kit viết hay viết tay. Skill tách yêu cầu của khách thành từng ý rồi xem
ý nào đã có tiêu chí nghiệm thu, đã ghi ngoài phạm vi hoặc đã thành câu hỏi mở. Chẳng hạn khách nhờ
"xuất CSV rồi gửi qua mail" mà tài liệu chỉ nói đến phần xuất: đó là một finding `BLOCKING`, có trích
đúng câu bị bỏ sót. Sau đó skill đối chiếu các tiêu chí với yêu cầu gốc, tài liệu tham chiếu và code,
rồi xem từng tiêu chí có kiểm tra được không. Điểm nào còn chờ một người cụ thể xác nhận thì được
liệt kê là đang mở, không tính là lỗi. Finding nằm trong một báo cáo dẫn xuất, tài liệu yêu cầu giữ
nguyên; với `--comment`, skill cho xem trước nội dung và chỉ đăng khi được đồng ý. Nếu tài liệu không
trích yêu cầu gốc, chỉ ra nguồn bằng `--against <source>`.

**Không dùng khi.** Yêu cầu đã thống nhất, đã viết ra và không ai cần review lại; hoặc bạn đang cần
con số ước lượng (`atk:estimate`) hay hướng kỹ thuật (`atk:design-doc`).

**Nguyên tắc cốt lõi.** Những tiêu chí như "chạy đúng" hay "chạy nhanh" bị trả lại chứ không được
lẳng lặng cho qua. Chúng phải trở thành một con số, một trạng thái, một kết quả nhìn thấy được, hoặc
một câu hỏi mở.

---

## `atk:catchup`

**Kết quả.** Với một epic, đó là bản tóm tắt gồm: việc này là gì, làm cho ai và vì sao làm lúc này;
phạm vi gồm gì và không gồm gì; bảng mọi thành phần bị ảnh hưởng kèm đường dẫn và những vai trò dùng
tới; ai quyết định việc gì; các thuật ngữ người mới chưa biết; những chỗ dễ làm sai; và phần kiểm
tra mức độ hiểu mà dev phải trả lời trước khi viết code. Với một pull request, bản tóm tắt vẫn như
vậy nhưng chỉ xoay quanh diff và không có phần kiểm tra. Với một tài liệu, dù là file trên máy, đoạn
văn bản dán vào hay link đọc qua một kết nối có sẵn của harness, kết quả là một trang tạm không đưa
vào git, giải thích bằng lời dễ hiểu theo từng finding hoặc từng mục. Trang này giữ nguyên ID, mức
nghiêm trọng và bằng chứng của tài liệu, có thêm bảng tổng hợp, thứ tự xử lý đề xuất kèm tên người
quyết định, và các câu hỏi mà tài liệu còn bỏ ngỏ. Nếu tài liệu là báo cáo review thì trang đi sâu
hơn mà không cần thêm cờ nào: mỗi finding có thêm phần What the repository says, một tình huống ví
dụ, trên thực tế có xảy ra không, vì sao code lại viết như vậy, và sửa thì thật sự tốn những gì.
Phần bổ sung này do các agent đọc từ sáu nguồn có giới hạn, tại đúng commit được review; dòng nào
cũng dẫn `path:line` và che giá trị nhạy cảm, riêng finding về thông tin đăng nhập thì không có phần
này. Thêm `--findings` vào URL của pull request thì skill giải thích bản `atk:review` mới nhất đăng
ở đó thay vì giải thích diff, và chỉ tính bản do người có tên trong mục Team đăng, hoặc được người
chạy skill xác nhận.

**Dùng khi.** Một người nhận epic mình không tham gia viết, vào giữa chừng một việc đang làm, hoặc
phải review pull request ở mảng mình không rành. Hoặc một người phải xử lý theo một tài liệu nằm
ngoài chuyên môn của họ: record bảo mật của bộ kit, báo cáo pentest của nhà cung cấp, đặc tả của
khách hàng.

**Không dùng khi.** Người đó mới với cả dự án chứ không riêng việc này (`atk:onboard`); bản thân yêu
cầu còn mập mờ chứ không chỉ lạ với người đọc (`atk:intake`); cần chuyển tài liệu của khách thành
yêu cầu chứ không chỉ để hiểu (cũng là `atk:intake`); hoặc cần một tài liệu mô tả phần đã merge hiện
hoạt động ra sao. Việc cuối là của `atk:spec`, và tài liệu đó phải còn đúng rất lâu sau khi bản tóm
tắt đã bỏ đi.

**Nguyên tắc cốt lõi.** Phần kiểm tra mức độ hiểu do chính dev trả lời, skill không điền hộ. Bản tóm
tắt mà không ai phải phản hồi thì cũng chẳng ai đọc.

---

## `atk:estimate`

**Kết quả.** Số point và số giờ cho từng task, tính năng hay màn hình, con số nào cũng kèm căn cứ và
độ tin cậy, cùng phần dự phòng rủi ro ghi thành dòng riêng. Tổng được tách theo mảng (BE, FE, QA)
cho cả point và giờ; bảng tính theo giờ thì có thêm man-day. Bảng không ghi năng lực của team hay
cam kết sprint: PM tính hai con số đó trong buổi sprint planning, dựa trên bảng này và nhân lực của
team. Ngoài bảng ước lượng, skill lưu trong `docs/derived/estimate/` một bản chụp có ghi ngày của
các việc tương tự lấy từ tracker. Bản này không đưa vào git, được làm mới ở lần chạy sau và dùng
thay khi tracker không truy cập được.

**Dùng khi.** Sắp đến buổi sprint planning, khách hỏi bao lâu thì xong, hoặc phạm vi thay đổi nên
phải ước lượng lại.

**Không dùng khi.** Các hạng mục chưa có tiêu chí nghiệm thu, cả trên ticket lẫn trong thiết kế mà
ticket trỏ tới hay pull request có nhắc đến ticket. Khi đó skill ghi `NEEDS INTAKE` chứ không đoán:
câu trả lời đúng, nhưng không phải câu bạn mong.

**Nguyên tắc cốt lõi.** Con số nào cũng có căn cứ, thường là một việc tương tự đã làm kèm thời gian
thực tế đã bỏ ra, tìm trên tracker trước rồi mới tới lịch sử git. Con số không có căn cứ thì không
ai phản biện được, và lần sau cũng không rút ra được gì.

---

## `atk:design-doc`

**Kết quả.** Một tài liệu thiết kế kỹ thuật gồm: hiện trạng có dẫn `path:line`, tiêu chí lựa chọn,
từ hai phương án trở lên được so sánh với nhau, mô hình dữ liệu và API contract được chọn, cách
migration và rollback, rủi ro, các câu hỏi mở kèm tên người trả lời, những người bắt buộc phải
review, và ADR đi kèm.

**Dùng khi.** Sắp làm một thay đổi động tới schema, contract công khai, module dùng chung hoặc nhiều
hơn một service. Nếu profile ghi `Contract: first`, bản thiết kế chỉ tóm tắt contract và nêu tên các
tài liệu tham chiếu mà `atk:spec --from` sẽ viết từ đó, cùng mọi tài liệu khác không còn đúng sau
thay đổi, để khỏi phải chép từng field hai lần. Bản thiết kế nào cũng kết thúc bằng các câu hỏi mở,
mỗi câu ghi tên người phải trả lời.

`--spike "<question>"` chạy trước, khi chưa thể so sánh các phương án vì còn thiếu một thông tin:
thư viện có làm được đúng như trang giới thiệu không, dữ liệu thật có migrate kịp trong khung giờ
cho phép không. Skill chỉ trả lời đúng câu hỏi đó, trong thời hạn do một người đặt ra, không để
prototype nào lẫn vào thay đổi chính, và kết thúc bằng một record spike kèm khuyến nghị chứ không
phải bản thiết kế.

`--challenge` chạy trước khi đưa thiết kế đi review. Mỗi vai trò phải ký duyệt (TL, BrSE/BA, QA,
SRE), cùng một góc nhìn bảo mật khi thiết kế động tới ranh giới tin cậy, có một agent đại diện.
Agent chỉ đọc bản nháp, không biết gì về cuộc trao đổi trước đó, và nêu những điều vai trò ấy sẽ
nêu. Ý phản biện nào vẫn đúng sau khi đối chiếu với code thì ghi là đã sửa, hoặc để mở cho người giữ
vai trò đó trả lời. Tất cả nằm trong mục `Pre-review objections`, có ghi rõ đây không phải là review
và cũng không phải là phê duyệt.

`<design-path> --answer` ghi lại câu trả lời cho các câu hỏi mở khi thiết kế còn ở `DRAFT` hoặc
`IN REVIEW`. Câu trả lời được chép nguyên văn kèm tên người trả lời vào mục con `Answered`, và mọi
mục bị ảnh hưởng, kể cả ADR, được sửa cho khớp. Trước khi `APPROVED`, thiết kế được sửa ngay trên
bản đang có; sau đó thì phải viết bản mới thay thế. Câu trả lời đến từ người khác với người được nêu
tên, hay mới trả lời một phần, đều phải được người duyệt chốt lại trước khi duyệt thiết kế. Tên chỉ
khớp một phần thì vẫn coi là người khác cho đến khi được xác nhận. Nếu chỉ đưa đường dẫn của một bản
thiết kế còn ở `DRAFT`, skill viết tiếp từ mục đầu tiên còn thiếu hoặc sửa theo ý tác giả, và lúc
này dùng kèm được `--challenge` và `--adr`.

**Không dùng khi.** Thay đổi chỉ nằm gọn một chỗ và dễ hoàn tác. Viết tài liệu thiết kế để sửa hai
file thì tốn công hơn lợi ích thu được.

**Nguyên tắc cốt lõi.** Chỉ có một phương án thì đó là kế hoạch, chưa phải thiết kế. Tài liệu phải
có cả phương án mà team vốn sẽ chọn theo thói quen, và nói rõ vì sao nó không được chọn.

---

## `atk:spec`

**Kết quả.** Các tài liệu tham chiếu mà team còn đọc rất lâu sau khi phần việc tạo ra chúng đã
merge: API contract theo từng resource trong `docs/api/`, schema theo từng bảng trong
`docs/database/`, cách hoạt động của từng tính năng trong `docs/features/`, và thành phần của từng
màn hình trong `docs/screens/`, mỗi thành phần một dòng, đọc từ thiết kế Figma. Mỗi đối tượng có một
file mang tên mình và được cập nhật ngay trên file đó. `--check` báo chỗ tài liệu không khớp với
code, với màn hình thì báo cả khi thiết kế đã đổi, và không sửa gì.

Ngoài ra còn hai tài liệu không ứng với đối tượng nào, được viết khi dùng khuôn theo template của bộ
kit hoặc khi dự án vốn đã có. `docs/api/conventions.md` ghi các mã trạng thái, cấu trúc body lỗi và
mã lỗi, để tài liệu của từng resource trỏ tới thay vì chép lại. `docs/database/index.md` liệt kê mọi
bảng kèm tài liệu tương ứng, và một `erDiagram` có tên khớp hoàn toàn với tài liệu của các bảng.
Spec màn hình có thêm bảng Events, ghi màn hình làm gì khi mở, khi người dùng thao tác và khi gặp
lỗi; mỗi thành phần có thể ghi endpoint mà nó gọi. Dù tài liệu theo khuôn nào, một số quy tắc vẫn
luôn áp dụng, và `--check` báo mọi chỗ vi phạm. Phần không áp dụng thì ghi `N/A` kèm lý do. Endpoint
cần xác thực phải có `401` và `403` ở chỗ tài liệu liệt kê các kết quả trả về. Body ví dụ phải parse
được. Không giá trị nào trong tài liệu, dù ở ô bảng, request mẫu, dòng lịch sử thay đổi hay ví dụ,
được chứa secret thật, dữ liệu của người thật hay host nội bộ. Cột `*_id` không có khóa ngoại thì
phải ghi lý do.

Nếu dự án có template spec riêng và đã khai trong profile, thư mục còn trống sẽ theo khuôn của
template đó chứ không theo bộ kit. Front matter của template được giữ nguyên, các trường của bộ kit
thêm vào bên cạnh; bảng lịch sử thay đổi có thêm một dòng, còn số phiên bản tăng theo quy tắc của
template. Những gì bộ kit vẫn cần, như câu hỏi mở, dấu chưa viết code, node ID của màn hình, được
đặt vào chỗ mà khuôn đó dành cho ghi chú. Skill không bao giờ điền trường ghi nhận phê duyệt. Khi
thư mục spec đã có sẵn một file và Tech Lead trả lời đó là tài liệu quy ước, chỉ mục schema hay
template, skill ghi câu trả lời thành một dòng trong profile, kể cả profile đã duyệt, để lần sau
khỏi hỏi lại. Nếu khuôn không đến từ template nào, quy tắc tăng phiên bản do Tech Lead đưa ra cũng
được ghi như vậy. Khi tài liệu có sẵn trong một thư mục theo nhiều khuôn khác nhau, skill chọn khuôn
được dùng nhiều nhất, bằng nhau thì chọn khuôn của tài liệu được commit gần đây nhất, và nói rõ
trong phần tóm tắt. Nếu git cũng không phân định được, skill chưa ghi gì mà hỏi người duyệt chọn
khuôn nào, rồi lưu câu trả lời vào profile. Chạy lại khi code chưa đổi kể từ lần ghi trước thì không
dòng nào bị sửa; skill chỉ liệt kê những gì mới nhận ra trong phần tóm tắt, nhờ vậy phiên bản tài
liệu chỉ tăng khi code thay đổi.

Tài liệu dẫn tới code bằng tên khai báo, như `internal/member/handler.go#Handler.Create`, bằng khóa
cấu hình hoặc anchor của tiêu đề, không bao giờ bằng số dòng, vì chỉ cần ai đó sửa phía trên là số
dòng sai ngay. Mỗi lần ghi, skill chuyển hết các `path:line` cũ còn sót trong toàn bộ tài liệu: đọc
code tại commit đã viết trích dẫn đó, đối chiếu khai báo tìm được với câu văn đang dẫn tới nó, chỗ
nào không xác định được thì liệt kê trong phần tóm tắt chứ không đoán. Khi trích dẫn trỏ tới một tên
không còn tồn tại, `--check` báo là trích dẫn cũ, không tính là lệch so với code.

**Dùng khi.** Dự án chưa có contract viết thành văn bản, một thay đổi đã merge mà quên cập nhật tài
liệu, hoặc không ai còn tin tài liệu nữa. `--sync` đưa thay đổi trên nhánh hiện tại vào đúng những
tài liệu bị ảnh hưởng. Ở dự án có profile ghi `Contract: first`, skill còn dùng khi contract phải có
trước code: `--from <design-path>` viết tài liệu từ một bản thiết kế đang được review và đánh dấu
`implemented: no`, để frontend, backend và QA cùng làm theo một tài liệu trong lúc chờ code. Nó cũng
tìm trong docs những tài liệu sẽ sai vì thiết kế này mà thiết kế không nhắc tới, liệt kê những tài
liệu đã có, được thiết kế nêu tên nhưng chưa ai viết lại, rồi hỏi nên viết luôn tài liệu nào trong
lần chạy này. Skill cũng dùng khi BrSE cần một spec màn hình để review:
`--kind screen --design <figma-url>` viết bản nháp từ frame, chỗ thiết kế không thể hiện thì đề xuất
kèm nguồn, phần còn lại thì hỏi đích danh người trả lời. Nếu agent không có kết nối Figma, skill nói
rõ và chuyển sang đọc một thư mục ảnh đã xuất. Sau khi thiết kế đổi thì chạy lại, và chỉ những dòng
thay đổi mới được viết lại.

**Không dùng khi.** Còn đang phân vân chọn hướng nào. Đó là việc của `atk:design-doc`, skill so sánh
các phương án rồi dừng; còn `atk:spec` mô tả những gì đã làm thật, hoặc những gì thiết kế đã thống
nhất nếu dự án viết contract trước. Cũng không viết từ ticket hay từ thiết kế còn nháp: `--from` chỉ
nhận bản thiết kế ít nhất đã có người đang review.

**Nguyên tắc cốt lõi.** Khuôn tài liệu lấy từ những tài liệu dự án đang có, không phải từ bộ kit.
Team đã có 29 tài liệu API cùng một khuôn tức là đã có quy ước; thêm tài liệu thứ ba mươi theo khuôn
khác thì thiệt nhiều hơn phần thời gian tiết kiệm được.

---

## `atk:breakdown`

**Kết quả.** Danh sách task, mỗi task cho ra đúng một kết quả bàn giao và có người phụ trách; sơ đồ
phụ thuộc có đánh dấu đường găng; các luồng làm song song, mỗi luồng khai báo những file mình được
sửa; và tiêu chí hoàn thành cho từng task.

**Dùng khi.** Sắp vào sprint, hoặc bất cứ khi nào phải chia việc cho nhiều người.

**Không dùng khi.** Một người làm trọn trong một ngày là xong.

**Nguyên tắc cốt lõi.** Hai luồng song song không được cùng sửa một file, một chuỗi migration hay
một file cấu hình dùng chung. Nếu buộc phải vậy, skill xếp chúng làm lần lượt và nói rõ, nhờ đó
tránh được xung đột merge mà không ai lường trước.

---

## `atk:convention`

**Kết quả.** Bộ quy ước của team, rút ra từ chính code và lịch sử git. Mỗi quy tắc được xếp vào một
nhóm: `ENFORCED` do công cụ chặn, `REVIEWED` do người kiểm tra, hoặc `ASPIRATIONAL`; kèm theo là
công cụ có thể tự động kiểm tra những quy tắc đang phải làm bằng tay. Trước tiên skill nêu các ngôn
ngữ và công nghệ của repo, mỗi thứ kèm file chứng minh, rồi nhóm quy tắc theo đó. Dự án chưa có gì
thì nhận `docs/standards/`: mỗi công nghệ một tài liệu, cộng thêm `index.md` chứa checklist review.
Nếu một công nghệ đảm nhận việc khác nhau ở các tầng khác nhau trong profile, chẳng hạn TypeScript ở
client và ở server, thì những quy tắc khác nhau nằm ở `docs/standards/<layer>/<tech>.md`. Tầng ở đây
là cách chia của chính dự án, không cố định là backend, frontend và mobile. Team đã có sẵn bộ tài
liệu chuẩn thì phần phân loại được viết thẳng vào bộ đó, theo đúng khuôn đang dùng:
`docs/standards/` và `docs/conventions.md` chỉ là mặc định của bộ kit, không dự án nào phải chuyển
sang. Nếu dự án thiếu `CONTRIBUTING.md`, template pull request hay `CODEOWNERS`, skill đề nghị soạn
và chỉ ghi những file bạn chọn; `--scaffold` chỉ làm phần đề nghị này, không rút lại toàn bộ quy
ước. File đã có thì để nguyên, trừ khi chạy `--sync`: skill chỉ ra checklist hoặc danh sách người
phụ trách đã lạc hậu ở đâu và đề nghị sửa đúng chỗ đó. `--audit` còn báo về các nguồn làm căn cứ cho
đề xuất: nguồn nào không còn, nguồn nào đã đổi kể từ lần cuối có người kiểm tra, và đề xuất nào chưa
ai duyệt. Với nguồn đã đổi, `--sync` đề nghị phần cần sửa theo; với nguồn không còn, nó ghi thành
câu hỏi mở.

**Dùng khi.** Team chưa có quy ước viết thành văn bản, quy ước đã viết không còn khớp với code,
review cứ lặp lại mãi một góp ý, hoặc repo chưa có `CONTRIBUTING.md`, template pull request hay
`CODEOWNERS`.

**Không dùng khi.** Bạn muốn áp một style guide vào dự án mà không cần ai duyệt. Với `--suggest`,
skill đề xuất quy tắc từ danh sách các chuẩn đã công bố cho stack mà nó nhận ra, kèm link tới từng
nguồn và không bao giờ chép nội dung nguồn. Đề xuất nào cũng nằm chờ trong mục riêng cho đến khi
Tech Lead chấp nhận. Những gì rút ra từ code và những gì một guide khuyên dùng luôn được để tách
riêng.

**Nguyên tắc cốt lõi.** Phải có nhóm `ASPIRATIONAL`. Quy tắc nào không ai kiểm tra thì gọi đúng tên
như vậy, thay vì để người đọc tưởng là quy định đang áp dụng. Các quy tắc `REVIEWED` được viết theo
định dạng bản ghi trong `plugins/atk/shared/review-checklist.md`, nhờ đó `atk:review` dẫn được chúng
theo ID.

---

## `atk:plan`

**Kết quả.** Một bản plan ghi: code hiện đang làm gì, kèm đường dẫn file; các phase, phase nào cũng
kết thúc bằng một kết quả mà người review xem được; các bước trong từng phase, làm xong bước nào
code cũng vẫn chạy được; mỗi bước sửa những gì và kiểm tra ra sao; phần cố ý để ngoài phạm vi; và
những chỗ còn chưa rõ kèm tên người phải trả lời.

**Dùng khi.** Sắp làm một việc đủ lớn để phải chia giai đoạn, hoặc nhận lại thiết kế của người khác
mà chưa rõ phải làm từng bước thế nào. `--review` dùng chính cách đọc đó để soát một bản plan đã
viết, kể cả plan nằm trong pull request, và ghi báo cáo ra
`docs/derived/reviews/plan-<slug>-<YYMMDD-HHMM>.md` thay vì viết plan mới. `--comment` đăng kết quả lên
pull request chứa plan đó, cho bạn xem trước và chỉ đăng khi bạn đồng ý. `--challenge` giao plan đã
viết cho nhiều agent, mỗi agent soi một góc: dừng giữa chừng thì sao, các giả định, phạm vi, và bảo
mật nếu plan đi qua ranh giới tin cậy. Ý phản biện nào được giữ lại đều có câu trả lời `Changed`
hoặc `Open` trong plan. Ý phản biện về phạm vi không bao giờ làm mất một bước, mà thành câu hỏi mở
cho người phụ trách yêu cầu. Không dùng cờ này thì lúc bàn giao skill vẫn cho biết có nên chạy phản
biện không và vì sao. `<plan-path> --answer` ghi câu trả lời cho các câu hỏi mở của plan, kèm người
trả lời và thời điểm, rồi chỉ sửa những phase bị ảnh hưởng. Sau đó skill đọc lại plan và một lần nữa
cho biết có nên chạy phản biện không, vì một câu trả lời có thể kéo theo cả migration.

**Không dùng khi.** Việc phải chia cho nhiều người (dùng `atk:breakdown`), hoặc chỉ sửa một chỗ
trong một file, khi viết plan còn tốn công hơn làm. Review code viết ra từ plan là việc của
`atk:review`.

**Nguyên tắc cốt lõi.** Phase nào không kết thúc bằng một kết quả review được thì chưa phải là
phase, mà chỉ là chỗ tạm nghỉ. Các bước được xếp sao cho xong bước nào code cũng chạy được, nên có
dừng giữa chừng cũng an toàn. Trước khi bàn giao, skill đọc lại cả bản plan: mở từng đường dẫn có
trong plan, đối chiếu với repo từng thư viện mà plan cho là có sẵn, lần theo code từ điểm bắt đầu
đến đích để kiểm tra mọi nhận định về cách code hiện có hoạt động, đếm và liệt kê mọi nơi đang dùng
phần sắp thay đổi. Điều gì vẫn chưa xác minh được thì thành câu hỏi mở có tên người trả lời, chứ
không lặng lẽ biến mất. Sửa một chỗ trong lúc đọc lại thì phải tìm chỗ tương tự trong mọi file của
plan, không chỉ trong file vừa sửa.

---

## `atk:implement`

**Kết quả.** Code, kèm một record triển khai dùng luôn làm mô tả pull request: đã đổi gì và vì sao,
ứng với những bước nào trong plan, lệnh đã chạy cho từng tầng cùng kết quả in ra, bước dọn code đã
sửa gì, và phần nào cố ý chưa làm. Trong lúc chạy, nhật ký tiến độ ở `docs/derived/implement/` ghi
lại từng vòng review, và từng bước nếu không có plan, để lần chạy dừng giữa chừng có thể chạy tiếp.

**Dùng khi.** Ticket, plan hay yêu cầu đã mô tả đủ để bắt tay vào làm, chỉ còn câu hỏi làm thế nào
chứ không phải làm gì.

**Không dùng khi.** Yêu cầu còn chưa rõ (`atk:intake`), hoặc việc cần làm là tìm nguyên nhân lỗi
(`atk:fix`).

**Nguyên tắc cốt lõi.** Gate về plan có ba mức chứ không phải hai. Thay đổi nhỏ thì viết code luôn.
Thay đổi vừa thì gọi `atk:plan`, xác nhận bằng một câu rồi làm tiếp. Chỉ thay đổi động tới schema,
contract công khai, nhiều service, hoặc còn một quyết định kiến trúc chưa chốt mới phải dừng chờ
người duyệt. Liệt kê các bước thì không cần ai duyệt; quyết định kiến trúc thì cần.

Khi kiểm chứng đã đạt, code được đưa qua chức năng dọn code có sẵn của harness, là `/simplify` trong
Claude Code, rồi mới gọi review. Người review nên dành thời gian cho hành vi của code, không phải
cho đoạn trùng lặp mà tác giả tự bỏ được. Harness không có chức năng này thì record ghi rõ, để ai
đọc cũng biết bước đó đã không chạy.

Finding `BLOCKING` mà tác giả không đồng ý vẫn giữ nguyên mức nghiêm trọng, và công việc dừng ở commit:
thay đổi được commit cục bộ qua `atk:git`, chưa push và chưa mở pull request cho đến khi Tech Lead trả
lời. Skill nói thẳng điều đó với người dùng chứ không hỏi có push không. Sau một vòng sửa, lần review
thứ hai xem cả phần vừa sửa lẫn những chỗ bị ảnh hưởng, không chỉ lặp lại lượt đọc đã nêu finding. Trước
lần review đó, skill chỉ chạy lại những phép kiểm tra liên quan tới phần vừa sửa, rồi chạy gate của CI
một lần, chứ không kiểm chứng lại từ đầu. Khi vòng review kết thúc mà không còn vướng gì, skill hỏi ngay
trong chat có chạy `atk:verify` luôn không. Chưa có câu đồng ý thì chưa chạy gì, và record ghi lại câu
trả lời cùng người trả lời.

---

## `atk:fix`

**Kết quả.** Lỗi được chép lại nguyên văn; spec mà bug dựa vào được tìm ra và trích lại; nguyên nhân
được chứng minh chứ không đoán; đã kiểm tra xem hành vi hiện tại có phải do ai đó chủ ý quyết định,
hay do hai quyết định đã ghi lại mâu thuẫn với nhau; thay đổi nhỏ nhất đủ để loại bỏ nguyên nhân;
kiểm chứng theo từng tầng; review của team đã chạy trên thay đổi đó và những điểm bị chặn đã sửa; và
một báo cáo ghi rõ đã kiểm tra gì, chưa kiểm tra gì. Trong lúc chạy, nhật ký tiến độ ở
`docs/derived/fix/` ghi từng giả thuyết đã chứng minh hay đã loại, để khi chạy tiếp không phải thử
lại và cũng không đếm lại từ đầu giới hạn ba giả thuyết.

**Dùng khi.** Có bug report, test đang đỏ, endpoint hay màn hình bị hỏng, chức năng chạy đúng nhưng
quá chậm, hoặc một cuộc điều tra cần kết thúc bằng lời giải thích chứ không phải phỏng đoán. Với lỗi
chậm, skill đo cả trước lẫn sau khi sửa và chỉ giữ thay đổi nào nhanh hơn rõ rệt.

**Không dùng khi.** Production đang sập: khi đó `atk:incident` điều phối việc ứng phó, và skill này
chỉ là một phần trong đó. Hoặc chẳng có gì hỏng, chỉ là code khó coi, mà như vậy thì không phải lỗi.

**Nguyên tắc cốt lõi.** Chưa chứng minh được nguyên nhân thì chưa sửa file nào. Bản thân việc chứng
minh cũng có giới hạn: loại đến giả thuyết thứ ba thì skill dừng và chuyển cho một người cụ thể, vì
lúc đó câu trả lời thường nằm trong đầu ai đó chứ tìm thêm cũng không ra. Có `--investigate-only` là
vì nhiều khi chỉ cần lời giải thích; dừng ở đó là kết quả hợp lệ, không phải làm dở. Bước dọn code
sau kiểm chứng ở đây hẹp hơn mọi skill khác trong bộ kit: chỉ dọn đúng những dòng bản sửa động tới,
vì bản sửa kèm theo dọn dẹp cả file thì không revert gọn được. Sau đó `atk:review` đọc diff, giống
như ở `atk:implement`. Kiểm chứng chỉ cho biết bản sửa có chạy đúng không; phải review mới thấy bản
sửa vừa khẳng định thêm điều gì, chẳng hạn một câu trong tài liệu tham chiếu mà một nhánh của code
chưa làm đúng. `--no-review` bỏ qua bước này và để lại trong báo cáo một dòng ghi tên người phải
review. Khi sửa một quy tắc dành cho agent, skill chọn cách hẹp nhất trong ba cách: sửa câu sai; bỏ
mệnh đề phỏng đoán về một trường hợp mà mặc định của quy tắc 5 trong `shared/team-roles.md` đã trả
lời; hoặc thêm quy tắc. Câu sai mà bản thân nó là một phỏng đoán như vậy thì bỏ luôn chứ không viết
lại, và cách bỏ này chỉ áp dụng cho quy tắc của chính bộ kit, vì quy tắc 5 chỉ chi phối những quy
tắc đó. Chỉ thêm quy tắc khi hai cách đầu không giải quyết được finding, hoặc khi trường hợp đó
thuộc năm hậu quả mà review không bao giờ hạ mức. Báo cáo ghi rõ đã chọn cách nào, nên không có
chuyện bê nguyên quy tắc review gợi ý vào mà chưa cân nhắc những trường hợp mới nó sinh ra.

Báo cáo nào có kiểm chứng bản sửa cũng có mục trước và sau. Với mỗi hành vi đã sửa, mục này ghi đầu
vào, code gốc cho ra gì và bản sửa cho ra gì, trình bày cùng một dạng, có nguyên văn kết quả của hệ
thống ngay dưới bảng, và nhắc lại một cặp trong `In short`. Test từ đỏ sang xanh chứng minh nguyên
nhân cho người review đọc code; còn cặp trước và sau cho người yêu cầu sửa thấy cái gì đã khác. Nếu
triệu chứng thể hiện lúc chạy, skill lưu một mẫu kết quả của code gốc trước khi sửa bất cứ gì, lấy
từ stack cục bộ đang chạy sẵn, đã che giá trị nhạy cảm và dùng dữ liệu giả. Với lỗi build thì cặp
trước và sau là kết quả của compiler; dòng nào không có cả hai thì ghi lý do. Khi vòng review kết
thúc mà không còn vướng gì, skill hỏi ngay trong chat có chạy `atk:verify` không, chứ không tự cho
là không cần.

`--findings`, đi kèm URL của pull request hoặc file báo cáo review trên máy, chuyển lần chạy sang
phân loại finding của `atk:review`. Skill gọi `atk:catchup` để có phần giải thích dễ hiểu, cùng tác
giả xem lần lượt từng finding và ghi câu trả lời theo bốn loại mà lần review sau sẽ đọc lại: đã sửa
(fixed), để sau (deferred), từ chối (declined) hoặc không đồng ý (disputed). Câu trả lời "còn chờ
một người" được đăng ở loại deferred, kèm tên người đó và câu hỏi. Skill soạn sẵn trả lời cho từng
luồng comment và đăng khi bạn đồng ý, riêng trả lời `fixed` chỉ đăng sau khi đã push. Những finding
tác giả chọn sửa được sửa ngay trên nhánh của pull request đó, không mở pull request thứ hai. Báo
cáo sửa lỗi luôn được viết, có mục Findings answered, kể cả khi không sửa gì.

---

## `atk:verify`

**Kết quả.** Ứng dụng được khởi động đúng cách của dự án và chạy thử bằng request thật; kết quả được
xác nhận trong dữ liệu chứ không chỉ nhìn mã trạng thái; màn hình được so với thiết kế nếu có
`--ui`; và một báo cáo ghi rõ đã chứng minh được gì, chưa chứng minh được gì. Trong lúc chạy, nhật
ký tiến độ ở `docs/derived/verify/` ghi từng vòng, để khi chạy tiếp vẫn tính cả những vòng đã dùng
vào giới hạn ba vòng.

**Dùng khi.** Test đã xanh nhưng chưa ai thấy tính năng chạy thật, trước khi chuyển ticket cho QA,
hoặc trước khi phát hành. Dùng `--env` để kiểm tra hay tái hiện một ticket trên môi trường
development hoặc staging đã deploy.

**Không dùng khi.** Chạy không có `--env` mà profile chưa có mục `Verify` ghi cách khởi động ứng
dụng và cách xác nhận dữ liệu đã thay đổi. Skill sẽ dừng chứ không đoán lệnh khởi động, vì lệnh đoán
mà thoát với mã 0 thì dễ bị coi là bằng chứng. Hoặc khi đã có file test case được duyệt, cần chạy
trên môi trường đã deploy và ghi kết quả cho QA Lead: đó là việc của `atk:run-cases`.

**Nguyên tắc cốt lõi.** Trả về 200 chưa phải là kết quả. Skill kiểm tra đúng dòng dữ liệu, file hay
message mà request phải tạo ra. Sau ba vòng, nó dừng và chuyển lên cho một người cụ thể, chứ không
vá mãi đến khi có gì đó chạy qua. Code sửa trong các vòng này được dọn lại, và case đang lỗi được
chạy lại rồi mới coi là xong, vì bản sửa viết vội ở cuối một lần chạy dài vẫn là thay đổi phải có
người review.

Trước khi khởi động bất cứ gì, skill kiểm tra dữ liệu cục bộ có khớp với nhánh hiện tại không. Nếu
không khớp, nó dừng lại hỏi chứ không chạy migration, vì có thể một worktree khác đang dùng chung
database. Database đang có migration của nhánh khác thì không bao giờ được migrate từ lần chạy này.
Database không do lần chạy này tạo ra thì phải sao lưu trước khi bước chuẩn bị nào ghi vào, kèm lệnh
khôi phục trong báo cáo. Những gì skill ghi vào cache hay bucket mà phiên khác cũng đọc sẽ được xóa
theo đúng tên khi kết thúc, và báo cáo ghi số mục đếm được trước request đầu tiên, sau request cuối
cùng và sau khi xóa. Hộp thư giả lập dùng để lấy mã đăng nhập cũng là tài nguyên dùng chung: skill
chỉ đọc thư đến sau request của mình và không xóa gì, vì thư mà phiên khác đang chờ thì không gửi
lại được. Case nào ghi vào database mà phiên khác đang dùng thì phải chờ người dùng trả lời đã, vì
không có cách liệt kê nào cho biết dòng nào là của lần chạy này. Khởi động lỗi vì thiếu cấu hình thì
cũng dừng lại hỏi: skill không bao giờ tự điền giá trị, kể cả lấy từ file mẫu của dự án.

Nếu thay đổi động tới thư mục của app ghi ở dòng tùy chọn `App` trong profile, skill còn điều khiển
app trên thiết bị Android. Trước khi khởi động gì, nó kiểm tra bản build có trỏ backend về máy này
không. Sau đó nó bật emulator nếu người dùng chọn dùng emulator, build và cài bản có thay đổi, đi
qua tiêu chí nghiệm thu bằng chức năng tự động hóa thiết bị của harness, rồi xác nhận dữ liệu trong
stack cục bộ như với mọi request khác. Thiết bị thật chỉ được dùng khi người dùng chỉ đích danh, máy
chỉ chứa tài khoản test, và người dùng đồng ý cho cài. Máy đó kết nối tới stack cục bộ qua port
reverse trên USB, được gỡ khi kết thúc; hoặc, nếu người dùng đồng ý, qua địa chỉ của máy này trên
mạng nội bộ, và báo cáo chỉ ghi loại địa chỉ chứ không ghi địa chỉ cụ thể. Khi dọn dẹp, skill chỉ
tắt emulator do chính nó bật và không bao giờ gỡ app khỏi thiết bị thật. Không có chức năng tự động
hóa thiết bị thì stack và phần kiểm tra bằng request vẫn chạy, còn báo cáo liệt kê các tiêu chí của
app là chưa kiểm tra.

Lỗi chỉ lộ ra qua một chuỗi thao tác trên màn hình thì skill đề nghị quay lại, và bạn có thể từ
chối: video kèm Playwright trace trên trình duyệt, hoặc bản quay màn hình trên thiết bị. Dù chọn gì,
các bước vẫn luôn được viết ra bằng chữ. Chỉ đoạn tái hiện lỗi được quay, phần đăng nhập làm xong từ
trước, và bản quay nằm trong thư mục git bỏ qua chứ không nằm cạnh báo cáo đã commit.

`--baseline [ref]` cho thấy thay đổi đã làm được gì, chứ không chỉ cho thấy nó chạy được. Cùng một
bộ case được chạy trước trên một worktree tạm ở `<ref>`, mặc định là commit xuất phát của bản sửa
hoặc merge-base với nhánh chính, rồi mới chạy trên working tree. Hai bên chạy lần lượt, và code gốc
không bao giờ được lấy ra đè lên working tree của người dùng. Mỗi case được báo cáo thành một cặp
kèm những dòng mỗi bên in ra, và được chấm: trước sai nay đúng thì chứng minh được thay đổi, cả hai
đều đúng thì là case đối chứng. Để chạy được phía gốc, skill cần biết lệnh khởi động đọc những file
nào bị git bỏ qua và log cấu hình ra sao. Hai thông tin này lấy từ hai dòng tùy chọn trong profile
là `Start needs` và `Evidence log`, không có thì hỏi một lần ngay từ đầu chứ không hỏi giữa chừng.
Bước kiểm tra `Local only` cũng chạy trong worktree đó, và báo cáo ghi cả hai commit cùng năm kết
quả của bước dọn dẹp. Lỗi trên màn hình thì quay cả hai bên và đặt link hai bản quay cạnh nhau.

`--env <name|url>` đưa một ticket lên môi trường đã deploy nhưng không phải production. Các quy tắc
an toàn giống hệt `atk:run-cases` và đọc từ một file dùng chung: từ chối production và stack cục bộ,
không sửa dữ liệu không do lần chạy này tạo ra, không cố ý gửi thông tin đăng nhập sai, tôn trọng
ngưỡng khóa tài khoản, dùng thông tin đăng nhập nhưng không bao giờ ghi lại. Chế độ này không cần
test plan: chưa có thì skill hỏi tên, loại, URL, người phụ trách của môi trường và giờ hoạt động. Nó
không khởi động gì, không ghi fixture và không chạy vòng sửa rồi thử lại, vì ở đó chỉ thấy được bản
sửa sau khi team deploy. Nội dung case được trích nguyên từ ticket, còn điều kiện ban đầu thì trước
hết được dựng từ code. Dữ liệu chỉ được xác nhận qua quyền đọc mà người dùng cấp; bước nào chỉ con
người làm được, trong đó có ghi vào database, thì chờ người đó báo. Kết luận là một trong bốn: tái
hiện được, không tái hiện được, `fix not deployed`, hoặc `blocked: environment unavailable`. Kết quả
là báo cáo kiểm chứng, không bao giờ là record chạy test. Sau khi bản sửa đã deploy,
`--env --baseline <báo cáo đó>` cho ra cặp trước và sau.

---

## `atk:review`

**Kết quả.** Lần chạy nào cũng có một báo cáo review ở `docs/derived/reviews/<pr>-<YYMMDD-HHMM>.md`;
nếu đối tượng không phải pull request thì `<pr>` được thay bằng tên của đối tượng đó. Trong phiên có
thêm bản tóm tắt: bao nhiêu finding ở mỗi mức, finding nào chặn merge, file nằm ở đâu, và dòng
`/atk:catchup <report path>` để xem giải thích từng finding bằng lời dễ hiểu. Finding được xếp mức
`BLOCKING`, `SHOULD FIX` và `NIT`, cái nào cũng trỏ tới một dòng, nói rõ sẽ gây lỗi gì và đề xuất
cách sửa cụ thể. Báo cáo giữ mọi finding đã qua kiểm chứng; bản tóm tắt và comment trên từng dòng
chỉ nêu tối đa mười finding, hoặc hai mươi khi dùng `--strict`, nhưng không bao giờ cắt finding chặn
merge. Mỗi finding có một mã bắt đầu bằng chữ cái của mức nghiêm trọng, `B1`, `S1`, `N1`, để team
gọi tên được trong buổi stand-up hay trên pull request. Lần review thứ hai trên cùng pull request
đọc lại báo cáo đầu, hoặc bản tóm tắt đã đăng trên đó, để các mã này vẫn chỉ đúng finding cũ. Nó
cũng đọc phần tác giả trả lời: finding mà tác giả để sau, từ chối hay không đồng ý thì không bị
comment lại trên dòng code; bản tóm tắt trả lời công khai vì sao đóng hoặc vì sao giữ, còn bằng
chứng mới trái với câu trả lời đó thì ghi vào luồng comment sẵn có của finding. Nếu đối tượng đã có
báo cáo, người review được hỏi trước là muốn đọc phần thay đổi từ commit head ghi trong báo cáo đó
hay đọc toàn bộ. Báo cáo mới ghi rõ phạm vi đã đọc và lần review gần nhất đã đọc toàn bộ, để không
ai tưởng kết luận trên một phần là kết luận cho tất cả. Riêng vòng review rồi sửa của
`atk:implement` và `atk:fix` đã chỉ sẵn báo cáo đầu nên không bị hỏi. Yêu cầu được đọc ở nơi profile
ghi là chứa spec, kể cả comment trong ticket; quyết định ghi ở đó được ưu tiên hơn danh sách nghiệm
thu mà tác giả tự viết trong pull request. Báo cáo theo khuôn cố định, không phải mỗi lần một kiểu,
và không chấm điểm dưới bất kỳ hình thức nào, vì người review không phải là người duyệt. Dù có
finding hay không, mục `If this goes wrong` cho người duyệt biết hai điều trước khi merge: revert có
đủ để quay về như cũ không, chẳng hạn mail đã gửi thì không thu lại được, và ai sẽ biết khi thay đổi
này hỏng. Mục này không xếp mức rủi ro, không tạo finding, không chặn merge, và luôn hiện sẵn trong
bản tóm tắt được đăng. `--out` đổi nơi lưu file. `--comment` đăng finding thành comment trên từng
dòng của pull request, kèm một comment tổng hợp ở dạng thu gọn, liệt kê mọi finding được giữ lại và
mọi câu hỏi mở. Nhờ đó người đọc pull request xem được đủ finding mà không cần báo cáo; cuối comment
là dòng `/atk:catchup <pr-url> --findings` cho ai muốn nghe giải thích. Chưa có gì được đăng cho đến
khi bản tóm tắt đã hiện trong phiên thành một tin nhắn và người dùng đồng ý với câu hỏi có ghi rõ
commit head đã review. Nếu head của pull request đã thay đổi từ lúc đó thì cũng không đăng, mà skill
đề nghị review phần mới thay đổi. Review chỉ được đăng dưới dạng approve khi người dùng yêu cầu đúng
như vậy và không còn finding `BLOCKING` nào mở; phần nội dung liệt kê các finding còn lại là việc
làm sau. Merge vẫn là việc của `atk:git`. Đối tượng viết dạng `<base>...<branch>` được so với đúng
nhánh gốc đó, không phải nhánh gốc do skill tự xác định, nhờ vậy review được một nhánh xếp trên một
nhánh khác chưa push mà không lẫn commit của nhánh dưới.

**Dùng khi.** Sắp approve một pull request, hoặc cần thêm một ý kiến cho bản review.

**Không dùng khi.** Bạn muốn sửa code chứ không phải review; muốn xem lại chính yêu cầu
(`atk:intake --review`); hoặc cần đọc một bản plan chứ không phải một thay đổi, khi đó dùng
`atk:plan --review`, vì plan phải đối chiếu với repo chứ không phải với diff. File test case thì
dùng `atk:qa --review`, lệnh đối chiếu các case với nguồn của chúng.

**Nguyên tắc cốt lõi.** Skill bắt đầu từ mục đích của thay đổi chứ không phải từ diff, và tách lỗi
chặn merge khỏi ý thích cá nhân; bản review nhờ vậy mới công bằng. Finding về quy ước phải trích
nguyên quy tắc kèm ID, để tác giả tranh luận với quy tắc chứ không phải với người review. Nếu sửa
một finding đồng nghĩa với đảo ngược quyết định đã ghi trong plan hay thiết kế, finding vẫn giữ mức
nghiêm trọng, đồng thời nêu quyết định đó và người đã quyết, vì chỉ người đó mới có quyền xem lại.

Chưa kiểm chứng thì chưa được vào danh sách. Finding là `CONFIRMED` khi chỉ ra được đầu vào gây lỗi,
và là `PLAUSIBLE` khi cơ chế gây lỗi có thật nhưng có xảy ra hay không còn tùy thời điểm, môi trường
hay cấu hình. Finding `PLAUSIBLE` đi kèm đúng một phép kiểm tra đủ để kết luận, nên tác giả chỉ mất
một phút là đóng được. Một nghi vấn chỉ bị loại khi chính code cho thấy nó sai, hoặc khi mặc định
của quy tắc 5 đã xử lý được trường hợp đó; mục bị loại vẫn được liệt kê và đếm. Không bao giờ loại
vì nghĩ là khó xảy ra, nhờ vậy race condition và lỗi ở nhánh hiếm gặp bị bắt ngay lúc review thay vì
trên production. Có danh sách rồi, skill đọc diff thêm một lượt nữa, chỉ tìm những gì chưa có trong
danh sách và những chỗ khác lặp lại finding đã có; không thấy gì mới thì để trống chứ không thêm cho
đủ. Khi phải cắt bớt finding trong bản tóm tắt và comment, lỗi về tính đúng sai được ưu tiên hơn lỗi
quy ước và độ dễ đọc, và bản review nói rõ còn bao nhiêu finding chỉ có trong báo cáo, ở mức nào.

Finding về một quy tắc viết cho agent, như skill, file dùng chung hay prompt, còn được ghi thêm mức
độ hay gặp. `ordinary` là khi những người làm theo quy tắc đó gặp tình huống này trong công việc
bình thường, còn `edge` là khi không gặp. Với file của bộ kit, "những người" ở đây là các team dùng
kit; với file của dự án, đó là team dự án hoặc người dùng cuối. Finding `edge` chỉ xếp `NIT`, trừ
năm hậu quả luôn giữ nguyên mức dù hay gặp hay không: để một quyết định được đưa ra mà không có
người có quyền quyết; làm lộ secret hay dữ liệu cá nhân; làm quá những gì người dùng đã đồng ý; làm
mất lịch sử hay phần việc chưa commit của ai đó; hoặc phá vỡ contract công khai. Nếu người review
không phân biệt được một trường hợp có thuộc năm hậu quả này không thì cũng giữ nguyên mức. Với quy
tắc của chính bộ kit, một tình huống chưa quy tắc nào nói tới không bị tính là finding nếu mặc định
của kit đã cho câu trả lời đúng: nói ra, hỏi người có quyền trả lời, ghi thành câu hỏi mở mang tên
họ nếu họ không có mặt trong phiên, và dừng lại nếu không hỏi được ai. Finding về code không ghi mức
độ hay gặp và vẫn xếp mức như trên. Trước khi có cách làm này, cứ chỗ hở nào một người đọc kỹ chỉ ra
được là thành `SHOULD FIX`, mỗi lần sửa lại thêm một quy tắc, và mỗi quy tắc mới lại sinh finding
cho vòng sau.

Bản review chia thành chín vòng, mỗi vòng một việc, để không vòng nào phải để ý mọi thứ cùng lúc và
cũng không có chuyện tất cả cùng bỏ sót một chỗ vì cùng một lý do. Mặc định mỗi vòng chạy một lần.
Thay đổi từ 500 dòng trở xuống thì một agent review mới chạy cả chín vòng; agent này không biết gì
về phiên đã viết code và chỉ trả về bản tóm tắt. Thay đổi lớn hơn thì các vòng có agent riêng, tối
đa bảy agent. Nếu harness không tạo được agent, các vòng chạy ngay trong phiên và báo cáo ghi rõ
người review có chung ngữ cảnh với tác giả. `--parallel <N>` yêu cầu đọc kỹ hơn, bất kể thay đổi lớn
hay nhỏ: vòng nào phải đi tìm lỗi thì chạy N bản, mỗi finding ghi có bao nhiêu bản cùng nêu, và
finding chỉ một bản nêu thì phải đối chiếu với code rồi mới được báo cáo. Vòng nào chỉ so diff với
một danh sách có sẵn thì vẫn chạy một lần. Nhiều bản cùng ý vẫn chỉ là kết quả của một mô hình,
không bao giờ thay được người đồng nghiệp đứng ra duyệt.

---

## `atk:qa`

**Kết quả.** Master test plan cho dự án; test plan cho từng tính năng, có tiêu chí bắt đầu và tiêu
chí kết thúc; test case gắn với tiêu chí nghiệm thu, gồm cả case lỗi và case biên; và bảng
regression, trong đó dòng nào cũng nêu lý do là dùng chung module, bảng dữ liệu hay endpoint.

**Dùng khi.** Dự án bắt đầu kiểm thử, một tính năng chuyển sang QA, một bản phát hành cần chạy
regression, hoặc chưa có test case nào được viết ra. Các case về migration, rollback, rollout và
hiệu năng lấy từ thiết kế. Khi profile ghi `Contract: first`, kết quả mong đợi lấy từ tài liệu tham
chiếu trong `docs/api/`, `docs/database/` và `docs/features/`, nên viết được test case trước khi có
code. Khi ghi `code`, kết quả mong đợi lấy từ thiết kế cho phần thay đổi, và từ tài liệu tham chiếu
cho phần giữ nguyên.

`--master` viết master test plan của dự án, `docs/qa/master-test-plan.md`, một lần duy nhất lúc bắt
đầu kiểm thử. Tài liệu này ghi các cấp độ test, loại test, môi trường, độ tương thích, tiêu chí kết
thúc mặc định và mức nghiêm trọng của lỗi, tức là những gì dự án quyết một lần chứ không quyết lại
cho từng tính năng: PM quyết tiêu chí kết thúc và mức nghiêm trọng, Tech Lead quyết môi trường. Tên
gọi này theo IEEE 829 và bảng thuật ngữ ISTQB; ISO/IEC/IEEE 29119 gọi là project test plan. Nhờ vậy,
test plan của từng tính năng chỉ còn phạm vi, regression, tiêu chí bắt đầu và kết thúc, cùng những
điểm khác với master test plan: PM chỉ bị hỏi về thang mức nghiêm trọng một lần, và URL môi trường
có đổi thì chỉ sửa một file. Dự án chưa có master test plan vẫn viết được test plan cho tính năng,
lúc đó các mục trên nằm luôn trong test plan ấy như trước.

Để có case lỗi và case biên, skill xét từng tiêu chí theo mười khía cạnh: người thao tác, đầu vào,
số lượng, trạng thái, thời điểm, lỗi, môi trường, dữ liệu, tích hợp và quy tắc. Khía cạnh nào không
cho ra case nào thì bỏ qua, kèm giả định vì sao không liên quan. Số case ở mỗi khía cạnh do các kỹ
thuật quen thuộc quyết định: giá trị biên, phân lớp tương đương, bảng quyết định, chuyển trạng thái
và `pairwise`. Giá trị nào không có nguồn thì đánh dấu `[ASSUMPTION]` và thành câu hỏi. Một
checklist cho mười tám thành phần thường gặp (ô nhập, ngày, bảng, phân trang, tìm kiếm, hộp thoại,
tải file lên, import, đăng nhập, phân quyền và các loại khác) bổ sung những điểm mà các thành phần
này hay sai. Team có checklist riêng, kể cả của công ty, thì dùng checklist đó.

Test case theo một template cố định: ba nhóm `ACCESSING`, `GUI` và `FUNCTION`, loại test case, nguồn
của mọi kết quả mong đợi, ID không bao giờ dùng lại, và các cột kết quả chạy để trống; kèm bản xuất
CSV mở được bằng bảng tính, mỗi bước một dòng. Case `GUI` lấy chữ hiển thị từ spec màn hình trong
`docs/screens/`, chưa có spec thì lấy từ thiết kế. Tính năng chạy trên nhiều client có thể điền cột
tùy chọn `Platform` với `Web`, `Android` hoặc `iOS` cho case chỉ đúng trên một nền tảng; để trống ô,
hoặc file không có cột này, nghĩa là áp dụng cho mọi client. Team đã có template riêng hay biểu mẫu
của công ty thì giữ nguyên.

Khi yêu cầu, tài liệu tham chiếu, spec màn hình hay thiết kế thay đổi, `--update` cập nhật file test
case cho khớp thay vì viết lại từ đầu: case mới nhận ID mới, case thay đổi được viết lại và xóa
trắng ô kết quả chạy, case bị bỏ thì gạch ngang, và không ID nào được dùng lại. File đã duyệt rồi
thì mọi thay đổi trên case có sẵn thành câu hỏi cho người duyệt chứ không sửa thẳng.

Sau khi team chạy test, `--record` ghi kết quả tester cung cấp thành một record trong
`docs/records/test-runs/`, có phần tổng hợp so với tiêu chí kết thúc trong test plan, và mỗi case
không đạt một mục lỗi viết đủ để `atk:fix` bắt đầu được ngay. `--bug` tạo issue trên tracker cho
những lỗi người dùng chọn, không bao giờ đưa lỗi bảo mật lên tracker công khai. `--retest <issue>`
(hoặc `<run-path>#D<n>` nếu không có tracker) ghi một lần chạy hẹp gồm case đã sửa và các case bị
bản sửa ảnh hưởng, rồi đề nghị đăng kết luận thành comment trên issue. Thông tin đăng nhập, secret,
dữ liệu cá nhân thật và dữ liệu production mà tester dán vào đều được che trước khi ghi record. Tên
file có cả giờ nên lần chạy sau không bao giờ ghi đè lần trước. Skill không bao giờ tự đánh dấu kết
quả và không bao giờ đóng issue.

`--review <cases-path>` là lượt đọc của người thứ hai trước khi duyệt file test case. BrSE/BA hoặc
QA Lead kiểm tra cấu trúc, phân loại, liên kết với tiêu chí, việc xét đủ mười khía cạnh, nguồn, kỹ
thuật, độ phủ checklist, độ rõ ràng, giả định, độ ưu tiên và dữ liệu test, rồi nhận finding ở mức
`BLOCKING`, `SHOULD FIX` hoặc `NIT` trong một báo cáo ở `docs/derived/reviews/`. Skill không sửa gì:
người viết tự sửa, người duyệt quyết định.

**Không dùng khi.** Bạn cần viết code test tự động. Skill này viết test plan để người chạy tay, và
để dev dựa vào đó mà tự động hóa. Muốn agent chạy test case trên môi trường đã deploy thì dùng
`atk:run-cases`; record của skill đó được `--bug` và `--retest` ở đây đọc bình thường.

**Nguyên tắc cốt lõi.** Tiêu chí và test case được đối chiếu theo cả hai chiều, nên tiêu chí nào
chưa có test và case nào không gắn với tiêu chí nào đều lộ ra.

---

## `atk:run-cases`

**Kết quả.** Một record chạy test trong `docs/records/test-runs/`, cùng khuôn với record của
`atk:qa --record`. Record chỉ chứa kết quả agent tận mắt thấy khi chạy các test case đã duyệt trên
môi trường DEV hay staging đã deploy, mỗi lần không đạt là một mục lỗi, ảnh chụp màn hình nằm cạnh
record. Đi kèm là báo cáo phân loại case và nhật ký chạy trong `docs/derived/run-cases/`.

**Dùng khi.** File test case đã duyệt, môi trường không phải production đã deploy, và team muốn
agent chạy phần lặp đi lặp lại của đợt regression thay vì ngồi bấm tay. `--dry-run` dừng sau bước
phân loại và câu hỏi về phạm vi, không gửi gì tới môi trường.

Mỗi lần chạy dùng một client, chọn cùng lúc với môi trường: trình duyệt, hoặc app trên thiết bị
Android do người dùng chuẩn bị, đang bật và đã cài sẵn bản build. Trên thiết bị, bản build phải trỏ
đúng tới môi trường đã xác nhận. Skill không bao giờ khởi động thiết bị, cài hay gỡ thứ gì; nó chỉ
xóa dữ liệu của app trên emulator, bằng lệnh xóa ghi ở dòng `App` trong profile. Case có `Platform`
ghi client khác thì bỏ qua. File test case dùng cho cả web lẫn mobile thì chạy một lần cho mỗi
client, mỗi lần một record riêng.

**Không dùng khi.** Bạn chỉ cần kiểm tra hay tái hiện một ticket, trên máy hoặc trên môi trường đã
deploy, không có file test case và không cần record: đó là bước tự kiểm của dev, dùng `atk:verify`,
thêm `--env` nếu là môi trường đã deploy. Cũng vì vậy, skill này từ chối môi trường chạy trên máy.
Hoặc tester đã chạy xong và có kết quả rồi: dùng `atk:qa --record`. Skill từ chối thẳng production,
và nếu dòng môi trường trong test plan không ghi tên người phụ trách thì dừng trước cả request đầu
tiên.

**Nguyên tắc cốt lõi.** Trước khi chạy, skill xác định những case nào nó chạy được mà kết quả vẫn
trung thực. Mỗi case được xếp loại tự động được, bán tự động, chạy tay hoặc bị chặn, kèm tên người
gỡ những vướng mắc mà nó không tự gỡ được. Điểm chấm dựa trên những gì thấy được trên môi trường chứ
không dựa vào suy đoán từ nội dung case. Người khởi động lần chạy quyết định phiên này chạy bao
nhiêu case. Nếu có nhiều hơn thế, skill đề xuất cắt bớt theo độ ưu tiên và người đó chọn; skill
không bao giờ tự bỏ case nào. Case làm thay đổi dữ liệu người khác đang dùng, hoặc cố ý nhập sai
thông tin đăng nhập, thì không bao giờ được chạy tự động, dù điểm cao đến đâu.

Case chỉ được ghi `Passed` khi mọi phần của kết quả mong đợi đều thấy được trong chính lần chạy này.
Case nào không đạt thì chạy lại một lần từ trạng thái sạch rồi mới tính là lỗi. Sau ba vòng vẫn chưa rõ
thì ghi `Pending` kèm lý do đủ cụ thể để có người xử lý tiếp. Case nằm trong diện chạy nhưng chưa
chạy tới thì hoãn lại: có liệt kê nhưng không đếm, để tỷ lệ trong record không lẫn case đã chạy với
case chưa chạy. Ảnh chụp màn hình chỉ được đưa vào record sau khi người khởi động lần chạy xác nhận
trong ảnh không có dữ liệu của người thật. Sau đó record ở trạng thái `IN REVIEW` chờ QA Lead, và
`atk:qa --bug` đọc nó như record của bất kỳ tester nào. Nếu harness không có chức năng tự động hóa
cho client đã chọn, dù là trình duyệt hay thiết bị, skill dừng sau câu hỏi về phạm vi và chuyển phạm
vi đã chốt sang `atk:qa --record`.

Case không đạt mà lỗi lộ ra qua một chuỗi thao tác trên màn hình thì có thể quay lại: video và
Playwright trace trên trình duyệt, hoặc bản quay màn hình trên thiết bị. Chỉ quay được trạng thái
hiện tại, vì môi trường đã deploy không chạy được code gốc. Trên mọi môi trường trừ development,
skill hỏi trước dữ liệu ở đó có phải dữ liệu thật không và có được phép quay không. Trace và trạng
thái đăng nhập đã lưu có chứa cookie phiên và mật khẩu HTTP Basic nếu có, nên chỉ được giữ khi người
dùng đồng ý với một câu hỏi nói rõ điều đó; không đồng ý thì chỉ giữ video. Bản quay nằm trong thư
mục git bỏ qua, phải được người khởi động lần chạy xem và xác nhận rồi mục lỗi mới dẫn link tới, và
không bao giờ được commit.

---

## `atk:security`

**Kết quả.** Một record bảo mật gồm: tài sản, các bên tham gia, điểm vào và ranh giới tin cậy trong
phạm vi; kết quả lệnh audit phụ thuộc của chính dự án; kết quả quét secret trên các file git theo
dõi, quét lịch sử trên mọi ref và quét chuỗi cung ứng trên workflow CI, manifest và lockfile, hai
lượt sau chạy bằng script có sẵn trong skill; sáu câu hỏi STRIDE đặt ra ở từng ranh giới, ánh xạ
sang bản OWASP Top 10 hiện hành; từng finding được lần từ điểm vào đến tác động; các nghi vấn đã
loại kèm dòng code làm căn cứ; checklist trả lời từng mục; và bảng rủi ro còn lại. Với
`--threat-model`, kết quả là mô hình mối đe dọa của một tính năng, được cập nhật thường xuyên trong
`docs/security/`.

Trước khi tìm finding, skill liệt kê các biện pháp kiểm soát mà dự án đã áp dụng cho mọi request,
mỗi biện pháp kèm `path:line` và kẽ hở nhỏ còn lại. Kết luận nào cũng nêu đã xét những biện pháp nào
và vì sao chúng không chặn được trường hợp này. Một phụ thuộc có lỗ hổng được coi là đi theo bản
phát hành khi nó nằm trong cây phụ thuộc production của một thành phần được deploy, chứ không dựa
vào nhãn development của công cụ audit. Gói bị cảnh báo là mã độc thì xếp mức Critical dù nằm ở đâu
trong lockfile, và mọi thông tin đăng nhập trên các máy đã cài gói đó đều coi như đã lộ. Quét chuỗi
cung ứng chỉ đưa ra nghi vấn: action không cố định vào một commit, workflow `pull_request_target` có
checkout pull request, khai báo thêm một kho gói, tên gói chỉ khác một gói phổ biến một hai chữ cái.
Skill đánh giá từng nghi vấn theo những gì workflow hay lượt cài đặt đó truy cập được.

Bên cạnh mức nghiêm trọng, mỗi finding ghi ai khai thác được, từ người dùng ẩn danh cho đến trường
hợp phải có thêm một lỗi thứ hai. Tiêu đề finding nêu điểm yếu và tính năng, không chép gì từ code,
và được dùng luôn làm tiêu đề ticket. Finding `PLAUSIBLE` nói rõ đã lần được nửa nào của đường khai
thác. Khi nhiều finding gộp lại mới gây ra một tác động mà riêng từng cái không gây được, skill vẽ
chúng thành một chuỗi và xếp mức riêng cho chuỗi, còn từng finding giữ nguyên mức của mình.

Với `--delivery`, skill kiểm tra một repo trước khi bàn giao cho khách, vì khách sẽ nhận toàn bộ
lịch sử. Skill đề xuất các domain của công ty dựa trên danh tính trong commit và địa chỉ remote, nhờ
người phụ trách repo xác nhận, rồi quét lịch sử để tìm email nhân viên và host nội bộ, bên cạnh
secret và file chứa thông tin đăng nhập. Kết luận là `READY` hoặc `NOT READY`, kèm từng mục còn mở
và người phải trả lời. Skill cũng liệt kê các lựa chọn cho người phụ trách repo: đổi (rotate) secret
trước, bàn giao lịch sử mới, viết lại lịch sử, ánh xạ lại danh tính; nó chỉ liệt kê chứ không thực
hiện lựa chọn nào. Báo cáo nằm trong `docs/derived/security/delivery/`, thư mục đã được xác nhận là
git bỏ qua, vì danh sách những gì bị lộ không được bàn giao cùng chính những thứ đó. Email và host
đầy đủ nằm trong một file chi tiết bên cạnh mà phiên không bao giờ mở.

**Dùng khi.** Bản phát hành động tới xác thực, dữ liệu cá nhân, thanh toán hay tích hợp với bên
ngoài; khách hàng hoặc công ty đưa checklist bảo mật cần điền; bản thiết kế cần ghi rõ các mối đe
dọa trước khi bắt tay vào làm; hoặc sắp bàn giao repo cho khách (`--delivery`). `--checklist <path>`
trả lời checklist theo đúng ID và câu chữ gốc, để dán lại được vào bảng tính của người gửi.

**Không dùng khi.** Bạn muốn sửa finding (dùng `atk:fix` hoặc `atk:implement`), hoặc muốn kiểm thử
từ bên ngoài một môi trường đã deploy, việc phải do người được khách hàng cho phép thực hiện. Skill
chỉ đọc code và chạy công cụ của chính dự án; nó không bao giờ dò quét một hệ thống không chạy trên
máy này.

**Nguyên tắc cốt lõi.** Finding phải chỉ ra được đường đi từ điểm vào đến tác động, không thì chỉ là
mối lo, chưa phải finding. Skill không bao giờ điền ô `Accepted by` cho một rủi ro được phát hành
khi chưa sửa: chấp nhận rủi ro là quyết định về tuân thủ, thuộc về PM, hoặc khách hàng nếu hợp đồng
quy định như vậy.

---

## `atk:git`

**Kết quả.** Nhánh, các commit và pull request. Diff được đọc trước khi stage, phần đã stage được
quét tìm thông tin đăng nhập và dữ liệu riêng tư, thay đổi được chia sao cho commit nào cũng revert
riêng được. Push, mở pull request và merge đều phải chờ người dùng đồng ý cho đúng thao tác đó. Dự
án có template pull request thì phần mô tả theo template, nội dung lấy từ artifact, và chỉ đánh dấu
những mục checklist đã kiểm chứng trong lần chạy này. Mở pull request xong, skill gom những việc để
lại sau và các finding chuyển tiếp trong record thành một danh sách, đề nghị tạo issue sau khi đã
tìm trong các issue đang mở, và chỉ tạo những mục người dùng chỉ đích danh.

**Dùng khi.** Skill hoặc người đã làm xong và kiểm chứng xong một phần việc, cần đưa vào repo. Cũng
dùng khi nhánh đã tụt lại so với nhánh gốc, khi vướng xung đột, hoặc khi phải xử lý một chồng pull
request phụ thuộc nhau. Với `--draft`, pull request được mở ở dạng nháp.

**Không dùng khi.** Việc chưa xong. Skill này không phán xét xong hay chưa, điều đó do người làm
quyết định. Chỉ cần một lệnh lẻ thì gọi thẳng agent của harness nhanh hơn.

**Nguyên tắc cốt lõi.** Chưa đọc thì không bao giờ stage. Thấy thông tin đăng nhập trong phần đã
stage thì dừng cả lần chạy, chứ không báo một câu rồi commit phần còn lại. Chỉ merge pull request mà
người dùng chỉ đích danh trong chính lần chạy đó, và phải qua một bước kiểm tra: từ chối nếu có xung
đột, có check không đạt, có yêu cầu sửa, hoặc pull request còn là bản nháp, đồng thời nói rõ bị từ
chối vì lý do nào trong bốn lý do này. Thay đổi trải trên nhiều repo thì làm đủ trình tự đó cho từng
repo, theo thứ tự sao cho con trỏ submodule không trỏ vào một commit không ai lấy về được, và hỏi
riêng từng lần push, từng pull request, từng lần merge kèm tên repo. Nếu nhánh đã rẽ khác với bản
trên remote, skill phát hiện trước khi đề nghị push, chứ không đợi remote từ chối mới biết. Pull
request đang mở giữ nguyên phần mô tả mà người review đã đọc; bằng chứng của lần chạy này được thêm
dưới dạng comment.

---

## `atk:release`

**Kết quả.** Danh sách thay đổi lấy từ khoảng commit; release note nội bộ và release note cho khách
tách riêng; các migration kèm thông tin có hoàn tác được không và có cần downtime không; checklist
ba giai đoạn, bước nào cũng có người phụ trách; kế hoạch rollback; và các phê duyệt đã ghi nhận.
License của những phụ thuộc đi theo bản phát hành được đối chiếu với danh sách cho phép mà CI của dự
án đang áp dụng. Không tìm thấy chính sách thì dừng kiểm tra chứ không cho qua, và license không ai
xác định được thì không bao giờ đạt.

**Dùng khi.** Chuẩn bị một phiên bản, deploy lên staging hay production, hoặc viết release note cho
khách.

**Không dùng khi.** Bạn muốn thực hiện việc deploy. Đó là việc của pipeline và SRE.

**Nguyên tắc cốt lõi.** Khi nào phải rollback, rollback theo những bước nào và ai được ra lệnh đều
phải viết ra trước khi deploy, không để đến lúc có chuyện mới nghĩ.

---

## `atk:incident`

**Kết quả.** Trong lúc xảy ra sự cố: một Incident Commander được chỉ định, mức nghiêm trọng và dòng
thời gian có ghi giờ. Sau sự cố: nguyên nhân gốc có bằng chứng, kèm các giả thuyết đã loại; lý do
không phát hiện được sớm hơn; postmortem không đổ lỗi cho cá nhân; các việc phải làm tiếp, có người
phụ trách và hạn; và runbook.

**Dùng khi.** Sự cố đang xảy ra, vừa kết thúc, hoặc cùng một kiểu hỏng cứ lặp lại.

**Không dùng khi.** Bạn muốn tìm và sửa bug. Đó là việc debug; skill này lo phần tổ chức ứng phó bao
quanh.

**Nguyên tắc cốt lõi.** Không đổ lỗi cho cá nhân là điều được kiểm tra cụ thể: không câu nào được
nêu một người là nguyên nhân, và việc phải làm tiếp nào thiếu người phụ trách hoặc thiếu hạn thì
không được đưa vào tài liệu.

---

## `atk:retro`

**Kết quả.** Kết quả kiểm tra các việc đã hứa ở retro lần trước, có bằng chứng; dữ liệu của sprint
lấy từ tracker, git và CI; ý kiến của team để tách riêng khỏi dữ liệu; tối đa ba việc cải thiện mới,
có người phụ trách và hạn; và báo cáo tình hình cho nội bộ hoặc cho khách hàng.

**Dùng khi.** Kết thúc sprint, milestone hay giai đoạn, và khi đến hạn báo cáo tình hình.

**Không dùng khi.** Bạn muốn đánh giá một cá nhân. Skill sẽ không làm việc đó.

**Skill hỏi gì.** Số thứ tự sprint chỉ là tên gọi, không phải khoảng ngày. Nếu tracker không lưu
ngày bắt đầu và kết thúc sprint, skill hỏi khoảng thời gian rồi mới thu thập dữ liệu, thay vì tự suy
ra để rồi phải tính lại mọi con số khi suy sai. Chỉ số nào tracker không cho ra được, chẳng hạn khối
lượng cam kết so với khối lượng hoàn thành trên một board không lưu lịch sử thay đổi, thì được thay
bằng một chỉ số khác có tên riêng, kèm giải thích nó đo cái gì.

**Nguyên tắc cốt lõi.** Mở đầu bằng câu hỏi: những việc đã hứa ở retro trước có làm không? Team chưa
bao giờ làm xong những việc đã hứa thì không cần thêm một danh sách nữa.

---

## `atk:onboard`

**Kết quả.** Các bước cài đặt rút ra từ repo, chỗ nào chưa kiểm chứng được thì đánh dấu
`UNVERIFIED`; danh sách quyền truy cập, ghi ai cấp và thiếu nó thì ngày đầu có bị kẹt không; bản đồ
code theo người phụ trách; các thỏa thuận làm việc của team; và kế hoạch tuần đầu, kết thúc bằng một
đóng góp thật đã qua review. Đóng góp này khác nhau theo vai trò, liệt kê trong
`plugins/atk/skills/onboard/references/roles.md`. Mỗi vai trò một tài liệu. Nếu lần chạy phát hiện
repo hướng dẫn sai về cách cài đặt chính nó, skill để lại thêm một file thứ hai: báo cáo lỗi gửi
người phụ trách script bị hỏng.

**Dùng khi.** Có người mới vào, chuyển từ team khác sang, hoặc quay lại sau một thời gian dài vắng
mặt.

**Không dùng khi.** Bạn cần đào tạo về nghiệp vụ. Phần đó thuộc tài liệu nghiệp vụ của dự án.

**Nguyên tắc cốt lõi.** Không thông tin đăng nhập nào được ghi vào hai tài liệu trên, chỉ ghi lưu ở
đâu và ai cấp. Bước cài đặt nào không kiểm chứng được thì nói thẳng, không làm như đã ổn. Nếu không
ai truy cập được tracker để lấy task khởi đầu, tài liệu ghi tên người sẽ chọn task đó, chứ không bịa
ra một task hay lẳng lặng bỏ qua.

---

## `atk:handover`

**Kết quả.** Danh sách việc đang làm dở kèm tình trạng thật chứ không phải trạng thái trên ticket;
những quyết định mà đọc code không biết được lý do; các chỗ dễ vấp; kế hoạch chuyển giao quyền truy
cập và việc định kỳ; người cần liên hệ; các câu hỏi mở; và checklist nghiệm thu để người nhận ký.

**Dùng khi.** Thành viên nghỉ hoặc chuyển việc, một giai đoạn kết thúc, nhà cung cấp bàn giao cho
khách, hoặc ai đó sắp vắng mặt lâu.

**Không dùng khi.** Người nhận hoàn toàn mới với dự án: chạy `atk:onboard` trước rồi mới đến skill
này. Muốn kiểm tra lịch sử repo có secret, email nhân viên hay host nội bộ không trước khi giao cho
khách thì dùng `atk:security --delivery`.

**Nguyên tắc cốt lõi.** Người nhận chính là người duyệt. Bàn giao chỉ xong khi người tiếp nhận chấp
nhận, không bao giờ do người rời đi tự tuyên bố.

---

## `atkx:skill-eval`

**Kết quả.** Một báo cáo in ngay trong phiên: trên cùng là điểm tổng hợp kèm xếp loại, bên dưới mỗi
khía cạnh đánh giá một mục với số liệu riêng. Phần kiểm tra tĩnh xét cấu trúc, metadata, kích thước,
thông tin đăng nhập, và có một gate bảo mật xét những gì skill làm: gọi mạng tới host mà `SKILL.md`
không nêu, tải về rồi chạy như code, chỉ dẫn tắt một bước kiểm tra an toàn, script không ai đọc hiểu
nổi. Nhóm quy ước dự án kiểm tra skill theo những quy tắc về skill đã viết trong chính repo chứa nó,
mỗi quy tắc dẫn nguồn bằng `file:line`. Chưa đo trigger thì điểm có ghi chú như vậy và không có xếp
loại; phát hiện thông tin đăng nhập hoặc không qua gate bảo mật thì xếp loại F. `--trigger`, chỉ
dùng được trên Claude Code, chạy từng trigger case trong các phiên con và cho biết mỗi case gọi tới
skill nào, sau khi đã báo sẽ mở bao nhiêu phiên và được bạn đồng ý. Skill không qua gate bảo mật thì
bị từ chối ở bước này. Skill nằm trong plugin được nạp cùng các tiến trình plugin đăng ký (hook,
monitor, LSP server và MCP server), và chúng khởi động trong các phiên đó y như sau khi cài. Vì vậy
toàn bộ code của plugin được hiển thị trước, và chỉ chạy khi bạn đã đọc và đồng ý. `--draft-cases`
soạn trigger case vào một file tạm và chỉ ghi vào skill khi bạn đồng ý. `--review` xem lại một lần
chạy skill trước đó trong cuộc trò chuyện, so với từng bước của skill, ghi chỗ nào agent tự ứng biến
và việc nào không phục vụ bước nào; mỗi điểm lệch được xếp mức nghiêm trọng trong một mục riêng,
không bao giờ tính vào điểm. `--out` lưu báo cáo ra file; không có cờ này thì in xong skill hỏi có
lưu không. Nếu máy đã cài NVIDIA SkillEvaluator, phần kiểm tra tĩnh đề nghị chạy thêm các phép kiểm
tra Tier 1 không cần khóa API và báo cáo thành nhóm riêng, không tính vào điểm; chưa cài thì có một
dòng ghi rõ, và mọi phép kiểm tra khác vẫn chạy.

**Dùng khi.** Sắp chia sẻ hoặc cài một skill, vừa sửa description của nó, hoặc nó cứ bị gọi nhầm cho
những yêu cầu thuộc về skill khác.

**Không dùng khi.** Bạn muốn sửa skill, việc mà tác giả làm dựa trên báo cáo; muốn giữ một chỉnh sửa
thành quy tắc của team, việc của `atk:tailor`; hoặc cần đọc một pull request, việc của `atk:review`.

**Nguyên tắc cốt lõi.** Chỉ đọc, không bao giờ chạy. Script trong skill được đánh giá chỉ được đọc
như văn bản, link trỏ ra ngoài skill được báo lại mà không mở, và không gì trong skill bị thay đổi.
Gate bảo mật dựa trên một danh sách mẫu, nên qua được gate chỉ có nghĩa là không thấy mẫu nào trong
danh sách, không có nghĩa là skill an toàn. Skill từ nguồn bạn chưa tin tưởng thì vẫn phải đọc trước
khi cài.

---

## `atkx:doc-audit`

**Kết quả.** Một báo cáo trong `docs/derived/doc-audit/`, được git bỏ qua. Báo cáo liệt kê mọi khẳng
định kiểm tra được trong tài liệu, kèm số dòng và đúng một kết luận: `CORRECT` hoặc `WRONG`, kèm
`path:line` hay dòng trích làm căn cứ; hoặc `UNVERIFIABLE`, kèm nguồn có thể làm rõ và tên người
phải trả lời. Mọi kết luận `WRONG` và một số kết luận `CORRECT` lấy mẫu được một agent khác đọc lại
mà không thấy lập luận của agent đầu, và báo cáo ghi có bao nhiêu kết luận bị đảo ngược. Mâu thuẫn
trong một tài liệu và giữa các tài liệu được liệt kê riêng, tách khỏi các kết luận. Nếu đầu vào là
một thư mục, trước hết có một lượt rà nhanh ít tốn kém, không đọc code: dùng script kiểm tra mọi
trích dẫn, tìm mâu thuẫn trong từng tài liệu, rồi xếp hạng, không tính bản dịch và record. Trích dẫn
theo tên, `path#name`, được kiểm tra trong đúng file đó và được coi là chính xác ngang trích dẫn
theo số dòng. Sau đó bạn chọn tài liệu nào cần kiểm tra đầy đủ, có kèm khoảng chi phí: lần đầu ước
tính từ hai lần chạy thử, các lần sau từ những báo cáo trước của dự án. `--cheap` dừng sau bước xếp
hạng. `--red-team` thêm ý phản biện từ những agent đọc tài liệu mà không biết gì trước, dành cho
những điều không nguồn nào làm rõ được. `--source` chỉ định nguồn yêu cầu để đối chiếu các khẳng
định về mục đích. `--code` chỉ định thư mục gốc của code khi nó khác gốc của repo. `--out` lưu báo
cáo ở nơi khác, vẫn phải là nơi git bỏ qua.

**Dùng khi.** Một tài liệu do agent hay người viết sắp được dùng làm căn cứ, để tester viết test
case hoặc để dev làm theo, mà chưa ai đối chiếu với code; hoặc thư mục tài liệu đã phình ra nhanh
đến mức không ai đọc kịp.

**Không dùng khi.** Bạn muốn sửa tài liệu, việc mà người phụ trách tài liệu làm dựa trên báo cáo,
hoặc `atk:spec` làm nếu đó là tài liệu tham chiếu do nó quản lý; muốn được giải thích tài liệu, việc
của `atk:catchup`; hoặc cần đọc một pull request, việc của `atk:review`.

**Nguyên tắc cốt lõi.** Kết luận không có bằng chứng thì không phải là kết luận. Cho agent thứ hai
đọc lại cùng một văn bản thì cũng không có gì để so, nên khẳng định nào cũng phải đối chiếu với đúng
dòng quyết định nó đúng hay sai. Khẳng định nào không tìm được căn cứ thì ghi rõ như vậy, kèm người
trả lời được.

---

## `atkx:request-audit`

**Kết quả.** Một báo cáo trong `docs/derived/request-audit/`, được git bỏ qua. Với từng trang và từng
thời điểm (lúc tải, lúc để yên, mỗi thao tác được đo), báo cáo có một bảng các API được gọi: gọi bao nhiêu
lần, theo chu kỳ nào, câu trả lời nặng bao nhiêu và mất bao lâu. Dấu hiệu lãng phí gồm vòng hỏi lặp, hai
vòng cùng hỏi một API, một địa chỉ được gọi hai lần, gọi nối tiếp nhau, mỗi phím một request. Có code thì
mỗi dấu hiệu được lần tới đúng dòng tạo ra lời gọi, rồi nhận một đề xuất: cắt, gộp, tách hoặc giữ, kèm
bằng chứng, lợi ích và cái giá phải trả. `--action` đo một thao tác. `--baseline` so với lần đo trước và từ
chối khi điều kiện khác nhau. `--har` đếm một bản ghi sẵn khi harness không có trình duyệt. Nếu trang hỏi
theo chu kỳ và dự án có test trình duyệt, cuối báo cáo có giới hạn để viết test ngân sách request.

**Dùng khi.** Dashboard, trang chat, trang bán hàng hay trang quản trị có vẻ gọi API quá nhiều; server bận
dù không ai làm gì; hoặc vừa đổi chu kỳ làm mới và muốn đếm xem khác bao nhiêu.

**Không dùng khi.** Trang tải chậm, việc của công cụ đo tốc độ trang, ngoài phạm vi bộ kit; cần xem một
diff, việc của `atk:review`, hay kiểm tra thay đổi có chạy đúng không, việc của `atk:verify`; hoặc muốn sửa
luôn, việc của `atk:plan` và `atk:implement`. Với blog hay landing page, skill chỉ trả lời vài dòng rằng
trang không gọi gì.

**Nguyên tắc cốt lõi.** Đếm thiếu thì phải nói là thiếu. Danh sách request của trình duyệt dừng ở 250
mục mà không báo, và mất khi trang tải lại. Vì vậy skill đếm tiếp qua mốc đó, nhận ra lúc trang tải lại,
và không bao giờ báo một trang bị mất dấu là trang không gọi gì. Số lần gọi cũng chưa phải là chi phí:
mười hai lần đọc nặng có thể tốn hơn sáu mươi lần đọc nhẹ.

---

## Bắt đầu áp dụng

Hãy bắt đầu từ chỗ team đang khổ nhất. Bảy điểm khởi đầu thường gặp:

- Chưa biết bắt đầu từ đâu: `atk:help` đọc dự án và chỉ ra một skill.
- Yêu cầu đến tay còn mập mờ: `atk:intake`, có tiêu chí rồi thì `atk:qa`.
- Mỗi người review một kiểu: `atk:convention`, rồi `atk:review` theo bộ quy ước đó.
- Người nghỉ là mất luôn kiến thức: `atk:handover` và `atk:onboard`.
- Bug cứ quay lại vì chưa bao giờ tìm ra nguyên nhân: `atk:fix`.
- Tính năng đến tay QA khi mới chỉ thấy xanh trên CI: `atk:init`, rồi `atk:verify`.
- Khách yêu cầu checklist bảo mật trước khi nghiệm thu: `atk:security --checklist`.

`atk:implement`, `atk:fix` và `atk:verify` phải có `.atk/profile.md` mới chạy; `atk:plan` có file
này thì cho ra plan tốt hơn. Các skill còn lại chạy được ngay trên một bản clone mới, không cần
thiết lập gì.

Các artifact nối được với nhau: skill nào cũng đọc artifact của bước trước nếu có, nhưng không skill
nào bắt buộc phải có.
