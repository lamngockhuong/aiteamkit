# Chuỗi skill

Tài liệu này nói về artifact: mỗi skill đọc gì, để lại gì, và skill nào dùng tiếp kết quả đó. Các
giai đoạn và gate phê duyệt giữa chúng xem ở [project-flow.md](./project-flow.md). Cách một skill
chạy và gọi skill khác xem ở [skill-lifecycle.md](./skill-lifecycle.md).

Đường dẫn chính xác của từng kết quả không nhắc lại ở đây mà chỉ ghi ở một chỗ,
`plugins/atk/shared/artifact-paths.md`. Nếu hai bên khác nhau thì theo file đó.

## Chuỗi

Mỗi ô là một artifact. Nhãn trên mũi tên là skill biến artifact này thành artifact kế tiếp.

```mermaid
flowchart TD
    A0["Yêu cầu thô<br/><small>chat, mail, ticket</small>"]
    A1["Tài liệu yêu cầu<br/><small>user story, tiêu chí, câu hỏi mở</small>"]
    A2["Ước lượng<br/><small>point và giờ, kèm căn cứ</small>"]
    A3["Thiết kế + ADR"]
    A3b["Tài liệu tham chiếu<br/><small>API, schema, tính năng, màn hình</small>"]
    A4["Danh sách task<br/><small>người phụ trách, luồng song song, phụ thuộc</small>"]
    A5["Plan<br/><small>các phase và bước</small>"]
    A6["Code + record triển khai"]
    A6b["Pull request<br/><small>lấy record làm nội dung</small>"]
    A7["Các finding của review"]
    A8["Test plan và test case"]
    A8b["Record lần chạy test<br/><small>kết quả quan sát được, các lỗi</small>"]
    A9["Báo cáo kiểm chứng"]
    A9b["Record bảo mật<br/><small>finding, checklist, rủi ro còn lại</small>"]
    A10["Ghi chú phát hành + checklist"]
    A11["Postmortem + runbook"]
    A12["Retro + báo cáo tình hình"]

    A0 -->|intake| A1
    A1 -->|estimate| A2
    A1 -->|design-doc| A3
    A2 -->|breakdown| A4
    A3 -->|breakdown| A4
    A3b -->|design-doc| A3
    A4 -->|plan| A5
    A5 -->|implement| A6
    A6 -->|git| A6b
    A6b -->|review| A7
    A7 -->|implement| A6
    A6 -->|spec --sync| A3b
    A3 -.->|spec --from, Contract: first| A3b
    A3b -->|qa| A8
    A6 -->|qa| A8
    A6 -->|verify| A9
    A6 -->|security| A9b
    A3b -->|security| A9b
    A9b -->|release| A10
    A8 -->|release| A10
    A8 -->|run-cases| A8b
    A8b -->|release| A10
    A10 -->|incident| A11
    A10 -->|retro| A12
```

Bốn skill không nằm trong chuỗi mà đứng bên cạnh, vì chúng đọc cả chuỗi chứ không riêng mắt xích
nào. `help` xem trạng thái của mọi mắt xích để biết tiếp theo đến đâu. `catchup` tóm tắt bất kỳ
artifact nào cho người mới. `onboard` dẫn thành viên mới đi qua repo. `handover` ghi lại tình trạng
thật của mọi việc còn dang dở.

`orchestrate` cũng đứng bên cạnh, nhưng vì lý do khác: nó không đọc mắt xích nào mà chạy chúng. Khi
có nhiều phần việc cùng lúc, nó xem mỗi phần đang ở đâu, giống `help`, rồi chạy các skill trong
chuỗi thành từng job, mỗi job trong worktree riêng của phần việc đó. Chuỗi vì vậy không đổi, và
artifact nào trong chuỗi cũng vẫn chờ người duyệt của mình.

Ba skill nữa cung cấp đầu vào cho chuỗi mà không phải là kết quả của chuỗi: `init` viết profile cho
mọi skill đụng đến code, `convention` viết quy tắc để `implement` làm theo và `review` đối chiếu,
còn `tailor` viết file override mà mỗi skill đọc trước bước đầu tiên.

`spec` là chỗ duy nhất chuỗi quay lại chứ không chỉ đi qua một lần. Tài liệu của `spec` là đầu vào
cho thiết kế và test plan tiếp theo, đồng thời là đầu ra của mọi thay đổi làm đổi contract. Vì vậy
mũi tên đi vào đó xuất phát từ code, không phải từ bản thiết kế đề xuất thay đổi. Dự án có profile
ghi `Contract: first` thì có thêm mũi tên thứ hai, từ thiết kế vào `spec`: contract được viết theo
thiết kế ngay khi thiết kế còn đang review, để frontend, backend và QA làm theo từ lúc chưa có code.
Sau đó, mục nào đã có code thì tài liệu của mục đó chuyển sang lấy code làm căn cứ, như
`plugins/atk/shared/spec-docs.md` quy định.

## Đầu vào và đầu ra của từng skill

| Skill | Đọc | Kết quả | Skill dùng tiếp |
|-------|-----|---------|-----------------|
| `help` | Các skill của kit, cùng profile, front matter của artifact, các plan và nhánh hiện tại của dự án | Câu trả lời ngay trong phiên, không có file | Skill được nêu tên, do người hỏi tự chạy |
| `orchestrate` | Yêu cầu, ticket, epic, hoặc đường dẫn tới tài liệu yêu cầu, thiết kế, bảng chia task hay plan; với mỗi phần việc, đọc cùng những trạng thái mà `help` đọc, trong worktree riêng của phần việc đó | Mỗi lần duyệt một record đề xuất; sau đó là artifact hoặc code của từng job, do bên điều phối commit, và một báo cáo `atk:review` cho mỗi job viết code; với `--unattended`, thêm một hàng đợi quyết định trong trạng thái lần chạy, mỗi gate gặp phải là một mục, để người phụ trách gate đó chấp nhận hoặc từ chối | Người dùng, là người push; `verify`, được hỏi lần lượt cho từng nhánh |
| `init` | Repo | Profile của dự án | Mọi skill có chạy lệnh |
| `tailor` | `SKILL.md` có sẵn trong kit, và những điểm team muốn làm khác; với `--feedback --runs`, các run trace của skill đó | File override của dự án cho skill đó | Skill trùng tên với file |
| `intake` | Yêu cầu thô, hoặc một thiết kế Figma; với `--observe` thì thêm ảnh, video hay hướng dẫn sử dụng của một ứng dụng đang có; với `--review`, một tài liệu yêu cầu đã viết, cùng yêu cầu gốc của khách, tài liệu tham chiếu và code | Tài liệu yêu cầu kèm câu hỏi mở; với `--observe` thì thêm các kịch bản để người phụ trách giữ, đổi hoặc bỏ; với `--review`, các finding về tài liệu yêu cầu | `estimate`, `design-doc`, `qa`; với `--review`, là người viết tài liệu yêu cầu; nếu đi từ thiết kế Figma thì `spec --kind screen`, bỏ qua `design-doc` trừ khi thay đổi của màn hình đụng đến schema, contract công khai, module dùng chung hoặc nhiều hơn một service |
| `catchup` | Epic hoặc pull request; ở chế độ tài liệu, một file trên máy, đoạn văn bản dán vào, hoặc tài liệu qua link, dù là record của kit hay tài liệu khác; với `--findings`, bản `atk:review` mới nhất đã đăng trên pull request | Bản tóm tắt kèm phần kiểm tra mức độ hiểu; ở chế độ tài liệu, một trang tạm giải thích tài liệu đó, không đưa vào git | Người đọc; với `--findings` thì thêm `fix`, skill xử lý lần lượt từng finding trên trang |
| `estimate` | Tài liệu yêu cầu hoặc epic | Point và giờ cho từng task, kèm căn cứ và buffer, cùng một snapshot có ghi ngày của các việc tương tự trên tracker, không đưa vào git | `breakdown` |
| `design-doc` | Tài liệu yêu cầu, và tài liệu tham chiếu của phần liên quan; nếu được đưa đường dẫn thì là bản nháp cần viết tiếp hoặc sửa; với `--answer`, một thiết kế đang review | Thiết kế kèm ADR và các câu hỏi mở; khi `Contract: first`, thêm phần tóm tắt contract có nêu tên các tài liệu tham chiếu; với `--answer`, các câu trả lời đã ghi lại | `breakdown`, `plan`, `implement`, và `spec` khi `Contract: first` |
| `spec` | Code, và các tài liệu đã có trong `docs/api/`, `docs/database/`, `docs/features/`, `docs/screens/`; thư mục nào còn trống thì đọc template mà profile chỉ định cho loại đó; khi `Contract: first` thì đọc cả thiết kế; với màn hình, đọc thiết kế Figma hoặc ảnh xuất ra từ đó | Tài liệu tham chiếu luôn khớp hiện trạng, kèm tài liệu quy ước API và mục lục schema nếu dùng template của kit hoặc dự án vốn có hai tài liệu này, hoặc một báo cáo lệch; với `--from`, sửa thêm những tài liệu mà skill tìm thấy là sẽ sai theo thiết kế mới, khi người chạy đồng ý | `design-doc`, `qa`, `plan`, `implement`, `review` |
| `breakdown` | Thiết kế hoặc epic | Các task có người phụ trách, luồng song song, đồ thị phụ thuộc | `plan`, `implement` |
| `convention` | Code và lịch sử code, cùng những chỗ thiếu quy ước ghi trong các báo cáo review trước đó | Quy ước, phân loại theo cách bảo đảm tuân thủ | `implement`, `review` |
| `plan` | Ticket, thiết kế, hoặc mô tả; với `--review`, `--challenge` hay `--answer`, một plan đã viết | Các phase và bước, các finding về một plan, các ý phản biện, hoặc câu trả lời đã ghi lại | `implement`; với `--review`, là người viết plan |
| `implement` | Plan, ticket, hoặc mô tả | Code kèm record dùng làm nội dung PR, và một progress log trong lúc chạy | `verify`, `review`, `qa` |
| `fix` | Báo cáo lỗi; với `--findings`, một bản review đã đăng trên pull request hoặc lưu thành báo cáo, được `catchup` giải thích | Nguyên nhân đã chứng minh và thay đổi nhỏ nhất đủ sửa lỗi, cùng một progress log trong lúc chạy | `verify`, `review` |
| `verify` | Hệ thống đang chạy, với thay đổi ở app thì thêm dòng `App` của profile và một thiết bị Android; với `--baseline`, thêm một ref để chạy cùng các case đó trước; với `--env`, một môi trường đã deploy không phải production cùng một ticket cần kiểm tra hay tái hiện, và nếu có cả `--baseline` thì thêm một báo cáo `--env` trước đó | Điều gì đã chứng minh được, điều gì chưa, và một progress log trong lúc chạy | Người review thay đổi, trên pull request |
| `review` | Pull request hoặc nhánh | Các finding xếp theo ba mức chặn, nên sửa và nit, cùng những chỗ thiếu quy ước dẫn đến các finding đó | `implement`, `fix`, `convention`, và `catchup`, skill giải thích từng finding bằng lời dễ hiểu |
| `qa` | Tiêu chí nghiệm thu, thay đổi, tài liệu tham chiếu để lấy giá trị mong đợi, spec màn hình để lấy text cho case `GUI` hoặc thiết kế Figma nếu màn hình chưa có spec, và thiết kế để biết cách migration, rollback và rollout; với `--master`, các test plan tính năng đã viết, yêu cầu phi chức năng và mục Team của profile | Master test plan, test plan của tính năng, test case, ma trận hồi quy; sau đó là record lần chạy kèm các lỗi, bug tạo từ các lỗi đó, và record retest | `fix` từ một bug đã tạo; `release` từ record lần chạy |
| `run-cases` | File test case đã duyệt, các môi trường ghi trong test plan tương ứng hoặc trong master test plan, code để biết route và chuỗi mong đợi, và một môi trường DEV hoặc staging đã deploy; nếu chạy trên thiết bị thì cần một thiết bị Android đã cài bản build và dòng `App` của profile | Record lần chạy ghi kết quả quan sát được, các lỗi và bằng chứng đi kèm, thêm một báo cáo phân loại case và một run log | `qa --bug` và `--retest` từ record này; `release` cũng từ record này, sau khi QA Lead duyệt |
| `security` | Code trong phạm vi, các biện pháp kiểm soát chung và các công cụ quét của dự án, thiết kế, threat model, và tài liệu tham chiếu của phần liên quan, trong đó có ma trận phân quyền; với `--checklist`, checklist do khách hàng hoặc công ty đưa; với `--delivery`, các domain nội bộ mà người phụ trách repo xác nhận | Record bảo mật gồm các finding đã kiểm chứng, checklist đã trả lời và rủi ro còn lại; với `--threat-model`, threat model của một tính năng; với `--delivery`, một báo cáo `READY` hoặc `NOT READY`, thuộc loại dẫn xuất và không bao giờ commit | `release`, `fix`, `implement`, và người duyệt chấp nhận từng rủi ro; với `--delivery`, người phụ trách repo, là người trả lời từng mục còn mở |
| `git` | Thay đổi hoặc artifact đã xong, cùng record do skill trước đó viết | Các commit, một nhánh, pull request có nội dung là record đó, và nếu được đồng ý thì thêm issue cho những việc record để lại | `review`, rồi đến người duyệt |
| `release` | Diff từ phiên bản trước, lockfile, chính sách license trong CI, record các lần chạy test, và mức nghiêm trọng của lỗi theo test plan tính năng hoặc master test plan | Ghi chú, checklist, cách rollback | `incident`, `retro` |
| `incident` | Log, số đo, dòng thời gian | Postmortem kèm runbook | `retro`, `fix` |
| `retro` | Git, tracker, team | Hành động đã xác nhận, bằng chứng, báo cáo tình hình | Chu kỳ sau |
| `onboard` | Repo và danh sách quyền truy cập | Hướng dẫn thiết lập, bản đồ code, kế hoạch tuần đầu, và báo cáo về mọi lỗi thiết lập tìm thấy | Thành viên mới, và người phụ trách lỗi được báo |
| `handover` | Mọi việc còn dang dở | Tình trạng, quyết định, những chỗ dễ vấp, bàn giao quyền truy cập | Người nhận |

## Chuỗi hay đứt ở đâu

Mắt xích nào cũng chỉ đáng tin bằng artifact mà nó dựa vào. Có bốn chỗ đứt hay gặp.

**Chưa có profile.** Skill nào chạy lệnh của dự án thì dừng lại và yêu cầu chạy `atk:init`, chứ
không đoán lệnh test. Skill nào chỉ đọc diff thì vẫn chạy tiếp và ghi lại là không có profile.
`plugins/atk/shared/project-profile.md` cho biết skill nào thuộc nhóm nào.

**Artifact chưa ai duyệt.** Thiết kế còn ở `DRAFT` mới chỉ là đề xuất. Viết code theo nó thì comment
review đầu tiên sẽ là về chính thiết kế. Trước khi dùng một artifact, hãy xem trường `status` trong
front matter, đừng chỉ xem file có tồn tại hay không.

**Tài liệu tham chiếu không được cập nhật theo.** Contract đã đổi mà tài liệu thì chưa, nên người
thiết kế tiếp theo sẽ dựa vào thông tin không còn đúng. Tài liệu đã sửa nhưng mô tả sai một nhánh
xử lý trong code thì cũng là lỗi này. `atk:review` báo cả hai trường hợp là finding
mức chặn, còn `atk:spec --check` tìm ra những chỗ đã lọt qua. Nghĩa vụ cập nhật và sáu loại thay đổi
làm phát sinh nghĩa vụ đó nằm trong `plugins/atk/shared/spec-docs.md`.

**Artifact đã bị thay thế nhưng trông vẫn như còn hiệu lực.** Lập plan lần nữa cho cùng một việc sẽ
tạo ra thư mục thứ hai, và không có gì tự động đánh dấu thư mục đầu là đã bỏ. Quy tắc cho nó ngừng
hiệu lực nằm ở cuối `plugins/atk/shared/artifact-paths.md`.
