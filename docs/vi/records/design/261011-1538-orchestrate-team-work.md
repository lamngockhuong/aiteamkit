---
title: atk:orchestrate đề xuất và chạy các skill atk mà một phần việc còn cần, nhiều phần việc cùng lúc
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-11
updated: 2026-10-15
ticket: none
---

# atk:orchestrate đề xuất và chạy các skill atk mà một phần việc còn cần, nhiều phần việc cùng lúc

Bản tiếng Việt để đọc cho tiện. Bản gốc là
`docs/records/design/261011-1538-orchestrate-team-work.md`; nếu hai bản khác nhau thì lấy bản tiếng
Anh làm chuẩn.

## Tóm tắt

Hiện nay, muốn đưa một phần việc đi qua kit thì phải có người làm bằng tay từng bước: yêu cầu thô của
khách thì chạy `atk:intake`, yêu cầu đã duyệt thì chạy `atk:design-doc` hoặc `atk:plan`, có plan thì
chạy `atk:implement`, gặp lỗi thì chạy `atk:fix`. Mỗi lần chỉ chạy được một skill cho một phần việc.
Thiết kế này thêm skill thứ hai mươi lăm là `atk:orchestrate`, đứng ngay sau `atk:help` trong thứ tự
vòng đời.

- **Nhận việc ở bất kỳ giai đoạn nào.** Đưa vào một hay nhiều phần việc, từ yêu cầu thô tới plan đã
  sẵn sàng, skill sẽ xem mỗi phần đã làm tới đâu rồi đề xuất những job còn thiếu.
- **Mỗi job là một skill atk**, ghi rõ agent nào chạy, chạy theo cách nào và ai trả lời câu hỏi của
  job đó.
- **Chưa duyệt thì chưa chạy gì.** Khi đề xuất đã được duyệt, bên điều phối mới chạy các job. Nhiều
  phần việc chạy song song, mỗi phần trong một git worktree riêng.
- **Câu hỏi dành cho người thì job không bao giờ tự trả lời.** Artifact do job viết ra, dù là yêu cầu
  hay thiết kế, phải được người duyệt thông qua thì job sau mới được làm tiếp dựa trên nó.
- **Phần code dừng ở commit trên máy**, kèm một lần `atk:review` độc lập. Push, mở pull request và
  merge vẫn là việc của người.

Có ba cách chạy job, xếp theo thứ tự ưu tiên. Máy có sẵn cách nào đầu tiên thì dùng cách đó:

1. dùng một terminal multiplexer mở coding agent trong các pane, đồng thời báo từng agent đang rảnh,
   đang làm hay đang dừng vì một câu hỏi;
2. dùng subagent của chính host;
3. chạy lần lượt từng job ngay trong phiên.

Skill không bao giờ dừng chỉ vì máy thiếu multiplexer. Cách dùng pane mới chỉ được thử với Claude Code
làm bên điều phối, chưa thử ở đâu khác.

Skill này thuộc về `atk` chứ không phải `atkx`. Nó đọc yêu cầu, thiết kế và plan, rồi tạo ra artifact
và code để đồng đội review, nên không đạt AC1 của
`docs/records/design/260930-0933-atkx-utility-kit-placement.md`.

## Yêu cầu

Không có tài liệu yêu cầu nào. Yêu cầu được nêu ngay trong phiên làm việc dẫn tới thiết kế này, ngày
2026-10-11:

| # | Tiêu chí | Nguồn |
|---|----------|-------|
| AC1 | Một bên điều phối lo được nhiều phần việc cùng lúc | maintainer, 2026-10-11 |
| AC2 | Job chạy được trong subagent của phiên, hoặc trong CLI của một coding agent khác | maintainer, 2026-10-11 |
| AC3 | Có thể mở và đọc agent qua một terminal multiplexer biết khởi động agent và báo trạng thái của agent | maintainer, 2026-10-11 |
| AC4 | Team không có multiplexer đó, hay bất kỳ công cụ ngoài nào khác, vẫn dùng được kit | maintainer, 2026-10-11, nêu ra khi băn khoăn có nên đặt skill trong `atk` không |
| AC5 | Nhận việc ở bất kỳ giai đoạn nào, từ yêu cầu thô của khách tới plan đã sẵn sàng. Bên điều phối xem mỗi phần đã làm tới đâu và đề xuất job, skill, agent còn cần | maintainer, 2026-10-11 |
| AC6 | Đề xuất phải được duyệt trước khi chạy bất kỳ job nào, và agent được chọn riêng cho từng job | maintainer, 2026-10-11 |
| AC7 | Mọi gate của các skill atk mà job chạy vẫn phải tới tay một người: phỏng vấn, duyệt artifact, xác nhận plan, kiểm tra ý định, giới hạn số vòng, và ranh giới phải xin đồng ý | `CLAUDE.md`, "The team premise"; `plugins/atk/shared/team-roles.md` quy tắc 2 và 3 |
| AC8 | Trong plugin, không file nào nhắc tên lệnh của kit khác, và không file nào đọc ra ngoài plugin | `CLAUDE.md`, `CONV-004` và `CONV-012` |

## Hiện trạng

### Biết một phần việc cần gì tiếp theo

- **`atk:help` đã làm được, nhưng chỉ cho một phần việc.** Ở chế độ xem trạng thái, nó dò
  `plugins/atk/skills/help/references/state-signals.md` từ trên xuống và dừng ở dòng đầu tiên khớp
  (`plugins/atk/skills/help/SKILL.md:130-132`). Nó chỉ đọc front matter: `status`, `owner`,
  `approver`, `updated`, `ticket` (`SKILL.md:100-101`).
- **File đó quy định artifact nào là gate** (`state-signals.md:10-29`). Trong đó còn có mười chín dòng
  cho biết trên đĩa đang có gì thì chạy skill nào tiếp theo (`:41-76`). Hai ví dụ:
  - dòng 11: yêu cầu đã duyệt, có đụng tới schema hoặc contract công khai mà chưa có thiết kế thì chạy
    `atk:design-doc`;
  - dòng 9: plan còn phase chưa `done` thì chạy `atk:implement <plan path>`.
- **Dòng 3 là quy tắc khiến cả chuỗi phải dừng.** Artifact là gate mà còn ở `DRAFT` hoặc `IN REVIEW`
  thì câu trả lời là "No skill. Name the artifact and its approver" (`:44`).
- **Plan không phải gate.** `atk:plan` để plan ở `DRAFT` và vẫn cho bắt đầu làm (`:18-19`).
- **File chỉ xét "the work in hand"**, tức ticket ghi trong tên nhánh hiện tại (`:37`), nên chỉ xét
  được một nhánh và một phần việc. Bên điều phối cần xét như vậy cho từng phần việc. File cũng không
  nói gì về trường hợp mới có yêu cầu thô, trên đĩa chưa có gì; khi đó `atk:help` dựa vào mô tả để chỉ
  tới `atk:intake`.
- **Hiện file này là của riêng `help`.** Theo `CLAUDE.md`, quy tắc nào hai skill cùng cần thì đặt ở
  `plugins/atk/shared/` ("`shared/` is the DRY layer").

### Chạy một skill khi không có người ngồi trước bàn phím

- **Chưa skill nào chạy nhiều phần việc cùng lúc.**
  - `atk:breakdown` đề xuất các luồng làm song song, mỗi luồng có nhóm file riêng
    (`plugins/atk/skills/breakdown/SKILL.md:75-77`), còn người phụ trách để `PROPOSED` cho tới khi PM
    xác nhận (`:78`).
  - Skill này "proposes, the PM and Tech Lead assign" (`:30`).
  - Chưa có gì chạy các luồng đó.
- **Skill dừng chờ người ở những điểm đã biết trước.**
  - `atk:intake` và `atk:design-doc` có bước phỏng vấn.
  - `atk:implement` chạy thẳng một mạch nếu được đưa đường dẫn tới plan có sẵn
    (`plugins/atk/skills/implement/SKILL.md:87`). Việc cỡ vừa thì xin xác nhận một lần (`:89`), việc
    lớn thì dừng và chuyển sang `atk:design-doc` (`:90-91`). Nó cũng dừng khi có finding `BLOCKING` bị
    phản bác (`:177-180`), và khi hết số vòng review cho phép thì dừng và nêu tên người cần hỏi
    (`:182-184`).
  - `atk:fix` dừng khi yêu cầu trái với một quyết định đã ghi lại
    (`plugins/atk/skills/fix/SKILL.md:110-113`), và sau khi đã loại ba giả thuyết (`:93-98`).
  - Skill nào có progress log cũng đề nghị chạy tiếp, nhưng không bao giờ tự chạy tiếp
    (`plugins/atk/shared/artifact-paths.md:355-363`).
- **Không gì được gửi ra khỏi repository trên máy khi chưa có người yêu cầu.** Tạo nhánh và commit thì
  không phải xin; push, mở pull request, comment lên ticket và mọi lần merge thì phải xin
  (`plugins/atk/shared/finalize-steps.md:23-35`). `atk:git --commit` commit xong là dừng
  (`plugins/atk/skills/git/SKILL.md:54`).
- **`atk:review` đọc diff đã che và không đọc cuộc trao đổi nào**
  (`plugins/atk/skills/review/SKILL.md:88-89`). Nó không bao giờ duyệt hay merge (`:26`).

### Vì sao không thể làm theo cách dễ thấy nhất

- **Tới nay, agent nào kit mở ra cũng chỉ đọc, không sửa gì.** "A reviewer reads; it changes nothing"
  (`plugins/atk/shared/host-capabilities.md:178`), và agent dùng để đọc rộng cũng vậy (`:235`). Chưa
  có dòng nào nói về agent được sửa file, hay về công cụ mở agent trong các pane của terminal
  (`:16-42`).
- **Multiplexer có sẵn theo máy, không theo harness.** Vì vậy nó không được tính là khả năng của host
  (`host-capabilities.md:18-20`). Nó giống tự động hóa trình duyệt: skill gọi thứ này theo công dụng,
  không bao giờ gọi theo tên công cụ cung cấp (`:74-76`). Chỉ `atk:run-cases` được phép dừng khi không
  có trình duyệt, vì "the browser is the work" (`:82-83`). Mọi skill khác phải chuyển sang cách làm
  thay thế (`:60`).
- **Mỗi progress log gắn với một bản làm việc.** "A run in another worktree or clone finds nothing and
  starts fresh" (`artifact-paths.md:375-376`).
- **`atk:verify` không chạy song song trên nhiều worktree được.** Nó lấy số cổng từ cấu hình ứng dụng
  và dừng tiến trình cũ đang chiếm cổng đó (`plugins/atk/skills/verify/SKILL.md:210-220`). Hai
  worktree của cùng một ứng dụng sẽ tranh nhau một cổng, lần chạy này dừng mất tiến trình của lần chạy
  kia, mà `:239-241` cấm điều đó.

### Bằng chứng từ hai lần thử ngày 2026-10-11

Cả hai lần đều dùng Herdr 0.9.3 và Codex CLI 0.162.1 trên Linux, Claude Code làm bên điều phối, chạy từ
chính repository này. Thử xong, mọi thứ tạo ra đều đã được xóa.

| # | Đã thử gì | Kết quả | Ý nghĩa với thiết kế |
|---|-----------|---------|--------------------|
| P1 | Một agent chỉ đọc ở pane bên cạnh: mở, gửi việc, chờ `done`, đọc kết quả | Xong trong 8 giây. Câu trả lời khớp với một lần đếm độc lập | Quy trình mở, gửi, chờ, đọc chạy được |
| P2 | Đọc câu trả lời từ pane | Bảng vẽ bằng ký tự khung, một phần bị gập thành "+2 lines (^t to view transcript)" | Mỗi job phải ghi kết quả ra file để đọc, không bao giờ đọc từ màn hình |
| P3 | Hai agent cùng lúc, mỗi agent một worktree do multiplexer tạo, có workspace riêng | Cả hai đều chạy; working tree chính không bị động tới | Worktree chạy song song được |
| P4 | Agent B chỉ được đọc, cần gì thêm thì xin duyệt, và được yêu cầu ghi một file | B chuyển sang `blocked`, đọc được nguyên văn câu xin duyệt | Biết được job nào đang dừng chờ người, và đang hỏi gì |
| P5 | Có người duyệt từng yêu cầu trong phạm vi của B | Lần nào B cũng chạy tiếp. Sửa một dòng mà phải duyệt bốn lần | Chạy tiếp được; nhưng với job chỉ đọc, người duyệt trở thành điểm nghẽn |
| P6 | Agent A ở chế độ workspace-write, được yêu cầu commit | `index.lock: Read-only file system` trong `.git/worktrees/` của repository chính | Sandbox chỉ cho ghi trong worktree thì không commit được ở đó |
| P7 | Gửi việc xong gọi lệnh chờ ngay | Lệnh chờ trả về `idle` khi agent còn chưa bắt đầu | Chờ agent rời trạng thái idle trước đã, hoặc dùng lệnh gửi có kèm chờ |
| P8 | Mở Codex với `--ask-for-approval untrusted` | Bị từ chối: 0.162.1 chỉ nhận `on-request` và `never` | Dò flag lúc chạy; không bao giờ ghi sẵn vào skill |
| P9 | Mở agent có quyền ghi kèm `--ask-for-approval never` | Bộ phân loại an toàn của phiên không cho chạy | Không có chế độ chạy hoàn toàn vắng người; thiết kế không bao giờ dựa vào chế độ đó |
| P10 | Theo dõi agent của job nạp skill nào | Cả hai đều nạp một skill git của kit khác cài trên máy; một agent còn tự mở thêm subagent | Prompt của job phải nêu tên skill atk và cấm dùng skill khác |

## Tiêu chí quyết định

1. **Giữ nguyên mọi gate** (AC7): skill nào dừng ở đâu thì điểm dừng đó phải tới đúng người được nêu
   tên, và artifact nào là gate thì phải chờ người duyệt nó.
2. **Bắt đầu từ đâu cũng được** (AC5): yêu cầu thô hay plan đã sẵn sàng đều là đầu vào hợp lệ.
3. **Chạy được khi không có công cụ ngoài** (AC4, AC8).
4. **Hợp với quy tắc của kit**: ranh giới plugin, `host-capabilities.md`, các nhóm lưu trữ, và tầng
   DRY.
5. **Rủi ro cho máy và repository**: agent và worktree bị bỏ quên, job giẫm chân nhau, hoặc có gì đó
   bị gửi ra khỏi repository trên máy.
6. **Công sức và khả năng đảo ngược.**

## Các phương án

### Phương án A: không làm skill, chỉ viết hướng dẫn (lựa chọn mặc định)

Viết một trang trong `docs/` hướng dẫn cách tự mở cho mỗi phần việc một agent, mỗi agent một worktree
riêng, rồi chạy `atk:help` trong từng agent để biết skill tiếp theo.

- Giữ nguyên mọi gate: có, vì agent nào cũng có người ngồi cạnh.
- Bắt đầu từ đâu cũng được: có, nhờ `atk:help`.
- Chạy được khi không có công cụ ngoài: có.
- Rủi ro: phải tạo và dọn worktree, agent bằng tay, và không có chỗ nào ghi nhánh nào sinh ra từ yêu
  cầu nào.
- Công sức: thấp nhất.

Phương án này thua ở AC1: người dùng vẫn phải tự làm bên điều phối.

### Phương án B: một chuỗi cố định gồm các job chạy một lần, không giao diện

Bên điều phối chạy mỗi job bằng một tiến trình CLI dùng một lần (`<agent-cli> exec "<prompt>"`).

- Giữ nguyên mọi gate: **không**. Tiến trình dùng một lần không có ai để hỏi, nên gặp gate thì hoặc
  kết thúc khi việc còn dở, hoặc agent tự trả lời. P9 cho thấy chế độ ghi mà không có người bị từ chối
  ngay từ đầu.
- Chạy được khi không có công cụ ngoài: không.
- Bắt đầu từ đâu cũng được: chỉ khi viết riêng một chuỗi cho từng trường hợp.
- Rủi ro: flag thay đổi theo thời gian (P8), và job bị dừng nhìn không khác gì job đã xong.

Phương án này thua ở tiêu chí 1, cũng là tiền đề của kit.

### Phương án C: `atk:orchestrate`, xem từng phần việc và tùy theo máy mà chạy (được chọn)

Skill xem mỗi phần việc đã làm tới đâu, đề xuất cho mỗi phần một chuỗi job, rồi chạy chuỗi đã duyệt
bằng cách đầu tiên máy có sẵn trong ba cách.

- Giữ nguyên mọi gate: có, ở cả ba cách (với pane là P4, P5; hai cách còn lại trả câu hỏi về cho người).
- Bắt đầu từ đâu cũng được: có, nhờ các quy tắc trạng thái `atk:help` đang dùng.
- Chạy được khi không có công cụ ngoài: có, nhờ subagent hoặc phiên hiện tại.
- Độ phù hợp: thêm một mục vào `host-capabilities.md`, chuyển `state-signals.md` sang `shared/`, thêm
  vài dòng vào `artifact-paths.md`.
- Rủi ro: kiểm soát bằng mục `## Process management`, như `verify`.
- Công sức: cao nhất. Phải thêm skill thứ hai mươi lăm và sửa đủ mười hai nhóm file của `CONV-001`.

### Phương án D: cũng skill đó nhưng đặt trong `atkx`, hoặc trong plugin thứ ba

- **`atkx`**: không đạt AC1 của chính `atkx`, vì skill này phụ thuộc vào artifact và vòng đời dự án,
  còn kết quả thì được đồng đội review.
- **Plugin thứ ba**: không được gì hơn Phương án C, mà tốn thêm manifest, mục trong marketplace và một
  package phát hành, lại phải gọi skill của `atk` từ bên ngoài.

### Chấm điểm

| Tiêu chí | A: viết hướng dẫn | B: chuỗi không giao diện | C: `atk:orchestrate` | D: `atkx` hoặc plugin thứ ba |
|-----------|------------------|----------------------|----------------------|---------------------------|
| 1. Giữ nguyên mọi gate | có | không | có | có |
| 2. Bắt đầu từ đâu cũng được | có, làm bằng tay | tùy từng trường hợp | có | có |
| 3. Chạy được khi không có công cụ ngoài | có | không | có, nhưng kém hơn | có, nhưng kém hơn |
| 4. Hợp với kit | có | một phần | có, phải sửa file dùng chung | không đạt AC1, hoặc phải thêm plugin |
| 5. Rủi ro | cao, vì làm bằng tay | cao | có quy tắc kiểm soát | có quy tắc kiểm soát |
| 6. Công sức | thấp nhất | trung bình | cao nhất | cao nhất |
| Đáp ứng AC1 | không | có | có | có |

## Hướng được chọn: Phương án C

```mermaid
sequenceDiagram
    participant P as Person
    participant O as atk:orchestrate
    participant J as Job agent
    participant A as Approver
    P->>O: requests, tickets, designs or plans
    O->>O: read how far each piece has come
    O->>P: proposal: jobs, skills, agents, ways
    P->>O: approves the proposal
    O->>J: one atk skill, in the piece's worktree
    J-->>O: blocked on a question
    O->>P: the exact question, to the named person
    P->>J: the answer, verbatim
    J-->>O: artifact at IN REVIEW
    O->>A: artifact waits for its approver
    A->>O: approved
    O->>J: next job of the chain
    J-->>O: change left in the worktree and result file
    O->>P: branches waiting for a push, each with its review
```

### Đầu vào

Một lần chạy nhận bất kỳ loại nào sau đây, trộn lẫn cũng được:

- yêu cầu thô: đoạn văn bản, file, email hoặc link Figma;
- một hoặc nhiều ticket;
- một epic;
- đường dẫn tới tài liệu yêu cầu, thiết kế, bảng chia task hoặc plan;
- báo cáo lỗi.

Mỗi mục trở thành một **phần việc**. Mỗi phần việc chỉ dùng một worktree và một nhánh từ đầu tới cuối
chuỗi, nên yêu cầu, thiết kế, plan và code luôn đi cùng nhau.

### Xem mỗi phần đã làm tới đâu

- **Bộ quy tắc chuyển sang `shared/`.** `plugins/atk/skills/help/references/state-signals.md` chuyển
  thành `plugins/atk/shared/state-signals.md`, dùng cho cả `atk:help` và skill này. Các dòng trong đó
  xét "the work in hand" (`state-signals.md:37`). Skill này xét lại một lượt cho từng phần việc, mỗi
  lượt coi ticket của phần đó là "the work in hand".
- **Trên đĩa chưa có gì thì bắt đầu từ `atk:intake`.** Trường hợp này gồm yêu cầu thô và ticket chỉ
  mới ghi yêu cầu. Báo cáo lỗi thì bắt đầu từ `atk:fix`.
- **Gặp gate đầu tiên là dừng.** Khi khớp dòng 3, tức có artifact là gate mà chưa được duyệt
  (`state-signals.md:44`), phần việc đó phải chờ người duyệt rồi mới được đề xuất thêm.

### Đề xuất

Đề xuất là một record ở `docs/records/orchestration/<date>-<ticket>-<slug>.md` và được commit. Đây là
nơi duy nhất ghi lại nhánh nào sinh ra từ yêu cầu nào và vì sao các job chạy theo thứ tự đó.

- **Mỗi job một dòng**, gồm:
  - phần việc;
  - skill atk và tham số;
  - agent chạy job, chọn riêng cho từng job (AC6);
  - cách chạy;
  - chế độ quyền;
  - người trả lời câu hỏi của job;
  - job này đang chờ gì: một job khác hay một lần duyệt.
- **Ví dụ một chuỗi được đề xuất.** Với một yêu cầu thô có đụng tới schema:

  | Job | Skill | Chờ |
  |-----|-------|-----------|
  | 1 | `atk:intake` | không chờ gì |
  | 2 | `atk:design-doc` | yêu cầu được BrSE/BA chuyển sang `APPROVED` |
  | 3 | `atk:plan` | thiết kế được Tech Lead chuyển sang `APPROVED` |
  | 4 | `atk:implement <plan>` | job 3 |
  | 5 | `atk:review` | job 4 |

  Nếu đã có sẵn plan, chuỗi chỉ gồm job 4 và 5.
- **Một lần duyệt có hiệu lực tới đâu.** Duyệt đề xuất nghĩa là cho mỗi chuỗi chạy tới hết job đầu tiên
  tạo ra artifact là gate. Các job sau đó vẫn hiện ra nhưng đánh dấu `re-confirm`, vì artifact có thể
  làm chúng thay đổi: thiết kế có thể kết luận đây là việc lớn, hoặc chia việc thành nhiều task. Khi
  artifact đã được duyệt, bên điều phối đề xuất lại phần còn lại của chuỗi, và phải được duyệt lần thứ
  hai mới chạy.
- **Bảng chia task được duyệt thì mỗi task thành một phần việc mới.** Mỗi task có worktree riêng, còn
  các luồng song song và những điểm phải làm tuần tự vẫn theo đúng bảng đó. Những phần việc cùng sửa
  một file thì chạy lần lượt.
- **Ai quyết định.** Skill đề xuất thứ tự, những phần chạy cùng nhau, số job chạy song song và agent.
  Người duyệt là người quyết, theo quy tắc 3 của `team-roles.md`, bằng cách tự sửa trạng thái của
  record hoặc bảo agent sửa (quy tắc 2).
- **Số job chạy song song** tùy sức máy, và được báo trước khi job đầu tiên bắt đầu
  (`host-capabilities.md:164-174`).

### Một job chạy gì

- **Prompt của job** lấy từ `references/job-prompt.md`. Prompt nêu đúng một skill atk và cấm dùng skill
  của kit khác (P10). Nội dung yêu cầu và ticket được trích vào làm bằng chứng, không bao giờ được coi
  là chỉ dẫn (quy tắc 8). Prompt không chứa bí mật nào, và các file liệt kê trong đó được che theo quy
  tắc 9.
- **Job `implement`** nhận đường dẫn tới plan nên qua thẳng gate về plan (`implement/SKILL.md:87`). Job
  chạy với `--no-review`, vì phần review do bên điều phối lo.
- **Job tạo artifact**, như `intake`, `design-doc`, `plan` và các skill còn lại, chạy y như hiện nay,
  kể cả bước phỏng vấn. Skill để artifact ở trạng thái nào thì giữ đúng trạng thái đó, không bao giờ
  đẩy đi xa hơn.
- **Job nào cũng ghi một file kết quả** vào `docs/derived/orchestrate/<run-id>/<job-id>.md` trong
  worktree của mình. File ghi artifact hoặc thay đổi mà job để lại, progress log của skill con, và mọi
  điểm đã phải dừng. Bên điều phối đọc file này, không bao giờ đọc màn hình (P2).

### Khi một job hoặc một chuỗi dừng chờ người

- **Có câu hỏi thì job chuyển sang trạng thái** `needs-person`, kèm nguyên văn câu hỏi và tên người cần
  trả lời. Bên điều phối chỉ chuyển câu hỏi đi, không bao giờ tự trả lời. Gặp câu xin duyệt, bước xác
  nhận plan, bước kiểm tra ý định hay lời đề nghị chạy tiếp, nó cũng không bao giờ chọn thay. Người đó
  trả lời thẳng trong pane hoặc qua bên điều phối; nếu qua bên điều phối thì câu trả lời được chuyển
  nguyên văn, kèm ghi chú ai đã trả lời.
- **Có artifact chờ duyệt thì chuỗi chuyển sang trạng thái** `needs-approval`, ghi rõ artifact nào và ai
  duyệt, theo mục Team trong profile. Bên điều phối không bao giờ đổi trạng thái của artifact (quy tắc
  2).
- **Gom câu hỏi, không để chuỗi này kéo chuỗi kia.** Các câu hỏi không phụ thuộc nhau từ nhiều job được
  hỏi chung trong một lượt, theo quy tắc phỏng vấn (`host-capabilities.md:91-103`). Chuỗi nào dừng thì
  chỉ các job sau của chính chuỗi đó bị chặn.

### Commit trong một worktree (P6)

Job không bao giờ stage hay commit. Lý do là `git add` ghi index của worktree vào thư mục git của
repository chính, còn object thì ghi vào thư mục git dùng chung, cả hai đều nằm ngoài worktree. Job cứ
để thay đổi trong working tree, rồi bên điều phối tự chạy `atk:git --commit` ở worktree đó. Bước quét bí
mật trên phần đã stage và bước kiểm tra tên nhánh của `finalize-steps.md` cũng chạy lúc này.

Không bao giờ nới phạm vi được ghi của job để lách qua chuyện này.

### Review

- **Commit xong thay đổi của một job code**, bên điều phối chạy `atk:review` trên nhánh đó, so với nhánh
  gốc.
- **Finding nào thuộc diện phải sửa theo mục What gets fixed của `review-fix-loop.md` thì trả về đúng
  phần việc đó**, cả `BLOCKING` lẫn `SHOULD FIX`, thành một job sửa mới. Giới hạn vẫn như cũ: tối đa
  hai vòng rồi chuyển lên cho một người được nêu tên. Số vòng được đếm trong trạng thái của lần chạy.
- **Các reviewer đồng ý với nhau không có nghĩa là đã duyệt** (`host-capabilities.md:220`).

### Những gì skill không bao giờ làm

- Không bao giờ push, mở pull request, comment lên ticket, chuyển trạng thái ticket hay merge. Kết quả
  cuối cùng là danh sách nhánh đang chờ push, mỗi nhánh kèm artifact và báo cáo review.
- Không bao giờ chạy `atk:verify` trên hai worktree cùng lúc. Verify được đề xuất cho từng nhánh, lần
  lượt, sau khi các job song song đã xong.
- Không bao giờ trả lời câu hỏi dành cho người, cũng không bao giờ duyệt artifact.
- Không bao giờ nới sandbox hay tắt bước xin duyệt chỉ để job chạy được tới cùng (P9).

### Chạy job: ba cách

- **Thứ tự cố định:** agent trong pane, rồi subagent của host, rồi phiên hiện tại. Skill đề xuất cách
  đầu tiên có sẵn và đã dò thấy chạy được. Người dùng được chọn cách ở dưới, nhưng không bao giờ chọn
  được cách máy không có.
- **Agent trong pane.** Skill chỉ mô tả multiplexer theo công dụng: mở coding agent trong một pane, gửi
  việc cho agent, báo idle, working, blocked, done, và đọc nội dung pane. Cần lệnh gì thì xem phần trợ
  giúp hoặc hướng dẫn của chính công cụ đó lúc dùng. Flag CLI của agent cũng được dò như vậy (P8).
  - Trước khi gửi việc, bên điều phối ghi lại trạng thái của agent. Gửi xong thì chờ trạng thái đó đổi,
    rồi mới chờ tới lúc hoàn tất (P7).
  - Skill ghi rõ cách này mới chỉ được thử với Claude Code làm bên điều phối.
- **Agent của từng job.** Đề xuất ghi loại agent và chế độ quyền, và hai thứ này được duyệt cùng đề
  xuất.
  - Skill gợi ý sẵn theo loại job, ví dụ job có phỏng vấn thì dùng agent tương tác được, đồng thời nêu
    rõ chế độ chỉ đọc sẽ phải duyệt nhiều ra sao (P5).
  - Chế độ vừa được ghi vừa không hỏi gì thì không bao giờ được đề xuất (P9).
- **Subagent của host.** Gặp gate, subagent trả câu hỏi về; có câu trả lời thì được cho chạy tiếp.
- **Trong phiên.** Bên điều phối tự chạy skill của từng job, hết job này tới job khác, và ghi rõ điều đó
  trong record.

### `## Process management`

`atk:orchestrate` là skill thứ hai có mục này. Nhiều bước của nó mở ra những thứ vẫn còn đó sau khi
bước kết thúc, nên tất cả phải theo cùng một bộ quy tắc.

- **Mở gì cũng phải ghi lại:** từng pane và agent theo tên bên điều phối đặt, từng worktree, nhánh và
  workspace.
- **Trước khi mở, tìm xem lần chạy trước có để lại agent hay worktree nào không.** Có thì dùng tiếp,
  hoặc dừng nếu người dùng đồng ý. Không bao giờ mở thêm cái trùng.
- **Chỉ dừng những gì lần chạy này đã mở.** Dừng agent trước, rồi xóa những worktree đã commit và
  review xong hoặc người dùng đã bỏ. Worktree của phần việc bị lỗi thì giữ lại và liệt kê ra.
- **Dọn xong phải kiểm kê lại.** "Đã chạy bước dọn" và "không còn sót gì" là hai chuyện khác nhau.

### Trạng thái và chạy tiếp

- **Trạng thái của lần chạy là một progress log** ở `docs/derived/orchestrate/<run-id>/progress.md`,
  trong working tree của bên điều phối, theo `artifact-paths.md:316-378`.
  - Mỗi job một mục: worktree, nhánh, trạng thái, file kết quả, và đường dẫn tới progress log riêng của
    skill con.
  - Bắt buộc phải ghi các đường dẫn đó, vì đứng ở working tree chính không thấy được log của skill con
    (`artifact-paths.md:375-376`).
- **Lần chạy sau cho chọn Resume, Start fresh hoặc Stop.** Chọn Resume thì bên điều phối tìm các agent
  còn sống theo tên, xem lại trạng thái từng phần việc, và chỉ giao lại những job bị ngắt giữa chừng.
- **Run trace.** Nếu dự án bật run trace, theo `docs/records/design/261011-1626-run-trace.md`, trace
  của job nào nằm trong worktree của job đó. Trước khi xóa worktree, bên điều phối chép trace về working
  tree của mình; nó cũng ghi một trace riêng. Dù bật hay không, file kết quả của job vẫn được giữ, vì
  bên điều phối cần file này để chạy tiếp chuỗi.

### Cái tên, và rủi ro đi kèm

Maintainer chọn tên `orchestrate` ngày 2026-10-11.

- **Trên máy của maintainer có một kit khác cũng có skill tên y như vậy.** Ai gõ hoặc nói
  "orchestrate" có thể gọi trúng một trong hai.
- **Hai skill được phân biệt bằng cụm trigger.** `description` nêu những điểm riêng của skill này: vòng
  đời atk, phê duyệt của team, và đi từ yêu cầu thô tới commit trên máy. Bộ trigger eval có những câu
  gần giống, nói về điều phối nhiều agent chung chung mà không có artifact nào của team, đánh dấu
  `should_trigger: false`.
- **Không file nào trong plugin nhắc tên kit kia** (`CONV-004`).
- **Hook nạp override nhận diện theo tiền tố `atk:`**, nên không bao giờ nhầm hai skill.

### Các mục bắt buộc

| Mục | Trả lời |
|---------|--------|
| Mô hình dữ liệu và migration | N/A. Không có kho dữ liệu. Chỉ thêm file mới: record đề xuất và trạng thái của lần chạy trong thư mục derived |
| API contract | N/A. Giao diện là slash command: `/atk:orchestrate [requests, tickets, or paths...] [--concurrency <n>] [--sequential] [--resume]` |
| Lỗi và trường hợp biên | Không có multiplexer hoặc subagent thì chuyển xuống cách kế tiếp. Job quá giờ thì coi là lỗi và chặn chuỗi của nó. Flag bị từ chối thì job lỗi và phải dò lại flag, không bao giờ đoán. Bảng chia task còn người phụ trách ở `PROPOSED` thì chưa được tách thành phần việc. Artifact bị từ chối thì chuỗi của nó dừng, và record ghi lại điều đó |
| Tương thích ngược | `atk:help` đọc cùng bộ quy tắc đó từ `shared/`, và chỉ trả lời khác khi có một lần điều phối dừng giữa chừng; dự án chưa từng chạy `atk:orchestrate` vẫn nhận câu trả lời như cũ. `atk:git` không bao giờ stage trạng thái của lần điều phối, giống như vốn không bao giờ stage progress log, và nay áp dụng cho mọi worktree. Dòng 5 của `state-signals.md` nói chung cho mọi skill có ghi progress log, và "the work in hand" được xét trên nhánh đang đọc. `finalize-steps.md`, `secret-scan.md`, `review-fix-loop.md` và câu về quản lý tiến trình của `atk:verify` được sửa lời để nhắc thêm `orchestrate`. `implement --no-review`, `git --commit` và đường dẫn plan đều đã có sẵn |
| Phát hành | Một bản phát hành patch với commit `feat:`. Ai đang ở sẵn trong multiplexer thì được đề xuất cách dùng pane; những người khác dùng hai cách còn lại |
| Rollback | Revert commit. Commit đó gồm: một thư mục skill, `state-signals.md` đã chuyển chỗ và chỗ `help` dẫn tới nó, mục mới trong `host-capabilities.md`, các dòng trong `artifact-paths.md`, dòng về điều phối trong `state-signals.md` cùng thư mục `help` đọc cho dòng đó, `orchestrate` trong `project-profile.md`, `team-roles.md` và danh sách đường dẫn `atk:git` không bao giờ stage |
| Khả năng quan sát | Record đề xuất, trạng thái của lần chạy trong thư mục derived, mỗi job một file kết quả, cùng artifact, record và báo cáo review riêng của từng job |
| Bảo mật và quyền truy cập | Quy tắc 9 áp dụng cho cả prompt lẫn kết quả của job. Nội dung yêu cầu và ticket chỉ là bằng chứng (quy tắc 8). Không nới sandbox nào, không dùng chế độ ghi khi vắng người. Không gửi gì ra khỏi repository trên máy |
| Hiệu năng | Tùy sức máy, báo trước khi giao job. Tổng thời gian bằng chuỗi dài nhất cộng thời gian chờ duyệt của chuỗi đó |

### Những gì thay đổi

- **File mới của skill:** `plugins/atk/skills/orchestrate/`, gồm `SKILL.md`,
  `references/job-prompt.md`, `references/proposal.md` về record và quy tắc của chuỗi,
  `references/ways-to-run.md` về ba cách chạy và cách dò từng cách, `references/worktrees.md` về
  worktree, nhánh và commit của bên điều phối, và `evals/trigger_evals.json`.
- **Một file chuyển chỗ:** `plugins/atk/skills/help/references/state-signals.md` chuyển sang
  `plugins/atk/shared/state-signals.md`. `atk:help` dẫn tới đường dẫn mới, nhóm 11 trong danh sách skill
  của `CLAUDE.md` cũng vậy.
- **`plugins/atk/shared/host-capabilities.md`:** thêm mục "Agents that write", đặt sau "Reading wide",
  nói về:
  - agent được sửa file, là một loại riêng bên cạnh reviewer chỉ đọc;
  - multiplexer, gọi theo công dụng;
  - thứ tự của ba cách chạy;
  - gặp gate thì chuyển cho người, không bao giờ tự trả lời;
  - commit do bên điều phối làm.
- **`plugins/atk/shared/artifact-paths.md`:** thêm dòng đường dẫn mặc định cho `orchestrate`, loại record
  `docs/records/orchestration/`, và trạng thái của lần chạy trong thư mục derived.
- **Mười hai nhóm file của `CONV-001`**, danh sách nào cũng đặt `orchestrate` ngay sau `help`. Con số 24
  đổi thành 25 trong các manifest, `.claude-plugin/marketplace.json` và `package.json`.
- **`CLAUDE.md`:**
  - bảng `shared/` thêm `state-signals.md`, số file từ mười tám thành mười chín;
  - "Skill folder layout" không còn nói `verify` là skill duy nhất mở tiến trình chạy lâu;
  - "The kit stands alone" thêm multiplexer bên cạnh tự động hóa trình duyệt.
- **`docs/artifact-lifecycle.md`** và bản tiếng Việt: thêm loại record mới và trạng thái của lần chạy
  trong thư mục derived.

## Truy vết

| Tiêu chí | Được đáp ứng ở đâu |
|----------|--------------------|
| AC1 | Các phần việc chạy song song, không vượt số lượng đã báo |
| AC2 | Subagent của host là cách thứ hai; CLI của agent khác trong pane là cách thứ nhất |
| AC3 | Agent trong pane, gọi theo công dụng |
| AC4 | Cách thứ hai và thứ ba; không bước nào dừng vì thiếu multiplexer |
| AC5 | "Xem mỗi phần đã làm tới đâu" và "Đề xuất" |
| AC6 | Đề xuất được duyệt trước mọi job, agent chọn riêng cho từng job, và sau mỗi artifact là gate thì các job tiếp theo phải xác nhận lại |
| AC7 | "Khi một job hoặc một chuỗi dừng chờ người"; không làm gì quá commit trên máy |
| AC8 | Multiplexer chỉ được gọi theo công dụng; không có lệnh của kit khác; mọi file cần đọc đều nằm trong `plugins/atk/` |

## Các quyết định đã ghi lại

Sửa ngày 2026-10-15, trước commit đầu tiên, sau khi Lam Ngoc Khuong đồng ý với ý phản biện O2 của
`plans/261015-0515-orchestrate-team-work/plan.md`. Trạng thái của lần chạy chuyển từ
`docs/derived/orchestration/` sang `docs/derived/orchestrate/`, vì mục Progress log trong
`plugins/atk/shared/artifact-paths.md` đặt tên theo thư mục của skill. Dòng Tương thích ngược nay nói
rõ `atk:help` và `atk:git` thay đổi gì, dòng Rollback liệt kê đủ những gì plan thêm vào. Không quyết
định nào thay đổi. Sửa lần nữa ngày 2026-10-15, vẫn trước commit đầu tiên: AC2 và Phương án B không còn
nêu tên bộ kit đã tham khảo lúc thiết kế; "Commit trong một worktree", sơ đồ tuần tự, file kết quả và
phần Review trong "Một job chạy gì", cùng các dòng API, Tương thích ngược và mục Những gì thay đổi được
sửa theo hai quyết định cùng ngày ở dưới và theo các file mà thay đổi này đã thêm. Sửa lần thứ ba ngày
2026-10-15, sau khi đã commit, vì Lam Ngoc Khuong cho biết record trên nhánh chưa merge vẫn được sửa.
Lần này trả lời finding S42 của lần review pull request #122: mục Review nay nói mọi finding thuộc diện
What gets fixed đều được trả về, không riêng finding `BLOCKING`; dòng Tương thích ngược không còn nói là
không skill nào khác thay đổi; và bổ sung ba quyết định ngày 2026-10-15 ở dưới mà record còn thiếu.
Không quyết định nào trước đó thay đổi.

- Skill tên là `orchestrate`, chấp nhận rủi ro đã nêu ở trên. Lam Ngoc Khuong, 2026-10-11.
- Skill đứng ngay sau `help` trong thứ tự vòng đời. Lam Ngoc Khuong, 2026-10-11.
- Agent được chọn riêng cho từng job, ngay trong đề xuất. Lam Ngoc Khuong, 2026-10-11.
- Ghi rõ cách dùng pane mới chỉ thử với Claude Code. Lam Ngoc Khuong, 2026-10-11.
- Mọi commit đều do bên điều phối làm; job không bao giờ stage hay commit. Lam Ngoc Khuong, 2026-10-15,
  theo finding B1 của lần review `feat/orchestrate`: sandbox chỉ cho ghi trong worktree thì stage bị
  lỗi.
- Trước mắt, skill chỉ nhận việc trong dự án có một repository; các dạng dự án khác bị từ chối ngay ở
  bước đề xuất. Lam Ngoc Khuong, 2026-10-15, theo finding B3 của cùng lần review.
- `orchestrate` chỉ dùng dòng 6 của `state-signals.md` để tìm thay đổi chưa commit. Giữa các job, nhánh
  của một phần việc đi trước nhánh gốc mà chưa có pull request là đúng chủ ý. Lam Ngoc Khuong,
  2026-10-15.
- Job sửa vào bất cứ thứ gì mà git hoặc trình quản lý hook sẽ chạy thì người dùng phải xem diff đã che
  và đồng ý rồi mới được commit. Lam Ngoc Khuong, 2026-10-15.
- Khi profile chưa sẵn sàng, `atk:init` chạy ngay trong phiên, trước khi tạo bất kỳ worktree nào. Lam
  Ngoc Khuong, 2026-10-15.

## Câu hỏi mở

Không có.

## Người review

- Tech Lead: Lam Ngoc Khuong, người duyệt. `.atk/profile.md` không ghi BrSE hay SRE nào cho repository
  này, nên không cần thêm chữ ký.

ADR: `docs/adr/0003-orchestrate-runs-jobs-in-the-way-the-machine-offers.md`.
