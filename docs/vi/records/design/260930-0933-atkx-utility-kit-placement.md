---
title: Bộ kit skill tiện ích thứ hai, atkx, đặt ở đâu và phụ thuộc vào atk thế nào
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-09-30
updated: 2026-10-01
ticket: none
---

# Bộ kit skill tiện ích thứ hai, atkx, đặt ở đâu và phụ thuộc vào atk thế nào

Bản tiếng Việt để đọc cho tiện. Bản gốc là
`docs/records/design/260930-0933-atkx-utility-kit-placement.md`; nếu hai bản khác nhau thì lấy bản
tiếng Anh làm chuẩn.

## Tóm tắt

Maintainer muốn có thêm một bộ kit tên là `atkx`, dành cho các skill tiện ích: không viết artifact
nào cho team, cũng không thuộc giai đoạn nào của dự án. Ứng viên đầu tiên là một skill chuyên đánh giá
skill khác. `atkx` được gọi skill của `atk`, còn `atk` không bao giờ tự gọi `atkx`.

Theo thiết kế này, `atk` chuyển vào `plugins/atk/`, còn `atkx` được tạo ngay bên cạnh ở
`plugins/atkx/`, vẫn trong repository này. Mỗi bên là một plugin hoàn chỉnh và không đọc file của bên
kia. Thực ra cũng không có cách bố trí nào khác chạy được: khi cài, chỉ thư mục của chính plugin được
chép đi, mọi thứ ở cấp trên đều bị bỏ lại.

Bản nháp đầu, viết ngày 2026-09-30, đề xuất tách hẳn một repository riêng. Đến ngày 2026-10-01,
maintainer chốt bốn điều khiến kết quả so sánh thay đổi: hai kit không dùng chung file nào, chấp
nhận để người dùng hiện tại đổi nguồn cài, chấp nhận viết lại đường dẫn, và cho đổi dạng tag. Khi đã
không cần dùng chung file, ở lại cùng repository chỉ tốn đúng những chi phí maintainer đã chấp nhận,
lại đáp ứng được một tiêu chí mà repository riêng không đáp ứng.

## Yêu cầu

Không có tài liệu yêu cầu nào. Yêu cầu được nêu ngay trong các phiên làm việc dẫn tới thiết kế này,
và được ghi lại thành các tiêu chí sau:

| # | Tiêu chí | Nguồn |
|---|----------|-------|
| AC1 | `atkx` chứa các skill tiện ích, không phụ thuộc vào artifact hay vòng đời dự án nào | maintainer, 2026-09-30 |
| AC2 | Skill của `atkx` được gọi skill của `atk` | maintainer, 2026-09-30 |
| AC3 | `atk` không bao giờ gọi hay nhắc tên skill của `atkx` | maintainer, 2026-09-30 |
| AC4 | `atkx` nằm trong repository này | maintainer, 2026-09-30, xác nhận lại 2026-10-01 |
| AC5 | Không plugin nào đọc file của plugin kia | maintainer, 2026-10-01 |

Cũng trong ngày 2026-10-01, maintainer chấp nhận ba chi phí, nên thiết kế này không bàn lại nữa: người
dùng hiện tại phải đổi nguồn cài, khoảng một nghìn chỗ ghi đường dẫn nằm ngoài các plugin phải viết
lại, và dạng tag thay đổi.

## Hiện trạng

- **Cả repository được cài thành một plugin.** `.claude-plugin/marketplace.json` chỉ khai báo một
  plugin, với `"source": "./"`. Theo `CLAUDE.md`, mục "`.atk/` in the target project", lúc cài thì thư
  mục plugin được chép nguyên trạng, nên hiện nay người dùng nào cũng nhận cả `.atk/`, `docs/`,
  `plans/` và `CHANGELOG.md`.
- **Harness tìm skill từ thư mục gốc của plugin.** Claude Code tự tìm `skills/` ở gốc plugin
  (`.claude-plugin/plugin.json` không có khóa `skills`). `.cursor-plugin/plugin.json` và
  `.codex-plugin/plugin.json` đều trỏ tới `"./skills/"`.
- **Đường dẫn bên trong kit tính từ kit.** Skill dẫn tới `../../shared/<file>.md`, còn hook xác định
  đường dẫn qua `${CLAUDE_PLUGIN_ROOT}` và `${PLUGIN_ROOT}`. Chỉ cần dời `skills/`, `shared/`, `hooks/`
  và `assets/` xuống cùng lúc là mọi đường dẫn này vẫn đúng.
- **Đường dẫn bên ngoài kit tính từ repository.** Ngày 2026-10-01, chạy `grep -rn -F "skills/"` trên
  `CLAUDE.md`, `README.md`, `docs/`, `.github/` và `.atk/` ra 1023 dòng, chưa kể `shared/` và
  `hooks/`.
- **Chỉ có một package phát hành.** `release-please-config.json` khai báo đúng một package là `"."`,
  gồm năm `extra-files` dùng chung một phiên bản, hiện là `0.0.21`. Tag không có tiền tố: `v0.0.7`,
  `v0.0.8`, cứ thế tiếp. Tín hiệu 17, ở `skills/help/references/state-signals.md:58`, đọc "tag phiên
  bản mới nhất".
- **Chỉ Claude Code có file marketplace.** `README.md:166-176` bảo người dùng Cursor chạy
  `/add-plugin atk` và người dùng Codex tìm trong `/plugins`. Ngày 2026-10-01, maintainer xác nhận
  chưa từng gửi `atk` lên marketplace có kiểm duyệt của Cursor. Như vậy dòng dành cho Cursor đang trỏ
  tới một mục không tồn tại, và dời thư mục xong cũng không phải xin lập chỉ mục lại.

Tài liệu của từng harness viết gì về repository chứa nhiều plugin, đọc ngày 2026-10-01:

| | Claude Code | Cursor | Codex |
|---|---|---|---|
| Nhiều plugin trong một repository | Có: mỗi plugin một mục trong `marketplace.json`, `source` là đường dẫn tương đối như `"./plugins/atk"` | Có: "A single Git repository can contain multiple plugins using a marketplace manifest" | Có: mỗi plugin nằm ở `$REPO_ROOT/plugins/<tên>` |
| File marketplace | `.claude-plugin/marketplace.json` | `.cursor-plugin/marketplace.json` | `.agents/plugins/marketplace.json` |
| Đường dẫn ra ngoài plugin (`..`) | Bị báo lỗi ở bước kiểm tra | Không cho phép: "no `..`, no absolute paths" | Không cho phép: đường dẫn phải "stay inside the plugin root" |
| Phụ thuộc giữa các plugin | `dependencies` trong `plugin.json`, cài từ cùng marketplace | Tài liệu không nhắc tới | Tài liệu không nhắc tới |

Nguồn: [Claude Code marketplace reference](https://code.claude.com/docs/en/plugins/marketplace-reference),
[Claude Code plugin dependencies](https://code.claude.com/docs/en/plugins/dependencies),
[Claude Code hosting](https://code.claude.com/docs/en/plugins/host-marketplace),
[Cursor plugins reference](https://cursor.com/docs/reference/plugins),
[Codex plugin packaging](https://developers.openai.com/codex/plugins/build), tất cả đọc ngày
2026-10-01.

## Tiêu chí quyết định

1. **Đáp ứng AC1 đến AC5**, quan trọng nhất là AC4 vì maintainer đã xác nhận lại.
2. **Rủi ro cho `atk`**: có thêm `atkx` thì người dùng `atk` phải nhận thêm hay mất đi gì.
3. **Độ chắc chắn về harness**: cách bố trí này có được ghi trong tài liệu của từng harness không.
4. **Khả năng đảo ngược**: sau này muốn bỏ lựa chọn này thì tốn bao nhiêu.

Chi phí phát hành và chi phí viết lại đường dẫn không còn là tiêu chí, vì maintainer đã chấp nhận cả
hai ngày 2026-10-01.

## Các phương án

### Phương án A: thư mục con `atkx/`, `atk` vẫn ở gốc (lựa chọn mặc định)

`atkx/` có manifest riêng, marketplace thêm một mục `"source": "./atkx"`, còn `atk` vẫn là `"./"`.
Phương án này sửa ít nhất, nên team nào cũng sẽ nghĩ tới nó đầu tiên.

Nó thua ở tiêu chí rủi ro cho `atk`: cài `atk` vẫn là cài cả repository, nên ai cài cũng phải nhận
thêm `atkx/`, `docs/`, `plans/` và `.atk/`. Lệnh `grep` tìm em-dash vốn quét `.`, nên sẽ quét luôn cả
`atkx/` dù chẳng ai quyết định như thế.

### Phương án B: cả hai kit nằm dưới `plugins/` (được chọn)

`plugins/atk/` và `plugins/atkx/`, mỗi thư mục là một plugin hoàn chỉnh. Thư mục gốc chỉ còn các file
marketplace và phần repository viết về chính mình: `docs/`, `plans/`, `.atk/`, `CLAUDE.md`,
`README.md`.

- **AC1 đến AC5**: đáp ứng đủ, xem mục Truy vết.
- **Rủi ro cho `atk`**: cài `atk` chỉ nhận đúng `plugins/atk/`, còn ít hơn hiện nay.
- **Độ chắc chắn về harness**: cả ba harness đều có tài liệu về cách bố trí này. Hướng dẫn của Codex
  dùng đúng dạng `plugins/<tên>`.
- **Khả năng đảo ngược**: trong `plugins/atkx/` không có gì trỏ ra ngoài, nên sau này vẫn tách được
  thành repository riêng.

### Phương án C: một repository riêng

Đây là đề xuất của bản nháp đầu. Nó vẫn tốn ít nhất, nhưng không đáp ứng AC4 là tiêu chí maintainer
đã xác nhận, còn các chi phí nó giúp tránh lại chính là những chi phí maintainer đã chấp nhận.

### Chấm điểm

| Tiêu chí | A: `atkx/` ở đây | B: `plugins/` ở đây | C: repository riêng |
|----------|------------------|---------------------|---------------------|
| AC4 | đáp ứng | đáp ứng | không đáp ứng |
| Rủi ro cho `atk` | lần cài nào cũng kéo theo `atkx/` và tài liệu của repository | chỉ cài `plugins/atk/` | không có |
| Độ chắc chắn về harness | có trong tài liệu, nhưng thư mục gốc vừa là plugin vừa là marketplace | có trong tài liệu của cả ba | repository này đã chứng minh |
| Khả năng đảo ngược | tách được `atkx/` kèm lịch sử | tách được `plugins/atkx/` kèm lịch sử | lưu trữ repository |

## Hướng được chọn: Phương án B

### Bố cục

```
.claude-plugin/marketplace.json      lists atk and atkx; the root plugin.json is deleted
.cursor-plugin/marketplace.json      new; the root plugin.json is deleted
.agents/plugins/marketplace.json     new, for Codex; .codex-plugin/ at the root is deleted
plugins/atk/
  .claude-plugin/plugin.json  .cursor-plugin/plugin.json  .codex-plugin/plugin.json
  skills/  shared/  hooks/  assets/
plugins/atkx/
  .claude-plugin/plugin.json  .cursor-plugin/plugin.json  .codex-plugin/plugin.json
  skills/
docs/  plans/  .atk/  .github/  CLAUDE.md  README.md  CHANGELOG.md  LICENSE  package.json
```

Tên plugin `atk` và tên marketplace `atk` giữ nguyên, nên người dùng hiện tại vẫn bật đúng định danh
`atk@atk` như cũ. Chỉ có `source` là trỏ sang chỗ mới.

### Không dùng chung file (AC5)

Plugin nào cần đọc file gì thì tự có đủ file đó. Quy tắc nào cả hai kit cùng cần thì viết ở cả hai nơi,
và bản trong `atkx` ghi rõ lấy từ file nào của `atk` để sau này còn đối chiếu được.

Riêng Claude Code còn cho phép làm khác: nếu `plugins/atkx/` có symlink trỏ tới một file trong
`plugins/atk/`, lúc cài symlink sẽ được thay bằng nội dung thật rồi mới chép vào cache. Tài liệu của
Cursor và Codex không nói có làm như vậy, nên kit không dùng cách này. Khi review, symlink nào nối từ
plugin này sang plugin kia đều bị từ chối.

### Cách `atkx` gọi `atk` (AC2)

- **Lúc cài, trên Claude Code.** `plugins/atkx/.claude-plugin/plugin.json` khai báo
  `"dependencies": ["atk"]`. Nhờ đó, cài `atkx` là có luôn `atk` từ cùng marketplace; còn tắt `atk` thì
  `atkx` không nạp được nữa và báo lỗi nêu rõ đang thiếu phụ thuộc nào.
- **Lúc chạy, trên mọi harness.** Tài liệu của Cursor và Codex không có trường khai báo phụ thuộc, nên
  trước khi gọi, skill của `atkx` vẫn phải kiểm tra `atk:<skill>` có trong danh sách skill đang hoạt
  động của host hay không. Nếu không có, skill in một dòng cho biết thiếu kit nào và cài ra sao, rồi
  dừng hoặc bỏ qua bước đó mà chạy tiếp, tùy `SKILL.md` của nó quy định.
- Skill của `atkx` gọi skill của `atk` bằng tên đầy đủ và chỉ truyền những tham số có trong
  `argument-hint` của skill đó. Các gate của skill được gọi, gồm bước kiểm tra profile, bước phỏng vấn
  và trạng thái phê duyệt, vẫn để người dùng tự quyết.

### Quy tắc một chiều (AC3)

`atk` thêm quy tắc `CONV-011` vào Review checklist của `CLAUDE.md`: trong `plugins/atk/` không được
nhắc tên lệnh hay skill nào của `atkx`. Mức `BLOCKING`, loại `REVIEWED`. Lệnh kiểm tra đặt cạnh lệnh
của `CONV-004`:

```bash
grep -rn "\batkx:" plugins/atk/
```

Lệnh này không được in ra dòng nào. Tài liệu ở gốc repository nói về cả repository nên được nhắc tên
cả hai kit. Quy tắc chỉ áp dụng cho phần nằm trong `atk`, tức là phần mà người chỉ cài `atk` đọc được.

### Phát hành và tag

Có hai package release-please là `plugins/atk` và `plugins/atkx`, mỗi package có phiên bản và
`extra-files` riêng. Các mục trong marketplace không ghi `version`, nên phiên bản của mỗi plugin chỉ
nằm ở một chỗ là `plugin.json`, đúng như hướng dẫn hosting của Claude Code yêu cầu.

Tag theo dạng mặc định mà release-please dùng cho monorepo, `<component>-v<version>`: `atk-v0.0.22`,
`atkx-v0.0.1`. Claude Code thì cần dạng `atk--v0.0.22` mới tìm được phiên bản khớp với khoảng phiên bản
của một phụ thuộc. Dạng này đã được kiểm tra và bị loại ngày 2026-10-01. Release-please ghi được nó
với `"tag-separator": "--"`, nhưng khi đọc lại thì dùng mẫu trong `src/util/tag-name.ts`, chỉ chấp nhận
dấu phân cách một ký tự, nên `atk--v0.0.22` bị hiểu thành component `atk-`. Tiếp đó `src/manifest.ts`
không tìm thấy package nào có component như vậy và cảnh báo `Found release tag with component 'atk-',
but not configured in manifest`. Kết quả là release-please không còn bản phát hành trước để so sánh.

Vì vậy phụ thuộc không kèm khoảng phiên bản: `"dependencies": ["atk"]`. Theo hướng dẫn về phụ thuộc
của Claude Code, chỉ ghi tên thì sẽ lấy phiên bản mà marketplace đang có. Hai plugin nằm chung một
marketplace, nên đó chính là `atk` ở cùng commit.

Với repository này, còn hai việc phải tính tới:

- **Lần phát hành đầu tiên sau khi dời thư mục.** Các tag hiện có, từ `v0.0.21` trở về trước, không ghi
  component nên package `plugins/atk` mới không nhận ra. Cách xử lý: đổi khóa trong
  `.release-please-manifest.json` thành `"plugins/atk": "0.0.21"`, và riêng cho lần phát hành này, đặt
  `last-release-sha` là commit của `v0.0.21`. Trước khi merge, chạy
  `release-please release-pr --dry-run` để xác nhận.
- **Tín hiệu 17 của `atk:help`** sẽ gặp hai dãy tag trong repository này, nên `.atk/profile.md` ghi rõ
  `atk-v*` là dãy của `atk`.

### Chuyển đổi

1. Dùng `git mv` dời `skills/`, `shared/`, `hooks/` và `assets/` vào `plugins/atk/`, cùng ba file
   `plugin.json`, tất cả trong một commit.
2. Trỏ mục của Claude Code tới `"./plugins/atk"`, thêm file marketplace cho Cursor và Codex, rồi xóa
   các file `plugin.json` ở gốc.
3. Viết lại các đường dẫn nằm ngoài plugin: `CLAUDE.md` kể cả mọi lệnh kiểm tra trong đó, `README.md`,
   `docs/` và `docs/vi/`, `.github/labeler.yml`, các issue template, `.atk/profile.md` và
   `release-please-config.json`. Hướng dẫn cài cho Cursor và Codex trong `README.md` đổi thành cài
   thẳng từ repository này, theo đúng cách mà bước 4 chứng minh là chạy được. `docs/records/` giữ
   đường dẫn cũ, vì record đã commit thì không sửa nữa.
4. Cài từ một bản clone trên máy cho cả ba harness và kiểm tra 23 skill cùng cả hai hook đều nạp được.
   Sau đó cập nhật một bản đã cài theo bố cục cũ, xem nó có chuyển sang `source` mới không. Xong bước
   này mới phát hành.
5. Thêm `plugins/atkx/` khi chưa có skill nào, rồi tới tiêu chí nhận skill, rồi mới tới skill đầu tiên,
   đúng theo thứ tự đó.

### Những gì `atkx` phải viết ra trước skill đầu tiên

Viết trong `plugins/atkx/`, hoặc trong một mục riêng của `CLAUDE.md` ở gốc:

1. **Tiêu chí nhận skill**, tức AC1 ở dạng văn bản. Skill được nhận khi chạy được mà không cần
   `.atk/profile.md`, không ghi vào repository của team bất cứ thứ gì bắt đồng đội phải review, và nêu
   rõ mình hỗ trợ đầy đủ những harness nào.
2. **Mức hỗ trợ harness của từng skill.** Muốn đo trigger thì phải có hook `PreToolUse` mô tả trong
   `docs/trigger-eval-measurement.md`. Với Codex, chưa ai thấy hook này chạy khi gọi skill; Cursor thì
   không có hook đó. Vì vậy skill nào đo trigger phải ghi "chỉ Claude Code" cho chế độ này.
3. **Lúc đầu không có hook riêng**, để người cài cả hai kit chỉ thấy lời nhắc về profile của `atk` một
   lần.

### Các mục khác

| Mục | Trả lời |
|-----|---------|
| Mô hình dữ liệu và migration | Không có dữ liệu. Cách dời file nằm ở mục Chuyển đổi |
| API contract | Cách gọi đã nêu ở trên; không có API HTTP hay API thư viện |
| Lỗi và trường hợp biên | Thiếu `atk`: trên Claude Code đã có khai báo phụ thuộc, trên harness khác thì in dòng hướng dẫn cài. Symlink giữa hai plugin: bị từ chối khi review |
| Tương thích ngược | Định danh plugin `atk@atk` giữ nguyên. Nguồn chuyển từ `./` sang `./plugins/atk`, maintainer đã chấp nhận. Tài liệu không cho biết khi cập nhật thì bản đã cài có chuyển sang nguồn mới hay không; bước 4 của mục Chuyển đổi sẽ trả lời. Nếu không, release note sẽ hướng dẫn người dùng gỡ ra cài lại, theo quyết định của maintainer ngày 2026-10-01 |
| Feature flag hoặc rollout | `N/A`: bước 4 của mục Chuyển đổi chính là gate |
| Rollback | Trước khi phát hành: revert commit dời thư mục. Sau khi phát hành: dời về chỗ cũ rồi phát hành tiếp, vì bản cài của người dùng đi theo `source` trong file marketplace. Bản phát hành sau khi dời về phải có footer `Release-As:` cao hơn phiên bản `atk-v*` lớn nhất. Nếu không, release-please sẽ đếm từ `v0.1.0` rồi đề xuất `0.1.1`, và người đang dùng `atk-v0.1.1` sẽ không bao giờ cập nhật lên bản đó. Chưa thử |
| Khả năng quan sát | `N/A` |
| Bảo mật và quyền truy cập | Bản cài `atk` không còn kèm `.atk/`, `docs/` hay `plans/`. Skill của `atkx` chạy với quyền của người dùng trên host, như mọi skill khác |
| Hiệu năng | Cài thêm skill nào thì `description` của skill đó có mặt trong ngữ cảnh của mọi phiên. `atkx` không bắt buộc, nên người chỉ dùng `atk` không tốn thêm gì |

## Truy vết

| Tiêu chí | Được đáp ứng ở đâu |
|----------|--------------------|
| AC1 | Tiêu chí nhận skill, viết trước tiên trong `atkx` |
| AC2 | Cách gọi: `dependencies` trên Claude Code, kiểm tra lúc chạy trên mọi harness |
| AC3 | `CONV-011` cùng lệnh `grep` đi kèm |
| AC4 | Bố cục |
| AC5 | Không dùng chung file, không có symlink giữa hai plugin |

## Cần quyết định

| Câu hỏi | Người trả lời |
|---------|---------------|
| ~~`atk` có nằm trong danh mục plugin của OpenAI, nơi `README.md` đang chỉ người dùng Codex tới, hay không? Nếu có, mục đó có đi theo `.agents/plugins/marketplace.json` mới không.~~ Đã trả lời ngày 2026-10-01: `atk` không có trong danh mục nào của OpenAI hay Cursor, người dùng chỉ cài từ repository này, nên dời thư mục không làm hỏng mục nào | Lam Ngoc Khuong, PM |

## Người review

- Tech Lead: Lam Ngoc Khuong, người duyệt. `.atk/profile.md` không ghi BrSE hay SRE nào cho repository
  này, nên không cần thêm chữ ký.

ADR: `docs/adr/0001-atk-and-atkx-as-sibling-plugins.md`.
