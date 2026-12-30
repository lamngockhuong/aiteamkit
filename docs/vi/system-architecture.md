# Kiến trúc hệ thống

## Tổng thể

`atk` chỉ gồm nội dung và manifest. Không có bước build, bundler hay runtime: harness đọc thẳng
Markdown và JSON trong thư mục plugin.

Repo này là một marketplace có hai plugin: `atk` ở `plugins/atk/` và `atkx` ngay bên cạnh, ở
`plugins/atkx/`. Mỗi harness tìm ra hai plugin nhờ một file marketplace đặt ở gốc repo.

```
aiteamkit/
  .claude-plugin/marketplace.json     liệt kê atk và atkx cho Claude Code
  .cursor-plugin/marketplace.json     liệt kê atk và atkx cho Cursor
  .agents/plugins/marketplace.json    liệt kê atk và atkx cho OpenAI Codex CLI
  plugins/atk/                        plugin; khi cài chỉ thư mục này được sao chép, không có gì ở cấp trên
    .claude-plugin/     plugin.json                        Claude Code
    .cursor-plugin/     plugin.json                        Cursor
    .codex-plugin/      plugin.json (+ khối interface)     OpenAI Codex CLI
    skills/<name>/SKILL.md        25 skill, mỗi skill một thư mục
    skills/<name>/references/*.md phần chi tiết, cần mới đọc: template, checklist, playbook
    skills/<name>/references/*.tsv danh sách đi kèm một file tham chiếu, mỗi dòng một bản ghi
    skills/<name>/evals/*.json    các case kiểm tra trigger của description
    shared/*.md                   lớp DRY, dùng chung cho các skill có dẫn tới
    hooks/                        nhắc tạo profile và nạp file override, cho Claude Code và Codex
    agents/read-only-reviewer.md  agent chỉ đọc, dùng khi review, phản biện và đọc diện rộng, Claude Code
    assets/*.svg                  icon và logo cho trang marketplace
    CHANGELOG.md                  do release-please viết cho plugin này
    LICENSE                       bản sao giấy phép ở gốc repo, vì khi cài không có gì khác đi theo
  plugins/atkx/                       plugin thứ hai, ba manifest, skills/skill-eval/, skills/doc-audit/ và skills/request-audit/
    LICENSE                       cũng bản sao đó
  docs/, docs/vi/               tài liệu dự án, song ngữ
  .atk/                         profile và override của chính kit, dùng khi kit tự chạy skill trên mình
```

Cây thư mục này không có chỗ nào mô tả dự án cài kit. Thông tin đó nằm trong đúng một file ở **dự án
đích**: `.atk/profile.md`, do `atk:init` viết và thường được commit cùng dự án. Có hai kiểu tổ chức
dự án mà file này không được git theo dõi, xem `plugins/atk/shared/project-profile.md`. Thư mục
plugin chỉ để đọc và dùng chung cho mọi dự án trên máy, nên không thể ghi vào đó một thông tin chỉ
đúng với một dự án.

Chỉ hai thư mục plugin được phát hành, mỗi thư mục phát hành riêng. Skill, file dùng chung hay hook
mà đọc file nằm ngoài plugin của mình thì trên máy người dùng sẽ không đọc được gì, và đường dẫn
trong manifest cũng không được trỏ ra ngoài plugin. Vì thế `atk:init` để bảng người duyệt mặc định
theo vai trò ở `plugins/atk/skills/init/references/role-defaults.md` chứ không để trong `docs/`. Thư
mục `.atk/` trong cây trên là của riêng kit và chỉ đúng với `aiteamkit`; có nó vì kit dùng skill của
mình cho chính mình. Thư mục này nằm ngoài plugin nên không bao giờ đến máy người dùng.

## Mỗi plugin một bộ nội dung, ba manifest

Trong `plugins/atk/` có ba thư mục manifest, cùng mô tả một thư mục `skills/` cho ba harness. Mỗi
file marketplace ở gốc repo trỏ harness của mình tới `plugins/atk/` và `plugins/atkx/`; ba manifest
của `atkx` cũng làm như vậy với thư mục `skills/` riêng của nó, xem mục kế tiếp. Nội dung skill
không bao giờ bị chép thành nhiều bản cho từng harness. Các manifest chỉ khác nhau ở cách khai báo
nội dung, và mọi đường dẫn trong đó đều tính từ thư mục plugin:

| Manifest | Cách khai báo skill | Phần riêng của harness |
|----------|---------------------|------------------------|
| `plugins/atk/.claude-plugin/plugin.json` | không khai báo; Claude Code tự quét `skills/` | có tên trong `.claude-plugin/marketplace.json` ở gốc repo |
| `plugins/atk/.cursor-plugin/plugin.json` | `"skills": "./skills/"` | `displayName`; có tên trong `.cursor-plugin/marketplace.json` ở gốc repo |
| `plugins/atk/.codex-plugin/plugin.json` | `"skills": "./skills/"` | khối `interface{}` gồm `defaultPrompt`, icon, `brandColor`; có tên trong `.agents/plugins/marketplace.json` |

```mermaid
flowchart TD
    MK["các file marketplace ở gốc repo<br/><small>mỗi harness một file, đều trỏ tới plugins/atk và plugins/atkx</small>"] --> CP
    MK --> UP
    MK --> XP
    CP["plugins/atk/.claude-plugin/plugin.json"] --> SK["plugins/atk/skills/<br/><small>25 thư mục, mỗi thư mục một SKILL.md</small>"]
    UP["plugins/atk/.cursor-plugin/plugin.json"] --> SK
    XP["plugins/atk/.codex-plugin/plugin.json<br/><small>+ khối interface</small>"] --> SK
    SK --> SH["plugins/atk/shared/<br/><small>skill nào cần thì dẫn tới</small>"]
```

Không có lớp `commands/`. Mỗi skill đã là một slash command, tên lấy theo thư mục; lúc nạp, harness
đọc `plugin.json` rồi thêm tiền tố `atk:` vào trước.

## Plugin thứ hai: atkx

`plugins/atkx/` nằm cạnh `plugins/atk/` trong cùng marketplace, cũng có ba thư mục manifest như vậy
và ba skill: `skill-eval`, `doc-audit` và `request-audit`. Đây là chỗ dành cho skill tiện ích, không phụ thuộc
artifact nào và không gắn với vòng đời dự án. Phụ thuộc chỉ đi một chiều: skill của `atkx` được gọi
skill của `atk`, còn `atk` không bao giờ gọi skill của `atkx`, nên chỉ cài `atk` vẫn dùng được trọn
vẹn. Trong `atk`, chỉ `atk:help` nhắc tới `atkx`: gặp câu hỏi mà không skill `atk` nào lo được, nó
gợi ý skill `atkx` phù hợp kèm lệnh cài. Danh sách để gợi ý nằm ở
`plugins/atk/skills/help/references/atkx-skills.md`, vì trên máy người dùng không có thư mục `atkx`
nằm cạnh để đọc. Trên Claude Code, manifest của `atkx` khai báo `"dependencies": ["atk"]` nên cài
`atkx` là có luôn `atk`. Cursor và Codex không có trường này, người dùng phải tự cài cả hai, và
skill của `atkx` luôn kiểm tra skill `atk` cần gọi đã có hay chưa rồi mới gọi. Hai plugin không đọc
file của nhau, cũng không có symlink nào nối giữa hai bên. Mỗi plugin là một package phát hành
riêng, gắn tag `atk-v*` và `atkx-v*`. Quy tắc cụ thể và tiêu chí nhận skill đầu tiên nằm trong
`CLAUDE.md`, mục "`atkx` sits beside `atk`, and the dependency runs one way".

## Cơ chế nạp

Lúc khởi động, harness chỉ nạp phần frontmatter của mọi `SKILL.md`. Khi có yêu cầu, bộ định tuyến so
yêu cầu đó với frontmatter, chủ yếu là trường `description` và các cụm trigger trong đó. Chọn được
skill rồi mới đọc tới phần thân `SKILL.md`.

Vì vậy cả bộ kit phải giữ kỷ luật về độ dài:

| Lớp | Nạp khi nào | Độ dài cho phép |
|-----|-------------|-----------------|
| frontmatter `description` | Luôn luôn, với mọi skill đã cài: 25 skill của `atk`, cộng skill của `atkx` nếu có cài | Vài dòng; trigger chỉ viết ở đây, không viết chỗ khác |
| thân `SKILL.md` | Khi skill được gọi | Dưới 500 dòng |
| `references/*.md` | Chỉ khi một bước trong workflow mở ra | Không giới hạn, vì bình thường không đọc tới |
| `references/*.tsv` | Chỉ khi đọc file tham chiếu quy định về danh sách đó | Mỗi dòng một bản ghi, nên chỉ dài thêm theo số dòng, không thêm văn xuôi |
| `plugins/atk/shared/*.md` | Chỉ khi có skill dẫn tới | Ngắn, vì có thể nhiều skill cùng mở |
| `plugins/atk/shared/run-trace.md` | Ở mọi lần chạy, do hai dòng trace trong workflow của skill nào cũng dẫn tới, trừ khi profile ghi `Run trace: off` | 9.000 byte, do `tests/verify.sh` giữ; trường hợp hiếm và chi phí đã đo nằm ở `run-trace-details.md`, mỗi lần chỉ mở một mục |
| `plugins/atk/shared/secret-scan.md` | Khi một lần chạy cần quét hoặc che diff; `secret-scan.sh` bên cạnh chỉ để chạy, không đọc | 10.000 byte, do `tests/verify.sh` giữ |
| `plugins/atk/shared/artifact-paths.md` | Khi một lần chạy có ghi artifact | 15.000 byte, do `tests/verify.sh` giữ; các trường hợp hiếm nằm ở `artifact-paths-details.md`, mỗi lần chỉ mở một mục |
| `plugins/atk/shared/progress-log.md` | Khi chạy `atk:fix`, `atk:verify`, `atk:implement` và `atk:orchestrate`, bốn skill có ghi progress log; riêng mục Path thì skill nào stage file cũng đọc | 7.000 byte, do `tests/verify.sh` giữ |
| `.atk/profile.md` | Một lần mỗi lần chạy. Skill cần thông tin dự án thì đọc hết; các skill còn lại chỉ đọc dòng `Run trace` và cột Name của mục Team, thêm dòng `Reading agent model` hoặc `Review agent model` trong mục Team nếu có tạo loại agent tương ứng | Một trang gồm đường dẫn và lệnh, không bao giờ có văn xuôi |

Đi kèm các skill có một agent, `plugins/atk/agents/read-only-reviewer.md`. Claude Code nạp
frontmatter của agent này cùng plugin và đặt tên là `atk:read-only-reviewer`; phần thân chỉ được đọc
khi có skill tạo agent. Những nơi dùng tới nó: mọi agent của `atk:review` trừ reviewer band 1, mọi
góc nhìn của `atk:design-doc --challenge` và `atk:plan --challenge`, mọi góc nhìn xét một gate (điểm
dừng chờ người quyết định) khi chạy `atk:orchestrate --unattended`, agent nhận phần đọc diện rộng
của bảy skill đọc nhiều, và mọi agent của `atkx:doc-audit` nếu máy có cài `atk`. Nơi nào không có
loại agent này thì dùng agent thường với cùng prompt. Agent chỉ có ba công cụ: Read, Grep và Glob.
Thử trên Claude Code 2.1.296, agent khai báo như vậy không có Bash, Edit hay Write để gọi; một lần
review và một lần phản biện kế hoạch chạy ở đó đều tạo đúng loại agent này cho mọi vòng và mọi góc
nhìn. Hai cách khác đã thử và không dùng được. Khai báo công cụ theo mẫu, chỉ cho phép `git diff`,
`git log` và `git blame`, thì trong phiên chạy `bypassPermissions` mọi lệnh khác vẫn lọt qua. Chặn
đường dẫn `.env` trong frontmatter thì agent mất luôn cả Read và Grep. Vì vậy agent không có shell
và cũng không khai báo chặn gì: agent gọi nó sẽ ghi sẵn bản diff cần đọc vào thư mục git của
repository, sau khi đã che giá trị bí mật bằng bộ quét, theo `plugins/atk/shared/secret-scan.md`.
Cursor và Codex thì chưa thử. Theo tài liệu của hai bên, đọc ngày 2026-10-10, Cursor tự tìm thư mục
`agents/` và file này đã đặt sẵn `readonly: true` cho Cursor, còn plugin của Codex không đóng gói
agent. Trên cả hai, skill vẫn dùng các prompt trong `references/`.

File này đặt `omitClaudeMd: true`. Theo tài liệu, từ Claude Code 2.1.271 trở lên, agent khởi động mà
không nạp các file `CLAUDE.md` của người dùng, của dự án và file local, cũng không nạp các file quy
tắc của dự án và `AGENTS.md` vốn được nạp cùng. Số đo dưới đây lấy ngày 2026-12-27 trong chính
repository này, trên Claude Code 2.1.358 với `claude-haiku-5-5`. Mỗi lần chạy tạo một agent và giao
cùng một việc là đọc một trường của `package.json`; có và không có trường này, mỗi bên chạy hai lần.
Con số là token đầu vào của lượt đầu, tính cả cache:

| | Lần 1 | Lần 2 |
|---|---|---|
| Không có trường này | 45.078 | 45.081 |
| Có trường này | 6.165 | 6.170 |

Mỗi agent bớt được khoảng 39.000 token, là phần của các file hướng dẫn trong repository này và của
người đo; dự án có `CLAUDE.md` ngắn thì bớt ít hơn. Cũng theo tài liệu đó, file chính sách do tổ
chức quản lý vẫn được nạp, và `CLAUDE.md` của một thư mục con vẫn được nạp khi agent đọc file trong
đó; hai điểm này chưa đo ở đây. Những gì agent cần từ các file ấy, gồm quy tắc của dự án liên quan
tới câu hỏi của nó, các đường dẫn không được đụng tới và ngôn ngữ phải viết, đều nằm trong prompt,
theo gạch đầu dòng về reviewer trong `plugins/atk/shared/host-capabilities.md`. Trường này chưa được
thử trên bản Claude Code cũ hơn, trên Cursor và trên Codex. Plugin của Codex không đóng gói agent
nên ở đó không có gì đọc tới nó; còn Cursor xử lý trường này ra sao thì chưa kiểm chứng.

Không file agent nào và không `SKILL.md` nào ghi tên model. Team muốn các agent này chạy model khác
với lựa chọn mặc định của harness thì ghi `Reading agent model` hoặc `Review agent model` trong mục
Team của profile, mỗi harness một model. Khi tạo loại agent tương ứng, skill truyền model đó vào,
theo mục The model of a read-only agent trong `plugins/atk/shared/host-capabilities.md`. Cách truyền
ở mỗi harness một khác; phần dưới đây lấy từ tài liệu của từng bên, đọc ngày 2026-10-22, chưa đo thử
ở đây. Claude Code nhận tham số `model` của công cụ `Agent`, ưu tiên hơn frontmatter của agent và
`CLAUDE_CODE_SUBAGENT_MODEL`; riêng khi đặt `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` thì biến này thắng
cả hai. Cursor cho agent cha chỉ định model khi khởi chạy subagent, nhưng trên diễn đàn còn hai báo
cáo đang mở nói rằng model đó không được áp dụng. Codex nhận model ngay lúc tạo agent, chỉ chịu thua
một file agent tùy chỉnh có đặt model riêng, mà kit không kèm file nào như vậy. Reviewer band 1 và
mọi agent có quyền ghi không áp dụng các dòng model này. Đây là quy tắc của `atk`. Skill của `atkx`
không đọc dòng model nào, nên `atkx:doc-audit` không chỉ định model kể cả khi profile có ghi, và đó
là chủ ý. Vì sao quyền chọn model thuộc về team, và vì sao không ghi model trong file agent, xem
`docs/adr/0009-agent-model-chosen-by-the-team-in-the-profile.md`.

## Lớp `shared/`

Hai mươi tám file giữ phần nội dung dùng chung, để các skill khỏi phải chép lại. Cả 25 skill đều dẫn
tới ba file đầu; gặp trường hợp hiếm thì file thứ hai dẫn tiếp sang một file riêng:

- `plugins/atk/shared/team-roles.md`: bảng vai trò và mười quy tắc mà skill nào cũng phải theo.
- `plugins/atk/shared/artifact-paths.md`: thư mục docs gốc, đường dẫn output mặc định của từng
  skill, ba nhóm lưu giữ, quy tắc đặt tên, front matter, và file nào được ghi đè.
- `plugins/atk/shared/ticket-adapters.md`: cách nhận ra tracker và ba kết quả có thể gặp, kể cả
  trường hợp tracker đã cấu hình nhưng không phản hồi; bảng đối chiếu từ vựng; tracker nào lưu ngày
  bắt đầu và kết thúc của sprint; báo cáo ra sao khi tracker không có lịch sử thay đổi của trường;
  và cách tìm trong các issue đang mở trước khi đề nghị tạo issue cho một mục.
- `plugins/atk/shared/artifact-paths-details.md`: những gì một lần chạy bình thường không cần, mỗi
  trường hợp một mục: đường dẫn đổi thế nào khi thư mục docs chia theo ngôn ngữ, artifact nằm ở
  repository nào khi dự án trải trên nhiều repository, xóa một file dẫn xuất thì mất gì, và lý do của
  các quy tắc. Bảng ở đầu `artifact-paths.md` cho biết gặp trường hợp nào thì mở mục nào.

Có một file mà workflow của skill nào cũng dẫn tới, vì workflow nào cũng mở đầu bằng hai dòng khởi
động run trace theo quy tắc 10 của `team-roles.md`. Gặp trường hợp hiếm thì file đó dẫn tiếp sang file
thứ hai:

- `plugins/atk/shared/run-trace.md`: quy định về run trace mà mỗi lần chạy để lại trong
  `docs/derived/traces/<skill>/`. File này nêu phần đầu và sáu loại sự kiện của trace, và những gì trace
  không bao giờ được chứa. Thư mục trace có file ignore riêng, và phải qua một bước kiểm tra rồi mới
  được ghi. Dòng `Run trace: off` tắt trace cho cả dự án. Nhờ có trace, một lần chạy không ai theo
  dõi, trong subagent hay trong CLI của agent khác, về sau vẫn đọc lại được. Chỉ
  `atk:tailor --feedback` mới đánh giá một trace nói lên điều gì.
- `plugins/atk/shared/run-trace-details.md`: những gì một lần chạy bình thường không cần, mỗi trường
  hợp một mục: tên trên dòng `gate` (tên chỉ khớp một phần thì phải hỏi lại cho chắc), lần chạy kéo
  qua nửa đêm, việc phiên trước để lại, hai mươi trace mỗi skill được giữ (chỉ `atk:tailor --runs`
  được dọn bớt và chỉ khi có người đồng ý), các lý do và chi phí. Bảng trong file ngắn cho biết gặp
  trường hợp nào thì mở mục nào.

Hai mươi file tiếp theo không phải quy tắc cho cả kit, mà là giao ước giữa một nhóm skill cụ thể:

- `plugins/atk/shared/progress-log.md`: progress log mà `atk:fix`, `atk:verify`, `atk:implement` và
  `atk:orchestrate` ghi dần trong lúc chạy: đường dẫn và cách giữ log ngoài git, từng dòng ghi gì, khi
  nào lần chạy sau đề nghị làm tiếp. `atk:git` dẫn tới file này để biết thứ gì không bao giờ được
  stage; `atk:help` dẫn tới, qua `state-signals.md`, để nhận ra log của một lần chạy đã dừng giữa chừng.
- `plugins/atk/shared/review-checklist.md`: dự án đặt quy ước của mình ở đâu và tìm theo thứ tự nào;
  định dạng để `atk:convention` ghi một quy tắc và `atk:review` dẫn lại theo ID; dự án đã tự viết
  quy ước thì giữ nguyên cách trình bày của mình; khi review thấy thiếu một quy ước thì báo cáo
  chuyển việc đó về `atk:convention` ra sao; và các mục nền đúng với mọi dự án. Nhờ file này, một
  quy ước chỉ viết một lần và được kiểm tra theo đúng câu chữ đó, thay vì chép ở cả hai skill rồi
  mỗi nơi một khác. Thứ tự tìm cũng đặt ở đây vì cùng lý do: `docs/standards/index.md` và
  `docs/conventions.md` chỉ là vị trí mặc định, không phải lúc nào cũng đúng. Skill nào đọc thẳng
  vào đó sẽ báo rằng team chưa ghi quy ước nào, trong khi team có cả một thư mục tài liệu chuẩn.
  `atk:implement` đọc file này để biết thứ tự tìm, và để lấy các mục nền khi dự án thật sự chưa có
  quy ước riêng.
- `plugins/atk/shared/finalize-steps.md`: các bước khép lại một phần việc đã làm xong; yêu cầu xin
  phép, tức mọi hành động sau commit đều phải được người dùng đồng ý; lời đề nghị tạo issue cho các
  mục để làm sau và các finding chuyển tiếp ghi trong record, chỉ tạo cho mục nào người dùng chỉ
  đích danh; và thứ tự xử lý khi một thay đổi trải trên nhiều repository. Người thực hiện là
  `atk:git`, còn giao ước nằm ở file này, nhờ vậy skill sửa code và skill viết tài liệu kết thúc
  theo cùng một cách. `atk:fix`, `atk:implement` và `atk:verify` dẫn tới file này rồi giao việc cho
  `atk:git`. `atk:plan`, `atk:tailor` và `atk:qa` chỉ dùng phần xin phép; `atk:orchestrate` dùng
  phần xin phép và quy tắc về nhánh; skill nào viết artifact thì dùng phần nói về thay đổi chỉ tạo
  ra một tài liệu. Chưa hỏi thì không có gì được đưa ra khỏi repo cục bộ.
- `plugins/atk/shared/layer-verification.md`: bảng năm tầng, cho biết mỗi tầng phải chạy gì, chạy
  qua thì chứng minh được gì và chưa chứng minh được gì. File cũng có quy tắc về gate: tầng nào do
  job CI nào phán quyết, và khi lệnh chạy ở máy yếu hơn job đó thì phần nào còn chưa được kiểm
  chứng. Vẫn ba skill `atk:fix`, `atk:implement` và `atk:verify` dẫn tới file này. Cả ba đều phải
  chạy kiểm tra rồi nói kết quả có nghĩa gì, và phần giải nghĩa đó phải giống hệt nhau.
- `plugins/atk/shared/diagram-conventions.md`: khi nào thì nên đưa sơ đồ vào artifact, bốn dạng sơ
  đồ kit dùng, và các quy tắc để sơ đồ dễ đọc trong pull request ở cả nền sáng lẫn nền tối. Bảy
  skill có sơ đồ trong artifact dẫn tới file này: `atk:catchup`, `atk:design-doc`, `atk:plan`,
  `atk:breakdown`, `atk:spec`, `atk:security` và `atk:incident`. Sơ đồ viết bằng Mermaid nên mở
  artifact ở đâu là thấy ở đó, không phải commit thêm ảnh.
- `plugins/atk/shared/host-capabilities.md`: skill được dùng khả năng nào có sẵn của agent chủ, và
  làm gì trên harness không có khả năng đó. `atk:fix`, `atk:implement` và `atk:verify` cần file này
  cho bước dọn code sau khi kiểm chứng đạt; `atk:review` cho các lượt đọc độc lập chạy song song;
  `atk:design-doc` và `atk:plan` cho phần phản biện; `atk:init` để biết thế nào là một lượt hỏi khi
  harness gửi được nhiều câu trong một lần. File này nói rõ cả hai chiều của một ranh giới mà trước
  đây kit mới nói một chiều: khả năng do chính harness cung cấp thì được gọi tên và được dùng, còn
  lệnh của kit khác thì không. Lý do là ai cài atk trên harness đó cũng có khả năng thứ nhất, còn
  lệnh thứ hai thì không. `atk:verify` dẫn tới file này cho phần tự động hóa thiết bị, và khi chạy
  `--env` thì cho cả phần tự động hóa trình duyệt; thiếu trình duyệt nó vẫn chạy phần còn lại.
  `atk:run-cases` cũng cần hai khả năng này, và đây là trường hợp riêng, không thuộc bên nào của
  ranh giới trên. Mỗi khả năng được gọi theo việc nó làm, không bao giờ theo tên plugin hay server
  cung cấp. Khả năng mà client của lần chạy cần tới cũng là khả năng duy nhất mà thiếu thì skill
  phải dừng, vì với `atk:run-cases`, thao tác trên trình duyệt hay trên app chính là công việc; làm
  bằng tay thì đã có `atk:qa --record`.
  Mục về giao phần đọc diện rộng cho agent được bảy skill đọc gần hết cây thư mục dùng tới:
  `atk:init`, `atk:catchup`, `atk:spec`, `atk:convention`, `atk:security`, `atk:fix` và
  `atk:onboard`. Agent chỉ trả về kết luận kèm `path:line`, không trả nội dung file, nên phiên chính
  còn đủ ngữ cảnh để viết artifact. Harness không có agent thì skill tự đọc trong phiên và ghi rõ là
  đã làm vậy.
  `atk:help` dựa vào file này để biết được nhắc tới những gì khi yêu cầu nằm ngoài kit, kể cả skill
  của kit đi kèm. Mục Read through a connection quy định cách tìm và đọc mọi kết nối tới dịch vụ bên
  ngoài: tìm theo việc kết nối làm được, không bao giờ đọc bằng chức năng tải URL chung của harness,
  phân biệt ba trạng thái vì một connector có thể có tên trong danh sách mà vẫn chưa đăng nhập, và
  không bao giờ ghi lại tài khoản đang đăng nhập. `plugins/atk/shared/design-sources.md` dẫn tới đây
  cho quy tắc đó và cho cách gọi tên kết nối Figma, `atk:catchup` cho việc đọc tài liệu qua link ở
  chế độ tài liệu, còn `plugins/atk/shared/independent-challenge.md` cho các agent chỉ đọc dùng khi
  phản biện.
  Mục về agent có quyền ghi dành cho `atk:orchestrate`, skill duy nhất chạy skill khác thành từng
  job. Agent không bao giờ được làm việc ngoài worktree của job. Công cụ chia màn hình terminal được
  gọi theo việc nó làm, giống tự động hóa trình duyệt. Job dừng vì lý do gì thì đọc từ nội dung job đã
  ghi trước khi hỏi, và chỉ gửi vào pane khi thấy ô nhập trống. Gate phải chuyển tới đúng người và
  không bao giờ được trả lời thay; ngoại lệ là các gate mà `atk:orchestrate --unattended` tạm cho qua, khi mọi
  lens agent đều đồng ý với đề xuất của chính skill, hoặc với một đề xuất cố định nếu là bước
  chờ duyệt, và câu hỏi vẫn để mở cho người đó trong hàng đợi quyết định. Mọi commit đều do skill
  gọi job thực hiện. Nhờ vậy, agent đầu tiên của kit có quyền sửa file phải theo một quy tắc chỉ
  viết ở một chỗ.
- `plugins/atk/shared/tidy-pass.md`: khi dọn một thay đổi thì tìm gì, theo ba góc nhìn, phần nào
  được sửa và phần nào không bao giờ đụng tới. Vẫn ba skill sửa code đó dẫn tới, qua
  `host-capabilities.md`. Nhờ có file này, bước dọn cho kết quả như nhau dù harness có sẵn khả năng
  dọn code hay skill phải tự làm theo danh sách. Đây cũng là lý do kit không có skill `simplify`
  riêng: nội dung này thuộc về các skill vốn đã chạy nó, chứ không cần thêm một slash command không
  cho ra artifact và không có người duyệt.

- `plugins/atk/shared/review-fix-loop.md`: vòng lặp chạy `atk:review` trên chính thay đổi của skill
  trước khi có người đọc. File quy định mức nghiêm trọng nào thì phải sửa; khi sửa một quy tắc dành
  cho agent thì chọn dạng hẹp nhất trong ba dạng; xử lý một finding bị phản đối ra sao; giới hạn hai
  vòng, quá thì chuyển lên cho một người có tên. Sau vòng hai còn một lượt đọc cuối cho những gì
  vòng đó vừa sửa: đọc xong không sửa gì nữa, và các chỗ sửa ấy được liệt kê đầu tiên trong record.
  File cũng quy định dòng mà `--no-review` để lại trong record. `atk:implement` và `atk:fix` dẫn tới
  file này, `atk:orchestrate` cũng vậy cho các job viết code mà nó commit. Lý do là phần kiểm chứng
  của các skill này chỉ hỏi thay đổi có chạy đúng không, không skill nào đọc diff xem nó vừa khẳng
  định thêm điều gì, và đó là thứ review tìm ra. `atk:git` cũng dùng file này để biết đặt phần After
  the last round của record ở đâu trong nội dung pull request.

- `plugins/atk/shared/spec-docs.md`: tài liệu tham chiếu khác tài liệu thiết kế ở đâu; tài liệu tham
  chiếu là gì khi profile của dự án ghi `Contract: first`, cùng trường `implemented` cho biết code
  của nó đã có hay chưa; theo cách trình bày của ai khi dự án đã có tài liệu riêng hoặc chỉ định
  template riêng; template đó được phép yêu cầu những gì, front matter và lịch sử thay đổi của nó
  giữ ra sao; các quy tắc mà tài liệu nào cũng phải theo dù trình bày kiểu gì; sáu loại thay đổi
  buộc pull request phải sửa kèm tài liệu tham chiếu cho đúng; làm thế nào khi tài liệu nằm ở
  repository khác với code; và ranh giới giữa chỗ lệch so với code với câu hỏi chưa ai trả lời.
  `atk:spec` viết các tài liệu đó. `atk:design-doc`, `atk:fix`, `atk:implement`, `atk:review` và
  `atk:verify` có trách nhiệm giữ cho chúng luôn đúng. `atk:qa`, `atk:run-cases` và `atk:help` đọc
  chúng, còn `atk:init` dẫn tới file này khi ghi lại template của dự án. Đây là giao ước rộng nhất
  trong nhóm: `plugins/atk/shared/finalize-steps.md` nay mở đầu bằng chính trách nhiệm này, nên
  skill nào sửa code cũng phải theo.
- `plugins/atk/shared/host-file-locations.md`: cách nhận ra code host, mọi vị trí mà từng host đọc
  `CONTRIBUTING.md`, template pull request và `CODEOWNERS`, và khi nào thì coi như file đã có. Dựa
  vào đó, `atk:convention` biết file nào còn thiếu để đề nghị soạn, `atk:git` tìm ra template phải
  điền, còn `atk:init` đọc tên tài khoản của team trên host từ `CODEOWNERS`, khỏi tốn một lượt hỏi.
  Hai skill đầu hỏi cùng một câu từ hai phía. Chỉ cần một bên tìm hẹp hơn là repo có thêm template
  thứ hai, được ưu tiên hơn template của chính team.
- `plugins/atk/shared/design-sources.md`: cách skill đọc design Figma qua bất kỳ kết nối Figma nào
  mà harness có. Cách tìm kết nối và phân biệt trạng thái theo mục Read through a connection trong
  `plugins/atk/shared/host-capabilities.md`, kèm dấu hiệu riêng của Figma cho từng trạng thái. Chưa
  có kết nối nào sẵn sàng thì dùng ảnh export thay thế, nên không skill nào phải dừng vì thiếu kết
  nối. File cũng quy định dùng node ID làm khóa ổn định cho mỗi thành phần, và ghi lại mã băm sau
  mỗi lần đọc; nhờ đó lần chạy thứ hai chỉ sửa những dòng đã đổi. `atk:spec` dùng file này cho loại
  tài liệu `screen`, loại duy nhất lấy design làm nguồn; `atk:intake` dùng khi yêu cầu là một
  design; `atk:qa` chỉ đọc design cho case `GUI` khi màn hình chưa có spec màn hình. Cũng vì file
  này mà `plugins/atk/shared/host-capabilities.md` có thêm một dòng về kết nối tới dịch vụ bên
  ngoài: được nêu tên dịch vụ, không được nêu lệnh của plugin cung cấp kết nối.
- `plugins/atk/shared/feature-types.md`: bảng phân loại tính năng duy nhất của kit. Mỗi loại ghi kèm
  các câu hỏi mà `atk:catchup` thêm vào bài kiểm tra mức hiểu, và mức rủi ro QA mà `atk:estimate`
  dùng để ước lượng phần kiểm thử. Chỉ có một bảng, vì nếu lúc đặt câu hỏi phân loại một kiểu, lúc
  ước lượng lại phân loại kiểu khác, thì cùng một tính năng, người viết code coi là luồng thanh toán
  còn người ước lượng phần test chỉ coi là một form bình thường.
- `plugins/atk/shared/plain-writing.md`: cách viết phần lời trong báo cáo của một lần chạy, sao cho
  người chưa mở file nào được dẫn vẫn đọc hiểu. Gồm mục `In short` mở đầu báo cáo, năm quy tắc cho
  phần lời quanh bằng chứng, và những gì không bao giờ được đổi, trước hết là chính bằng chứng.
  Template báo cáo của `atk:fix`, `atk:verify`, `atk:review`, `atk:security` và `atk:qa --record`
  đều dẫn tới file này; `atk:run-cases` cũng theo vì dùng lại mẫu run record của `atk:qa --record`,
  và cả mục `## Output` của `atk:incident`. Đó là những báo cáo ghi lại một lần chạy và cần có người
  hành động theo. Document mode của `atk:catchup` cũng dùng file này: trang nó viết không ghi lại
  lần chạy nào, nhưng giải thích một tài liệu cho đúng kiểu người đọc vắng mặt ấy. Báo cáo đúng từng
  dòng vẫn không đọc nổi nếu nhận định nào cũng chỉ là một trích dẫn, và một quy tắc chép vào sáu
  template thì sớm muộn cũng thành sáu quy tắc khác nhau.
- `plugins/atk/shared/independent-challenge.md`: cách đưa bản nháp cho các agent chưa biết gì về nó
  đọc và phản biện. File quy định mỗi agent được đưa gì và không bao giờ được đưa gì, một ý phản
  biện phải nêu những gì, và agent gọi trả lời từng ý bằng `Changed` hay `Open` ra sao.
  `atk:design-doc --challenge` lấy mỗi vai trò ký duyệt thiết kế làm một góc nhìn;
  `atk:plan --challenge` lấy mỗi kiểu thất bại của một kế hoạch làm một góc nhìn;
  `atk:orchestrate --unattended` đọc phần What each agent gets cho các lens agent của một gate.
  Góc nhìn thì mỗi skill để trong file tham chiếu riêng. Phần dùng chung đặt ở đây vì nếu mỗi nơi
  giữ một bản thì sẽ lệch dần, tới mức agent phản biện được đọc cả lập luận của tác giả.
- `plugins/atk/shared/secret-scan.sh`: bộ quét giá trị bí mật, một script `sh` có bốn chế độ, chạy theo
  đường dẫn chứ không đọc vào phiên. Đây là script duy nhất của kit không viết bằng Node, theo ADR
  0024.
- `plugins/atk/shared/secret-scan.md`: cách chạy bộ quét đó, ý nghĩa từng kết quả, và
  bảng các đường dẫn mà chỉ cần xuất hiện đã là finding. Bảng này cũng là danh sách file không được
  đọc theo quy tắc 9. `atk:git` dùng file này để đọc diff và quét những gì sắp stage, `atk:security`
  quét mọi file git đang theo dõi, `host-capabilities.md` dùng để che bản diff cho mọi agent chỉ đọc
  mà kit tạo ra, trên mọi harness. `ticket-adapters.md`, `tidy-pass.md`, `atk:spec` và `atk:help`
  dùng cho bản diff đọc ngay trong phiên. Quy tắc 9 trong `team-roles.md`, các prompt trích lại
  bảng, và chế độ tài liệu của `atk:catchup` lấy danh sách file không được đọc từ đây. Trước kia file
  này nằm trong references của `atk:git`; khi nhiều nơi khác cùng đọc, nó thành giao ước giữa nhiều
  skill nên được chuyển ra đây.
- `plugins/atk/shared/state-signals.md`: artifact nào còn chờ duyệt thì skill tiếp theo chưa được
  chạy, dấu hiệu nào trên đĩa cho biết skill tiếp theo là skill nào và kiểm tra theo thứ tự nào, và
  cách gom các artifact đang chờ một người. `atk:help` dùng file này cho dự án đang làm, còn
  `atk:orchestrate` đọc một lần cho mỗi phần việc, ngay trong worktree của phần việc đó. File được
  chuyển ra khỏi references của `atk:help` để hai skill đọc chung một danh sách.
- `plugins/atk/shared/device-sessions.md`: lần chạy phải làm gì trên điện thoại, simulator hay
  emulator khi client là một app trên thiết bị. Về thiết bị: client nêu tên thiết bị nào, và mọi
  lệnh gửi tới đó phải kèm serial; lệnh trong profile thiếu serial thì không chạy, và lệnh của
  profile chỉ được chạy khi profile đã duyệt; một thiết bị có hai ID; mỗi lần chạy một phiên app;
  đưa app về trạng thái sạch bằng lệnh xóa dữ liệu ở dòng `App` của profile, và chỉ trên emulator;
  các quy tắc cho thiết bị thật. Về cách đọc kết quả: xem backend và phiên bản của bản build mà
  không mở file nào bị quy tắc 9 cấm đọc; thứ tự các phép kiểm tra; trường mà cây giao diện không
  nêu được tên; kiểm tra thanh trạng thái trên ảnh chụp, danh sách phần tử và bản quay màn hình; hộp
  thoại hệ thống mà case không nhắc tới; và chữ trên thiết bị được đọc như bằng chứng. File này chứa
  cách làm chung cho cả hai client thiết bị, còn quy tắc chọn đích của mỗi skill thì vẫn nằm trong
  skill đó. `atk:verify` và `atk:run-cases` dùng cho client thiết bị của mình,
  `environment-safety.md` dùng cho các bước kiểm tra client thiết bị.
- `plugins/atk/shared/before-after-evidence.md`: cách một lần chạy cho thấy hệ thống hoạt động ra
  sao trước và sau một thay đổi. Mỗi hành vi bị đổi là một hàng, hai bên trình bày cùng một dạng,
  output nguyên văn đặt dưới bảng và đi kèm mọi bản tóm tắt. Phải có một case đối chứng, và hàng nào
  không chạy được thì nói rõ. Dạng bằng chứng được đề xuất tùy nơi lỗi lộ ra, nhưng luôn có văn bản.
  Dữ liệu dùng giá trị giả lập, giá trị bí mật phải được che. Media để ở đường dẫn git bỏ qua, và chỉ quay
  ngoài môi trường local hay development khi người dùng đồng ý. `atk:fix` dùng file này cho mục 6c
  của báo cáo và mẫu runtime ở bước 0; `atk:verify` dùng cho các case theo cặp của `--baseline`, cho
  việc quay lại lỗi trên màn hình và cho câu hỏi xin quay khi chạy `--env`; `atk:run-cases` dùng khi
  quay một case thất bại.
- `plugins/atk/shared/environment-safety.md`: lần chạy trên môi trường đã deploy được và không được
  làm gì. File quy định lấy môi trường đích từ đâu, dù có hay không có test plan; môi trường đã
  deploy nào được chấp nhận, còn production và stack chạy trên máy thì từ chối; môi trường hoạt động
  vào giờ nào; làm gì khi môi trường mất giữa chừng; xử lý dòng không có `Kind` dùng được; và các
  bước kiểm tra với client thiết bị. File cũng nêu những việc không bao giờ làm dù người dùng yêu
  cầu, ngưỡng khóa tài khoản, cách giao lại bước chỉ con người làm được, credential được lấy từ đâu
  và không bao giờ được ghi vào đâu. `atk:run-cases` và `atk:verify --env` đọc file này để chọn môi
  trường đích và cho mọi lần đăng nhập. Quy tắc 9 trong `team-roles.md` dựa vào đây cho trường hợp
  duy nhất được phép thường xuyên đọc một file credential, hàng 8 của `project-overrides.md` cũng
  dẫn tới, còn `before-after-evidence.md` dẫn tới ngoại lệ duy nhất cho phép giữ lại một bản trace.
  File được chuyển ra khỏi references của `atk:run-cases` để skill thứ hai chạm tới môi trường đã
  deploy đọc cùng một bộ giới hạn, chứ không phải một bản sao.

Hai file cuối mô tả những file không đi kèm kit:

- `plugins/atk/shared/project-profile.md`: `.atk/profile.md` trong **dự án đích** gồm những gì, gốc
  dự án nằm ở đâu và skill đi ngược lên thư mục cha để tìm ra sao. Dự án có thể thuộc một trong bốn
  kiểu tổ chức; file nêu rõ cái giá của kiểu thư mục cha chứa các repo thành viên và kiểu workspace
  không thuộc repository nào. File cũng quy định từng skill làm gì khi thiếu profile: skill chạy
  lệnh thì dừng; skill chỉ đọc diff thì chạy tiếp và nói rõ là thiếu profile; skill làm việc từ một
  tin nhắn chat thì không bao giờ nhắc tới profile. Nhóm cuối này, khi có profile, chỉ đọc hai chỗ
  là dòng `Run trace` và cột Name của mục Team, và nếu có tạo agent chỉ đọc thì đọc thêm dòng model
  của loại agent đó. Mục Team có hai dòng không bắt buộc, `Reading agent model` và
  `Review agent model`, nêu cho từng harness model của agent đọc diện rộng và của agent dùng khi
  review hay phản biện; thiếu dòng nào thì harness tự chọn. Mục Verify có dòng `App` không bắt buộc,
  nêu một app trên thiết bị cho `atk:verify` và `atk:run-cases` đọc; thiếu dòng này thì không có
  client thiết bị. Mục này còn hai dòng không bắt buộc nữa, `Start needs` và `Evidence log`, nêu các
  file bị git bỏ qua mà lệnh start cần đọc và thiết lập log để lấy bằng chứng, cho
  `atk:verify --baseline` đọc; thiếu dòng nào thì hỏi một lần. Trong mục Docs, có ba chỗ làm thay
  đổi cách skill hoạt động chứ không phải đổi nơi ghi: `Contract`, giải thích ở
  `plugins/atk/shared/spec-docs.md`; cột `Template` trong bảng các loại tài liệu, để `atk:spec` theo
  template riêng của dự án khi thư mục còn trống, cũng theo file đó; và `Run trace: off`, khiến mọi
  skill thôi để lại run trace, theo `plugins/atk/shared/run-trace.md`. `atk:init` là skill viết ra
  profile nên không thuộc nhóm nào.

- `plugins/atk/shared/project-overrides.md`: `.atk/overrides/<skill>.md` trong **dự án đích** gồm
  những gì, thư mục này nằm ở đâu khi dự án trải trên nhiều repository, hai mục mà file được phép
  có, và mười một điều override không bao giờ được gỡ bỏ. Chính mười một điều đó giữ cho bộ kit của team
  không biến thành trợ lý cá nhân. Skill nào bỏ qua một phần của override thì phải nói ra trong
  artifact, không được im lặng. Override chỉ có hiệu lực khi người duyệt đã chuyển sang `APPROVED`;
  trước đó skill chạy như bản gốc và nói rõ điều này. Nếu một bản nháp mà đã thay đổi được mọi lần
  chạy thì chẳng khác nào skill tự phê duyệt thay cho team.

Chỉ riêng cơ chế override đến với mọi skill bằng hai phần tách rời, và tách như vậy là có chủ ý.
Phần quy định cách hoạt động nằm ở quy tắc 7 của `plugins/atk/shared/team-roles.md`, viết đúng một
lần. Còn mỗi mục `## Workflow` có một dòng nêu tên file override của skill đó và trỏ về quy tắc đó.
Cần dòng này vì file dùng chung chỉ được đọc khi có gì đó buộc skill mở ra, mà một câu dẫn trong mục
`## Roles` thì không đủ. Mỗi lần gọi chỉ tốn thêm vài token, đổi lại chắc chắn cơ chế có chạy. Nếu
chép cả phần quy định vào 20 file thì sẽ có 20 bản của cùng một quy tắc, rồi mỗi bản lệch một kiểu.

`shared/` nằm ở gốc plugin, tức `plugins/atk/shared/`, ngang hàng với `skills/` chứ không nằm bên
trong, vì một thư mục con của `skills/` mà không có `SKILL.md` sẽ khiến bước quét skill không biết
phải hiểu ra sao. Skill dẫn tới các file này theo dạng `shared/<file>.md`, tức
`../../shared/<file>.md` nếu tính từ file skill; phần đầu mỗi file dùng chung đều ghi cả hai cách
viết. `.atk/profile.md` là ngoại lệ: đường dẫn tính từ gốc dự án đích, vì file này không thuộc kit.

## Hook lúc mở phiên

`plugins/atk/hooks/hooks.json` đăng ký một hook `SessionStart` để chạy
`plugins/atk/hooks/check-profile.mjs`. `plugins/atk/hooks/codex-hooks.json` đăng ký cùng script đó
cho Codex, nơi hook chỉ chạy sau khi người dùng đã tin cậy nó trong `/hooks`. Script chỉ trả lời một
câu hỏi: "dự án này đã có profile chưa". "Dự án" ở đây hiểu như trong
`plugins/atk/shared/project-profile.md`, tức là lấy profile gần nhất, ở ngay thư mục mở phiên hoặc ở
các thư mục cha. Script chỉ nhắc, không chặn.

Chỉ nhắc mà không chặn là điểm mấu chốt. Nếu hook chặn thì quy tắc sẽ nằm ở hai nơi, mà quy tắc này
vốn không giống nhau giữa các skill: mười skill không cần profile. Hook chặn tất cả sẽ chặn luôn
`atk:intake`, trong khi skill này chỉ biến một tin nhắn chat thành yêu cầu, chẳng cần gì từ repo.
Skill nào cần gì, thiếu thì làm sao, tất cả nằm trong `plugins/atk/shared/project-profile.md`.

Trên harness này, hook có muốn chặn cũng không được. Tài liệu hook của Claude Code ghi rõ
`SessionStart` không chặn được: mã thoát 2 không có tác dụng chặn, và mã thoát nào cũng đưa stdout
vào ngữ cảnh của model. Dù vậy script vẫn thoát 0 ở mọi nhánh, và không in gì khi không có gì cần
nói: trong thư mục không có repo git, profile đã có, hoặc dự án này đã được nhắc rồi. Dấu "đã nhắc"
ghi vào `${CLAUDE_PLUGIN_DATA}` nếu harness cung cấp biến này, không thì ghi vào thư mục trạng thái
của người dùng. Không bao giờ ghi vào repo của người dùng hay vào thư mục mà ai cũng ghi được.

### Vì sao hook viết bằng Node chứ không phải shell script

Lý do được ghi chính thức ở mục này. `CLAUDE.md` và chú thích đầu script chỉ trỏ về đây, không chép
lại.

Trong `plugins/atk/hooks/hooks.json`, file đăng ký mà Claude Code đọc, hook được khai báo ở **dạng
exec**: `"command": "node"` kèm mảng `args`. Theo tài liệu của Claude Code, với dạng này nó tìm file
thực thi trên `PATH` rồi gọi thẳng, tự thay `${CLAUDE_PLUGIN_ROOT}`, không qua shell trên bất kỳ hệ
điều hành nào. Codex thì cần dạng ngược lại, lý do nằm ở mục kế tiếp, "Vì sao Codex có file đăng ký
riêng"; script thì vẫn là một.

Chuyện này quan trọng vì dạng shell không chạy giống nhau ở mọi nơi. Claude Code chạy hook dạng
shell bằng bash; riêng trên Windows không có Git Bash thì chuyển sang PowerShell. Một script shell
POSIX vì thế không khởi động được ở đó, và lỗi này người dùng nhìn thấy ngay: phiên hiện dòng
`Failed with non-blocking status code` kèm thông báo của trình thông dịch. Hook lại không có điều
kiện theo hệ điều hành, nên nếu đăng ký thêm một bản PowerShell thì bản đó cũng chạy cả trên Linux
và macOS. Muốn ba hệ điều hành chạy như nhau thì phải dùng một trình thông dịch chạy được ở mọi nơi.

### Vì sao Codex có file đăng ký riêng

Mặc định Codex đọc `hooks/hooks.json` ở gốc plugin. Vì vậy khai báo dạng exec ở trên không bị Codex
bỏ qua mà vẫn được chạy, với đường dẫn chưa được thay, nên phiên Codex nào cũng mở ra bằng một hook
khởi động bị lỗi. Nguyên nhân là hai harness thay đường dẫn gốc plugin ở hai thời điểm khác nhau.
Claude Code tự thay `${CLAUDE_PLUGIN_ROOT}` trong `args`. Codex thay `${PLUGIN_ROOT}` và
`${CLAUDE_PLUGIN_ROOT}` trong chuỗi `command`, còn trong `args` thì không thay gì. Thế là Node nhận
nguyên chuỗi `${CLAUDE_PLUGIN_ROOT}/hooks/check-profile.mjs`, hiểu thành đường dẫn tương đối trong
workspace, rồi thoát với `MODULE_NOT_FOUND`.

`plugins/atk/hooks/codex-hooks.json` khai báo đúng hai hook đó nhưng đặt đường dẫn trong `command`.
Khóa `hooks` trong `plugins/atk/.codex-plugin/plugin.json` trỏ Codex tới file này, nhờ vậy Codex
cũng thôi đọc file của Claude Code. Script không đổi gì: vẫn hai file Node đó, vẫn đọc cùng các biến
môi trường. Không file đăng ký nào chứa quy tắc.

Lần đo đầu tiên trên codex-cli 0.155.1: repo chưa có profile thì nhận được lời nhắc và hook chạy
xong, repo đã có thì không thấy gì, còn dấu "đã nhắc" nằm trong thư mục dữ liệu plugin mà Codex cung
cấp qua `CLAUDE_PLUGIN_DATA`.

Đo lại ngày 2026-10-10 trên codex-cli 0.162.0 thì có thêm một điều kiện: Codex bỏ qua hook của
plugin cho tới khi người dùng tin cậy chúng. Ngay sau khi cài, `/hooks` liệt kê cả hai mục
`SessionStart` và `PreToolUse` là cần duyệt, và TUI mở ra với lời nhắc "Hooks need review". Chưa tin
cậy thì không hook nào chạy, kể cả với `codex exec`: repo chưa có profile không nhận được lời nhắc,
và cũng không có dấu nào được ghi. Khi người dùng tin cậy, từ lời nhắc đó hoặc từ `/hooks`, Codex
ghi vào `config.toml` của họ một mục `hooks.state` kèm `trusted_hash` cho mỗi hook; hook nào thay
đổi thì phải duyệt lại. Từ đó, repo chưa có profile nhận được lời nhắc trong ngữ cảnh của phiên ngay
ở lượt đầu, dấu "đã nhắc" nằm trong thư mục dữ liệu plugin, còn repo đã có profile thì không thấy
gì, giống lần đo trước trên 0.155.1. Tài liệu của Codex nay gọi khóa `hooks` trong manifest là dạng
legacy. Bản 0.162.0 vẫn đọc khóa này, bằng chứng là các hook được liệt kê dưới tên
`atk@atk:hooks/codex-hooks.json`, nên manifest giữ nguyên. Codex không đặt `CLAUDE_PROJECT_DIR`,
nhưng không ảnh hưởng gì: thiếu biến này thì cả hai script vốn đã dùng thư mục làm việc hiện tại, mà
Codex lại chạy hook từ gốc workspace.

Có hai giới hạn, đã được chấp nhận:

- **Chưa làm phần cho Cursor.** Cursor cũng đóng gói hook được, nhưng ở đây không thử được contract
  sự kiện của nó, và Cursor không đọc file nào trong hai file trên. Lời nhắc chỉ là tiện ích; gate
  thật sự nằm trong skill và chạy y hệt nhau trên cả ba harness. Phần cho Cursor sẽ chờ tới khi có
  người kiểm tra được trên một harness đang chạy.
- **Mục `PreToolUse` cho Codex mới chỉ đăng ký, chưa thấy chạy.** Chưa xác nhận được trên một phiên
  thật là Codex dùng tên công cụ nào khi gọi skill, nên hook nạp override có thể không bao giờ khớp
  ở đó. `load-overrides.mjs` được thiết kế cho đúng tình huống này: khi không có hook nào đưa sẵn,
  skill tự mở file override của mình.

### Vì sao hook chỉ được đỡ việc, không bao giờ được làm thay

Kit chạy hai hook và chỉ nhận hook thứ ba với một điều kiện: thiếu nó, kit vẫn hoạt động như cũ.

`plugins/atk/hooks/load-overrides.mjs` là ví dụ cụ thể. Hook này chạy ở `PreToolUse` với matcher
`Skill`, đưa sẵn `.atk/overrides/<skill>.md` cho skill tương ứng. Nhưng đầu mục `## Workflow` của
skill nào cũng nêu tên file đó, và skill tự mở khi chưa được đưa sẵn. Vì vậy trên harness mà hook
không chạy, kết quả vẫn y như vậy, chỉ chậm hơn một lần đọc file. Cursor không có sự kiện tương ứng.
Codex có khai báo trong `plugins/atk/hooks/codex-hooks.json` nhưng chưa ai thấy nó khớp lần gọi
skill nào, như đã ghi ở phần giới hạn bên trên.

Phương án còn lại cũng làm được, nhưng đã bị loại. Nếu đặt trọn cơ chế override vào hook thì không
phải sửa `SKILL.md` nào, đổi lại hai trong ba harness sẽ không có gì.
`plugins/atk/shared/project-profile.md` trước đó cũng đã từ chối cách này cho quy tắc về điều kiện
tiên quyết, và lý do ấy vẫn đúng ở đây: ba kiểu hook nghĩa là một quy tắc được viết ba lần, và ba
bản đó rồi sẽ lệch nhau.

Vậy ranh giới không phải là "hook chỉ để nhắc". Hook được phép giúp một việc đỡ tốn hơn, nhưng không
bao giờ được là cách duy nhất để có việc đó. Phép thử rất đơn giản: chạy một skill trên dự án có
file override cho nó, một lần có đăng ký mục `PreToolUse`, một lần gỡ ra, rồi so sánh. Hai kết quả
phải giống nhau.

## Cấu tạo của một skill

`SKILL.md` nào cũng có các mục theo cùng một thứ tự, đúng thứ tự mà agent cần đọc:

```
frontmatter        name, description kèm trigger, argument-hint
tiêu đề + mở đầu   skill tạo ra gì và thói quen nào giúp nó hiệu quả
## Scope           làm gì / KHÔNG làm gì, kèm tên skill lo phần còn lại
## Roles           ai viết, ai duyệt, hỏi ý kiến ai
## Invocation      các flag, mỗi flag một dòng chú thích
## Workflow        sơ đồ ASCII, rồi từng bước có đánh số
## Output          đường dẫn artifact và danh sách mục
## Ticket          cách đưa kết quả vào tracker của team
## Definition of done   checklist skill phải đạt trước khi báo hoàn thành
```

Một skill của `atk` gồm file đó, `references/` và `evals/`. Skill cũng có thể có thêm `scripts/`,
chỉ viết bằng Node, cho những phép kiểm tra mà lần nào chạy cũng phải ra cùng kết quả; maintainer
cho phép điều này ngày 2026-10-14. `atk:security` là skill đầu tiên có: cùng một lịch sử git thì lần
quét nào cũng phải tìm ra đúng từng ấy kết quả, cùng một cây thư mục thì phần quét chuỗi cung ứng
phải ra đúng từng ấy nghi vấn. Các mẫu giá trị bí mật mà nó viết lại từ `shared/secret-scan.sh` cũng
được một phép kiểm tra giữ cho khớp với bản gốc, thay vì để agent gõ lại. Lựa chọn này ghi ở
ADR 0017. `atk:review` là skill thứ hai: với một base và một head cố định, dòng của một inline
comment có nằm trong diff của pull request hay không chỉ có một đáp án, nên
`scripts/post-review.mjs` kiểm tra từng dòng rồi đăng review trong một lần gọi, theo ADR 0018. Cả ba
skill của `atkx` cũng có thư mục `scripts/`, viết bằng Node như hook và vì cùng lý do. Các skill mẫu
của `atkx:skill-eval` phải nhận cùng một kết luận ở mọi lần chạy, trong khi để agent tự che
credential, đối chiếu host với `SKILL.md` hay cộng điểm có trọng số thì mỗi lần ra một chút khác.
Với `atkx:doc-audit`, một trích dẫn hoặc trỏ đúng chỗ hoặc không, và bảng kết luận phải bị từ chối
và được đếm giống nhau ở cả hai lần; khi chạy thử, agent đã đếm sai chính bảng của mình. Với
`atkx:request-audit`, hai lần đo phải ra số khớp nhau, và tên request được đặt ngay trong trang để
không token nào lọt vào phiên. Vì vậy, phép kiểm tra nào cần cho kết quả lặp lại thì viết thành
script, còn phần cần đọc hiểu thì để trong `references/`. Lựa chọn này ghi ở ADR 0002 cho
`skill-eval`, ADR 0012 cho `doc-audit` và ADR 0023 cho `request-audit`.

`atkx:doc-audit` còn giữ bản sao của các quy tắc `atk` mà nó phải theo, vì bản cài `atkx` không đọc
được file của `atk`: danh sách file không bao giờ mở, cách che giá trị, quy tắc cho agent và cách
phản biện độc lập. `atkx:request-audit` giữ bản sao của phần đầu tiên. Mỗi bản sao đều có link
GitHub tới bản gốc, và `tests/verify.sh` báo lỗi khi hai bản khác nhau. Vì vậy, ai sửa một trong các
phần đó ở `atk` thì phải sửa luôn `atkx` trong cùng thay đổi.

## Luồng dữ liệu lúc chạy

```mermaid
flowchart TD
    U["Yêu cầu của người dùng"] --> T["Harness so với<br/>trigger trong description"]
    T --> S["Nạp thân SKILL.md"]
    S --> P{"Có cần thông tin<br/>của dự án không?"}
    P -->|Có| PR["Đọc .atk/profile.md<br/><small>trong dự án đích</small>"]
    P -->|Không| EV
    PR --> EV["Đọc bằng chứng trong dự án<br/><small>code, git, CI, tracker</small>"]
    EV --> SR["Mở các file shared/<br/><small>chỉ những file được dẫn tới</small>"]
    SR --> Q{"Bằng chứng đã<br/>trả lời hết chưa?"}
    Q -->|Chưa| IV["Hỏi người dùng<br/><small>chỉ hỏi nhận định và thỏa thuận</small>"]
    Q -->|Rồi| W
    IV --> W["Ghi artifact Markdown<br/><small>vào dự án đích</small>"]
    W --> TK["Đưa đường dẫn lên tracker<br/><small>chỉ sau khi người dùng duyệt danh sách</small>"]
```

Artifact luôn ghi vào **dự án đích**, không bao giờ ghi vào chính bộ kit atk.

## Quản lý phiên bản

Mỗi plugin là một package phát hành riêng trong `release-please-config.json`, gắn tag `atk-v*` và
`atkx-v*`. Phiên bản của một package ghi trong ba file `plugin.json` của nó, riêng `atk` thêm
`package.json` ở gốc repo; tất cả được cập nhật theo `extra-files` của package đó.
`.release-please-manifest.json` thì do chính release-please quản lý. Các file marketplace không ghi
phiên bản. Workflow phát hành chạy khi có push lên `main`. Chi tiết xem `CLAUDE.md`.
