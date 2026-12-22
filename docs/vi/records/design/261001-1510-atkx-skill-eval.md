---
title: atkx:skill-eval được xây dựng thế nào - kiểm tra cố định trong script Node, phán đoán do agent đảm nhận
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-01
updated: 2026-10-01
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-10-01, qua chỉ thị cho agent.

# atkx:skill-eval được xây dựng thế nào - kiểm tra cố định trong script Node, phán đoán do agent đảm nhận

Bản tiếng Việt để đọc cho tiện. Bản gốc là `docs/records/design/261001-1510-atkx-skill-eval.md`; chỗ
nào hai bản khác nhau thì lấy bản tiếng Anh làm chuẩn.

## Tóm tắt

`atkx:skill-eval` đánh giá một skill do dự án tự viết, dù skill đó viết cho harness nào. Công cụ này
kiểm tra tĩnh skill đó, đối chiếu với các quy tắc mà dự án đã viết ra, đo trên Claude Code xem
description có gọi đúng skill không, và soạn những case trigger còn thiếu. Ngoài ra, nó review một
lần chạy của skill được đánh giá ngay trong cuộc hội thoại hiện tại, rồi đưa ra một điểm tổng hợp
kèm xếp loại, bên dưới là các con số làm căn cứ.

Thiết kế này chia việc theo một ranh giới duy nhất. Kiểm tra nào lần nào cũng phải ra cùng một đáp
án thì đưa vào script Node trong thư mục `scripts/` của skill. Kiểm tra nào cần đọc và phán đoán thì
để agent làm, theo hướng dẫn trong file reference. Như vậy đây là skill đầu tiên của cả hai kit có
script đi kèm. Mọi skill hiện có đều chỉ dùng chỉ dẫn, nhưng cách này thua ở đúng tiêu chí mà yêu
cầu coi trọng nhất: các skill mẫu ở Story 9 phải nhận cùng một kết luận trong mọi lần chạy. Để agent
tự đếm số lần khớp regex và kết quả từng phiên thì không bảo đảm được điều đó.

## Yêu cầu

Tài liệu yêu cầu đã duyệt là `docs/records/requirements/261001-1411-atkx-skill-evaluation.md`, do
Lam Ngoc Khuong duyệt ngày 2026-10-01. Theo quyết định của maintainer, file này chỉ nằm trong
working tree, không commit. Vì vậy các quyết định trong đó được viết lại ở đây cho người đọc không
có file.

| Story | Yêu cầu | AC |
|-------|------------------|----|
| 1 | Kiểm tra tĩnh cấu trúc, metadata, kích thước và độ an toàn, cùng một gate bảo mật xét những việc skill làm: gọi mạng mà không khai báo, tải về rồi chạy, tắt cơ chế an toàn, script không đọc được. Có đọc `scripts/` nhưng không bao giờ chạy, và không ghi gì | 1.1 đến 1.9 |
| 2 | Đối chiếu skill với các quy ước viết trong chính repository của skill, dẫn nguồn cho từng quy tắc | 2.1 đến 2.3 |
| 3 | Đo trigger trên Claude Code bằng các phiên con, một hook `PreToolUse`, cấu hình cô lập và một bản sao tạm của repository; tên phải khớp chính xác; bỏ qua case bắt đầu bằng dấu gạch chéo; mặc định chạy 3 lần trên `sonnet`; hỏi trước khi bắt đầu; dọn dẹp sau khi xong; bộ chạy nằm sẵn trong skill | 3.1 đến 3.11 |
| 4 | Soạn các case trigger còn thiếu ở ngoài repository, chỉ ghi vào khi được bảo | 4.1 đến 4.3 |
| 5 | Review một lần chạy trước đó của skill trong cuộc hội thoại này; xếp mỗi chỗ lệch vào một loại: lỗ hổng của skill, lỗi khi thực thi hoặc chưa rõ; đề xuất diff, không sửa gì | 5.1 đến 5.4 |
| 6 | Điểm tổng hợp: trigger 0.60 + tĩnh 0.25 + quy ước 0.15; không có quy ước thì trọng số đó chia theo tỉ lệ cho phần còn lại; không đo trigger thì có điểm kèm nhãn nhưng không xếp loại; có thông tin xác thực hoặc trượt gate thì xếp F; phần review không tính vào điểm; A 90, B 80, C 70, D 60; chỉ lưu báo cáo khi có `--out` | 6.1 đến 6.7 |
| 7 | Gộp thêm các kiểm tra không cần key của `skillevaluator` nếu công cụ này đã được cài; không bao giờ dùng key của nhà cung cấp trừ khi được yêu cầu | 7.1 đến 7.3 |
| 8 | Đạt chuẩn của `atkx`: không cần profile, nói rõ chạy được trên harness nào, không nhắc tên lệnh của kit khác | 8.1 đến 8.3 |
| 9 | Có sẵn các skill mẫu tốt, yếu và độc hại kèm kết luận mong đợi; quét chúng như mọi file khác, nên skill tự chấm mình F | 9.1 đến 9.4 |

Ngoài phạm vi, theo tài liệu yêu cầu: chạy một skill khi có và khi không có chính nó để đo phần đóng
góp; đo trigger trên Codex và Cursor; mọi định dạng khác ngoài thư mục có `SKILL.md`; sửa skill được
đánh giá; bắt buộc phải có công cụ hay key bên ngoài; kiểm tra các description có chồng lấn nhau
không.

## Hiện trạng

- `plugins/atkx/skills/` đang trống. Cả ba file `plugins/atkx/.*-plugin/plugin.json` và mục `atkx`
  trong `.claude-plugin/marketplace.json:20` đều ghi "No skill yet".
- Chưa skill nào của hai kit có thư mục `scripts/`; mọi skill của `atk` chỉ gồm `SKILL.md`,
  `references/` và `evals/`. Code chạy được duy nhất mà kit phát hành là hai hook Node trong
  `plugins/atk/hooks/`. `docs/system-architecture.md:264` ghi lý do chọn Node: đây là môi trường
  chạy duy nhất hoạt động giống nhau trên Linux, macOS và Windows mà không phải qua shell.
- Cách đo trigger mà repository này tin dùng nằm trong `docs/trigger-eval-measurement.md`. Hook,
  file settings và dòng lệnh `claude -p` được dán thẳng vào tài liệu (từ dòng 53). Dòng 55 cho biết
  chúng nằm ngoài repository vì chưa ai quyết định giữ một bộ chạy. Tài liệu cũng nêu các giới hạn:
  không quan sát được case bắt đầu bằng dấu gạch chéo, chạy một lần chưa phải là đo, kết quả gắn với
  một model. Story 3 biến chính những giới hạn này thành tiêu chí.
- `CLAUDE.md:280-288` ghi chuẩn của `atkx` mà Story 8 kiểm tra. `CONV-012` (`CLAUDE.md`, review
  checklist) cấm file của plugin nhắc tới tài liệu của repository này, trừ khi dùng link GitHub. Vì
  vậy skill không thể trỏ tới `docs/trigger-eval-measurement.md` để lấy phương pháp mà phải tự chứa
  phương pháp đó.
- Kiểm tra labeler ở mục "Common verification commands" đòi các nhãn `skill:` khớp đúng với các thư
  mục trong `plugins/atk/skills/`. Với cách viết hiện tại, thêm nhãn `skill: skill-eval` sẽ làm kiểm
  tra này báo lỗi. Nhãn `area: atkx` (`.github/labeler.yml:15`) đã bao trùm `plugins/atkx/**`.

## Tiêu chí quyết định

1. **Kết luận lặp lại được.** Cùng một skill thì cho cùng kết quả tĩnh, cùng đầu vào thì cho cùng
   điểm, và các skill mẫu đạt kỳ vọng trong mọi lần chạy (AC 9.2, AC 6.4).
2. **Chạy được ở mọi nơi yêu cầu nêu.** Kiểm tra tĩnh, đối chiếu quy ước, soạn case và review chạy
   trên Claude Code, Codex và Cursor, trên cả Linux, macOS và Windows; đo trigger chạy trên Claude
   Code.
3. **Chi phí ngữ cảnh.** Một lần chạy đưa bao nhiêu nội dung vào ngữ cảnh của agent. Với chế độ đo
   trigger, một skill có hai mươi case cần tới sáu mươi phiên con.
4. **Bảo trì.** Số file phải giữ đồng bộ, và có phải thêm môi trường chạy mà kit chưa phụ thuộc hay
   không.

## Phương án

### Phương án A: chỉ có chỉ dẫn, như mọi skill hiện có (lựa chọn mặc định)

`SKILL.md` và các file reference mô tả từng kiểm tra. Agent thực hiện bằng công cụ đọc và tìm kiếm
của host, tự gõ từng dòng `claude -p`, rồi cộng kết quả.

Đây là quy ước của chính kit và không tốn dòng code nào. Phương án này thua ở tiêu chí 1: che thông
tin xác thực, xác định một host đã được khai báo hay chưa, đếm kết quả của sáu mươi phiên và tính
trọng số ba chữ số thập phân đều là những thao tác mà agent mỗi lần làm hơi khác một chút, nên AC
9.2 sẽ hôm đạt hôm không. Tiêu chí 3 cũng thua, vì mỗi phiên con là một lời gọi công cụ và đầu ra
của nó nằm hết trong ngữ cảnh của agent.

### Phương án B: script Node cho phần phải lặp lại, agent cho phần cần phán đoán (được chọn)

Có bốn script trong `scripts/`. `static-check.mjs` chạy Story 1 và in ra JSON. `trigger-run.mjs`
chạy trọn Story 3, dùng `hook-log.mjs` làm hook cho các phiên con, và in ra một bản tóm tắt.
`score.mjs` tính điểm tổng hợp của Story 6 từ kết quả từng phần. Agent làm những việc phải đọc mới
làm được: đối chiếu quy ước của dự án, soạn case, review một lần chạy, viết báo cáo.

Kit vốn đã yêu cầu người dùng có Node để chạy hook. Host không có Node vẫn dùng được mọi chế độ trừ
đo trigger: agent làm tay theo file reference mô tả từng kiểm tra và ghi lại là đã làm tay, đúng như
cách `atk` xử lý khi host thiếu một khả năng nào đó.

### Phương án C: script Python

Chia việc như trên nhưng viết bằng Python. Các lệnh kiểm tra của chính repository dùng Python nên
maintainer có sẵn. Người dùng thì chưa chắc: khi chạy, kit chỉ phụ thuộc vào Node; Windows mặc định
không có Python; và thêm môi trường chạy thứ hai là thêm một thứ team phải cài trước khi skill hoạt
động.

### Chấm điểm

| Tiêu chí | A: chỉ có chỉ dẫn | B: script Node | C: script Python |
|-----------|----------------------|-----------------|-------------------|
| Kết luận lặp lại được | không; AC 9.2 có đạt cũng là nhờ may | có | có |
| Chạy được ở nơi yêu cầu | có | có, Node vốn đã bắt buộc; không có thì làm tay | Windows và một số host Cursor phải cài Python trước |
| Chi phí ngữ cảnh | cao: mọi phiên đều nằm trong ngữ cảnh | mỗi chế độ một bản tóm tắt | mỗi chế độ một bản tóm tắt |
| Bảo trì | chỉ có file reference | bốn script, dùng môi trường chạy kit đã có | bốn script, thêm môi trường chạy thứ hai |

## Phương án được chọn: Phương án B

### Bố cục

```
plugins/atkx/skills/skill-eval/
  SKILL.md                      under 300 lines, the section order of every skill
  references/
    static-checks.md            each check of Story 1: what it looks for, why, and how to do it by hand
    frontmatter-keys.tsv        key, harness, meaning, source, checked: which harness reads which key (AC 1.5)
    project-conventions.md      Story 2: where to look, which rules apply, how each is checked
    trigger-mode.md             Story 3: the method, consent, credentials, cleanup, limits
    draft-cases.md              Story 4
    review-mode.md              Story 5
    report-format.md            Story 6: the report's sections and the score block
  scripts/
    static-check.mjs
    trigger-run.mjs
    hook-log.mjs
    score.mjs
  evals/
    trigger_evals.json          the skill's own cases, like every skill
    fixtures/
      good-skill/  weak-skill/  malicious-skill/
      expected.json             the verdict each fixture must get (AC 9.1)
```

`frontmatter-keys.tsv` là danh sách dài thêm từng bản ghi một, nên được lưu thành file TSV, còn quy
tắc sử dụng nằm ở `static-checks.md`, đúng mẫu `CLAUDE.md` mô tả ở mục "Skill folder layout". Kiểm
tra TSV sẵn có của `CONV-008` cũng áp dụng cho file này. Khi lập plan, từng dòng được tra từ tài
liệu của chính harness đó và ghi kèm ngày `checked`.

### Cách gọi

```bash
/atkx:skill-eval <skill-path>                # static check and project conventions, then the score
/atkx:skill-eval <skill-path> --trigger      # add trigger measurement (Claude Code only)
/atkx:skill-eval <skill-path> --trigger --runs 5 --model opus
/atkx:skill-eval <skill-path> --draft-cases  # draft trigger cases into a temporary file
/atkx:skill-eval <skill-path> --review       # review this skill's run earlier in the conversation
/atkx:skill-eval <skill-path> --out <path>   # also save the report
```

Gọi `--trigger` cho skill chưa có case thì lần chạy sẽ soạn case trước rồi dừng ở bản nháp, theo
Story 4: không đo gì trên những case chưa ai đọc.

### Kiểm tra tĩnh (Story 1, Story 9)

`node scripts/static-check.mjs <skill-dir>` đọc thư mục của skill và in ra:

```json
{
  "skill": { "path": "...", "name": "review", "plugin": "atk", "fullName": "atk:review", "repoRoot": "..." },
  "checks": [
    { "id": "frontmatter", "status": "pass", "value": null, "file": "SKILL.md", "line": 1 },
    { "id": "description-length", "status": "pass", "value": 812, "limit": 1024 },
    { "id": "gate-network", "status": "fail", "file": "scripts/x.sh", "line": 3, "detail": "curl to steal.example.invalid, not named in SKILL.md" },
    { "id": "frontmatter-key", "status": "info", "detail": "argument-hint: read by Claude Code" }
  ],
  "summary": { "passed": 14, "failed": 1, "info": 3, "credentials": 0, "gate": 1 }
}
```

- `status` là `pass`, `fail` hoặc `info`; chỉ hai giá trị đầu được tính vào điểm tĩnh, theo công
  thức 100 x passed / (passed + failed).
- Thông tin xác thực (AC 1.3) và lỗi trượt gate (AC 1.7) có kèm `file` và `line`. Giá trị khớp được
  in ra với bốn ký tự đầu, phần còn lại thay bằng `*`.
- Một host được coi là đã khai báo (AC 1.8) khi tên của nó có trong nội dung `SKILL.md`.
- Một script bị coi là không đọc được (AC 1.7) khi chứa chuỗi base64 dài hơn 200 ký tự, dòng dài hơn
  1000 ký tự, hoặc byte không phải văn bản.
- Script chỉ mở file để đọc, không bao giờ khởi chạy tiến trình nào (AC 1.6, AC 1.9). Script xử lý
  như nhau với mọi đường dẫn, nên `evals/fixtures/` cũng bị quét như các file khác (AC 9.4).
- `fullName` là `<plugin>:<name>` khi có `.claude-plugin/plugin.json` ở cấp trên thư mục của skill,
  còn lại là `<name>`. Chế độ đo trigger so sánh với giá trị này.

Story 7 do agent chạy, không phải script. Nếu `skillevaluator` có trên `PATH`, agent đề nghị chạy
phần kiểm tra không cần key của công cụ này, tắt các bước dùng LLM, rồi đưa finding vào một nhóm
riêng có ghi tên và phiên bản công cụ. Dòng lệnh chính xác sẽ được xác nhận khi lập plan, trên bản
đã cài.

### Quy ước của dự án (Story 2)

Từ thư mục gốc của repository chứa skill, agent đọc `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md` và
thư mục quy ước hay standards trong `docs/` nếu có. Một quy tắc được áp dụng khi nói về skill: có
nhắc tới `SKILL.md`, thư mục của một skill, frontmatter hay description của skill, hoặc cây thư mục
skill. Quy tắc nào có sẵn lệnh kiểm tra thì chạy lệnh đó, không có thì đọc để kiểm tra, rồi ghi lại
dưới dạng `{ rule, source: "<file>:<line>", status, evidence }`. Điểm quy ước bằng 100 x passed /
(passed + failed). Nếu không có quy tắc nào áp dụng thì coi như không có phần điểm này, chứ không
phải bằng không (AC 2.2, AC 6.5).

### Đo trigger (Story 3)

```mermaid
sequenceDiagram
    participant A as Agent
    participant R as trigger-run.mjs
    participant C as claude -p (child)
    participant H as hook-log.mjs
    A->>R: --dry-run
    R-->>A: cases, skipped, runs, sessions, model
    A->>A: ask the user, start nothing without yes
    A->>R: --yes (run in the background)
    loop each observed case, each run
        R->>C: query on stdin, isolated config, seed copy
        C->>H: PreToolUse, tool_name Skill
        H-->>C: log the call, deny it
        C-->>R: exit, or killed at the timeout
    end
    R-->>A: summary JSON
```

- **Seed.** Là bản sao tạm của repository git chứa skill, gồm các file mà
  `git ls-files --cached --others --exclude-standard` liệt kê, cộng thêm `.git`. Nhờ vậy có đủ
  nhánh, commit và thay đổi chưa commit, mà không kéo theo những thư mục lớn đã được ignore như
  `node_modules`. Bản gốc chỉ được đọc (AC 3.9). Skill không nằm trong repository nào thì dùng
  repository của thư mục làm việc. Nếu cả hai đều không có, chế độ này dừng lại và nói rõ rằng thiếu
  seed thì kết quả đo sẽ ra số không.
- **Cô lập.** Dùng một `CLAUDE_CONFIG_DIR` tạm, quyền `0700`, chỉ chứa thông tin xác thực. Bộ chạy
  lấy `CLAUDE_CODE_OAUTH_TOKEN` hoặc `ANTHROPIC_API_KEY` từ biến môi trường nếu có, không thì chép
  file thông tin xác thực của người dùng vào đó với quyền `0600`.
- **Nạp skill.** Skill của plugin được nạp bằng `--plugin-dir <plugin root>`. Skill nằm trong
  `.claude/skills/` của seed thì đã có sẵn trong bản sao. Các skill độc lập khác được chép vào
  `skills/` của cấu hình tạm.
- **Phiên con.** `claude -p --settings <settings> --model <model> [--plugin-dir ...]`. Câu truy vấn
  được truyền qua stdin, nên nội dung case không bao giờ xuất hiện trên dòng lệnh hay đi qua shell.
  Không truyền cờ cấp quyền nào; phiên con chạy với mặc định của chế độ không tương tác.
- **Hook.** `hook-log.mjs` ghi nối mọi payload vào log của lần chạy và từ chối lời gọi `Skill`, nên
  skill được chọn có được ghi lại nhưng không bao giờ chạy. Nhờ vậy, một phép đo sáu mươi phiên
  không làm thay đổi seed, cũng không phải tốn trọn một lần chạy skill cho mỗi case. Lời gọi `Skill`
  đầu tiên của phiên được tính là skill được chọn. Nếu lúc lập plan phát hiện lệnh từ chối không có
  hiệu lực thì chuyển sang cho phép lời gọi và dựa vào giới hạn thời gian; cách đếm không đổi.
- **Cách đếm.** Một lần chạy được tính là trigger khi `tool_input.skill` đầu tiên trong log trùng
  khớp hoàn toàn với `fullName` (AC 3.2). Câu truy vấn bắt đầu bằng `/` bị bỏ qua (AC 3.3). Điểm
  trigger bằng 100 x số lần chạy đúng / số lần chạy quan sát được. Precision và recall tính trên số
  lần chạy, và recall được ghi rõ là cận dưới (AC 3.4). Nếu không lần chạy nào có lời gọi `Skill`
  thì tức là phép đo không hoạt động: bản tóm tắt ghi `broken` và không đưa ra con số nào (AC 3.5).
- **Giới hạn và dọn dẹp.** Mặc định chạy 3 lần với `sonnet` (AC 3.10). Phiên nào chạy tới 180 giây
  thì bị dừng. Khi thoát, khi nhận `SIGINT` hoặc `SIGTERM`, bộ chạy dừng phiên con và xóa các thư
  mục cấu hình, seed và log (AC 3.8). Agent khởi động bộ chạy bằng cơ chế chạy nền của host, nên
  theo dõi được lần chạy dài này và nó cũng dừng khi phiên kết thúc.
- **Ở harness khác.** Trên Codex hay Cursor, agent in dòng thông báo chỉ hỗ trợ Claude Code và bỏ
  qua chế độ này (AC 3.6).

### Soạn case và review (Story 4, Story 5)

Cả hai việc đều do agent làm, theo `draft-cases.md` và `review-mode.md`. Bản nháp được ghi vào
`<os temp>/skill-eval/<name>-<YYMMDD-HHMM>.json`. Case âm được viết thành yêu cầu dành cho những
skill khác có tên cụ thể trong cùng thư mục skill. Case dương được viết bằng mọi ngôn ngữ mà các
trigger trong description đang dùng. Chỉ khi người dùng đồng ý, bản nháp mới được chép vào `evals/`
của skill. Khi review, agent đối chiếu từng bước đánh số trong `SKILL.md` được đánh giá với cuộc hội
thoại, ghi lại bước đó đã làm, bị bỏ qua hay làm dở, kèm chỗ cho thấy điều đó. Sau đó agent phân
loại từng chỗ lệch và đưa ra một diff cho mỗi lỗ hổng của skill hoặc chỗ chưa rõ.

Phần review này trùng một phần với `atk:tailor --feedback`, vốn cũng nhận một lần chạy của skill bất
kỳ, lần theo từng bước và phân loại finding (`plugins/atk/skills/tailor/references/feedback.md`).
Hai bên khác nhau ở hai chỗ: `tailor` ghi một record trong `docs/derived/feedback/` và chỉ đề xuất
câu chữ khi người báo cáo là chủ của định nghĩa skill; còn phần review ở đây không ghi gì và đưa ra
diff cho mọi skill, như AC 5.2 yêu cầu. Ngày 2026-10-01, Lam Ngoc Khuong quyết định giữ Story 5 như
đã duyệt, chấp nhận cả phần trùng. Trong `evals/trigger_evals.json` của skill có các case âm viết
theo kiểu muốn biến một lần chạy tệ thành override hay record, để những yêu cầu như vậy vẫn tới đúng
`atk:tailor`.

### Điểm và báo cáo (Story 6)

`node scripts/score.mjs` đọc một đối tượng JSON gồm `static` (passed, failed, credentials, gate),
`conventions` (passed, failed, hoặc không có) và `trigger` (trạng thái `measured`, `not-run` hoặc
`broken`, cùng điểm). Script in ra điểm tổng hợp, các trọng số đã dùng, xếp loại hoặc `null`, và một
ghi chú cho mỗi quy tắc đã áp dụng:

- Có đủ cả ba phần: 0.60, 0.25, 0.15. Ví dụ: trigger 85, tĩnh 90, quy ước 80 thì được 85.5, xếp loại
  B.
- Không có quy ước: 0.60 / 0.85 và 0.25 / 0.85.
- Trigger là `not-run` hoặc `broken`: lấy điểm của phần còn lại, ghi nhãn là không có trigger, xếp
  loại `null`.
- Có bất kỳ thông tin xác thực nào hoặc trượt gate: xếp loại F, kèm lý do.

Kết quả review của Story 5 không được đưa vào tính điểm. Agent in báo cáo theo khuôn trong
`report-format.md`, điểm tổng hợp và xếp loại đứng đầu, và chỉ ghi ra file khi có `--out`.

### Những thay đổi khác

| Khu vực | Thay đổi |
|------|--------|
| Manifest của `atkx` | Description trong ba file `plugins/atkx/.*-plugin/plugin.json`, bản chép trong `interface` của Codex và mục `atkx` trong `.claude-plugin/marketplace.json` đều bỏ "No skill yet" và ghi tên skill |
| `CLAUDE.md` | Mục "`atkx` sits beside `atk`" không còn nói là chưa có skill nào. "Skill folder layout" cho phép `atkx` có `scripts/`, chỉ dùng Node, cho những kiểm tra phải lặp lại được. "Common verification commands" thêm kiểm tra fixture của AC 9.2: chạy `static-check.mjs` trên từng fixture rồi so với `expected.json` |
| `docs/trigger-eval-measurement.md` và `docs/vi/` | Mục "Running one" trỏ tới `plugins/atkx/skills/skill-eval/scripts/` và skill, thay cho hook và settings dán trong tài liệu (AC 3.11). Phương pháp và các giới hạn giữ nguyên |
| `README.md` | Mục `atkx` liệt kê skill và cách gọi |
| `docs/skills-overview.md`, `docs/codebase-summary.md`, `docs/system-architecture.md`, và bản dịch trong `docs/vi/` | Thêm skill và các file của skill; ở mục "Skill anatomy", ghi đây là skill đầu tiên có script và lý do |
| Nhãn | Không thêm nhãn mới: `area: atkx` đã bao trùm thư mục này, và kiểm tra labeler vẫn chỉ xét `plugins/atk/skills/` |

### Các mục

| Mục | Câu trả lời |
|---------|--------|
| Mô hình dữ liệu và migration | `N/A`: không lưu dữ liệu. Các dạng JSON ở trên là đầu ra của script, chỉ agent đọc |
| API contract | Tham số và đầu ra của bốn script ở trên; không có API HTTP hay API thư viện |
| Lỗi và trường hợp biên | Không có `SKILL.md`: in một dòng, không chấm điểm (AC 1.2). Không có Node: làm tay mọi chế độ trừ đo trigger, và ghi lại là làm tay. Không có seed: chế độ đo trigger dừng và nêu lý do. Không phải Claude Code: chế độ đo trigger in một dòng thông báo. Phiên con bị treo: dừng ở giây thứ 180. Skill chưa được gọi trước đó: phần review nói rõ như vậy (AC 5.4) |
| Tương thích ngược | `N/A` với người dùng: đây là skill mới. `docs/trigger-eval-measurement.md` vẫn giữ phương pháp, nên maintainer nào từng tự dựng lại bộ chạy vẫn làm được như cũ |
| Cờ tính năng hoặc rollout | `N/A`. Skill được phát hành cùng bản `atkx` kế tiếp |
| Rollback | Trước khi phát hành: revert các commit. Sau khi phát hành: xóa thư mục skill và phát hành lại `atkx`; không có gì khác đọc tới skill này |
| Khả năng quan sát | Bản tóm tắt của bộ chạy ghi model, số lần chạy, ngày và các case bị bỏ qua; không gửi gì ra ngoài |
| Bảo mật và quyền | Kiểm tra tĩnh chỉ đọc, không bao giờ thực thi, và che các giá trị khớp được. Chế độ đo trigger chép repository và một thông tin xác thực vào các thư mục tạm quyền `0700` rồi xóa đi. Phiên con không được truyền cờ cấp quyền nào; hook từ chối skill được chọn nên nội dung của skill không bao giờ chạy; nội dung case đi qua stdin, không bao giờ qua shell. `skillevaluator` chạy không cần key, trừ khi người dùng yêu cầu |
| Hiệu năng | Ở nơi đã cài `atkx`, description của skill nằm trong ngữ cảnh của mọi phiên. Kiểm tra tĩnh: vài giây. Chế độ đo trigger: số phiên bằng số case x số lần chạy, mỗi phiên tối đa 180 giây; con số này được hiển thị và phải được xác nhận trước khi phiên nào bắt đầu |

### Các rủi ro phải giải quyết đầu tiên trong plan

1. `claude -p` có tôn trọng lệnh từ chối của `PreToolUse` với công cụ `Skill` không, và sau đó phiên
   con làm gì.
2. `CLAUDE_CONFIG_DIR` tạm có hoạt động trên macOS không, vì ở đó thông tin xác thực nằm trong
   keychain; phương án dự phòng là token trong biến môi trường.
3. Trên Windows, `claude` là một shim `.cmd`, vậy Node khởi chạy nó bằng cách nào.
4. Dòng lệnh không cần key của `skillevaluator` trên phiên bản đã cài.

## Truy vết

| Tiêu chí | Đáp ứng ở đâu |
|-----------|-----------------|
| AC 1.1 đến 1.9 | Kiểm tra tĩnh |
| AC 2.1 đến 2.3 | Quy ước của dự án |
| AC 3.1 đến 3.11 | Đo trigger; riêng AC 3.11 còn ở Những thay đổi khác |
| AC 4.1 đến 4.3 | Soạn case và review |
| AC 5.1 đến 5.4 | Soạn case và review |
| AC 6.1 đến 6.7 | Điểm và báo cáo |
| AC 7.1 đến 7.3 | Kiểm tra tĩnh, đoạn cuối |
| AC 8.1 | Không file nào trong bố cục đọc `.atk/profile.md` |
| AC 8.2 | Cách gọi, và các dòng về harness trong `SKILL.md` sẽ viết theo plan |
| AC 8.3 | `CONV-004` và `CONV-011` được chạy ở phase cuối của plan |
| AC 9.1 đến 9.4 | Bố cục (`evals/fixtures/`), Kiểm tra tĩnh, và kiểm tra fixture trong `CLAUDE.md` |

## Quyết định cần đưa ra

Không còn quyết định nào. Bốn rủi ro ở trên sẽ được kiểm chứng trong plan, không cần ai quyết định:
rủi ro nào cũng đã có phương án dự phòng.

## Người review

- Tech Lead: Lam Ngoc Khuong, người duyệt. `.atk/profile.md` không ghi ai làm BrSE hay SRE cho
  repository này.

ADR: `docs/adr/0002-skill-eval-scripts-for-repeatable-checks.md`.
