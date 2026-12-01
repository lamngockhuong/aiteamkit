---
title: Bằng chứng runtime trước và sau cho atk:fix, atk:verify và atk:run-cases
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-30
updated: 2026-12-01
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-11-30, bằng chỉ thị cho agent.
Sửa ngày 2026-12-01 theo chỉ thị của Lam Ngoc Khuong, vì tính năng chưa được release: AC6, AC7, các
điểm rẽ 1, 4 và 6.

# Bằng chứng runtime trước và sau cho atk:fix, atk:verify và atk:run-cases

## Tóm tắt

Một lần chạy `atk:fix` trên dự án của khách đã sửa bốn lỗi log của một API. Mỗi lỗi được chứng minh
bằng một test đỏ trên code cũ và xanh trên code mới. Reviewer kỹ thuật thấy đủ. Người yêu cầu thì
không: đọc báo cáo xong, họ vẫn không thấy server in ra gì trước khi sửa và in ra gì bây giờ, và họ
hỏi đúng điều đó. Hiện kit không có bước nào tạo ra cặp bằng chứng này. `atk:fix` nhận test đỏ làm
bằng chứng "trước", còn `atk:verify` chỉ chạy code đang có.

Design này thêm cặp bằng chứng đó qua ba đợt. Đợt 1 chỉ sửa văn bản. Một file shared mới,
`shared/before-after-evidence.md`, quy định cách chọn và trình bày cặp trước/sau, và output nguyên
văn luôn đi kèm mọi bản tóm tắt. Báo cáo fix có thêm mục bắt buộc `Before and after`. Bước 1 của
`atk:fix` lưu sẵn một mẫu runtime của code gốc khi triệu chứng là output runtime. Khi vòng review
sạch, skill hỏi trong chat có chạy `atk:verify` không, và chọn sẵn `--baseline` cho triệu chứng
runtime. Đợt 2 thêm `atk:verify --baseline <ref>`: chạy cùng bộ case trên một worktree tạm ở `<ref>`,
rồi trên working tree, lần lượt từng bản, kèm hai dòng profile mà chế độ này cần. Đợt 3 quay video và
Playwright trace khi lỗi hiện trên màn hình: `atk:verify` quay cả hai bản, còn `atk:run-cases` quay
trạng thái hiện tại trên môi trường đã deploy. Lam Ngoc Khuong duyệt, với vai trò Tech Lead.

## Yêu cầu

Nguồn là báo cáo phân tích `plans/reports/analysis-261130-0757-before-after-runtime-evidence.md`
(chỉ có trên máy, không commit), cùng mười một quyết định Lam Ngoc Khuong ghi ở mục 6 của báo cáo
ngày 2026-11-30. Viết lại thành các tiêu chí design phải đáp ứng:

- **AC1.** Báo cáo fix nào cũng có mục `Before and after`. Mỗi hành vi được sửa có input, output trên
  code gốc và output trên bản sửa, đặt cạnh nhau và cùng một dạng, với output nguyên văn ở dưới bảng.
  Hàng nào không lấy được output runtime thì ghi lý do. Lỗi build hoặc lỗi kiểu dùng output của
  compiler làm cặp bằng chứng.
- **AC2.** Khi vòng review của `atk:fix` sạch, lời đề nghị chạy `atk:verify` là một câu hỏi trong
  chat. Với lỗi có triệu chứng runtime, câu hỏi chọn sẵn `--baseline`. Không có gì chạy khi người
  dùng chưa đồng ý, và câu trả lời từ chối được ghi lại.
- **AC3.** Ở bước 1, `atk:fix` lưu một mẫu runtime của code gốc khi triệu chứng là dòng log,
  response hoặc màn hình.
- **AC4.** `atk:verify --baseline <ref>` chạy cùng bộ case trên `<ref>` và trên working tree, lần
  lượt từng bản, không bao giờ checkout đè lên working tree của người dùng. Báo cáo ghi từng cặp, và
  tách case chứng minh được bản sửa (sai trên baseline, đúng bây giờ) khỏi case đúng ở cả hai bản.
- **AC5.** Skill tự đề xuất định dạng bằng chứng theo nơi lỗi lộ ra, kèm lý do. Văn bản luôn có.
  Người dùng có thể chọn văn bản, video hoặc cả hai. Không có flag.
- **AC6.** File video và trace được lưu ở đường dẫn git bỏ qua, kiểm bằng `git check-ignore -q` trước
  khi ghi và xét theo mã thoát, vì với một mẫu phủ định `-v` vẫn thoát 0 dù đường dẫn không bị
  bỏ qua. Báo cáo dẫn đường dẫn đó. Chỉ đính lên pull request hoặc issue khi người dùng yêu cầu.
- **AC7.** `atk:run-cases` quay video và trace trạng thái hiện tại trên môi trường DEV hoặc staging
  đã deploy. Trace và file trạng thái đăng nhập chỉ được giữ khi người khởi động run đồng ý, sau một
  câu hỏi nói rõ chúng chứa session cookie và cả mật khẩu cổng HTTP Basic nếu có; không đồng ý thì
  chỉ giữ video.
- **AC8.** Phần Verify của profile có hai dòng tuỳ chọn: các file cấu hình bị gitignore mà lệnh
  start cần, và cấu hình log dùng cho bằng chứng. Thiếu hai dòng này thì skill hỏi một lần, ở đầu run.
- **AC9.** Quay trên local hoặc develop không cần hỏi thêm. Trên môi trường khác, skill hỏi trước
  dữ liệu ở đó có phải dữ liệu thật không và có được quay không.

## Hiện trạng

**`atk:fix` nhận test đỏ làm bằng chứng "trước".** Bước 5 của phần điều tra chấp nhận đúng một trong
ba dạng: test đỏ, tái hiện trực tiếp, hoặc các dòng gây lỗi kèm phép kiểm chứng
(`plugins/atk/skills/fix/references/investigate.md:77-85`). Bước 0 chép nguyên văn lỗi và gọi đó là
mốc mà bước kiểm chứng cuối cùng sẽ so lại (`:12-22`), nhưng không có gì yêu cầu bản
baseline đó phải là output runtime. Báo cáo giữ bằng chứng "trước" ở mục 3, Evidence
(`plugins/atk/skills/fix/references/report-template.md:89-99`), còn bằng chứng "sau" ở mục 6,
Verified, là lần chạy lại bản tái hiện cho thấy lỗi không còn (`:146-153`). Hai nửa nằm cách nhau hai
mục và thường ở hai dạng khác nhau. Ở lần chạy nói trên, một bên là lỗi của vitest, bên kia là dòng
`479 passed`.

**Lời đề nghị chạy `atk:verify` dễ bị bỏ qua.** `plugins/atk/skills/fix/SKILL.md:211-213` dẫn sang
`plugins/atk/shared/review-fix-loop.md:220-232`, nơi gọi bước chuyển này là một lời đề
nghị chứ không phải một bước tự động. Definition of done chỉ yêu cầu báo cáo ghi `atk:verify` đã được đề nghị và đã chạy
hay chưa (`plugins/atk/skills/fix/SKILL.md:290`). Lần chạy nói trên ghi `not offered` kèm lý do và
không hỏi ai. Người dùng chỉ biết khi tự hỏi.

**`atk:verify` không có khái niệm baseline.** Phần Scope của nó giao việc chứng minh nguyên nhân của
lỗi cho `atk:fix` (`plugins/atk/skills/verify/SKILL.md:30`). Nó khởi động ứng dụng từ working
tree (`plugins/atk/skills/verify/references/runtime-checks.md:147-180`), ghi toàn bộ log từ trước khi
khởi động (`:212-219`), và báo cáo mỗi case theo Sent, Received, Asserted, Result
(`plugins/atk/skills/verify/references/report-template.md:80-92`). Phần lớn những gì một lần chạy
baseline cần đã có sẵn: kiểm kê, ghi lại và dọn dẹp có xác nhận trong `## Process management`
(`plugins/atk/skills/verify/SKILL.md:203-243`), và bước so data store với các migration của nhánh,
bước này dừng và hỏi mỗi khi có chỗ lệch
(`plugins/atk/skills/verify/references/runtime-checks.md:15-40`).

**Màn hình chỉ có ảnh chụp làm bằng chứng.** `atk:verify` giữ ảnh chụp cạnh record đã commit
(`plugins/atk/skills/verify/references/ui-checks.md:88-100`, đường dẫn ở
`plugins/atk/shared/artifact-paths.md:154`). `atk:run-cases` chụp màn hình đúng lúc case fail, giữ
ảnh dưới `docs/derived/run-cases/<run-id>/evidence/` cho tới khi người dùng xác nhận, rồi mới chuyển
ảnh sang cạnh record (`plugins/atk/skills/run-cases/references/execution.md:203-225`). Không file nào
dưới `plugins/` nhắc tới video, Playwright trace hay quay màn hình. Cả hai skill điều khiển trình
duyệt qua trình duyệt tự động của harness (`plugins/atk/shared/host-capabilities.md:117-141`), mà
trên từng máy, công cụ đó có thể quay được video hoặc không.

**Profile biết cách khởi động app, nhưng không biết app cần những file nào bị git bỏ qua.** Phần
Verify giữ lệnh start, tín hiệu sẵn sàng, log, side effect, `Prepare`, các store dùng chung, lệnh dọn
dẹp và bước kiểm tra chỉ chạy local (`plugins/atk/shared/project-profile.md:191`). Một worktree ở
commit khác không có file bị gitignore nào mà lệnh start đọc, ví dụ `apps/api/.env.local`. Ở lần chạy
nói trên, thiếu file này làm phát sinh hai lần xin quyền ngay giữa run.

**Vì sao cách làm hiển nhiên không dùng được.** Cách hiển nhiên là checkout commit cũ, chạy, rồi
checkout lại bản sửa. Làm vậy sẽ ghi đè working tree của người dùng, điều `atk:verify` cam kết không
bao giờ làm (`plugins/atk/skills/verify/SKILL.md:96-97`: một tree không ở head của pull request thì
chỉ được hỏi, không bao giờ bị checkout).

**Một lần chạy bằng tay cho thấy cách này làm được.** Ngày 2026-11-30, cặp bằng chứng được tạo bằng
tay cho bốn lỗi trên, theo đúng đợt 2 của design này: một worktree ở commit gốc, build, khởi động, gửi
bảy request, rồi làm lại y hệt trên bản sửa. Mỗi bản mất dưới hai phút thời gian máy. Mười lăm bài học
ở mục 5b của báo cáo phân tích là yêu cầu cho các điểm rẽ 2 đến 4 dưới đây.

## Tiêu chí quyết định

1. **Người đọc thấy chính output của server**, nguyên văn, không phải lời agent mô tả lại.
2. **Không nhân đôi cơ chế.** Khởi động, kiểm kê, dọn dẹp và bước kiểm tra chỉ chạy local chỉ có một
   bản.
3. **Lần chạy baseline không bao giờ đụng vào working tree** hay dữ liệu dùng chung của người dùng.
4. **Chi phí cho người dùng.** Câu hỏi được hỏi một lần, ở đầu run. Không có gì chạy dựa trên một sự
   đồng ý được giả định.
5. **Công sức và khả năng hoàn tác** của thay đổi đối với kit.

## Các phương án

### Phương án A: một skill mới, `atk:evidence` (lựa chọn mặc định)

Một skill riêng nhận một bản sửa, build cả hai commit, chạy bản tái hiện trên mỗi commit, rồi viết
record trước/sau. Nó dễ thấy trong menu `/`, và `fix` với `verify` giữ nguyên.

Phương án này thua ở tiêu chí 2. Nó cần mọi quy tắc trong `## Process management` của `atk:verify`,
bước kiểm tra chỉ chạy local, bước kiểm tra data store và các quy tắc về thiết bị, hoặc chép lại,
hoặc trích dẫn, và hai bản sẽ lệch nhau dần. Nó không có người duyệt riêng, cũng không có artifact
nào mà nhóm chưa có. Đó chính là tiêu chí mà `spec` đạt còn `simplify` thì không. Nó còn phải sửa đủ
mười hai nhóm file của `CONV-001`.

### Phương án B: `atk:fix` tự chạy baseline

Bước 1 của `atk:fix` đã tái hiện lỗi. Cho bước 4 khởi động ứng dụng trên cả hai commit rồi so sánh.
`atk:verify` không cần thêm flag.

Phương án này thua ở tiêu chí 2 và 4. Hiện `atk:fix` không khởi động process chạy lâu nào, nên
`## Process management` sẽ phải chuyển sang đó. Người muốn có cặp bằng chứng cho một thay đổi không
phải bản sửa lỗi, ví dụ một thay đổi hành vi từ `atk:implement`, sẽ không có cách nào lấy được.

### Phương án C: `atk:verify --baseline`, một file quy tắc shared, và báo cáo fix là nơi đọc kết quả (được chọn)

Quy tắc về cặp bằng chứng và cách trình bày nằm ở `shared/before-after-evidence.md`, được `atk:fix`,
`atk:verify` và `atk:run-cases` cùng đọc. Chạy baseline là một chế độ của `atk:verify`, skill vốn đã
phụ trách khởi động, kiểm kê và dọn dẹp. `atk:fix` lưu mẫu runtime ở bước 1 và hỏi có chạy verify
không khi vòng review sạch.

### Chấm điểm

| Tiêu chí | A: skill mới | B: trong `fix` | C: `verify --baseline` |
|----------|--------------|----------------|------------------------|
| 1. Output của chính server | có | có | có |
| 2. Không nhân đôi cơ chế | không, chép quy tắc process | không, chuyển chúng đi | có |
| 3. Working tree không bị đụng | có, dùng worktree | có, dùng worktree | có, dùng worktree |
| 4. Hỏi một lần, không giả định đồng ý | có | kém hơn: `fix` không kiểm kê ở đầu run | có |
| 5. Công sức và khả năng hoàn tác | cao, mười hai nhóm file | vừa, nhưng khó hoàn tác | vừa, mỗi đợt hoàn tác riêng được |

## Cách tiếp cận được chọn: Phương án C

### Bố cục

```
plugins/atk/shared/before-after-evidence.md           mới; quy tắc chung cho mọi nơi đọc
plugins/atk/skills/fix/references/report-template.md   mục 6c, Before and after
plugins/atk/skills/fix/references/investigate.md       bước 0 lưu mẫu runtime
plugins/atk/skills/fix/SKILL.md                        bước 1, 4 và 6, definition of done
plugins/atk/shared/review-fix-loop.md                  When the loop comes out clean
plugins/atk/skills/verify/SKILL.md                     --baseline, invocation, dòng trỏ trong workflow
plugins/atk/skills/verify/references/baseline-run.md   mới; hai lần chạy
plugins/atk/skills/verify/references/report-template.md  các case theo cặp
plugins/atk/skills/verify/references/ui-checks.md      đợt 3: video và trace
plugins/atk/skills/run-cases/references/execution.md   đợt 3: video và trace của case fail
plugins/atk/shared/project-profile.md                  đợt 2: hai dòng Verify tuỳ chọn
plugins/atk/skills/init/references/                    đợt 2: hỏi hai dòng đó
```

`SKILL.md` của `fix` và `verify` đang dài 299 và 297 dòng. Từ pull request #230, giới hạn là 500
dòng, nên mỗi file được thêm vài dòng trỏ cần thiết. Mọi quy trình chi tiết đặt trong reference.

### Điểm rẽ 1: `shared/before-after-evidence.md` chứa gì (đợt 1)

Ba nơi đọc cần cùng một câu trả lời, nên file nằm trong `shared/` theo quy tắc DRY của `CLAUDE.md`.

- **Cặp bằng chứng.** Mỗi hành vi được sửa là một hàng: input (request, lệnh, thao tác), output trên
  code gốc, output trên bản sửa, cùng một dạng. Trên là bảng tóm tắt, dưới là output nguyên văn của
  từng case, "trước" rồi "sau" trong cùng một khối code. Chỉ được bỏ những field không liên quan tới
  case và rút ngắn chuỗi quá dài, và khối code phải ghi đã bỏ gì. Mọi bản tóm tắt cặp bằng chứng, kể
  cả bản trong chat, đều kèm ít nhất một cặp nguyên văn, vì ở lần chạy nói trên, mỗi lần kể lại đều
  mất một chi tiết (bài học 14).
- **Chọn định dạng.** Skill đề xuất định dạng theo nơi lỗi lộ ra và nói lý do. Người dùng có thể đổi
  sang văn bản, video, hoặc cả hai:

  | Lỗi lộ ra ở | Đề xuất | Lý do |
  |-------------|---------|-------|
  | Một chuỗi thao tác trên UI web | văn bản, video và `trace.zip` | tả bằng văn bản rất dài; trace có DOM, network và console theo từng bước |
  | Màn hình app trên thiết bị | văn bản và bản quay màn hình | các quy tắc thiết bị của `atk:verify` đã áp dụng sẵn |
  | Log, response API, header | văn bản: các dòng đặt cạnh nhau | video quay terminal không tìm kiếm được |
  | Dữ liệu, side effect | văn bản: câu query và kết quả | bằng chứng là dữ liệu |

  Văn bản luôn có: các bước, dữ liệu test, kết quả mong đợi và kết quả thực tế, đủ để QA tự chạy lại
  case mà không cần xem video.
- **Case đối chứng.** Có ít nhất một case cho kết quả giống nhau ở hai bản và đúng là phải giống
  (bài học 5), để bảng chứng minh được "đúng" chứ không chỉ "khác đi". Status code cũng được so
  (bài học 7).
- **Hàng không chạy được** ghi rõ như vậy kèm lý do (bài học 8), ví dụ một nhánh code mà stack local
  không kích hoạt được.
- **Dữ liệu.** Case dùng giá trị tổng hợp (`a@example.com`). Output đi qua `shared/secret-scan.md` ở
  chế độ `mask` trước khi được ghi vào bất cứ chỗ nào có người đọc.
- **Nơi lưu media.** Bất kỳ đường dẫn nào git bỏ qua, mặc định là
  `docs/derived/<skill>/<run-id>/media/`, xác nhận bằng `git check-ignore -q` trên đúng đường dẫn đó
  trước khi ghi và xét theo mã thoát, vì với một mẫu phủ định `-v` vẫn thoát 0 dù đường dẫn không
  bị bỏ qua, như phần Persistence trong `shared/artifact-paths.md` đã làm cho báo cáo. Báo cáo dẫn
  đường dẫn. Đăng media lên pull request hay issue là vượt qua ranh giới đồng ý của
  `shared/finalize-steps.md`.
- **Quay video và dữ liệu thật.** Trên stack local hoặc develop, quay không cần hỏi thêm. Trên môi
  trường khác, skill hỏi trước dữ liệu ở đó có phải dữ liệu thật không và có được quay không.
- **Giữ lại bằng chứng.** Khi run kết thúc, các dòng mà báo cáo cần được chép vào báo cáo, sau khi đã
  mask. Script case và script trích log được giữ cạnh media, cùng đường dẫn bị bỏ qua, để QA chạy lại
  được (bài học 15).

### Điểm rẽ 2: báo cáo fix và bước 1 của `atk:fix` (đợt 1)

- Thêm mục `## 6c. Before and after` vào `plugins/atk/skills/fix/references/report-template.md`, sau
  mục 6b, theo điểm rẽ 1. Mục này bắt buộc ở mọi báo cáo có mục 6, và được bỏ trong đúng ba trường hợp
  mục 5 được bỏ. Dạng của nó theo loại lỗi: output runtime cho triệu chứng runtime, output compiler
  cho lỗi build hoặc lỗi kiểu, và lý do cho hàng không có cả hai.
- `In short` trích một cặp nguyên văn tiêu biểu, theo `shared/plain-writing.md`.
- Bước 0 của `investigate.md`: khi triệu chứng là dòng log, response hoặc màn hình, lưu một mẫu
  runtime của code gốc cạnh test đỏ, ở đường dẫn bị bỏ qua của điểm rẽ 1. Mẫu này là bằng chứng
  "trước" của mục 6c khi không có lần chạy baseline nào sau đó. Không có stack đang chạy thì bước này
  ghi rõ như vậy, và hàng tương ứng trong mục 6c ghi lý do.
- `plugins/atk/skills/fix/SKILL.md`: bước 1 và 4 trỏ tới mục 6c, và definition of done thêm một mục
  cho nó.

### Điểm rẽ 3: lời đề nghị thành câu hỏi (đợt 1)

Mục `When the loop comes out clean` trong `shared/review-fix-loop.md` đổi từ "offer it" thành: hỏi
người dùng trong chat, bằng một câu hỏi có các lựa chọn, có chạy `atk:verify` không. Với bản sửa có
triệu chứng là output runtime, lựa chọn được chọn sẵn là `--baseline` với bản tái hiện đã ghi lại làm
case. Skill không bao giờ tự quyết `not offered`. Khi người dùng từ chối, câu trả lời đó được ghi ở mục 6b, kèm tên người
trả lời. `atk:implement` cũng đọc mục này, và với nó chỉ có hình thức đề nghị là thay đổi: không có
lỗi nên không có lựa chọn nào được chọn sẵn.

### Điểm rẽ 4: `atk:verify --baseline <ref>` (đợt 2)

Khi `atk:fix` yêu cầu lần chạy, `<ref>` mặc định là commit `start` mà bản sửa ghi lại lúc bắt đầu;
trong các trường hợp khác, nó là merge-base của working tree với nhánh chính. Quy trình
nằm ở
`plugins/atk/skills/verify/references/baseline-run.md`:

1. **Hỏi trước, một lần.** Trước khi build, skill hỏi: các file cấu hình bị gitignore mà lệnh start
   cần, lấy từ dòng mới của profile hoặc hỏi người dùng (bài học 1); sự đồng ý của người dùng để chép
   chúng vào worktree; và khi diff giữa `<ref>` với working tree có thêm migration, chọn bỏ baseline
   hay dựng store riêng, vì baseline chạy trên schema mới có thể sai vì lý do khác.
2. **Một worktree tạm** ở `<ref>`, tạo bằng `git worktree add` trong thư mục bị bỏ qua của run, cài
   dependency với lockfile cố định. Không bao giờ checkout đè lên tree của người dùng.
3. **Cùng chế độ, cùng cấu hình log** ở cả hai bản: lệnh start của profile ở dạng build, không dùng
   watch mode, và các thiết lập log của dòng bằng chứng mới trong profile, để hai bản ghi cùng các
   field (bài học 2). Ưu tiên script của package hơn đường dẫn vào output build (bài học 12).
4. **Lần lượt từng bản.** Baseline chạy trước, dọn dẹp được xác nhận, rồi mới tới working tree. Port,
   database và queue dùng chung nên hai bản không bao giờ chạy cùng lúc. Bước kiểm kê và dọn dẹp của
   `## Process management` chạy quanh mỗi bản.
5. **Một script case, một script trích log**, viết một lần, chạy trên cả hai bản. Bảng được dựng từ
   output của script trích log, không bao giờ chép tay (bài học 3). Khoá dùng để nối một request với
   dòng log của nó không bao giờ là chính hành vi đang được kiểm (bài học 4).
6. **Chứng minh mỗi bản đúng là bản nó nhận.** Ghi commit của từng bản, và ít nhất một case cho kết
   quả khác nhau giữa hai bản. Build trúng cache không sao, nhưng bằng chứng là hành vi (bài học 9).
7. **Chấm điểm.** Case sai trên baseline và đúng bây giờ chứng minh được bản sửa. Case đúng ở cả hai
   là case đối chứng, hoặc không chứng minh gì về bản sửa, và được liệt kê riêng. Case sai ở bản hiện
   tại là fail, và đi vào vòng thử lại của bước 4 như mọi case khác.
8. **Bảo mật.** Baseline của một lỗi bảo mật là cố ý tái hiện lỗ hổng, nên chỉ chạy sau bước kiểm
   tra chỉ chạy local đang có, với dữ liệu tổng hợp.
9. **Dọn dẹp có xác nhận** (bài học 10): dừng theo process group, kiểm kê port, `git worktree remove`,
   rồi `git status` trên tree của người dùng. Output của cả bốn bước nằm trong báo cáo.

Template báo cáo có thêm dạng theo cặp cho mục 3, Cases: Sent ghi một lần, Received và Asserted ghi
cho từng bản, và kết luận theo mục 7 ở trên.

### Điểm rẽ 5: hai dòng profile tuỳ chọn (đợt 2)

Trong phần Verify của `shared/project-profile.md`:

- `Start needs`: các file bị gitignore mà lệnh start đọc, ghi theo đường dẫn, không bao giờ ghi nội
  dung.
- `Evidence log`: các thiết lập môi trường làm cho log đọc được bằng máy và đủ chi tiết để làm bằng
  chứng, ví dụ `LOG_PRETTY=false LOG_LEVEL=debug`.

Cả hai đều tuỳ chọn. Khi thiếu, lần chạy baseline hỏi một lần, ở bước 1 của điểm rẽ 4. `atk:init` đề
xuất hai dòng này khi tìm thấy file bị gitignore mà script start nạp, và bỏ qua khi không thấy.

### Điểm rẽ 6: video và trace (đợt 3)

`atk:verify`, trong `references/ui-checks.md`:

- **Cách quay.** Dùng trình duyệt tự động của harness khi nó quay được video. Nếu không, dùng
  Playwright của chính dự án khi dự án có, bật `video` và `trace` cho một script viết ở đường dẫn bị
  bỏ qua của điểm rẽ 1. Không có cả hai thì skill hỏi trước khi cài bất cứ thứ gì, và quay về chỉ dùng
  văn bản, ghi lý do vào báo cáo. Công cụ tự động không bao giờ được gọi bằng tên plugin, theo
  `shared/host-capabilities.md`.
- **Chỉ quay đoạn tái hiện.** Đăng nhập và setup chạy trước khi bắt đầu quay, ví dụ từ một storage
  state đã lưu.
- **Lỗi do timing không hiện ra** trong bản quay thì ghi là đã quay nhưng lỗi không xuất hiện, kèm số
  lần thử. Không bao giờ bỏ qua mà không nói.
- Trên thiết bị, bản quay màn hình theo `shared/device-sessions.md`: serial đã xác nhận có trong mọi
  lệnh.
- Với `--baseline`, quay cả hai bản và dẫn hai video cạnh nhau.

`atk:run-cases`, trong `references/execution.md`: quay case fail theo cùng cách, nhưng chỉ trạng thái
hiện tại, vì môi trường đã deploy không chạy được baseline. Bản quay nằm dưới
`docs/derived/run-cases/<run-id>/media/`, đường dẫn media chung, theo câu trả lời O2 của plan, và theo
cùng quy tắc với ảnh chụp: người khởi động run xem và xác nhận nó không chứa dữ liệu thật, rồi record
mới được dẫn tới nó. Trace và file trạng thái đăng nhập chứa session cookie, và nếu có cổng HTTP Basic
thì chứa cả mật khẩu của cổng, nên chúng chỉ được giữ khi chính người đó đồng ý sau một câu hỏi nói
rõ điều này, hỏi trước khi chạy case nào. Câu trả lời được ghi thành một dòng `gate` trong run trace
và một dòng trong record; không đồng ý thì chỉ giữ video. Đây là ngoại lệ có giới hạn duy nhất của
quy tắc trong `skills/run-cases/references/environment-safety.md` rằng credential không bao giờ được
ghi ra đâu. Khác với ảnh
chụp, bản quay không bao giờ được chuyển sang cạnh record đã commit: dung lượng lớn, và hình động có
thể bắt được dữ liệu nên nó ở lại đường dẫn bị bỏ qua.

### Mô hình dữ liệu và migration

`N/A` với kit. Profile có thêm hai dòng tuỳ chọn (điểm rẽ 5). Profile không có hai dòng đó vẫn hợp lệ.

### Hợp đồng API

`atk:verify` có flag mới `--baseline <ref>`. `argument-hint`, `## Invocation`, `README.md` và cả hai
file `skills-overview.md` được cập nhật như `CLAUDE.md` yêu cầu khi đổi flag. Báo cáo fix có thêm mục
6c, báo cáo verify có thêm dạng case theo cặp. Input của các skill khác không đổi.

### Tương thích ngược

Chỉ thêm, không bỏ. Báo cáo fix viết trước đợt 1 vẫn hợp lệ. Dự án không có dòng `Start needs` thì
được hỏi thay thế. Chạy `atk:verify` không có `--baseline` thì không có gì thay đổi. Override đã bỏ
lời đề nghị verify thì vẫn bỏ được. Không thể có override nào đã bỏ dạng câu hỏi, vì trước đây lời đề
nghị chưa bao giờ là câu hỏi.

### Triển khai và hoàn tác

Ba đợt, mỗi đợt một pull request riêng và hoàn tác riêng được, vì đợt 2 chỉ thêm một flag và đợt 3
chỉ thêm phần quay video. Trước khi đợt 2 vào, mục 6c của đợt 1 có thể ghi "chưa có cặp runtime,
baseline chưa chạy". Một bản hoàn tác chỉ tới người dùng qua một bản phát hành của `atk`.

### Khả năng quan sát

Run trace ghi câu hỏi của điểm rẽ 3 thành một dòng `gate`, và mỗi bản của lần chạy baseline thành các
dòng `step`. Báo cáo giữ cả hai commit, kết quả kiểm kê trước và sau mỗi bản, và output của bốn bước
dọn dẹp.

### Ảnh hưởng đến bảo mật và quyền

Lần chạy baseline cố ý tái hiện lỗi, kể cả lỗ hổng bảo mật, nên chỉ chạy local, dùng dữ liệu tổng
hợp, và output được mask trước khi ghi vào bất kỳ file nào. Chép các file cấu hình bị gitignore vào
worktree không đọc nội dung của chúng: file được chép theo đường dẫn khi người dùng đồng ý, không bao
giờ mở ra, đúng như rule 9 của `shared/team-roles.md` yêu cầu. Media nằm ngoài git và ngoài mọi dịch
vụ bên ngoài cho tới khi người dùng yêu cầu.

### Hiệu năng

Đo một lần bằng tay: tạo worktree và cài dependency với lockfile cố định 34 giây, build 27 giây,
khởi động 9 đến 14 giây, các case vài giây. Mỗi bản dưới hai phút thời gian máy. Chi phí đáng kể là
các câu hỏi, và điểm rẽ 4 dồn chúng về đầu run.

## Truy vết

| Tiêu chí | Phần design trả lời |
|----------|---------------------|
| AC1 | Điểm rẽ 1 và 2 |
| AC2 | Điểm rẽ 3 |
| AC3 | Điểm rẽ 2, bước 0 |
| AC4 | Điểm rẽ 4 |
| AC5 | Điểm rẽ 1, Chọn định dạng |
| AC6 | Điểm rẽ 1, Nơi lưu media |
| AC7 | Điểm rẽ 6, `atk:run-cases` |
| AC8 | Điểm rẽ 5 |
| AC9 | Điểm rẽ 1, Quay video và dữ liệu thật |

## Câu hỏi mở

Không còn câu nào mở. Ba câu design này nêu đã được trả lời ở dưới.

### Đã trả lời

| Câu hỏi | Câu trả lời | Người trả lời | Ngày | Người chuyển lời |
|---------|-------------|---------------|------|------------------|
| 1. Tên hai dòng profile, `Start needs` và `Evidence log`. Chặn điểm rẽ 5 | ok | Lam Ngoc Khuong | 2026-11-30, ngày trả lời | |
| 2. Đường dẫn media mặc định, `docs/derived/<skill>/<run-id>/media/`. Chặn điểm rẽ 1 | ok | Lam Ngoc Khuong | 2026-11-30, ngày trả lời | |
| 3. Lời đề nghị của `atk:implement` có chọn sẵn `--baseline` cho một thay đổi hành vi không. Điểm rẽ 3 ghi là không. Chặn điểm rẽ 3 | Không | Lam Ngoc Khuong | 2026-11-30, ngày trả lời | |

Mỗi câu trả lời xác nhận điều design đã ghi, nên không phần nào khác thay đổi.

## ADR

`docs/adr/0019-before-after-evidence-through-verify-baseline.md`.

## Người review

Lam Ngoc Khuong, Tech Lead, duyệt. `.atk/profile.md` không có SRE hay QA nào.
