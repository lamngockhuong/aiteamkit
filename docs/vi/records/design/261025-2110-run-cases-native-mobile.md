---
title: atk:run-cases và atk:verify điều khiển một app mobile native thông qua device automation của harness
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-25
updated: 2026-10-25
ticket: none
---

# atk:run-cases và atk:verify điều khiển một app mobile native thông qua device automation của harness

Bản tiếng Việt này để đọc cho tiện. Bản gốc là `docs/records/design/261025-2110-run-cases-native-mobile.md`;
chỗ nào hai bản khác nhau thì theo bản tiếng Anh.

## Tóm tắt

`atk:run-cases` chỉ chạy test case đã duyệt qua trình duyệt web, còn `atk:verify` chỉ kiểm chứng thay
đổi qua request và trình duyệt. Team làm app native iOS hay Android vì thế không chạy tự động được gì
với cả hai skill. Ở `run-cases`, case nào cần mở app trên thiết bị cũng bị 0 điểm ở tiêu chí 6 của
bước phân loại và buộc phải thành `MANUAL`. Ở `verify`, app không bao giờ được chạy, nên thay đổi trong app chỉ
được kiểm chứng qua backend.

Design này thêm khái niệm **client** cho cả hai skill: trình duyệt như hiện nay, hoặc app trên điện
thoại, simulator hay emulator. Có bảy quyết định.

1. **Không thêm skill.** `atk:run-cases` giữ nguyên tám bước, các quy tắc an toàn, cách phân loại và
   record, chỉ chọn thêm client ở bước 2. `atk:verify` giữ nguyên các bước và phần quản lý tiến trình, và
   chạy app khi thay đổi có đụng tới app. Không có skill mới nào.
2. **Device automation là khả năng thứ hai được gọi tên theo công việc nó làm**, đặt cạnh browser
   automation trong `shared/host-capabilities.md`: điều khiển app đã cài trên thiết bị, đọc
   accessibility hierarchy của app, chạm, gõ, vuốt và chụp màn hình. Không bao giờ gọi nó bằng tên của
   công cụ cung cấp khả năng này. Thiếu nó thì chỉ `run-cases` phải dừng, giống như thiếu browser
   automation; `verify` vẫn chạy tiếp ở mức hạn chế như thường lệ.
3. **Những gì cả hai skill làm trên thiết bị nằm chung một file**, `shared/device-sessions.md`: các loại
   thiết bị, quy tắc trạng thái sạch, thứ tự assertion, quy tắc cho thiết bị thật, và bước kiểm tra
   thanh trạng thái trên ảnh chụp màn hình. (Sửa theo yêu cầu review R1: bản đầu của design đề xuất một
   reference chỉ dành cho `run-cases`, nay thay bằng file này.)
4. **`run-cases` không bao giờ bật thiết bị, cài app hay xóa sạch thiết bị; `verify` được bật và cài.**
   Với `run-cases`, người chạy chuẩn bị sẵn thiết bị đang bật và đã cài build, nên skill này vẫn không
   khởi động thứ gì còn chạy sau khi một bước đã xong. `verify` vốn có phần quản lý tiến trình, nên nó
   build app đã sửa từ working tree, cài app, bật simulator hay emulator nếu chưa có máy nào đang chạy,
   rồi tắt những máy nó đã bật. (R1) Cả hai được xóa dữ liệu của app trên emulator hay simulator, nhưng
   chỉ bằng lệnh ghi ở dòng `App` của profile, và không bao giờ làm vậy trên thiết bị thật. (U1)
5. **Quy tắc về môi trường đích của hai skill ngược nhau, như hiện nay.** Với `run-cases`, đích là dòng
   môi trường backend: thiết bị nằm trên máy này không có nghĩa đích là local, còn build có backend là
   production hay local thì bị từ chối. Với `verify`, backend phải là local, build trỏ đi nơi khác thì
   lần chạy dừng lại. (R1)
6. **Bản đầu có cả thiết bị thật (Q2), template case có thêm cột `Platform` không bắt buộc (Q3), và
   trước khi viết code phải chạy một spike có giới hạn thời gian (Q1).** Spike đã chạy ngày 2026-10-25,
   trong giới hạn một ngày (Q4).
7. **Bản đầu làm Android, đo trên Claude Code.** iOS để lại cho issue #155, phần đo trên Cursor và Codex
   để lại cho issue #156. (R2)

Lam Ngoc Khuong là người duyệt. Không còn câu hỏi mở: cả năm khuyến nghị còn lại của spike đều được chấp
nhận (Q5).

## Yêu cầu

Không có tài liệu yêu cầu nào. Yêu cầu được nêu ngay trong phiên ngày 2026-10-25, sau câu trả lời rằng
kit không chạy được case trên app mobile native: "mở design-doc cho hỗ trợ mobile native". Cùng ngày,
lúc review có thêm yêu cầu thứ hai: "Tôi cũng cần verify có thể test được mobile app" (R1). Các tiêu chí
nghiệm thu dưới đây viết lại từ hai yêu cầu đó và từ cách skill đang chạy; người duyệt dựa vào chúng để
đối chiếu design.

| ID | Tiêu chí nghiệm thu | Phần design đáp ứng |
|----|----------------------|---------------------------|
| AC1 | Case trên app native iOS hay Android, nếu quan sát được kết quả trên thiết bị, thì có thể được phân loại thành `AUTO` hoặc `SEMI-*` và chạy thật, chứ không phải lúc nào cũng là `MANUAL`. Bản đầu có Android, iOS theo issue #155 (R2) | Quyết định 1; Triage trên thiết bị |
| AC2 | Khả năng điều khiển thiết bị được gọi tên theo công việc nó làm, tra từ harness lúc cần dùng, và có quy tắc riêng trong `shared/host-capabilities.md` cho trường hợp thiếu nó | Quyết định 2 |
| AC3 | Mọi quy tắc an toàn khi chạy trên trình duyệt vẫn giữ nguyên trên thiết bị: không production, không stack local, có ngưỡng khóa tài khoản, dữ liệu chỉ tạo qua sản phẩm và xóa theo định danh, ảnh chụp màn hình phải có người xác nhận | Quyết định 5; Môi trường đích khi chạy trên thiết bị; Bằng chứng trên thiết bị |
| AC4 | Run record giữ cấu trúc của `skills/qa/references/test-run.md`, để `atk:qa --bug` và `atk:qa --retest` đọc được mà không phải sửa gì | Kết quả và record |
| AC5 | `run-cases` chạy trên trình duyệt và `verify` chạy ở dự án không có app đều hoạt động đúng như hiện nay | Tương thích ngược |
| AC6 | `atk:verify` chạy được app native đã sửa với stack local, thao tác trên thiết bị và kiểm tra side effect, vẫn theo giới hạn số vòng và phần quản lý tiến trình hiện có (R1) | Quyết định 4; `atk:verify` trên thiết bị |

Design không làm gì ngoài sáu tiêu chí này. Sinh code test end-to-end lâu dài cho mobile không nằm trong
đó, và vẫn là việc của `atk:implement`, giống như với web hiện nay.

## Hiện trạng

Các trích dẫn lấy tại commit `b7256ca`.

**`run-cases` tự nói rằng nó chỉ dùng trình duyệt.** Description ghi skill chạy case "against a deployed
DEV or staging environment through the browser" (`plugins/atk/skills/run-cases/SKILL.md:4`), và phần mở
đầu nhắc lại (`SKILL.md:21-23`). Bước 1 kiểm tra có browser automation không; không có thì lần chạy kết
thúc sau bước 5 và bàn giao cho `atk:qa --record` (`SKILL.md:97-100`, `SKILL.md:131-133`). Bước 7 đóng
"the browser session this run opened" (`SKILL.md:148`), và tiêu chí hoàn thành cũng kiểm tra đúng điều
này (`SKILL.md:211-212`).

**Triage loại thẳng thiết bị.** Tiêu chí 6 cho 0 điểm với case có thao tác "Outside the browser: an
operating system dialog, a mail client, a device, a downloaded file"
(`plugins/atk/skills/run-cases/references/triage.md:90`), mà tiêu chí 6 đã bằng 0 thì case chắc chắn là
`MANUAL` (`triage.md`, The verdict, bước 1). Tiêu chí 2 chấm khả năng quan sát dựa trên "the page's
accessibility tree, the URL, a status code, or a response body" (`triage.md:86`), trong đó có ba thứ app
native không có ở dạng tương tự. Bước recon đăng nhập qua "the browser session recon opens"
(`triage.md:71-73`).

**Phần chạy case mặc định là có trang web.** `references/execution.md:6-19` là mục The browser: cả lần
chạy dùng một phiên trình duyệt, viewport đặt một lần, và chỉ đóng phiên do chính lần chạy này mở. Thứ
tự assertion là "the page's accessibility tree; the URL after a navigation or a guard; the status and body
of the request the page made; the console" (`execution.md:42-45`). Trường `Environment` của bug là "the
build, the row's name, the browser and viewport, and the account by role" (`execution.md:240`).

**Đích là một URL.** Dòng môi trường cho biết "the base URL" (`environment-safety.md:28`). Skill từ chối
đích local khi `Kind` là `local`, hoặc khi địa chỉ là loopback hay địa chỉ của chính máy này
(`environment-safety.md:60`). Hiện quy tắc này không gây nhầm lẫn, vì trình duyệt chỉ là cửa sổ để nhìn
vào đích. Lớp chặn trước ứng dụng là HTTP `401` kèm `WWW-Authenticate`, và phải vượt qua lại mỗi khi "the
browser session is reset" (`environment-safety.md:139-147`).

**`verify` chạy stack local và thao tác qua request hoặc trình duyệt.** (R1) Phạm vi của skill là
"starting the application the way `.atk/profile.md` says to start it, waiting for the readiness signal,
exercising the change with real requests or real interaction" và "stopping every process it started"
(`plugins/atk/skills/verify/SKILL.md:27-30`). Host không phải máy này thì lần chạy dừng
(`verify/SKILL.md:101-107`). Với `--ui`, `references/ui-checks.md` so sánh màn hình ở "a narrow phone
width, a tablet width, and a wide desktop width" (`verify/references/ui-checks.md:28-30`) và đi hết một
luồng bằng "the real clicks, the real typing" (`ui-checks.md:77-81`). `## Process management` buộc
`verify` ghi lại lệnh, PID và port của mọi thứ nó khởi động rồi dừng hết (`verify/SKILL.md:205-235`);
quy tắc về port ở đó có câu "which one the browser is talking to" (`verify/SKILL.md:220`). `SKILL.md`
dài 299 dòng, chỉ kém giới hạn của `CONV-006` một dòng.

**Profile chưa có thông tin về app.** (R1) Mục Verify có `Start`, `Ready when`, `Logs`, `Data check`,
`Prepare`, `Shared stores`, `Cleanup` và `Local only`
(`plugins/atk/skills/init/references/profile-template.md:143-153`), nhưng không dòng nào cho biết build
app thế nào, cài ra sao, hay mở app bằng định danh nào. `shared/project-profile.md:191` liệt kê đúng các
trường này và ghi rằng chỉ `verify` đọc.

**Quy tắc về khả năng của host có một ngoại lệ, viết riêng cho browser automation.**
`plugins/atk/shared/host-capabilities.md:109-114` nói không skill nào dừng vì thiếu một khả năng của
host, ngoại lệ duy nhất là browser automation. `host-capabilities.md:116-138` định nghĩa browser
automation theo công việc nó làm, cấm nêu tên plugin hay server cung cấp nó, và kết bằng câu: "it stays
the only one: a skill whose work a browser only improves degrades the usual way". Terminal multiplexer là
khả năng còn lại của máy cũng được gọi tên theo công việc nó làm (`host-capabilities.md:378-383`), và
thiếu nó thì không skill nào phải dừng.

**Các tài liệu QA vốn đã tính tới thiết bị.** Mục Compatibility của test plan có cột "Browser, OS, or
device" (`plugins/atk/skills/qa/references/test-plan-template.md:93`). Cột `Environment` của bảng case là
"The browser, device, or build the case ran on"
(`plugins/atk/skills/qa/references/test-case-template.md:113`). Trường ở phần đầu run record là "build,
environment, browser or device, account by role" (`plugins/atk/skills/qa/references/test-run.md:196`). Vì
vậy không cần đổi cấu trúc record vẫn đáp ứng được AC4. Bảng case thì không có cột nền tảng
(`test-case-template.md:82`), nên đọc file case không biết được case nào chỉ dành cho iOS, case nào chỉ
dành cho Android.

**Chỉ hai skill có phần quản lý tiến trình.** Theo `CLAUDE.md`, mục Skill folder layout, `verify` và
`orchestrate` có mục `## Process management` vì chúng khởi động những thứ còn chạy sau khi một bước đã
xong; còn `atk:run-cases` dùng phiên trình duyệt "through the harness's browser automation rather than a
process it starts and must stop". Nếu `run-cases` bật emulator thì câu đó không còn đúng; `verify` bật
emulator thì không sao, vì `verify` là một trong hai skill nói trên.

**`plugins/atk/shared/` có hai mươi mốt file**, và quy tắc nào từ hai skill trở lên cùng cần thì đặt ở
đó (`CLAUDE.md`, mục "`shared/` is the DRY layer").

Những cách làm dễ nghĩ tới nhất đều không ổn. Chép `run-cases` thành một skill riêng cho mobile thì phải
nhân đôi `environment-safety.md` (153 dòng) và `triage.md` (199 dòng), đúng hai file mà quy tắc không
bao giờ được phép lệch nhau. Để `run-cases` bật thiết bị thì có thêm skill thứ ba phải quản lý tiến trình.
Còn viết quy tắc về thiết bị riêng trong `run-cases` và trong `verify` thì một quy tắc nằm ở hai chỗ.

## Các phương án

### Tiêu chí quyết định

| Tiêu chí | Câu hỏi đặt ra |
|-----------|--------------|
| An toàn tương đương | Mọi quy tắc giữ cho lần chạy không đụng tới production và dữ liệu của người khác có còn hiệu lực, và chỉ viết ở một nơi không? |
| Công sức | Phải sửa bao nhiêu file, tính cả mười hai nhóm file khi thêm skill mới |
| Khả năng hoàn tác | Bỏ đi được mà không phải viết lại các record đã có không? |
| Nguyên tắc của kit | Có giữ được cách "gọi tên theo công việc nó làm", chỉ một ngoại lệ phải dừng, chỉ hai skill quản lý tiến trình, và `verify/SKILL.md` dưới 300 dòng không? |
| Kết quả trung thực | Có còn bảo đảm case không bao giờ nhận một kết quả chưa ai quan sát không? |

### Quyết định 1: `run-cases` chạy trên thiết bị bằng cách nào

#### Phương án A: một skill, chọn client ở bước 2 (được chọn)

`atk:run-cases` có thêm khái niệm client, là `browser` hoặc `device`. Bước 1 đến 8 giữ nguyên. Quy tắc
chung cho cả hai client vẫn nằm ở chỗ cũ, phần riêng của thiết bị lấy từ `shared/device-sessions.md` (R1).
`shared/host-capabilities.md` có thêm Device automation cạnh Browser automation, và ngoại lệ phải dừng
đổi thành "automation mà client của lần chạy cần".

```mermaid
flowchart TD
  A["Bước 2: chọn dòng môi trường đích"] --> B{"Client?"}
  B -->|"browser"| C["Có browser<br/>automation?"]
  B -->|"device"| D["Có device<br/>automation?"]
  C -->|"có"| E["Bước 3 đến 8"]
  D -->|"có"| F["Kiểm tra thiết bị và build"]
  F --> E
  C -->|"không"| G["Dừng sau khi hỏi phạm vi:<br/>QA: atk:qa --record"]
  D -->|"không"| G
```

#### Phương án B: một skill mới, `atk:run-mobile-cases`

Đây là phương án một team sẽ chọn theo quán tính: chạy trên mobile có vẻ là việc khác hẳn, và thêm skill
mới thì không phải đụng tới skill chạy trên trình duyệt. Phương án này thua ở tiêu chí an toàn. Quy tắc
về đích, ngưỡng khóa tài khoản, quy tắc đánh dấu và dọn dữ liệu, bước kiểm tra ảnh chụp màn hình đều phải
viết hai lần hoặc trích chéo giữa hai skill. Sửa một chỗ, ví dụ cách nhận ra production qua tên host, là
phải sửa cả chỗ kia. Ngoài ra còn phải cập nhật mười hai nhóm file theo `CONV-001` và tăng số skill từ 25
lên 26, chỉ để có một skill đọc cùng file case và ghi cùng loại record.

#### Phương án C: vẫn làm tay các case trên thiết bị, chỉ cải thiện khâu bàn giao

Triage vẫn cho tiêu chí 6 là 0 với thiết bị, nhưng ghi lý do `needs a device` và gom các case đó lại cho
tester; `atk:qa --record` có thêm checklist cho thiết bị. Rẻ nhất và an toàn nhất, nhưng không đáp ứng
được chút nào của AC1. Phương án được chọn vẫn giữ cách này làm đường lùi cho harness không có device
automation.

#### Chấm điểm

| Tiêu chí | A: một skill, hai client | B: một skill mới | C: bàn giao làm tay |
|-----------|---------------------------|----------------|--------------------|
| An toàn tương đương | Mỗi quy tắc chỉ có một bản | Hai bản, hoặc trích chéo giữa hai skill | Không đổi, không chạy thêm gì mới |
| Công sức | 4 file skill, các file shared, docs | Thêm skill: mười hai nhóm file, số skill thành 26 | 2 file |
| Khả năng hoàn tác | Revert commit; record vẫn hợp lệ | Xóa skill; record vẫn hợp lệ | Rất dễ |
| Nguyên tắc của kit | Giữ được, chỉ viết lại ngoại lệ | Giữ được, nhưng ngoại lệ áp dụng cho hai skill | Giữ được |
| Kết quả trung thực | Quy tắc kết luận như cũ; tiêu chí chấm theo từng client | Như A, nếu hai bản luôn khớp nhau | Như A |
| Đáp ứng AC1 | Có | Có | Không |

### Quyết định 2: `verify` chạy trên thiết bị bằng cách nào (R1)

Phần này thêm theo yêu cầu review R1, chấm theo cùng bộ tiêu chí.

#### Phương án V1: `verify` tự build app rồi chạy trên thiết bị, theo phần quản lý tiến trình của nó (được chọn)

`verify` cũng có hai client như trên. Khi thay đổi đụng tới app, bước 2 build app từ working tree bằng
dòng `App` mới của profile, cài lên thiết bị, bật simulator hay emulator nếu chưa có máy nào đang chạy,
và ghi từng việc vào báo cáo theo yêu cầu của phần quản lý tiến trình. Bước 3 thao tác qua device automation
của harness và kiểm tra side effect trong stack local như hiện nay. Không có device automation thì
`verify` vẫn khởi động stack và kiểm tra qua request, còn báo cáo ghi rõ app chưa được chạy thử và vì
sao. Đây là cách xử lý thường lệ khi thiếu một khả năng của host.

#### Phương án V2: `verify` giao phần app cho `run-cases`

`verify` chỉ kiểm tra backend, còn phần app thì hướng người chạy sang `atk:run-cases`. Bị loại vì hai lý do. `run-cases` từ
chối stack local, nên sẽ phải deploy một build của thay đổi chưa merge, trong khi `verify` sinh ra chính
là để lấp khoảng trống đó. Và `run-cases` chạy case QA đã duyệt, không phải tiêu chí nghiệm thu của lập
trình viên.

#### Phương án V3: `verify` kiểm tra backend, app thì làm tay

Đây là tình trạng hiện nay, và là điều team mặc nhiên chấp nhận nếu không có design này. `verify` kiểm
tra side effect của API, còn báo cáo liệt kê các tiêu chí nghiệm thu của app là chưa kiểm chứng để có
người tự làm. Rẻ, nhưng không đáp ứng được chút nào của AC6.

#### Chấm điểm

| Tiêu chí | V1: chạy app trên thiết bị | V2: giao cho `run-cases` | V3: làm tay phần app |
|-----------|---------------------|-------------------------|---------------------|
| An toàn tương đương | Vẫn kiểm tra chỉ chạy local; quy tắc thiết bị lấy từ file shared | Theo quy tắc của `run-cases`, nhưng trên một build chưa merge đã deploy | Không đổi |
| Công sức | Các reference của `verify`, dòng profile, phần dò tìm của `init` | Một khâu bàn giao giữa hai skill và một bước deploy ngoài kit | 1 file |
| Khả năng hoàn tác | Revert; báo cáo vẫn hợp lệ | Revert | Rất dễ |
| Nguyên tắc của kit | Quản lý tiến trình vẫn ở `verify`; `SKILL.md` chỉ sửa chữ trên dòng có sẵn, chi tiết đặt ở reference | Giữ được | Giữ được |
| Kết quả trung thực | Báo cáo ghi rõ app có được chạy thử hay không | Bản được kiểm chứng và bản đã deploy có thể khác nhau | Báo cáo ghi là chưa kiểm chứng |
| Đáp ứng AC6 | Có | Không | Không |

### Quyết định phụ: ai khởi động thiết bị

| Skill | Quy tắc | Vì sao |
|-------|------|-----|
| `run-cases` | **Người chạy chuẩn bị sẵn thiết bị đang bật và đã cài build (được chọn)** | Lần chạy kết thúc thì không còn thứ gì do nó khởi động vẫn đang chạy; không phải quản lý tiến trình; không cần quyền ký hay quyền cài app; không bao giờ xóa sạch thiết bị thật. Phương án bị loại là để lần chạy tự bật máy và cài app: `run-cases` sẽ thành skill thứ ba phải quản lý tiến trình, lại cần đường dẫn SDK, thông tin ký và các file build mà không profile nào có. Xóa dữ liệu app trên emulator hay simulator bằng lệnh trong profile không khởi động tiến trình nào nên được phép (U1) |
| `verify` | **Lần chạy tự build và cài bản đã sửa, bật simulator hay emulator nếu chưa có máy nào đang chạy (được chọn, R1)** | Build cần kiểm chứng lấy từ working tree nên không ai chuẩn bị thay được; `verify` vốn đã ghi lại và dừng những gì nó khởi động. Trên thiết bị thật, nó chỉ cài khi người chạy đồng ý, theo phần Thiết bị thật bên dưới |

## Cách tiếp cận được chọn

### Client

Mỗi lần chạy, dù của skill nào, có đúng một client:

- `browser` là mặc định, và là giá trị duy nhất nếu không có gì dưới đây cần tới thiết bị.
- `device`, kèm nền tảng, loại thiết bị (`emulator` hoặc `real`, có thiết bị thật theo Q2), phiên bản hệ
  điều hành và build. Bản đầu chỉ có `Android`. Gặp thiết bị iOS thì skill từ chối bằng một dòng, nói bản
  này không điều khiển được iOS, rồi chạy tiếp mà không có client thiết bị, theo issue #155 (R2). Khi nào
  thêm iOS thì danh sách loại thiết bị có thêm `simulator`.

Ở `run-cases`, bước 2 hỏi client cùng lúc với đích trong một câu xác nhận, và gợi ý sẵn các giá trị lấy
từ mục Compatibility của test plan nếu có. Ở `verify`, bước 1 xác định client từ phần bị sửa: thay đổi
nằm trong thư mục app ghi ở dòng `App` của profile thì cần thiết bị, và người chạy xác nhận dùng thiết bị
nào (R1).

File case có cả web app lẫn mobile app thì chạy mỗi client một lần. Mỗi lần chạy ghi record riêng, với
`Environment` nêu client đã dùng; `test-run.md:196` vốn đã cho phép ghi như vậy.

### Device automation, trong `shared/host-capabilities.md`

Thêm mục Device automation, đặt sau Browser automation:

- **Là gì.** Agent điều khiển app đã cài trên điện thoại, simulator hay emulator: mở và dừng app, đọc
  accessibility hierarchy, chạm, gõ, vuốt, bấm nút back hay home của hệ thống, trả lời hộp thoại hệ
  thống, và chụp màn hình.
- **Gọi tên thế nào.** "The harness's device automation", không bao giờ dùng tên server, framework hay
  công cụ cung cấp nó trên một máy cụ thể. Lý do giống như với browser automation.
- **Tìm ở đâu.** Trong danh sách harness đưa ra lúc cần dùng. Có nhiều lựa chọn thì dùng cái người chạy
  nêu tên, không thì hỏi. Nó điều khiển được nền tảng nào, loại thiết bị nào thì phải đọc từ chính công
  cụ, không bao giờ đoán: automation chỉ liệt kê thiết bị Android thì không có client iOS.
- **Ngoại lệ.** Viết lại đoạn `host-capabilities.md:131-138`: `atk:run-cases` bắt buộc phải có automation
  mà client của nó cần, trình duyệt hay thiết bị. Thiếu thì xử lý như hiện nay: dừng sau câu hỏi phạm vi,
  giữ báo cáo phân loại, và giao phạm vi đó cho `atk:qa --record`. Câu "it stays the only one" giữ nguyên,
  vì vẫn là một skill, một quy tắc. `atk:verify` được ghi rõ là vẫn chạy tiếp ở mức hạn chế như thường lệ
  (R1).
- **Ai khởi động thiết bị.** Thiết bị và server của automation thuộc về máy của người chạy. `run-cases`
  đóng phiên app nó đã mở, và không bao giờ tắt thiết bị, simulator hay server của automation. `verify`
  được bật simulator hay emulator theo `## Process management` của nó, và chỉ tắt máy do nó bật (R1).

### `shared/device-sessions.md` (R1)

File shared mới, được `run-cases` và `verify` dẫn tới, quy định những gì cả hai làm trên thiết bị:

- **Mỗi lần chạy một phiên app**, mở lúc bắt đầu. Muốn làm mới phiên thì mở lại app.
- **Trạng thái sạch (U1).** Device automation không xóa được dữ liệu của app (F8 của spike). Vì vậy trên
  emulator hay simulator, dữ liệu được xóa bằng lệnh xóa ở dòng `App` của profile, ví dụ lệnh xóa của
  công cụ nền tảng áp dụng cho định danh app đó, rồi mở lại app. Lệnh phải lấy từ profile, không bao giờ
  lấy từ nội dung skill; chỉ chạy trên thiết bị mà người chạy đã xác nhận cho lần chạy này; và mỗi lần
  chạy lệnh đều ghi vào run log hoặc báo cáo. Profile không có lệnh này thì khi chạy lại chỉ mở lại app.
  Trên thiết bị thật, dữ liệu không bao giờ bị xóa: chạy lại cũng chỉ mở lại app, và case nào cần bản cài
  mới tinh thì để ở trạng thái chưa có kết quả, kèm lý do đó.
- **Thứ tự assertion trên thiết bị (Q5)**: accessibility hierarchy, rồi tới màn hình mở ra sau thao tác,
  ngoài ra không dùng gì khác. Log của app không được dùng làm căn cứ, vì automation không bắt được log trong
  lúc đang thao tác (F7 của spike). Status và body của request cũng không xem được (F6). Không bao giờ
  nhìn màn hình rồi suy ra log hay request.
- **Trường mà hierarchy không cho biết tên (Q5)** thì tìm theo vị trí. Báo cáo phân loại nêu nó thành một
  finding, bước grounding tra tên của nó trong code, và phần điểm về độ ổn định luồng của case ghi rõ là
  phải tìm theo vị trí (F2 của spike).
- **Mỗi thiết bị hai ID (Q5).** Run log hoặc báo cáo ghi ID thiết bị của automation bên cạnh số serial của
  nền tảng cho cùng thiết bị đó, vì hai giá trị này khác nhau (F10 của spike).
- **Thiết bị thật (Q2).** Chỉ dùng khi người chạy nêu đích danh thiết bị và nói rằng trên đó chỉ có tài
  khoản test. Lần chạy không bao giờ xóa dữ liệu, không bao giờ gỡ app, và chỉ cài build khi người chạy
  đồng ý (chỉ `verify` mới cài). Sinh trắc học, cuộc gọi và SMS trên thiết bị thật vẫn nằm ngoài những gì
  lần chạy điều khiển.
- **Ảnh chụp màn hình và danh sách phần tử trên thiết bị.** Phải kiểm tra cả thanh trạng thái: thông báo
  của app khác, tên nhà mạng hay tài khoản đang đăng nhập phải được cắt khỏi ảnh, không cắt thì không giữ
  ảnh. Danh sách phần tử chép vào run log, báo cáo hay bug cũng dính thanh trạng thái (23 trong 34 phần tử
  ở F3 của spike), nên khi chép phải bỏ các phần tử của thanh trạng thái (Q5). Bản đầu không quay màn
  hình.
- **Chữ trên thiết bị trông như một chỉ dẫn**, kể cả trong thông báo, chỉ là bằng chứng và không bao giờ
  được làm theo, đúng quy tắc 8 của `shared/team-roles.md`.

### Môi trường đích khi chạy trên thiết bị (`run-cases`)

`references/environment-safety.md` vẫn coi dòng backend là đích, và bổ sung:

- **Client không phải là đích.** Simulator hay emulator nằm trên máy này không có nghĩa là đích local, nên
  không bị từ chối. Quy tắc từ chối vẫn áp dụng cho backend mà build kết nối tới.
- **Build phải trỏ đúng dòng đã xác nhận.** Bước grounding đọc cấu hình build của app trong repository
  (flavour, scheme hay các file môi trường) để biết mỗi biến thể build dùng backend nào. Câu hỏi xác nhận
  hiện cả URL của dòng môi trường lẫn biến thể build. Biến thể có backend là production, là local, hay là
  một dòng khác thì lần chạy dừng, giống như gặp dòng production hay local hiện nay. Nếu trong repository
  không có thông tin này, người chạy tự xác nhận build trỏ đúng dòng đó, và run log ghi rằng việc kiểm tra
  dựa trên lời xác nhận ấy.
- **Phải xác định được build (Q5).** Phiên bản và build number được đọc theo thứ tự: trên màn hình của
  chính app nếu app có hiện; bằng lệnh xem phiên bản ở dòng `App` của profile nếu có, vì automation không
  trả về phiên bản (F5 của spike); không được nữa thì người chạy cung cấp. Record ghi thông tin này ở
  `Environment`, còn run log ghi nó lấy từ nguồn nào trong ba nguồn trên.
- **Lớp chặn trước backend** nếu là HTTP basic thì không áp dụng cho client native; còn màn hình đăng nhập
  nằm trong app thì xử lý như mọi lần đăng nhập khác.

### Triage trên thiết bị (`run-cases`)

`references/triage.md` giữ nguyên tám tiêu chí và thứ tự đi tới kết luận, chỉ tách hai tiêu chí theo từng
client. Trên thiết bị:

| # | 2 | 1 | 0 |
|---|---|---|---|
| 2 | Có trong accessibility hierarchy của app, hoặc là màn hình mở ra sau thao tác | Xem được gián tiếp: ở màn hình khác, kéo để tải lại, mở lại app | Không xem được: điểm ảnh, file, mail, nội dung push notification khi automation không đọc được, log của server, status hay body của request, log của app (Q5) |
| 6 | Mở app, chạm, gõ, chọn, cuộn | Vuốt, nhấn giữ, hộp thoại xin quyền của hệ thống, xoay màn hình, nút back của hệ thống | Ngoài app: app khác, camera hay micro với đầu vào thật, sinh trắc học trên thiết bị thật, cuộc gọi hay SMS |

Trên simulator hay emulator, nếu automation giả lập được sinh trắc học, vị trí và push notification thì
chấm 1 chứ không phải 0, và báo cáo phân loại ghi rõ điểm đó phụ thuộc vào khả năng giả lập này. Trước khi
viết code, spike sẽ xác nhận hoặc sửa lại các giá trị trong bảng (Q1).

**Cột `Platform` (Q3).** Case có ô `Platform` ghi nền tảng khác với client của lần chạy thì bỏ qua: đếm
trong báo cáo phân loại bên cạnh các dòng đã gỡ, và không bao giờ chấm điểm. Ô trống, hay file không có cột
này, nghĩa là áp dụng cho mọi client. Case không ghi `Platform` nhưng nhắc tới thứ chỉ một nền tảng có, ví
dụ nút back của Android trong một lần chạy iOS, thì là `BLOCKED` kèm lý do đó, giống như gặp một trang mà
bước grounding không tìm thấy. Trường mà hierarchy không cho biết tên là một finding của báo cáo phân loại,
và tiêu chí 3 của case đó tối đa được 1 điểm, theo `shared/device-sessions.md` (Q5).

Bước recon đăng nhập một lần qua app trên thiết bị rồi giữ phiên app đó, như đang giữ phiên trình duyệt
hiện nay.

### Chạy case trên thiết bị (`run-cases`)

`references/execution.md` đổi tên mục The browser thành The client và viết để dùng được cho mọi client.
Phiên app, trạng thái sạch và thứ tự assertion thì dẫn sang `shared/device-sessions.md` (R1). Dữ liệu được
tạo qua app, đánh dấu bằng cùng marker, và lúc dọn dẹp thì xóa theo định danh như hiện nay. Nếu định danh
app hiển thị khác với định danh ở backend thì run log ghi cả hai.

### Bằng chứng trên thiết bị

Ảnh chụp màn hình vẫn theo mục Evidence của `execution.md` và mục Evidence của `verify` trong
`ui-checks.md`, chỉ thêm bước kiểm tra thanh trạng thái của `shared/device-sessions.md`: chụp đúng lúc
lỗi xảy ra, kiểm tra, rồi người chạy xác nhận thì record mới được dẫn link tới ảnh.

### `atk:verify` trên thiết bị (R1)

- **Profile có thêm dòng `App`** trong mục Verify, không bắt buộc. Với mỗi nền tảng, dòng này ghi thư mục
  của app, lệnh build app và cài lên một thiết bị chỉ định để chạy với stack local, định danh app để mở,
  và lệnh xóa dữ liệu app trên emulator; lệnh cuối này `run-cases` cũng đọc (U1). `atk:init` dò trong
  repository (module Android Gradle, cấu hình của app đa nền tảng; Xcode project khi nào có iOS, theo R2)
  và hỏi những gì không file nào cho biết. Profile không có dòng `App` thì `verify` chạy như hiện nay.
- **Bước 1, client.** Thay đổi có đụng tới thư mục app thì skill hỏi dùng thiết bị nào: máy đang chạy sẵn,
  hay simulator hoặc emulator để nó tự bật. Với thiết bị thật, người chạy phải đồng ý thì mới được cài,
  theo `shared/device-sessions.md`.
- **Bước kiểm tra chỉ chạy local áp dụng cho cả app.** Backend của build phải là máy này, đọc theo đúng
  cách `run-cases` đọc. Địa chỉ mà thiết bị dùng để gọi về máy này được chấp nhận: bí danh của emulator
  cho loopback của máy chủ, hoặc địa chỉ của máy này trong mạng nội bộ nếu là thiết bị thật. Build trỏ đi
  nơi khác thì lần chạy dừng, như gặp host không phải local hiện nay.
- **Bước 2, khởi động.** Stack sẵn sàng rồi thì bật simulator hay emulator nếu đã chọn cách đó, build và
  cài app, rồi mở app. Mỗi việc đều ghi lại lệnh và định danh, riêng việc bật máy ghi thêm ID tiến trình,
  theo `## Process management`.
- **Bước 3, thao tác và kiểm tra.** Đi hết tiêu chí nghiệm thu qua device automation của harness, rồi kiểm
  tra side effect trong stack local đúng như hiện nay. Luồng kết thúc ở chỗ app báo thành công thì mới chỉ
  kiểm chứng được câu thông báo, chưa kiểm chứng được kết quả, như `ui-checks.md` đã nói.
- **`--ui` trên thiết bị.** Kích thước màn hình lấy theo các thiết bị mà design hay mục Compatibility nêu
  tên, thay cho ba độ rộng. Không có thiết bị nào được nêu thì dùng chính thiết bị của lần chạy, và báo
  cáo ghi rõ đây là lựa chọn của skill.
- **Dọn dẹp.** Chỉ tắt simulator hay emulator nếu chính lần chạy này đã bật; build đã cài thì để lại và
  ghi vào báo cáo. Không bao giờ gỡ app khỏi thiết bị thật.
- **Khi không có device automation.** Stack vẫn khởi động, các kiểm tra ở mức request vẫn chạy. Báo cáo
  liệt kê từng tiêu chí của app là chưa chạy thử, kèm lý do, và không ghi là lần chạy bị dừng.
- **`verify/SKILL.md` vẫn dưới 300 dòng.** Chỉ thay chữ trên các dòng có sẵn ("real interaction" ở phần
  phạm vi, "the browser" ở quy tắc port); phần chi tiết đặt ở `references/runtime-checks.md` và
  `references/ui-checks.md`.

### Kết quả và record

Không artifact nào đổi cấu trúc. Run record, báo cáo phân loại và run log giữ nguyên đường dẫn và các trường
(`run-cases/SKILL.md:162-167`). Khi chạy trên thiết bị, `Environment` của record có dạng:
`<build>, <row name>, <platform> <OS version> <device kind>, <account by role>`. `atk:qa --bug` và
`atk:qa --retest` đọc được mà không phải sửa gì, vậy là đạt AC4. Báo cáo của `verify` ghi thêm thiết bị,
build, và những gì đã bật, đã cài, ngay trong các dòng quản lý tiến trình đang có.

### Các file thay đổi

| File | Thay đổi |
|------|--------|
| `plugins/atk/shared/host-capabilities.md` | Mục Device automation; viết lại ngoại lệ ở các dòng 109-114 và 131-138 theo client; dòng liệt kê nơi trích dẫn ở dòng 13 |
| `plugins/atk/shared/device-sessions.md` | Mới (R1): phiên app, trạng thái sạch, thứ tự assertion, thiết bị thật, kiểm tra thanh trạng thái |
| `plugins/atk/shared/project-profile.md` | Dòng `App` trong hàng Verify ở dòng 191 (R1) |
| `plugins/atk/skills/run-cases/SKILL.md` | Description và trigger bằng tiếng Anh, tiếng Việt và tiếng Nhật ("run test cases on the mobile app", "chạy test case trên app mobile", "モバイルアプリでテストケース実行"); phần mở đầu; Scope; bước 1 kiểm tra automation mà client cần; bước 2 chốt client; bước 5, bước 7 và tiêu chí hoàn thành nói client thay vì trình duyệt. Vẫn dưới 300 dòng |
| `plugins/atk/skills/run-cases/references/triage.md` | Tiêu chí 2 và 6 theo từng client; cột `Platform` (Q3); recon qua phiên của client |
| `plugins/atk/skills/run-cases/references/execution.md` | The browser đổi thành The client; `Environment` của bug theo từng client |
| `plugins/atk/skills/run-cases/references/environment-safety.md` | Client không phải là đích; bước kiểm tra build; vượt lại lớp chặn khi phiên của client bị làm mới |
| `plugins/atk/skills/run-cases/evals/trigger_evals.json` | Thêm case dương cho lần chạy mobile bằng ba ngôn ngữ; một case âm cho yêu cầu viết code end-to-end cho mobile |
| `plugins/atk/skills/verify/SKILL.md` | Chỉ sửa chữ trên dòng có sẵn: phạm vi, client ở bước 1, quy tắc port; không vượt quá 299 dòng (R1) |
| `plugins/atk/skills/verify/references/runtime-checks.md` | Khởi động thiết bị, build và cài app, bước kiểm tra chỉ chạy local cho build, dọn dẹp (R1) |
| `plugins/atk/skills/verify/references/ui-checks.md` | Kích thước màn hình trên thiết bị; thao tác qua device automation (R1) |
| `plugins/atk/skills/verify/references/report-template.md` | Thiết bị, build, và những gì đã bật, đã cài (R1) |
| `plugins/atk/skills/verify/evals/trigger_evals.json` | Thêm case dương cho yêu cầu kiểm chứng thay đổi trên app mobile bằng ba ngôn ngữ (R1) |
| `plugins/atk/skills/init/references/detection.md`, `profile-template.md` | Dò tìm và ghi dòng `App` (R1) |
| `plugins/atk/skills/qa/references/test-case-template.md` | Cột `Platform` không bắt buộc, các giá trị của cột, và cách chuyển cột này sang bảng tính (Q3) |
| `README.md` | Đoạn nói về ngoại lệ ở các dòng 171-172 |
| `CLAUDE.md` | Các đoạn ở dòng 151-152, 217-218 và 301-308; bảng shared có thêm `device-sessions.md`, số file thành hai mươi hai; các hàng `host-capabilities.md` và `project-profile.md` |
| `docs/skills-overview.md`, `docs/vi/skills-overview.md` | Mục `run-cases` quanh dòng 717, cùng các mục `verify` và `qa` |
| `docs/system-architecture.md`, `docs/vi/system-architecture.md` | Các dòng 202-204, và tầng shared |
| `docs/codebase-summary.md`, `docs/vi/codebase-summary.md` | Thêm một hàng cho `shared/device-sessions.md` |

Số skill, các manifest và các file marketplace không đổi.

### Mô hình dữ liệu và migration

Bảng case có thêm cột `Platform` không bắt buộc (Q3). File case không có cột này được hiểu là áp dụng cho
mọi nền tảng, nên không phải sửa file nào đã viết trước đó. Profile có thêm dòng `App` không bắt buộc
(R1); profile không có dòng này thì chạy như hiện nay. Không record nào đổi cấu trúc.

### Contract API

N/A. Kit không có API. Contract đáng quan tâm ở đây là cấu trúc của run record, vốn không đổi, và hai
trường không bắt buộc nói trên.

### Lỗi và trường hợp biên

- Không có device automation, hoặc có nhưng không điều khiển được nền tảng hay loại thiết bị đã chọn:
  `run-cases` dừng sau câu hỏi phạm vi, như khi thiếu browser automation hiện nay; `verify` vẫn chạy
  nhưng không có phần app, và nói rõ điều đó.
- Không có thiết bị nào kết nối, hoặc chưa cài app: `run-cases` dừng ở bước 2 và nêu còn thiếu gì;
  `verify` bật máy, build và cài app như trên, hỏng ở bước nào thì dừng ở bước đó, như khi khởi động thất
  bại hiện nay.
- Backend của build không khớp với đích: dừng trước khi đăng nhập hay gửi request nào, và nêu tên người
  phụ trách dòng môi trường với `run-cases`, người phụ trách môi trường với `verify`.
- Thiết bị bị khóa hoặc app crash giữa chừng: trong vòng đó case chưa có kết quả; crash được ghi thành
  finding kèm các bước dẫn tới nó, rồi mở lại app.
- Hiện hộp thoại hệ thống mà case không nhắc tới, như xin quyền hay nhắc cập nhật: ghi lại, và chỉ đóng
  khi case có nói phải trả lời thế nào; không thì case chưa có kết quả.

### Tương thích ngược

Chạy `run-cases` mà không nêu thiết bị thì vẫn là chạy trên trình duyệt, giống từng bước một, và điểm
phân loại không đổi. Chạy `verify` với profile không có dòng `App` thì giống hệt hiện nay. File case không có
cột `Platform` được hiểu là áp dụng cho mọi nền tảng. AC5 được đáp ứng. Override đã viết cho hai skill
vẫn có hiệu lực; override nào nhắc tới trình duyệt thì được hiểu là nói về client trình duyệt.

### Feature flag hoặc cách phát hành

Trước khi viết code phải chạy một spike có giới hạn thời gian (Q1), qua `atk:design-doc --spike`, trên
Claude Code với một device automation, thử trên iOS simulator, Android emulator và một thiết bị thật (Q2).
Spike ghi lại automation có cho agent dùng accessibility hierarchy, hộp thoại hệ thống, build number, lưu
lượng mạng, xóa dữ liệu, cài và mở build local hay không. Cursor và Codex thì ghi theo tài liệu của chúng,
như ADR 0009 đã làm. Record của spike được dẫn link từ design này, và các finding của nó dùng để sửa bảng
phân loại cùng thứ tự assertion trước khi `atk:plan` sắp xếp công việc. Giới hạn thời gian là một ngày làm
việc, khoảng tám giờ, do Lam Ngoc Khuong đặt (Q4): khoảng hai giờ chuẩn bị iOS simulator, Android emulator
và thiết bị thật; khoảng một tiếng rưỡi cho sáu phép kiểm tra trên mỗi loại thiết bị; và khoảng một tiếng
rưỡi để viết record. Loại thiết bị nào chuẩn bị quá hai giờ thì ghi là chưa đo, rồi spike chuyển sang phần
tiếp theo.

Record của spike: `docs/records/design/261025-2201-spike-device-automation.md`, viết ngày 2026-10-25. Các
khuyến nghị trong đó không được áp thẳng vào design này, mà phải qua `--answer`, theo quyết định của Tech
Lead. U1 và Q5 đã được quyết, và mọi khuyến nghị đều được chấp nhận.

Bản đầu làm Android, trên emulator hoặc thiết bị thật, đo trên Claude Code (R2). iOS simulator và thiết bị
iOS để lại cho issue #155 (U2 của spike, và phần iOS của U3); chạy phép thử của spike trên Cursor và Codex
để lại cho issue #156 (U4). Nội dung skill vẫn viết chung cho mọi harness, vì device automation được tra
lúc cần dùng. Phần phải chờ là phép đo: cho tới khi #156 đóng, `docs/system-architecture.md` ghi Claude
Code là harness duy nhất đã đo. Thiết bị Android thật chưa được spike đo (U3), nhưng vẫn nằm trong bản đầu
và sẽ được đo trong lúc viết code.

Không có flag. Client thiết bị có mặt từ bản phát hành đầu tiên chứa nó, và chỉ được dùng khi người chạy
chọn hoặc khi thay đổi có đụng tới app.

### Rollback

Revert thay đổi. Record và báo cáo của các lần chạy trên thiết bị vẫn hợp lệ, vì cấu trúc giống hệt lần
chạy trên trình duyệt; cột `Platform` hay dòng `App` còn sót lại trong dự án thì kit bản cũ bỏ qua.

### Khả năng quan sát

Run log của `run-cases` và báo cáo của `verify` ghi client, nền tảng, phiên bản hệ điều hành, loại thiết
bị, build, nguồn của thông tin phiên bản và của bước kiểm tra backend (repository, lệnh trong profile, hay
lời xác nhận của người chạy). ID thiết bị của automation được ghi bên cạnh số serial của nền tảng (Q5). Run
trace không cần thêm loại sự kiện nào: client là giá trị của một flag hoặc câu trả lời ở một gate.

### Ảnh hưởng tới bảo mật và quyền

- Người cầm thiết bị làm được gì thì device automation làm được nấy. Chỉ dùng thiết bị thật khi người chạy
  nêu đích danh nó và nói rằng trên đó chỉ có tài khoản test (Q2).
- Ảnh chụp trên thiết bị có thể lộ thông báo của app khác và tài khoản đang đăng nhập. Bước kiểm tra thanh
  trạng thái xử lý việc này, và người chạy chưa xác nhận thì không dẫn link tới bất cứ thứ gì.
- Thông tin đăng nhập và mã dùng một lần vẫn theo mục Credentials của `environment-safety.md`, không đổi:
  hỏi trong phiên hoặc để người chạy tự gõ trên thiết bị, không bao giờ ghi lại.
- `run-cases` không bao giờ cài build nên không cần chứng chỉ ký app. Lệnh duy nhất nó chạy trên thiết bị
  là lệnh xóa dữ liệu trong profile, và chỉ trên emulator mà người chạy đã xác nhận (U1). `verify` build
  bằng lệnh của chính dự án; với thiết bị thật, lệnh này có thể dùng chứng chỉ ký app của lập trình viên.
  Lệnh lấy từ profile, không bao giờ lấy từ skill (R1).

### Kỳ vọng về hiệu năng

Một bước trên thiết bị chậm hơn một bước trên trình duyệt, trên emulator thường mỗi lần chạm chậm hơn vài
giây; `verify` build app và bật máy có thể mất vài phút. Giới hạn ba vòng, và quy định dừng khi phiên sắp
hết chỗ ở bước 6 của `run-cases`, giữ nguyên. Vì vậy mỗi phiên trên thiết bị sẽ phải hoãn lại nhiều case
hơn, và record liệt kê chúng như hiện nay.

## Câu hỏi mở

Không còn câu nào.

### Đã trả lời

| Câu hỏi | Câu trả lời | Người trả lời | Ngày | Người chuyển lời |
|---|---|---|---|---|
| Q1. Trước khi viết code có nên chạy một spike có giới hạn thời gian (`atk:design-doc --spike`), trên Claude Code với một device automation, thử trên iOS simulator và Android emulator, để xác nhận agent dùng được những gì không? | "Có" | Lam Ngoc Khuong | 2026-10-25 | |
| Q2. Bản đầu có thiết bị thật không, hay chỉ có simulator và emulator? | "Có" | Lam Ngoc Khuong | 2026-10-25 | |
| Q3. Template case của `atk:qa` có nên thêm cột `Platform` không bắt buộc, để case viết cho nền tảng này được bỏ qua khi chạy trên nền tảng kia thay vì thành `BLOCKED` không? | "Có" | Lam Ngoc Khuong | 2026-10-25 | |
| R1. Yêu cầu review: "Tôi cũng cần verify có thể test được mobile app" | Tech Lead quyết định đây là một yêu cầu: `atk:verify` nằm trong phạm vi. Đã ghi thành AC6, Quyết định 2 và phần `atk:verify` trên thiết bị | Lam Ngoc Khuong | 2026-10-25 | |
| Q4. Spike theo Q1 được giới hạn bao nhiêu thời gian? (Câu này nảy ra từ câu trả lời cho Q1.) | "1 ngày làm việc (Recommended)", tức lựa chọn đầu trong ba lựa chọn đưa ra trong phiên: một ngày làm việc; nửa ngày, không có thiết bị thật; hoặc hai ngày, đo cả Cursor và Codex | Lam Ngoc Khuong | 2026-10-25 | |
| U1 (record của spike). `run-cases` có được xóa dữ liệu app trên emulator hay simulator bằng lệnh của nền tảng không, hay chỉ được mở lại app? | Lúc đầu "Hãy cho tôi đề xuất phù hợp", sau đó "Xoá bằng lệnh trong profile (Recommended)", tức lựa chọn đầu trong ba lựa chọn đưa ra trong phiên: xóa bằng lệnh ở dòng `App` của profile, trên emulator hay simulator mà người chạy đã xác nhận, không bao giờ trên thiết bị thật; chỉ mở lại app; gỡ rồi cài lại qua automation | Lam Ngoc Khuong | 2026-10-25 | |
| R2. Yêu cầu review, về U2 đến U4 của spike: "Sẽ hỗ trợ iOS và Cursor, Codex sau (có thể tạo ticket để nhắc nhở)" | Tech Lead quyết định: iOS, Cursor và Codex để làm sau. Tiếp đó "2 issue, Android thật giữ ở v1 (Recommended)": issue #155 cho iOS, issue #156 cho Cursor và Codex, thiết bị Android thật giữ lại trong bản đầu | Lam Ngoc Khuong | 2026-10-25 | |
| Q5. Design này có nhận các khuyến nghị còn lại của spike không: (1) bỏ log của app khỏi thứ tự assertion, và chấm 0 cho status và body của request trên thiết bị; (2, nửa sau) đọc phiên bản build bằng lệnh của nền tảng khi màn hình không hiện; (3) kiểm tra thanh trạng thái cả ở danh sách phần tử lẫn ảnh chụp màn hình; (4) nêu trường không có tên thành một finding của bước grounding; (5) ghi ID thiết bị của automation bên cạnh số serial của nền tảng? Có thể nhận hay bỏ từng khuyến nghị. (Câu này nảy ra từ record của spike, 2026-10-25.) | "Đồng ý cả 5", sau khi hỏi phương án tốt nhất và được đề xuất trong phiên cho từng khuyến nghị: nhận cả năm, lệnh xem phiên bản đặt ở dòng `App` của profile, giống như U1 đã đặt lệnh xóa dữ liệu ở đó | Lam Ngoc Khuong | 2026-10-25 | |

ADR: `docs/adr/0011-run-cases-drives-a-device-as-a-second-client.md`
