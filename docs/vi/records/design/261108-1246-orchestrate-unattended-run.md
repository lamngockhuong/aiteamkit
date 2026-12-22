---
title: Một lần chạy không người trực của atk:orchestrate đi qua tạm các cổng đủ điều kiện và giao chúng cho một người trong một hàng đợi quyết định
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-08
updated: 2026-11-08
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-11-08, qua chỉ thị cho agent.

# Một lần chạy không người trực của atk:orchestrate đi qua tạm các cổng đủ điều kiện và giao chúng cho một người trong một hàng đợi quyết định

Tài liệu yêu cầu: `docs/records/requirements/261105-0310-auto-run-with-batched-decisions.md`,
`APPROVED` ngày 2026-11-05. Người bắt buộc phải review là Tech Lead, Lam Ngoc Khuong, cũng là người
duyệt. Phần của BrSE/BA, tức kiểm tra thiết kế có còn đúng với yêu cầu không, cũng do người này làm vì
profile không có dòng BrSE/BA. Profile cũng không có dòng SRE, và thiết kế này không đụng gì tới deploy
hay dữ liệu.

## Tóm tắt

`atk:orchestrate` hiện đã đưa được các phần việc đi qua kit trong từng worktree, chuyển mỗi gate (điểm
dừng chờ người quyết định) tới đúng người, và gác chuỗi lại khi người đó vắng mặt. Chỗ còn thiếu là khi
không có ai trả lời thì nó không làm tiếp được gì. Thiết kế này thêm cờ `--unattended`. Khi bật cờ, có
một danh sách gate ngắn và cố định không phải chờ nữa. Gặp gate như vậy, skill của job nêu phương án nó
đề xuất. Hai hoặc ba lens agent (agent chỉ đọc, xét theo góc nhìn của một vai trò), không biết gì trước
và không được cho xem đề xuất đó, tự chọn một phương án. Chỉ khi tất cả đều chọn đúng phương án ấy thì
chuỗi mới tạm đi tiếp theo nó. Câu hỏi vẫn để mở trong artifact, đứng tên người có quyền quyết, đồng
thời trở thành một mục trong hàng đợi quyết định để người đó đọc khi quay lại. Với mọi gate khác, chuỗi
bị gác lại y như hiện nay.

Việc gì thuộc quyền của một người thì không bị quyết thay. Trong lúc chạy không artifact nào lên
`APPROVED`, không việc gì vượt qua ranh giới phải xin đồng ý. Một mục bị từ chối chỉ tốn công làm lại
trên máy: nhánh đã làm theo mục đó được giữ làm bằng chứng, và một record đề xuất mới cho chuỗi chạy
lại từ gate bị từ chối, theo phương án người đó chọn, sau khi record ấy được duyệt.

## Yêu cầu

Thiết kế này được đối chiếu với các tiêu chí nghiệm thu ở mục 3 của tài liệu yêu cầu; sáu câu trả lời ở
mục 6 coi như đã chốt:

| AC | Diễn đạt lại | Đáp ứng ở đâu |
|----|----------|------------------|
| 1.1 | Gate đủ điều kiện được ghi lại, và lần chạy đi tiếp không cần người | Phương án được chọn, "Gặp một gate khi bật `--unattended`", bước 1 đến 5 |
| 1.2 | Gate không đủ điều kiện chỉ làm dừng chuỗi của chính nó | "Gặp một gate khi bật `--unattended`", bước 1; `parked` như hiện nay |
| 1.3 | Khi lần chạy kết thúc, không artifact nào ở `APPROVED` nếu lúc bắt đầu chưa như vậy | "Khi kết thúc lần chạy", phần kiểm tra trạng thái |
| 1.4 | Không việc gì vượt qua ranh giới phải xin đồng ý | Quy tắc sẵn có của `atk:orchestrate`, kiểm tra lại khi kết thúc |
| 2.1 | Mỗi vai trò có quyền quyết ở gate có một lens agent đọc các phương án mà không biết gì trước, rồi đưa ra đề xuất | "Các lens agent" |
| 2.2 | Có bất đồng thì ghi lại và không bao giờ đi tiếp | "Gặp một gate khi bật `--unattended`", bước 4 |
| 2.3 | Lens agent luôn được gọi là agent, kèm góc nhìn của nó, và câu trả lời chỉ là đề xuất | "Cách gọi tên", và mọi mẫu ghi bên dưới |
| 3.1 | Mỗi gate được tạm cho qua có một mục trong hàng đợi, đủ các trường đã liệt kê | "Hàng đợi quyết định" |
| 3.2 | Mục được chấp nhận ghi tên người và thời điểm, dòng `gate` của trace cũng ghi tên người đó | "Trả lời hàng đợi", phần chấp nhận |
| 3.3 | Phần việc làm theo mục bị từ chối được chỉ rõ, và không được dùng tiếp cho tới khi làm lại | "Trả lời hàng đợi", phần từ chối |
| 3.4 | Mục chưa ai trả lời thì hiện là chưa trả lời, phần việc của nó hiện là tạm | "Hàng đợi quyết định", phần trạng thái; "Khi kết thúc lần chạy" |

Tiêu chí nào cũng có mục đáp ứng. Ngược lại, phần nào của thiết kế cũng phục vụ một tiêu chí, trừ hai
chỗ: các giới hạn, vốn trả lời câu hỏi 6, và quy tắc về câu xin quyền. Câu hỏi 2 đã xếp câu xin quyền
vào loại không bao giờ đủ điều kiện, nên cần có cơ chế để điều đó vẫn đúng khi không ai theo dõi.

## Hiện trạng

Phần này nêu cách xử lý gate hiện nay, và vì sao không thể chọn cách dễ thấy nhất là "để bên điều phối
trả lời":

- **Gate được chuyển tới người, không bao giờ được trả lời thay.** Skill gọi không bao giờ trả lời
  gate, không bao giờ chọn phương án, và không bao giờ đổi trạng thái của artifact:
  `plugins/atk/shared/host-capabilities.md:413`. Đây là quy tắc duy nhất mà chế độ này buộc phải thay
  đổi, và vì thế câu hỏi 1 đặt thay đổi vào `orchestrate`.
- **Duyệt là hành động của người duyệt.** Không skill nào tự đổi trạng thái:
  `plugins/atk/shared/team-roles.md:41`, quy tắc 2. Quy tắc 3 ở dòng 58 cấm ghi lại một quyết định mà
  team chưa đưa ra.
- **Khi người cần hỏi không có trong phiên.** Quy tắc 5 đã cho phép ghi lại thành câu hỏi mở đứng tên
  người đó rồi đi tiếp "với những gì không phụ thuộc vào nó": `plugins/atk/shared/team-roles.md:68`.
  Chế độ này đi xa hơn một bước: tạm đi tiếp với cả những gì có phụ thuộc, nên quy tắc 5 cần thêm một
  mệnh đề nói rõ.
- **Gate tới bên điều phối bằng đường nào.** Mỗi lần dừng, job ghi một dòng `stop:` vào file kết quả,
  nguyên văn, kèm tên người cần trả lời:
  `plugins/atk/skills/orchestrate/references/job-prompt.md:67`. Subagent thì trả về `needs-person`, và
  bên điều phối cho chính agent đó chạy tiếp với câu trả lời nguyên văn:
  `plugins/atk/skills/orchestrate/references/ways-to-run.md:117`. Hiện nay dòng này không ghi phương án
  đề xuất, nên bên điều phối không có gì để so với lựa chọn của lens agent.
- **Gác lại.** Câu hỏi dành cho người không có trong phiên khiến chuỗi của nó bị gác lại, agent bị dừng
  để không chiếm chỗ, còn các chuỗi khác vẫn chạy:
  `plugins/atk/skills/orchestrate/references/proposal.md:255`. Như vậy AC 1.2 đã đúng sẵn với mọi gate.
- **Một lần duyệt có hiệu lực tới đâu.** Duyệt một record đề xuất nghĩa là cho mỗi chuỗi chạy tới hết
  job đầu tiên tạo ra artifact là gate. Các job sau đó để `re-confirm` và chỉ chạy khi có record mới
  được duyệt: `plugins/atk/skills/orchestrate/references/proposal.md:142`. Trong chế độ này, gate đủ
  điều kiện (c) của câu hỏi 2 nới phạm vi đó ra, nhưng vẫn nằm trong giới hạn độ sâu của câu hỏi 6.
- **Artifact nào là gate.** Plan thì không; tài liệu yêu cầu, thiết kế và bảng chia task thì có:
  `plugins/atk/shared/state-signals.md:19`.
- **Người đọc không biết gì trước.** Đây là các agent đọc bản nháp mà không biết gì về cuộc trao đổi,
  mỗi agent trả về tối đa năm ý phản biện, được mở dưới dạng `atk:read-only-reviewer`:
  `plugins/atk/shared/independent-challenge.md:22`. Góc nhìn của từng vai trò và câu hỏi cần đặt ra cho
  một thiết kế nằm ở `plugins/atk/skills/design-doc/references/role-challenge.md:19`.
- **`atk:implement` tự dừng ở đâu.** Job được đưa đường dẫn plan thì đi thẳng qua gate về plan. Nhưng
  job sửa của `orchestrate` chỉ nhận một đoạn mô tả, nên gate này sẽ chấm mức độ của việc: mức vừa thì
  gửi bản xác nhận `atk:plan --inline` cho người như một gate, mức lớn thì chuyển lên trên:
  `plugins/atk/skills/orchestrate/references/proposal.md:137`,
  `plugins/atk/skills/implement/SKILL.md:87`. Bước xác nhận ở mức vừa chính là gate (b) của câu hỏi 2.
- **Không gì được gửi ra khỏi repository.** Không job nào push, comment hay merge; mọi lời đề nghị làm
  những việc đó đều bị từ chối và để dành tới lúc kết thúc:
  `plugins/atk/skills/orchestrate/references/job-prompt.md:46`. AC 1.4 đã đúng sẵn.
- **Trace.** Chỉ có sáu loại sự kiện. Dòng `gate` ghi đã hỏi ai, chờ bao lâu, và kết quả là
  `answered`, `unanswered` hay `refused`: `plugins/atk/shared/run-trace.md:181`.
- **Giới hạn độ dài của `SKILL.md`.** `plugins/atk/skills/orchestrate/SKILL.md` đã dài 298 dòng, trong
  khi giới hạn là dưới 300, theo `CLAUDE.md`, "Skill folder layout". Không còn chỗ cho chế độ này, nên
  nó có một file reference riêng, còn `SKILL.md` tăng thêm nhiều nhất một dòng.
- **Câu xin quyền.** Câu xin quyền của subagent hiện cho người dùng trong harness mà bên điều phối không
  thấy, nên job chạy bằng subagent không có thời hạn:
  `plugins/atk/skills/orchestrate/references/ways-to-run.md:127`. Không có ai ngồi ở harness thì job
  như vậy sẽ chờ mãi.

## Các phương án

Câu hỏi 1 đã chốt chế độ này là một cờ của `atk:orchestrate`. Chỉ còn phải chọn: việc tạm cho qua diễn
ra ở đâu, và quy tắc cho nó nằm ở đâu.

Các tiêu chí, từ nặng tới nhẹ: **giữ đúng quy tắc**, không ghi là đã quyết khi chưa có người quyết;
**phạm vi ảnh hưởng**, phải sửa bao nhiêu file và skill; **khả năng đảo ngược**, một lần từ chối hay
việc gỡ bỏ tính năng tốn bao nhiêu; **khả năng quan sát**, về sau người đọc có biết phần nào từng là
tạm không; **tính di động**, có chạy giống nhau trên pane, subagent và phiên, cũng như trên Claude Code,
Cursor và Codex không; **chi phí**, phải mở bao nhiêu agent.

### A. Bên điều phối cho qua gate, skill của job ghi lại là câu hỏi mở (được chọn)

Job vẫn dừng ở gate như hiện nay, chỉ thêm một trường: phương án mà skill của nó đề xuất. Khi bật
`--unattended`, bên điều phối tra gate trong một bảng điều kiện cố định, mở lens agent rồi so sánh. Nếu
tất cả đồng ý, nó cho job chạy tiếp bằng một câu chỉ dẫn tạm cố định, không phải bằng một câu trả lời.
Skill của job ghi câu hỏi vào artifact ở dạng còn mở, đứng tên người có quyền quyết, kèm phương án tạm.
Hàng đợi, các giới hạn và cách xử lý khi bị từ chối nằm trong một file reference mới của `orchestrate`.
Phần dùng chung chỉ sửa bốn chỗ: một gạch đầu dòng trong `host-capabilities.md`, một mệnh đề trong quy
tắc 5, một trường ở dòng `stop:` của job, và một giá trị ở dòng `gate` của trace.

```mermaid
sequenceDiagram
    participant J as Job (design-doc, plan, implement)
    participant C as Bên điều phối (--unattended)
    participant L as Lens agent (chỉ đọc)
    participant Q as decisions.md
    J->>C: dừng, câu hỏi nguyên văn, các phương án, đề xuất B
    C->>C: đủ điều kiện? còn trong giới hạn?
    C->>L: câu hỏi, phương án, artifact, yêu cầu (không kèm đề xuất)
    L-->>C: mỗi agent chọn một phương án, nêu lý do và lỗi tránh được
    alt mọi lens agent chọn B
        C->>Q: mục D3, tạm theo B, commit gốc
        C->>J: tạm đi tiếp theo B, câu hỏi vẫn để mở
    else có agent chọn khác, hoặc không đủ điều kiện
        C->>Q: mục D3, parked, ghi chỗ bất đồng
        C->>C: gác chuỗi lại như hiện nay
    end
```

- Giữ đúng quy tắc: cao. Không skill nào tự chọn. Job chỉ nêu phương án nó vốn đã đề xuất trong lời
  văn, còn bên điều phối chỉ chuyển một câu cố định, không bao giờ là câu trả lời.
- Phạm vi ảnh hưởng: thêm một reference, sửa nhỏ năm file có sẵn, cộng những chỗ phải khai báo cờ.
- Khả năng đảo ngược: cao. Gỡ cờ là gỡ được cả chế độ, vì phần còn lại của kit không bao giờ đọc hàng
  đợi.
- Khả năng quan sát: có hàng đợi, câu hỏi mở trong artifact, và dòng trong trace.
- Tính di động: cách chạy nào cũng như nhau, vì bên điều phối làm việc này ngay trong lượt của mình.
  Riêng hạn chế về câu xin quyền nêu ở dưới thì tùy cách chạy, và được ghi trong đề xuất.
- Chi phí: tối đa ba lens agent cho mỗi gate đủ điều kiện, tối đa tám gate, nên nhiều nhất là 24 agent.
  Con số này được báo trước khi chạy.

### B. Mỗi skill có gate thêm một cờ riêng

`atk:design-doc`, `atk:plan` và `atk:implement` đều nhận cờ `--provisional`. Bật cờ thì skill tự chọn
phương án mình đề xuất và ghi log, bên điều phối chỉ gom log vào hàng đợi.

- Giữ đúng quy tắc: thấp. Ai cũng có thể chạy `/atk:design-doc --provisional` ngoài mọi lần điều phối,
  và skill sẽ tự vượt gate của chính mình mà không ai kiểm tra. Như vậy là skill tự quyết, và
  `CLAUDE.md`, "The team premise", coi đó là một bước lùi.
- Phạm vi ảnh hưởng: ba file `SKILL.md`, file nào cũng gần chạm giới hạn dòng, cộng mọi file phải khai
  báo cờ cho từng skill.
- Lens agent phải do job mở, mà subagent trên Claude Code không mở được; nếu bỏ qua thì vi phạm AC 2.1.
- Chỉ riêng tiêu chí giữ đúng quy tắc đã đủ để loại phương án này.

### C. Gác lại tất cả, chỉ gom thành hàng đợi (lựa chọn mặc định của team)

Gate nào cũng gác chuỗi lại như hiện nay, chỉ thêm một báo cáo lúc kết thúc, liệt kê mọi câu hỏi đang
chờ vào một chỗ.

- Giữ đúng quy tắc: cao nhất, vì không thay đổi gì.
- Phạm vi ảnh hưởng: nhỏ nhất.
- Không đạt AC 1.1: khi người vắng mặt thì không làm thêm được gì, mà đó chính là lý do có tài liệu yêu
  cầu này. Đây là mốc so sánh trung thực, cũng là những gì team đang có với `--resume`. Phương án này bị
  loại vì không đáp ứng yêu cầu.

### D. Để đa số lens agent quyết

Giống A, nhưng đi tiếp theo phương án được nhiều lens agent chọn nhất.

- Câu hỏi 3 đã loại phương án này: đa số giữa các agent chạy cùng một model không nói lên gì nhiều, còn
  nghiêng theo một lens agent thì chẳng khác gì coi agent là người giữ vai trò đó. Nêu ra ở đây để ADR
  có chỗ ghi lại.

| Tiêu chí | A | B | C | D |
|----------|---|---|---|---|
| Giữ đúng quy tắc | cao | thấp | cao nhất | trung bình |
| Phạm vi ảnh hưởng | trung bình | lớn | nhỏ | trung bình |
| Khả năng đảo ngược | cao | trung bình | cao | cao |
| Khả năng quan sát | cao | trung bình | cao | cao |
| Tính di động | cao | thấp (subagent không mở được agent) | cao | cao |
| Đáp ứng mọi AC | có | không (2.1) | không (1.1) | không (2.2, Q3) |

## Phương án được chọn

Phương án A. Quyền chọn thuộc về Tech Lead; phần so sánh ở trên là lý lẽ cho lựa chọn này.

### Cờ mới và những gì thay đổi trong đề xuất

`/atk:orchestrate <inputs> --unattended`. Cờ này dùng chung được với `--concurrency` và `--sequential`.
Đi cùng `--resume` thì bị từ chối, vì `--resume` không nhận đầu vào: lần chạy được tiếp tục sẽ giữ chế
độ đã ghi trong trạng thái của nó.

Record đề xuất vẫn được viết và duyệt y như hiện nay. Khi bật `--unattended`, nó có thêm bốn điểm:

1. **Dòng `Mode: unattended`** dưới tiêu đề, và mục **Provisional gates** ghi bảng điều kiện bên dưới,
   hai giới hạn, số lens agent cho mỗi gate và tổng số agent trong trường hợp xấu nhất. Nhờ vậy người
   duyệt thấy rõ chi phí trước khi duyệt chế độ này, theo chính sách về agent song song của
   `plugins/atk/shared/host-capabilities.md`.
2. **Phạm vi được duyệt.** Trong mỗi chuỗi, các job đứng sau artifact đầu tiên là gate được đánh dấu
   `provisional` thay cho `re-confirm`, cho tới giới hạn độ sâu nêu ở dưới. Job vượt quá giới hạn đó
   vẫn là `re-confirm`.
3. **Phần việc không được chạy theo chế độ này.** Phần việc nào có tài liệu yêu cầu chưa `APPROVED`, kể
   cả phần bắt đầu từ `atk:intake`, thì không được chạy khi vắng người, vì câu hỏi 2 đã để phạm vi cho
   người quyết. Phần đó được ghi là đang chờ người duyệt tài liệu yêu cầu, các phần còn lại vẫn chạy.
4. **Câu xin quyền.** Theo câu hỏi 2, câu xin quyền không bao giờ đủ điều kiện, mà lúc này cũng không
   có ai để trả lời. Vì vậy đề xuất phải nêu, với từng job, cách chạy của nó có thể làm hiện câu xin
   quyền hay không. Job chạy trong pane ở chế độ hỏi trước khi ghi vào worktree sẽ kẹt ngay lần ghi đầu
   tiên, tới khi hết giờ thì bị tính là lỗi. Job chạy bằng subagent không có thời hạn, nên khi bật
   `--unattended` chỉ được đề xuất nếu người duyệt xác nhận trong record rằng harness cho subagent đó
   ghi vào worktree mà không hỏi; nếu không thì chuyển thành job trong pane hoặc bỏ ra. Chế độ dùng bộ
   phân loại của `plugins/atk/shared/host-capabilities.md` vẫn dùng được với điều kiện như hiện nay. Nếu
   repository có chạy hook hay filter khi `git add` thì bên điều phối phải hỏi trước khi commit; gặp
   commit như vậy, chuỗi bị gác lại, và đề xuất phải nói trước điều này.

Duyệt record này chính là lúc người đó giao việc. Lần duyệt này không bao giờ là tạm, và trước đó không
có gì được khởi chạy, như hiện nay.

### Điều kiện

File reference mới có một bảng, tra theo skill và loại gate. Bên điều phối tra gate trong bảng; gate nào
không xếp được vào đâu thì không đủ điều kiện.

| Đủ điều kiện | Gate | Ghi ở đâu, theo cách của skill mà job chạy |
|--------------|------|-----------------------------|
| (a) | Một câu hỏi phỏng vấn hoặc một lần chọn phương án trong bản nháp của `atk:design-doc` hay `atk:plan`, với điều kiện chọn phương án nào cũng không làm thay đổi user story, tiêu chí nghiệm thu hay mục ngoài phạm vi của tài liệu yêu cầu | `## Open questions` của artifact, ở dạng còn mở |
| (b) | Bước xác nhận `atk:plan --inline` ở mức vừa, thuộc gate về plan của `atk:implement`, trong một job sửa | Record triển khai, ở dạng câu hỏi mở |
| (c) | Chờ duyệt một artifact là gate, trong khi chuỗi làm tiếp dựa trên nó lúc nó còn ở `DRAFT` hoặc `IN REVIEW` | Artifact giữ nguyên trạng thái; thông tin nằm ở mục trong hàng đợi |

Các trường hợp sau không bao giờ đủ điều kiện, và chuỗi bị gác lại như hiện nay: đổi bất kỳ trạng thái
phê duyệt nào; phạm vi, độ ưu tiên, báo giá, deadline, tuân thủ; tài liệu yêu cầu chưa `APPROVED`; rủi
ro còn lại trong `atk:security`; vòng review phải chuyển lên cho người quyết, và finding `BLOCKING` bị
phản bác; bước `atk:fix` kiểm tra một hành vi có phải chủ ý không; việc bị gate về plan chấm mức lớn;
câu xin quyền; commit mà bên điều phối phải hỏi trước; mọi hành động vượt quá ranh giới phải xin đồng ý.

Với (a), lens agent chứ không phải bên điều phối xác định phương án có "làm thay đổi story, tiêu chí hay
mục ngoài phạm vi" hay không. Đó là câu đầu tiên hỏi từng agent, và chỉ cần một câu `yes` là gate không
đủ điều kiện. Nhờ vậy bên điều phối không bao giờ phải phán đoán về phạm vi.

Với (c), skill của job không đề xuất gì. Đề xuất đem ra so là câu có sẵn trong bản đề xuất đã duyệt:
"build on the draft as written". Lens agent được hỏi có chấp nhận làm tiếp dựa trên bản nháp đúng như
đang viết hay không.

### Gặp một gate khi bật `--unattended`

Khi một job dừng:

1. **Tra bảng.** Không có trong bảng thì gác lại như hiện nay, và ghi vào hàng đợi một mục ở trạng thái
   `parked`, lý do `not eligible`. Đã chạm giới hạn thì cũng vậy, lý do `ceiling`.
2. **Đề xuất của skill.** Dòng `stop:` phải có `recommends: <option>`, là phương án mà lời văn của skill
   đề xuất. Không có thì gác lại, lý do `no recommendation`. Bên điều phối không bao giờ tự nghĩ ra đề
   xuất, trừ câu cố định của (c).
3. **Lens agent.** Mở các agent như mô tả ở dưới. Agent nào chết hai lần thì tính là chưa chạy, và gate
   bị gác lại với lý do `lens not run`: thiếu một agent thì không thể coi là đồng ý.
4. **So sánh.** Chỉ đi tiếp khi mọi lens agent đều chọn phương án của skill và không agent nào trả lời
   `yes` cho câu hỏi về phạm vi. Còn lại đều gác lại, ghi vào mục lựa chọn và lý do của từng agent.
   Không theo đa số, không có cách phân xử khi hòa.
5. **Đi tiếp.** Ghi mục ở trạng thái `provisional`, rồi cho job chạy tiếp bằng đúng câu sau, nguyên văn,
   không thêm gì khác:
   `Unanswered. Continue provisionally on option <option>, decision queue entry <run-id> D<n>. Record
   the question as open for <owner>, with the line "Provisional: option <option>, recommended by the
   <lenses> lens agents, decision queue <run-id> D<n>". This is not an answer.`
   Với (c) thì không có job nào để chạy tiếp; job kế tiếp của chuỗi, đã đánh dấu `provisional`, bắt đầu.

### Các lens agent

- **Chọn những agent nào.** Theo các vai trò có quyền quyết ở gate. Đó là vai trò của người ghi trong
  dòng `stop:`, tra qua mục Team. Với (c), đó là vai trò của những người duyệt artifact, theo danh sách
  `plugins/atk/skills/design-doc/references/role-challenge.md` dành cho thiết kế. Tối đa ba agent. Nếu
  có nhiều vai trò hơn thì ưu tiên vai trò có quyền quyết, rồi theo thứ tự trong role-challenge, và mục
  ghi tên những vai trò bị bỏ ra.
- **Mỗi agent nhận gì.** Theo phần What each agent gets trong
  `plugins/atk/shared/independent-challenge.md`: câu hỏi nguyên văn, các phương án, đường dẫn tuyệt đối
  tới artifact trong worktree, tài liệu yêu cầu, các câu hỏi của vai trò đó, và danh sách của quy tắc 9.
  Agent không nhận gì từ lập luận của job và **không được biết đề xuất của skill**, để lựa chọn thật sự
  là của riêng nó. Trên Claude Code, agent được mở dưới dạng `atk:read-only-reviewer`, theo dòng
  `Review agent model`.
- **Mỗi agent trả về gì.** Câu trả lời về phạm vi, `yes` hoặc `no`, kèm mục sẽ bị thay đổi; một phương
  án; tối đa ba lý do, lý do nào cũng có bằng chứng là `path:line` hoặc một dòng của artifact; và lỗi mà
  phương án đó giúp tránh. Không nêu được lỗi nào thì coi như chưa chọn.

### Cách gọi tên

Lens agent được ghi là "the Tech Lead lens agent", không bao giờ ghi bằng tên người hay "the Tech Lead".
Câu trả lời của nó là "recommendation". Gate được tạm cho qua thì ghi là "passed provisionally", không
bao giờ ghi "decided", "approved" hay "answered". Quy định này áp dụng cho hàng đợi, record đề xuất,
artifact, trace và tin nhắn kết thúc.

### Các giới hạn

- **Độ sâu.** Mỗi chuỗi chỉ được làm tiếp dựa trên tối đa một artifact là gate mà chưa `APPROVED`.
  `atk:implement` được chạy khi thiết kế và plan đều còn nháp, vì plan không phải gate; nhưng không được
  chạy khi cả thiết kế lẫn bảng chia task đều còn nháp. Job nào sẽ vượt qua artifact thứ hai như vậy thì
  để `re-confirm`.
- **Số lượng.** Mỗi lần chạy có tối đa 8 mục ở `provisional`. Gate đủ điều kiện thứ chín bị gác lại, lý
  do `ceiling`. Mục `parked` không tính vào con số này.
- Thời hạn của job trong `atk:orchestrate` không đổi.

### Hàng đợi quyết định

Hàng đợi là file `<docs root>/derived/orchestrate/<run-id>/decisions.md`, nằm cạnh `progress.md` và
không vào git nhờ file ignore mà trạng thái của lần chạy đã có. Gặp gate nào cũng ghi một mục, dù tạm
cho qua hay gác lại, để người đọc thấy mọi điểm dừng của lần chạy ở một chỗ.

```
## D3 | provisional | r1-2 design-doc step 3 | for: Lam Ngoc Khuong (Tech Lead)
question: <verbatim, masked per rule 9>
options: A <one line> | B <one line>
skill recommends: B
lens agents: Tech Lead lens agent: B, <reasons, evidence>, guards <failure> | QA lens agent: B, ...
continued on: B | base: <commit before the gate> | built on it: <commits>, <files>
depends on: D1 | rejected costs: r1-3, r1-4 redone from <base> on the chosen option
answer: unanswered
```

- **Trạng thái.** `provisional`, `parked`, `accepted`, `rejected`, `void`. `void` là mục dựa trên một mục
  đã bị từ chối: không bao giờ được đem ra hỏi, phần việc của nó bị bỏ theo mục cha.
- **`built on it`** dài thêm mỗi khi job sau trong chuỗi commit, nên tới lúc kết thúc mới đầy đủ.
- **Thứ tự.** Mục được đánh số theo thứ tự gặp gate. Khi hỏi thì theo thứ tự phụ thuộc: mục cha trước,
  mục phụ thuộc sau.
- **Trạng thái của lần chạy.** Mỗi mục tạm cho qua hoặc gác lại cũng thêm vào `progress.md` một dòng
  `<time> waiting:` ghi tên người cần trả lời, giống như hiện nay làm với chuỗi bị gác lại lúc kết thúc.
  Nhờ đó `atk:help` biết chỉ người dùng quay lại `--resume`.

### Trả lời hàng đợi

Chạy `/atk:orchestrate --resume` khi còn mục chưa trả lời thì skill hỏi các mục đó trước, rồi mới tiếp
tục những việc khác. Các mục không phụ thuộc nhau được hỏi chung một lượt, mục nào cũng giữ nguyên văn
và kèm đề xuất của các lens agent. Người dùng có thể trả lời một số mục và để lại phần còn lại. Người
đang trả lời là ai thì xác định như cách quy tắc 2 của `plugins/atk/shared/team-roles.md` xác định người
duyệt. Mục dành cho người khác phải chuyển tới người đó, người đang có mặt không trả lời thay.

- **Chấp nhận.** Mục được ghi `answer: accepted by <name>, <YYYY-MM-DD HH:MM>`. Với (a), câu trả lời
  được ghi vào chỗ skill đó vẫn ghi, qua `atk:design-doc <path> --answer` hoặc
  `atk:plan <path> --answer`, chạy thành job hay chạy trong phiên đều được, và dòng `Provisional:` vẫn
  giữ ở phía trên câu trả lời. Với (b), câu trả lời nằm trong record đề xuất kế tiếp. Với (c), mục chỉ
  được chấp nhận khi artifact đã được người duyệt của nó chuyển sang `APPROVED`, và nội dung file được
  duyệt trùng khớp với commit mà chuỗi đã dựa vào. Nếu duyệt kèm sửa đổi thì hỏi người đó chọn chấp nhận hay
  từ chối.
- **Từ chối.** Mục được ghi `answer: rejected by <name>, option <their option>, <time>`. Mọi mục phụ
  thuộc vào nó thành `void`. Nhánh giữ nguyên các commit làm bằng chứng và lần chạy không bao giờ xóa
  nhánh. Worktree thì bị xóa theo quy tắc dọn dẹp, sau khi đã chép các file ra. Bên điều phối viết một
  record đề xuất mới có dòng `Follows:`, cho chuỗi chạy lại từ gate bị từ chối trở đi, theo phương án
  người đó chọn, trên một nhánh mới tách từ commit `base` của mục. Record đó `APPROVED` thì mới chạy,
  như bước 6 hiện nay.
- **Nơi ghi lại lâu dài.** Record đề xuất kế tiếp có mục **Decision queue** liệt kê mọi mục của lần chạy:
  gate nào, đã đi tiếp theo phương án nào, đề xuất của các lens agent gói trong một dòng, và ai đã chấp
  nhận hay từ chối, hoặc `unanswered`.

### Khi kết thúc lần chạy

Trước khi gửi tin nhắn kết thúc, bên điều phối đọc lại `status` của mọi artifact mà lần chạy đã đụng tới
và so với giá trị ghi lúc job bắt đầu. Artifact nào đã thành `APPROVED` mà không có mục (c) được chấp
nhận thì bị báo là lỗi của lần chạy, kèm đường dẫn. Tin nhắn kết thúc nêu hàng đợi trước tiên: số mục
theo từng trạng thái, rồi từng mục `provisional` kèm tên người cần trả lời, và lời nhắc rằng phần việc
dựa trên mục đó chỉ là tạm cho tới khi có câu trả lời. Phần còn lại giống bước 7 hiện nay.

### Mô hình dữ liệu và migration

Có hai mẫu ghi mới, đều thuộc trạng thái của lần chạy trong `docs/derived/` và không bao giờ được
commit: các mục của `decisions.md` ở trên, và trường tùy chọn của dòng `stop:` ở dưới. Không cần
migration: trạng thái không có `decisions.md` nghĩa là lần chạy đó không bật chế độ này, còn file kết
quả có dòng `stop:` thiếu `recommends:` thì vẫn đọc như hiện nay.

### API contract

Contract ở đây là các mẫu ghi mà skill và agent dùng để trao đổi với nhau.

- **File kết quả, dòng `stop:`.** `stop: <kind> | for: <person> | recommends: <option or none> | <the
  question, word for word>`. Khi bật `--unattended`, job nào cũng ghi trường này, và ghi `none` nếu skill
  không đề xuất gì. Ngoài chế độ này thì bỏ trường đi, bên điều phối đọc dòng như hiện nay. Mục 6 của
  `job-prompt.md` quy định điều này.
- **Prompt của job, mục 6.** Chỉ khi bật `--unattended`, thêm trường nói trên và câu sẽ dùng để cho job
  chạy tiếp, để job hiểu rằng được tạm đi tiếp không có nghĩa là đã có câu trả lời.
- **Dòng `gate` của trace.** Ngoài `answered`, `unanswered` và `refused`, có thêm một kết quả:
  `provisional, queued as <run-id> D<n>`, thời gian chờ là `none`. Kết quả này nằm trong trace của bộ
  điều phối. Trace riêng của job ghi gate là `unanswered`, kèm
  `continued provisionally per <run-id> D<n>`. Sau này, khi mục được chấp nhận hay từ chối, lần chạy
  `--resume` ghi một dòng `gate` có tên người trả lời, theo phần "Answers that arrive in a later
  session" trong `plugins/atk/shared/run-trace.md`. Không thêm loại sự kiện thứ bảy.
- **Prompt và kết quả của lens agent.** Như mục "Các lens agent" ở trên.
- **Record đề xuất.** Dòng `Mode:`, mục Provisional gates, giá trị `provisional` ở cột Approval, và mục
  Decision queue trong record nối tiếp.

### Lỗi và trường hợp biên

- Job bỏ qua câu chỉ dẫn tạm và ghi như thể đã có câu trả lời: sau khi job xong, bên điều phối đọc lại
  artifact như đọc bằng chứng. Câu hỏi nào ghi là đã trả lời mà thực ra không ai trả lời thì được báo
  trong tin nhắn kết thúc, kèm đường dẫn và số dòng, và mục bị chuyển sang `parked`, lý do `recorded as
  answered`.
- Lens agent trả về hai phương án, hoặc không trả về phương án nào: coi như chưa chọn, gate bị gác lại.
- Gate đủ điều kiện thứ chín, artifact là gate thứ hai chưa được duyệt, và người duyệt sửa artifact giữa
  lúc đang chạy: lần lượt xử lý bằng gác lại, `re-confirm`, và bước so nội dung của (c).
- Người đó quay lại giữa chừng và trả lời ngay trong phiên: gate được trả lời như hiện nay. Từ lúc đó lần
  chạy được coi là có người trực, và mọi gate sau hỏi thẳng người đó. Khi người đó báo mình không còn
  trực, các gate sau lại xử lý theo chế độ không người trực. Trạng thái của lần chạy ghi cả hai lần
  chuyển, kèm thời điểm và người đã báo. (Từ câu hỏi mở 3.)
- Có mục bị từ chối nhưng commit `base` không còn trên nhánh nào: bên điều phối hỏi người đó lấy commit
  nào làm gốc, không bao giờ tự chọn.
- Lần chạy bị ngắt sau khi ghi mục nhưng trước khi cho job chạy tiếp: `--resume` thấy mục ở
  `provisional` mà sau `base` chưa có commit nào, nên cho job chạy tiếp bằng đúng câu đó.

### Tương thích ngược

Không bật cờ thì không có gì thay đổi: bảng điều kiện không bao giờ được đọc, không mở lens agent nào,
dòng `stop:` không có trường mới, và không ghi `decisions.md`. Trạng thái của lần chạy ghi từ trước thay
đổi này vẫn chạy tiếp được, như một lần chạy có người trực. Phần dùng chung duy nhất mà mọi skill đều đọc
là mệnh đề thêm vào quy tắc 5, và mệnh đề này ghi rõ chỉ áp dụng cho `--unattended`.

### Phát hành

Chỉ cần bật cờ, không kèm điều kiện nào khác. Khối invocation trong `README.md` và cả hai file
`skills-overview.md` ghi đây là cờ mới. `description:` của `atk:orchestrate` thêm trigger tiếng Anh "run
this unattended". `evals/trigger_evals.json` thêm cho chế độ này mỗi ngôn ngữ Anh, Việt, Nhật một case
positive, và description vẫn phải dưới 1.024 ký tự. Trigger chỉ viết bằng tiếng Anh, theo `CLAUDE.md`,
"Trigger phrases are English". (Từ câu hỏi mở 2.) Lần dùng thật đầu tiên là một lần chạy thử nhỏ gồm hai
phần việc trong chính repository này, xong thì đọc lại trace và hàng đợi; plan sẽ xếp lịch cho lần thử đó.

### Rollback

Bỏ dòng khai báo cờ và file reference, hoàn lại mệnh đề của quy tắc 5, gạch đầu dòng trong
`host-capabilities.md`, mục 6 của prompt cho job và giá trị mới trong trace. Trong dự án của người dùng,
ngoài `docs/derived/` vốn xóa được thoải mái, không có gì trên đĩa phụ thuộc vào tính năng này. Các
nhánh tạm còn lại chỉ là nhánh bình thường chưa push.

### Khả năng quan sát

Có thể nhìn vào chính hàng đợi, các câu hỏi mở kèm dòng `Provisional:` trong từng artifact, các dòng
`gate` của cả hai trace, và bước kiểm tra trạng thái lúc kết thúc. Từ trace,
`atk:tailor --feedback orchestrate --runs` đếm được bao nhiêu gate tạm cho qua, bao nhiêu gate bị gác
lại, không cần thêm loại sự kiện nào.

### Bảo mật và quyền truy cập

Không có thêm ranh giới tin cậy nào. Lens agent chỉ đọc, được đưa danh sách của quy tắc 9 và chỉ thấy
worktree. Chế độ này không bỏ bước xin đồng ý nào: không push hay gửi gì ra ngoài, và mọi câu xin quyền
vẫn do người trả lời. Chính vì thế, đề xuất phải nêu rõ job nào có thể làm hiện câu xin quyền. Rủi ro
nới quyền duy nhất là người duyệt chấp nhận cách chạy bằng subagent trong khi harness của họ cho ghi mà
không hỏi; record ghi lại lời xác nhận đó và người đã xác nhận.

### Hiệu năng dự kiến

Mỗi gate đủ điều kiện cần tối đa ba lens agent chạy song song, trong giới hạn của máy. Trường hợp xấu
nhất của một lần chạy là tám gate tạm cho qua, tức 24 lens agent, cộng số agent đã dùng cho những gate
cuối cùng vẫn bị gác lại, tối đa ba agent mỗi gate. Đề xuất nêu con số xấu nhất này trước khi chạy. Mỗi
gate tốn thời gian bằng lens agent chậm nhất, và chuỗi chỉ phải chờ chừng đó.

### Các file phải sửa khi triển khai

| File | Thay đổi |
|------|----------|
| `plugins/atk/skills/orchestrate/references/unattended.md` | Mới: điều kiện, cách xử lý ở gate, lens agent, giới hạn, hàng đợi, cách trả lời, bước kết thúc |
| `plugins/atk/skills/orchestrate/SKILL.md` | `argument-hint`, một dòng `## Invocation`, một mệnh đề ở bước 2 và ở State and resuming trỏ tới file mới; tổng cộng tăng tối đa một dòng |
| `plugins/atk/skills/orchestrate/references/proposal.md` | Giá trị `provisional` ở cột Approval, dòng Mode, hai mục mới |
| `plugins/atk/skills/orchestrate/references/job-prompt.md` | Mục 6 và mẫu ghi của dòng `stop:` |
| `plugins/atk/skills/orchestrate/references/ways-to-run.md` | Điều kiện để dùng subagent khi bật `--unattended` |
| `plugins/atk/shared/host-capabilities.md` | Thêm một gạch đầu dòng sau "A gate is relayed, never answered": gate được tạm cho qua khi chạy `atk:orchestrate --unattended` |
| `plugins/atk/shared/team-roles.md` | Một mệnh đề trong quy tắc 5 |
| `plugins/atk/shared/run-trace.md` | Kết quả `provisional` của dòng `gate` |
| `plugins/atk/skills/design-doc/references/answer-mode.md`, reference về trả lời câu hỏi của `plugins/atk/skills/plan/` | Kiểm tra, nếu cần thì thêm một dòng: dòng `Provisional:` được giữ phía trên câu trả lời |
| `description:` trong `plugins/atk/skills/orchestrate/SKILL.md`, `plugins/atk/skills/orchestrate/evals/trigger_evals.json` | Trigger "run this unattended", và ba case positive bằng tiếng Anh, Việt, Nhật (từ câu hỏi mở 2) |
| `README.md`, `docs/skills-overview.md`, `docs/vi/skills-overview.md` | Cờ mới |
| `docs/codebase-summary.md`, `docs/vi/codebase-summary.md` | Một dòng cho reference mới và cho ADR 0016, do `tests/verify.sh` bắt buộc |
| `docs/system-architecture.md`, `docs/flow/skill-chain.md` và bản tương ứng trong `docs/vi/` | Chế độ này và đường nối tạm giữa các skill |
| `docs/adr/0016-unattended-run-passes-gates-provisionally.md` | ADR |
| `docs/vi/records/design/261108-1246-orchestrate-unattended-run.md` | Bản tiếng Việt của thiết kế này, do tác giả viết trong cùng pull request |

`docs/artifact-lifecycle.md` không đổi, theo câu hỏi 5. Số skill vẫn là 25.

## Open questions

Không còn câu nào mở. Ba câu hỏi nêu ra lúc viết thiết kế đã được trả lời ở dưới.

### Answered

| Câu hỏi | Câu trả lời | Người trả lời | Ngày | Người chuyển lời |
|---------|-------------|---------------|------|------------------|
| 1. Khi bật `--unattended`, có nên cho chạy job bằng subagent không, hay chỉ dùng pane và phiên? Thiết kế cho phép nếu người duyệt xác nhận harness để subagent ghi vào worktree mà không hỏi. | "Theo bạn đề xuất". Thiết kế giữ nguyên, không sửa mục nào. | Lam Ngoc Khuong | 2026-11-08, ngày trả lời | |
| 2. `description:` của `atk:orchestrate` có nên thêm trigger cho chế độ này, kèm case positive trong trigger eval bằng tiếng Anh, Việt và Nhật không? | "Bạn đề xuất, description hình như chỉ còn tiếng anh thì phải". Đề xuất đưa lại là một trigger tiếng Anh "run this unattended" và mỗi ngôn ngữ một case positive trong bộ eval: "Chấp nhận". Đã sửa: Phát hành, Các file phải sửa khi triển khai. | Lam Ngoc Khuong | 2026-11-08, ngày trả lời | |
| 3. Nếu người đó quay lại giữa chừng và trả lời một gate ngay trong phiên, các gate sau có mặc định vẫn theo chế độ không người trực không? | "Có, nhưng nếu tôi bảo tôi không còn thường trực thì phải tiếp tục auto". Cách hiểu đưa lại là có người trực kể từ câu trả lời đó, và trở lại không người trực khi người đó báo mình không còn trực: "Đúng". Đã sửa: Lỗi và trường hợp biên. | Lam Ngoc Khuong | 2026-11-08, ngày trả lời | |

## ADR

[ADR 0016](../../adr/0016-unattended-run-passes-gates-provisionally.md), `APPROVED`.
