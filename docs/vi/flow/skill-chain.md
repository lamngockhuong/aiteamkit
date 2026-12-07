# Chuỗi skill

Mỗi skill đọc gì, để lại gì, và skill nào nhặt thứ đó lên tiếp. Các pha và cửa duyệt giữa chúng nằm
ở [project-flow.md](./project-flow.md), còn chuyện một skill chạy ra sao và gọi sang skill khác thế
nào thì ở [skill-lifecycle.md](./skill-lifecycle.md); tài liệu này nói về artifact.

Đường dẫn output chính xác không chép lại ở đây. Chúng nằm một chỗ duy nhất là
`plugins/atk/shared/artifact-paths.md`, và khi hai bên lệch nhau thì file đó đúng.

## Chuỗi

Các nút là artifact. Nhãn trên mũi tên là skill biến artifact này thành artifact kia.

```mermaid
flowchart TD
    A0["Yêu cầu thô<br/><small>chat, mail, ticket</small>"]
    A1["Yêu cầu<br/><small>user story, tiêu chí, câu hỏi bỏ ngỏ</small>"]
    A2["Ước lượng<br/><small>point và giờ, kèm căn cứ</small>"]
    A3["Thiết kế + ADR"]
    A3b["Tài liệu tham chiếu<br/><small>API, schema, tính năng, màn hình</small>"]
    A4["Danh sách task<br/><small>chủ sở hữu, làn, phụ thuộc</small>"]
    A5["Kế hoạch<br/><small>pha và bước</small>"]
    A6["Code + bản ghi thực thi"]
    A6b["Pull request<br/><small>bản ghi làm phần thân</small>"]
    A7["Kết quả review"]
    A8["Kế hoạch và test case"]
    A8b["Run record<br/><small>kết quả đã quan sát, các lỗi</small>"]
    A9["Báo cáo kiểm chứng"]
    A9b["Bản ghi bảo mật<br/><small>phát hiện, checklist, rủi ro còn lại</small>"]
    A10["Ghi chú phát hành + checklist"]
    A11["Postmortem + runbook"]
    A12["Retro + báo cáo trạng thái"]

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

Bốn skill đứng bên cạnh chuỗi chứ không nằm trong nó, vì chúng đọc cả chuỗi thay vì một mắt xích:
`help` đọc trạng thái của mọi mắt xích để nói mắt xích nào tới lượt, `catchup` tóm tắt bất kỳ artifact nào cho người mới, `onboard` dẫn thành viên mới đi qua repo, và
`handover` ghi lại trạng thái thật của mọi việc còn dở.

`orchestrate` nằm cạnh chuỗi vì một lý do khác: nó không đọc một mắt xích, nó chạy các mắt xích. Với
nhiều phần việc cùng lúc, nó đọc mỗi phần việc đang ở đâu như `help` vẫn đọc, rồi chạy các skill của
chuỗi thành từng job, mỗi job trong worktree mà phần việc của nó có riêng. Vì vậy chuỗi bên dưới không
đổi, và mọi artifact trong đó vẫn chờ người duyệt của chính nó.

Ba skill nữa nuôi chuỗi mà không do chuỗi sinh ra: `init` viết profile mà mọi skill đụng code đều
đọc, `convention` viết ra bộ quy tắc `implement` tuân theo và `review` soi, còn `tailor` viết file
ghi đè mà mỗi skill đọc trước bước đầu tiên của mình.

`spec` là nút duy nhất mà chuỗi quay về chứ không đi ngang qua. Tài liệu của nó vừa là đầu vào cho
thiết kế kế tiếp và test plan kế tiếp, vừa là đầu ra của mọi thay đổi đụng tới hợp đồng. Đó là lý do
mũi tên đi vào nó xuất phát từ code, không phải từ bản thiết kế đề xuất ra nó. Dự án có profile ghi
`Contract: first` thêm một mũi tên thứ hai, từ thiết kế vào `spec`: contract được viết từ thiết kế
ngay khi nó đang được review, để frontend, backend và QA làm theo nó trước khi có code, rồi mũi tên
từ code chuyển từng mục sang code khi mục đó được làm xong, theo `plugins/atk/shared/spec-docs.md`.

## Mỗi skill ăn vào gì

| Skill | Đọc | Sinh ra | Skill dùng tiếp |
|-------|-----|---------|-----------------|
| `help` | Các skill của chính kit, cùng profile, front matter của artifact, kế hoạch và branch của dự án | Một câu trả lời trong phiên, không có file | Skill nó gọi tên, do người hỏi chạy |
| `orchestrate` | Yêu cầu, ticket, một epic, hoặc đường dẫn tới requirement, thiết kế, breakdown hay kế hoạch; với mỗi phần việc, cùng trạng thái mà `help` đọc, đọc trong worktree mà phần việc ấy có riêng | Mỗi lần duyệt một bản đề xuất; sau đó là artifact hoặc mã của từng job, do bên điều phối commit, và một báo cáo `atk:review` cho mỗi job viết mã; dưới `--unattended`, một hàng đợi quyết định trong run state, mỗi cổng gặp phải một mục, để chính người đó chấp nhận hay từ chối | Người dùng, là người push; `verify`, được hỏi lần lượt từng nhánh |
| `init` | Repo | Profile của dự án | Mọi skill có chạy lệnh |
| `tailor` | Một `SKILL.md` của kit, và điều đội nói là muốn khác đi; với `--feedback --runs`, các run trace của skill đó | File ghi đè cho skill đó | Chính skill mang tên file đó |
| `intake` | Một yêu cầu thô, hoặc một design Figma | Yêu cầu kèm câu hỏi bỏ ngỏ | `estimate`, `design-doc`, `qa`; từ design thì `spec --kind screen`, bỏ qua `design-doc` trừ khi thay đổi của màn hình chạm tới schema, public contract, shared module, hoặc hơn một service |
| `catchup` | Một epic hoặc một pull request; ở document mode, một file local, đoạn văn bản dán vào, hoặc một tài liệu qua link, là record của kit hay bất kỳ tài liệu nào khác; với `--findings`, bản `atk:review` mới nhất đã đăng trên một pull request | Bản tóm tắt kèm phần kiểm tra hiểu bài; ở document mode, một trang tạm giải thích tài liệu, nằm ngoài git | Con người; và `fix` khi có `--findings`, skill đi qua từng finding trên trang |
| `estimate` | Yêu cầu hoặc epic | Point và giờ cho từng task, kèm căn cứ và buffer, cùng một snapshot có ngày của các việc tương tự trên tracker, giữ ngoài git | `breakdown` |
| `design-doc` | Yêu cầu, và tài liệu tham chiếu của vùng sắp đổi; khi được đưa đường dẫn, một bản nháp cần viết tiếp hay sửa lại; với `--answer`, một thiết kế đang review | Thiết kế kèm ADR, có các câu hỏi còn mở; khi `Contract: first` thì contract ở dạng tóm tắt, kèm tên các tài liệu tham chiếu; với `--answer`, các câu trả lời đã ghi | `breakdown`, `plan`, `implement`, và `spec` khi `Contract: first` |
| `spec` | Code, và những tài liệu đã có trong `docs/api/`, `docs/database/`, `docs/features/`, `docs/screens/`, hoặc với thư mục còn trống thì template mà profile ghi cho loại đó; khi `Contract: first` thì cả thiết kế; với màn hình thì design Figma của nó hoặc ảnh export từ đó | Tài liệu tham chiếu được giữ đúng, kèm tài liệu quy ước API và chỉ mục schema ở nơi hình dạng lấy từ template của kit hoặc dự án có giữ, hoặc một báo cáo lệch; với `--from`, cả những tài liệu mà lần tìm kiếm thấy thiết kế làm cho sai, khi người chạy đồng ý | `design-doc`, `qa`, `plan`, `implement`, `review` |
| `breakdown` | Thiết kế hoặc epic | Task có chủ, làn song song, đồ thị phụ thuộc | `plan`, `implement` |
| `convention` | Code và lịch sử của nó, cùng những khoảng trống quy ước trong các báo cáo review đã viết | Quy ước, phân loại theo cách được ép tuân thủ | `implement`, `review` |
| `plan` | Ticket, thiết kế, hoặc mô tả; với `--review`, `--challenge` hoặc `--answer` thì là một bản kế hoạch đã viết | Pha và bước, danh sách phát hiện về một bản kế hoạch, các phản biện của một lượt phản biện, hoặc câu trả lời đã ghi lại | `implement`; với `--review` là người viết bản kế hoạch đó |
| `implement` | Kế hoạch, ticket, hoặc mô tả | Code kèm bản ghi dùng làm nội dung PR, và một progress log trong lúc chạy | `verify`, `review`, `qa` |
| `fix` | Báo cáo lỗi; với `--findings`, một review đã đăng trên pull request hoặc lưu thành report, được `catchup` giải thích | Nguyên nhân đã chứng minh và thay đổi nhỏ nhất, và một progress log trong lúc chạy | `verify`, `review` |
| `verify` | Hệ thống đang chạy, và với thay đổi trong app là dòng `App` của profile cùng một thiết bị Android; dưới `--baseline`, một ref để chạy cùng bộ case trước; hoặc một môi trường đã deploy không phải production dưới `--env`, với một ticket cần kiểm tra hay tái hiện và, dưới `--baseline`, một báo cáo `--env` trước đó | Điều gì đã chứng minh, điều gì chưa, và một progress log trong lúc chạy | Người review thay đổi, trên pull request |
| `review` | Pull request hoặc nhánh | Phát hiện xếp theo chặn, nên sửa, vụn vặt, cùng những khoảng trống quy ước đứng sau chúng | `implement`, `fix`, `convention`, và `catchup`, nơi giải thích từng phát hiện bằng lời dễ hiểu |
| `qa` | Tiêu chí nghiệm thu, thay đổi, tài liệu tham chiếu cho giá trị mong đợi, spec màn hình cho text của case `GUI` hoặc design Figma khi màn hình chưa có spec, và thiết kế cho migration, rollback và rollout; với `--master`, các test plan tính năng đã có, yêu cầu phi chức năng và mục Team của profile | Master test plan, test plan của tính năng, test case, ma trận hồi quy; sau đó là record của lần chạy kèm các lỗi, bug được tạo từ đó, và record của lần retest | `fix` từ một bug đã tạo; `release` từ record của lần chạy |
| `run-cases` | File test case đã duyệt, các môi trường trong test plan của nó hoặc trong master test plan, code để biết route và chuỗi mong đợi, và một môi trường DEV hoặc staging đã deploy, hoặc với client thiết bị là một thiết bị Android đã cài bản build cùng dòng `App` của profile | Một run record chứa kết quả đã quan sát, kèm các lỗi và evidence đặt cạnh, cộng một triage report và một run log | `qa --bug` và `--retest` từ record đó; `release` từ record khi QA Leader đã duyệt |
| `security` | Mã trong phạm vi, các cơ chế kiểm soát chung của dự án, các scanner của dự án, bản thiết kế, mô hình mối đe dọa, và tài liệu tham chiếu của vùng đó, trong đó có ma trận phân quyền; với `--checklist`, checklist do khách hàng hoặc công ty cung cấp; với `--delivery`, các domain nội bộ mà chủ repo xác nhận | Một bản ghi bảo mật với các phát hiện đã kiểm chứng, một checklist đã trả lời và rủi ro còn lại; với `--threat-model`, mô hình mối đe dọa của một tính năng; với `--delivery`, một báo cáo `READY` hoặc `NOT READY`, là artifact dẫn xuất và không bao giờ được commit | `release`, `fix`, `implement`, và người duyệt chấp nhận từng rủi ro; với `--delivery`, chủ repo, người trả lời từng mục còn mở |
| `git` | Một thay đổi hoặc artifact đã xong, cùng bản ghi mà skill gọi nó đã viết | Các commit, một nhánh, pull request mang bản ghi đó, và, khi được đồng ý, các issue cho những mục bản ghi để lại | `review`, rồi tới người duyệt |
| `release` | Diff kể từ phiên bản trước, lockfile, chính sách license trong CI, record của các lần chạy, và thang severity của test plan tính năng hoặc master test plan | Ghi chú, checklist, đường lui | `incident`, `retro` |
| `incident` | Log, số đo, dòng thời gian | Postmortem kèm runbook | `retro`, `fix` |
| `retro` | Git, tracker, cả đội | Hành động đã kiểm, bằng chứng, báo cáo trạng thái | Chu kỳ sau |
| `onboard` | Repo và danh sách quyền truy cập | Thiết lập, bản đồ code, tuần đầu, và báo cáo mọi lỗi thiết lập tìm được | Thành viên mới, và người sở hữu lỗi được báo |
| `handover` | Mọi việc còn dở | Trạng thái, quyết định, cạm bẫy, chuyển quyền | Người nhận |

## Chỗ chuỗi đứt

Một mắt xích chỉ tốt bằng artifact nằm sau nó, và có bốn chỗ đứt đủ phổ biến để gọi tên.

**Không có profile.** Skill nào chạy lệnh của chính dự án thì dừng lại và đòi `atk:init`, thay vì
đoán bừa lệnh test. Skill nào chỉ đọc diff thì chạy tiếp và ghi rằng lúc đó không có profile.
`plugins/atk/shared/project-profile.md` nói skill nào rơi vào nhóm nào.

**Artifact chưa từng được duyệt.** Một thiết kế ở trạng thái `DRAFT` mới là đề xuất, và xây từ đó có
nghĩa là bình luận review đầu tiên sẽ nhắm vào chính thiết kế. Hãy xem trường `status` trong front
matter trước khi dùng một artifact, đừng chỉ xem file có tồn tại hay không.

**Tài liệu tham chiếu không ai mang theo.** Hợp đồng đổi mà tài liệu đứng yên, nên người thiết kế
tiếp theo thiết kế dựa trên thứ đã hết đúng. Tài liệu có cập nhật nhưng ghi điều một nhánh
của code không làm cũng là lỗi đó. `atk:review` nêu cả hai là phát hiện mức chặn, còn
`atk:spec --check` tìm ra những chỗ đã lọt. Nghĩa vụ này và sáu loại thay đổi kích hoạt nó nằm trong
`plugins/atk/shared/spec-docs.md`.

**Artifact đã bị thay thế nhưng trông vẫn như bản hiện hành.** Lập kế hoạch lại cho cùng một việc sẽ
tạo thư mục thứ hai, và không có gì tự đánh dấu thư mục đầu là đã chết. Quy tắc khai tử nó nằm ở
cuối `plugins/atk/shared/artifact-paths.md`.
