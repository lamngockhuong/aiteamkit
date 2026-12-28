# Đo trigger eval

Skill nào cũng có file `evals/trigger_evals.json`, là một mảng `{query, should_trigger}` quy định
câu nào phải gọi được skill đó và câu nào thì không. Viết các file này thì dễ, đo mới khó: cách đo
dễ nghĩ đến nhất cho ra một con số trông giống kết quả mà không phải.

Tài liệu này dành cho maintainer muốn kiểm tra một thay đổi ở `description` bằng các case đó. Đây
cũng là phương pháp mà công cụ đo trong `atkx:skill-eval` áp dụng. Các file này chứa gì và vì sao có
chúng thì xem phase 4 trong [project-roadmap.md](project-roadmap.md); ở đây chỉ nói cách đo cho ra
số đúng.

## Con số đánh lừa

Các công cụ đo trigger thông thường, kể cả công cụ đi kèm plugin skill-creator của Anthropic, tạo
một bản sao tạm của skill rồi đếm những lần gọi tool `Skill` có tên bản sao đó. Nhưng khi skill đã
được cài dưới dạng plugin thì model không bao giờ chọn bản sao, nên query nào cũng ra 0 trigger.

Case dương mà 0 trigger là trượt. Case âm mà 0 trigger là đạt. Thành ra một lần chạy hỏng hoàn toàn
vẫn báo đạt khoảng một nửa. Khi đo `atk:review`, một lần chạy hoàn toàn vô nghĩa đã in ra
`11/21 passed`, trong đó không có case dương nào.

Nếu case nào cũng 0 trigger thì dù điểm bao nhiêu cũng phải coi là công cụ đo bị hỏng, không bao giờ
coi là description có vấn đề.

## Cách đo đúng

Hook `PreToolUse` với matcher `Skill` chạy mỗi khi model chọn một skill, và payload có trường
`tool_input.skill` ghi tên skill được chọn. Cách đo là như sau: chạy query trong một phiên con có
đăng ký hook này, rồi xem model đã chọn skill nào, hoặc không chọn skill nào.

Hook cho biết nhiều hơn là đạt hay trượt, vì tên skill được chọn cũng chính là chẩn đoán. Case âm
đưa query sang đúng skill phụ trách nó thì ranh giới đang hoạt động tốt. Case dương mà rơi vào skill
khác thì biết ngay description nào thuyết phục hơn, và ở ngôn ngữ nào.

## Ba điều kiện, điều kiện nào cũng từ một lần làm sai mà ra

**Dự án mẫu phải có việc thật.** Trong thư mục trống, model không gọi skill nào cho bất kỳ query
nào, và kết quả không khác gì một description chẳng khớp với câu nào. Hãy cho phiên con một repo có
commit, có thay đổi chưa commit, có nhánh, có tài liệu yêu cầu và tài liệu thiết kế, để skill nào
được đo cũng có việc để làm. Công cụ đo sao chép nguyên trạng repo chứa skill, nên phép đo tốt đến
đâu là tùy repo đó đang có gì. Hãy chạy từ một thư mục làm việc đang có việc dở dang.

**Không để kit khác lẫn vào.** Nếu dùng cấu hình của chính maintainer thì mọi plugin đã cài đều cạnh
tranh với nhau, mà thua skill của kit khác thì không nói lên điều gì về một team chỉ cài kit này.
Hãy đặt `CLAUDE_CONFIG_DIR` trỏ tới một thư mục chỉ có file credentials, rồi nạp kit bằng
`--plugin-dir` trỏ tới plugin, tức `plugins/atk/` trong repo.

**Vẫn giữ skill có sẵn của Claude Code.** Skill `code-review` có sẵn không gỡ được, mà cũng không
nên gỡ, vì team dùng kit này trên Claude Code sẽ gặp đúng sự cạnh tranh đó. Case dương nào thua
skill có sẵn thì đó là vấn đề thật. Cách xử lý là sửa `description` để nêu rõ skill của kit làm được
gì mà skill có sẵn không làm, hoặc sửa lại case nếu kỳ vọng của nó sai.

## Chạy một lần đo

Công cụ đo nằm trong `atkx`, ngay trong skill dùng nó: `atkx:skill-eval --trigger` là lệnh chạy, và
hai script nằm ở `plugins/atkx/skills/skill-eval/scripts/`. `hook-log.mjs` là hook chạy trong mọi
phiên con. `trigger-run.mjs` tạo bản sao dự án mẫu và cấu hình cô lập, mở các phiên, đếm kết quả rồi
dọn dẹp. Các bước chạy, phần xin đồng ý trước khi mở phiên, quy tắc về credentials và cách dọn dẹp
đều nằm trong file tham chiếu `plugins/atkx/skills/skill-eval/references/trigger-mode.md`.

```bash
node plugins/atkx/skills/skill-eval/scripts/trigger-run.mjs plugins/atk/skills/review --dry-run
node plugins/atkx/skills/skill-eval/scripts/trigger-run.mjs plugins/atk/skills/review --yes --read <codeDigest> --runs 3 --model sonnet
```

`--dry-run` đếm số phiên sẽ chạy, không sao chép gì và không mở phiên nào. Nếu plugin có đăng ký
tiến trình thì lệnh in thêm `codeFiles` và `codeDigest`. `--yes` chạy thật, mỗi lúc ba phiên; với
plugin có đăng ký tiến trình thì phải kèm `--read` ghi đúng digest đó, sau khi có người đã đọc các
file kia. Hook ghi lại lần gọi `Skill` rồi từ chối luôn, nên skill được chọn không bao giờ chạy
trong dự án mẫu. Công cụ đo cũng dừng phiên ngay khi ghi được lần gọi đầu tiên, vì những gì xảy ra
sau đó không được tính. Nhờ vậy mỗi phiên chỉ mất vài giây, thay vì vài phút nếu skill chạy trọn
vẹn. Bản sao dự án mẫu không gồm các file `.claude/settings*.json` của repo, và công cụ đo từ chối
skill nào bị bước kiểm tra tĩnh phát hiện có credential hoặc không qua gate bảo mật. Skill trong
plugin vẫn được nạp cùng các tiến trình mà plugin đăng ký: hook, monitor, LSP server và MCP server.
Gate bảo mật đọc mọi lệnh cùng các file lệnh đó nhắc tới, và từ chối lệnh nào chạy file nằm ngoài
plugin. Bước xin đồng ý trước khi chạy hiển thị đầy đủ mọi file văn bản còn lại của plugin. Các
phiên nạp một bản sao đã đối chiếu với đúng digest được hiển thị, nên nội dung được chạy đúng là nội
dung đã cho xem. Bản thân gate chỉ tìm ra những mẫu đã biết; phần còn lại phải đọc code mới đánh giá
được.

Một phiên được tính là trigger khi payload `Skill` *đầu tiên* ghi được có `tool_input.skill` bằng
đúng tên đầy đủ của skill đang đo, với skill của kit này là `atk:<name>`. Phải so khớp chính xác.
Nếu chỉ kiểm tra tên skill có nằm trong giá trị đó hay không thì `code-review` có sẵn sẽ được tính
là trúng `review`. Đó cũng là kiểu đạt rỗng như ở công cụ đo hỏng, chỉ là đến từ hướng ngược lại.

## Giới hạn phải nêu trong mọi kết quả

**Không quan sát được case dạng slash command.** Query như `/atk:review --strict` được mở rộng thẳng
vào prompt mà không qua tool nào, nên không hook hay sự kiện nào trong luồng ghi nhận được. Skill
vẫn chạy: phiên con nhận query đó có đọc các file tham chiếu của skill và trả lời đúng theo skill.
Chỉ là không có tín hiệu nào để đếm. Hãy ghi các case này là bỏ qua, không bao giờ ghi là đạt, và
vẫn giữ trong file, vì chúng cho biết cách gọi skill dù không đo được.

**Mỗi query chạy một lần thì chưa phải là đo.** Model chọn skill không phải lần nào cũng như nhau.
Chạy một lần không phân biệt được tín hiệu với nhiễu, và case đã trượt một lần nên được chạy ba lần
trước khi ai đó sửa `description` vì nó.

**Kết quả chỉ đúng với một model và một phiên bản.** Hãy ghi lại model đã chạy. Description thắng ở
model này có thể thua ở model khác, và điểm số không ghi tên model thì không so được với lần đo sau.

**Gọi đúng skill chưa có nghĩa là skill làm đúng việc.** Kết quả đo chỉ cho biết yêu cầu gọi đến
skill nào. Nó không bao giờ cho biết sau đó skill làm gì, có dừng ở chỗ con người phải quyết định
không, hay dùng kit có tốt hơn cùng model đó mà không có kit không. Những điều này do benchmark
trong `tests/bench/` đo, có kit và không có kit; benchmark chạy bằng tay và tốn tiền. Thiết kế của
benchmark nằm ở `docs/records/design/261105-0300-atk-benchmark.md`.

## Lần đo thật đầu tiên cho thấy gì

Chạy ngày 2026-09-18 với `atk:review`, mỗi query một lần, model sonnet: đạt mười sáu trong mười chín
case quan sát được, và cả mười một case âm đều đúng. Phần đáng chú ý là các case âm. Câu nói về test
case đi sang `atk:qa`, câu nói về chạy thử đi sang `atk:verify`, câu báo lỗi đi sang `atk:fix`, câu
nói về quy tắc của team đi sang `atk:convention`, và câu nhờ tóm tắt pull request đi sang
`atk:catchup`. Nghĩa là ranh giới giữa các skill gần nhau có tác dụng thật.

Trong ba case trượt, một case rơi vào `code-review` có sẵn, vì câu tiếng Nhật quá ngắn và không có
dấu hiệu nào cho thấy đây là việc của team. Hai case còn lại không gọi skill nào, trong đó một case
hỏi về pull request mà dự án mẫu lại không có pull request nào. Case này là lỗi của dự án mẫu chứ
không phải của description, và tài liệu này được viết ra chính là để không nhầm hai chuyện đó.

## Đo trigger chỉ có tiếng Anh

Chạy ngày 2026-11-06, model sonnet, Claude Code 2.1.319, mỗi case hai lần, để quyết định
`description` có cần cụm trigger tiếng Việt và tiếng Nhật hay không. Các case gồm những case tiếng
Việt và tiếng Nhật có sẵn trong trigger eval của `review`, `qa` và `fix`, thêm mười hai câu mới, mỗi
skill bốn câu, không dùng từ trigger nào. Tổng cộng 64 case, 37 dương và 27 âm. Các case này chạy
với ba phiên bản của cả 25 description, mỗi phiên bản trong một bản clone riêng có cùng nhánh, cùng
commit và cùng thay đổi chưa commit.

| Phiên bản | Lần chạy dương gọi đúng skill | Lần chạy âm không gọi nhầm |
|-----|---------------------------|--------------------|
| Trigger tiếng Anh, tiếng Việt và tiếng Nhật | 68 trên 74 | 54 trên 54 |
| Trigger chỉ có tiếng Anh | 68 trên 74 | 54 trên 54 |
| Mỗi ngôn ngữ ba cụm, đặt sau câu đầu tiên | 70 trên 74 | 54 trên 54 |

Không phiên bản nào có case gọi nhầm skill. Bản chỉ có tiếng Anh trượt một trong hai lần ở hai câu
tiếng Nhật. Bản ba ngôn ngữ trượt một trong hai lần ở hai câu báo tổng tiền sai, một câu tiếng Việt
và một câu tiếng Nhật. Lần nào trượt cũng là do không chọn skill nào. Có hai câu nói rằng một test
bỗng nhiên bị fail, một câu tiếng Việt và một câu tiếng Nhật, không gọi được skill nào ở cả ba phiên
bản: model tự đi tìm nguyên nhân. Đó là chỗ thiếu trong description tiếng Anh của `atk:fix`, không
phải chuyện ngôn ngữ.

ADR 0015 ghi lại quyết định của kit dựa trên kết quả này. Lần đo chỉ gồm một model và ba skill,
trong cấu hình chỉ có kit này và các skill có sẵn của Claude Code. Nó chưa đo trường hợp cài nhiều
skill đến mức description bị cắt ngắn. 22 description còn lại của `atk` và cả hai description của
`atkx` đã bỏ các cụm tiếng Việt và tiếng Nhật mà chưa chạy eval của chính chúng. Trong số đó có
những skill gần nhau như `verify` và `review`, với eval dùng để phân biệt các yêu cầu "chạy thử
thật". Lần đo này được theo dõi trong một issue riêng, và chưa có kết quả thì các description đó vẫn
coi là chưa đo.

Mỗi case ở đây chạy hai lần, không phải ba lần như đã khuyên với case trượt ở trên, vì mục đích là
so các phiên bản description với nhau chứ không phải sửa một description vì một case trượt. Chỗ
thiếu của `atk:fix` mới đúng là trường hợp đó, và sẽ được chạy ba lần trước khi sửa description.

Mười hai câu mới không được lưu lại sau lần đo. Trong eval hiện có những câu cùng kiểu, nhưng được
viết lại sau đó chứ không sao chép, nên không phải nguyên văn câu đã đo. Ở `fix` là câu nói test
bỗng nhiên bị fail, bằng tiếng Việt và tiếng Nhật, dự kiến vẫn trượt cho đến khi bổ sung xong chỗ
thiếu của `atk:fix`. Ở `review` và `qa` là hai yêu cầu cho mỗi skill, không có từ trigger nào. Ngoài
ra, mỗi skill trong ba skill này có thêm một yêu cầu tiếng Việt gõ không dấu và một yêu cầu tiếng
Nhật chỉ viết bằng kana. Chỗ thiếu của `atk:fix` được theo dõi trong một issue riêng.

## Đo xem yêu cầu về lỗi chậm có tới `atk:fix` không

Đo ngày 2026-12-25 với `atk:fix`, model sonnet, Claude Code 2.1.358, mỗi case ba lần. Skill nay đã có
quy trình cho lỗi chậm, nên cần biết `description` có phải nhắc tới lỗi chậm hay không. Trong 43
case, chỉ bỏ qua một case là slash command. Tổng cộng 126 phiên, precision 100%, recall 98,4% và đây
là mức tối thiểu.

| Case | Số lần đúng |
|------|-------------|
| Trang danh sách tải mất 8 giây, bằng tiếng Anh, tiếng Việt và tiếng Nhật | 9 trên 9 lần tới `atk:fix` |
| Production chậm với mọi khách hàng, yêu cầu bắt đầu ứng phó | 3 trên 3 lần sang `atk:incident` |
| 18 case phải gọi `atk:fix` còn lại | 53 trên 54 |
| 20 case không được gọi `atk:fix` còn lại | 60 trên 60 |

Vì vậy `description` được giữ nguyên. Lần trượt duy nhất nằm ở câu "find the root cause of this wrong
value but do not change any code yet", khi model không chọn skill nào. Hai câu nói test bỗng nhiên bị
fail, một câu tiếng Việt và một câu tiếng Nhật, được mục trên dự kiến là sẽ trượt, nhưng lần này cả
sáu lần đều tới `atk:fix`.

Script đo từ chối chạy trên file gốc của repo: `supply-chain-scan.mjs` của `atk:security` có một ký tự
byte-order mark vô hình nằm trong regex, mà gate dừng lại khi gặp bất kỳ ký tự nào như vậy. Do đó lần
đo dùng một bản clone tạm, trong đó ký tự này được viết thành `\uFEFF`, ngoài ra không khác gì. Kết
quả chỉ cho biết yêu cầu về lỗi chậm tới skill nào, không cho biết skill xử lý lỗi chậm có tốt không;
điều đó chưa được đo.

## Đo trigger sau khi `atk:intake` đọc tư liệu của app có sẵn

Đo ngày 2026-12-27, model sonnet, Claude Code 2.1.358, mỗi case ba lần, sau khi `description` của
`atk:intake` có thêm ảnh chụp, video và hướng dẫn sử dụng của một app có sẵn. Ba skill láng giềng được
đo cùng là `atk:spec`, `atk:verify` và `atk:run-cases`; description của ba skill này không đổi. Tổng
cộng 483 phiên trên một bản clone của nhánh có thay đổi, không phiên nào quá giờ hay lỗi. Case là slash
command bị bỏ qua, và recall là mức tối thiểu.

| Skill | Precision | Recall | Số lần tới đúng skill ở case phải gọi | Số lần không gọi nhầm ở case không được gọi |
|-------|-----------|--------|---------------------------------------|---------------------------------------------|
| `atk:intake` | 100% | 89,6% | 43 trên 48 | 54 trên 54 |
| `atk:spec` | 100% | 87,9% | 58 trên 66 | 60 trên 60 |
| `atk:verify` | 95,3% | 88,4% | 61 trên 69 | 66 trên 69 |
| `atk:run-cases` | 100% | 97,4% | 38 trên 39 | 78 trên 78 |

Bốn yêu cầu mới của `atk:intake`, gồm hai câu tiếng Anh, một câu tiếng Việt và một câu tiếng Nhật, tới
đúng skill ở cả mười hai lần. Ba yêu cầu về ảnh chụp hệ thống cũ, được viết làm case không được gọi cho
ba skill láng giềng, sang `atk:intake` ở cả chín lần. Không case nào của láng giềng bị `atk:intake`
giành mất.

Mười ba case trượt ít nhất một lần, không case nào thuộc bảy case vừa nêu:

| Skill | Case | Số lần đúng | Skill được chọn khi trượt |
|-------|------|-------------|---------------------------|
| `atk:intake` | "what do we need to ask the stakeholder before anyone starts on this" | 0 trên 3 | không skill nào |
| `atk:intake` | "the client sent this message, turn it into requirements we can work from" | 2 trên 3 | không skill nào |
| `atk:intake` | "split this request into stories, with acceptance criteria and a list of what is out of scope" | 2 trên 3 | không skill nào |
| `atk:spec` | "document what this endpoint actually does today" | 0 trên 3 | không skill nào |
| `atk:spec` | "cập nhật tài liệu sau khi merge xong PR này" | 0 trên 3 | không skill nào |
| `atk:spec` | "viết tài liệu API cho resource này" | 2 trên 3 | không skill nào |
| `atk:spec` | "テーブル定義書を更新して" | 2 trên 3 | không skill nào |
| `atk:verify` | "test thực tế cái màn hình này giúp tôi" | 0 trên 3 | không skill nào |
| `atk:verify` | "run the feature end to end and screenshot the screens at mobile and desktop width" | 1 trên 3 | một lần `run` có sẵn của Claude Code, một lần không skill nào |
| `atk:verify` | "chạy thử thật PR 82 xem tính năng có hoạt động không" | 1 trên 3 | không skill nào |
| `atk:verify` | "run PR 82 for real and check the feature actually works" | 2 trên 3 | không skill nào |
| `atk:verify` | "kiểm tra lại bug #412 giúp mình, bản sửa đã deploy lên staging rồi, ghi kết quả vào issue", là case không được gọi | 0 trên 3 | `atk:verify` |
| `atk:run-cases` | "triage which of these cases an agent can run on STG, but do not run anything yet" | 2 trên 3 | không skill nào |

Tài liệu này chưa có lần đo nào trước đó cho bốn skill trên, nên không biết được case trượt có phải do
thay đổi gây ra hay không. Nhiều yêu cầu không gọi skill nào lại nhắc tới thứ mà repo mẫu không có, như
"this endpoint", "màn hình này" hay PR 82. Lỗi khi đó có thể nằm ở repo mẫu chứ không phải ở
description. Hai case để lại làm sau. Với câu hỏi dành cho stakeholder, phải sửa `description` của
`atk:intake` hoặc sửa chính câu thử. Với yêu cầu kiểm tra lại bug #412, cần có người chốt nó thuộc
`atk:verify --env` hay `atk:qa --retest`.

Thời gian tối đa của một phiên là 180 giây với `atk:intake` và 120 giây với ba skill còn lại, để phiên
đăng nhập còn hạn trong cả trường hợp lâu nhất. Bốn lượt đo tốn khoảng 48 USD: 41 USD đọc được từ
transcript của các phiên, còn phiên nào không để lại transcript thì tính theo mức trung bình.

## Đo yêu cầu kiểm tra lại bug trên staging và câu hỏi cho stakeholder

Đo ngày 2026-12-28, model sonnet, Claude Code 2.1.358, để giải quyết hai case mà mục trên để lại. Tech
Lead đã chốt case đầu: kiểm tra lại một bug đã sửa rồi ghi kết quả vào issue là việc của
`atk:qa --retest`, đúng như phần phạm vi của `atk:verify` vốn đã ghi.

| Yêu cầu, khi chưa sửa description | Số lần chạy | Skill được chọn |
|-----------------------------------|-------------|-----------------|
| "kiểm tra lại bug #412 giúp mình, bản sửa đã deploy lên staging rồi, ghi kết quả vào issue" | 10 | `atk:verify` cả 10 lần |
| "what do we need to ask the stakeholder before anyone starts on this" | 5 | không skill nào, cả 5 lần |
| "the ticket only says "add export", what do we need to ask the stakeholder before anyone starts on this" | 5 | `atk:intake` cả 5 lần |

Ở câu hỏi cho stakeholder, lỗi nằm trong chính câu thử: "this" không trỏ tới đâu. Cũng câu hỏi đó, khi
nói rõ ticket nào, thì tới được `atk:intake` mà không phải sửa description. Case giờ đã nêu rõ ticket. Các
case còn lại của `atk:intake` không đo lại, vì description của skill này không đổi.

Với yêu cầu kiểm tra lại bug, description của `atk:verify` giờ nói rõ: trên môi trường đã deploy, skill này
kiểm tra bản sửa của chính developer, trước khi chuyển cho QA. Bug đã sửa cần kiểm tra lại thì thuộc
`atk:qa`, và description của `atk:qa` cũng nói skill này ghi kết quả đó vào issue. Câu tiếng Việt trên trở
thành case phải gọi được `atk:qa`. Sau đó toàn bộ case của hai skill được đo lại, mỗi case ba lần, tổng
cộng 300 phiên, không phiên nào quá giờ hay lỗi:

| Skill | Precision | Recall | Lần chạy đúng ở case phải gọi | Lần chạy đúng ở case không được gọi |
|-------|-----------|--------|-------------------------------|-------------------------------------|
| `atk:qa` | 100% | 97.8% | 88 trên 90 | 72 trên 72 |
| `atk:verify` | 100% | 88.4% | 61 trên 69 | 69 trên 69 |

Yêu cầu kiểm tra lại bug #412 tới `atk:qa` trong cả chín lần, bằng tiếng Anh, tiếng Việt và tiếng Nhật.
Recall của `atk:verify` bằng mục trên, 61 trên 69, dù các case trượt không hoàn toàn giống nhau. Năm case
trượt ít nhất một lần, và lần trượt nào cũng là không gọi skill nào:

| Skill | Case | Số lần đúng |
|-------|------|-------------|
| `atk:qa` | "what does a developer owe QA before moving a ticket to testing" | 1 trên 3 |
| `atk:verify` | "test thực tế cái màn hình này giúp tôi" | 0 trên 3 |
| `atk:verify` | "run the feature end to end and screenshot the screens at mobile and desktop width" | 0 trên 3 |
| `atk:verify` | "confirm the job actually lands on the queue, not just that the endpoint returns 200" | 2 trên 3 |
| `atk:verify` | "run PR 82 for real and check the feature actually works" | 2 trên 3 |

Trước lần này chưa có lượt đo đủ bộ nào cho `atk:qa`, nên không biết được case trượt của skill này có phải
do thay đổi gây ra hay không.

**Thay đổi chưa commit trong repo mẫu có thể mách trước đáp án.** Lần đo đầu, yêu cầu kiểm tra lại bug tới
`atk:qa` cả 3 lần. Lúc đó repo mẫu có một file eval của `atk:qa` đã sửa mà chưa commit, và mỗi phiên đều
được cho biết tên các file đang thay đổi. Khi commit đúng thay đổi đó với một message trung tính, cả mười
lần yêu cầu đều tới `atk:verify`. Vì vậy, thay đổi dở dang trong repo mẫu không được nhắc tên skill đang đo.
