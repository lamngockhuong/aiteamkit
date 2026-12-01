# Lộ trình dự án

## Trạng thái

| Phase | Trạng thái | Tóm tắt |
|-------|------------|---------|
| 1. Dựng khung kit | XONG | Repo, ba manifest, tự động hóa release, tài liệu song ngữ |
| 2. Độ phủ skill | XONG | 25 file `SKILL.md` phủ vòng đời, dùng chung một hợp đồng về bố cục mục |
| 3. Bổ sung reference | ĐANG LÀM | `references/` cho từng skill. Hai mươi mốt skill đã có, bốn skill còn lại chưa |
| 4. Eval trigger | XONG | `evals/trigger_evals.json` cho đủ 25 skill. `atk` không kèm bộ chạy; `atkx:skill-eval --trigger` có một bộ, và cách nó đo nằm ở `docs/trigger-eval-measurement.md` |
| 5. Kiểm chứng thực địa | CHƯA BẮT ĐẦU | Chạy bộ kit trên một team dự án thật và sửa những chỗ vỡ |
| 6. Phát hành | CHƯA BẮT ĐẦU | Đưa lên marketplace của cả ba harness |

## Phase 1: Dựng khung kit (xong)

Bố cục repo theo đúng hình dạng một plugin đa harness đang chạy được: `.claude-plugin/`,
`.cursor-plugin/`, `.codex-plugin/`, `skills/`, `shared/`, `assets/`, `docs/` song ngữ,
release-please chạy khi push lên `main`, cùng các template issue và pull request của GitHub. Sau đó
kit đã chuyển vào `plugins/atk/`, với một file marketplace cho mỗi harness ở gốc repo.

## Phase 2: Độ phủ skill (xong)

Hai mươi lăm skill, mỗi skill một `SKILL.md` dưới 500 dòng theo cùng một hợp đồng bố cục:
frontmatter với trigger tiếng Anh, scope, roles, invocation, workflow, output, ticket và
definition of done.

Mười hai skill phủ phần quy trình mà một team chạy quanh mã nguồn. Tám skill thêm về sau để kit phủ
luôn phần làm việc trên chính mã nguồn, và để kit dừng ở chỗ một vai trò nắm quyền quyết chứ không
dừng ở chỗ phải nhường cho kit khác: `init` ghi lại dự án này là gì, `catchup` giúp một người nắm
được phần việc họ không tham gia từ đầu, `plan` cắt một phần việc thành các phase có thể đem ra
duyệt, `implement` viết mã, `fix` chứng minh nguyên nhân của lỗi trước khi sửa một dòng, `verify`
chạy thật hệ thống lên để đối chứng, và `spec` giữ những tài liệu nói API, schema và từng tính năng
hôm nay làm gì.

`help` đến sau cùng. Nó không ghi gì ngoài run trace và trả lời nên chạy skill nào trong số còn lại, đọc từ trạng
thái của dự án chứ không từ một danh sách, nên một skill thêm về sau là skill nó đã biết sẵn.

`security` đến sau nó, cho checklist mà khách hàng yêu cầu trước khi nghiệm thu: một bản ghi về những gì
đã được kiểm tra và tìm thấy, với mọi phát hiện chưa sửa được để lại cho một người có tên chấp nhận.

`run-cases` đến sau cả hai, cho lượt regression mà team vẫn chạy tay trên môi trường đã deploy: agent
chạy những case nó quan sát được kết quả và viết một run record chờ QA Leader duyệt, còn `qa` vẫn không
bao giờ tự chạy case và `verify` vẫn là bước lập trình viên tự kiểm trên stack local.

`orchestrate` đến sau nó, cho một team cần đưa nhiều phần việc đi cùng lúc: nó đề xuất các job mà mỗi
phần việc còn cần và, khi có người duyệt, chạy chúng song song trong các worktree, chuyển mọi câu hỏi
và yêu cầu duyệt tới đúng người chứ không trả lời thay, và dừng mã nguồn ở một commit cục bộ.

Client thiết bị đến sau đó: `verify` và `run-cases` điều khiển một app Android native trên emulator
hoặc điện thoại bên cạnh trình duyệt, như `docs/adr/0011-run-cases-drives-a-device-as-a-second-client.md`
ghi lại. iOS được theo dõi ở #155, còn việc đo khả năng tự động hoá thiết bị trên Cursor và Codex ở #156.

Lớp `plugins/atk/shared/` giữ những gì lẽ ra phải lặp lại hai mươi lăm lần: từ vựng vai trò, quy ước đường dẫn
artifact và các adapter tracker, đều được mọi skill trích dẫn. Hai mươi file còn lại là hợp đồng
giữa những nhóm nhỏ hơn: `review-checklist.md` giữa `convention` và `review`, `finalize-steps.md` cùng
`layer-verification.md` giữa ba skill đổi mã nguồn, `diagram-conventions.md` giữa bảy skill có
artifact mang sơ đồ, `host-capabilities.md` và `tidy-pass.md` quanh phần năng lực do chính harness
cung cấp, `spec-docs.md` giữa `spec` và năm skill có nghĩa vụ để tài liệu của nó đúng,
`host-file-locations.md` giữa `convention`, skill hỏi xem một file cộng tác có thiếu hay không,
`git`, skill phải tìm ra template pull request, và `init`, skill đọc định danh của cả đội trong
`CODEOWNERS`, `design-sources.md` nói `spec`, `intake` và `qa` đọc design Figma ra sao, `feature-types.md` là
cách phân loại tính năng duy nhất, `catchup` lấy câu hỏi từ đó còn `estimate` lấy mức rủi ro QA, `plain-writing.md` nói phần văn xuôi của một báo cáo được viết
thế nào cho người chưa mở file nào nó trích dẫn, `independent-challenge.md` giữa `design-doc` và
`plan`, về cách đưa một bản nháp cho các agent đọc nó từ đầu, `state-signals.md` là các dòng mà
`help` và `orchestrate` đọc để biết một phần việc cần gì tiếp theo, `secret-scan.md` là phép quét
giá trị bí mật duy nhất cùng danh sách file mà nguyên tắc 9 giữ không đọc, `review-fix-loop.md` là
lượt review mà `implement`, `fix` và `orchestrate` chạy trên chính thay đổi của mình, `run-trace.md`
là những gì mỗi lượt chạy để lại cho `tailor` đọc, `device-sessions.md` là những gì
`verify` và `run-cases` làm trên thiết bị khi client của chúng là một app, `before-after-evidence.md`
nói `fix`, `verify` và `run-cases` cho thấy hệ thống đã làm gì trước và sau một thay đổi ra sao,
`project-profile.md` mô tả
`.atk/profile.md`, một file nằm trong dự án đích chứ không
nằm trong kit, và `project-overrides.md` mô tả
`.atk/overrides/<skill>.md`, tới được mọi skill qua luật 7 của `team-roles.md` chứ không phải nhờ
được trích dẫn thẳng.

## Phase 3: Bổ sung reference (đang làm)

Hai mươi mốt skill đã có sẵn `references/`. Bốn skill còn lại thì chưa. Chỗ nào output là tài liệu bố
cục cố định mà chưa reference nào giữ bố cục ấy, template phải suy ra lại mỗi lần chạy:

| Skill | Reference cần thêm |
|-------|--------------------|
| `intake` | Ngân hàng câu hỏi phỏng vấn. Template requirement đã xong: `plugins/atk/skills/intake/references/requirement-template.md` |
| `estimate` | Các thang ước lượng kèm một ví dụ đã tính cho mỗi thang. Template bảng ước lượng và các yếu tố độ phức tạp đã xong: `plugins/atk/skills/estimate/references/estimate-template.md`, `plugins/atk/skills/estimate/references/complexity-drivers.md` |
| `design-doc` | Template tài liệu thiết kế, template ADR, bộ tiêu chí so sánh phương án. Chế độ spike, lượt phản biện theo vai trò và chế độ ghi câu trả lời đã xong: `plugins/atk/skills/design-doc/references/spike.md`, `plugins/atk/skills/design-doc/references/role-challenge.md`, `plugins/atk/skills/design-doc/references/answer-mode.md` |
| `breakdown` | Schema bảng task và luật sở hữu file cho các làn song song |
| `qa` | Schema bảng test case. Các chiều cho case âm và biên đã xong: `plugins/atk/skills/qa/references/case-dimensions.md` |
| `release` | Template checklist theo môi trường, quy tắc hành văn cho ghi chú gửi khách. Phần kiểm tra license đã xong: `plugins/atk/skills/release/references/license-audit.md` |
| `incident` | Thang mức nghiêm trọng, định dạng timeline, template postmortem |
| `retro` | Bộ lệnh thu thập bằng chứng từ git, CI và từng tracker |
| `convention` | Heuristic suy ra quy ước theo từng ngôn ngữ và framework |
| `handover` | Template tài liệu và ngân hàng câu hỏi phỏng vấn |

Ràng buộc giữ nguyên: `SKILL.md` dưới 500 dòng, chi tiết chuyển vào `references/`.

## Phase 4: Eval trigger (xong)

Mỗi skill một `evals/trigger_evals.json`, là mảng các `{query, should_trigger}` chia làm hai phần:
cách nói phải gọi đúng skill đó, và cách nói không được gọi nó. Mười hai file viết sau mang từ 20
đến 22 case; tám file viết trước trải từ 16 tới 31, vì chúng được cân từng cái một theo lúc skill
tương ứng ra đời. Những case đáng
giá là các cặp dễ nhầm giữa skill kề nhau, và giờ cặp nào cũng có file ở cả hai phía: `intake` với
`design-doc`, `plan` với `breakdown`, `fix` với `incident`, `review` với `qa`, `qa` với `verify`,
`onboard` với `handover`. Mỗi file đều có case bằng tiếng Anh, tiếng Việt và tiếng Nhật, nên một lần sửa
`description` khiến yêu cầu ở một trong ba ngôn ngữ không còn gọi tới skill sẽ làm rớt case khi có người
chạy phép đo; không có gì tự chạy nó.

`atk` cố ý không kèm bộ chạy: thêm một slash command không sinh artifact, không có người duyệt, không
phải thứ kit đó nhắm tới. Bộ chạy nằm trong `atkx`, plugin tiện ích đặt cạnh nó, dưới dạng chế độ đo
trigger của `atkx:skill-eval`. Đo một case không đơn giản là chĩa một bộ chạy thông thường vào file, vì
nó báo ra một điểm số rỗng khi skill đã cài dưới dạng plugin;
[trigger-eval-measurement.md](trigger-eval-measurement.md) giữ cách đo được và những case không gì
quan sát nổi.

## Phase 5: Kiểm chứng thực địa

Chạy bộ kit với một team thật trọn một chu kỳ sprint. Dự kiến sẽ lộ ra: những câu phỏng vấn mà repo
đã trả lời được, những artifact không ai đọc, và những skill âm thầm quyết thay một vai trò. Loại
cuối cùng là lỗi, không phải sở thích.

## Phase 6: Phát hành

Đưa lên marketplace của Claude Code, Cursor và Codex sau khi phase 3 đến 5 đóng lại. Muốn đưa một plugin
ra khỏi giai đoạn tiền 1.0 thì chuyển hai cờ `bump-*-pre-major` trong `release-please-config.json` từ
đầu file vào khối của package còn lại, như `CLAUDE.md` mô tả ở mục "Release flow"; chỉ bỏ hai cờ ở
đầu file thì cả hai plugin cùng thoát một lượt.

## Câu hỏi còn treo

- Team dùng Backlog hoặc Redmine có cần adapter thật gọi API không, hay bảng ánh xạ từ vựng cộng với
  copy tay là đủ?
- Có đáng thêm một skill nữa cho báo cáo ngày và tuần không, hay `atk:retro --report` đã phủ
  nhu cầu đó ở tần suất thưa hơn?
- Hook lúc mở phiên nay chạy trên Claude Code và trên Codex, hai file đăng ký cùng trỏ về một
  script; trên Codex, từ codex-cli 0.162.0, chỉ sau khi người dùng tin cậy nó trong `/hooks`. Bộ nạp file ghi đè cũng đã đăng ký trên Codex, và chưa ai thấy nó khớp một lần gọi skill
  nào ở đó. Cursor cũng đóng gói hook được; nuôi thêm một file đăng ký nữa có đáng không, khi cổng
  thật vốn nằm trong skill?
- `plugins/atk/shared/project-profile.md` xếp `review`, `qa`, `release` và `convention` vào nhóm Required-soft,
  tức chạy tiếp khi thiếu profile và nói rõ điều đó trong artifact. `plan` và `convention` đã cài đặt
  luật này; `review`, `qa` và `release` không hề nhắc tới profile, nên với ba skill đó không có gì
  cài đặt. Hoặc bổ sung cho ba skill kia, hoặc chuyển chúng sang nhóm không cần profile.
