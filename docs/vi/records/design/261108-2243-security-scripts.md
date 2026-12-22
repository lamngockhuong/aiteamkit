---
title: atk:security scripts - lịch sử git, chuỗi cung ứng và độ sẵn sàng bàn giao
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-08
updated: 2026-11-09
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-11-09, qua chỉ thị cho agent.

# atk:security scripts - lịch sử git, chuỗi cung ứng và độ sẵn sàng bàn giao

## Tóm tắt

`atk:security` chỉ đọc code tại một commit. Nó không đọc lịch sử, trong khi một khóa đã xóa từ năm ngoái vẫn
còn trong mọi bản clone. Chuỗi cung ứng CI thì có tên trong checklist nhưng không có bước nào kiểm tra. Khách
hàng nhận bàn giao repository là nhận cả lịch sử đó, vậy mà trước khi giao cũng không ai kiểm tra hai thứ này.
Thiết kế này thêm cho `atk:security` hai script Node, và đây là `scripts/` đầu tiên của một skill `atk`.
`history-scan.mjs` quét mọi commit của mọi ref để tìm chuỗi có dạng bí mật, file credential, và khi được yêu
cầu thì tìm cả email nhân viên lẫn host nội bộ. `supply-chain-scan.mjs` đọc workflow CI, manifest và lockfile
trong phạm vi. Cả hai in ra JSON, không bao giờ in giá trị đã khớp, không gọi mạng, và nếu quét chưa xong thì
báo là chưa xong. Phần đánh giá vẫn nằm trong references: mỗi kết quả có ý nghĩa gì đối với các tài sản đã xác
định ở bước 1. Cờ mới `--delivery` quét thêm lịch sử để tìm danh tính và host, kết thúc bằng `READY` hoặc
`NOT READY`, rồi liệt kê các lựa chọn cho người phụ trách mà không tự chạy lựa chọn nào. Báo cáo của chế độ này
được ghi vào chỗ git bỏ qua, vì một báo cáo liệt kê những gì đang rò rỉ thì không được giao đi cùng repository.

## Yêu cầu

Plan `plans/261108-2058-security-supply-chain-history-delivery/plan.md` (chỉ có trên máy, không commit), mục 1,
với các tiêu chí nghiệm thu do Lam Ngoc Khuong xác nhận ngày 2026-11-08. Thiết kế này trả lời các tiêu chí sau:

- **AC6.** `atk:security` quét chuỗi cung ứng của CI và dependency bằng một script Node, rồi phân loại kết quả
  theo một reference riêng.
- **AC7.** `atk:security` quét toàn bộ lịch sử git để tìm bí mật bằng một script Node. Kết quả gồm commit, đường
  dẫn, dòng và dạng, không bao giờ có giá trị, và cho biết `HEAD` còn giữ nó hay không.
- **AC8.** Có một chế độ bàn giao để kiểm tra repository trước khi giao cho khách hàng. Chế độ này kết thúc bằng
  `READY` hoặc `NOT READY` và liệt kê các lựa chọn cho người phụ trách, không chạy lựa chọn nào.
- **AC9.** Mục 6 đến mục 8 phải có thiết kế đã duyệt và ADR, vì đây là `scripts/` đầu tiên trong một skill
  `atk`.

AC1 đến AC5 nói về khuôn dạng của record và đã hoàn thành ở phase 1 (commit `ecaa39f` trên
`feat/security-record-reach-chains-titles`). Thiết kế này dùng khuôn dạng đó, không thay đổi gì.

Những điều Lam Ngoc Khuong đã quyết ngày 2026-11-08, trước thiết kế này: kiểm tra bàn giao là một cờ của
`atk:security`, không phải một bước của `atk:release`; phần quét lịch sử và quét chuỗi cung ứng là script Node,
có thiết kế và ADR, không phải khối `sh`.

## Hiện trạng

- `plugins/atk/skills/security/SKILL.md:106` đến `:127`, bước 2 Kiểm tra tự động: có dependency, quét bí mật trên
  các file được track (`:118`) và cấu hình. Không có gì đọc lịch sử hay workflow CI.
- `plugins/atk/skills/security/references/threat-checklist.md:104`: "Secrets in history" chỉ chạy khi dự án có sẵn
  công cụ quét lịch sử; nếu không thì record ghi là chưa quét lịch sử. Dòng `A03:2025` ở `:133` có nhắc tới action
  cố định phiên bản, quyền của workflow và đường một bí mật đi vào step, nhưng không bước kiểm tra nào cho ra
  những thông tin đó.
- `plugins/atk/shared/secret-scan.md:44` đến `:180` là phần quét, gồm một khối `sh`. Các dạng bí mật là biểu thức
  chính quy awk ở `:105` đến `:126`; các đường dẫn mà chỉ riêng tên đã là một finding thì nằm ở các glob từ `:55`
  đến `:60` và bảng ở `:316`. Dòng `:370` nói rõ rằng nó không thấy được bí mật đã nằm trong lịch sử.
- `plugins/atkx/skills/doc-audit/scripts/cite-check.mjs` đã chép lại một phần của file đó: bảng ở `:316`, dưới
  dạng một mảng có đánh dấu, và `tests/verify.sh:289` đến `:299` kiểm tra bản chép luôn khớp bản gốc. Từ
  `tests/verify.sh:301` trở đi, fixture được dựng trong một repository tạm lúc chạy test; những giá trị không được
  rò rỉ thì ghép từ nhiều mảnh, nên không file nào đã commit chứa chúng.
- `plugins/atkx/skills/doc-audit/SKILL.md:160` chạy script theo dạng `node <this skill>/scripts/<name>.mjs`.
  `docs/adr/0002-skill-eval-scripts-for-repeatable-checks.md` đặt ra các điều kiện: chỉ dùng Node, chỉ dành cho
  bước kiểm tra mà lần nào cũng phải ra cùng kết quả, phần đánh giá nằm trong references, và host không có Node
  thì được báo là thiếu những gì.
- `CLAUDE.md:136` đến `:140` và `docs/system-architecture.md:480`: từ 2026-10-14, skill `atk` được phép có
  `scripts/`, skill đầu tiên làm vậy phải có thiết kế và ADR riêng; hiện chưa có skill nào.
- `plugins/atk/shared/artifact-paths.md:157`, dòng security: record được commit dưới `docs/records/security/`.
  Record ở đó commit vào chính repository mà nó mô tả, tức là đúng repository sẽ bàn giao.
- `plugins/atk/shared/project-profile.md:180`: profile chỉ có đúng bảy mục, nên muốn ghi danh sách domain của công
  ty vào đó thì phải đổi giao ước của file.

## Tiêu chí quyết định

1. **Lặp lại được.** Cùng một repository thì lần chạy nào, harness nào cũng ra cùng kết quả.
2. **Không lộ giá trị.** Không giá trị nào script khớp được lọt vào đầu ra, vào phiên hay vào record.
3. **Chạy được ở mọi nơi kit chạy.** Windows, macOS, Linux, không cần công cụ nào dự án chưa có.
4. **Không gửi gì ra ngoài.** Dòng trong record nói không có request nào gửi ra ngoài máy phải luôn đúng.
5. **Bảo trì.** Mỗi quy tắc một nguồn; buộc phải chép thì có bước kiểm tra giữ cho khớp.
6. **Công sức.** Tốn bao nhiêu để làm và để review.

## Các phương án

### Phương án A: khối `sh` trong references, giống phần quét bí mật (lựa chọn mặc định)

Với loại kiểm tra lần nào cũng ra cùng kết quả, kit đã có tiền lệ là `shared/secret-scan.md`: một khối `sh`, chạy
được ở mọi nơi. Chỉ cần thêm chế độ `history`, đưa `git log -p --all` qua đúng chương trình awk đó, là dùng lại
được mọi dạng mà không phải chép gì. Nhưng phương án này không đáp ứng được hai phần quét còn lại: chúng cần đọc
YAML của workflow, JSON và TOML của lockfile, cần tính khoảng cách chỉnh sửa để tìm typosquat, tức là cần một
chương trình thực sự chứ không phải vài lệnh nối bằng pipe. Ngoài ra, khi awk chạy trên lịch sử lớn mà dừng giữa
chừng thì chỉ có mã thoát để báo. Lam Ngoc Khuong loại phương án này ngày 2026-11-08.

### Phương án B: dựa vào công cụ quét dự án đã có

Giữ nguyên phần hướng dẫn hiện nay: quét lịch sử bằng gitleaks hoặc trufflehog, workflow bằng zizmor, dependency
bằng osv-scanner, và chỉ chạy khi dự án đang dùng, như `threat-checklist.md:11` đang ghi. Không phải làm gì thêm.
Nhưng phần lớn dự án không dùng công cụ nào trong số này, nên record cứ ghi mãi "chưa quét"; còn khi có dùng thì
hai dự án lại nhận hai câu trả lời khác nhau cho cùng một câu hỏi.

### Phương án C: hai script Node và một module dùng chung (được chọn)

`plugins/atk/skills/security/scripts/history-scan.mjs` và `supply-chain-scan.mjs`, cùng import
`scripts/lib/secret-shapes.mjs`. Chỉ dùng thư viện chuẩn của Node và `git`, truyền tham số bằng mảng, không qua
shell. Kết quả là JSON trên stdout. Dự án có sẵn công cụ quét thì công cụ đó vẫn chạy song song và được nêu trong
record; script là mức tối thiểu, không thay thế công cụ của dự án.

### Bảng so sánh

| Tiêu chí | A: khối `sh` | B: công cụ của dự án | C: script Node |
|-----------|----------------|---------------------|-----------------|
| Lặp lại được | Được với bí mật, phần còn lại không có parser | Không, mỗi công cụ một khác | Được |
| Không lộ giá trị | Đạt, theo quy tắc sẵn có của phần quét | Tùy đầu ra của công cụ | Đạt, có test bảo đảm |
| Chạy được ở mọi nơi | Cần `sh` và awk | Chỉ nơi đã cài | Cần Node, như các hook |
| Không gửi gì ra ngoài | Đạt | Một số công cụ tải advisory về | Đạt, có test bảo đảm |
| Bảo trì | Một bản duy nhất của các dạng | Không phải bảo trì gì | Các dạng phải chép, có bước kiểm tra giữ cho khớp |
| Công sức | Ít cho lịch sử, nhiều cho phần còn lại | Không có | Trung bình |

## Cách tiếp cận được chọn: Phương án C

### Bố cục

```
plugins/atk/skills/security/
  scripts/history-scan.mjs        every commit of every ref: secrets, credential files, identities, hosts
  scripts/supply-chain-scan.mjs   workflows, manifests, lockfiles of the tracked tree
  scripts/lib/secret-shapes.mjs   the shapes and the credential-file globs, restated from shared/secret-scan.md
  references/supply-chain.md      triage of each candidate kind, and what the script cannot see
  references/delivery-readiness.md  the delivery triage table, the verdict rule, the owner's options
  references/popular-packages.tsv   names typosquat candidates are measured against, per ecosystem
tests/security-fixtures/          fixture inputs; the git histories are built at test time
```

### Điểm quyết định 1: lấy các dạng bí mật từ đâu

Chép lại vào `scripts/lib/secret-shapes.mjs`, mỗi dạng kèm đúng nhãn mà `shared/secret-scan.md` in ra. Bản chép
được giữ khớp với bản gốc bằng cách so hành vi, không so câu chữ: biểu thức awk ở `secret-scan.md:105` đến `:126`
và biểu thức JavaScript viết theo hai cú pháp khác nhau (`[[:space:]]` và `\s`) nên không so được như chuỗi. Vì
vậy `tests/verify.sh` dựng một fixture lúc chạy test, mỗi dòng khớp đúng một dạng hoặc không khớp dạng nào, rồi
đưa cho cả chế độ `tree` của khối `sh` lẫn module; chỉ cần một dòng nhận nhãn khác nhau là báo lỗi. Riêng glob của
file credential là một mảng có đánh dấu, đối chiếu nguyên văn với `secret-scan.md:55` đến `:60`, như cách
`cite-check.mjs` đang được kiểm tra.

Ngoài các dạng, phần quét lịch sử còn phải giữ những điều khác của khối `sh`. Cách xử lý các file mà quy tắc 9 nêu
tên cũng được chép lại và áp dụng cho lịch sử. Nội dung của các file đó bị loại khỏi luồng diff bằng pathspec và
không bao giờ được đọc (`secret-scan.md:62`, `:67`). Một lượt riêng chỉ đọc tên file trên mọi commit sẽ báo từng
file như vậy đã từng được thêm vào, và từng file đã đổi tên hay sao chép sang một tên không còn khớp, dùng `-M` và
`-C` như ở `secret-scan.md:79` đến `:83`. File nằm cạnh một file `.pub` cùng tên cũng bị báo, và file `.sql` hoặc
`.csv` có blob trên một megabyte cũng vậy, đo bằng `git cat-file -s` chứ không bao giờ mở ra, như ở `:69` đến
`:73`. Khối private key thì được theo dõi qua nhiều dòng, như ở `:165` đến `:167`. Fixture ở điểm quyết định 6 có
đủ từng trường hợp này, nên nếu script đọc nội dung file môi trường hoặc để lọt một file vì đổi tên thì sẽ có bước
kiểm tra báo lỗi.

Đã loại: đọc `secret-scan.md` lúc chạy. Làm vậy script phụ thuộc vào bố cục của một file Markdown, và chỉ cần ai
đó sửa phần văn của file là phần quét hỏng ở dự án của mọi người dùng, mà không có test nào chặn trước.

### Điểm quyết định 2: danh tính và host nội bộ, và cách đưa domain của công ty vào script

`--delivery` gọi `history-scan.mjs` với thêm `--identities`, còn các domain nội bộ truyền qua
`--internal <domain>[,<domain>]`. Danh sách domain không được lưu lại. Nếu người dùng không đưa, lần chạy tự lấy
từ lịch sử, gồm domain trong email của committer và author cùng host của remote, rồi đưa ra làm đề xuất trong một
câu hỏi và chạy tiếp khi được trả lời. Báo cáo ghi rõ ai đã xác nhận danh sách. Một host được báo khi thuộc một
trong ba trường hợp: kết thúc bằng domain đã xác nhận; là địa chỉ riêng (`10.0.0.0/8`, `172.16.0.0/12`,
`192.168.0.0/16`, `fc00::/7`) hoặc tên loopback khác `localhost`; hoặc kết thúc bằng `.internal`, `.local`,
`.corp` hay `.lan`.

Phiên đọc được stdout, nên những gì in ra đó bị giới hạn. Email in thành `<redacted: email>@<domain>`, không bao
giờ in phần trước dấu @, vì phần đó cho biết là ai, còn để phân loại thì chỉ cần domain. Host in thành
`<redacted: host>.<domain>` nếu thuộc domain đã xác nhận, nếu không thì chỉ in loại, `private address` hoặc
`internal suffix`, không bao giờ in đầy đủ. Người phụ trách thì phải tìm và đánh giá được từng host, nên host đầy
đủ chỉ ghi vào file chỉ định bằng `--detail <path>`. Script tự ghi file này vào thư mục báo cáo ở điểm quyết định
4, và phiên không bao giờ đọc nó; stdout chỉ cho biết đường dẫn và số lượng.

Đã loại: một dòng trong profile, vì `project-profile.md:180` không cho thêm mục mới mà danh sách này chỉ có một
skill đọc; và một file override, vì override chứa chỉ dẫn cho skill chứ không chứa dữ liệu.

### Điểm quyết định 3: phiên bản đầu của phần quét chuỗi cung ứng

Chỉ đọc các file được track (`git ls-files`), trong phạm vi mà lần chạy đã xác định:

| Hệ sinh thái | Đọc | Ứng viên |
|-----------|------|------------|
| GitHub Actions | `.github/workflows/*.yml`, `.yaml`, và composite `action.yml` cục bộ | `uses:` của bên thứ ba không cố định vào commit 40 ký tự hex; `pull_request_target`, có đánh dấu khi một job checkout head của pull request; `${{ github.event.* }}` hoặc `${{ github.head_ref }}` nằm trong `run:`; `secrets: inherit` truyền vào một reusable workflow; không có `permissions:` ở cấp workflow hay job |
| npm, pnpm, yarn | `package.json`, `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `.npmrc` | dependency có install script (`hasInstallScript` trong lockfile v2 hoặc v3); dependency không có scope trong khi `.npmrc` đặt registry khác registry công khai; manifest không có lockfile; ứng viên typosquat |
| Python | `requirements*.txt`, `pip.conf`, `pyproject.toml`, `poetry.lock`, `uv.lock` | `--extra-index-url` hoặc `extra-index-url`; file requirements không có hash hoặc không có lockfile; ứng viên typosquat |

Gặp hệ sinh thái hay hệ thống CI khác trong phạm vi thì ghi tên vào `not_scanned`, không bao giờ lặng lẽ bỏ qua.
Ứng viên typosquat là tên cách một tên trong `references/popular-packages.tsv` một hoặc hai bước chỉnh sửa, và bản
thân nó không có trong danh sách. Danh sách là file `.tsv` theo CLAUDE.md, mục "Skill folder layout", gồm các
trường `ecosystem`, `name`, `checked`. Maintainer của kit cập nhật danh sách trước mỗi bản phát hành có đụng tới
nó, và script in ra ngày `checked` cũ nhất đã dùng. YAML được đọc bằng một bộ đọc nhỏ theo từng dòng nằm ngay trong
script, đủ cho các dạng kể trên; workflow nào không đọc được thì báo ra chứ không đoán. Không thêm dependency nào.

### Điểm quyết định 4: cờ bàn giao và nơi ghi báo cáo

`--delivery`. Báo cáo và file `--detail` ghi vào `<docs root>/derived/security/delivery/`. Thư mục này được giữ
ngoài git bằng một file ignore chứa `*` ngay bên trong, thiếu thì tạo, có rồi thì không bao giờ ghi đè, sau đó xác
nhận bằng `git check-ignore -q`. Đây là cách `shared/artifact-paths.md:144` và `:372` đã dùng, cần thiết vì
`docs/derived/` vẫn được track trừ khi dự án tự ignore (`:308`). Nếu kiểm tra không đạt, do một dòng phủ định trong
`.gitignore` của dự án thắng file ignore, lần chạy nói rõ và không ghi gì. Không có phương án dự phòng ghi vào thư
mục tạm, vì khởi động lại máy là mất, và trên Windows không đặt riêng tư được. Record bảo mật của cùng lần chạy,
nếu có viết, chỉ ghi kết luận, số lượng theo loại và đường dẫn của báo cáo, không ghi commit, đường dẫn, domain hay
host nào.

File bị ignore vẫn đi theo khi người ta sao chép hoặc nén cả thư mục làm việc. Vì vậy báo cáo nói rõ: bàn giao
repository bằng cách nào là câu hỏi dành cho người phụ trách, và nếu giao bằng bản sao hay file nén thì phải xóa
thư mục đó trước. `references/delivery-readiness.md` ghi điều này cùng với các lựa chọn.

Đã loại: đưa vào một mục của record bảo mật, hoặc viết một record riêng dưới `docs/records/security/`. Cả hai đều
được commit vào chính repository sắp giao, tức là đưa cho khách hàng danh sách những gì đang rò rỉ kèm luôn thứ bị
rò rỉ. `shared/artifact-paths.md` có thêm một dòng trong nhóm derived.

### Điểm quyết định 5: contract của đầu ra và mã thoát

Mỗi script in ra một đối tượng JSON:

```json
{
  "tool": "history-scan", "version": 1, "complete": true, "incomplete_reason": null,
  "scanned": { "refs": 12, "commits": 3480, "binary_skipped": 41 },
  "hits": [ { "kind": "secret", "shape": "AWS access key", "commit": "a1b2c3d", "path": "config/prod.js", "line": 14, "at_head": "removed" } ],
  "not_scanned": []
}
```

`at_head` là `present` khi `HEAD` còn đúng dòng đó ở đường dẫn đó, là `removed` khi đường dẫn còn nhưng không có
dòng nào trùng, và là `path-gone` khi đường dẫn không còn. Script tự so sánh bên trong, không in ra dòng đó, cũng
không in hash của nó, vì bí mật ngắn thì có thể dò ngược từ hash bằng cách thử lần lượt. Các loại kết quả gồm
`secret`, `credential-file`, `email`, `host`. `supply-chain-scan` dùng loại `candidate`, có trường `rule` nêu dòng
tương ứng trong bảng ở điểm quyết định 3, kèm `path` và `line`; nếu là index hay registry thì có thêm host, đã bỏ
mọi user và mật khẩu. Không bao giờ in một dòng của manifest hay file cấu hình, vì `.npmrc`, `pip.conf` và URL của
index có thể chứa thông tin đăng nhập. Nếu trên dòng như vậy có dạng bí mật thì đó là finding của phần quét `tree`,
không phải của script này.

Dù người dùng cấu hình git thế nào, script cũng yêu cầu git xuất ra đúng một dạng, như khối `sh` đang làm
(`secret-scan.md:64` đến `:65`): `-c core.quotePath=false -c log.showSignature=false
-c diff.noprefix=false`, và `--no-color --no-ext-diff --no-textconv --src-prefix=a/
--dst-prefix=b/`. Nhờ vậy textconv driver hay git-crypt không thể làm cho máy này đọc ra nội dung khác máy kia.
Commit merge được đọc với `-m`, so với từng commit cha, nên bí mật thêm vào lúc giải quyết xung đột vẫn bị phát
hiện. Dòng mà merge chỉ mang sang từ commit cha thì báo một lần, tại commit đầu tiên thêm nó.

`scanned.refs` liệt kê tên các ref đã quét. Bản clone chỉ có những gì đã fetch, nên nhánh trên remote chưa từng
fetch, hay ref riêng của host như `refs/pull/*`, không được quét, và không có mạng thì script không thể biết là
chúng tồn tại. Vì vậy đầu ra ghi bản clone có những remote nào và mỗi remote được fetch lần cuối lúc nào, lấy từ
`FETCH_HEAD` nếu có, và không khẳng định gì ngoài các ref đã liệt kê.

Mã thoát `0`: đã quét xong, bất kể tìm thấy gì. Mã `3`: có chạy nhưng chưa xong, do shallow clone, do có ref không
đọc được hoặc do hết giới hạn thời gian, kèm `complete: false` và lý do. Mã `2`: không chạy được, do không phải
repository, thiếu `git` hoặc có tham số không hợp lệ. Theo bước 2 của `SKILL.md`, skill báo `3` là mới xong một
phần, `2` là chưa chạy, và không bao giờ báo hai trường hợp này là sạch. Mọi tình huống khác, như tiến trình bị
host dừng, mã thoát khác, hay đầu ra không phải một đối tượng JSON trọn vẹn, đều báo là chưa chạy, và không lấy gì
trong đó làm kết quả.

### Điểm quyết định 6: fixture và test

`tests/security-fixtures/` chứa những đầu vào commit được mà không sợ lộ gì: file workflow, manifest và mẫu danh
sách tên phổ biến. Mọi lịch sử git và mọi giá trị có dạng bí mật đều do `tests/verify.sh` dựng trong thư mục tạm
lúc chạy test, giá trị ghép từ nhiều mảnh như ở `tests/verify.sh:301`, nên không file nào đã commit chứa chúng. Các
bước kiểm tra gồm: phần quét lịch sử báo `removed` cho bí mật đã commit rồi xóa, `present` cho bí mật vẫn còn, tìm
được file credential từng được commit, và tìm được một email cùng một host nội bộ khi có `--identities`; tìm được
bí mật chỉ được thêm lúc giải quyết xung đột của một merge; tìm được file môi trường đã commit, đổi sang tên không
còn khớp, rồi xóa; tìm được khóa nằm cạnh một file `.pub`; kết quả không đổi khi fixture cấu hình `diff.noprefix`,
`core.quotePath` và một textconv driver; stdout và stderr của cả hai script không có giá trị nào, không có phần
trước dấu @ của email nào, không có host đầy đủ nào, và không dòng nào của file môi trường bị đọc; shallow clone
thì thoát với mã `3`; các dạng khớp với khối `sh` (điểm quyết định 1); phần quét chuỗi cung ứng báo đủ từng ứng
viên ở điểm quyết định 3, in URL của index có thông tin đăng nhập sau khi đã bỏ thông tin đó, và ghi hệ sinh thái
lạ vào `not_scanned`. Trên Windows, script chạy bằng `node`, với `git` lấy từ `PATH`; còn `tests/verify.sh` vẫn
chạy trong shell POSIX như hiện nay.

### Điểm quyết định 7: không dùng mạng

Cả hai script đều không import `http`, `https`, `net`, `tls`, `dgram` và không gọi `fetch`; `tests/verify.sh` dùng
grep tìm các tên này trong hai script và module. Dữ liệu advisory không bao giờ được tải về: thông tin về gói độc
hại hay lỗ hổng chỉ lấy từ công cụ quét mà dự án đang chạy, theo dòng Malicious packages của phase 1.

### Skill dùng hai script này thế nào

- Bước 2 có thêm mục History: chạy `history-scan.mjs` trên mọi ref, bên cạnh phần quét `tree`. Harness nào chạy
  nền được thì chạy nền, để giới hạn thời gian mỗi lệnh của host không cắt ngang một lần quét dài; không thì
  chạy trực tiếp, và nếu bị dừng thì coi là chưa chạy, theo điểm quyết định 5. Kết quả có `at_head: removed` hoặc
  `path-gone` là Critical cho đến khi người phụ trách đổi credential, theo một câu mới ở dòng Secrets in history
  của `threat-checklist.md`; dòng này cũng bỏ cụm "chỉ khi dự án đã có công cụ quét". Record ghi commit, đường
  dẫn, dòng và dạng.
- Bước 2 có thêm mục Supply chain: chạy `supply-chain-scan.mjs`, rồi phân loại từng ứng viên theo
  `references/supply-chain.md`, dựa vào các tài sản ở bước 1. Reference này cũng nêu những gì script không thấy
  được: quyền cấp cho workflow trong cài đặt repository, self-hosted runner trên repository công khai, và secret
  dùng chung của tổ chức.
- `--delivery` chạy bước 1 với phạm vi là toàn bộ repository, chạy cả hai script cùng `--identities`, rồi kết luận
  theo `references/delivery-readiness.md`. Kết luận là `NOT READY` khi còn bí mật, file credential, email hay host
  nội bộ chưa xác nhận nào chưa xử lý; và khi người phụ trách chưa xác nhận các ref mà script liệt kê là tất cả
  ref sẽ bàn giao, vì ref mà bản clone chưa từng fetch thì chưa được quét (điểm quyết định 5). Host của chính
  khách hàng là thứ cần xác nhận, không phải rò rỉ. Các lựa chọn đưa ra cho người phụ trách, không lựa chọn nào
  được tự chạy: đổi credential trước, bàn giao một lịch sử mới, viết lại lịch sử, ánh xạ danh tính.
- Không có Node thì từng script được báo là chưa chạy, và record vẫn ghi lịch sử là "chưa quét".

### Mô hình dữ liệu và migration

`N/A`: không có kho dữ liệu. Khuôn dạng record là của phase 1.

### Contract của API

JSON ở điểm quyết định 5 là giao ước giữa script và references của skill, có phiên bản ở trường `version`. Nó
không phải giao diện công khai của kit.

### Tương thích ngược

Chỉ thêm, không đổi gì cũ. Record viết trước thay đổi này vẫn hợp lệ. Dự án có override cấm một bước thì bước đó
vẫn bị cấm: script chạy theo workflow của skill, nên override bỏ được chúng như bỏ mọi bước kiểm tra tự động khác,
và record ghi rõ điều đó.

### Phát hành và rollback

Gồm phase 3, 4 và 5 của plan, mỗi phase một lần merge, và chúng phụ thuộc lẫn nhau.
`scripts/lib/secret-shapes.mjs` và phần sửa tài liệu nói rằng skill `atk` có script sẽ đi cùng phase nào merge
trước trong hai phase 3 và 4; còn phase 5 thì gọi script của phase 3. Rollback làm theo thứ tự ngược lại: phase 5
trước phase 3; module và phần sửa tài liệu chỉ gỡ khi không còn script nào. Không có dữ liệu lưu lại nào phụ thuộc
vào script, nên revert xong thì workflow trở về "lịch sử chưa quét". Người dùng chỉ nhận được bản revert qua một
bản phát hành mới của `atk`, do release-please tạo từ `main`; ai không cập nhật thì vẫn giữ các script đang có.

### Khả năng quan sát

JSON có số lượng, `complete` và `not_scanned`; bảng Checks run của record dẫn lại các giá trị này.

### Ảnh hưởng đến bảo mật và quyền

Hai script chỉ đọc repository, chỉ khởi chạy `git` và không gửi gì đi. Chúng ghi ra stdout; riêng
`history-scan.mjs` còn ghi file `--detail` của điểm quyết định 2 vào thư mục bị ignore ở điểm quyết định 4, ngoài
ra không ghi vào đâu khác. Mọi thứ trên stdout đều đi vào phiên và bản ghi của phiên, vì vậy stdout không có giá
trị nào, không có phần trước dấu @ của email và không có host đầy đủ. Đầu ra nêu commit, đường dẫn và dòng có bí
mật, bản thân điều đó đã nhạy cảm; báo cáo bàn giao nằm ở nơi quy định tại điểm quyết định 4, còn record bảo mật
giữ cách che dữ liệu của phase 1.

### Hiệu năng

Phần quét lịch sử là một luồng `git log -p -m --all` với các tùy chọn ở điểm quyết định 5, cộng một lượt chỉ đọc
tên cho các file ở điểm quyết định 1. Đầu ra được đọc từng dòng, không nạp cả lịch sử vào bộ nhớ. Thời gian chạy
tỉ lệ thuận với số dòng được thêm trong lịch sử; repository có hàng chục nghìn commit dự kiến mất vài phút. Có
`--max-seconds <n>` thì hết giờ script dừng với mã `3` thay vì chạy mãi.

## Truy vết

| Tiêu chí | Được trả lời ở đâu |
|-----------|-----------------------------|
| AC6 | Điểm quyết định 3, `references/supply-chain.md`, mục Supply chain |
| AC7 | Điểm quyết định 1, `at_head` ở điểm quyết định 5, mục History |
| AC8 | Điểm quyết định 2 và 4, `references/delivery-readiness.md`, `--delivery` |
| AC9 | Thiết kế này và ADR 0017 |

## Câu hỏi mở

Không có.

### Đã trả lời

| Câu hỏi | Câu trả lời | Người trả lời | Ngày |
|---------|-------------|---------------|------|
| Nên có giới hạn thời gian mặc định, hay chỉ giới hạn khi có `--max-seconds`? | Không có giới hạn mặc định; chỉ `--max-seconds` mới làm script dừng giữa chừng | Lam Ngoc Khuong | 2026-11-09 |

## Pre-review objections

Mỗi vai trò có một agent đọc bản nháp và nêu ý phản biện. Đây là góc nhìn mô phỏng, không phải review và cũng không phải phê duyệt.

| ID | Vai trò | Mục | Ý phản biện | Trả lời |
|----|------|---------|-----------|--------|
| O1 | TL, Góc nhìn bảo mật | Điểm quyết định 5, Hiệu năng | Bản nháp không nêu tùy chọn nào của git, nên textconv driver, git-crypt, `diff.noprefix` hay `core.quotePath` làm mỗi máy đọc ra một khác; `git log -p` lại không in diff cho merge, nên bí mật thêm vào lúc giải quyết xung đột bị bỏ sót mà vẫn báo `complete: true` | Changed: điểm quyết định 5 nêu rõ các tùy chọn, theo `secret-scan.md:64`, và đọc merge với `-m`; điểm quyết định 6 có test cho merge và cho từng cấu hình |
| O2 | Góc nhìn bảo mật | Điểm quyết định 5, Điểm quyết định 4 | `--all` chỉ quét các ref đã fetch, nên nhánh chưa fetch hay `refs/pull/*` của host không bao giờ được quét, trong khi kết luận vẫn trông như đã quét đủ | Changed: điểm quyết định 5 liệt kê các ref đã quét và các remote kèm lần fetch cuối; `--delivery` giữ `NOT READY` cho tới khi người phụ trách xác nhận các ref đã liệt kê là tất cả những gì sẽ bàn giao |
| O3 | Góc nhìn bảo mật | Điểm quyết định 2, Điểm quyết định 5 | Phiên và bản ghi của phiên đều đọc stdout, mà stdout lại có đầy đủ host nội bộ và các domain đã xác nhận, trái với tiêu chí 2 | Changed: stdout chỉ có `<redacted: host>.<domain>` hoặc tên loại; host đầy đủ chỉ ghi vào file `--detail` trong thư mục bị ignore |
| O4 | Góc nhìn bảo mật | Điểm quyết định 3, Điểm quyết định 5 | Ứng viên chuỗi cung ứng nằm trên dòng URL của index hoặc dòng của `.npmrc` có thể làm lộ thông tin đăng nhập trong dòng đó | Changed: mỗi ứng viên chỉ gồm đường dẫn, dòng, quy tắc và host đã bỏ thông tin đăng nhập, không bao giờ in nội dung dòng; điểm quyết định 6 có test cho điều này |
| O5 | TL | Điểm quyết định 1 | Nếu chỉ chép lại các dạng thì hoặc script đọc qua nội dung mọi file môi trường từng commit, hoặc bỏ sót file đã đổi tên trong lịch sử, và mất luôn quy tắc về `.pub` cùng quy tắc về file dump lớn | Changed: điểm quyết định 1 chép lại cả cách xử lý theo quy tắc 9, áp dụng cho lịch sử, và điểm quyết định 6 có test cho từng phần |
| O6 | TL | Điểm quyết định 4 | `docs/derived/` mặc định được track, nên phương án dự phòng bằng thư mục tạm sẽ thành đường đi thường gặp, mà thư mục đó mất khi khởi động lại và không riêng tư trên Windows; file nén của thư mục làm việc thì mang theo cả báo cáo đã ignore | Changed: đặt file ignore chứa `*` trong thư mục của báo cáo, không có dự phòng, và báo cáo cùng reference của nó đều cảnh báo về bàn giao bằng bản sao |
| O7 | TL | Skill dùng hai script này thế nào, Hiệu năng | Không có giới hạn mặc định thì một lần quét dài sẽ bị giới hạn thời gian mỗi lệnh của host dừng lại, không để lại JSON nào, và có thể bị hiểu là sạch | Changed: harness nào chạy nền được thì quét ở chế độ nền, và mọi kết quả không phải một đối tượng JSON trọn vẹn với mã thoát `0`, `2` hoặc `3` đều coi là chưa chạy; quyết định không có giới hạn mặc định vẫn giữ |
| O8 | TL | Phát hành và rollback | Ba phase dùng chung một module và phụ thuộc nhau, nên revert một lần merge có thể làm hỏng lần khác, và người dùng chỉ nhận được bản revert qua một bản phát hành | Changed: phần phát hành nêu rõ chỗ phụ thuộc, thứ tự ngược và cách bản revert đến được người dùng |

Có hai agent đã chạy, Tech Lead và góc nhìn bảo mật. Cả hai đều là agent tìm kiếm chỉ đọc của harness, dùng model
mặc định vì profile không ghi model cho agent review; phiên bản kit đang cài chưa có agent
`atk:read-only-reviewer`. Không chạy cho các vai trò QA, SRE và BrSE/BA, vì `.atk/profile.md` không ghi ai ở các
vai trò này là người review thiết kế. Nêu ra 10 ý phản biện, gộp 3 ý thành một, loại 0.

## ADR

`docs/adr/0017-security-scripts-for-history-and-supply-chain.md`.

## Người review

Lam Ngoc Khuong, Tech Lead, phê duyệt. `.atk/profile.md` không ghi SRE hay người phụ trách bảo mật nào.
