---
title: Bằng chứng runtime trước và sau cho atk:fix, atk:verify và atk:run-cases
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-30
updated: 2026-12-01
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-11-30, qua chỉ thị cho agent.
Sửa ngày 2026-12-01 theo chỉ thị của Lam Ngoc Khuong, vì tính năng chưa phát hành: AC6, AC7, các điểm
quyết định 1, 4 và 6.

# Bằng chứng runtime trước và sau cho atk:fix, atk:verify và atk:run-cases

## Tóm tắt

Trên một dự án khách hàng, `atk:fix` sửa bốn lỗi ghi log của một API và chứng minh từng lỗi bằng một
test đỏ trên code cũ, xanh trên code mới. Reviewer kỹ thuật thấy vậy là đủ. Người nhờ sửa thì không:
đọc xong báo cáo, họ vẫn không biết trước khi sửa server in ra gì và bây giờ in ra gì, nên hỏi đúng
điều đó. Hiện kit không có chỗ nào tạo ra cặp trước/sau như vậy. `atk:fix` coi test đỏ là bằng chứng
"trước", còn `atk:verify` chỉ chạy code ở trạng thái hiện tại.

Design này bổ sung cặp trước/sau qua ba đợt. Đợt 1 chỉ sửa văn bản, gồm bốn việc. File shared mới
`shared/before-after-evidence.md` quy định cách chọn và trình bày cặp trước/sau; có tóm tắt ở đâu thì
output nguyên văn phải nằm ngay cạnh đó. Báo cáo fix có thêm mục bắt buộc `Before and after`. Khi triệu
chứng là output runtime, bước 1 của `atk:fix` lưu lại một mẫu chạy trên code gốc. Khi vòng review đã
sạch, skill hỏi trong chat có chạy `atk:verify` không, và chọn sẵn `--baseline` nếu triệu chứng lộ ra
lúc chạy. Đợt 2 thêm `atk:verify --baseline <ref>`, chạy cùng một bộ case trên worktree tạm ở `<ref>`
rồi mới chạy trên working tree, cùng hai dòng profile không bắt buộc mà chế độ này cần. Đợt 3 quay video
và ghi Playwright trace khi lỗi hiện trên màn hình: `atk:verify` quay cả bản trước lẫn bản sau, còn
`atk:run-cases` chỉ quay trạng thái hiện tại trên môi trường đã deploy. Người duyệt là Lam Ngoc Khuong,
với vai trò Tech Lead.

## Yêu cầu

Yêu cầu nằm trong báo cáo phân tích `plans/reports/analysis-261130-0757-before-after-runtime-evidence.md`
(chỉ có trên máy, không commit), cùng mười một quyết định Lam Ngoc Khuong ghi ngày 2026-11-30 ở mục 6
của báo cáo đó. Viết lại thành các tiêu chí mà design phải đáp ứng:

- **AC1.** Báo cáo fix nào cũng có mục `Before and after`. Với mỗi hành vi được sửa, mục này đặt cạnh
  nhau input, output trên code gốc và output trên bản sửa, cùng một dạng, bên dưới bảng là output nguyên
  văn. Dòng nào không lấy được output runtime thì ghi lý do. Lỗi build hay lỗi kiểu dữ liệu thì dùng
  output của compiler làm cặp trước/sau.
- **AC2.** Khi vòng review của `atk:fix` đã sạch, skill đề nghị chạy `atk:verify` bằng một câu hỏi trong
  chat. Lỗi có triệu chứng lúc chạy thì `--baseline` được chọn sẵn. Người dùng chưa đồng ý thì không chạy
  gì, và nếu họ từ chối thì ghi lại.
- **AC3.** Ở bước 1, nếu triệu chứng là một dòng log, một response hay một màn hình, `atk:fix` lưu lại
  một mẫu chạy trên code gốc.
- **AC4.** `atk:verify --baseline <ref>` chạy cùng một bộ case trên `<ref>` rồi trên working tree, lần
  lượt từng bên, không bao giờ checkout đè lên working tree của người dùng. Báo cáo ghi từng cặp, và tách
  case chứng minh được bản sửa (baseline sai, bây giờ đúng) khỏi case đúng ở cả hai bên.
- **AC5.** Skill nhìn vào chỗ lỗi lộ ra để đề xuất dạng bằng chứng, có nói lý do. Lúc nào cũng phải có
  văn bản. Người dùng được chọn văn bản, video hoặc cả hai. Không có flag.
- **AC6.** File video và trace được ghi vào đường dẫn mà git bỏ qua. Trước khi ghi, kiểm tra bằng
  `git check-ignore -q` và căn cứ vào mã thoát, vì với một mẫu phủ định, `-v` vẫn thoát 0 cho đường dẫn
  không hề bị bỏ qua. Báo cáo dẫn link tới đường dẫn đó. Chỉ đính kèm vào pull request hay issue khi có
  người yêu cầu.
- **AC7.** `atk:run-cases` quay video và ghi trace trạng thái hiện tại trên môi trường DEV hay staging đã
  deploy. Trace và trạng thái đăng nhập đã lưu chỉ được giữ khi người khởi động lần chạy đồng ý, sau câu
  hỏi nói rõ rằng chúng chứa session cookie và mật khẩu HTTP Basic nếu có. Người đó không đồng ý thì chỉ
  giữ video.
- **AC8.** Mục Verify của profile có thêm hai dòng không bắt buộc: các file cấu hình bị git bỏ qua mà
  lệnh khởi động cần, và cấu hình log dùng khi lấy bằng chứng. Thiếu hai dòng này thì skill hỏi một lần,
  ngay đầu lần chạy.
- **AC9.** Quay trên local hay develop thì không phải hỏi thêm. Ở môi trường khác, skill phải hỏi trước:
  dữ liệu ở đó có phải dữ liệu thật không, và có được quay không.

## Hiện trạng

**`atk:fix` coi test đỏ là bằng chứng "trước".** Bước 5 của phần điều tra chấp nhận đúng một trong ba
dạng: test đỏ, tái hiện trực tiếp, hoặc các dòng code gây lỗi kèm một phép kiểm tra
(`plugins/atk/skills/fix/references/investigate.md:77-85`). Bước 0 chép nguyên văn lỗi và gọi đó là mốc
để lần kiểm chứng cuối cùng so lại (`:12-22`), nhưng không chỗ nào đòi mốc này phải là output lúc chạy.
Trong báo cáo, bằng chứng "trước" nằm ở mục 3, Evidence
(`plugins/atk/skills/fix/references/report-template.md:89-99`). Bằng chứng "sau" nằm ở mục 6, Verified,
là lần chạy lại bước tái hiện để thấy lỗi không còn (`:146-153`). Hai phần cách nhau hai mục, và thường
không cùng dạng: ở lần chạy kể trên, một bên là lỗi vitest, bên kia là dòng "479 passed".

**Lời đề nghị chạy `atk:verify` rất dễ bị bỏ qua.** `plugins/atk/skills/fix/SKILL.md:211-213` dẫn sang
`plugins/atk/shared/review-fix-loop.md:220-232`, và ở đó ghi rằng bước chuyển này là lời đề nghị, không
phải bước tự động. Tiêu chí hoàn thành chỉ đòi báo cáo ghi `atk:verify` đã được đề nghị và đã chạy hay
chưa (`plugins/atk/skills/fix/SKILL.md:290`). Lần chạy kể trên ghi "not offered" kèm lý do mà không hỏi
ai; người dùng phải tự hỏi mới biết.

**`atk:verify` chưa có khái niệm baseline.** Phần Scope giao việc chứng minh nguyên nhân lỗi cho
`atk:fix` (`plugins/atk/skills/verify/SKILL.md:30`). Skill khởi động ứng dụng từ working tree
(`plugins/atk/skills/verify/references/runtime-checks.md:147-180`), bắt toàn bộ log từ trước lúc khởi
động (`:212-219`), và báo cáo mỗi case theo Sent, Received, Asserted, Result
(`plugins/atk/skills/verify/references/report-template.md:80-92`). Những gì một lần chạy baseline cần thì
phần lớn đã có. `## Process management` lo kiểm kê, ghi lại và dọn dẹp có xác nhận
(`plugins/atk/skills/verify/SKILL.md:203-243`). Ngoài ra đã có bước so kho dữ liệu với migration của
nhánh, hễ lệch là dừng lại hỏi (`plugins/atk/skills/verify/references/runtime-checks.md:15-40`).

**Bằng chứng về màn hình chỉ có ảnh chụp.** `atk:verify` để ảnh cạnh record đã commit
(`plugins/atk/skills/verify/references/ui-checks.md:88-100`, đường dẫn quy định ở
`plugins/atk/shared/artifact-paths.md:154`). `atk:run-cases` chụp màn hình đúng lúc case fail, để ảnh ở
`docs/derived/run-cases/<run-id>/evidence/` cho tới khi người dùng xác nhận, rồi mới chuyển sang cạnh
record (`plugins/atk/skills/run-cases/references/execution.md:203-225`). Không file nào trong `plugins/`
nhắc tới video, Playwright trace hay quay màn hình. Cả hai skill điều khiển trình duyệt qua browser
automation của harness (`plugins/atk/shared/host-capabilities.md:117-141`), và tùy từng máy, công cụ này
có thể quay được video hoặc không.

**Profile biết khởi động app thế nào, nhưng không biết app cần file nào mà git bỏ qua.** Mục Verify có
lệnh khởi động, tín hiệu sẵn sàng, log, side effect, `Prepare`, các kho dữ liệu dùng chung, lệnh dọn dẹp
và bước kiểm tra chỉ chạy local (`plugins/atk/shared/project-profile.md:191`). Một worktree ở commit khác
không có các file bị git bỏ qua mà lệnh khởi động đọc, ví dụ `apps/api/.env.local`. Ở lần chạy kể trên,
vì thiếu file này mà phải xin quyền hai lần ngay giữa chừng.

**Vì sao không dùng cách đơn giản nhất.** Cách dễ nghĩ tới nhất là checkout commit cũ, chạy, rồi checkout
lại bản sửa. Làm vậy sẽ ghi đè working tree của người dùng, trong khi `atk:verify` đã hứa không bao giờ
làm thế (`plugins/atk/skills/verify/SKILL.md:96-97`: tree không ở head của pull request thì hỏi, không
bao giờ checkout).

**Đã thử làm bằng tay và thấy làm được.** Ngày 2026-11-30, cặp trước/sau cho bốn lỗi nói trên được tạo
bằng tay, theo đúng đợt 2 của design này: tạo worktree ở commit gốc, build, khởi động, gửi bảy request,
rồi làm y hệt trên bản sửa. Mỗi bên tốn chưa đến hai phút máy chạy. Mười lăm bài học ở mục 5b của báo cáo
phân tích chính là yêu cầu cho các điểm quyết định 2 đến 4 dưới đây.

## Tiêu chí quyết định

1. **Người đọc thấy tận mắt output của server**, nguyên văn, chứ không phải lời agent kể lại.
2. **Không nhân đôi cơ chế.** Khởi động, kiểm kê, dọn dẹp và kiểm tra chỉ chạy local đều chỉ có một bản.
3. **Lần chạy baseline không bao giờ đụng tới working tree và dữ liệu dùng chung của người dùng.**
4. **Phiền người dùng ít nhất.** Câu hỏi gom lại hỏi một lần ở đầu; không chạy gì dựa trên suy đoán rằng
   người dùng sẽ đồng ý.
5. **Công sức sửa kit, và khả năng hoàn tác** thay đổi đó.

## Các phương án

### Phương án A: một skill mới, `atk:evidence` (lựa chọn theo quán tính)

Một skill riêng nhận bản sửa, build cả hai commit, chạy bước tái hiện trên từng commit rồi viết record
trước/sau. Skill này dễ thấy trong menu `/`, và không phải đụng tới `fix` với `verify`.

Phương án này thua ở tiêu chí 2. Nó cần toàn bộ quy tắc trong `## Process management` của `atk:verify`,
bước kiểm tra chỉ chạy local, bước kiểm tra kho dữ liệu và các quy tắc về thiết bị, dù chép lại hay trích
dẫn, và hai bản thì sớm muộn cũng lệch nhau. Nó không có người duyệt, cũng không cho ra tài liệu nào mà
team chưa có; `spec` qua được tiêu chuẩn này, còn `simplify` thì không. Ngoài ra còn phải sửa đủ mười hai
nhóm file theo `CONV-001`.

### Phương án B: `atk:fix` tự chạy baseline

Bước 1 của `atk:fix` vốn đã tái hiện lỗi, vậy để bước 4 khởi động ứng dụng ở cả hai commit rồi so sánh.
`atk:verify` không cần thêm flag nào.

Phương án này thua ở tiêu chí 2 và 4. Hiện `atk:fix` không khởi động tiến trình nào chạy lâu, nên sẽ phải
chuyển `## Process management` sang đó. Còn người muốn có cặp trước/sau cho một thay đổi không phải sửa
lỗi, ví dụ một thay đổi hành vi do `atk:implement` làm, thì không có cách nào lấy được.

### Phương án C: `atk:verify --baseline`, một file quy tắc shared, và báo cáo fix là nơi dùng kết quả (được chọn)

Thế nào là một cặp trước/sau và trình bày ra sao thì quy định ở `shared/before-after-evidence.md`, để
`atk:fix`, `atk:verify` và `atk:run-cases` cùng đọc. Chạy baseline là một chế độ của `atk:verify`, vì
skill này vốn đã lo khởi động, kiểm kê và dọn dẹp. `atk:fix` lưu mẫu chạy ở bước 1, và khi vòng review đã
sạch thì đề nghị chạy verify.

### Chấm điểm

| Tiêu chí | A: skill mới | B: trong `fix` | C: `verify --baseline` |
|----------|--------------|----------------|------------------------|
| 1. Output của chính server | có | có | có |
| 2. Không nhân đôi cơ chế | không, phải chép quy tắc quản lý tiến trình | không, phải chuyển quy tắc sang | có |
| 3. Không đụng working tree | đạt, nhờ worktree | đạt, nhờ worktree | đạt, nhờ worktree |
| 4. Hỏi một lần, không tự coi là đã đồng ý | có | kém hơn: `fix` không có bước kiểm kê ở đầu | có |
| 5. Công sức và khả năng hoàn tác | tốn nhiều, mười hai nhóm file | vừa, nhưng khó hoàn tác | vừa, hoàn tác riêng được từng đợt |

## Cách tiếp cận được chọn: Phương án C

### Bố cục

```
plugins/atk/shared/before-after-evidence.md           mới; quy tắc chung cho mọi nơi đọc
plugins/atk/skills/fix/references/report-template.md   mục 6c, Before and after
plugins/atk/skills/fix/references/investigate.md       bước 0 lưu một mẫu chạy
plugins/atk/skills/fix/SKILL.md                        bước 1, 4 và 6, tiêu chí hoàn thành
plugins/atk/shared/review-fix-loop.md                  When the loop comes out clean
plugins/atk/skills/verify/SKILL.md                     --baseline, invocation, dòng trỏ trong workflow
plugins/atk/skills/verify/references/baseline-run.md   mới; hai lần chạy
plugins/atk/skills/verify/references/report-template.md  các case theo cặp
plugins/atk/skills/verify/references/ui-checks.md      đợt 3: video và trace
plugins/atk/skills/run-cases/references/execution.md   đợt 3: video và trace của case fail
plugins/atk/shared/project-profile.md                  đợt 2: hai dòng Verify không bắt buộc
plugins/atk/skills/init/references/                    đợt 2: hỏi về hai dòng đó
```

`SKILL.md` của `fix` và `verify` hiện dài 299 và 297 dòng. Từ pull request #230 giới hạn là 500 dòng, nên
mỗi file thêm được vài dòng trỏ cần thiết. Quy trình nào cũng viết trong reference.

### Điểm quyết định 1: `shared/before-after-evidence.md` có những gì (đợt 1)

Ba skill cùng đọc và phải hiểu giống nhau, nên theo quy tắc DRY của `CLAUDE.md`, file này nằm trong
`shared/`.

- **Cặp trước/sau.** Mỗi hành vi được sửa là một dòng: input (request, lệnh, thao tác), output trên code
  gốc, output trên bản sửa, cùng một dạng. Phía trên là bảng tóm tắt. Phía dưới là output nguyên văn của
  từng case, "trước" rồi "sau" trong cùng một khối code. Chỉ được bỏ trường không liên quan tới case và
  rút ngắn chuỗi dài, và khối code phải ghi đã bỏ gì. Tóm tắt ở đâu, kể cả trong chat, cũng phải kèm ít
  nhất một cặp nguyên văn, vì ở lần chạy kể trên cứ mỗi lần kể lại là rơi mất một chi tiết (bài học 14).
- **Chọn dạng bằng chứng.** Skill nhìn vào chỗ lỗi lộ ra để đề xuất và nói lý do; người dùng có thể đổi
  sang văn bản, video hoặc cả hai:

  | Lỗi lộ ra ở | Đề xuất | Lý do |
  |-------------|---------|-------|
  | Một chuỗi thao tác trên giao diện web | văn bản, video và `trace.zip` | tả bằng chữ thì rất dài; trace có DOM, network và console của từng bước |
  | Màn hình app trên thiết bị | văn bản và bản quay màn hình | các quy tắc về thiết bị của `atk:verify` vốn đã áp dụng |
  | Log, response API, header | văn bản: các dòng đặt cạnh nhau | video quay terminal thì không tìm kiếm được |
  | Dữ liệu, side effect | văn bản: câu truy vấn và kết quả | bằng chứng chính là dữ liệu |

  Văn bản lúc nào cũng phải có: các bước, dữ liệu test, kết quả mong đợi và kết quả thực tế, đủ để QA chạy
  lại case mà không cần xem video.
- **Case đối chứng.** Phải có ít nhất một case mà hai bên cho kết quả giống nhau và đúng ra phải giống
  nhau (bài học 5), để bảng chứng minh được là "đúng" chứ không chỉ là "khác". Status code cũng phải so
  (bài học 7).
- **Dòng không chạy được** thì ghi rõ là không chạy được và vì sao (bài học 8), ví dụ một nhánh code mà
  stack local không có cách nào đi vào.
- **Dữ liệu.** Case dùng giá trị tự tạo (`a@example.com`). Output phải qua `shared/secret-scan.md` ở chế
  độ `mask` rồi mới được ghi vào chỗ có người đọc.
- **Nơi lưu media.** Đường dẫn nào git bỏ qua cũng được, mặc định là
  `docs/derived/<skill>/<run-id>/media/`. Trước khi ghi, xác nhận bằng `git check-ignore -q` trên đúng
  đường dẫn đó và căn cứ vào mã thoát, vì với một mẫu phủ định, `-v` vẫn thoát 0 cho đường dẫn không hề bị
  bỏ qua; mục Persistence trong `shared/artifact-paths.md` cũng làm vậy với báo cáo. Báo cáo dẫn link tới
  đường dẫn. Muốn đăng media lên pull request hay issue thì phải được đồng ý, theo ranh giới quy định ở
  `shared/finalize-steps.md`.
- **Quay màn hình và dữ liệu thật.** Trên stack local hay develop thì không phải hỏi thêm. Ở môi trường
  khác, skill hỏi trước dữ liệu có phải dữ liệu thật không và có được quay không.
- **Giữ lại bằng chứng.** Kết thúc lần chạy, những dòng báo cáo cần được chép vào báo cáo, sau khi đã che
  thông tin nhạy cảm. Script chạy case và script trích log để cạnh media, cùng đường dẫn git bỏ qua, để
  QA chạy lại được (bài học 15).

### Điểm quyết định 2: báo cáo fix và bước 1 của `atk:fix` (đợt 1)

- Thêm mục `## 6c. Before and after` vào `plugins/atk/skills/fix/references/report-template.md`, sau mục
  6b, viết theo điểm quyết định 1. Báo cáo nào có mục 6 thì bắt buộc có mục này; được bỏ trong đúng ba
  trường hợp mà mục 5 được bỏ. Dạng bằng chứng tùy loại lỗi: triệu chứng lúc chạy thì dùng output runtime,
  lỗi build hay lỗi kiểu dữ liệu thì dùng output của compiler, dòng nào không có cả hai thì ghi lý do.
- `In short` trích một cặp nguyên văn tiêu biểu, theo `shared/plain-writing.md`.
- Bước 0 của `investigate.md`: khi triệu chứng là một dòng log, một response hay một màn hình, lưu lại một
  mẫu chạy trên code gốc bên cạnh test đỏ, ở đường dẫn git bỏ qua theo điểm quyết định 1. Nếu sau đó không
  có lần chạy baseline nào thì mẫu này là phần "trước" của mục 6c. Nếu không có stack nào đang chạy, bước
  này nói rõ như vậy, và dòng tương ứng ở mục 6c ghi lý do.
- `plugins/atk/skills/fix/SKILL.md`: bước 1 và bước 4 trỏ tới mục 6c, còn tiêu chí hoàn thành thêm một ý
  cho mục này.

### Điểm quyết định 3: lời đề nghị thành câu hỏi (đợt 1)

Mục `When the loop comes out clean` trong `shared/review-fix-loop.md` trước đây chỉ bảo skill đề nghị, nay
đổi thành: hỏi người dùng trong chat có chạy `atk:verify` không, bằng một câu hỏi có sẵn lựa chọn. Với bản
sửa có triệu chứng là output runtime, lựa chọn được chọn sẵn là `--baseline`, lấy bước tái hiện đã ghi lại
làm case. Skill không bao giờ được tự kết luận "not offered". Người dùng từ chối thì ghi vào mục 6b, kèm
tên người trả lời. `atk:implement` cũng đọc mục này, nhưng với nó chỉ khác ở hình thức đề nghị: không có
lỗi nào để sửa nên không chọn sẵn gì.

### Điểm quyết định 4: `atk:verify --baseline <ref>` (đợt 2)

Khi `atk:fix` là bên yêu cầu chạy, `<ref>` mặc định là commit lúc bắt đầu sửa, tức giá trị `start` trong
progress log của lần fix đó. Các trường hợp khác thì `<ref>` là merge-base của working tree với nhánh
chính. Quy trình nằm ở `plugins/atk/skills/verify/references/baseline-run.md`:

1. **Hỏi trước, hỏi một lần.** Trước khi build bất cứ thứ gì, skill hỏi ba điều. Lệnh khởi động cần những
   file cấu hình nào bị git bỏ qua: lấy từ dòng mới của profile, không có thì hỏi (bài học 1). Người dùng
   có đồng ý chép các file đó vào worktree không. Và nếu diff giữa `<ref>` và working tree có thêm
   migration thì bỏ baseline hay dựng một kho dữ liệu riêng, vì baseline chạy trên schema mới có thể sai
   vì một lý do khác.
2. **Một worktree tạm** ở `<ref>`, tạo bằng `git worktree add` trong thư mục git bỏ qua của lần chạy, cài
   phụ thuộc với lockfile cố định. Không bao giờ checkout đè lên tree của người dùng.
3. **Cùng chế độ, cùng cấu hình log** ở cả hai bên: lệnh khởi động trong profile ở dạng đã build, không
   phải chế độ watch, cùng các thiết lập log ở dòng bằng chứng mới của profile, để log hai bên có cùng các
   trường (bài học 2). Ưu tiên dùng script của package thay vì gọi thẳng đường dẫn trong thư mục build
   (bài học 12).
4. **Lần lượt từng bên.** Chạy baseline trước, xác nhận đã dọn xong, rồi mới tới working tree. Port,
   database và queue dùng chung nên hai bên không bao giờ chạy cùng lúc. Bên nào cũng có bước kiểm kê và
   dọn dẹp của `## Process management` ở trước và sau.
5. **Một script chạy case, một script trích log**, viết một lần, dùng cho cả hai bên. Bảng dựng từ output
   của script trích log, không bao giờ chép tay (bài học 3). Khóa để ghép request với dòng log của nó
   không bao giờ được là chính hành vi đang kiểm tra (bài học 4).
6. **Chứng minh mỗi bên đúng là phiên bản đã nêu.** Ghi lại commit của từng bên, và phải có ít nhất một
   case cho kết quả khác nhau. Build lấy từ cache cũng được, nhưng bằng chứng là hành vi (bài học 9).
7. **Chấm kết quả.** Case sai ở baseline, đúng ở bản hiện tại thì chứng minh được bản sửa. Case đúng ở cả
   hai bên là case đối chứng, hoặc không chứng minh được gì về bản sửa, và liệt kê riêng. Case sai ở bản
   hiện tại là fail, và đi vào vòng thử lại ở bước 4 như mọi case khác.
8. **Bảo mật.** Chạy baseline của một lỗi bảo mật là cố ý tái hiện lỗ hổng, nên chỉ được chạy sau khi đã
   qua bước kiểm tra chỉ chạy local đang có, với dữ liệu tự tạo.
9. **Dọn dẹp phải được xác nhận** (bài học 10): dừng theo nhóm tiến trình, kiểm kê port, `git worktree
   remove`, rồi `git status` trên tree của người dùng. Output của cả bốn việc đều có trong báo cáo.

Template báo cáo có thêm dạng theo cặp cho mục 3, Cases: Sent ghi một lần, Received và Asserted ghi riêng
cho từng bên, kèm kết luận theo điểm 7.

### Điểm quyết định 5: hai dòng profile không bắt buộc (đợt 2)

Trong mục Verify của `shared/project-profile.md`:

- `Start needs`: các file bị git bỏ qua mà lệnh khởi động đọc; chỉ ghi đường dẫn, không bao giờ ghi nội
  dung.
- `Evidence log`: các biến môi trường giúp log máy đọc được và đủ chi tiết để làm bằng chứng, ví dụ
  `LOG_PRETTY=false LOG_LEVEL=debug`.

Cả hai đều không bắt buộc. Thiếu dòng nào thì lần chạy baseline hỏi một lần, ở bước 1 của
điểm quyết định 4. `atk:init` đề xuất hai dòng này khi thấy script khởi động có nạp file bị git bỏ qua,
không thấy thì không ghi.

### Điểm quyết định 6: video và trace (đợt 3)

`atk:verify`, trong `references/ui-checks.md`:

- **Quay bằng gì.** Dùng browser automation của harness nếu nó quay được video. Không thì dùng Playwright
  của chính dự án, nếu dự án có, bật `video` và `trace` cho một script viết ở đường dẫn git bỏ qua theo
  điểm quyết định 1. Không có cả hai thì skill phải hỏi trước khi cài bất cứ thứ gì, và nếu không cài thì
  chỉ dùng văn bản, ghi lý do vào báo cáo. Không bao giờ gọi automation bằng tên plugin của nó, theo
  `shared/host-capabilities.md`.
- **Chỉ quay phần tái hiện lỗi.** Đăng nhập và chuẩn bị làm xong trước khi quay, ví dụ dùng storage state
  đã lưu.
- **Lỗi phụ thuộc thời điểm mà không hiện ra** trong bản quay thì ghi là đã quay nhưng lỗi không xuất
  hiện, kèm số lần đã thử. Không bao giờ lẳng lặng bỏ qua.
- Trên thiết bị, quay màn hình theo `shared/device-sessions.md`, lệnh nào cũng có số serial đã xác nhận.
- Với `--baseline`, quay cả hai bên và đặt hai link cạnh nhau.

`atk:run-cases`, trong `references/execution.md`: cũng quay case fail như trên, nhưng chỉ quay trạng thái
hiện tại, vì môi trường đã deploy không chạy được baseline. Bản quay nằm ở
`docs/derived/run-cases/<run-id>/media/`, tức đường dẫn media chung, theo câu trả lời cho O2 của plan. Quy
tắc giống như với ảnh chụp màn hình: người khởi động lần chạy xem và xác nhận không có dữ liệu thật thì
record mới được dẫn link. Trace và trạng thái đăng nhập đã lưu có chứa session cookie, và cả mật khẩu của
lớp chặn HTTP Basic nếu môi trường có lớp này. Vì vậy chúng chỉ được giữ khi chính người đó đồng ý, sau
một câu hỏi nói rõ điều này và hỏi trước khi chạy case đầu tiên; câu trả lời ghi thành một dòng `gate`
trong run trace và một dòng trong record. Người đó không đồng ý thì chỉ giữ video. Quy tắc trong
`skills/run-cases/references/environment-safety.md` là không bao giờ ghi thông tin đăng nhập ra bất cứ
đâu, và đây là ngoại lệ duy nhất, có giới hạn rõ ràng. Khác với ảnh chụp, bản quay không bao giờ được
chuyển sang cạnh record đã commit: vì dung lượng lớn và hình ảnh động có thể ghi lại dữ liệu ngoài ý muốn,
nó phải nằm lại ở đường dẫn git bỏ qua.

### Mô hình dữ liệu và migration

`N/A` với kit. Profile có thêm hai dòng không bắt buộc (điểm quyết định 5); profile không có hai dòng này
vẫn hợp lệ.

### Contract API

`atk:verify` có flag mới `--baseline <ref>`; `argument-hint`, `## Invocation`, `README.md` và cả hai file
`skills-overview.md` được cập nhật theo yêu cầu của `CLAUDE.md` khi thêm flag. Báo cáo fix có thêm mục 6c,
báo cáo verify có thêm dạng case theo cặp. Input của các skill khác không đổi.

### Tương thích ngược

Chỉ thêm, không bớt. Báo cáo fix viết trước đợt 1 vẫn hợp lệ. Dự án không có dòng `Start needs` thì được
hỏi. Chạy `atk:verify` không có `--baseline` thì không có gì thay đổi. Override nào đang bỏ lời đề nghị
chạy verify thì vẫn bỏ được như trước. Không thể có override nào bỏ dạng câu hỏi, vì trước đây lời đề nghị
chưa bao giờ là câu hỏi.

### Phát hành và rollback

Có ba đợt, mỗi đợt một pull request và hoàn tác riêng được, vì đợt 2 chỉ thêm một flag, đợt 3 chỉ thêm
phần quay. Khi chưa có đợt 2, mục 6c của đợt 1 có thể ghi "chưa có cặp runtime, baseline chưa chạy". Bản
hoàn tác chỉ tới tay người dùng khi `atk` có bản phát hành mới.

### Khả năng quan sát

Run trace ghi câu hỏi ở điểm quyết định 3 thành một dòng `gate`, và ghi mỗi bên của lần chạy baseline
thành các dòng `step`. Báo cáo có commit của cả hai bên, kết quả kiểm kê trước và sau mỗi bên, và output
của bốn việc dọn dẹp.

### Ảnh hưởng tới bảo mật và quyền

Lần chạy baseline cố ý tái hiện lỗi, kể cả lỗ hổng bảo mật. Vì vậy nó chỉ chạy local, dùng dữ liệu tự tạo,
và output được che thông tin nhạy cảm trước khi ghi vào bất cứ file nào. Chép các file cấu hình bị git bỏ
qua vào worktree không phải là đọc chúng: khi người dùng đồng ý, file được chép theo đường dẫn và không bao
giờ được mở ra, đúng quy tắc 9 của `shared/team-roles.md`. Media không vào git và không gửi lên dịch vụ
bên ngoài nào cho tới khi người dùng yêu cầu.

### Hiệu năng

Đo một lần bằng tay: tạo worktree và cài phụ thuộc với lockfile cố định 34 giây, build 27 giây, khởi động 9
đến 14 giây, chạy các case vài giây. Mỗi bên chưa đến hai phút máy chạy. Cái tốn đáng kể là các câu hỏi, và
điểm quyết định 4 đã dồn chúng lên đầu.

## Truy vết

| Tiêu chí | Phần design trả lời |
|----------|---------------------|
| AC1 | Điểm quyết định 1 và 2 |
| AC2 | Điểm quyết định 3 |
| AC3 | Điểm quyết định 2, bước 0 |
| AC4 | Điểm quyết định 4 |
| AC5 | Điểm quyết định 1, Chọn dạng bằng chứng |
| AC6 | Điểm quyết định 1, Nơi lưu media |
| AC7 | Điểm quyết định 6, `atk:run-cases` |
| AC8 | Điểm quyết định 5 |
| AC9 | Điểm quyết định 1, Quay màn hình và dữ liệu thật |

## Câu hỏi mở

Không còn câu nào. Ba câu hỏi design này từng nêu đã được trả lời bên dưới.

### Đã trả lời

| Câu hỏi | Câu trả lời | Người trả lời | Ngày | Người chuyển lời |
|---------|-------------|---------------|------|------------------|
| 1. Tên của hai dòng profile, `Start needs` và `Evidence log`. Điểm quyết định 5 đang chờ câu này | ok | Lam Ngoc Khuong | 2026-11-30, ngày trả lời | |
| 2. Đường dẫn media mặc định, `docs/derived/<skill>/<run-id>/media/`. Điểm quyết định 1 đang chờ câu này | ok | Lam Ngoc Khuong | 2026-11-30, ngày trả lời | |
| 3. Với một thay đổi hành vi, lời đề nghị của `atk:implement` có chọn sẵn `--baseline` không. Điểm quyết định 3 ghi là không. Điểm quyết định 3 đang chờ câu này | Không | Lam Ngoc Khuong | 2026-11-30, ngày trả lời | |

Câu trả lời nào cũng khớp với những gì design đã viết, nên không phải sửa phần nào khác.

## ADR

`docs/adr/0019-before-after-evidence-through-verify-baseline.md`.

## Người review

Lam Ngoc Khuong, Tech Lead, là người duyệt. `.atk/profile.md` không ghi tên SRE hay QA nào.
