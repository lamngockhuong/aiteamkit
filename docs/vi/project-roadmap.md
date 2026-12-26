# Lộ trình dự án

## Trạng thái

| Phase | Trạng thái | Tóm tắt |
|-------|------------|---------|
| 1. Dựng khung kit | XONG | Repo, ba manifest, tự động hóa phát hành, tài liệu song ngữ |
| 2. Đủ skill cho vòng đời dự án | XONG | 25 file `SKILL.md` đi hết vòng đời, theo cùng một bố cục mục |
| 3. Bổ sung reference | ĐANG LÀM | `references/` cho từng skill. Hai mươi mốt skill đã có, bốn skill còn lại chưa |
| 4. Eval trigger | XONG | `evals/trigger_evals.json` cho đủ 25 skill. `atk` không kèm bộ chạy; bộ chạy nằm ở `atkx:skill-eval --trigger`, cách đo xem `docs/trigger-eval-measurement.md` |
| 5. Kiểm chứng thực tế | CHƯA BẮT ĐẦU | Cho một team dự án thật dùng kit và sửa những chỗ hỏng |
| 6. Phát hành | CHƯA BẮT ĐẦU | Đưa lên marketplace của cả ba harness |

## Phase 1: Dựng khung kit (xong)

Bố cục repo theo mẫu một plugin đa harness đang chạy được: `.claude-plugin/`, `.cursor-plugin/`,
`.codex-plugin/`, `skills/`, `shared/`, `assets/`, `docs/` song ngữ, release-please chạy khi push
lên `main`, cùng template issue và pull request của GitHub. Sau đó kit được chuyển vào
`plugins/atk/`, ở gốc repo còn một file marketplace cho mỗi harness.

## Phase 2: Đủ skill cho vòng đời dự án (xong)

Có hai mươi lăm skill, mỗi skill một `SKILL.md` dưới 500 dòng và theo cùng một bố cục: frontmatter
với trigger tiếng Anh, scope, roles, invocation, workflow, output, ticket và definition of done.

Mười hai skill đầu lo phần quy trình quanh code. Tám skill được thêm sau để kit lo cả phần làm việc
trên chính code, và để kit dừng ở chỗ cần một vai trò quyết định, chứ không phải ở chỗ đành nhường
cho kit khác: `init` ghi lại thông tin dự án, `catchup` giúp người vào sau nắm được phần việc mình
không tham gia từ đầu, `plan` chia một phần việc thành các phase review được, `implement` viết code,
`fix` chứng minh nguyên nhân của lỗi rồi mới sửa, `verify` chạy thử hệ thống thật, và `spec` giữ các
tài liệu cho biết API, schema và từng tính năng hôm nay làm gì.

`help` ra đời sau tất cả các skill trên. Nó không ghi gì ngoài run trace, chỉ trả lời nên chạy skill
nào trong số còn lại. Câu trả lời dựa vào trạng thái của dự án chứ không theo một danh sách, nên
skill thêm về sau nó cũng biết sẵn.

Tiếp theo là `security`, dành cho checklist mà khách hàng yêu cầu trước khi nghiệm thu: một record
ghi đã kiểm tra gì và tìm thấy gì, finding nào chưa sửa thì để lại cho một người có tên chấp nhận.

Rồi tới `run-cases`, dành cho đợt regression mà team vẫn chạy tay trên môi trường đã deploy. Agent
chạy những case mà nó quan sát được kết quả thật, rồi viết run record để QA Lead duyệt. `qa` vẫn
không bao giờ tự chạy case, còn `verify` vẫn là bước developer tự kiểm tra trên stack local.

Sau đó là `orchestrate`, dành cho team phải làm nhiều phần việc cùng lúc. Nó đề xuất các job mà mỗi
phần việc còn cần; khi có người duyệt thì chạy song song trong các worktree. Câu hỏi và yêu cầu
duyệt nào cũng được chuyển tới người phụ trách chứ không trả lời thay, và code chỉ dừng ở commit cục
bộ.

Sau nữa là client thiết bị: ngoài trình duyệt, `verify` và `run-cases` còn điều khiển được app
Android native trên emulator hoặc điện thoại, xem
`docs/adr/0011-run-cases-drives-a-device-as-a-second-client.md`. iOS được theo dõi ở #155, còn việc
đo khả năng tự động hóa thiết bị trên Cursor và Codex ở #156.

Lớp `plugins/atk/shared/` chứa những gì nếu không gom lại thì phải viết hai mươi lăm lần: từ vựng
vai trò, quy ước đường dẫn artifact và các adapter tracker, skill nào cũng dẫn tới. Các file
còn lại là giao ước giữa các nhóm nhỏ hơn. `review-checklist.md` là giao ước giữa `convention` và
`review`. `finalize-steps.md` và `layer-verification.md` dành cho ba skill sửa code,
`diagram-conventions.md` cho bảy skill có sơ đồ trong artifact. `host-capabilities.md` và
`tidy-pass.md` nói về những gì chính harness cung cấp. `spec-docs.md` là giao ước giữa `spec` và năm
skill phải giữ cho tài liệu của nó luôn đúng. `host-file-locations.md` dùng cho `convention` khi hỏi
có thiếu file cộng tác nào không, cho `git` khi tìm template pull request, và cho `init` khi đọc tên
tài khoản của team trong `CODEOWNERS`. `design-sources.md` quy định cách `spec`, `intake` và `qa`
đọc design Figma. `feature-types.md` là bảng phân loại tính năng duy nhất: `catchup` lấy câu hỏi từ
đó, `estimate` lấy căn cứ ước lượng phần QA. `plain-writing.md` hướng dẫn viết phần lời của báo cáo
cho người chưa mở file nào được dẫn. `independent-challenge.md` là giao ước giữa `design-doc` và
`plan`, về cách đưa bản nháp cho các agent chưa biết gì đọc và phản biện. `state-signals.md` chứa
các dòng mà `help` và `orchestrate` đọc để biết một phần việc cần gì tiếp theo. `secret-scan.sh` là
phép quét giá trị bí mật duy nhất; `secret-scan.md` nói cách chạy nó, kèm danh sách file không được đọc
theo quy tắc 9.
`review-fix-loop.md` là vòng review mà `implement`, `fix` và `orchestrate` chạy trên chính thay đổi
của mình. `run-trace.md` quy định những gì mỗi lần chạy để lại cho `tailor` đọc, còn
`run-trace-details.md` giữ các trường hợp hiếm. `artifact-paths-details.md` cũng giữ các trường hợp
hiếm, nhưng về nơi đặt artifact. `progress-log.md` quy định log mà `fix`, `verify`, `implement` và
`orchestrate` dựa vào để làm tiếp một lần chạy dở.
`device-sessions.md` quy định `verify` và `run-cases` làm gì trên thiết bị khi client là một app.
`before-after-evidence.md` hướng dẫn `fix`, `verify` và `run-cases` cho thấy hệ thống trước và sau
một thay đổi. `project-profile.md` mô tả `.atk/profile.md`, file nằm trong dự án đích chứ không nằm
trong kit. Cuối cùng, `project-overrides.md` mô tả `.atk/overrides/<skill>.md`; mọi skill biết tới
file này qua quy tắc 7 của `team-roles.md` chứ không dẫn thẳng.

## Phase 3: Bổ sung reference (đang làm)

Hai mươi mốt skill đã có `references/`, bốn skill còn lại thì chưa. Skill nào viết tài liệu có bố
cục cố định mà chưa có reference ghi bố cục đó thì lần chạy nào cũng phải tự dựng lại template:

| Skill | Reference cần thêm |
|-------|--------------------|
| `intake` | Bộ câu hỏi phỏng vấn. Đã xong template tài liệu yêu cầu: `plugins/atk/skills/intake/references/requirement-template.md` |
| `estimate` | Các thang ước lượng, mỗi thang kèm một ví dụ tính sẵn. Đã xong template bảng ước lượng và các yếu tố làm tăng độ phức tạp: `plugins/atk/skills/estimate/references/estimate-template.md`, `plugins/atk/skills/estimate/references/complexity-drivers.md` |
| `design-doc` | Template tài liệu thiết kế, template ADR, bộ tiêu chí so sánh phương án. Đã xong chế độ spike, phần phản biện theo vai trò và chế độ ghi câu trả lời: `plugins/atk/skills/design-doc/references/spike.md`, `plugins/atk/skills/design-doc/references/role-challenge.md`, `plugins/atk/skills/design-doc/references/answer-mode.md` |
| `breakdown` | Cấu trúc bảng task và quy tắc ai phụ trách file nào khi làm song song |
| `qa` | Cấu trúc bảng test case. Đã xong các khía cạnh cho case âm và case biên: `plugins/atk/skills/qa/references/case-dimensions.md` |
| `release` | Template checklist cho từng môi trường, quy tắc hành văn cho ghi chú gửi khách. Đã xong phần kiểm tra license: `plugins/atk/skills/release/references/license-audit.md` |
| `incident` | Thang mức nghiêm trọng, định dạng timeline, template postmortem |
| `retro` | Bộ lệnh thu thập bằng chứng từ git, CI và từng tracker |
| `convention` | Cách suy ra quy ước theo từng ngôn ngữ và framework |
| `handover` | Template tài liệu và bộ câu hỏi phỏng vấn |

Ràng buộc vẫn như cũ: `SKILL.md` dưới 500 dòng, chi tiết chuyển vào `references/`.

## Phase 4: Eval trigger (xong)

Mỗi skill có một `evals/trigger_evals.json`, là mảng các `{query, should_trigger}` chia làm hai
phần: câu nói phải gọi đúng skill đó và câu nói không được gọi nó. Mười hai file viết sau có từ 20
đến 22 case; tám file viết trước có từ 16 đến 31, vì khi đó làm xong skill nào mới tính số case cho
skill ấy. Đáng giá nhất là các case dễ nhầm giữa hai skill gần nhau, và nay cặp nào cũng có file ở
cả hai phía: `intake` với `design-doc`, `plan` với `breakdown`, `fix` với `incident`, `review` với
`qa`, `qa` với `verify`, `onboard` với `handover`. File nào cũng có case tiếng Anh, tiếng Việt và
tiếng Nhật. Vì vậy, nếu sửa `description` làm yêu cầu ở một trong ba ngôn ngữ không còn gọi đúng
skill thì sẽ có case trượt, với điều kiện có người chạy phép đo; không có gì tự chạy nó.

`atk` cố ý không kèm bộ chạy: thêm một slash command không cho ra artifact, không có người duyệt thì
không đúng mục đích của kit. Bộ chạy nằm ở `atkx`, plugin tiện ích bên cạnh, dưới dạng chế độ đo
trigger của `atkx:skill-eval`. Đo một case không đơn giản là cho một bộ chạy thông thường đọc file,
vì khi skill được cài dưới dạng plugin, bộ chạy đó báo ra một điểm số vô nghĩa. Cách đo đúng và
những case không có cách nào quan sát được nằm ở
[trigger-eval-measurement.md](trigger-eval-measurement.md).

## Phase 5: Kiểm chứng thực tế

Cho một team thật dùng kit trọn một sprint. Dự kiến sẽ gặp: skill hỏi những câu mà repo đã trả lời
được, artifact không ai đọc, và skill âm thầm quyết định thay cho một vai trò. Loại cuối cùng là
lỗi, không phải chuyện thích hay không thích.

## Phase 6: Phát hành

Đưa lên marketplace của Claude Code, Cursor và Codex sau khi xong phase 3 đến 5. Muốn đưa một plugin
qua khỏi giai đoạn trước 1.0 thì chuyển hai cờ `bump-*-pre-major` trong `release-please-config.json`
từ đầu file vào khối của package còn lại, như `CLAUDE.md` mô tả ở mục "Release flow". Nếu chỉ xóa
hai cờ ở đầu file thì cả hai plugin cùng qua một lúc.

## Câu hỏi mở

- Team dùng Backlog hoặc Redmine có cần adapter thật, gọi được API không, hay bảng đối chiếu từ vựng
  cộng với copy tay là đủ?
- Có đáng làm thêm một skill cho báo cáo ngày và tuần không, hay `atk:retro --report` đã đáp ứng
  được, chỉ là thưa hơn?
- Hook lúc mở phiên nay chạy trên cả Claude Code và Codex, qua hai file đăng ký cùng trỏ về một
  script; trên Codex, từ codex-cli 0.162.0, hook chỉ chạy sau khi người dùng tin cậy nó trong
  `/hooks`. Hook nạp override cũng đã đăng ký trên Codex, nhưng chưa ai thấy nó khớp lần gọi skill
  nào ở đó. Cursor cũng đóng gói hook được. Vậy có đáng duy trì thêm file đăng ký thứ ba không, khi
  lời nhắc chỉ là tiện ích, còn hook nạp override chỉ đỡ một lần đọc file mà không có nó skill cũng
  tự đọc?
- `plugins/atk/shared/project-profile.md` xếp `review`, `qa`, `release` và `convention` vào nhóm
  Required-soft: thiếu profile vẫn chạy tiếp và nói rõ điều đó trong artifact. `plan` và
  `convention` đã làm đúng như vậy. `review`, `qa` và `release` thì không hề dẫn tới profile, nên ở
  ba skill này quy tắc chưa có hiệu lực. Hoặc bổ sung cho cả ba, hoặc chuyển sang nhóm không cần
  profile.
