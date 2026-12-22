# Tổng quan các skill

Hai mươi lăm skill phủ vòng đời delivery của một team. Mỗi mục nói rõ skill sinh ra gì, khi nào nên
dùng, và khi nào không nên.

Nên đọc phần này trước khi áp dụng bộ kit: mỗi skill chạy độc lập được, và team có thể bắt đầu chỉ
với một skill.

Plugin `atkx` nằm cạnh `atk` có thêm hai skill không thuộc giai đoạn nào, `atkx:skill-eval` và
`atkx:doc-audit`, được mô tả sau skill cuối cùng của `atk`.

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
    subgraph L3["5-6. Làm và kiểm thử"]
        direction LR
        IM["implement"] --> V["verify"] --> R["review"] --> Q["qa"] --> RC["run-cases"]
        R -.->|Có phát hiện chặn| IM
    end
    subgraph L4["7-8. Phát hành, vận hành, rút kinh nghiệm"]
        direction LR
        RL["release"] --> IC["incident"] --> RT["retro"]
    end
    L0 --> L1 --> L2 --> L3 --> L4
    L4 -.-> NC["Chu kỳ sau<br/><small>bắt đầu lại từ intake</small>"]
```

Bốn skill đáp lại một sự kiện chứ không nằm trong phase nào: `fix` khi có lỗi được báo, ở bất kỳ
điểm nào; `security` theo lịch định kỳ, hoặc trước hay sau một lần phát hành; `onboard` khi có người vào; `handover` khi có người rời đi, hoặc một phase kết thúc.
`help` thì đáp lại một câu hỏi: nên chạy skill nào trong số còn lại, đọc từ trạng thái của dự án.
`orchestrate` đưa nhiều phần việc đi qua các phase cùng lúc, chạy các skill còn lại thành từng job.

`atk:init` chạy một lần cho mỗi dự án. Nó viết ra `.atk/profile.md`, file cho các skill có động tới
mã nguồn biết dự án này test thế nào, build ra sao và chia tầng thế nào. `atk:implement`, `atk:fix`
và `atk:verify` dừng nếu thiếu nó. `atk:plan` vẫn chạy tiếp nhưng nói rõ trong artifact phần nào là
suy đoán. Những skill còn lại chạy mà không cần tới nó.

---

## `atk:help`

**Sinh ra.** Không có file. Một câu trả lời trong phiên: skill nên chạy tiếp kèm dòng lệnh cần gõ,
bằng chứng trong dự án đứng sau lựa chọn đó, skill ấy cần gì trước, ai duyệt thứ nó sinh ra, và mọi
artifact còn đang chờ một người có tên, là người duyệt, hoặc tác giả nếu đó là một bản thiết kế nháp.

**Dùng khi.** Bạn không biết skill nào phù hợp, bạn muốn biết dự án đang chờ ai và việc gì đến tiếp
theo, hoặc bạn muốn biết một skill dùng để làm gì trước khi chạy nó. `/atk:help <skill>` giải thích một
skill; một câu hỏi thì đưa tình huống đó về một skill. Câu hỏi nào không skill `atk` nào lo được
nhưng có skill `atkx` lo được thì câu trả lời nêu skill đó, kèm lệnh cài nếu bạn chưa cài.

**Không dùng khi.** Bạn đã biết việc cần làm. "Giúp tôi sửa bug này" là `atk:fix`, còn một thành
viên mới bắt đầu vào dự án là `atk:onboard`, skill viết ra tài liệu họ sẽ làm theo.

**Thói quen tạo ra khác biệt.** Nó đọc trạng thái phê duyệt, không đọc danh sách file. Một yêu cầu
đang ở `IN REVIEW` thì chưa phải thứ để thiết kế dựa vào, nên câu trả lời gọi tên người nó đang chờ
chứ không gọi tên skill tiếp theo. Nó đọc các skill của chính kit lúc chạy, nên không bao giờ gợi ý
từ một bản sao đã cũ, và nó không bao giờ tự chạy thứ nó gợi ý: chạy skill nào là quyết định của
người hỏi.

---

## `atk:orchestrate`

**Sinh ra.** Một bản đề xuất ở `docs/records/orchestration/<date>-<ticket>-<slug>.md`: với mỗi phần
việc, nó đang ở đâu và chuỗi job `atk` nó còn cần, mỗi job kèm agent, cách chạy, và người trả lời câu
hỏi của job đó. Khi đề xuất được duyệt thì có thêm chính các job: mỗi phần việc một worktree và một
nhánh riêng, artifact dừng ở trạng thái mà skill của nó đặt, còn mã nguồn dừng ở một commit cục bộ
kèm báo cáo của `atk:review`. Trạng thái của lượt chạy nằm dưới `docs/derived/orchestrate/`, nơi git
không bao giờ stage.

**Dùng khi.** Một hoặc nhiều phần việc cần đi qua bộ kit, chẳng hạn một yêu cầu của khách, một thiết
kế đã duyệt và một kế hoạch đã sẵn sàng, và cần một bên điều phối thay vì một người tự chạy từng skill.
Một breakdown đã được xác nhận người phụ trách cũng biến các task của nó thành phần việc theo cách
này. `--concurrency <n>` giới hạn số phần việc chạy cùng lúc, `--sequential` chạy lần lượt từng job,
còn `--resume` liệt kê các lượt đã dừng giữa chừng để bạn chọn một lượt chạy tiếp.

`--unattended` tiếp tục làm khi không có ai trực để trả lời. Một cổng thuộc danh sách ngắn và cố
định, gồm một lựa chọn phương án trong bản nháp thiết kế hay kế hoạch mà không đổi user story hay
tiêu chí nào, lời xác nhận kế hoạch mức trung bình của một job sửa lỗi, hoặc việc chờ duyệt một bản
nháp sâu tối đa một artifact, chỉ được đi qua tạm khi mọi lens agent chỉ đọc của các vai trò sở hữu
cổng đó, đọc từ đầu, đều chọn đúng phương án mà skill của job đề xuất, hoặc khi chờ duyệt một bản
nháp thì phương án cố định là dựng tiếp trên bản nháp như đang viết. Câu hỏi vẫn để mở trong
artifact dưới tên người sở hữu, và mọi cổng lượt chạy gặp, đi qua tạm hay bị gác lại, đều thành một
mục trong một hàng đợi quyết định mà `--resume` hỏi trước tiên, từng mục được chính người đó chấp
nhận hay từ chối, mục bị gác lại thì được trả lời, còn mục mà người sở hữu không thể trả lời thì do
người duyệt của lượt chạy đóng lại. Nó không bao giờ trả lời một cổng, không duyệt artifact nào, không vượt consent
line, và đi qua tạm tối đa tám cổng mỗi lượt chạy; mọi cổng khác vẫn gác chuỗi của nó lại như trước,
và phần việc dựng trên một mục bị từ chối được làm lại từ commit gốc của mục đó theo phương án người
ấy chọn.

**Không dùng khi.** Chỉ có một phần việc và bạn muốn biết bước tiếp theo cho nó, đó là `atk:help`;
bạn muốn chia một epic thành các task có người phụ trách, đó là `atk:breakdown`; hoặc công việc không
có artifact của team và không có người duyệt, thứ nằm ngoài bộ kit này; hoặc dự án gồm nhiều
repository, trường hợp skill tạm thời từ chối.

**Thói quen tạo ra khác biệt.** Nó đề xuất trước khi chạy bất cứ gì, và nó chuyển lời chứ không trả
lời thay. Mọi câu hỏi phỏng vấn, lời nhắc duyệt và xác nhận kế hoạch mà một job gặp đều tới đúng
người được nêu tên, giữ nguyên văn; mọi artifact chờ người duyệt của chính nó trước khi job tiếp theo
dựa vào; và không gì rời khỏi repository cục bộ. Job chạy bằng agent trong các pane mà một công cụ
chia màn hình dòng lệnh mở ra, khi máy có công cụ đó; trong subagent của host khi không có; và lần
lượt từng job ngay trong phiên trong các trường hợp còn lại, nên không team nào bị chặn vì thiếu một
công cụ. Prompt quyền của chính CLI mà agent trong job dùng không phải cổng duyệt: bạn trả lời nó
ngay trong pane của job đó, điều phối viên không bao giờ trả lời thay, và khi kết thúc, cây làm việc
của bạn quay về nhánh lúc bắt đầu. Trước khi kết thúc, bạn được hỏi với từng nhánh có chạy
`atk:verify` trên nhánh đó không, lần lượt từng nhánh, và chọn sẵn `--baseline` cho bản sửa lỗi có
triệu chứng là output runtime.

---

## `atk:init`

**Sinh ra.** File `.atk/profile.md` trong dự án. Nó ghi hình dạng của dự án, kèm bảng các repo thành
viên khi dự án trải trên nhiều repository; lệnh test, build và lint của từng app, bố
cục các tầng kèm tài liệu chuẩn và module mẫu cho mỗi tầng, các thư mục docs, tracker và nơi đặt tài
liệu đặc tả, cùng ai duyệt cái gì. Mục cuối nói cách khởi động ứng dụng và cách xác nhận một tác động
đã thật sự xảy ra trong dữ liệu. Nếu dự án có template spec riêng, bảng các loại tài liệu ghi từng
template ở cột `Template`, do skill đề xuất từ các file nó tìm thấy và một người xác nhận.

**Dùng khi.** Một team cài `atk` vào dự án lần đầu, và dùng lại khi dự án đã đi xa hơn những gì
profile đang ghi. Cờ `--audit` đối chiếu profile hiện có với repo và không sửa gì, và báo đường dẫn
`Template` nào không còn tồn tại hoặc không được git theo dõi, cùng dòng `Version rule` đã cũ
vì loại tài liệu đó nay đã có template; nếu người dùng trả lời các điểm lệch ngay trong phiên, lần
chạy báo ra rồi tiếp tục thành một lần cập nhật.

**Không dùng khi.** Bạn muốn cấu hình kit một lần cho mọi dự án. Một profile chỉ đúng với một dự án
và được commit cùng dự án đó; bản thân kit không giữ sự thật nào của dự án.

**Thói quen tạo ra khác biệt.** Nó đọc repo trước khi hỏi. Câu nào mà file manifest, workflow CI hay
thư mục test đã trả lời được thì nó không đem ra hỏi người. Phần không file nào trả lời được sẽ thành
`TBD` kèm tên người nợ câu trả lời, chứ không thành một phỏng đoán. Nó cũng xác định gốc dự án trước
khi đọc bất cứ thứ gì, nên một parent repository chứa nhiều repo của các team, và một thư mục không
thuộc repository nào, đều được nói thẳng ra kèm việc profile đặt ở đó làm được gì và không làm được
gì, trước khi file được ghi.

---

## `atk:tailor`

**Sinh ra.** File `.atk/overrides/<skill>.md` trong dự án: điều team này muốn một skill làm khác đi,
viết thành mục `## Before`, mục `## After`, hoặc cả hai, kèm tên vai trò sở hữu thứ skill đó sinh ra
đứng ở dòng người duyệt. File chỉ có hiệu lực khi người duyệt đó chuyển nó sang `APPROVED`, trước
đó thì chưa. Với cờ `--feedback` thì thứ sinh ra là một bản ghi, đặt tại
`docs/derived/feedback/<skill>-<date>.md`, theo một bộ khung cố định: lần chạy nằm trong một bảng,
các phát hiện được đếm và chia theo chỗ mỗi phát hiện thuộc về, mỗi phát hiện một dòng mang mức
nghiêm trọng và dòng định nghĩa nó dẫn ra, một mục riêng cho từng phát hiện, và số bước của skill đã
chạy trên tổng số bước.

**Dùng khi.** Team cứ phải sửa đi sửa lại cùng một chỗ trong kết quả của một skill, khi khách hàng
hoặc một chuẩn nội bộ thêm một bước mà kit không biết, hoặc khi một file ghi đè viết từ trước không
còn khớp với skill nó thuộc về. Cờ `--audit` duyệt mọi file ghi đè trong dự án và không sửa gì. Cờ
`--feedback` nhận một lần chạy hỏng rồi xếp từng phát hiện vào một trong ba chỗ: file ghi đè của
team này, bản ghi gửi người viết ra skill đó, hoặc không chỗ nào; bản ghi chỉ rời khỏi dự án khi
được hỏi. Skill đó không nhất thiết phải thuộc kit: một lần chạy skill của chính dự án hay của kit
khác cũng được ghi y như vậy, trừ phần ghi đè, vì chỉ skill `atk` mới đọc file ghi đè. Gọi
`--feedback` mà không kèm tên skill thì nó lấy skill từ phiên làm việc, hỏi lại khi trong phiên có
nhiều skill của kit đã chạy, và hỏi thẳng khi không có skill nào. `--feedback <skill> --runs [<dir>]`
đọc các run trace mà mọi skill để lại trong `docs/derived/traces/<skill>/` thay cho phiên làm việc,
đếm những gì lặp lại giữa các lần chạy, như một bước bị bỏ qua, một lần chờ lâu, một lần chạm trần,
một chỗ bị sửa tay nhiều lần, dưới dạng "9 trên 12 lần chạy" kèm các lần chạy làm chứng, rồi xếp từng
mẫu lặp theo đúng cách trên; `--since <YYYY-MM-DD>` chỉ giữ các trace từ ngày đó trở đi. Nó không xóa
gì trong lúc đọc; khi record đã ghi xong, nó đề nghị xóa những trace cũ nhất của skill ấy vượt quá hai
mươi, và chỉ xóa khi được đồng ý. Không lượt chạy nào khác xóa trace.

**Không dùng khi.** Luật nói về mã nguồn chứ không nói về skill. "Mọi pull request phải có test" là
thứ một người không cài kit vẫn kiểm được, nên nó là một dòng `CONV-NNN` do `atk:convention` viết và
`atk:review` thi hành. "`atk:review` nên kiểm thêm phần i18n của đội mình" là luật về skill và thuộc
về đây. Khi cả hai cách đọc đều hợp, luật về mã nguồn thắng.

**Thói quen tạo ra khác biệt.** Nó biết từ chối. `plugins/atk/shared/project-overrides.md` liệt kê mười thứ phần
ghi đè không bao giờ được gỡ, trong đó có dòng người duyệt, luật một skill không quyết thứ mà một vai
sở hữu, và ranh giới xin phép trước khi bất cứ gì rời khỏi repo cục bộ. Chỉ dẫn bị từ chối không bị
bỏ trong im lặng: skill nói rõ nó phạm điều nào trong mười điều, rồi đề nghị thứ gần nhất mà không
phạm, thường là một chỉ dẫn đưa quyết định ra sớm hơn thay vì một chỉ dẫn tự quyết.

---

## `atk:intake`

**Sinh ra.** Một tài liệu yêu cầu: trích nguyên văn yêu cầu gốc, mô tả hành vi hiện tại có dẫn đường
dẫn file, các user story, tiêu chí nghiệm thu dạng `Given / When / Then`, danh sách nằm ngoài phạm
vi, các giả định được đánh dấu rõ là giả định, và câu hỏi còn treo kèm tên người phải trả lời.

**Dùng khi.** Yêu cầu tới dưới dạng tin nhắn, biên bản họp, mail hoặc một ticket một dòng, và team
chưa bắt đầu được từ đó. Cũng dùng khi hai người đọc cùng một ticket mà hiểu khác nhau, và khi yêu
cầu là một design Figma: `--design <figma-url>` đọc design, ghi lại những khung màn hình đã đọc, và
biến những gì người dùng thấy trên đó thành story, còn thứ design không cho thấy thì được đề xuất kèm nguồn hoặc được hỏi.
Bảng thành phần của màn hình thuộc về `atk:spec --kind screen`, không thuộc skill này.

**Không dùng khi.** Yêu cầu đã chốt và đã viết ra; bạn cần con số ước lượng (`atk:estimate`) hoặc
hướng kỹ thuật (`atk:design-doc`).

**Thói quen tạo ra khác biệt.** Những tiêu chí kiểu "chạy đúng" hay "nhanh" bị từ chối chứ không
được ghi nhận cho qua. Chúng phải trở thành một con số, một trạng thái, một kết quả nhìn thấy được,
hoặc một câu hỏi còn treo.

---

## `atk:catchup`

**Sinh ra.** Với một epic: công việc là gì và làm cho ai, vì sao làm lúc này, cái gì trong và ngoài
phạm vi, một bảng liệt kê từng thứ công việc chạm tới kèm đường dẫn nó nằm và những vai chạm được
tới nó, ai quyết cái gì, những thuật ngữ người mới sẽ không hiểu, những chỗ dễ làm sai, và phần tự
kiểm hiểu bài mà dev phải trả lời trước khi viết dòng mã nào. Với một pull request: cùng bản
tóm tắt đó nhưng gói trong phạm vi diff, không có phần tự kiểm. Với một tài liệu, là file local,
đoạn văn bản dán vào, hoặc link được đọc qua một kết nối mà harness có: một trang tạm, nằm ngoài git,
giải thích tài liệu bằng lời dễ hiểu theo từng finding hoặc từng mục, giữ nguyên ID, mức độ và bằng
chứng của tài liệu, kèm bảng tổng hợp, thứ tự xử lý đề xuất có ghi tên người quyết định, và các câu
hỏi tài liệu còn để ngỏ. Trang của một review report đọc rộng hơn, không cần cờ nào: mỗi finding có
thêm phần What the repository says, gồm một kịch bản, chuyện đó có xảy ra trên thực tế không, vì sao
mã viết như vậy, và cách sửa thực sự tốn gì. Lớp này do agent đọc từ sáu nguồn có giới hạn tại commit
được review, dòng nào cũng trích `path:line`, giá trị nhạy cảm được che, và finding về credential thì
không có lớp này. Thêm `--findings` sau URL của một pull request thì skill giải thích bản
`atk:review` mới nhất đã đăng ở đó thay cho diff, và chỉ tính bản đó khi người viết là một người trong
phần Team hoặc khi người chạy skill xác nhận.

**Dùng khi.** Một người nhận epic mà họ không tham gia soạn, vào một việc đang chạy giữa chừng, hoặc
phải review một pull request ở mảng họ không nắm. Hoặc một người được giao một tài liệu phải hành
động theo mà không có chuyên môn: một security record của kit, báo cáo kiểm thử xâm nhập của bên thứ
ba, đặc tả của khách hàng.

**Không dùng khi.** Người đó mới với cả dự án chứ không riêng phần việc đang làm (`atk:onboard`),
bản thân yêu cầu còn mập mờ chứ không chỉ là lạ lẫm (`atk:intake`), tài liệu của khách hàng cần được
biến thành requirement chứ không chỉ để hiểu (cũng là `atk:intake`), hoặc thứ cần là một tài liệu ghi
lại phần việc đã merge nay làm những gì: đó là `atk:spec`, và nó phải còn đúng rất lâu sau khi bản
tóm tắt bị vứt đi.

**Thói quen tạo ra khác biệt.** Phần tự kiểm do dev trả lời, không phải do skill điền sẵn. Một bản
tóm tắt không bắt ai phản hồi là bản tóm tắt không ai đọc.

---

## `atk:estimate`

**Sinh ra.** Point và giờ cho từng task, tính năng hay màn hình, mỗi con số kèm căn cứ và độ tin
cậy, cùng phần buffer rủi ro hiện rõ thành một dòng riêng, và tổng được tách theo discipline (BE,
FE, QA) cả bằng point lẫn giờ, với sheet tính bằng giờ thì ghi thêm cả man-day. Capacity và cam kết sprint không nằm ở đây: PM tính
chúng trong buổi sprint planning từ các con số này và nhân lực của team. Bên cạnh sheet, skill giữ
một snapshot có ngày của các việc tương tự trên tracker ở `docs/derived/estimate/`, nằm ngoài git,
được lần chạy sau làm mới và thay cho tracker khi tracker không truy cập được.

**Dùng khi.** Trước buổi sprint planning, khách hỏi mất bao lâu, hoặc phạm vi đổi và cần ước lượng
lại.

**Không dùng khi.** Các hạng mục chưa có tiêu chí nghiệm thu, cả trên ticket lẫn trong thiết kế mà
ticket liên kết tới hay pull request nhắc tới ticket. Skill sẽ đánh dấu `NEEDS INTAKE` thay
vì đoán, đó là câu trả lời đúng nhưng không phải câu bạn muốn nghe.

**Thói quen tạo ra khác biệt.** Mỗi con số đều mang theo căn cứ của nó, thường là một hạng mục tương
tự trong quá khứ cùng thời gian thực tế đã bỏ ra, đọc trên tracker trước rồi mới đến lịch sử git. Con số không có căn cứ thì không tranh luận được và cũng
không học được gì từ nó.

---

## `atk:design-doc`

**Sinh ra.** Tài liệu thiết kế kỹ thuật: hiện trạng có trích dẫn `path:line`, tiêu chí ra quyết
định, từ hai phương án trở lên được so sánh, mô hình dữ liệu và API contract được chọn, migration và
cách rollback, rủi ro, các câu hỏi còn mở kèm tên người trả lời từng câu, danh sách người phải
review, cùng ADR tương ứng.

**Dùng khi.** Trước khi implement bất cứ thứ gì đụng tới schema, một public contract, một module
dùng chung, hoặc nhiều hơn một service. Khi profile ghi `Contract: first`, thiết kế nêu contract ở
dạng tóm tắt và ghi tên các tài liệu tham chiếu mà `atk:spec --from` viết ra từ nó, cùng mọi tài
liệu khác mà thay đổi làm sai đi, thay vì chép mọi field hai lần. Thiết kế nào cũng kết thúc bằng
các câu hỏi còn mở, mỗi câu ghi tên người phải trả lời.

`--spike "<question>"` đi trước khi các phương án chưa thể chấm điểm cho tới khi tìm ra một điều gì
đó: một thư viện có làm đúng như trang của nó nói không, dữ liệu thật có migrate kịp trong khung giờ
không. Nó trả lời đúng một câu hỏi đó trong một giới hạn thời gian do một người đặt ra, giữ mọi
prototype ở ngoài thay đổi, và kết thúc bằng một bản ghi spike kèm khuyến nghị chứ không phải một bản
thiết kế.

`--challenge` chạy trước khi thiết kế được đưa đi review: mỗi vai trò phải ký duyệt nó, TL, BrSE/BA,
QA, SRE, cùng một góc nhìn bảo mật khi thiết kế chạm tới ranh giới tin cậy, được giao cho một agent
đọc bản nháp mà không biết gì về cuộc trò chuyện, và nêu ra điều vai trò đó sẽ nêu. Những phản biện
còn đứng vững sau khi đối chiếu với code được trả lời là đã sửa, hoặc để mở cho người giữ vai trò đó,
trong một mục `Pre-review objections` nói rõ đây không phải một lượt review và không phải sự phê duyệt.

`<design-path> --answer` ghi câu trả lời cho các câu hỏi mở đó khi thiết kế ở `DRAFT` hay `IN REVIEW`: giữ
nguyên lời người trả lời, kèm tên người đó, trong mục con `Answered`, và sửa theo mọi mục mà câu trả
lời làm thay đổi, kể cả ADR. Thiết kế được sửa tại chỗ cho tới khi `APPROVED`, sau đó thì thay bằng
bản mới. Câu trả lời đến từ người khác người được nêu tên, hay câu trả lời mới trả lời được một
phần câu hỏi, đều phải được approver giải quyết trước khi thiết kế được duyệt; tên chỉ khớp một phần
với người được nêu tên thì vẫn tính là người khác cho tới khi được xác nhận. Khi chỉ nhận đường dẫn của một thiết kế
còn ở `DRAFT`, skill viết tiếp bản nháp từ mục đầu tiên còn thiếu hoặc nhận bản sửa của tác giả, và
chạy được `--challenge` cùng `--adr` trên đó.

**Không dùng khi.** Thay đổi nhỏ, cục bộ và dễ quay lui. Viết design doc cho một sửa đổi hai file
tốn hơn phần nhận lại.

**Thói quen tạo ra khác biệt.** Một phương án thì là kế hoạch, không phải thiết kế. Tài liệu bắt
buộc có cả phương án mà team sẽ chọn theo quán tính, và nói rõ vì sao nó thua.

---

## `atk:spec`

**Sinh ra.** Tài liệu tham chiếu mà đội còn đọc rất lâu sau khi công việc sinh ra nó đã merge: API
contract theo từng resource trong `docs/api/`, schema theo từng bảng trong `docs/database/`, hành
vi của từng tính năng trong `docs/features/`, và các thành phần của từng màn hình trong
`docs/screens/`, mỗi thành phần một dòng, đọc từ design Figma của màn hình đó. Mỗi chủ thể một file,
đặt tên theo chủ thể, ghi đè tại chỗ. Cờ `--check` báo chỗ tài liệu và code không khớp nhau, với
màn hình thì báo cả khi design đã đổi, và không sửa gì.

Bên cạnh đó, ở nơi hình dạng lấy từ template của kit hoặc dự án đã có sẵn, còn hai tài liệu không
phải là một chủ thể: `docs/api/conventions.md`, chứa các mã trạng thái, cấu trúc body lỗi và các mã
lỗi mà mọi tài liệu resource dẫn tới thay vì chép lại, và `docs/database/index.md`, liệt kê mọi bảng
kèm tài liệu của nó và một `erDiagram` có tên khớp từng ký tự với tài liệu của các bảng. Spec màn hình
có thêm bảng Events, ghi màn hình làm gì khi mở, khi người dùng thao tác và khi có lỗi, và mỗi thành
phần có thể ghi endpoint mà nó gọi. Có vài quy tắc áp dụng dù tài liệu chép hình dạng từ đâu, và
`--check` báo mọi chỗ vi phạm: phần nào không áp dụng thì ghi `N/A` kèm lý do, endpoint cần xác thực
thì liệt kê `401` và `403` ở nơi tài liệu có liệt kê các kết quả trả về, body ví dụ phải parse được,
không giá trị nào trong tài liệu, từ ô bảng, request mẫu đến dòng lịch sử thay đổi chứ không riêng
body ví dụ, chứa secret thật, dữ liệu của người thật hay host nội bộ, và cột `*_id` không có khóa
ngoại thì ghi lý do.

Nếu dự án có template spec riêng và ghi tên chúng trong profile, một thư mục còn trống sẽ lấy hình
dạng từ template đó thay vì từ template của kit. Khối thông tin đầu file của template được giữ
nguyên, và các trường của kit được thêm vào bên cạnh. Bảng lịch sử thay đổi có thêm một dòng, số
phiên bản tăng theo quy tắc của template. Những gì kit vẫn cần, như câu hỏi mở, dấu chưa triển khai,
mã định danh của từng thành phần trong design màn hình, được đặt vào chỗ hình dạng đó dành cho ghi
chú. Skill không bao giờ điền một trường ghi nhận việc phê duyệt. Khi Tech Lead trả lời một file có
sẵn trong thư mục spec có phải là tài liệu quy ước API, chỉ mục schema hay template không, skill ghi
câu trả lời đó thành một dòng trong profile, kể cả profile đã được duyệt, để không phải hỏi lại;
quy tắc tăng phiên bản do Tech Lead đưa ra cũng được ghi như vậy khi hình dạng không lấy từ template
nào. Khi các tài liệu có sẵn trong một thư mục không cùng một hình dạng, skill theo hình dạng mà
nhiều tài liệu dùng nhất, nếu hòa thì theo tài liệu được commit gần nhất, và nói rõ điều đó trong
phần tóm tắt; nếu git không phân định được thì skill dừng ghi, hỏi approver chọn hình dạng nào và ghi câu trả lời vào
profile.
Chạy lại khi code chưa đổi kể từ lần ghi trước, skill không sửa dòng nào mà liệt kê những gì mới thấy
trong phần tóm tắt, nên phiên bản của tài liệu chỉ tăng khi code thật sự thay đổi.

Tài liệu trích code theo khai báo, như `internal/member/handler.go#Handler.Create`, theo key cấu hình
hoặc anchor của tiêu đề, không bao giờ theo số dòng, vì số dòng hết đúng ngay khi có ai sửa phía
trên nó. Mỗi lần ghi đều chuyển các `path:line` còn sót trên toàn tài liệu: skill đọc code tại commit
đã viết trích dẫn đó, đối chiếu khai báo tìm được với câu văn trích nó, và trích dẫn nào không xác
định được thì liệt kê trong phần tóm tắt chứ không đoán. `--check` báo trích dẫn có tên đã mất là
trích dẫn cũ, không phải drift.

**Dùng khi.** Dự án chưa có contract nào được viết ra, một thay đổi đã merge bỏ quên tài liệu, hoặc
không ai còn tin vào tài liệu nữa. Cờ `--sync` gấp thay đổi trên nhánh hiện tại vào đúng những tài
liệu mà nó đụng tới. Với dự án có profile ghi `Contract: first`, còn dùng khi contract phải có trước
code: `--from <design-path>` viết tài liệu từ một design đang được review, đánh dấu
`implemented: no`, để frontend, backend và QA cùng làm theo một trang trong lúc code đuổi kịp. Nó
cũng tìm trong docs những tài liệu mà design làm sai đi nhưng không nêu tên, liệt kê những tài liệu
đã có mà design nêu tên nhưng chưa ai viết lại, rồi hỏi nên viết luôn tài liệu nào trong cùng lượt
chạy.
Và khi BrSE cần một spec màn hình để duyệt: `--kind screen --design <figma-url>` soạn bản nháp từ
khung màn hình trong Figma, đề xuất những gì design không cho thấy kèm nguồn, và hỏi phần còn lại, có tên người trả lời.
Nếu agent không có kết nối tới Figma, skill nói rõ điều đó rồi đọc một thư mục ảnh export thay thế.
Chạy lại sau khi design đổi thì chỉ những dòng đổi được viết lại.

**Không dùng khi.** Câu hỏi vẫn là chọn hướng nào. Đó là việc của `atk:design-doc`, vốn so sánh
phương án rồi dừng lại; skill này mô tả thứ đã thực sự làm, hoặc, khi làm contract-first, thứ design
đã thống nhất. Cũng không viết từ ticket hay từ design còn nháp: `--from` chỉ nhận design đang có
người review.

**Thói quen tạo ra khác biệt.** Hình dạng tài liệu lấy từ những tài liệu dự án đang giữ, không lấy
từ kit. Một đội đang có 29 file API cùng một hình dạng là đã có quy ước, và file thứ ba mươi khác
hình dạng làm họ tốn hơn phần thời gian nó tiết kiệm được.

---

## `atk:breakdown`

**Sinh ra.** Các task, mỗi task một sản phẩm bàn giao, có người nhận, kèm đồ thị phụ thuộc với
đường găng được đánh dấu, các làn chạy song song có khai báo file mà mỗi làn sở hữu, và định nghĩa
hoàn thành cho từng task.

**Dùng khi.** Trước khi sprint bắt đầu, hoặc bất cứ khi nào công việc phải chia cho nhiều người.

**Không dùng khi.** Một người làm trọn trong một ngày.

**Thói quen tạo ra khác biệt.** Hai làn chạy song song không được sở hữu cùng một file, cùng một
chuỗi migration hay cùng một file config dùng chung. Khi buộc phải vậy, skill xếp chúng nối tiếp và
nói rõ ra, đó chính là thứ ngăn cú merge conflict mà không ai lường trước.

---

## `atk:convention`

**Sinh ra.** Quy ước của team được rút ra từ chính code và lịch sử git của team, mỗi quy tắc được
phân loại `ENFORCED` (công cụ chặn), `REVIEWED` (người kiểm trong review) hay `ASPIRATIONAL` (không
ai kiểm), kèm công cụ có thể tự động hóa những quy tắc đang phải kiểm bằng tay. Trước đó skill nêu
ra các ngôn ngữ và công nghệ repo dùng, mỗi cái kèm file làm bằng chứng, rồi xếp quy tắc theo từng
cái. Dự án chưa ghi gì thì nhận `docs/standards/`: mỗi công nghệ một tài liệu, cộng một `index.md`
mang review checklist. Khi một công nghệ làm hai việc khác nhau ở hai layer trong profile, chẳng hạn
TypeScript ở client và ở server, các quy tắc khác nhau giữa hai bên được ghi vào
`docs/standards/<layer>/<tech>.md`; layer là của chính dự án, không phải bộ backend, frontend,
mobile cố định. Một team đã có sẵn bộ tài liệu chuẩn thì phần phân loại đó được viết vào
chính bộ tài liệu ấy, theo đúng hình dạng team đang dùng: `docs/standards/` và `docs/conventions.md`
là giá trị mặc định của kit, không phải địa chỉ mà mọi dự án phải chuyển sang. Nếu dự án chưa có `CONTRIBUTING.md`, template pull request hay `CODEOWNERS`, skill đề
nghị soạn và chỉ ghi những file bạn chọn; cờ `--scaffold` đưa ra đề nghị đó mà không chạy lại cả
lượt rút quy ước. File bạn đã có thì để yên, trừ khi chạy `--sync`: lúc đó skill chỉ ra chỗ
checklist hay danh sách người sở hữu đã tụt lại và đề nghị đúng phần thay đổi đó. Cờ `--audit` còn
báo về các nguồn đứng sau đề xuất: nguồn nào đã mất, nguồn nào đã đổi kể từ lần cuối có người kiểm,
và đề xuất nào chưa ai duyệt; `--sync` đưa ra phần thay đổi mà một nguồn đã đổi sẽ gây ra, còn nguồn
đã mất thì thành câu hỏi mở.

**Dùng khi.** Chưa có quy ước viết ra, quy ước đã viết không còn khớp với code, review cứ lặp đi
lặp lại cùng một comment, hoặc repo chưa có `CONTRIBUTING.md`, template pull request và
`CODEOWNERS`.

**Không dùng khi.** Bạn muốn một style guide được áp thẳng vào dự án mà không ai duyệt. Với
`--suggest`, skill đề xuất quy tắc từ một danh sách các bộ chuẩn đã công bố cho stack nó nhận ra,
kèm link tới từng nguồn và không bao giờ chép văn bản của nguồn, và mọi đề xuất nằm chờ trong mục
đề xuất tới khi Tech Lead chấp nhận. Thứ code cho thấy và thứ một tài liệu bên ngoài khuyến nghị
được giữ tách riêng.

**Thói quen tạo ra khác biệt.** Nhóm `ASPIRATIONAL`. Một quy tắc không ai kiểm được gọi đúng tên như
vậy, thay vì để nó trông như chính sách. Các quy tắc `REVIEWED` được viết theo định dạng bản ghi
trong `plugins/atk/shared/review-checklist.md`, đó là thứ cho phép `atk:review` trích dẫn chúng theo ID.

---

## `atk:plan`

**Sinh ra.** Mã nguồn hiện đang làm gì, kèm đường dẫn file; các phase mà mỗi phase kết thúc bằng thứ
người review nhìn được; các bước bên trong một phase mà mỗi bước để lại cây mã vẫn chạy được; mỗi
bước động vào đâu và được kiểm bằng gì; phần cố ý để ngoài phạm vi; và phần còn chưa rõ kèm tên người
phải trả lời.

**Dùng khi.** Trước khi bắt đầu một phần việc đủ lớn để cần chia chặng, hoặc khi tiếp quản thứ do
người khác thiết kế mà các bước không hiển nhiên. Cờ `--review` hướng đúng cách đọc đó vào một bản
kế hoạch đã viết sẵn, kể cả bản nằm trong pull request, và ghi báo cáo ra
`docs/derived/reviews/plan-<slug>-<date>.md` thay vì một bản kế hoạch mới; cờ `--comment` đăng kết quả
lên pull request mang bản kế hoạch đó, đưa danh sách ra trước rồi đăng khi được đồng ý. Cờ
`--challenge` giao bản kế hoạch đã viết cho mỗi góc nhìn một agent: dừng giữa chừng, giả định, phạm
vi, và bảo mật khi kế hoạch đi qua một ranh giới tin cậy. Mỗi phản biện được giữ lại đều có câu trả
lời `Changed` hoặc `Open` ngay trong kế hoạch, và phản biện về phạm vi không bao giờ xóa một bước mà
thành câu hỏi mở cho người sở hữu yêu cầu. Không có cờ này, lúc bàn giao skill vẫn nói có nên phản
biện hay không, và vì sao. `<plan-path> --answer` ghi câu trả lời cho các câu hỏi mở của kế hoạch,
mỗi câu kèm người trả lời và ngày trả lời, và chỉ sửa những phase mà câu trả lời làm thay đổi. Sau
đó skill đọc lại kế hoạch rồi nói lại có nên phản biện hay không, vì một câu trả lời có thể kéo theo
cả một migration.

**Không dùng khi.** Việc phải chia cho nhiều người, đó là `atk:breakdown`; hoặc việc chỉ là một thay
đổi trong một file, khi bản kế hoạch tốn hơn chính phần việc. Soát phần mã sinh ra từ một bản kế
hoạch là việc của `atk:review`.

**Thói quen tạo ra khác biệt.** Một phase không kết thúc được bằng thứ đem duyệt được thì không phải
phase, mà là một quãng nghỉ. Các bước được xếp sao cho cây mã vẫn chạy ở mọi ranh giới, và chính điều
đó khiến việc dừng giữa chừng trở nên an toàn. Và bản kế hoạch được đọc lại trước khi bàn giao: mở
từng đường dẫn nó trích, đối chiếu từng thư viện nó giả định là đã có với chính kho mã. Mỗi nhận
định về cách mã hiện có chạy được lần theo từ điểm vào đến đích, và mọi nơi đang dùng những gì kế
hoạch thay đổi được đếm và liệt kê. Điều gì các bước đó không xác nhận nổi thì thành câu hỏi mở kèm
tên người, thay vì lặng lẽ biến mất. Chỗ nào được sửa trong lúc đọc lại thì dạng cũ được tìm lại
trong mọi file của kế hoạch, không chỉ trong file vừa sửa.

---

## `atk:implement`

**Sinh ra.** Mã nguồn, cộng một bản ghi triển khai sẽ trở thành phần mô tả pull request: đã đổi gì và
vì sao, phủ những bước nào trong kế hoạch, lệnh đã chạy cho từng tầng kèm output của nó, bước dọn mã
đã đổi những gì, và phần cố ý chưa làm. Trong lúc chạy, một progress log trong
`docs/derived/implement/` ghi từng vòng review, và từng bước khi không có kế hoạch, để một lần chạy
dừng giữa chừng có thể chạy tiếp.

**Dùng khi.** Một ticket, một bản kế hoạch, hoặc một yêu cầu đã mô tả rõ đã sẵn sàng để làm, và câu
hỏi còn lại là làm thế nào chứ không phải làm cái gì.

**Không dùng khi.** Yêu cầu còn mập mờ (`atk:intake`), hoặc phần việc là truy nguyên nhân một lỗi
(`atk:fix`).

**Thói quen tạo ra khác biệt.** Cổng kế hoạch có ba mức chứ không phải hai nhánh. Thay đổi nhỏ đi
thẳng vào code. Thay đổi vừa thì gọi `atk:plan`, xác nhận bằng một câu, rồi đi tiếp. Chỉ thay đổi
chạm vào schema, hợp đồng công khai, nhiều service, hoặc còn một quyết định kiến trúc bỏ ngỏ mới dừng
chờ người duyệt. Soạn một danh sách bước thì không cần người duyệt; quyết kiến trúc thì cần.

Khi lượt kiểm chứng đã xanh, thay đổi được đưa qua khả năng dọn mã có sẵn của harness, `/simplify`
trên Claude Code, trước khi gọi review: người review nên dành lượt đọc cho hành vi, chứ không phải
cho đoạn trùng lặp mà tác giả tự bỏ được. Trên harness không có khả năng đó, bản ghi nói rõ bước này
đã không chạy, thay vì để nó biến mất không dấu vết.

Phát hiện `BLOCKING` mà tác giả không đồng ý vẫn giữ nguyên mức, và công việc dừng lại ở commit:
thay đổi được commit trên máy qua `atk:git`, nhưng không push, không mở PR cho tới khi Tech Lead trả
lời. Người dùng được nói thẳng điều đó thay vì bị hỏi có push không. Lần review thứ hai sau một vòng
sửa xem xét các bản sửa và những gì chúng chạm tới, chứ không chỉ chạy lại đúng lượt kiểm tra đã nêu
phát hiện. Khi vòng review kết thúc sạch, người dùng được hỏi ngay trong chat có chạy `atk:verify`
bây giờ không; chưa có câu đồng ý thì không chạy gì, và bản ghi nói rõ câu trả lời và ai trả lời.

---

## `atk:fix`

**Sinh ra.** Lỗi được ghi lại nguyên văn, spec mà bug được log theo được tìm ra và trích lại,
nguyên nhân được chứng minh chứ không phải đoán, và một lượt kiểm xem hành vi hiện tại có phải là
quyết định ai đó đưa ra có chủ ý, hay hai quyết định đã ghi lại trái nhau. Sau đó là thay đổi nhỏ
nhất gỡ được nguyên nhân, kiểm chứng theo tầng, gọi review team lên đúng thay đổi đó rồi sửa những
gì nó chặn, và báo cáo nói rõ đã kiểm những gì và chưa kiểm những
gì. Trong lúc chạy, một progress log trong `docs/derived/fix/` ghi từng giả thuyết đã được chứng minh
hay bị loại, để lần chạy tiếp theo không lặp lại chúng và không đếm lại giới hạn ba giả thuyết từ đầu.

**Dùng khi.** Có một bug report, một test đang đỏ, một endpoint hay một màn hình hỏng, hoặc một cuộc
điều tra phải kết thúc bằng lời giải thích chứ không phải phỏng đoán.

**Không dùng khi.** Production đang chết ngay lúc này: `atk:incident` điều phối cuộc ứng cứu, còn
skill này nằm bên trong đó. Hoặc chẳng có gì hỏng và mã chỉ đang khó chịu, vốn không phải một lỗi.

**Thói quen tạo ra khác biệt.** Không file nào đổi trước khi nguyên nhân được chứng minh, và chính
việc chứng minh cũng có trần: ba giả thuyết bị loại thì skill dừng lại và giao cuộc điều tra cho một
người có tên, vì thứ còn lại sau ba lần loại thường nằm trong đầu ai đó chứ không nằm ở một lượt tìm
kiếm nữa. Cờ `--investigate-only` tồn tại vì lời giải thích thường đã là toàn bộ sản phẩm cần giao,
và dừng ở đó là một kết quả hợp lệ chứ không phải một việc dang dở. Bước dọn mã sau lượt kiểm chứng
ở đây hẹp hơn mọi chỗ khác trong kit: nó chỉ chạm đúng những dòng bản vá đã chạm, vì một bản vá mang
kèm một lượt dọn dẹp cả file xung quanh thì không revert gọn được vào ngày cần revert. Sau đó
`atk:review` đọc diff giống như cách `atk:implement` cho đọc: kiểm chứng chỉ hỏi bản vá có chạy đúng
không, còn chỉ review mới hỏi bản vá vừa khẳng định thêm điều gì, chẳng hạn một câu trong tài liệu
tham chiếu mà một nhánh của code chưa làm đúng. Cờ `--no-review` bỏ lượt gọi đó và để lại trong báo
cáo một dòng ghi tên người phải review. Khi sửa một quy tắc mà agent làm theo, bản sửa chọn dạng hẹp
nhất trong ba dạng: sửa câu sai, bỏ câu đoán mò cho một trạng thái mà mặc định của quy tắc 5 trong
`shared/team-roles.md` đã trả lời đúng, hoặc thêm quy tắc. Câu sai mà chính nó là câu đoán mò như
vậy thì bị bỏ đi chứ không viết lại, và dạng bỏ câu chỉ áp cho quy tắc của chính kit, vì quy tắc 5
chỉ chi phối những quy tắc đó. Chỉ thêm quy tắc khi hai dạng đầu không gỡ được phát hiện, hoặc khi
hậu quả thuộc năm loại mà review không bao giờ hạ mức. Báo cáo ghi rõ dạng đã chọn, nên bản sửa
không bao giờ nhận nguyên quy tắc mà review gợi ý khi chưa cân những trạng thái mới mà chính quy tắc
đó mở ra.

Mọi báo cáo có phần kiểm chứng bản sửa đều có mục trước và sau: với mỗi hành vi đã sửa, input, code
gốc đã làm gì và bản sửa làm gì, ở cùng một dạng, kèm output nguyên văn của chính hệ thống đặt dưới
bảng và một cặp được nhắc lại trong `In short`. Test đỏ chuyển xanh chứng minh nguyên nhân cho người
review đọc code; còn cặp trước và sau cho người yêu cầu sửa thấy được điều đã thay đổi. Khi triệu
chứng là output runtime, skill giữ lại một mẫu output của code gốc trước khi đổi bất cứ thứ gì, lấy
từ stack local đang chạy sẵn, đã che giá trị nhạy cảm và dùng giá trị tổng hợp. Lỗi build lấy output
của compiler làm cặp, còn hàng không có cả hai thì ghi lý do. Khi vòng review kết thúc sạch, người
dùng được hỏi ngay trong chat có chạy `atk:verify` không, thay vì skill tự quyết rằng không cần.

Cờ `--findings`, đặt sau URL của một pull request hoặc đường dẫn một review report local, biến lần chạy
thành một lượt phân loại các phát hiện của `atk:review`. Skill gọi `atk:catchup` để có phần giải thích
dễ hiểu, cùng tác giả đi qua từng phát hiện, và ghi mỗi câu trả lời theo một trong bốn loại mà lần
review sau đọc lại: fixed, deferred, declined hoặc disputed; câu "chờ một người" được đăng thành
deferred kèm tên người đó và câu hỏi. Skill soạn trả lời cho từng thread và chỉ đăng khi được đồng ý,
trả lời `fixed` chỉ đăng sau khi đã push, rồi sửa những phát hiện tác giả chọn ngay trên nhánh của
pull request đó, không mở pull request thứ hai. Báo cáo sửa lỗi lần nào cũng được viết, có mục Findings
answered, kể cả khi không sửa gì.

---

## `atk:verify`

**Sinh ra.** Ứng dụng được khởi động đúng cách dự án này khởi động nó, rồi được tác động bằng
request thật. Tác động sinh ra được khẳng định trong dữ liệu chứ không phải trong mã trạng thái, màn
hình được đối chiếu với bản thiết kế khi truyền `--ui`, và báo cáo nói rõ đã chứng minh được gì, chưa
chứng minh được gì. Trong lúc chạy, một progress log trong `docs/derived/verify/` ghi từng vòng, để
lần chạy tiếp theo tính cả những vòng đã dùng vào giới hạn ba vòng.

**Dùng khi.** Bộ test đã xanh mà chưa ai nhìn thấy tính năng chạy, trước khi chuyển ticket cho QA,
hoặc trước khi một bản release đi ra. Với `--env`, để kiểm tra hoặc tái hiện một ticket trên môi
trường development hay staging đã deploy.

**Không dùng khi.** Profile chưa có mục `Verify` nói cách khởi động ứng dụng và cách xác nhận một tác
động, với lượt chạy không có `--env`. Skill dừng thay vì đoán lệnh khởi động, vì một lệnh đoán mà thoát
0 sẽ được đọc như bằng chứng. Hoặc khi có một file test case đã duyệt cần chạy trên môi trường đã
deploy và ghi record cho QA lead: đó là việc của `atk:run-cases`.

**Thói quen tạo ra khác biệt.** Một mã 200 không phải là kết quả. Skill khẳng định đúng cái dòng dữ
liệu, cái file, hoặc cái tin nhắn mà request lẽ ra phải sinh ra. Nó cũng dừng sau ba vòng và báo lên
một người có tên, thay vì cứ vá cho tới khi có thứ gì đó xanh. Mã mà các vòng thử đã đổi sẽ được dọn
lại, rồi chạy lại đúng ca đang hỏng, trước khi thay đổi được đóng: một bản vá làm ở cuối một lượt
chạy dài vẫn là thay đổi có người phải review.

Trước khi khởi động gì, skill kiểm tra kho dữ liệu trên máy có khớp với branch hay không. Nếu lệch, run
dừng lại và hỏi chứ không tự migrate, vì có thể một worktree khác đang chạy trên cùng database đó.
Database đang chứa migration của branch khác thì không bao giờ được migrate từ run, còn database
không do run tạo ra thì được sao lưu trước khi bất kỳ bước chuẩn bị nào ghi vào nó, và báo cáo ghi
lại lệnh khôi phục.
Những gì run ghi vào cache hay bucket mà session khác cũng đọc sẽ bị xoá theo tên khi kết thúc, và
báo cáo ghi số mục của ba lần liệt kê: trước request đầu tiên, sau request cuối cùng, và sau khi
xoá. Hộp thư giả lập mà run đọc mã đăng nhập từ đó cũng là kho dùng chung: run đọc thư đến sau
request của chính nó và không xoá gì, vì thư mà session khác đang chờ thì không gửi lại được. Ca nào
sẽ ghi vào database mà session khác
cũng dùng thì phải chờ người dùng trả lời, vì không danh sách nào chỉ ra được dòng nào do run này
ghi. Lệnh start thất bại vì thiếu cấu hình cũng dừng lại và hỏi: run không tự điền giá trị nào, kể
cả từ file mẫu của dự án.

Khi thay đổi chạm vào thư mục app trong dòng `App` không bắt buộc của profile, run còn điều khiển app
trên thiết bị Android. Run kiểm tra backend của bản build là máy này trước khi khởi động bất cứ thứ
gì, khởi động emulator khi người dùng chọn dùng một emulator, build và cài bản thay đổi, đi qua tiêu chí chấp nhận
bằng khả năng tự động hoá thiết bị của harness, rồi kiểm hiệu ứng phụ trong stack local như với mọi
request. Thiết bị thật chỉ được dùng khi người dùng nêu tên nó, nó chỉ chứa tài khoản test, và người
dùng đồng ý cài; nó tới được stack local qua port reverse trên USB, thứ run gỡ đi khi kết thúc, hoặc,
khi người dùng đồng ý, qua địa chỉ của máy này trên mạng nội bộ, mà báo cáo ghi theo loại chứ không
ghi chính địa chỉ. Bước
dọn dẹp chỉ tắt emulator do chính run này khởi động và không bao giờ gỡ app khỏi thiết bị thật. Không
có khả năng tự động hoá thiết bị thì stack và các phép kiểm request vẫn chạy, và báo cáo liệt kê các
tiêu chí của app là chưa được thực thi.

Lỗi lộ ra dưới dạng một chuỗi thao tác trên màn hình được quay lại theo đề xuất mà người dùng có thể
từ chối: video và Playwright trace trên trình duyệt, bản quay màn hình trên thiết bị, còn các bước
bằng văn bản thì luôn được viết dù chọn gì. Chỉ đoạn tái hiện được quay, đăng nhập làm trước đó, và
bản quay nằm trong một thư mục bị git bỏ qua chứ không nằm cạnh báo cáo đã commit.

`--baseline [ref]` cho thấy một thay đổi đã làm gì, chứ không chỉ cho thấy nó chạy được. Cùng một bộ
case chạy trước trên một worktree tạm ở `<ref>`, mặc định là commit mà bản sửa bắt đầu hoặc merge-base với nhánh chính, rồi chạy
trên working tree, lần lượt từng phía, không bao giờ checkout đè lên cây làm việc của người dùng.
Mỗi case được báo cáo thành một cặp, kèm các dòng mỗi phía đã in ra, và được chấm: sai trước và đúng
bây giờ là chứng minh được thay đổi, đúng ở cả hai là case đối chứng. Những gì baseline cần, các file
bị git bỏ qua mà lệnh start đọc và thiết lập log, lấy từ hai dòng không bắt buộc trong profile,
`Start needs` và `Evidence log`, hoặc được hỏi một lần lúc bắt đầu thay vì giữa chừng. Lệnh
`Local only` cũng chạy ngay trong worktree, và báo cáo ghi commit của cả hai phía cùng năm output của
bước dọn dẹp. Lỗi trên màn hình được quay ở cả hai phía, và hai bản quay được đặt cạnh nhau.

`--env <name|url>` đưa một ticket lên một môi trường đã deploy không phải production, theo đúng các
quy tắc an toàn mà `atk:run-cases` tuân theo, đọc từ một file dùng chung: từ chối production và stack
chạy trên máy này, không sửa dữ liệu mà lượt chạy không tạo ra, không gửi credential sai, giữ ngưỡng
khoá tài khoản, dùng credential nhưng không bao giờ ghi ra. Skill không cần test plan: khi không có,
nó hỏi tên, loại, URL, người phụ trách của môi trường và giờ môi trường hoạt động. Skill không khởi
động gì, không ghi fixture và không chạy vòng sửa rồi thử lại, vì bản sửa chỉ hiện trên môi trường đó
khi nhóm đã deploy. Case đã chạy được trích nguyên từ ticket, và điều kiện đầu được dựng từ mã nguồn
trước tiên. Tác dụng phụ chỉ được khẳng định qua quyền đọc mà người dùng cấp, còn bước chỉ một người
làm được, như ghi vào cơ sở dữ liệu, phải chờ người đó báo xong. Kết cục là tái hiện được, không tái
hiện được, `fix not deployed`, hoặc `blocked: environment unavailable`, và đầu ra là báo cáo kiểm chứng, không bao giờ là
run record. Sau khi bản sửa được deploy, `--env --baseline <báo cáo đó>` cho ra cặp trước và sau.

---

## `atk:review`

**Sinh ra.** Một báo cáo review ở `docs/derived/reviews/<pr>-<date>.md`, lần chạy nào cũng viết,
`<pr>` được thay bằng thứ được review khi đối tượng review không phải pull request, kèm một bản tóm
tắt trong phiên nói có bao nhiêu phát hiện ở mỗi mức, nêu tên những phát hiện chặn merge, trỏ tới
file, và đưa dòng `/atk:catchup <report path>` để giải thích từng phát hiện bằng lời dễ hiểu. Các phát hiện được xếp hạng `BLOCKING`, `SHOULD FIX` và `NIT`, mỗi phát hiện trỏ tới một dòng
cụ thể, nói rõ nó gây hỏng gì và đề xuất một thay đổi cụ thể. Báo cáo giữ mọi phát hiện đã qua thẩm
tra; bản tóm tắt trong phiên và các comment inline chỉ mang nhiều nhất mười phát hiện, hoặc hai mươi
khi chạy `--strict`, và phát hiện chặn merge thì không bao giờ bị cắt. Mỗi phát hiện mang một mã
định danh có tiền tố theo mức nghiêm trọng, `B1`, `S1`, `N1`, nhờ đó cả nhóm gọi tên được một phát
hiện trong buổi họp nhanh hay trong một luồng trao đổi trên pull request; lượt review thứ hai trên
cùng pull request đọc lại báo cáo đầu, hoặc bản tóm tắt lượt đầu đã đăng trên pull request, để những
mã ấy vẫn trỏ đúng vào các phát hiện cũ. Lượt ấy cũng đọc các trả lời của tác giả trên thread: một
phát hiện tác giả đã hoãn, từ chối hay phản đối thì không bị đăng lại thành comment inline mới, bản
tóm tắt trả lời nó ở phần nhìn thấy được, nói vì sao phát hiện được đóng hay giữ lại, và bằng chứng
mới chống lại câu trả lời ấy được đăng ngay trong thread sẵn có của phát hiện. Một người review lại
một mục tiêu đã có báo cáo được hỏi trước phạm vi muốn đọc, phần thay đổi kể từ head mà báo cáo ấy
ghi lại hay toàn bộ thay đổi, và báo cáo ghi rõ phạm vi cùng lượt review gần nhất đã đọc toàn bộ thay
đổi, để kết luận trên một phần delta không bao giờ bị hiểu là phủ nhiều hơn những gì nó đã mở; vòng
review và sửa của `atk:implement` và `atk:fix` nêu báo cáo đầu của nó nên không bị hỏi gì. Yêu cầu
được đọc ở nơi profile ghi là chứa spec, kể cả comment trên ticket, và một quyết định ghi ở đó xếp
trên danh sách tiêu chí chấp nhận mà tác giả tự viết vào pull request. Báo cáo có hình dạng cố định chứ không phải mỗi lần chạy
dựng lại một kiểu, và không mang điểm số nào, vì người review không phải người duyệt. Cờ `--out` đổi
chỗ file, cờ `--comment` đăng phát hiện thành comment inline trên PR, kèm một comment tóm tắt liệt
kê, ở dạng thu gọn, mọi phát hiện mà lượt review giữ lại và mọi câu hỏi mở, nên người đọc pull
request đọc được mọi phát hiện mà không cần tới báo cáo, và kết thúc bằng dòng
`/atk:catchup <pr-url> --findings` cho ai muốn nghe giải thích từng phát hiện. Không có gì được đăng
cho tới khi bản tóm tắt đã tới session thành một tin nhắn và người chạy đã đồng ý với câu hỏi có nêu
head đã review, và không có gì được đăng khi head của pull request đã đổi kể từ đó: lượt review phần
thay đổi được đề xuất thay thế. Review chỉ được đăng thành approval khi người chạy yêu cầu chính
approval đó, không còn phát hiện blocking nào mở, phần thân liệt kê các phát hiện còn lại thành việc
cần làm tiếp; merge vẫn thuộc về `atk:git`. Một target viết dạng `<base>...<branch>`
được review so với chính base ấy thay vì base do lượt review tự xác định, nhờ đó một nhánh xếp chồng
lên một nhánh khác chưa push được review mà không lặp lại các commit của nhánh trước nó.

**Dùng khi.** Trước khi approve một pull request, hoặc khi cần một ý kiến thứ hai.

**Không dùng khi.** Bạn muốn code được sửa chứ không phải được review, muốn chất vấn chính bản yêu
cầu (`atk:intake`), hoặc thứ cần đọc là một bản kế hoạch chứ không phải một thay đổi, khi đó dùng
`atk:plan --review`: kế hoạch được đối chiếu với kho mã mà nó giả định, không phải với một diff. Một
file test case thì dùng `atk:qa --review`, đối chiếu các case với nguồn của chúng.

**Thói quen tạo ra khác biệt.** Nó xuất phát từ việc thay đổi này lẽ ra phải làm gì, chứ không xuất
phát từ diff, và nó tách lỗi chặn merge khỏi ý kiến sở thích, đó là thứ khiến một lần review được
cảm nhận là công bằng. Một phát hiện về quy ước sẽ trích nguyên văn quy tắc kèm ID, để tác giả tranh
luận với quy tắc chứ không tranh luận với người review. Phát hiện mà sửa nó sẽ lật lại một quyết định
đã ghi trong plan hay tài liệu thiết kế vẫn giữ nguyên mức, và ghi rõ quyết định đó cùng người đã quyết,
vì mở lại quyết định là việc của người đó.

Không phát hiện nào vào danh sách mà chưa qua thẩm tra. Một phát hiện là `CONFIRMED` khi gọi được tên
đầu vào làm nó xảy ra, và là `PLAUSIBLE` khi cơ chế có thật nhưng điều kiện kích hoạt còn tuỳ thời
điểm, môi trường hay cấu hình; phát hiện `PLAUSIBLE` mang theo đúng một phép kiểm tra đủ để kết luận,
nhờ vậy tác giả đóng được nó trong một phút. Chỉ bỏ một ứng viên khi chính mã chỉ ra chỗ nó sai,
hoặc khi mặc định của quy tắc 5 đã xử lý đúng trạng thái của nó, có liệt kê và có đếm, không bao giờ
bỏ vì cho rằng khó xảy ra: đó mới là thói quen giữ lỗi race condition và lỗi trên nhánh
hiếm nằm lại trong bản review thay vì trôi ra production. Có danh sách đó rồi thì thêm một lượt đọc
lại diff, chỉ đi tìm thứ chưa nằm trong danh sách và những chỗ khác trong diff lặp lại một phát hiện
đã có, và thà trả về rỗng còn hơn độn thêm cho đủ. Khi trần cắt bớt những gì bản tóm tắt và comment
mang theo, lỗi đúng sai đứng trên lỗi quy ước và chỗ mã khó đọc, và bản review nói rõ bao nhiêu phát
hiện chỉ còn nằm trong báo cáo, ở mức nào.

Phát hiện trên một quy tắc viết cho agent làm theo, như một skill, một file dùng chung hay một
prompt, còn mang thêm mức độ hay gặp: `ordinary` khi những người làm việc theo quy tắc đó gặp điều
kiện kích hoạt của nó trong công việc thường ngày, `edge` khi không gặp. Với file của kit, đó là các
team dùng kit; với file của dự án, đó là team dự án hoặc người dùng cuối của sản phẩm. Phát hiện
`edge` xếp ở `NIT`, trừ năm hậu quả luôn giữ nguyên mức dù hay gặp hay không. Đó là khi nó để một
vai trò bị quyết thay lúc người sở hữu vắng mặt, làm lộ bí mật hay dữ liệu của một người, hành động
vượt quá sự đồng ý của một người, làm mất lịch sử hay phần việc chưa commit của ai đó, hoặc phá một
hợp đồng công khai. Khi người review không phân định được một hậu quả có thuộc năm loại này hay không, nó cũng giữ nguyên mức.
Trên quy tắc của chính kit, một trạng thái không quy tắc nào phủ tới thì không thành phát hiện, nếu
mặc định của kit cho nó đã cho ra câu trả lời đúng: nói ra, hỏi người có quyền trả lời, ghi một câu
hỏi mở mang tên người đó khi họ không có mặt trong phiên, và dừng khi không có ai để hỏi. Code không
mang mức độ hay gặp và vẫn xếp mức như trên.
Thiếu điều này, khe hở nào một người đọc kỹ gọi được tên cũng thành `SHOULD FIX`, mỗi bản sửa thành
một quy tắc mới, và mỗi quy tắc mới lại thành phát hiện của vòng sau.

Bản review chạy theo chín vòng, mỗi vòng một việc, nên không lượt nào phải ôm hết mọi thứ cần để ý
cùng lúc, và cũng không lượt nào bỏ sót đúng một vùng vì cùng một lý do. Mặc định mỗi vòng chạy
đúng một lần. Thay đổi từ 500 dòng trở xuống chạy cả chín vòng trong một agent review mới, không
mang theo gì từ phiên đã viết thay đổi, và chỉ trả về bản tóm tắt; thay đổi lớn hơn thì các vòng có
agent riêng, tối đa bảy agent. Trên harness không tạo được agent, các vòng chạy ngay trong phiên, và
báo cáo ghi rõ người review đã dùng chung ngữ cảnh với tác giả. `--parallel <N>` yêu cầu review
sâu hơn ở mọi kích thước: vòng phải đi lục chạy N bản, mỗi phát hiện của nó mang theo con số bao
nhiêu bản đã nêu, và phát hiện chỉ một bản nêu ra phải được đối chiếu lại với mã trước khi vào báo
cáo. Vòng chỉ đối chiếu diff với một danh sách có sẵn thì trường hợp nào cũng chạy một lượt. Nhiều
bản cùng nói một điều vẫn là công việc của một mô hình, không thay được người đồng nghiệp đọc thay
đổi rồi phê duyệt.

---

## `atk:qa`

**Sinh ra.** Master test plan của dự án, test plan cho từng tính năng có tiêu chí vào và tiêu chí
ra, test case truy vết tới tiêu chí nghiệm thu,
các case âm và biên, và ma trận regression trong đó mỗi dòng đều có lý do là chung module, chung
bảng hay chung endpoint.

**Dùng khi.** Dự án bắt đầu kiểm thử, một tính năng chuyển sang QA, một bản release cần chạy regression, hoặc team chưa có
test case viết ra. Các case migration, rollback, rollout và performance lấy từ thiết kế. Khi `Contract: first`, giá trị
mong đợi lấy từ tài liệu tham chiếu trong `docs/api/`, `docs/database/` và `docs/features/`, nên test
case có thể viết trước khi có code; khi `code`, lấy từ thiết kế cho phần thay đổi sửa và từ tài liệu
tham chiếu cho phần nó không đụng tới.

`--master` viết master test plan của dự án, `docs/qa/master-test-plan.md`, một lần khi bắt đầu kiểm
thử: các cấp test, loại test, môi trường, tương thích, tiêu chí ra mặc định và mức severity của lỗi,
tức những điều dự án quyết định một lần chứ không cho từng tính năng: PM quyết định tiêu chí ra và
severity, Tech Lead quyết định môi trường. Tên gọi theo IEEE 829 và
bảng thuật ngữ ISTQB; ISO/IEC/IEEE 29119 gọi nó là project test plan. Sau đó test plan của từng tính
năng chỉ giữ phạm vi, regression, tiêu chí vào và tiêu chí ra, cùng những chỗ khác với master test plan, nên PM chỉ phải
trả lời về thang severity một lần, và URL của một môi trường đổi thì chỉ sửa một file. Dự án chưa có
master test plan vẫn viết được test plan cho tính năng; khi đó test plan mang luôn các mục này như
trước.

Case âm và case biên có được nhờ đưa từng tiêu chí đi qua mười chiều: tác nhân, input, số lượng,
trạng thái, thời điểm, lỗi, môi trường, dữ liệu, tích hợp, và quy tắc; chiều nào không cho ra case
nào thì được bỏ qua, kèm giả định khiến nó không liên quan. Các kỹ thuật có tên, giá trị biên, phân
lớp tương đương, bảng quyết định, chuyển trạng thái và ghép cặp (`pairwise`), quyết định mỗi chiều cho ra bao nhiêu
case; giá trị không nguồn nào nêu thì được đánh dấu `[ASSUMPTION]` và thành câu hỏi. Một checklist
cho mười tám component phổ biến, ô nhập, ngày, bảng, phân trang, tìm kiếm, hộp thoại, tải file lên, import,
đăng nhập, phân quyền và các loại khác, bổ sung những điểm các component đó hay sai; team đã có
checklist riêng, kể cả checklist của công ty, thì dùng checklist đó.

Test case theo một template cố định: ba nhóm `ACCESSING`, `GUI` và `FUNCTION`, một loại test case, nguồn
cho mọi kết quả mong đợi, ID không bao giờ dùng lại, các cột kết quả chạy để trống, và bản xuất CSV mở
được trong bảng tính với mỗi bước trên một dòng. Case `GUI` lấy text từ spec màn hình trong
`docs/screens/`, hoặc từ design khi chưa có spec. Một tính năng giao trên nhiều client có thể điền cột
`Platform` không bắt buộc, `Web`, `Android` hoặc `iOS`, cho case chỉ đúng trên một nền tảng; ô để
trống, hoặc file không có cột này, nghĩa là mọi client. Team đã có template hoặc mẫu của công ty thì
giữ nguyên mẫu đó.

Khi requirement, tài liệu tham chiếu, spec màn hình hay design thay đổi, `--update` đưa file test case
theo kịp thay vì viết lại từ đầu: case mới nhận ID mới, case bị đổi được viết lại và xóa các ô kết quả
chạy, case bị bỏ thì gạch ngang, và không ID nào bị dùng lại. Khi file đã được duyệt, mọi thay đổi trên
một case có sẵn thành câu hỏi cho người duyệt thay vì được sửa thẳng.

Sau khi team đã chạy các case, `--record` biến kết quả tester đưa vào thành record của lần chạy trong
`docs/records/test-runs/`, kèm bảng tổng kết đối chiếu với tiêu chí kết thúc của kế hoạch và một mục lỗi
cho mỗi case thất bại, viết sao cho `atk:fix` bắt đầu được từ đó. `--bug` tạo issue trên tracker cho các
lỗi người dùng chọn, không bao giờ đưa lỗi bảo mật lên tracker công khai, còn `--retest <issue>`
(hoặc `<run-path>#D<n>` khi không có tracker) ghi lại một lần chạy hẹp gồm case đã sửa và các case mà bản
sửa chạm tới, rồi đề nghị đăng kết luận thành comment trên issue. Thông tin đăng nhập, secret, dữ liệu cá nhân thật và
dữ liệu production mà tester dán vào đều được che trước khi ghi record, và tên file của mỗi record mang
theo giờ nên lần chạy sau không bao giờ ghi đè lần trước. Skill không bao giờ tự đánh kết quả, và
không bao giờ đóng issue.

`--review <cases-path>` là lượt đọc của người thứ hai trước khi file test case được duyệt: BrSE/BA hoặc
QA lead kiểm cấu trúc, phân loại, truy vết, việc đi qua mười chiều, nguồn, kỹ thuật, độ phủ checklist, độ rõ, giả định, mức ưu
tiên và dữ liệu test, và nhận các phát hiện ở mức `BLOCKING`, `SHOULD FIX` hoặc `NIT` trong một report ở
`docs/derived/reviews/`. Skill không sửa gì, nên người viết tự sửa và người duyệt quyết định.

**Không dùng khi.** Bạn muốn viết code test tự động. Skill này tạo bản kế hoạch để người chạy tay và
để dev tự động hóa từ đó. Để agent chạy các case trên môi trường đã deploy thì dùng `atk:run-cases`,
record của skill đó được `--bug` và `--retest` ở đây đọc như mọi record khác.

**Thói quen tạo ra khác biệt.** Truy vết chạy cả hai chiều, nên tiêu chí chưa được test và test case
không gắn tiêu chí nào đều lộ ra.

---

## `atk:run-cases`

**Sinh ra.** Một run record trong `docs/records/test-runs/`, cùng hình dạng với record của
`atk:qa --record`, chỉ chứa những kết quả agent đã tận mắt thấy khi chạy các test case đã duyệt trên
môi trường DEV hoặc staging đã deploy, mỗi case hỏng một mục lỗi, ảnh chụp màn hình đặt ngay cạnh
record. Phía sau là một triage report và một run log trong `docs/derived/run-cases/`.

**Dùng khi.** File test case đã được duyệt, môi trường không phải production đã deploy, và team muốn
agent chạy phần việc lặp lại của một lượt regression thay cho người bấm tay từng bước. `--dry-run`
dừng sau bước phân loại và câu hỏi phạm vi, không gửi gì tới môi trường.

Lần chạy có một client, chọn cùng lúc với môi trường đích: trình duyệt, hoặc một app trên thiết bị
Android mà người dùng mang tới, đang chạy và đã cài sẵn bản build. Trên thiết bị, bản build phải trỏ
tới đúng dòng đã xác nhận, lần chạy không bao giờ khởi động, cài hay gỡ thứ gì, chỉ xoá dữ liệu của
app trên emulator bằng lệnh xoá trong dòng `App` của profile, và case nào có `Platform` ghi client
khác thì bị bỏ qua. Một file test case phủ cả web app lẫn mobile app được chạy một lần cho mỗi client,
mỗi lần chạy viết record riêng.

**Không dùng khi.** Việc cần làm là kiểm tra hoặc tái hiện một ticket, trên stack chạy ở máy này hay
trên môi trường đã deploy, không có file test case và không có run record: đó là việc của
`atk:verify`, thêm `--env` khi chạy trên môi trường đã deploy, bước lập trình viên tự kiểm. Môi trường
đích chạy trên máy này bị từ chối ở đây cũng vì lý do đó. Hoặc tester đã chạy xong và đang cầm kết quả: đó là việc của
`atk:qa --record`. Skill từ chối thẳng production, và một dòng trong test plan không ghi tên người phụ
trách thì skill dừng ngay trước request đầu tiên.

**Thói quen tạo ra khác biệt.** Trước khi chạy bất cứ thứ gì, nó xác định những case nào chạy được mà kết
quả vẫn đáng tin. Mỗi case được xếp vào một trong bốn loại: tự động được, bán tự động, chạy tay, hoặc bị chặn,
kèm tên người gỡ vướng mắc mà lần chạy không tự gỡ được. Điểm chấm dựa trên những gì lần chạy thấy trên môi trường chứ
không dựa trên điều case ngụ ý, và người khởi động lần chạy quyết định phiên này nhận bao nhiêu case.
Khi số case nhiều hơn, skill đề xuất cắt theo mức ưu tiên và người đó chọn; skill không bao giờ tự bỏ
case nào. Một case sẽ sửa dữ liệu người khác đang dùng, hoặc cố tình nhập sai thông tin đăng nhập,
không bao giờ được tự động hoá, điểm cao đến đâu cũng vậy.

Case chỉ được ghi `Passed` khi mọi phần của kết quả mong đợi đều được thấy trong lần chạy này; case hỏng
được chạy lại một lần từ trạng thái sạch rồi mới thành lỗi; case vẫn chưa ngã ngũ sau ba vòng thành
`Pending`, kèm lý do đủ cụ thể để người khác xử lý tiếp. Case nằm trong số được đề nghị mà lần chạy không
đụng tới thì được hoãn: có tên trong danh sách nhưng không được đếm, nên tỷ lệ trong record không bao giờ
trộn case đã chạy với case chưa chạy. Ảnh chụp chỉ vào record sau khi người khởi động lần chạy xác nhận
trong ảnh không có dữ liệu của người thật; sau đó record nằm ở `IN REVIEW` chờ QA lead, và
`atk:qa --bug` đọc nó như record của bất kỳ tester nào. Trên harness không có khả năng tự động hoá mà
client của lần chạy cần, trình duyệt hay thiết bị, lần chạy dừng sau câu hỏi phạm vi và chuyển phạm vi
đã thống nhất sang `atk:qa --record`.

Một case thất bại dưới dạng một chuỗi thao tác trên màn hình có thể được quay lại, video và
Playwright trace trên trình duyệt hoặc bản quay màn hình trên thiết bị, chỉ cho trạng thái hiện tại,
vì môi trường đã deploy không chạy được code gốc. Trên mọi môi trường trừ development, lần chạy hỏi trước
dữ liệu ở đó có phải dữ liệu thật không và có được quay không, còn trace và file trạng thái đăng nhập,
vốn chứa session cookie và cả mật khẩu cổng HTTP Basic nếu có, chỉ được giữ khi người dùng đồng ý
sau một câu hỏi nói rõ điều đó; không đồng ý thì chỉ giữ video. Bản quay nằm trong một thư mục bị git
bỏ qua, được người khởi động lần chạy xem và xác nhận trước khi defect trỏ tới nó, và không bao giờ
được commit.

---

## `atk:security`

**Sinh ra.** Một bản ghi bảo mật: tài sản, tác nhân, lối vào và ranh giới tin cậy trong phạm vi, lệnh
audit phụ thuộc của chính dự án, một lượt quét secret trên các file được theo dõi, một lượt quét lịch sử
qua mọi ref và một lượt quét chuỗi cung ứng trên workflow CI, manifest và lockfile, hai lượt sau đều
bằng script đi kèm skill, sáu câu hỏi
STRIDE đặt ra ở mọi ranh giới và ánh xạ sang phiên bản hiện hành của OWASP Top 10, mỗi phát hiện được lần từ lối vào tới tác
động, các ứng viên bị loại kèm dòng mã loại chúng, một checklist trả lời từng mục, và một bảng rủi ro
còn lại. Với `--threat-model`, là mô hình mối đe dọa của một tính năng, được giữ cập nhật trong
`docs/security/`.

Trước khi tìm phát hiện, skill nêu tên các cơ chế kiểm soát mà dự án đã áp lên mọi request, mỗi cơ
chế kèm `path:line` và khe hở hẹp nó còn để lại, và mọi kết luận đều nói đã đối chiếu với cơ chế nào
và vì sao cơ chế đó không phủ được trường hợp này. Một phụ thuộc có lỗ hổng được tính là được phát
hành khi cây phụ thuộc production của một thành phần triển khai chứa nó, chứ không phải khi cờ
development của công cụ audit nói vậy. Một gói dính cảnh báo gói độc hại là mức Critical dù nằm ở đâu
trong lockfile, và mọi thông tin đăng nhập trên các máy đã cài nó đều coi như đã lộ. Lượt quét chuỗi
cung ứng báo các ứng viên, như action không pin vào một commit, workflow `pull_request_target` có
checkout pull request, một index gói bổ sung, hay tên gói chỉ lệch một hai chữ so với một gói phổ
biến, rồi skill đánh giá từng ứng viên theo những gì workflow hay lượt cài đặt đó chạm tới được.

Mỗi phát hiện ghi ai chạm tới được nó, từ người ẩn danh tới chỉ khi có thêm một lỗi thứ hai, đặt cạnh
mức nghiêm trọng, và có một tiêu đề nêu điểm yếu và tính năng mà không chép gì từ mã, chính là tiêu
đề mà ticket dùng. Một phát hiện `PLAUSIBLE` nói rõ đã lần được nửa nào của đường đi. Những phát hiện
gộp lại mới tới được một tác động mà riêng từng cái không tới được thì được vẽ thành một chuỗi, chuỗi
được xếp mức riêng còn mỗi phát hiện giữ nguyên mức của nó.

Với `--delivery`, skill kiểm tra một repo trước khi bàn giao cho khách, người sẽ nhận toàn bộ lịch
sử của nó. Skill đề xuất các domain của công ty từ identity của commit và remote, nhờ chủ repo xác
nhận, rồi chạy lượt quét lịch sử để tìm cả email nhân viên và host nội bộ, bên cạnh secret và file
chứa thông tin đăng nhập. Kết quả là `READY` hoặc `NOT READY`, kèm từng mục còn mở và người phải trả
lời mục đó, cùng các lựa chọn của chủ repo: rotate trước, bàn giao lịch sử mới, viết lại lịch sử, map
identity. Skill liệt kê, không chạy lựa chọn nào. Báo cáo nằm trong `docs/derived/security/delivery/`,
một thư mục đã xác nhận là git bỏ qua, vì danh sách những gì bị lộ không được đi cùng chính thứ bị
lộ; email và host đầy đủ nằm trong một file chi tiết bên cạnh mà phiên làm việc không bao giờ mở.

**Dùng khi.** Một bản release đụng tới xác thực, dữ liệu cá nhân, thanh toán, hoặc một tích hợp bên
ngoài; khách hàng hoặc công ty giao một checklist bảo mật cần điền; một bản thiết kế cần ghi ra
các mối đe dọa trước khi ai đó bắt tay xây; hoặc một repo sắp được bàn giao cho khách (`--delivery`).
`--checklist <path>` trả lời checklist được cung cấp bằng chính ID và câu chữ của nó, để câu trả lời
dán ngược lại được vào bảng tính gốc.

**Không dùng khi.** Bạn muốn phát hiện được sửa, đó là `atk:fix` hoặc `atk:implement`, hoặc muốn kiểm
thử một môi trường đã deploy từ bên ngoài, đó là việc của người được khách hàng ủy quyền làm. Skill
đọc mã và chạy công cụ của chính dự án; nó không bao giờ dò quét một hệ thống không chạy ở máy cục bộ.

**Thói quen tạo ra khác biệt.** Một phát hiện phải nêu được đường đi từ một lối vào tới một tác động,
nếu không thì nó chỉ là một mối lo, chưa phải phát hiện. Skill không bao giờ điền ô `Accepted by` của
một rủi ro được phát hành mà chưa sửa: chấp nhận rủi ro là một quyết định tuân thủ, và nó thuộc về
PM, hoặc về khách hàng khi hợp đồng nói vậy.

---

## `atk:git`

**Sinh ra.** Nhánh, các commit, và pull request. Diff được đọc trước khi bất cứ thứ gì được stage,
phần đã stage được quét tìm thông tin đăng nhập và dữ liệu riêng tư, thay đổi được chia sao cho mỗi
commit revert được một mình, và push, pull request, merge đều chờ một lời đồng ý dành riêng cho hành
động đó. Nếu dự án có template pull request, template đó là hình dạng của phần thân và artifact điền
vào, chỉ tick những mục checklist mà lượt chạy này thực sự kiểm chứng. Khi pull request đã mở, các
mục để lại sau và các phát hiện chuyển tiếp trong bản ghi được đề nghị tạo issue trong một danh
sách, sau khi tìm trong các issue đang mở, và chỉ những mục người dùng nêu tên mới được tạo.

**Dùng khi.** Một skill hoặc một người đã làm xong và kiểm chứng xong một phần việc, và nó cần đi vào
repository. Cũng dùng khi một nhánh đã tụt lại sau nhánh gốc, khi có conflict chắn đường, hoặc khi
một chồng pull request phụ thuộc nhau cần dịch chuyển. Với `--draft`, pull request được mở ở dạng
nháp.

**Không dùng khi.** Việc chưa xong. Skill này không quyết định giúp bạn chuyện đó, việc ấy thuộc về
người đã làm. Với một lệnh lẻ dùng ngay, gọi thẳng agent của harness nhanh hơn.

**Thói quen tạo ra khác biệt.** Nó không bao giờ stage thứ nó chưa đọc, và một thông tin đăng nhập
nằm trong phần đã stage sẽ chặn cả lượt chạy, chứ không phải được báo rồi commit vòng qua. Một lần
merge chỉ xảy ra với pull request mà một người đã gọi tên, trong chính lượt chạy đó, và chỉ sau một
cửa kiểm tra biết từ chối khi có conflict, có kiểm tra đang hỏng, có người yêu cầu sửa, hoặc pull request
vẫn là bản nháp, kèm câu nói rõ cái nào trong bốn cái đã từ chối. Một thay đổi chạm tới nhiều hơn một repository chạy đúng
trình tự ấy một lần cho mỗi repository, theo thứ tự giữ cho con trỏ submodule không trỏ vào commit
không ai fetch được, và hỏi đồng ý cho từng lần push, từng pull request, từng lần merge kèm tên
repository. Một nhánh đã lệch khỏi bản trên remote được xác định ngay từ đầu, trước khi push được
đưa ra hỏi, chứ không phải tới lúc remote từ chối mới lộ ra; và một pull request đang mở giữ nguyên
phần thân mà người review đã đọc, bằng chứng của lượt chạy này tới dưới dạng comment.

---

## `atk:release`

**Sinh ra.** Danh sách thay đổi lấy từ khoảng commit, ghi chú nội bộ và ghi chú cho khách tách bạch,
danh sách migration kèm khả năng quay lui và yêu cầu downtime, checklist ba giai đoạn mỗi bước có
người phụ trách, kế hoạch rollback, và các chữ ký phê duyệt. License của các phụ thuộc mà bản
release mang theo được đối chiếu với allowlist mà CI của dự án đã áp dụng: không tìm thấy chính sách
thì dừng kiểm tra chứ không cho qua, và một license không ai gọi được tên thì không bao giờ qua.

**Dùng khi.** Cắt một phiên bản, deploy lên staging hay production, hoặc viết ghi chú gửi khách.

**Không dùng khi.** Bạn muốn thực thi việc deploy. Pipeline và SRE làm việc đó.

**Thói quen tạo ra khác biệt.** Điều kiện kích hoạt rollback, các bước rollback và người có quyền ra
lệnh rollback đều được viết trước khi deploy, không phải ứng biến lúc đang cháy.

---

## `atk:incident`

**Sinh ra.** Trong lúc sự cố: một Incident Commander được chỉ định, một mức nghiêm trọng, và một
timeline có dấu thời gian. Sau sự cố: nguyên nhân gốc có bằng chứng kèm danh sách giả thuyết đã bị
loại, khoảng trống phát hiện, bản postmortem không quy trách nhiệm cá nhân, các hành động tiếp theo
có người và hạn, cùng runbook.

**Dùng khi.** Đang có sự cố, vừa xử lý xong, hoặc một kiểu hỏng cứ lặp lại.

**Không dùng khi.** Bạn cần tìm và sửa bug. Đó là việc debug; skill này dựng khung ứng phó bao quanh
việc đó.

**Thói quen tạo ra khác biệt.** Nguyên tắc không quy trách nhiệm được áp dụng theo cách kiểm tra
được: không câu nào được nêu tên một người như là nguyên nhân, và mọi hành động tiếp theo phải có
người và hạn, nếu không thì không được đưa vào tài liệu.

---

## `atk:retro`

**Sinh ra.** Kiểm chứng các hành động của retro lần trước kèm bằng chứng, dữ liệu sprint từ tracker,
git và CI, ý kiến của team để tách riêng khỏi dữ liệu đó, tối đa ba hành động mới có người và hạn, và
báo cáo tình hình cho đối tượng nội bộ hoặc khách hàng.

**Dùng khi.** Kết thúc một sprint, một milestone hay một phase, và khi tới hạn báo cáo.

**Không dùng khi.** Bạn muốn đánh giá một cá nhân. Skill sẽ không tạo ra thứ đó.

**Nó hỏi những gì.** Số hiệu sprint là một cái tên, không phải một khoảng ngày. Khi tracker không lưu
ngày mở và ngày đóng của sprint, skill hỏi khoảng thời gian trước khi thu thập bất cứ thứ gì, thay vì
tự suy ra rồi tính lại toàn bộ con số lúc phát hiện suy luận sai. Chỉ số nào tracker không sinh ra
được, chẳng hạn cam kết so với hoàn thành trên một bảng không lưu lịch sử thay đổi trường, xuất hiện
dưới dạng một số thay thế có tên, kèm câu nói rõ nó đo cái gì.

**Thói quen tạo ra khác biệt.** Nó mở đầu bằng câu hỏi các hành động của retro trước đã làm chưa. Một
team không bao giờ đóng được hành động của mình thì không cần thêm một danh sách hành động nữa.

---

## `atk:onboard`

**Sinh ra.** Các bước cài đặt rút ra từ chính repo và được đánh dấu `UNVERIFIED` ở chỗ không kiểm
chứng được, danh sách quyền truy cập ghi rõ ai cấp và có chặn ngày đầu không, bản đồ codebase theo
người sở hữu, các thỏa thuận làm việc của team, và kế hoạch tuần đầu kết thúc bằng đúng phần đóng
góp thật mà vai trò của người mới tạo ra, đã qua review; phần đóng góp ấy khác nhau theo vai trò và
được liệt kê trong `plugins/atk/skills/onboard/references/roles.md`. Mỗi vai trò một tài liệu. Lượt chạy nào
phát hiện kho mã nói sai về chính phần cài đặt của nó thì để lại thêm một tệp nữa, báo cáo lỗi gửi
người sở hữu đoạn script hỏng.

**Dùng khi.** Có người mới vào, chuyển team, hoặc quay lại sau thời gian dài vắng.

**Không dùng khi.** Bạn cần đào tạo nghiệp vụ. Phần đó thuộc tài liệu domain của dự án.

**Thói quen tạo ra khác biệt.** Không một credential nào lọt vào tài liệu nào trong hai tệp, chỉ
ghi nơi lưu và người cấp; và một bước cài đặt không kiểm chứng được thì nói thẳng ra thay vì làm
như nó chạy tốt. Phần đóng góp mở đầu mà tracker không cung cấp được, vì không ai đọc nổi tracker, được để
lại cho một người có tên chọn, chứ không bịa ra và cũng không lặng lẽ bỏ đi.

---

## `atk:handover`

**Sinh ra.** Danh sách công việc đang dở kèm trạng thái thật chứ không phải trạng thái trên ticket,
những quyết định mà lý do không nằm trong code, các cái bẫy, kế hoạch chuyển giao quyền truy cập và
nhiệm vụ định kỳ, danh bạ liên hệ, câu hỏi còn treo, và checklist kiểm chứng để người nhận ký.

**Dùng khi.** Một thành viên rời đi hoặc luân chuyển, một phase kết thúc, vendor bàn giao cho khách,
hoặc ai đó sắp vắng dài ngày.

**Không dùng khi.** Người nhận hoàn toàn mới với dự án; chạy `atk:onboard` trước, rồi mới tới skill
này. Kiểm tra lịch sử của repo xem còn secret, email nhân viên hay host nội bộ trước khi giao repo
cho khách là `atk:security --delivery`.

**Thói quen tạo ra khác biệt.** Người nhận mới là người phê duyệt. Một cuộc bàn giao được chấp nhận
bởi người tiếp quản, không bao giờ do người rời đi tự tuyên bố là đã xong.

---

## `atkx:skill-eval`

**Sinh ra.** Một báo cáo in ngay trong phiên: trên cùng là một điểm tổng hợp kèm xếp loại, bên dưới
mỗi chiều đánh giá có một mục với số liệu riêng. Phần kiểm tra tĩnh xem cấu trúc, siêu dữ liệu, độ
dài, credential, và một cổng bảo mật soi những gì skill làm: gọi mạng tới host mà `SKILL.md` không
nêu tên, tải về rồi chạy như code, câu lệnh bảo agent tắt một lớp kiểm tra an toàn, script không ai
đọc nổi. Nhóm quy ước dự án đối chiếu skill với những quy tắc về skill mà chính repo chứa nó đã viết
ra, mỗi quy tắc trích nguồn dạng `file:line`. Khi chưa đo trigger, điểm được ghi rõ là chưa tính
trigger và không có xếp loại; chỉ cần một credential hay một lỗi ở cổng bảo mật là xếp loại F.
`--trigger`, chỉ có trên Claude Code, chạy từng trigger case trong các phiên con và nêu tên skill mà
mỗi case tìm tới, sau khi cho biết sẽ mở bao nhiêu phiên và được người dùng đồng ý. Nó từ chối skill
không qua cổng bảo mật. Skill trong plugin được nạp cùng các tiến trình mà plugin đăng ký, gồm hook,
monitor, LSP server và MCP server, các tiến trình này khởi động trong những phiên ấy như sau khi cài
đặt, nên mã của plugin được hiển thị đầy đủ trước và lần chạy chỉ bắt đầu khi người dùng đã đọc và
đồng ý. `--draft-cases` soạn nháp trigger case vào một file tạm và chỉ ghi vào skill khi người
dùng đồng ý; `--review` dò lại một lần chạy skill trước đó trong
cuộc hội thoại theo từng bước của nó, ghi lại chỗ nào agent tự làm theo cách khác và việc nào không
phục vụ bước nào, xếp mỗi chỗ lệch theo mức nghiêm trọng, đặt ở mục riêng và không bao giờ tính vào
điểm; `--out` lưu báo cáo ra file; không có cờ này thì sau khi in báo cáo, skill hỏi có lưu ra file
không. Nếu máy đã cài NVIDIA SkillEvaluator, phần kiểm tra tĩnh sẽ đề nghị chạy thêm các phép kiểm
Tier 1 không cần khóa API của nó và báo chúng thành một nhóm riêng, không tính vào điểm; nếu chưa
cài, một dòng ghi rõ điều đó và mọi phép kiểm khác vẫn chạy.

**Dùng khi.** Một skill sắp được chia sẻ hoặc cài đặt, vừa đổi description, hoặc cứ bị gọi nhầm cho
những yêu cầu thuộc về skill khác.

**Không dùng khi.** Bạn muốn sửa skill, việc tác giả của nó làm từ báo cáo; bạn muốn giữ một chỉnh
sửa thành quy tắc riêng của team, việc của `atk:tailor`; hoặc thứ cần đọc là một pull request, việc
của `atk:review`.

**Thói quen tạo ra khác biệt.** Chỉ đọc, không bao giờ chạy. Script trong skill được đánh giá chỉ
được đọc như văn bản, link trỏ ra ngoài skill được báo lỗi mà không mở đích của nó, và skill không
bị thay đổi gì. Cổng bảo mật là một danh sách mẫu, nên cổng sạch chỉ có nghĩa là không tìm thấy dạng
nào trong danh sách, chứ không có nghĩa skill an toàn. Skill đến từ nguồn chưa tin được thì vẫn phải
đọc trước khi cài.

---

## `atkx:doc-audit`

**Tạo ra.** Một báo cáo trong `docs/derived/doc-audit/`, bị git bỏ qua: mọi khẳng định kiểm được
của các tài liệu được kiểm, kèm dòng của nó và đúng một kết luận, `CORRECT` hoặc `WRONG` cùng
`path:line` hay dòng trích dẫn quyết định nó, hoặc `UNVERIFIABLE` cùng nguồn có thể quyết định nó và
tên người phải trả lời. Mọi kết luận `WRONG` và một mẫu các kết luận `CORRECT` được một agent khác
đọc lại, agent này không thấy lập luận của agent đầu, và báo cáo in số kết luận bị lật. Mâu thuẫn
trong một tài liệu và giữa các tài liệu được liệt kê riêng, tách khỏi các kết luận. Khi được giao một
thư mục, một lượt rà rẻ không đọc code sẽ kiểm mọi trích dẫn bằng script, tìm mâu thuẫn trong từng
tài liệu và xếp hạng chúng, bỏ qua bản dịch và bản ghi; trích dẫn theo tên, `path#name`, được kiểm
trong file của nó và tính chính xác ngang trích dẫn theo số dòng; người dùng chọn tài liệu nào được kiểm đầy
đủ, kèm một khoảng chi phí: lấy từ hai lần chạy thử ở lần chạy đầu, và từ các báo cáo trước của dự
án về sau. `--cheap` dừng sau bước xếp hạng đó. `--red-team` thêm phản biện từ các agent đọc tài liệu
mà không biết gì trước, cho phần không nguồn nào quyết định được; `--source` chỉ ra nguồn yêu cầu để
đối chiếu các khẳng định về mục đích; `--code` chỉ ra thư mục gốc của code khi nó không phải gốc của
repository; `--out` ghi báo cáo vào chỗ khác, vẫn là nơi git bỏ qua.

**Dùng khi.** Một tài liệu do agent hay người viết sắp được tin dùng, bởi tester viết case từ nó hay
developer xây dựng theo nó, mà chưa ai đối chiếu với code; hoặc một thư mục tài liệu đã lớn nhanh
hơn mức ai đọc kịp.

**Không dùng khi.** Bạn muốn sửa tài liệu, việc của người sở hữu nó dựa trên báo cáo, hoặc của
`atk:spec` với các tài liệu tham chiếu nó giữ; bạn muốn tài liệu được giải thích, việc của
`atk:catchup`; hoặc thứ cần đọc là một pull request, việc của `atk:review`.

**Thói quen quan trọng.** Một kết luận phải mang bằng chứng của nó, nếu không thì chưa phải kết
luận. Một agent thứ hai đọc lại cùng văn bản không có gì để so, nên mọi khẳng định được kiểm với chính
dòng quyết định nó, và khẳng định nào không có gì trong tầm với quyết định được thì được nói rõ như
vậy, kèm người có thể trả lời.

---

## Bắt đầu áp dụng

Bắt đầu từ chặng đang đau nhất. Bảy điểm vào thường gặp:

- Chưa biết bắt đầu từ đâu: `atk:help`, skill đọc dự án và gọi tên một skill.
- Yêu cầu tới mập mờ: `atk:intake`, rồi `atk:qa` khi đã có tiêu chí.
- Review thiếu nhất quán: `atk:convention`, rồi `atk:review` dựa trên nó.
- Kiến thức cứ đi theo người: `atk:handover` và `atk:onboard`.
- Lỗi cứ quay lại vì nguyên nhân chưa bao giờ được tìm ra: `atk:fix`.
- Tính năng tới tay QA mà mới chỉ được nhìn thấy xanh trên CI: `atk:init`, rồi `atk:verify`.
- Khách hàng yêu cầu một checklist bảo mật trước khi nghiệm thu: `atk:security --checklist`.

`atk:implement`, `atk:fix` và `atk:verify` đòi có `.atk/profile.md` trước khi làm bất cứ việc gì, còn
`atk:plan` có nó thì cho ra kế hoạch tốt hơn. Mọi skill còn lại chạy được trên một bản clone mới
tinh, chưa cài đặt gì.

Các artifact ghép được với nhau, vì mỗi skill sẽ đọc artifact của bước trước nếu có, nhưng không
skill nào bắt buộc phải có nó.
