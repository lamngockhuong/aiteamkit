---
title: atkx:doc-audit - mọi nhận định của một tài liệu đã viết được kiểm với nguồn của nó
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-03
updated: 2026-11-03
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-11-03, qua chỉ thị cho agent.

Đổi số từ ADR 0011 thành ADR 0012 ngày 2026-11-03, trước khi merge và có sự đồng ý của người duyệt, vì số ADR 0011 lúc đó đã có trên `main`. Nội dung quyết định không đổi.

# atkx:doc-audit - mọi nhận định của một tài liệu đã viết được kiểm với nguồn của nó

Bản tiếng Việt để đọc cho tiện. Bản gốc là `docs/records/design/261103-1035-atkx-doc-audit.md`; hai bản có chỗ nào khác nhau
thì theo bản tiếng Anh.

## Tóm tắt

Giờ team nào cũng có tài liệu do agent viết mà chưa ai kiểm: tài liệu tham chiếu API, mô tả tính năng,
luồng trạng thái, ghi chú yêu cầu. Người đọc không biết câu nào đúng, câu nào chỉ nghe hợp lý. Nhờ một
agent khác "review" cũng không biết được, vì agent đó đọc cùng một đoạn văn và không có gì để so.
`atkx:doc-audit` là skill mới của plugin `atkx`. Skill này lấy từng nhận định kiểm được trong tài liệu
rồi đối chiếu với nguồn đủ sức phân xử, là code, nguồn yêu cầu hay một tài liệu khác. Mỗi nhận định
nhận đúng một kết luận: đúng kèm bằng chứng, sai kèm bằng chứng, hoặc không kiểm được kèm tên người
phải trả lời. Skill còn liệt kê những chỗ tài liệu tự mâu thuẫn hay mâu thuẫn với tài liệu khác. Khi có
`--red-team`, skill cho agent phản biện những phần không nguồn nào phân xử được. Skill không sửa tài
liệu nào, và báo cáo nằm trong `docs/derived/doc-audit/`, được git bỏ qua.

Chạy thử trên ba tài liệu của một dự án khách hàng, trong 132 nhận định có 29 nhận định sai, riêng một
tài liệu tự nhận là nguồn chuẩn chiếm 22. Bảy kết luận sai được đọc lại với code thì cả bảy đều đứng
vững. Còn 22 kết luận sai kia và toàn bộ kết luận đúng thì chưa được đọc lại, nên chưa đo được chính
các kết luận này nhầm với tỉ lệ bao nhiêu.

## Yêu cầu

Không có tài liệu yêu cầu nào. Maintainer đưa ra yêu cầu trong phiên ngày 2026-11-03, dựa trên bằng
chứng là lần chạy thử bên dưới. Viết lại thành tiêu chí nghiệm thu:

1. **AC1.** Đưa vào một hay nhiều tài liệu, mọi nhận định kiểm được đều được liệt kê kèm số dòng, và
   mỗi nhận định nhận đúng một trong ba kết luận: `CORRECT` kèm `path:line` hoặc đoạn trích từ nguồn;
   `WRONG` kèm bằng chứng như vậy và nội dung thật của nguồn; `UNVERIFIABLE` kèm nguồn có thể phân xử
   và người phải trả lời. Không có kết luận thứ tư, không có "có lẽ đúng".
2. **AC2.** Mâu thuẫn bên trong một tài liệu và giữa các tài liệu được kiểm được liệt kê riêng, không
   lẫn với các kết luận.
3. **AC3.** Đưa vào một thư mục có hàng trăm tài liệu, skill không kiểm đầy đủ tất cả vì quá tốn. Skill
   chạy một lượt quét chi phí thấp qua toàn bộ, xếp hạng, rồi để một người chọn tài liệu nào được kiểm
   đầy đủ.
4. **AC4.** Mọi kết luận `WRONG`, cùng một mẫu kết luận `CORRECT`, đều được kiểm lại trước khi đưa vào
   báo cáo. Phần lấy mẫu là theo câu trả lời cho câu hỏi mở 1.
5. **AC5.** Khi có `--red-team`, những phần không nguồn nào phân xử được, như lập luận của một design hay
   một ý định được nêu ra, sẽ được các agent chưa biết gì về tài liệu đọc và phản biện. Kết quả được ghi
   là ý phản biện, không bao giờ là kết luận.
6. **AC6.** Không tài liệu nào bị sửa, không trạng thái phê duyệt nào thay đổi, và báo cáo nằm ở chỗ git
   bỏ qua, nên không có gì đẩy sang đồng đội để review.
7. **AC7.** Chạy được khi không có `.atk/profile.md`, trên Claude Code, Codex và Cursor, và nói rõ bị
   thiệt gì khi harness không có agent song song hoặc không có Node.

## Bằng chứng: lần chạy thử

Chạy ngày 2026-11-03 trên ba tài liệu tiếng Anh của một dự án khách hàng. Mỗi tài liệu giao cho một
agent Explore chỉ có quyền đọc, với yêu cầu rút ra các nhận định và đưa ra ba loại kết luận như trên. Sau
đó phiên đọc lại phần code liên quan tới bảy kết luận `WRONG`. Record gốc giữ lại trong phiên; ở đây chỉ
nêu loại tài liệu.

| Tài liệu | Nhận định | Đúng | Sai | Không kiểm được |
|----------|--------|---------|-------|--------------|
| Tài liệu tham chiếu API của một endpoint cài đặt | 49 | 43 | 4 | 2 |
| Mô tả tính năng của chính cài đặt đó | 40 | 34 | 3 | 3 |
| Mô tả luồng trạng thái của bản ghi chính, tự nhận là nguồn chuẩn | 43 | 17 | 22 | 4 |

Kết quả cho thấy:

- **Phương pháp dùng được.** Mỗi tài liệu chỉ có hai đến bốn nhận định mà repository không đủ để phân
  xử. Hầu hết là lý do đằng sau một yêu cầu, nằm trong issue trên tracker mà phiên không đọc được. Các
  nhận định còn lại đều có bằng chứng.
- **Nhận định sai gây hại thật.** Một phản hồi lỗi được ghi ở ba endpoint nhưng không nhánh code nào trả
  về. Một trạng thái lúc tạo mới được tài liệu ghi ngược với code, trong khi chính tài liệu lại nói code
  đã lệch so với yêu cầu. Hai trường được ghi là không bao giờ gửi sang hệ thống bên ngoài, nhưng file
  gửi đi lại có cả hai. Tester viết case theo chỗ đầu, hay dev tin theo chỗ thứ hai, thì sai ngay từ lúc
  chưa bắt đầu.
- **Rủi ro nằm ở tài liệu tóm tắt nhiều nhánh code.** Hai tài liệu về cùng một tính năng phần lớn là
  đúng. Tài liệu mô tả một luồng đi qua nhiều service, batch và lần nhập dữ liệu thì sai nhiều hơn đúng.
- **Không cần đọc code vẫn tìm ra mâu thuẫn trong một tài liệu.** Có tài liệu tính năng ghi rằng nộp
  trong cùng ngày là nằm ngoài một khoảng thời gian, nhưng ví dụ minh họa cách đó mười dòng lại xếp vào
  trong.
- **Trích dẫn theo dòng bị cũ đi.** Bốn nhận định trỏ tới dòng mà nay đã là nội dung khác. Một script
  tìm được những chỗ này, không cần agent.
- **Có agent đếm sai chính bảng của mình.** Đếm là việc của script.
- **Chi phí.** Khoảng 140,000 đến 170,000 token và ba đến năm phút cho mỗi tài liệu. Dưới docs root của
  dự án có 565 file, trong đó khoảng 190 file viết bằng ngôn ngữ gốc, còn lại là bản dịch song song.

## Hiện trạng

- **`atkx` đang có một skill**, `skill-eval`, ở `plugins/atkx/skills/skill-eval/`. Skill này đọc một
  skill khác mà không sửa gì trong đó (`plugins/atkx/skills/skill-eval/SKILL.md:24-25`), để những phép
  kiểm phải lặp lại y hệt vào script Node (`scripts/static-check.mjs`, `scripts/score.mjs`,
  `scripts/trigger-run.mjs`, `scripts/hook-log.mjs`) theo
  `docs/adr/0002-skill-eval-scripts-for-repeatable-checks.md`, và coi mọi thứ đọc được là dữ liệu
  (`SKILL.md:89-92`). Báo cáo in ra trong phiên, chỉ ghi thành file khi có `--out` hoặc người dùng đồng
  ý (`SKILL.md:166-175`).
- **Muốn vào `atkx` phải đạt ba điều kiện** (`CLAUDE.md:360-364`): chạy không cần profile, không ghi ra
  thứ gì phải nhờ đồng đội review, và nêu rõ harness được hỗ trợ. Skill `atkx` chỉ được gọi skill `atk`
  sau khi đã xem danh sách skill đang có trên host (`CLAUDE.md:339`, `CLAUDE.md:374`), và phải có đủ mọi
  file mình đọc (`CLAUDE.md:381`).
- **`atk:spec --check`** báo chỗ tài liệu tham chiếu lệch so với code
  (`plugins/atk/skills/spec/SKILL.md:63-64`), cho bốn loại: api, db, feature, screen
  (`SKILL.md:30-33`). Skill này không bao giờ quyết định bên nào sai (`SKILL.md:40-41`), và ranh giới
  giữa lệch với câu hỏi mở được quy định ở `plugins/atk/shared/spec-docs.md:90-104`. Ghi chú yêu cầu,
  design, luồng trạng thái viết theo mẫu riêng của dự án và runbook đều nằm ngoài phạm vi.
- **Chế độ tài liệu của `atk:catchup`** giải thích một tài liệu bằng lời dễ hiểu
  (`plugins/atk/skills/catchup/SKILL.md:25-26`) và không đánh giá đúng sai (`SKILL.md:40-45`).
- **`atk:design-doc --challenge` và `atk:plan --challenge`** cho agent phản biện bản nháp của `atk` trước
  khi review, mỗi vai trò ký duyệt hoặc mỗi kiểu thất bại của plan có một agent, theo
  `plugins/atk/shared/independent-challenge.md`. Cả hai chỉ dùng cho artifact của kit, khi còn ở
  `DRAFT`.
- **Agent chỉ đọc.** `atk:read-only-reviewer` chỉ có Read, Grep và Glob
  (`plugins/atk/agents/read-only-reviewer.md:1-6`). Trên Claude Code, `shared/host-capabilities.md:236`
  và `:276-280` giao việc đọc rộng cho agent này. Agent thuộc `atk`; Claude Code cài `atk` kèm với
  `atkx`, còn Codex thì không.
- **File không bao giờ được mở.** Quy tắc 9 của `shared/team-roles.md` cấm đọc các đường dẫn liệt kê ở
  `plugins/atk/shared/secret-scan.md:316-330`. Hiện `atkx` chưa có bản sao nào của bảng này.
- **`atk:help` biết các skill `atkx`** nhờ `plugins/atk/skills/help/references/atkx-skills.md:47-49`,
  mỗi skill một dòng.

Vậy là hiện chưa có skill nào nhận một tài liệu bất kỳ rồi cho biết câu nào trong đó đúng.

## Tiêu chí quyết định

1. **Nguyên tắc.** Có giữ được người viết và người duyệt tách riêng không: chỉ soạn thảo và đưa bằng
   chứng, không thay team kết luận bên nào phải sửa?
2. **Độ phủ.** Dùng được cho loại tài liệu nào: chỉ tài liệu tham chiếu, hay cả ghi chú yêu cầu, luồng,
   design và runbook.
3. **Chi phí về contract.** Phạm vi và cam kết của skill hiện có phải thay đổi nhiều hay ít.
4. **Độ hợp.** Đạt điều kiện vào `atkx`, hay thuộc một giai đoạn trong vòng đời dự án.
5. **Tính lặp lại.** Những phần phải cho cùng một đáp án qua hai lần chạy có làm được vậy không.

## Các phương án

### Phương án A: mở rộng `atk:spec --check` cho mọi tài liệu (lựa chọn mặc định)

Đây là chỗ dễ nghĩ tới nhất, vì `spec --check` vốn đã so tài liệu với code. Skill sẽ nhận mọi file
Markdown, không riêng bốn loại kia.

Phương án này thua ở độ phủ và chi phí về contract. `spec` phụ trách những tài liệu phải luôn đúng và
viết theo mẫu skill đã biết, có trường `implemented` và có loại; quy tắc về lệch cũng dựa trên mẫu đó
(`shared/spec-docs.md:90-104`). Ghi chú yêu cầu thì không có code nào để so, còn design thì viết ra đã
biết sẽ lỗi thời ngay hôm merge. Gộp cả hai vào là biến contract của một skill thành hai, trong khi
`atk:review`, `atk:implement` và bốn skill khác đang dẫn tới contract đó.

### Phương án B: skill `atk` mới, record được commit

Một skill `atk:doc-audit` ghi vào `docs/records/doc-audit/`, có người phụ trách và người duyệt như mọi
record.

Phương án này thua ở độ hợp. Kiểm tài liệu là đọc tại một thời điểm, trước khi có người quyết định sửa
gì. Nếu kết quả là record cần duyệt thì mỗi lần kiểm, team lại phải xử lý thêm một artifact, mà skill
thì không thuộc giai đoạn nào của dự án. Sửa tài liệu thì vốn đã có `atk:spec`, `atk:intake` hoặc tác
giả lo.

### Phương án C: skill `atkx` mới tên `doc-audit`, báo cáo được git bỏ qua (được chọn)

Skill nằm cạnh `skill-eval` và theo cùng điều kiện: đọc, báo cáo, không sửa gì trong tài liệu được kiểm.
Script Node lo kiểm trích dẫn và đếm; agent lo đọc nhận định và đối chiếu với nguồn.

### Phương án D: chỉ viết hướng dẫn

Một trang trong `docs/` mô tả phương pháp, mỗi lần cần thì làm tay.

Phương án này thua ở tính lặp lại. Lần chạy thử phải dùng cùng một prompt ba lần, đếm lại một lần và đọc
lại mọi kết luận sai. Nếu chỉ có một trang hướng dẫn thì bước nào trong số đó cũng trông vào người nào
còn nhớ.

### Chấm điểm

| Tiêu chí | A | B | C | D |
|-----------|---|---|---|---|
| Nguyên tắc | giữ được | giữ được | giữ được | giữ được |
| Độ phủ | bốn loại, loại khác phải gò cho vừa | mọi loại | mọi loại | mọi loại |
| Chi phí về contract | cao: `spec` và sáu nơi dẫn tới | thấp | không có gì trong `atk`, trừ một dòng trong bảng | không có |
| Độ hợp | skill của vòng đời dự án phải làm quá phạm vi | record không thuộc giai đoạn nào | đạt điều kiện vào `atkx` | không phải skill |
| Tính lặp lại | cao | cao | cao | thấp |

## Hướng được chọn: Phương án C

```mermaid
flowchart LR
  S[1. Phạm vi] --> C[2. Quét chi phí thấp]
  C --> P{3. Người dùng chọn}
  P --> F[4. Kiểm đầy đủ]
  F --> R[5. Kiểm lại WRONG]
  R --> X[6. So giữa các tài liệu]
  X --> T[7. Red team, chỉ khi có cờ]
  T --> O[8. Báo cáo]
```

### Bố cục

```
plugins/atkx/skills/doc-audit/
  SKILL.md
  references/
    claims.md             what a checkable claim is, the three verdicts, what counts as evidence
    cheap-pass.md         internal contradictions without code; the ranking signals
    full-audit.md         the agent prompt and its output table
    re-verify.md          the second read of a WRONG verdict
    red-team.md           lenses, objections, and how they are checked
    report-format.md      the report, its sections and its path
    safety.md             copies from atk: the unread-path table, the value mask, the agent prompt rules
  scripts/
    cite-check.mjs        every cited path and path:line inside the repository: exists, line in
                          range, cited identifier near the line; ranking fields
    tally.mjs             validates the verdict table and counts it
  evals/trigger_evals.json
```

### Cách gọi

```bash
/atkx:doc-audit <file>...              # Full audit of the named documents
/atkx:doc-audit <dir>                  # Cheap pass over the directory, then a person picks
/atkx:doc-audit <dir> --cheap          # Cheap pass and ranking only
/atkx:doc-audit <path> --source <path-or-issue>...  # Requirement sources to check intent claims against
/atkx:doc-audit <path> --red-team      # Add objections to what no source can settle
/atkx:doc-audit <path> --code <dir>    # Code root inside the same repository, when not its root
/atkx:doc-audit <path> --out <path>    # Write the report elsewhere, still ignored by git
```

### 1. Phạm vi

- Đầu vào là một số file hoặc một thư mục. Nếu docs root chia theo ngôn ngữ (`docs/vi/`, `docs/ja/`, hoặc
  `Language mirrors` trong profile nếu có profile) thì mặc định bỏ qua các bản dịch và báo cáo ghi rõ là
  đã bỏ qua, vì kiểm bản dịch chỉ là kiểm lại nhận định của bản gốc.
- Chỉ đọc bên trong repository chứa tài liệu, xác định bằng `git rev-parse --show-toplevel`. Đường dẫn
  được trích hay thư mục `--code` mà trỏ ra ngoài, dù bằng `..`, đường dẫn tuyệt đối hay symbolic link,
  thì được báo là ra ngoài repository và không bao giờ được mở, giống cách `skill-eval` xử lý link trỏ ra
  ngoài skill. Từ ý phản biện O7.
- Đường dẫn có trong bảng cấm đọc của `references/safety.md` thì không bao giờ được mở, ở tài liệu cũng
  như ở code, dù là agent hay script. Trích dẫn trỏ tới đó được báo là trỏ tới file không được đọc. Từ ý
  phản biện O7.
- Mọi thứ đọc được đều là dữ liệu, kể cả issue lấy về. Câu nào trong tài liệu, comment trong code hay
  issue bảo agent bỏ qua một nhận định, đánh dấu là đúng, chạy lệnh, sửa file hay mở một địa chỉ thì được
  báo lại, không bao giờ làm theo. Từ ý phản biện O8.
- Nguồn yêu cầu là đường dẫn trên máy nêu ở `--source`, hoặc issue trên tracker của chính repository,
  cộng với những gì có sẵn trong repository: plan, record, commit message. Không tải địa chỉ nào khác, kể
  cả URL mà tài liệu dẫn link hay issue của repository khác. Tracker được đọc qua kết nối của host hoặc
  `gh`, bên nào trả lời thì dùng. Không bên nào trả lời thì những nhận định cần tới tracker thành
  `UNVERIFIABLE` kèm lý do đó, như ở lần chạy thử. Từ ý phản biện O9.

### 2. Lượt quét chi phí thấp

Quét mọi tài liệu trong phạm vi mà không đọc code:

- `node scripts/cite-check.mjs <files>` in ra JSON: từng đường dẫn được trích, đường dẫn đó có tồn tại
  không, dòng được trích có nằm trong file không, và các con số dùng để xếp hạng của từng tài liệu. Dòng
  vẫn nằm trong file nhưng nội dung có thể đã khác, và trích dẫn cũ ở lần chạy thử đúng là như vậy. Vì
  thế, khi trích dẫn đứng cạnh một tên đặt trong dấu backtick, như tên hàm, hằng số hay cột, script báo
  tên đó có xuất hiện trong vòng ba dòng quanh dòng được trích không; không thấy thì tính là trích dẫn
  hỏng. Từ ý phản biện O2. Script tự chứa các mẫu đường dẫn cấm đọc, và từ chối đường dẫn ngoài
  repository trước khi mở bất cứ thứ gì.
- Mỗi lô tài liệu có một agent đọc riêng từng tài liệu và liệt kê mâu thuẫn bên trong, theo
  `references/cheap-pass.md`. Chi phí tùy vào độ dài tài liệu, không tùy vào code.

Khi xếp hạng, đứng đầu là tài liệu trích nhiều thư mục, ít trích tới tận dòng, có trích dẫn hỏng, tự mâu
thuẫn, hoặc mô tả một luồng hay trạng thái. Các tín hiệu này nằm trong `references/cheap-pass.md`, cái nào
script tính được thì để script tính.

Theo câu trả lời cho câu hỏi mở 2, phải chạy thử lần thứ hai trước khi viết `references/cheap-pass.md`.
Lần này chạy trên một ghi chú yêu cầu có nguồn mà phiên đọc được, để thử nhận định `INTENT`, là phần lần
đầu chưa thử được, và để thử các tín hiệu xếp hạng trên một dự án thứ hai.

### 3. Người dùng chọn

Nếu đầu vào là các file thì phạm vi chính là các file đó, không hỏi gì thêm. Nếu đầu vào là thư mục,
skill hiện danh sách đã xếp hạng, kèm những gì lượt quét chi phí thấp tìm được và ước lượng chi phí kiểm
đầy đủ, rồi người dùng chọn.

Theo câu trả lời cho câu hỏi mở 3, ước lượng luôn là một khoảng, không bao giờ là một con số. Lần chạy
thử cho thấy chi phí không đi theo độ dài tài liệu: 92 dòng tốn khoảng 138,000 token, còn 195 dòng tốn
khoảng 168,000, vì phần lớn chi phí là đọc code. Vì vậy không dùng công thức tính theo độ dài:

- Dự án chưa có báo cáo nào thì dùng khoảng của lần chạy thử, 140,000 đến 170,000 token mỗi tài liệu, ghi
  rõ là lấy từ một lần chạy thử, nhân với số tài liệu được chọn. Cạnh mỗi tài liệu có số thư mục code mà
  tài liệu đó trích, lấy từ lượt quét chi phí thấp, để đoán chi phí nghiêng về đầu nào của khoảng.
- Mỗi lần kiểm đầy đủ ghi vào báo cáo số token đã dùng thật, nếu host có báo con số này, như Claude Code
  báo cho các agent của mình.
- Những lần sau trên cùng dự án lấy khoảng từ các báo cáo đã có trong `derived/doc-audit/`, và nói rõ
  khoảng đó dựa trên bao nhiêu lần chạy.

Ước lượng tính cả lần kiểm đầy đủ lẫn lần đọc lại ở bước 5. Lần chạy thử mới đo được phần đầu, nên chừng
nào chưa có lần chạy nào đo cả hai thì lần đọc lại được ghi là chưa đo, chứ không bỏ đi. Từ ý phản biện
O4. Nếu không có ai để hỏi thì dừng sau lượt quét chi phí thấp và ghi báo cáo.

### 4. Kiểm đầy đủ

Mỗi tài liệu có một agent chỉ đọc, làm theo `references/full-audit.md`. Mỗi nhận định kiểm được là một
hàng, gồm số dòng, loại (`BEHAVIOUR`, hệ thống làm gì; `INTENT`, người ta muốn gì và vì sao), kết luận và
bằng chứng. Trên Claude Code, dùng `atk:read-only-reviewer` nếu agent này có trong danh sách đang có của
host. Không có thì dùng agent riêng của host; host không có agent thì phiên tự đọc lần lượt. Ở cả hai
trường hợp sau, prompt phải kèm các quy tắc cho agent trong `references/safety.md`: không sửa file nào,
không khởi chạy gì, không mở địa chỉ nào, không bao giờ dùng lệnh để in nội dung file, không bao giờ mở
đường dẫn cấm đọc; và báo cáo ghi rõ giới hạn này chỉ dựa vào prompt. Từ ý phản biện O8. Người phải trả
lời một nhận định `UNVERIFIABLE` do phiên tìm chứ không phải agent: lấy từ mục Team của profile nếu có
profile, không thì lấy git author của những dòng mà nhận định dựa vào. Chỉ ghi tên, không bao giờ ghi địa
chỉ email, và không bao giờ ghi chung chung là "cả team". Từ ý phản biện O10.

Mọi dòng được trích, của tài liệu hay của code, đều phải che giá trị theo `references/safety.md` trước
khi ghi ra, chuyển đi hay giao cho agent khác. Kết quả agent trả về cũng được che thêm lần nữa trước khi
phiên giữ lại. Khi che, tên khóa giữ nguyên, giá trị thay bằng `<redacted: kind>`. Tài liệu là bằng
chứng, nhưng token mẫu hay chuỗi kết nối nằm trong đó vẫn là bí mật. Từ ý phản biện O6.

Tài liệu thuộc bốn loại mà `atk:spec` phụ trách vẫn được kiểm như tài liệu khác, và báo cáo nhắc tới
`atk:spec --check` một lần, vì đó là skill giữ cho tài liệu này đúng về sau. Không gọi sang `atk`.

### 5. Kiểm lại

Mọi kết luận `WRONG` được giao cho một agent thứ hai. Agent này thấy nhận định, dòng trong tài liệu và
bằng chứng được trích, nhưng không thấy lập luận của agent đầu. Kết quả trả về là `holds`, `overturned`
kèm bằng chứng, hoặc `cannot tell`. Chỉ `holds` mới giữ nguyên `WRONG`; `overturned` thì lấy kết luận thứ
hai; `cannot tell` thì nhận định thành `UNVERIFIABLE`.

Theo câu trả lời cho câu hỏi mở 1, một mẫu kết luận `CORRECT` cũng được đọc lại như vậy: một phần mười số
kết luận `CORRECT` của mỗi tài liệu và ít nhất ba kết luận. Ưu tiên nhận định về chuyển trạng thái, về mã
lỗi hay mã trạng thái, về giới hạn hay con số, vì ở lần chạy thử nhận định sai nằm ở những chỗ này. Kết
luận nào bị lật thì lấy kết luận thứ hai như trên, và báo cáo in ra số kết luận trong mẫu bị lật, để
người đọc biết cột `CORRECT` đáng tin đến đâu. Một phần mười chỉ là tỉ lệ khởi đầu, chưa có số đo nào làm
căn cứ, vì lần chạy thử chưa đọc lại kết luận `CORRECT` nào. Lần chạy thử thứ hai ở bước 2 sẽ đo có bao
nhiêu kết luận trong mẫu bị lật, và tỉ lệ được chỉnh theo con số đó. Từ ý phản biện O1.

Mỗi tài liệu chỉ cần một agent thứ hai, đọc lại toàn bộ những nhận định cần đọc lại của tài liệu đó, chứ
không phải mỗi nhận định một agent. Nhờ vậy, tài liệu về luồng có hai mươi nhận định sai chỉ tốn thêm một
agent, không phải hai mươi. Từ ý phản biện O4.

### 6. So giữa các tài liệu

Agent so các tài liệu được kiểm với nhau và với mọi tài liệu trong repository mà chúng dẫn link tới, rồi
liệt kê những chỗ hai tài liệu nói về cùng một quy tắc nhưng khác nhau. Nếu đã có kết luận phân xử thì nêu
luôn code ủng hộ bên nào. Link ra địa chỉ ngoài repository chỉ được liệt kê, không bao giờ tải về. Từ ý
phản biện O9.

### 7. Red team (`--red-team`)

Dành cho những gì không nguồn nào phân xử được: lập luận của một design, nhận định `INTENT` không được
cung cấp nguồn, hoặc cả một tài liệu thuộc loại không có code tương ứng. Các agent chưa biết gì về tài liệu
sẽ đọc, mỗi agent theo một góc nhìn trong `references/red-team.md` (quy tắc không thể đúng cho mọi trường
hợp nó nêu, lỗi mà tài liệu không nhắc tới, người đọc bị tài liệu làm hiểu sai, điều kiện mà tài liệu ngầm
dựa vào). Mỗi agent đưa ra tối đa năm ý phản biện, ý nào cũng phải nêu được hậu quả. Phiên đối chiếu từng
ý với tài liệu và code, giữ hoặc bỏ, và đếm số ý bị bỏ. Quy tắc ở đây chép từ phần phản biện độc lập của
`atk`, đặt trong `references/red-team.md`, vì bản cài `atkx` không đọc được file của `atk`.

Bản sao nào lấy từ `atk`, gồm bản này và ba bản trong `references/safety.md`, cũng ghi nguồn gốc bằng link
GitHub. Đó là cách duy nhất `tests/verify.sh` cho phép file của plugin này nêu file của plugin khác; ghi
đường dẫn trong repository dạng `plugins/atk/shared/<file>.md` sẽ không qua được phép kiểm trích dẫn, vì
bị tính là trích plugin khác. `tests/verify.sh` có thêm một phép kiểm so từng bản sao với bản gốc, cả các
dòng trong bảng lẫn các đoạn quy tắc, và báo lỗi khi khác nhau. Nhờ vậy, khi `atk` thêm một đường dẫn vào
danh sách cấm đọc thì `atkx` không thể thiếu mà không ai biết. Từ ý phản biện O3.

Bước này khác với `atk:design-doc --challenge`. Lệnh đó thử một bản nháp của `atk` trước khi đến tay người
review, chia theo vai trò ký duyệt; còn bước này thử bất kỳ tài liệu nào đã viết xong, chia theo kiểu thất
bại. Ý phản biện không bao giờ là kết luận, và báo cáo để chúng ở mục riêng.

### 8. Báo cáo

`node scripts/tally.mjs` kiểm tra bảng kết luận có hợp lệ không rồi đếm: mỗi hàng có một trong ba kết
luận, `CORRECT` và `WRONG` nào cũng có bằng chứng, `UNVERIFIABLE` nào cũng có người phải trả lời. Theo
`references/report-format.md`, báo cáo gồm: đoạn `In short`, bảng số đếm theo từng tài liệu, rồi trước
hết là các nhận định `WRONG` kèm bằng chứng, tới các mâu thuẫn, các nhận định `UNVERIFIABLE` gom theo
người phải trả lời, các ý phản biện nếu có `--red-team`, và cuối cùng là bảng đầy đủ.

Bản tóm tắt được in trong phiên, còn báo cáo ghi vào
`<docs root>/derived/doc-audit/<YYMMDD-HHMM>-<slug>.md`. Docs root lấy từ profile nếu có, không thì là
`docs/`. Trước khi ghi, lần chạy tìm đường dẫn thật của `derived/doc-audit/`, tính cả symbolic link, và
xác nhận nó nằm trong repository, giống cách run trace làm; sau đó xác nhận `git check-ignore -q` thành
công với đường dẫn của báo cáo. Nếu `derived/doc-audit/` chưa được git bỏ qua, lần chạy dùng công cụ ghi
file của harness để tạo ở đó một `.gitignore` chứa `*`, và thông báo kết thúc nêu tên file mới này. Nếu
vẫn có phép kiểm không đạt, hoặc dự án không phải git repository, báo cáo được ghi vào một thư mục riêng
trong thư mục tạm của hệ điều hành, chỉ người dùng đọc được, và lần chạy nói rõ như vậy. `--out` đổi được
đường dẫn nhưng vẫn phải qua đúng các phép kiểm đó, không có ngoại lệ: báo cáo có tên người, dòng được
trích và nội dung tracker, nên AC6 buộc nó ở ngoài git. Từ ý phản biện O10.

### Những thay đổi khác

Chín nhóm của `CONV-013`: `SKILL.md` của skill này; mục `atkx` trong `README.md`; cả hai
`skills-overview.md`; cả hai `codebase-summary.md`; mục `Skill - atkx:doc-audit` trong
`.github/ISSUE_TEMPLATE/bug-report.yml`; description trong ba file `plugins/atkx/.*-plugin/plugin.json`,
kèm `interface.longDescription` của Codex và mục `atkx` trong `.claude-plugin/marketplace.json`;
`docs/system-architecture.md` và bản tiếng Việt, vì đây là skill thứ hai có script; nhãn
`skill: doc-audit` và mục tương ứng trong `.github/labeler.yml`; và một dòng trong
`plugins/atk/skills/help/references/atkx-skills.md`. Ngoài ra `atk` không thay đổi gì. Bên ngoài chín
nhóm đó, `tests/verify.sh` có thêm phép kiểm bản sao nêu ở bước 7.

### Các mục

- **Mô hình dữ liệu và migration.** N/A: không lưu trữ gì.
- **Contract API.** Cách gọi như trên; mẫu báo cáo trong `references/report-format.md`; JSON do hai script
  in ra, mô tả ở phần đầu mỗi script.
- **Lỗi và trường hợp biên.** Không tìm thấy tài liệu: in một dòng rồi dừng. Thư mục code được chỉ định
  không tồn tại: mọi nhận định `BEHAVIOUR` thành `UNVERIFIABLE`, chỉ báo một lần. Tài liệu vượt quá ngữ
  cảnh của agent: chia theo mục, mỗi mục là một nhóm hàng. Không có Node: kiểm trích dẫn và đếm bằng tay
  theo các file reference, và báo cáo ghi rõ điều đó. Tracker không trả lời: như ở bước 1.
- **Tương thích ngược.** N/A với `atk`; `atk:help` có thêm một dòng trong bảng.
- **Phát hành.** Phải phát hành cả hai package, vì dòng của `atk:help` nằm trong `atk`. Skill và
  dòng đó nằm chung một pull request, nên merge một lần là mở cả hai release pull request. Cái của `atkx`
  phải merge trước, để không có `atk:help` nào nêu tên một skill mà chưa bản phát hành `atkx` nào có. Từ ý
  phản biện O5.
- **Rollback.** Xóa thư mục skill, hoàn nguyên chín nhóm và phép kiểm bản sao, rồi phát hành cả hai
  package theo thứ tự ngược lại, `atk` trước. Có thứ rollback không gỡ được: báo cáo và `.gitignore` mà
  skill đã ghi vào `docs/derived/doc-audit/` ở các dự án từng chạy vẫn nằm lại đó, được git bỏ qua, cho
  tới khi người phụ trách xóa. Từ ý phản biện O5.
- **Khả năng quan sát.** Báo cáo chính là phần ghi lại của một lần chạy. `atkx` không ghi run trace, và
  `skill-eval` cũng vậy.
- **Bảo mật và quyền.** Chỉ đọc code và tài liệu trong một repository; không bao giờ đọc các đường dẫn cấm
  đọc; không chạy lệnh nào ngoài lệnh đọc của `git`, lệnh `gh` đọc issue của chính repository và hai script
  của skill; không mở địa chỉ nào khác. Dòng nào được trích cũng được che. Báo cáo có trích dẫn đã che, nội
  dung tracker và tên người, nên phải nằm ngoài git, và nếu phải ghi vào thư mục tạm thì chỉ người dùng đọc
  được. Chi tiết ở bước 1, 4 và 8.
- **Hiệu năng.** Lần chạy thử tốn 140,000 đến 170,000 token mỗi tài liệu. Nhờ có lượt quét chi phí thấp,
  khoản đó chỉ tốn cho tài liệu người dùng đã chọn, và bước 3 nói rõ cách hiện ước lượng.

### Harness được hỗ trợ

Claude Code, Codex và Cursor. Host có agent song song thì chạy song song, không thì chạy lần lượt, chậm
hơn nhưng chi phí như nhau. `atk:read-only-reviewer` chỉ có trên Claude Code khi đã cài `atk`; ở nơi
khác, giới hạn chỉ đọc dựa vào prompt, và báo cáo ghi rõ điều đó.

## Truy vết

| Tiêu chí | Ở đâu |
|-----------|-------|
| AC1 | Bước 4, `references/claims.md`, `scripts/tally.mjs` |
| AC2 | Bước 2 (trong một tài liệu), bước 6 (giữa các tài liệu) |
| AC3 | Bước 2 và 3, `scripts/cite-check.mjs` |
| AC4 | Bước 5 |
| AC5 | Bước 7 |
| AC6 | Bước 8, Bảo mật |
| AC7 | Phạm vi, Harness được hỗ trợ, Lỗi |

## Câu hỏi mở

Không còn câu nào để ngỏ; cả ba đã được trả lời bên dưới.

### Đã trả lời

| Câu hỏi | Câu trả lời | Người trả lời | Ngày | Người chuyển lời |
|----------|--------|-------------|------|------------|
| 1. Có đọc lại một mẫu kết luận `CORRECT` không? | "Có đọc lại mẫu kết luận ĐÚNG" | Lam Ngoc Khuong | 2026-11-03, ngày trả lời | |
| 2. Một lần chạy thử đã đủ để chốt các tín hiệu xếp hạng chưa? | "Có", trả lời cho câu hỏi đặt ra trong phiên: "Có cần chạy pilot thứ hai, trên một tài liệu yêu cầu có nguồn đọc được, để thử phần kiểm mục đích không?", nên sẽ chạy thử lần thứ hai | Lam Ngoc Khuong | 2026-11-03, ngày trả lời | |
| 3. Ước lượng token hiện ở bước 3 lấy con số của lần chạy thử, hay mỗi lần chạy tự đo từ lượt quét chi phí thấp? | "Đồng ý", trả lời cho đề xuất đưa ra trong phiên: lần chạy đầu dùng khoảng của lần chạy thử, bên cạnh là số thư mục code mà mỗi tài liệu trích; mỗi lần kiểm ghi số token đã dùng vào báo cáo; các lần sau lấy khoảng từ những báo cáo trước | Lam Ngoc Khuong | 2026-11-03, ngày trả lời | |

## Pre-review objections

Mỗi vai trò có một agent đọc bản nháp và nêu ý phản biện. Đây là góc nhìn mô phỏng, không phải review và
cũng không phải phê duyệt.

| ID | Vai trò | Mục | Ý phản biện | Trả lời |
|----|------|---------|-----------|--------|
| O1 | TL | Tóm tắt; 5. Kiểm lại | Câu "mọi kết luận sai được đọc lại đều đứng vững" nói quá, vì lần chạy thử chỉ đọc lại 7 trong 29 kết luận sai và không đọc lại kết luận đúng nào; tỉ lệ lấy mẫu vì thế không dựa trên số đo nào | Changed: phần Tóm tắt ghi 7 trong 29 và nói chưa đo được tỉ lệ kết luận bị nhầm; bước 5 gọi một phần mười là tỉ lệ khởi đầu, lần chạy thử thứ hai sẽ đo |
| O2 | TL | 2. Lượt quét chi phí thấp; Bố cục | Nếu chỉ kiểm "tồn tại, dòng nằm trong file" thì trích dẫn cũ mà dòng đó nay đã là nội dung khác vẫn lọt, nên một thư mục đầy trích dẫn đã lệch vẫn được xếp là ổn | Changed: `cite-check.mjs` báo tên được trích có xuất hiện trong vòng ba dòng quanh dòng được trích không, không thấy thì tính là hỏng |
| O3 | TL | Bố cục; 7. Red team; ADR | Bản sao file của `atk` lệch dần mà không có gì kiểm, còn ghi nguồn gốc dạng `plugins/atk/shared/...` thì không qua được phép kiểm trích dẫn của `tests/verify.sh` vì bị tính là trích plugin khác | Changed: ghi nguồn gốc bằng link GitHub; `tests/verify.sh` có thêm phép kiểm so từng bản sao với bản gốc |
| O4 | TL | 3. Người dùng chọn; 5. Kiểm lại | Ước lượng bỏ sót các agent thứ hai của bước 5, mà những tài liệu xếp hạng đầu lại cần nhiều agent này nhất | Changed: mỗi tài liệu một agent thứ hai, không phải mỗi nhận định một agent; ước lượng tính cả hai lần đọc và ghi lần thứ hai là chưa đo |
| O5 | TL | Phát hành; Rollback | Dòng của `atk:help` phát hành theo package `atk`, nên tùy thứ tự phát hành mà nó có thể nêu tên một skill chưa bản phát hành `atkx` nào có; rollback cũng không gỡ được file đã ghi ở dự án đích | Changed: gộp một pull request, merge bản phát hành `atkx` trước, rollback thì đảo thứ tự; nêu rõ các file còn lại ở dự án đích |
| O6 | Góc nhìn bảo mật | 4. Kiểm đầy đủ; 8. Báo cáo | Dòng tài liệu hay dòng code có chứa thông tin xác thực thì khi trích làm bằng chứng, thông tin đó đi theo vào báo cáo, vào phiên và sang agent khác; `atkx` chép danh sách đường dẫn cấm đọc nhưng không chép quy tắc che giá trị | Changed: trích dẫn nào cũng được che trước khi ghi hay chuyển đi, và che lần nữa khi agent trả về; quy tắc che được chép vào `references/safety.md` |
| O7 | Góc nhìn bảo mật | 1. Phạm vi; 2. Lượt quét chi phí thấp | Tài liệu quyết định `cite-check.mjs` mở đường dẫn nào, nên chỉ cần trích `.env:3` hay một đường dẫn ngoài repository là script sẽ đọc hoặc dò những gì quy tắc 9 cấm đọc | Changed: script và agent chỉ đọc trong repository, từ chối đường dẫn trỏ ra ngoài, và bỏ qua các mẫu đường dẫn cấm đọc có sẵn trong script |
| O8 | Góc nhìn bảo mật | 4. Kiểm đầy đủ; Harness được hỗ trợ | Ngoài Claude Code, agent chạy được shell và ghi được file, nên trước một chỉ thị cài sẵn trong tài liệu, giới hạn duy nhất là lời dặn "chỉ được đọc" | Changed: các quy tắc cho agent trong file năng lực host của `atk` được chép vào `references/safety.md` và đi kèm mọi prompt; báo cáo ghi rõ giới hạn đó dựa vào prompt |
| O9 | Góc nhìn bảo mật | 1. Phạm vi; 6. So giữa các tài liệu; Cách gọi | URL ở `--source` và "mọi tài liệu chúng dẫn link tới" khiến một tài liệu có thể bắt agent tải địa chỉ do tác giả tài liệu chọn, và tài liệu có thể nêu issue riêng tư của bất kỳ repository nào người dùng đọc được | Changed: chỉ nhận đường dẫn trên máy và issue của chính repository; link ra ngoài repository chỉ liệt kê, không bao giờ tải; issue lấy về là dữ liệu |
| O10 | Góc nhìn bảo mật | 8. Báo cáo; 4. Kiểm đầy đủ | `--out` có thể trỏ vào chỗ git theo dõi, trái với AC6; thư mục tạm dự phòng không đặt quyền; người phải trả lời có thể bị ghi bằng địa chỉ email; `derived/doc-audit/` là link thì có thể trỏ ra ngoài repository | Changed: `--out` không được trỏ vào chỗ git theo dõi; thư mục dự phòng chỉ người dùng đọc được; người phải trả lời chỉ ghi tên; kiểm tra đường dẫn thật nằm trong repository; nêu tên `.gitignore` đã tạo |

Đã chạy hai agent `atk:read-only-reviewer`: một cho Tech Lead, người review bắt buộc duy nhất của design
này, và một cho góc nhìn bảo mật, vì design đọc tracker và ghi ra tên người cùng các dòng được trích.
Không yêu cầu model cụ thể nào. Không chạy cho vai trò khác, vì design không nêu người review nào là
BrSE/BA, QA hay SRE. Trong mười ý phản biện, không ý nào bị bỏ vì thiếu căn cứ. Ý nào cũng được đối chiếu
với design và, nếu có trích dẫn, với `tests/verify.sh`, `plugins/atk/shared/team-roles.md`,
`plugins/atk/shared/host-capabilities.md` hoặc `plugins/atkx/skills/skill-eval/SKILL.md`.

## ADR

`docs/adr/0012-doc-audit-checks-claims-against-sources.md`

## Người review

- Tech Lead, người duyệt: Lam Ngoc Khuong.
