---
title: Run trace được khởi động bằng một dòng trong workflow của mọi skill, và được giữ ngoài git bằng một file ignore nằm ngay trong thư mục của nó
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-13
updated: 2026-10-14
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-10-14, qua chỉ thị cho agent.

# Run trace được khởi động bằng một dòng trong workflow của mọi skill, và được giữ ngoài git bằng một file ignore nằm ngay trong thư mục của nó

Bản tiếng Việt này để đọc cho tiện. Bản gốc là `docs/records/design/261013-2358-run-trace-reached-from-the-workflow.md`;
chỗ nào hai bản khác nhau thì theo bản tiếng Anh.

Bản này thay cho `docs/records/design/261011-1626-run-trace.md`. Mọi quyết định của thiết kế cũ vẫn còn
hiệu lực, trừ hai điểm được đổi ở đây và liệt kê trong mục Những gì thay đổi: cách làm cho lần chạy ghi
trace, và cách giữ trace ngoài git. Những phần khác xin đọc ở thiết kế cũ; bản này chỉ nhắc lại phần liên
quan đến hai thay đổi đó.

## Tóm tắt

Thiết kế đã duyệt chỉ đặt nghĩa vụ để lại run trace ở quy tắc 10 của `plugins/atk/shared/team-roles.md`, vì
cho rằng skill nào cũng đọc file đó. Phase 1 của `plans/261012-0052-run-trace/` có bước 5 để kiểm tra đúng
giả định này, và kết quả là nó sai: chạy `/atk:help` hai lần trên hai model, cả hai lần skill đều đọc
`SKILL.md` của mình, không hề mở `team-roles.md` và không ghi trace nào.

Vì vậy có hai thay đổi, đều đã thử trong một dự án nháp trước khi viết vào đây:

- **Mỗi `SKILL.md` có thêm một dòng riêng** ở đầu `## Workflow`, ngay dưới dòng override mà skill nào cũng
  có sẵn. Dòng này bảo lần chạy tạo trace ở đúng đường dẫn, rồi làm theo `shared/run-trace.md` trước khi
  tạo file, ở từng bước và lúc kết thúc. Có dòng đó thì cả ba lần chạy đều đọc `run-trace.md` và làm theo.
- **Trace được giữ ngoài git bằng `<docs root>/derived/traces/.gitignore` chứa `*`**, không phải bằng một
  dòng trong `.git/info/exclude`. Claude Code coi file exclude là file nhạy cảm và không cho lần chạy
  headless ghi vào. Giữ cách cũ thì chính những lần chạy không ai theo dõi, lý do tính năng này ra đời, lại
  không có trace nào.

Quy tắc 10 vẫn ở chỗ cũ: vừa là nghĩa vụ, vừa là điều thứ mười mà override không được bỏ.

## Yêu cầu

Vẫn là AC1 đến AC6 của thiết kế cũ. Bản sửa này giải quyết hai trong số đó:

| # | Tiêu chí | Vì sao phải mở lại |
|---|-----------|-----------------|
| AC1 | Mỗi lần chạy skill để lại dữ liệu, về sau dùng được để cải thiện quy trình và skill | Hai lần chạy không để lại gì |
| AC2 | Dùng được cho cả lần chạy không ai theo dõi: subagent và CLI của agent khác, trước hết là `atk:orchestrate` | Lần chạy headless không ghi được `.git/info/exclude`, nên không bao giờ qua được bước kiểm tra |

## Hiện trạng

- **Quy tắc 10 đã có trên nhánh, nhưng không được đọc.** Nó nằm ở `plugins/atk/shared/team-roles.md:122-129`
  trên `feat/run-trace`. Skill nào cũng dẫn file này trong `## Roles` bằng câu "See `shared/team-roles.md`",
  kể cả `plugins/atk/skills/help/SKILL.md:47`, nhưng không có chỗ nào bảo agent mở file ra.
- **Nhắc thẳng trong skill thì agent cũng không coi là chỉ thị.** Bước 4 của plan đã sửa
  `plugins/atk/skills/help/SKILL.md:24-25`, ghi rằng skill này "writes nothing but its run trace, per
  rule 10 of `shared/team-roles.md`". Những lần chạy sau đó có đọc file này mà vẫn không ghi trace.
- **Riêng một dòng có trong mọi workflow thì được làm theo.** Cả 24 file `SKILL.md` đều mở đầu
  `## Workflow` bằng câu "Before step 1, read `.atk/overrides/<skill>.md` when it exists, per rule 7 of
  `shared/team-roles.md`." (`plugins/atk/skills/help/SKILL.md:64`). Lần chạy nào dưới đây cũng báo không có
  override, tức là lần nào dòng đó cũng được thực hiện.
- **Cách ignore đã duyệt phải ghi vào bên trong thư mục git.** `plugins/atk/shared/run-trace.md` trên nhánh,
  mục "Where it lives", làm theo dòng exclude của progress log
  (`plugins/atk/shared/artifact-paths.md:325-333`).
- **Độ dài `SKILL.md`.** `plugins/atk/skills/review/SKILL.md` và `plugins/atk/skills/verify/SKILL.md` đang ở
  299 dòng, trong khi giới hạn là 300 (`CONV-006`). Muốn thêm hai dòng thì mỗi file phải bớt hai dòng ở chỗ
  khác.

## Những gì đã chạy

Tất cả đều chạy trong một repository git nháp chỉ có một commit, bằng `claude -p "/atk:help"`, nạp thư mục
plugin qua `--plugin-dir` và tắt `atk@atk` đã cài. Plugin được nạp là bản đang làm trên nhánh, phiên bản
0.1.8 theo chính phiên đó báo, hoặc một bản sao trong thư mục nháp với đúng một thay đổi ghi trong bảng. Chi
phí là con số do phiên tự báo.

| # | Model | Plugin | Kết quả | Chi phí |
|---|-------|--------|--------|------|
| R1 | sonnet | nhánh nguyên trạng: có quy tắc 10, và `help/SKILL.md:24` nhắc tới quy tắc này | Không có trace, cũng không có dòng nào nói lý do. `team-roles.md` không hề được mở | $0.29 |
| R2 | opus-5-5 | như trên | Như R1 | $0.64 |
| R3 | sonnet | nối thêm vào dòng override: "and open this run's trace per `shared/run-trace.md`" | Có kiểm tra override; `run-trace.md` không hề được mở; không có trace | $0.34 |
| R4 | sonnet | một dòng riêng nêu đường dẫn trace và ba thời điểm | Mở `run-trace.md` và `team-roles.md`; một hook trên máy này chặn lần ghi exclude; không ghi trace và nói rõ trong một dòng, đúng như file yêu cầu | $0.44 |
| R5 | sonnet | như R4, tắt hook đó trong lúc chạy | Làm theo file; Claude Code không cho sửa `.git/info/exclude` vì là file nhạy cảm; không ghi trace và nói rõ | $0.31 |
| R6 | sonnet | như R4, dùng file ignore của thiết kế này thay cho dòng exclude | Ghi được file ignore và một trace 8 dòng, 520 byte; `git status` không liệt kê gì; thông điệp kết thúc nêu cả hai file | $0.36 |

Trace do R6 ghi:

```
skill: help | kit: unknown | harness: claude-code | way: session | flags: (none)
subject: state | branch: main | start: d76e7cc | profile: absent | override: none
23:57 step 1 pick the mode: ran, state (no argument)
23:58 step 2 read the kit: ran, 25 skills read from skills/*/SKILL.md
23:58 step 3 read the project: ran, no .atk, docs, plans; tree clean; no tags; no pull request source checked
23:59 step 4 match: ran, row 19 holds (no conventions recorded)
23:59 step 5 answer: ran
end: no artifact: help writes none
```

Trace này sai ba chỗ, nhưng không chỗ nào khiến phải đổi cách tiếp cận: `kit: unknown` dù ngay cạnh skill có
manifest, "25 skills" trong khi thực tế là 24, và `way: session` cho một lần chạy headless do agent khác
khởi động. Cả ba được xử lý trong file quy định khuôn dạng, ở mục Những gì thay đổi.

Mỗi biến thể chỉ chạy một lần, nên kết quả cho thấy xu hướng chứ không phải tỉ lệ. Trước khi phát hành, bước
5 của phase 1 trong plan vẫn phải chạy ba skill dài ngắn khác nhau, và chạy `atk:help` trên Codex.

## Tiêu chí quyết định

1. **Lần chạy không ai theo dõi cũng ghi được trace** (AC1, AC2), căn cứ vào bằng chứng ở trên chứ không vào
   lập luận.
2. **Không bao giờ được stage** (AC5), kể cả khi `.gitignore` của dự án phủ định `docs/derived/`.
3. **Hợp với kit**: không đặt quy tắc trong hook, giữ tầng DRY, giữ giới hạn 300 dòng.
4. **Chi phí**: số dòng thêm vào 24 skill, và những gì lần chạy nào cũng phải đọc.

## Các phương án: làm sao để lần chạy ghi trace

### A. Chỉ có quy tắc 10 (thiết kế cũ)

- Có ghi trace: **không**, R1 và R2.
- Hợp với kit: gọn nhất; không phải sửa `SKILL.md` nào.

### B. Nhắc ngay trong phần văn của skill

- Có ghi trace: **không**. Khi chạy R1 và R2, `help/SKILL.md:24` đã nhắc tới quy tắc 10 rồi.

### C. Nối thêm vào dòng override để trỏ tới file trace

- Có ghi trace: **không**, R3. Nửa câu nêu một đường dẫn cụ thể cần kiểm tra thì được làm; nửa câu bảo mở
  thêm file khác thì không.
- Hợp với kit: không thêm dòng mới nào vào `SKILL.md`.

### D. Một dòng riêng trong mọi workflow, nêu đường dẫn và ba thời điểm (được chọn)

- Có ghi trace: **có**, từ R4 đến R6. Lần nào cũng mở `run-trace.md` và làm đúng theo file, kể cả khi phải
  từ chối ghi.
- Hợp với kit: mỗi `SKILL.md` thêm hai dòng, cả kit là 48 dòng; quy trình vẫn nằm ở `shared/run-trace.md` nên
  không lặp lại gì. `review` và `verify` phải tìm chỗ bớt hai dòng.

### E. Hook ghi hoặc khởi động trace

- Có ghi trace: **không**, trong những trường hợp quan trọng. Hook `PreToolUse` với matcher `Skill` chỉ chạy
  khi model gọi công cụ Skill, không chạy khi người dùng tự gõ lệnh, và Cursor không có sự kiện tương ứng.
  Cách này còn khiến một hành vi chỉ chạy được nhờ hook, điều `CLAUDE.md` cấm.

### F. Viết nguyên quy trình vào mọi `SKILL.md`

- Có ghi trace: có lẽ được, chưa thử.
- Hợp với kit: **không đạt**. Một quy trình mà có tới hai mươi bốn bản sao, trong khi hai skill đã sát giới
  hạn.

| Tiêu chí | A | B | C | D | E | F |
|-----------|---|---|---|---|---|---|
| 1. Có ghi trace | không | không | không | có, 3 trên 3 | không, với lệnh gõ tay | chưa thử |
| 3. Hợp với kit | có | có | có | có, 48 dòng | phá quy tắc về hook | 24 bản sao |
| 4. Chi phí | không có | không có | không có | 2 dòng mỗi skill | nhỏ | lớn |

## Các phương án: giữ trace ngoài git bằng cách nào

### A. Một dòng trong file exclude cục bộ (thiết kế cũ)

- Không bao giờ được stage: đạt, nhưng một dòng phủ định trong `.gitignore` của dự án sẽ thắng dòng này, vì
  thế mới cần bước kiểm tra.
- Lần chạy không ai theo dõi ghi được trace: **không**, R5. Claude Code phải hỏi trước khi sửa
  `.git/info/exclude`, mà chạy headless thì không có ai trả lời. Vì vậy subagent hay lần chạy trong pane lần
  nào cũng trượt bước kiểm tra, cho tới khi có một lần chạy tương tác ghi dòng này vào bản clone đó.

### B. `.gitignore` chứa `*` bên trong `<docs root>/derived/traces/` (được chọn)

- Không bao giờ được stage: đạt, và chắc hơn A. Mẫu trong `.gitignore` ở thư mục sâu hơn được ưu tiên hơn mẫu
  ở thư mục phía trên, nên `!docs/derived/**` trong `.gitignore` ở gốc dự án không ảnh hưởng tới trace. `*`
  khớp luôn cả file ignore, nên file này cũng không bao giờ được stage. Đã kiểm tra trong một repository nháp
  ngày 2026-10-13: khi có dòng phủ định đó, `git check-ignore -q` vẫn đạt với cả trace lẫn file ignore, và
  `git add .` không stage file nào. `git add -f` thì vẫn stage được trace, giống như ở A.
- Có ghi trace: có, R6. File ignore nằm trong working tree, và ghi file này không đòi quyền nào mà lần chạy
  headless không có.
- Chi phí: working tree của người dùng có thêm một file mà git không hiển thị, còn A thì ghi một dòng vào thư
  mục git của bản clone.

### C. Để trace ngoài repository, trong thư mục trạng thái của người dùng

- Không bao giờ được stage: đương nhiên.
- Hợp với kit: **không đạt**. `atk:tailor --feedback --runs` đọc các lần chạy của một dự án ngay trong dự án
  đó. Để trace theo người dùng thay vì theo dự án thì các dự án lẫn vào nhau, bản clone của đồng đội cũng
  không có, mà chẳng được lợi gì.

## Cách tiếp cận được chọn

### Dòng trong workflow

Trong mọi `SKILL.md`, ngay dưới dòng override ở đầu `## Workflow`:

```
Then, before anything else, create this run's trace, `<docs root>/derived/traces/<skill>/<run-id>.md`:
read `shared/run-trace.md` and do what it says before the file, at each step, and at the close.
```

trong đó `<skill>` được viết thẳng thành tên thư mục, giống như dòng override nêu tên file của skill. Điều kiện
`Run trace: off` vẫn nằm trong `shared/run-trace.md`, nên `SKILL.md` của skill `Not needed` không phải nhắc tới
profile. Đây đúng là câu chữ đã dùng ở R4 đến R6; sửa câu chữ là không còn đúng thứ đã thử nữa.

Quy tắc 10 của `team-roles.md` vẫn là nghĩa vụ, và vẫn nằm trong danh sách những điều override không được bỏ.
Nay quy tắc này ghi thêm rằng workflow của skill nào cũng mở trace, để người đọc biết nó được thực hiện ở đâu.
Skill mới phải có dòng này ngay từ commit đầu tiên; `CLAUDE.md` thêm điều đó vào những gì một skill mới phải
theo.

### File ignore

`shared/run-trace.md`, mục "Where it lives", thay dòng exclude bằng file ignore:

- Trước bước đầu tiên, lần chạy bảo đảm có `<docs root>/derived/traces/.gitignore` và trong đó có dòng `*`.
  Thiếu thư mục hay file thì tạo, có sẵn rồi thì để nguyên.
- `git check-ignore -q <trace path>` vẫn bắt buộc. Nay nó chỉ không đạt khi docs root không thuộc repository
  git nào; khi đó lần chạy không ghi trace và nói rõ trong một dòng, như trước.
- Nếu lần chạy tạo ra file ignore thì thông điệp kết thúc nêu tên file.
- Việc dọn trace cũ và `atk:tailor --runs` vẫn chỉ động tới những trace mà bước kiểm tra xác nhận là đã bị
  ignore.

Progress log vẫn dùng dòng exclude; nó nằm ngoài thiết kế này. Khi `atk:fix`, `atk:verify` hay `atk:implement`
chạy headless, progress log cũng gặp đúng vấn đề này. Ghi lại ở đây cho người phụ trách file đó, chưa sửa.

### Các mục quy định

| Mục | Trả lời |
|---------|--------|
| Mô hình dữ liệu và migration | N/A. Không có kho dữ liệu. Bản clone nào đã có dòng exclude từ một bản build của nhánh thì vẫn giữ dòng đó; dòng này ignore cùng thư mục và phải xóa bằng tay |
| Contract của API | N/A. Không đổi so với thiết kế cũ |
| Lỗi và trường hợp biên | File ignore đã có nhưng nội dung khác: để nguyên, bước kiểm tra quyết định. Không phải repository git: không có trace, in một dòng. Harness không cho ghi file ignore: bước kiểm tra không đạt, không có trace, in một dòng |
| Tương thích ngược | Kết quả của các skill không đổi. Chỉ thêm một dòng ở đầu mỗi workflow |
| Phát hành | Không đổi: một bản patch `feat:` gồm cả hai phase của plan |
| Rollback | Revert pull request duy nhất của plan. File ignore và trace còn lại trong working tree được git bỏ qua, xóa thư mục là hết |
| Khả năng quan sát | Chính là trace |
| Bảo mật và quyền | AC5 được bảo đảm chắc hơn thiết kế cũ, vì dòng phủ định ở gốc không còn ảnh hưởng tới trace. Không ghi gì vào thư mục git |
| Hiệu năng | R6: 8 dòng, 520 byte, khoảng 130 token nếu tính 4 byte một token. Lần chạy nào có trace còn phải đọc `shared/run-trace.md`, 8,869 byte trên nhánh, khoảng 2,200 token theo cùng cách tính, và R4 đến R6 đọc thêm cả `team-roles.md`, 10,562 byte. Sẽ đo kỹ ở bước 5 của phase 1, trên ba skill và Codex |

## Những gì thay đổi

So với thiết kế cũ và với nhánh `feat/run-trace` hiện tại:

- **Cả 24 file `plugins/atk/skills/<name>/SKILL.md`:** thêm chỉ dẫn hai dòng vào workflow. `review` và `verify`
  mỗi file phải bớt hai dòng để vẫn dưới 300.
- **`plugins/atk/shared/run-trace.md`:** file ignore thay cho dòng exclude. Từ kết quả R6, thêm hai điều: `kit`
  phải đọc từ `../../.claude-plugin/plugin.json` tính từ `SKILL.md` trước khi ghi `unknown`; và lần chạy nhận
  việc mà trong hội thoại không có người nào thì không phải là `session`.
- **`plugins/atk/shared/team-roles.md`, quy tắc 10:** ghi rõ quy tắc được thực hiện ở dòng workflow.
- **`CLAUDE.md`:** phần thứ tự các mục của `SKILL.md` nêu dòng workflow cạnh dòng override để skill mới làm
  theo; hàng và đoạn văn về `run-trace.md` trong phần `shared/` ghi rõ lần chạy được dẫn tới file này bằng cách
  nào.
- **Plan** `plans/261012-0052-run-trace/` nhận các thay đổi này như một bản sửa của phase 1, trước khi chạy lại
  bước 5.

## Truy vết

| Tiêu chí | Đáp ứng bằng |
|-----------|--------|
| AC1 | Dòng trong workflow, R6 |
| AC2 | Dòng trong workflow, và file ignore mà lần chạy headless ghi được, R6. Lần chạy bằng subagent, Codex và orchestrate thì theo plan |
| AC3 đến AC6 | Không đổi so với thiết kế cũ; AC5 chắc hơn nhờ file ignore |

## Quyết định đã ghi nhận

Đây là đề xuất, từng điều đều chờ người duyệt:

- Trace được khởi động bằng một dòng trong mọi `SKILL.md`, không chỉ dựa vào quy tắc 10.
- Trace được giữ ngoài git bằng file ignore trong chính thư mục của nó, không bằng file exclude cục bộ.

## Câu hỏi mở

Không có.

## Người review

- Tech Lead: Lam Ngoc Khuong, người duyệt. `.atk/profile.md` không ghi BrSE hay SRE nào cho repository này.

ADR: `docs/adr/0005-run-trace-started-from-the-workflow.md`, thay cho
`docs/adr/0004-every-skill-leaves-a-run-trace.md`.
