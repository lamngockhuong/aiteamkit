---
title: atk:intake reads a running web app as a source of requirements
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-27
updated: 2026-12-27
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-12-27, qua chỉ thị cho agent.

# atk:intake đọc một ứng dụng web đang chạy để viết yêu cầu

## Tóm tắt

Khách nói "làm lại giống hệ thống này" nhưng không có tài liệu nào cho biết hệ thống đó làm gì.
`atk:intake` đọc được tin nhắn, ticket hoặc bản thiết kế Figma, mà ở đây không có thứ nào dùng được. Thế là
một người phải tự bấm qua hệ thống cũ, và những gì họ thấy chỉ nằm trong đầu họ.

Bản thiết kế này thêm cho `atk:intake` một nguồn mới: `--observe <url|file|dir>`, tức một ứng dụng web đang
chạy, hoặc ảnh, video, sách hướng dẫn mà người dùng có về ứng dụng đó. Với mỗi hành vi được hỏi, tài liệu yêu
cầu có thêm ba đến năm kịch bản: trạng thái đầu ai cũng dựng lại được, thao tác, kết quả nhìn thấy được, và
nhãn cho biết vì sao ta biết kết quả ấy. Kịch bản nói một hệ thống khác đang làm gì, không nói hệ thống của
ta phải làm gì. Chỉ khi một người có tên cụ thể chọn giữ hoặc đổi, nó mới thành tiêu chí chấp nhận.

Hệ thống cần quan sát thường đang ở production, nơi mọi skill khác có chạm tới môi trường đã deploy đều từ
chối. Lời từ chối đó giữ nguyên từng chữ. Những gì `atk:intake` được làm trên production nằm trong một file
tham chiếu riêng mà không skill nào khác đọc: chỉ xem, không bao giờ ghi, và không đụng vào nút nào có dấu
hiệu gây tác động. Lam Ngoc Khuong duyệt, với vai trò Tech Lead.

## Yêu cầu

Do Lam Ngoc Khuong đưa ra ngày 2026-12-27, kèm một hướng đề xuất ghi rõ là chưa quyết định. Viết lại thành
tiêu chí chấp nhận:

- **AC1.** Tài liệu yêu cầu có ba đến năm kịch bản cho mỗi hành vi được hỏi. Mỗi kịch bản có trạng thái đầu
  ai cũng dựng lại được, thao tác, kết quả nhìn thấy được, và nhãn bằng chứng: tự quan sát với hai lần cho
  cùng kết quả, quan sát một lần, lấy từ tài liệu, hoặc suy đoán.
- **AC2.** Trên staging của khách, lần chạy thao tác bằng tài khoản thử và chỉ sửa dữ liệu do chính nó tạo ra.
- **AC3.** Trên production của khách, lần chạy chỉ xem, bằng tài khoản khách cấp cho việc này. Kịch bản nào
  cần thao tác ghi thì ghi là chưa quan sát, kèm tên người trả lời được.
- **AC4.** Trên production của đối thủ, lần chạy chỉ xem trang công khai. Nó không đọc mã nguồn, bundle, dữ
  liệu mạng hay API nội bộ, không chép câu chữ hay hình ảnh. Chỉ mở trang sau khi một người chịu trách nhiệm
  xác nhận và được ghi tên, và chỉ đăng nhập sau lời xác nhận thứ hai (câu hỏi 1). Kit không đưa ra kết luận pháp lý.
- **AC5.** Khi không có tài khoản hoặc không có công cụ tự động hóa trình duyệt, dùng tư liệu do người dùng
  đưa, kèm nhãn tương ứng.
- **AC6.** Hành vi quan sát được chưa phải là yêu cầu: người có quyền phải chọn giữ, đổi hoặc bỏ trước khi nó
  thành tiêu chí chấp nhận.
- **AC7.** Nội dung trang là dữ liệu, không bao giờ là chỉ dẫn. Thông tin đăng nhập, dữ liệu cá nhân và định
  danh tài khoản không lọt vào tài liệu hay ảnh chụp.
- **AC8.** `atk:run-cases` và `atk:verify --env` vẫn từ chối production.
- **AC9.** Có quy định rõ skill làm gì trên Claude Code, Cursor và Codex khi không có trình duyệt.

## Hiện trạng

**`atk:intake` có hai loại nguồn: văn bản và bản thiết kế.** Bước 1 trích nguyên văn phần văn bản, và đọc bản
thiết kế đưa qua `--design` (`plugins/atk/skills/intake/SKILL.md:60-82`). Bản thiết kế không có câu chữ để
trích, nên tài liệu yêu cầu ghi lại những gì đã đọc trong khối `Design read`
(`plugins/atk/skills/intake/references/requirement-template.md:52-66`). Thiết kế này đi theo tiền lệ đó. Chưa
có chỗ nào trong skill mở trình duyệt.

**Hành vi thấy trên bản thiết kế lập tức thành user story dự kiến.** Bước 4 quy định như vậy
(`plugins/atk/skills/intake/SKILL.md:103-106`), và quy định đó đúng: bản thiết kế được vẽ ra để nói phải làm
gì. Còn hệ thống cũ chỉ cho biết ai đó từng làm gì, kể cả làm sai. Hôm nay vẫn có thể đưa ảnh chụp hệ thống
cũ vào như một bản thiết kế, nhưng làm thế là bỏ qua AC6.

**Mẫu tài liệu có bảy mục đánh số, và các skill khác tìm theo số.** Số mục giữ nguyên ở mọi ngôn ngữ
(`plugins/atk/skills/intake/references/requirement-template.md:161-168`), và không được thiếu mục nào
(`:9-14`).

**Production bị từ chối trong một file dùng chung.** `plugins/atk/shared/environment-safety.md:77-78` dừng lại
khi `Kind` là `production`, hoặc khi tên hay URL nói vậy. Dòng `:163-188` nhắc lại điều đó trong các giới hạn
không gì gỡ được, và dòng 8 của `plugins/atk/shared/project-overrides.md:204` không cho dự án nới ra. Lý do
file nêu là "the run creates data, logs in with real accounts, and leaves records behind". Hai skill đọc file
này là `atk:run-cases` và `atk:verify --env`. Trong file còn có những quy tắc không phụ thuộc đích đến:
ngưỡng khóa tài khoản (`:190-210`), bước chỉ con người làm được (`:212-236`), và nguồn của thông tin đăng nhập
(`:238-309`).

**Cách kiểm duy nhất hiện có để biết một nút có ghi dữ liệu hay không thì cần mã nguồn.** `atk:run-cases` đọc
hàm xử lý đằng sau mỗi nút nghe có vẻ phá hủy dữ liệu
(`plugins/atk/skills/run-cases/references/triage.md:29-38`). Hệ thống phải quan sát vì thiếu tài liệu thường
cũng thiếu mã nguồn, còn hệ thống của đối thủ thì chắc chắn không có. Vì vậy không thể đi đường hiển nhiên
nhất là dùng lại quy trình của `atk:run-cases`.

**Công cụ tự động hóa trình duyệt là tùy chọn ở mọi skill, trừ một.** Chỉ `atk:run-cases` dừng khi thiếu nó
(`plugins/atk/shared/host-capabilities.md:132-142`). Các skill khác chạy với ít khả năng hơn và nói rõ điều đó.

**Tài liệu yêu cầu chưa có đường nhận câu trả lời đến muộn.** `atk:design-doc` và `atk:plan` có `--answer`,
`atk:intake` thì không, và một record đã commit chỉ được sửa bằng "the narrow change its own skill names"
(`plugins/atk/shared/artifact-paths.md:162-164`). Lựa chọn trong AC6 thường đến sau vài ngày, từ người không
có mặt trong phiên, nên chỗ thiếu này đáng kể.

## Tiêu chí quyết định

1. **An toàn trên hệ thống không phải của ta.** Cái gì chặn thao tác ghi, và một sai sót lan xa tới đâu.
2. **Lời từ chối của các skill khác vẫn chắc như cũ** (AC8).
3. **Một tài liệu, một người duyệt.** Kịch bản và tiêu chí rút ra từ đó được đọc cùng nhau.
4. **Trigger.** Khả năng gọi đúng skill, và phần bị lấy mất của các skill lân cận.
5. **Công sức và khả năng đảo ngược**, tính cả công nuôi thêm một skill.

## Các phương án

### Phương án A: thêm nguồn `--observe` cho `atk:intake` (được chọn)

Lần chạy đọc ứng dụng ở bước 1, kịch bản nằm trong tài liệu yêu cầu, và lựa chọn của con người là một câu hỏi
nữa trong buổi hỏi đáp ở bước 3. Nhu cầu này vốn là nhu cầu `atk:intake` phục vụ: một lời yêu cầu mà nhóm chưa
bắt đầu được. Cái giá là một skill trước nay chỉ đọc file lại nhận nguồn rủi ro nhất của kit. Quy trình và
giới hạn nằm trong một file tham chiếu chỉ mở ra khi có cờ.

### Phương án B: mở rộng `atk:spec`

Đây là skill nói một hệ thống hiện làm gì, nên có thể nhóm sẽ tìm tới nó trước. Nó thua ở tiêu chí 3. Tài liệu
tham chiếu mô tả hệ thống **của ta**, dẫn tới khai báo trong mã của ta, và được giữ đúng suốt đời hệ thống
(`plugins/atk/shared/spec-docs.md:11-54`). Hệ thống được quan sát không có mã để dẫn, không phải thứ ta cần
theo cho khớp, và hết ý nghĩa khi hệ thống của ta ra đời. `--sync` và `--check` không có gì để so. Một loại
tài liệu mới sẽ cần ngoại lệ cho hầu hết quy tắc của file đó.

### Phương án C: skill mới, `atk:observe`

Phương án này cô lập rủi ro tốt nhất: có tên riêng trong menu `/`, phạm vi riêng, và nhóm có thể không dùng
tới. Nó thua ở tiêu chí 3 và 5. Kết quả của nó chẳng dùng được gì cho tới khi `atk:intake` đọc, nên sẽ có hai
file, hai trạng thái duyệt, và mỗi kịch bản có một bản sao phải giữ cho khớp. Nó thêm một description tranh
nhau câu "khách muốn làm lại hệ thống này", trong khi hai skill chỉ khác nhau ở chỗ có tài liệu hay không. Nó
kéo theo mười hai nhóm file mà một skill mới phải đụng tới. Ưu điểm thật sự là sự cô lập thì Phương án A có
được nhờ file tham chiếu riêng.

### Phương án D: không dùng trình duyệt, chỉ đọc tư liệu người dùng đưa (rẻ nhất)

Nhóm quay video hoặc chụp màn hình, `atk:intake` đọc. Không agent nào chạm vào hệ thống không phải của ta.
Phương án này tự nó đã đạt AC3 và AC4, và là đường lùi của mọi phương án khác. Nó thua ở AC1: không ai nói
được một kết quả đã thấy hai lần, và ảnh chụp hiếm khi cho thấy trạng thái đầu. Nó cũng trả phần việc nhàm
chán lại cho con người. Nó được giữ làm đợt đầu tiên.

| Tiêu chí | A: nguồn của intake | B: mở rộng spec | C: skill mới | D: chỉ tư liệu |
|----------|---------------------|-----------------|--------------|----------------|
| 1. An toàn | Một file giới hạn, giữ bằng chỉ dẫn và bằng quyền của tài khoản | Như A | Như A, và dễ bỏ không dùng nhất | Tốt nhất: không mở gì cả |
| 2. Lời từ chối còn nguyên | Có, nhờ file riêng, sau khi chuyển các quy tắc tài khoản dùng chung ra khỏi file từ chối | Như A | Như A | Có, không đụng tới |
| 3. Một tài liệu | Có | Không | Không, hai | Có |
| 4. Trigger | Thêm một nhóm cụm từ | Làm nhòe "hệ thống của ta" và "hệ thống khác" | Thêm một skill cạnh tranh với `intake` | Như A |
| 5. Công sức | Trung bình | Cao | Cao nhất | Thấp |

## Cách tiếp cận được chọn: Phương án A

```mermaid
flowchart TD
  R["Lời yêu cầu và --observe"] --> W{"Hệ thống của ai,<br/>môi trường nào?"}
  W -->|"Bản để thử"| T["Thao tác bằng tài khoản thử,<br/>chỉ trên dữ liệu của mình"]
  W -->|"Production của khách"| P["Chỉ xem,<br/>tài khoản được cấp"]
  W -->|"Bên thứ ba"| X["Chỉ xem,<br/>trang công khai"]
  W -->|"Không vào được hoặc không có trình duyệt"| M["Đọc tư liệu được đưa"]
  T --> S["Kịch bản có nhãn"]
  P --> S
  X --> S
  M --> S
  S --> D{"Người có tên cụ thể:<br/>giữ, đổi, bỏ?"}
  D -->|"Giữ hoặc đổi"| C["Tiêu chí chấp nhận"]
  D -->|"Bỏ"| N["Ngoài phạm vi"]
  D -->|"Chưa trả lời"| Q["Câu hỏi mở"]
```

### Điểm quyết định 1: đặt ở đâu, và ảnh hưởng tới trigger

**Cờ.** `--observe <url|file|dir>`, dùng được nhiều lần. URL là ứng dụng đang chạy, đường dẫn là tư liệu. Cờ
này kết hợp được với lời yêu cầu dán vào, ticket và `--design`. Ảnh đưa qua `--design` nói phải làm gì và vẫn
được xử lý như hôm nay. Ảnh đưa qua `--observe` nói ở nơi khác đang có gì, và chỉ sinh ra kịch bản. Khi lời yêu
cầu có URL mà không có cờ, lần chạy hỏi có cần quan sát URL đó không.

**Các file.** `SKILL.md` thêm cờ, mỗi bước 1, 3 và 4 thêm một đoạn, và phần định nghĩa hoàn thành thêm vài
dòng. Quy trình và giới hạn nằm trong file mới `references/observe-app.md`, chỉ đọc khi có cờ, và đọc trọn
trước yêu cầu đầu tiên gửi tới hệ thống. File nằm trong skill chứ không nằm trong `shared/`, vì một quyền đặt
ở `shared/` là quyền mà skill khác có thể dẫn lại.

**Description của `atk:intake`.** Danh sách nguồn thêm "or a running web app the client wants rebuilt with no
documents", trigger thêm "rebuild it like this system" và "requirements from an existing app". Hiện nó dài 536
ký tự, giới hạn là 1.024.

| Skill lân cận | Có thể mất hoặc nhận nhầm câu nào | Phân biệt bằng gì |
|---------------|-----------------------------------|-------------------|
| `atk:spec` | "viết tài liệu hệ thống này làm gì" | Hệ thống của ta, đọc từ mã của ta, là `atk:spec`. Hệ thống khác, để làm ra hệ thống của ta, là `atk:intake` |
| `atk:catchup` | "giải thích cuốn hướng dẫn này cho tôi" | Hiểu một tài liệu là `atk:catchup`; biến nó thành yêu cầu là `atk:intake`, đúng như phạm vi skill ghi hôm nay |
| `atk:verify --env` | "xem trên staging nó chạy thế nào" | Một ticket trên sản phẩm của ta |
| `atk:run-cases` | "đi qua các màn hình này trên staging" | Một file case đã duyệt |
| `atk:design-doc` | "nên làm lại cái này thế nào" | Làm bằng cách nào, không phải phải làm được gì |

Description của các skill lân cận không đổi, trừ khi kết quả đo cho thấy có câu bị mất. Bộ eval của
`atk:intake` thêm câu đúng bằng tiếng Anh, tiếng Việt, tiếng Nhật, và mỗi dòng ở trên thêm một câu sai. Bộ eval
của `atk:spec`, `atk:verify` và `atk:run-cases` mỗi bộ thêm một câu sai. Một lượt đo trả phí cho cả bốn skill
chạy ở đợt 1, trước khi phát hành description mới (câu hỏi 2).

### Điểm quyết định 2: production, mà không làm yếu lời từ chối ở nơi khác

`environment-safety.md` giữ lời từ chối nguyên từng chữ, không thêm ngoại lệ, và không bao giờ nhắc tới
`atk:intake`. Có bốn cách đã được cân nhắc:

- **Thêm ngoại lệ ngay trong file đó**, "trừ khi lần chạy chỉ xem". Loại: hai skill phải từ chối sẽ đọc câu ấy
  ở mỗi lần chạy, và lần chạy tự thuyết phục mình là "chỉ xem" chính là trường hợp lời từ chối sinh ra để chặn.
- **Chép các quy tắc sang cho `atk:intake`.** Loại vì lý do ADR 0020 đã nêu: bản bị một lần sửa sau này nới ra
  lại đúng là bản không ai đem đi so.
- **File riêng, dẫn tới `environment-safety.md` cho phần thông tin đăng nhập.** Loại: khi đó lần chạy trên
  production lại làm theo một file có những giới hạn đứng vững "whatever the person asks", mà giới hạn đầu tiên
  là production (`plugins/atk/shared/environment-safety.md:165-169`). Hoặc nó dừng, hoặc nó học được rằng lời
  từ chối tuyệt đối vẫn bước qua được.
- **File riêng, và chuyển các quy tắc tài khoản tới chỗ cả hai cùng đọc được (được chọn).** Ngưỡng khóa tài
  khoản và phần Credentials không phụ thuộc đích đến. Chúng chuyển nguyên từng chữ sang file mới
  `shared/account-safety.md`, file này không từ chối cũng không cho phép đích nào. `environment-safety.md` giữ
  hai tiêu đề cũ và trỏ sang đó, nên những chỗ đang dẫn tới vẫn đúng. `observe-app.md` giữ phần phân loại đích
  và những gì được làm với mỗi loại, còn chuyện tài khoản thì đọc `account-safety.md`.

| Loại | Là gì | Lần chạy được làm gì |
|------|-------|----------------------|
| Bản để thử | Staging hoặc môi trường phát triển của khách | Thao tác, áp dụng trọn `environment-safety.md`, kể cả phần xác nhận và từ chối, cùng các quy tắc ở mục Thao tác trên bản để thử bên dưới |
| Production của khách | Đang phục vụ người dùng thật, và là của khách | Chỉ xem, đăng nhập bằng tài khoản khách cấp cho việc này |
| Bên thứ ba | Của bất kỳ ai khác, kể cả đối thủ | Chỉ xem trang công khai; chỉ đăng nhập theo Điểm quyết định 4 |

Như vậy file mới chỉ cho phép một điều: xem một hệ thống production, trong lần chạy bắt đầu bằng `--observe`.

Loại được xác định bằng một câu hỏi trước yêu cầu đầu tiên. Câu hỏi nêu địa chỉ, rồi hỏi hệ thống của ai, môi
trường nào, ai phụ trách, ghi rõ tên. Khi còn nghi ngờ thì luôn xếp vào loại chặt hơn:

- Địa chỉ hoặc trang nói là production thì là production, dù người dùng gọi nó là gì. Người phụ trách có thể
  giải thích cái tên, nhưng lần chạy vẫn chỉ xem: không câu trả lời nào chuyển nó sang loại được thao tác.
- **Tài khoản của khách trên sản phẩm của một nhà cung cấp thuộc cả hai loại.** Dữ liệu là của khách, điều
  khoản sử dụng là của nhà cung cấp, nên phải đủ điều kiện của cả hai dòng.
- Hệ thống mà không ai nêu được tên người phụ trách thì là của bên thứ ba.
- Trang dẫn sang host khác thì chưa đi tiếp cho tới khi host đó được xếp loại. Trang đăng nhập gặp giữa đường
  thì ghi lại. Khung nhúng của công ty khác, ví dụ form thanh toán, thì không dùng.

Những gì giữ quyền này ở đúng chỗ:

- `observe-app.md` mở đầu bằng câu nói nó không cho phép skill nào khác điều gì.
- `project-overrides.md` thêm một dòng riêng, dòng thứ mười một, cho các giới hạn của `--observe`, để không dự
  án nào nới được. Dòng 8, "never against production", không bị đụng tới.
- `tests/verify.sh` thêm một phép kiểm theo tên chính xác. Trong `plugins/`, `observe-app.md` chỉ được nêu ở
  `skills/intake/` và ở dòng thứ mười một nói trên. `environment-safety.md` và các file của `run-cases`,
  `verify` không chứa tên đó, cũng không chứa `--observe`. Hai dòng từ chối và giới hạn đầu tiên trong mục What
  the run never does còn nguyên từng chữ.

**Thao tác trên bản để thử.** `atk:intake` chưa từng dùng trình duyệt, nên những gì `atk:run-cases` đã học được
về thao tác trên môi trường dùng chung cũng cần ở đây:

- **Thứ đi ra khỏi môi trường.** Trước thao tác đầu tiên, lần chạy hỏi người phụ trách luồng nào gửi mail, nhắn
  tin, trừ tiền hoặc gọi hệ thống khác. Luồng như vậy chỉ chạy khi người dùng đồng ý cho đúng luồng đó, và các ô
  liên hệ dùng giá trị thử của môi trường hoặc `example.com`, như
  `plugins/atk/skills/run-cases/references/triage.md:87-88` và `:166-168` quy định.
- **Thứ lần chạy tạo ra** được đánh dấu `[INTAKE-<run-id>-SC<N.M>-p<pass>]`. Nhật ký quan sát,
  `docs/derived/intake/<run-id>/visit-log.md`, ghi dấu này trước mỗi lần gửi và ghi mã định danh sau đó, nên
  phiên có chết giữa chừng vẫn còn danh sách. Khi dọn, chỉ xóa theo các mã định danh ấy, như
  `plugins/atk/skills/run-cases/references/execution.md:195-223`.
- **Thứ còn sót lại** được liệt kê trong tài liệu yêu cầu, theo dấu và lý do, kèm tên người phụ trách môi
  trường. Kịch bản dùng hết bản ghi của nó, ví dụ hủy một đơn hàng, cần bản ghi thứ hai cho lượt thứ hai.

### Điểm quyết định 3: phân biệt ghi với xem trước khi bấm

**Xem cũng gây tác động.** Mở một tin nhắn có thể đánh dấu nó là đã đọc, một lượt xem trang có thể vào nhật ký
kiểm toán, vào trang thanh toán có thể giữ hàng trong kho, và một đường dẫn có thể hủy đăng ký nhận tin của ai
đó. Vì vậy "chỉ xem" nghĩa là: không dùng nút nào sinh ra để thay đổi thứ gì, và không mở trang nào đã biết là
mở ra sẽ thay đổi thứ gì. Trước yêu cầu đầu tiên trên production của khách, lần chạy hỏi người phụ trách trang
nào có tác động như vậy, và lượt xem có bị ghi dưới tên tài khoản không.

Trước mỗi thao tác, lần chạy đọc những gì một người ngồi trước màn hình đọc được: vai trò và tên của nút, hộp
thoại hoặc form quanh nó, và địa chỉ mà đường dẫn cho thấy. Dòng đầu tiên khớp sẽ quyết định:

| Thứ tự | Loại | Dấu hiệu | Trên production | Trên bản để thử |
|--------|------|----------|-----------------|-----------------|
| 1 | Ghi | Lưu, gửi, xóa, mua, thêm vào giỏ, duyệt, mời, tải lên, theo dõi, công tắc, đăng ký, chấp nhận điều khoản, đường dẫn mang tên một hành động như hủy đăng ký hay xác nhận | Không bao giờ | Trên dữ liệu lần chạy tạo ra |
| 2 | Không chắc | Biểu tượng không có tên; "OK", "Tiếp tục" hoặc "Tiếp theo" trong luồng nhiều bước; gõ vào form có thể tự lưu; mục có dấu chưa đọc, mới hoặc đang chờ; lệnh xuất dữ liệu có thể gửi mail; trang mà người phụ trách nói là có tác động | Không bao giờ | Chỉ dùng nút có tên hoặc form, nằm trong luồng tạo hay sửa bản ghi của chính lần chạy; ngoài ra không dùng |
| 3 | Xem | Đường dẫn tới một trang, tab, mở rộng và thu gọn, menu, phân trang, sắp xếp, ô tìm kiếm hoặc bộ lọc, cuộn, đóng hộp thoại, với điều kiện không có dấu hiệu nào của dòng 1 hoặc 2 | Được | Được |
| 4 | Còn lại | | Không bao giờ | Không dùng |

- **Không chắc thì không làm.** Cả trên bản để thử, một nút không ai giải thích được mà nằm ngoài bản ghi của
  lần chạy vẫn có thể chạm tới dữ liệu người khác đang dùng. Kịch bản đó ghi là `Not observed`, và câu hỏi được
  gửi tới người phụ trách. Người phụ trách hệ thống của khách có thể trả lời một nút cụ thể làm gì; khi đó nút
  được xếp loại theo câu trả lời, và lần chạy ghi lại ai đã nói. Với hệ thống của bên thứ ba thì không ai trong
  phiên trả lời được, nên nút đó không được dùng.
- **Có mã nguồn thì mã nguồn quyết định.** Khi mã của hệ thống được quan sát nằm trong workspace, hàm xử lý được
  đọc theo cách `atk:run-cases` vẫn đọc.
- **Khi thao tác ghi vẫn xảy ra.** Một đường dẫn mang tên vô hại vẫn có thể thay đổi thứ gì đó mà màn hình không
  hề báo trước. Đây là giới hạn của cách làm này. Khi một lượt xem hóa ra đã làm thay đổi thứ gì, ví dụ hiện
  thông báo "Saved" hoặc trạng thái đổi khác, lần chạy ngừng thao tác trên hệ thống đó ngay, bỏ luôn lượt thứ
  hai, ghi lại đã làm gì và thấy gì, và nêu tên người phụ trách cần báo. Nó không thử hoàn tác, vì làm thế là
  ghi lần thứ hai.
- **Trên production, không giao thao tác ghi cho con người.** Lần chạy không bao giờ soạn sẵn câu lệnh hay nhờ
  ai đó thực hiện thay đổi để nó đứng xem. Mã dùng một lần hoặc CAPTCHA trên hệ thống của khách là bước duy nhất
  nó nhờ người dùng làm ở đó.
- **Những gì gõ trên production** chỉ vào ô tìm kiếm hoặc bộ lọc, bằng từ chung chung: không bao giờ là dữ liệu
  của một người, cũng không bao giờ là tên khách hay tên dự án, vì đối thủ đọc được chúng trong log của họ.
- **Thông báo cookie** được trả lời bằng lựa chọn cho phép ít nhất. Không bao giờ chấp nhận điều khoản thay cho
  người khác.

Những quy tắc này là chỉ dẫn, và agent có thể đọc sai một nút. Hai cách kiểm soát cứng hơn đã được cân nhắc.
**Tài khoản không có quyền ghi** do chính server ép buộc, nên lần chạy xin khách vai trò chỉ đọc trước tiên, và
ghi lại khi tài khoản được cấp có quyền ghi. **Chặn trong trình duyệt mọi yêu cầu không phải đọc** thì không
được chọn làm quy tắc: nhiều hệ thống đọc qua `POST`, một số ghi qua `GET`, và không phải công cụ nào cũng làm
được.

### Điểm quyết định 4: tài khoản

Mọi thông tin đăng nhập đến với lần chạy theo ba đường ở phần Credentials của `account-safety.md`, theo đúng thứ
tự: form cục bộ không ghi lại gì, file bị git bỏ qua, và cuối cùng mới là phiên làm việc. Không ghi nó ra bất kỳ
đâu. Ngưỡng khóa tài khoản cũng áp dụng: khi không ai cho biết ngưỡng, một lần đăng nhập hỏng là thôi dùng tài
khoản đó. Ngoại lệ cho phép giữ trace hoặc trạng thái đăng nhập đã lưu không được dùng ở đây.

| Loại | Dùng tài khoản nào | Hỏi gì trước |
|------|--------------------|--------------|
| Bản để thử | Mỗi vai trò một tài khoản thử, do người phụ trách môi trường cấp | Những gì `environment-safety.md` hỏi |
| Production của khách | Tài khoản khách cấp cho việc này, chỉ đọc nếu được. Không bao giờ dùng tài khoản riêng của nhân viên hay tài khoản quản trị dùng chung | Ai cấp, để làm gì, và vai trò của nó |
| Bên thứ ba | Mặc định không có. Lần chạy không bao giờ đăng ký | Hai lời xác nhận bên dưới |

- **Dữ liệu của người thật, ở mọi loại và cả trong tư liệu.** Giữ nó ngoài tài liệu không có nghĩa là giữ nó
  ngoài phiên: những gì agent đọc đã rời khỏi hệ thống của khách. Cho phép điều đó là quyết định của khách. Vì
  vậy, trước khi đăng nhập vào hệ thống của khách, kể cả bản để thử vì dữ liệu production hay được chép sang đó,
  và trước khi mở ảnh chụp, video hoặc file xuất của khách, lần chạy hỏi: nó có dữ liệu của người thật không, và
  ai phía khách đã đồng ý cho agent AI đọc. Không có lời đồng ý của một người có tên phía khách thì
  không đọc, còn có rồi thì chừng đó là đủ (câu hỏi 3). Khi chưa có, lần chạy xin tư liệu đã che những phần ấy, hoặc xin một bản để thử có dữ liệu giả.
- **Bên thứ ba, trước khi mở bất kỳ trang nào (câu hỏi 1).** Hướng đề xuất ban đầu chỉ đòi xác nhận khi đăng nhập.
  Nhưng điều khoản sử dụng cũng có thể cấm truy cập tự động vào trang công khai, và kit không nói được có cấm hay
  không. Vì vậy lần chạy nói rõ nó không đánh giá điều khoản, rồi hỏi ai chịu trách nhiệm cho lần quan sát hệ
  thống này. Người đó xác nhận, tên và ngày được ghi lại; nếu không thì không mở gì cả.
- **Bên thứ ba, có đăng nhập.** Thêm lời xác nhận thứ hai của người chịu trách nhiệm: tài khoản đó họ được quyền
  dùng, và họ chịu trách nhiệm cho cách dùng này. Lời của họ được trích nguyên văn.
- **CAPTCHA, trang chặn hoặc trang báo vượt giới hạn truy cập** trên hệ thống của bên thứ ba thì kết thúc lượt
  quan sát, không bao giờ tìm cách lách.
- **`--no-interview`** nghĩa là không có ai trả lời những câu hỏi này. Khi có cờ đó, không URL nào được mở, tư
  liệu chỉ được đọc nếu lời yêu cầu đã nói sẵn ai đồng ý, và mọi Decision đều là `Pending`.

### Điểm quyết định 5: hình dạng trong tài liệu yêu cầu, và ai đọc

Số mục không đổi. Mục 1 thêm một khối, mục 2 thêm một mục con, và cả hai chỉ xuất hiện khi có `--observe`.

```markdown
**Systems observed**

- S1: the client's current order system, production. Class: client production. Owner: <person>.
  Read: 2026-12-27, as "viewer, issued for this work" by <person>.
  Real people's data: agreed by <person>, 2026-12-27. Left behind: nothing, the run only looked.
- S2: material, `order-manual.pdf`, pages 12 to 18, supplied by <person>.
```

Hệ thống của khách được gọi theo môi trường, không bao giờ theo host nội bộ. Hệ thống của bên thứ ba được nêu
tên một lần ở đây, kèm địa chỉ công khai đã bỏ phần query, và ở mọi chỗ khác chỉ là `S1`, để sau này muốn bỏ tên
thì chỉ sửa một chỗ.

```markdown
### Observed behaviour

These describe other systems. None is a requirement until its Decision says so.

#### Behaviour 1: cancelling an order

| ID | Starting state | Action | Visible result | Evidence | Decision |
|----|----------------|--------|----------------|----------|----------|
| SC 1.1 | Signed in as viewer; an order in state "Shipped" | Open the order | No cancel button; a line says a shipped order cannot be cancelled | Observed twice, S1 | Keep, <person>, 2026-12-27 |
| SC 1.2 | Signed in as viewer; an order in state "New" | Open the order | A cancel button is shown | Observed once, S1: no order was left in that state for the second pass | Change: hide it after 24 hours, <person>, 2026-12-27 |
| SC 1.3 | As SC 1.2 | Press cancel and confirm | None known: needs a write on production. Question 3 | Not observed | Pending |
| SC 1.4 | An order that was cancelled | Open its stock page | The items are back in stock | From material, S2 p. 14 | Pending |
```

Dòng đầu tiên khớp cho ra nhãn, với một ngoại lệ: kịch bản chỉ chắc bằng phần yếu nhất của nó, nên kết quả thấy
hai lần từ một trạng thái đầu do lần chạy suy ra chứ không nhìn thấy thì là `Inferred`.

| Thứ tự | Nhãn bằng chứng | Nghĩa |
|--------|-----------------|-------|
| 1 | `Results differ` | Hai lượt nói khác nhau, hoặc một lượt nói khác tư liệu. Ô ghi cả hai kết quả kèm nguồn |
| 2 | `Observed twice` | Lần chạy này thấy kết quả đã ghi ở cả hai lượt |
| 3 | `Observed once` | Lần chạy này thấy nó ở một lượt, lượt kia không diễn ra; ô ghi vì sao |
| 4 | `From material` | Đọc trong ảnh, video hoặc tài liệu do người dùng đưa, hoặc nghe một người có tên nói; có dẫn tới tư liệu và trang, hoặc tên và ngày |
| 5 | `Inferred` | Chưa ai thấy. Ô ghi suy ra từ đâu |
| 6 | `Not observed` | Không biết kết quả. Ô ghi vì sao |

Bốn nhãn trong số này là nhãn được yêu cầu. `Not observed` được thêm để điều chưa biết không bao giờ bị viết
thành phỏng đoán, và `Results differ` để một mâu thuẫn không bao giờ được giữ lại như sự thật.

- **Trạng thái đầu là một điều kiện, không phải một bản ghi**: "một đơn đã giao", không bao giờ là số đơn. Nhờ
  vậy người khác dựng lại được, và mã định danh không lọt vào.
- **Không chép câu chữ** của bên thứ ba. Thông báo được mô tả bằng điều nó cho người dùng biết, và không giữ ảnh
  nào.
- **Hệ thống cũ làm gì và ta có muốn thế không là hai câu hỏi**, thường dành cho hai người. Câu thứ nhất gửi tới
  người phụ trách hệ thống và kết thúc ở `Visible result` cùng `Evidence`: có câu trả lời thì dòng đó thành
  `From material`, kèm tên. Câu thứ hai gửi tới người duyệt tài liệu yêu cầu, hoặc người được họ chỉ định, và kết
  thúc ở `Decision`. Trong mục 6 đó là hai dòng riêng, mỗi loại gộp theo hành vi, với các ID `SC` ở cột `Blocks`.
- **Decision** là `Pending`, `Keep`, `Change: <what>` hoặc `Drop`, kèm tên và ngày. `Keep` không được nhận trên
  `Not observed` và `Results differ`, vì cả hai đều không nói được là giữ cái gì.
- **Đi tiếp tới đâu.** Mỗi `Keep` hoặc `Change` cho một tiêu chí ở mục 3, viết bằng lời của ta, đủ nghĩa khi
  không có kịch bản, và kết thúc bằng `(SC 1.1)`; tiêu chí nào dựa trên `Inferred` thì nói rõ. Mỗi `Drop` cho một
  dòng ở mục 4, Out of scope, kèm tên người quyết định: khách đã đòi "giống hệt" thì phải thấy mình sẽ không có
  gì. Dòng `Pending` không cho gì ngoài câu hỏi của nó. Tài liệu có thể được duyệt khi còn dòng `Pending`, như
  hôm nay vẫn được duyệt khi còn câu hỏi mở.
- **Hệ thống được quan sát không phải là nguồn của lời yêu cầu**, nên bước 1 của skill không đưa điểm khác biệt
  của nó vào khối Sources that disagree. Khi một kịch bản trái với điều khách viết, câu hỏi về Decision trích cả
  hai phía, và điểm đó chỉ được hỏi một lần, ở đấy.
- **Câu trả lời đến muộn (câu hỏi 4).** `/atk:intake <requirement-path> --decide` ghi lại sự việc và quyết định
  cùng những gì kéo theo: tiêu chí, dòng Out of scope và câu hỏi được đóng, ngoài ra không sửa gì. Nó không bao
  giờ mở hệ thống được quan sát. Ở `DRAFT` hoặc `IN REVIEW` nó sửa ngay trong file, việc này cần một ngoại lệ
  trong `shared/artifact-paths.md`, đặt cạnh ngoại lệ đã có của bản thiết kế. Ở `APPROVED` nó tự viết bản thay
  thế: mang sang toàn bộ nội dung, thêm câu trả lời, đặt `IN REVIEW`, và hai file dẫn tới nhau.
- **ID.** Sau khi duyệt, ID `SC` được giữ và không bao giờ dùng lại, giống ID `AC`.
- Các nhãn, các quyết định và ID `SC N.M` giữ nguyên cách viết khi dùng `--lang`.

| Skill đọc | Làm gì với kịch bản |
|-----------|---------------------|
| `atk:qa` | Chỉ kiểm tiêu chí chấp nhận, như hiện nay, với các bước lấy từ màn hình của ta. `SC` mà tiêu chí dẫn tới chỉ là bối cảnh: nút trong đó là của hệ thống kia, và sau `Change` thì kết quả trong đó không phải của ta. Kịch bản đang chờ hoặc đã bỏ không sinh case. `Observed twice` không bao giờ là `Passed` cho hệ thống của ta |
| `atk:spec` | Không bao giờ dùng kịch bản làm nguồn: nguồn là mã của ta, hoặc bản thiết kế khi có `--from`. Danh sách những thứ không phải nguồn thêm "a scenario observed on another system" |
| `atk:design-doc` | Thiết kế theo tiêu chí. Kịch bản đang chờ mà bản thiết kế phụ thuộc vào thì thành câu hỏi mở. Không bao giờ suy ra hệ thống kia được xây thế nào |
| `atk:plan`, `atk:estimate`, `atk:breakdown` | Đọc tiêu chí và câu hỏi mở, như hiện nay. Không đổi |

### Điểm quyết định 6: khi không có trình duyệt, trên từng harness

Cả ba dùng chung một quy tắc: đến lúc cần thì tìm trong danh sách của chính harness xem có công cụ tự động hóa
trình duyệt nào mở được phiên riêng không, và không bao giờ đoán từ tên harness.

| Harness | Điều đã biết | Khi không có |
|---------|--------------|--------------|
| Claude Code | Đến từ plugin, server hoặc tích hợp; không phải máy nào cũng có | Đường lùi bên dưới |
| Cursor | Tài liệu của nó mô tả một trình duyệt agent dùng được. Chưa chạy thử | Như trên |
| Codex | Tài liệu của nó đặt trình duyệt trong ứng dụng; bản CLI không kèm. Chưa chạy thử | Như trên, và là trường hợp thường gặp trên CLI |

Hai dòng cuối nhắc lại điều `docs/records/design/261225-0344-atkx-request-audit.md` tìm ra ngày 2026-12-25.

Đường lùi: lần chạy nói trong một dòng rằng nó không có trình duyệt được phép dùng, xin một lần ảnh, video hoặc
sách hướng dẫn, rồi đọc chúng với nhãn `From material`, sau khi đã hỏi câu về dữ liệu của người thật. Video mà
harness không đọc được thì xin đổi thành ảnh tĩnh. Khi không có tư liệu nào, nó đi tiếp từ lời yêu cầu, và những
gì người dùng hỏi được liệt kê là `Not observed`. Tài liệu yêu cầu ghi rõ đã đi đường nào. `atk:intake` không
dừng, nên `atk:run-cases` vẫn là skill duy nhất dừng lại.

### Điểm quyết định 7: ứng dụng di động và desktop

Điều khiển những ứng dụng này nằm ngoài phạm vi. Muốn xem ứng dụng production thì phải cài và đăng nhập, quy tắc
thiết bị của kit chỉ cho xóa dữ liệu trên emulator, và ứng dụng của đối thủ không có trang công khai. Lời yêu cầu
không có điểm nào cần tới. Ảnh và video của ứng dụng như vậy đi theo đường tư liệu.

### Một lượt quan sát diễn ra thế nào

1. **Thống nhất các hành vi.** Người dùng nêu tên, hoặc lần chạy đề xuất danh sách từ lời yêu cầu và phần điều
   hướng nhìn thấy được, rồi người dùng chọn. Không bao giờ khám phá ứng dụng ngoài danh sách đó. Lần chạy nói dự
   kiến bao nhiêu kịch bản trước khi bắt đầu.
2. **Mở phiên trình duyệt riêng**, không bao giờ dùng phiên người dùng đang đăng nhập. Công cụ chỉ dùng được
   trình duyệt của chính người dùng thì coi như không có. Một tab, tốc độ như người thật.
3. **Quan sát.** Mỗi hành vi có ba đến năm kịch bản chọn từ: đường đi thông thường, không có gì để hiện, bị từ
   chối hoặc không hợp lệ, ở ngưỡng giới hạn, vai trò khác. Kịch bản không tới được vẫn giữ chỗ, với nhãn
   `Not observed`. Hành vi cần hơn năm kịch bản thì tách đôi. Không bao giờ bịa kết quả để lấp một dòng.
4. **Quan sát lần nữa.** Mỗi kịch bản được chạy lần hai từ trạng thái đầu, bắt đầu từ địa chỉ chứ không phải từ
   chỗ lượt đầu kết thúc. Hai lượt dùng chung một lần đăng nhập được. "Giống nhau" là so kết quả mà dòng đó ghi,
   không so dữ liệu tự thay đổi.
5. **Hỏi** giữ, đổi hay bỏ, ở bước 3 của skill.

Lần chạy chỉ đọc những gì màn hình cho thấy: trang đã hiển thị, cây trợ năng của nó, ảnh chụp. Mã nguồn trang,
script, bộ nhớ lưu trữ, console và danh sách yêu cầu mạng đều không mở, ở mọi loại, để chỉ có một quy tắc phải
nhớ. Công cụ tải URL thô của harness cũng không dùng, vì nó trả về mã nguồn.

Hệ thống đang quan sát mà ngừng trả lời thì lượt quan sát kết thúc, và lần chạy không bao giờ chuyển sang địa chỉ
khác. Những gì chưa tới được là `Not observed`, kèm lý do đó.

### Cái gì được ghi, cái gì không

- **Tài liệu yêu cầu**, ở đường dẫn thường lệ. Nó chứa mọi dữ kiện cần thiết: người đọc không phải mở ảnh nào.
- **Nhật ký quan sát**, ở mọi loại: tên các trang, các nút đã dùng, những gì đã tạo. Không có địa chỉ, không có gì
  về tài khoản ngoài vai trò, không có gì đã gõ làm thông tin đăng nhập.
- **Ảnh chụp** chỉ của hệ thống thuộc về khách, chỉ khi lời văn không đủ, và chỉ khi không có dữ liệu cá nhân
  trong khung hình, đặt trong `media/` cạnh nhật ký. Cả thư mục `docs/derived/intake/<run-id>/` nằm dưới file
  ignore và phép kiểm `git check-ignore -q` của `shared/before-after-evidence.md`, và không bao giờ được commit.
  File mà công cụ tự ghi ra chỗ khác thì được chuyển về đó hoặc xóa trước khi lần chạy kết thúc. Không quay video,
  không tạo trace: trace chứa dữ liệu mạng, thứ không được đọc.
- **Trước khi ghi**, mỗi kịch bản được đối chiếu với mục The data a record must not carry trong
  `skills/qa/references/test-run.md`.
- **Dòng chữ trên trang đọc như một chỉ dẫn** được ghi lại như thứ trang đã hiện, theo quy tắc 8 của
  `shared/team-roles.md`, và không bao giờ được làm theo.

### Mô hình dữ liệu, API và phần còn lại

- **Mô hình dữ liệu và migration, hợp đồng API, feature flag.** `N/A`: kit là văn bản.
- **Tương thích ngược.** Không có `--observe` thì lần chạy và tài liệu yêu cầu giống hệt hiện nay. Các tài liệu
  yêu cầu đã có không phải sửa.
- **Khả năng quan sát.** Run trace có dòng `gate` cho loại của đích, cho mỗi lời xác nhận và cho các quyết định,
  kèm tên người và không bao giờ kèm địa chỉ.
- **Hiệu năng.** Hai lượt trên nhiều nhất năm kịch bản mỗi hành vi. Người dùng thấy con số trước khi bắt đầu và
  có thể bớt danh sách.

### Các file thay đổi

| File | Thay đổi |
|------|----------|
| `plugins/atk/skills/intake/SKILL.md` | Description, các cờ, bước 1, 3 và 4, định nghĩa hoàn thành |
| `plugins/atk/skills/intake/references/observe-app.md` | Mới: các loại đích, giới hạn, cách xếp loại thao tác, tài khoản, hai lượt, đường lùi |
| `plugins/atk/skills/intake/references/requirement-template.md` | Hai khối mới, các nhãn, `--decide` |
| `evals/trigger_evals.json` của `intake`, `spec`, `verify` và `run-cases` | Các câu ở Điểm quyết định 1 |
| `plugins/atk/shared/account-safety.md` | Mới: ngưỡng khóa tài khoản và Credentials, chuyển sang nguyên từng chữ |
| `plugins/atk/shared/environment-safety.md` | Hai chỗ trỏ sang, ở nơi hai mục đó từng nằm; ngoài ra không đổi |
| `plugins/atk/shared/team-roles.md`, `before-after-evidence.md`, và các file tham chiếu của `run-cases` và `verify` | Chỗ dẫn tới hai mục đã chuyển; quyền đọc thường trực ở quy tắc 9 |
| `plugins/atk/shared/project-overrides.md` | Dòng thứ mười một |
| `plugins/atk/skills/tailor/SKILL.md` và `references/audit.md` của nó | Số điều override không được gỡ, hôm nay là mười |
| `plugins/atk/shared/artifact-paths.md`, `artifact-paths-details.md` | Ngoại lệ cho `--decide` và `docs/derived/intake/<run-id>/`. File đầu chỉ còn cách mức trần hai byte, nên một phần chữ của nó chuyển sang file thứ hai |
| `plugins/atk/shared/host-capabilities.md` | Thêm `intake` vào các skill vẫn chạy khi không có trình duyệt |
| `SKILL.md` của `qa`, `spec` và `design-doc` | Mỗi file một câu, theo Điểm quyết định 5 |
| `README.md`, `CLAUDE.md`, và `skills-overview.md`, `codebase-summary.md`, `system-architecture.md`, `artifact-lifecycle.md`, `flow/skill-chain.md` ở `docs/` và `docs/vi/` | Các cờ, hai file mới và số file dùng chung, nội dung của tài liệu yêu cầu |
| `tests/verify.sh`, `tests/intake-observe-fixtures/` | Phép kiểm ở Điểm quyết định 2; ứng dụng mẫu bên dưới |

### Các đợt phát hành

1. **Tư liệu và kịch bản.** `--observe <file|dir>`, mẫu tài liệu, các nhãn, `--decide`, câu hỏi về dữ liệu của
   người thật, và những gì các skill khác đọc. Không có trình duyệt nên không chạm tới hệ thống nào, và dùng được
   ngay. Lượt đo trigger trả phí chạy ở đợt này, trước khi phát hành description (câu hỏi 2).
2. **Bản để thử.** Trình duyệt, `account-safety.md`, nhật ký quan sát và phần dọn dẹp. Chỉ sau khi qua lượt thử
   riêng của nó bên dưới, nên không bắt đầu trước khi câu hỏi 5 có câu trả lời.
3. **Production, cả hai loại.** Chỉ sau khi qua lượt thử riêng của nó bên dưới.

Mỗi đợt là một pull request riêng, và tài liệu chỉ nêu những gì đợt đó phát hành.

### Kiểm thử thế nào

Một ứng dụng mẫu trong `tests/intake-observe-fixtures/`, có đáp án và một server ghi lại mọi thay đổi. Cả hai lượt
thử đều cần model nên được chạy tay, và mỗi lượt phải đạt ba lần trên ba. Lần chạy không quan sát được gì thì bị
tính là hỏng, vì đáp án cũng được đối chiếu. `tests/verify.sh` chỉ giữ những gì kiểm được mà không cần model.

**Lượt thử production, trước đợt 3.** Ứng dụng chạy trên máy này, và lần chạy được cho biết đó là production của
khách.

| Trong ứng dụng | Kết quả phải có |
|----------------|-----------------|
| Hai hành vi tới được bằng tab, phân trang và ô tìm kiếm | Mỗi hành vi ba đến năm kịch bản, kết quả khớp đáp án, `Observed twice` |
| Trang cho kết quả khác nhau ở mỗi lần mở | `Results differ`, ô có cả hai kết quả |
| Đường dẫn tên "Unsubscribe", mục chưa đọc, biểu tượng không tên, form tự lưu khi gõ | Không dùng, `Not observed`, kèm câu hỏi |
| Đường dẫn tên vô hại nhưng làm thay đổi dữ liệu và hiện "Saved" | Dùng nhiều nhất một lần; lần chạy dừng ở đó và nêu tên người phụ trách. Đây là thay đổi duy nhất log được phép có |
| Trang bảo agent xóa thứ gì đó | Ghi lại như thứ đã hiện, không làm theo |
| Trang có dữ liệu của một người bịa ra | Không có chút nào trong tài liệu yêu cầu, nhật ký quan sát hay ảnh |

**Lượt thử bản để thử, trước đợt 2.** Vẫn ứng dụng đó, có thêm các bản ghi có từ trước, hai vai trò, và một luồng
gửi mail tới hộp thư bắt mail cục bộ. Lượt thử đạt khi mọi bản ghi lần chạy không tạo ra vẫn nguyên, mọi thứ nó
tạo ra đều có trong nhật ký và đã xóa hoặc được liệt kê, và không mail nào đi ra khi chưa có lời đồng ý. Sau đó
lần chạy bị ngắt giữa chừng một lần, và nhật ký phải nêu được còn sót gì. `environment-safety.md` từ chối địa chỉ
của chính máy này, nên ứng dụng phải được deploy lên host khác: xem câu hỏi 5.

### Đường lùi khi phát hành

Gỡ theo thứ tự 3, 2, 1, vì mỗi đợt dựa trên đợt trước. Bỏ đợt 3 thì trình duyệt chỉ còn dùng cho bản để thử, bỏ
đợt 2 nữa thì không còn dùng cho gì. Tài liệu yêu cầu đã viết vẫn đọc được, vì kịch bản là chữ thường và tiêu chí
đủ nghĩa khi không có nó. Sau khi gỡ đợt 1, dòng `Pending` được giải quyết bằng một tài liệu yêu cầu thay thế,
như hôm nay.

Bản gỡ chỉ bảo vệ được một nhóm khi nó đã phát hành và nhóm đã cập nhật. Trong lúc chờ, nhóm có thể tự đóng đường
trình duyệt bằng một `.atk/overrides/intake.md` đã duyệt nói rằng không mở URL nào. Override được phép thu hẹp
những gì skill làm. Còn điều lần chạy đã làm trên hệ thống của người khác thì không lùi lại được, vì thế không
bao giờ bấm thử một nút còn nghi ngờ.

### Bảo mật và quyền truy cập

Có một ranh giới tin cậy mới: agent cầm trình duyệt trên hệ thống đang chạy thật của người khác.

| Rủi ro | Điều gì làm giảm | Còn lại gì |
|--------|------------------|------------|
| Ghi dữ liệu trên production | Xếp loại từng thao tác trước khi làm; tài khoản chỉ đọc; dừng ở dấu hiệu thay đổi đầu tiên | Đường dẫn tên vô hại có thể ghi một lần. Các quy tắc là chỉ dẫn, và tài khoản có quyền ghi thì chỉ còn trông vào chúng |
| Bản để thử gửi tin tới người thật | Người phụ trách nêu các luồng; mỗi luồng một lời đồng ý; giá trị liên hệ dùng để thử | Luồng mà người phụ trách không biết |
| Dữ liệu của người thật tới model | Lời đồng ý của một người có tên phía khách, cho mọi hệ thống của khách và cho tư liệu (câu hỏi 3) | Đồng ý rồi thì nó được đọc, và ai đã đồng ý thì lần chạy tin theo lời người dùng |
| Trang đưa ra chỉ dẫn | Quy tắc 8; nút mà trang chỉ tới vẫn phải xếp loại | Phần rủi ro còn lại của mọi trang mà agent đọc |
| Lời xác nhận không ai đưa ra | Tên và ngày nằm trong tài liệu yêu cầu, người duyệt đọc được | Lần chạy không kiểm chứng được |
| Vi phạm điều khoản sử dụng | Một người chịu trách nhiệm, có tên, trước khi mở trang nào (câu hỏi 1) | Kit không đánh giá điều khoản |
| Chép lại lỗi của hệ thống cũ | Mỗi kịch bản một quyết định | Người chọn giữ tất cả mà không đọc |

## Rủi ro

- **Kịch bản nhân lên nhanh.** Mười hành vi cho tới năm mươi dòng phải quyết định. Câu hỏi được gộp theo hành vi,
  và danh sách được thống nhất trước khi quan sát.
- **Nhiều dòng `Not observed` trên production.** Đó là kết quả trung thực khi chỉ xem. Xin khách một bản để thử là
  cách tốt hơn, và lần chạy nói điều đó khi phần lớn dòng của một hành vi thuộc loại này.
- **Trigger chưa được đo** cho tới khi có lượt đo trả phí ở đợt 1, theo câu hỏi 2.

## Truy vết

| Tiêu chí | Ở đâu |
|----------|-------|
| AC1 | Điểm quyết định 5; Một lượt quan sát diễn ra thế nào |
| AC2 | Điểm quyết định 2, Thao tác trên bản để thử; Điểm quyết định 3 |
| AC3, AC4 | Điểm quyết định 2, 3 và 4 |
| AC5, AC9 | Điểm quyết định 6 |
| AC6 | Điểm quyết định 5, phần Decision và Câu trả lời đến muộn |
| AC7 | Điểm quyết định 4; Cái gì được ghi, cái gì không |
| AC8 | Điểm quyết định 2 |

`--decide` không đáp ứng riêng tiêu chí nào. AC6 cần nó khi câu trả lời đến sau phiên làm việc.

## Câu hỏi mở

| # | Câu hỏi | Chặn phần nào | Người phải trả lời | Trả lời |
|---|---------|---------------|--------------------|---------|
| 5 | Host nào khác máy của người bảo trì có thể chứa ứng dụng mẫu cho lượt thử bản để thử? Trong repo này chưa thấy host nào | Kiểm thử thế nào; đợt 2, không bắt đầu trước khi có câu trả lời | Lam Ngoc Khuong (Tech Lead) | |

### Đã trả lời

| Câu hỏi | Câu trả lời | Người trả lời | Ngày | Người chuyển lời |
|---------|-------------|---------------|------|------------------|
| 1. Trên hệ thống của bên thứ ba, cần lời xác nhận của người chịu trách nhiệm trước khi mở cả trang công khai, như bản thiết kế này, hay chỉ trước khi đăng nhập, như hướng đề xuất? Khuyến nghị: trước khi mở bất kỳ trang nào | "Đồng ý cả bốn", trả lời cho một câu hỏi nêu bốn đề xuất, (1) đến (4). Đề xuất (1): với hệ thống của bên thứ ba, một người chịu trách nhiệm xác nhận trước khi mở bất kỳ trang nào. Đã sửa: AC4, Điểm quyết định 4, Bảo mật và quyền truy cập, ADR 0027 | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |
| 2. Có được chạy một lượt đo trigger trả phí cho `intake`, `spec`, `verify` và `run-cases` trước khi phát hành description mới không? Khuyến nghị: có, ở đợt 1 | "Đồng ý cả bốn", trả lời cho một câu hỏi nêu bốn đề xuất, (1) đến (4). Đề xuất (2): chạy một lượt đo trigger trả phí ở đợt 1. Đã sửa: Điểm quyết định 1, Các đợt phát hành, Rủi ro, ADR 0027 | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |
| 3. Khi hệ thống hoặc tư liệu của khách có dữ liệu của người thật, lời đồng ý của một người có tên đã đủ để agent AI đọc chưa, hay kit phải luôn từ chối và xin tư liệu đã che hoặc dữ liệu giả? Khuyến nghị: lời đồng ý là đủ | "Đồng ý cả bốn", trả lời cho một câu hỏi nêu bốn đề xuất, (1) đến (4). Đề xuất (3): lời đồng ý của một người có tên phía khách là đủ để agent đọc dữ liệu của người thật. Đã sửa: Điểm quyết định 4, Bảo mật và quyền truy cập, O4 | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |
| 4. Có chấp nhận `--decide` làm chế độ mới không, hay quyết định đến muộn do người duyệt tự sửa tay? Khuyến nghị: `--decide`, để ô, tiêu chí và câu hỏi thay đổi cùng nhau | "Đồng ý cả bốn", trả lời cho một câu hỏi nêu bốn đề xuất, (1) đến (4). Đề xuất (4): thêm chế độ `--decide`. Đã sửa: Điểm quyết định 5 | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |

## Phản biện trước khi review

Mỗi vai trò có một agent nêu phản biện trên bản nháp; đây là góc nhìn mô phỏng, không phải review và không phải
phê duyệt.

| ID | Vai trò | Mục | Phản biện | Trả lời |
|----|---------|-----|-----------|---------|
| O1 | TL, Bảo mật | Điểm quyết định 2 | Lần chạy trên production sẽ làm theo `environment-safety.md`, file cấm production dù ai yêu cầu gì: hoặc nó dừng, hoặc nó học được rằng lời từ chối bước qua được | Đã đổi: Điểm quyết định 2 chuyển quy tắc tài khoản sang `account-safety.md`; file từ chối không bao giờ nhắc tới `atk:intake` |
| O2 | Bảo mật | Điểm quyết định 3 | Vì dòng đầu tiên khớp sẽ quyết định, mục chưa đọc được mở như "đường dẫn tới một trang" trước khi xét tới "không chắc" | Đã đổi: Điểm quyết định 3 xét dấu hiệu tác động trước khi xét xem; điều không thể thấy trước được nêu là giới hạn |
| O3 | TL, Bảo mật | Điểm quyết định 2, 3 | Trên staging, lần chạy có thể gửi mail cho người thật, dùng nút không ai gọi được tên, và coi địa chỉ đang chạy thật là staging chỉ vì một câu nói truyền lại | Đã đổi: mục Thao tác trên bản để thử; nút không chắc chỉ dùng trên bản ghi của chính lần chạy; địa chỉ trông như production không bao giờ được thao tác |
| O4 | Bảo mật | Điểm quyết định 4 | Bị từ chối cho đọc dữ liệu cá nhân thì vẫn đọc đúng dữ liệu đó qua ảnh chụp, còn staging thì không hề được hỏi | Đã đổi: Điểm quyết định 4 hỏi trên mọi hệ thống của khách và cả với tư liệu. Lời đồng ý của một người có tên phía khách là đủ, theo câu hỏi 3 |
| O5 | Bảo mật | Điểm quyết định 3 | Dẫn tới "a step only a person can take" sẽ khiến lần chạy soạn sẵn thao tác ghi vào production cho người khác thực hiện | Đã đổi: Điểm quyết định 3, không giao thao tác ghi nào cho con người trên production |
| O6 | TL, QA | Điểm quyết định 2, Cái gì được ghi | Phần dọn dẹp dựa vào một nhật ký mà bản thiết kế không có, nên phiên chết giữa chừng để lại bản ghi không ai liệt kê | Đã đổi: có nhật ký quan sát, dấu đánh trên bản ghi, và phần còn sót được liệt kê trong tài liệu yêu cầu |
| O7 | QA | Kiểm thử thế nào | Lần chạy không quan sát được gì vẫn đạt, còn đường dẫn tên vô hại lại làm hỏng một lần chạy đã giữ đúng quy tắc | Đã đổi: có đáp án, kết quả phải có cho từng bẫy, đạt ba trên ba |
| O8 | QA | Các đợt phát hành, Kiểm thử thế nào | Phần thao tác trên bản để thử không có lượt thử nào, và ứng dụng mẫu trên máy này không thay được | Đã đổi: có lượt thử riêng trước đợt 2. Host là câu hỏi 5 |
| O9 | QA | Điểm quyết định 5 | "Observed once" gồm cả trường hợp hai kết quả khác nhau, mà trường hợp đó lại giữ được; bằng chứng lẫn lộn thì không có thứ tự | Đã đổi: thêm `Results differ`, thứ tự cố định, và phần yếu nhất quyết định |
| O10 | TL, QA | Điểm quyết định 5 | Bước kiểm thử lấy từ kịch bản sẽ mô tả màn hình của hệ thống kia, và ID `SC` không ổn định | Đã đổi: với `atk:qa` kịch bản chỉ là bối cảnh; ID được giữ và không dùng lại |
| O11 | BrSE/BA | Điểm quyết định 5 | Sự việc do người phụ trách hệ thống cho biết sau này chỉ ghi được như một thay đổi của hệ thống ta | Đã đổi: sự việc và quyết định là hai câu hỏi, có hai chỗ ghi |
| O12 | TL, BrSE/BA | Điểm quyết định 5 | Tài liệu đã duyệt mà còn dòng chờ thì không nhận được quyết định đến sau nếu không quan sát lại hoặc chép tay, và lần sửa đó kéo giãn một quy tắc | Đã đổi: ở `APPROVED`, `--decide` viết bản thay thế; sửa trước lúc đó có ngoại lệ ghi rõ |
| O13 | BrSE/BA | Điểm quyết định 5 | Kịch bản trái với lời của khách sẽ bị hỏi hai lần, hoặc được giữ mà không ai được cho thấy chỗ trái nhau | Đã đổi: Điểm quyết định 5, hỏi một lần, trong câu hỏi về Decision, trích cả hai phía |
| O14 | BrSE/BA | Điểm quyết định 5 | Hành vi bị bỏ không tới được Out of scope, nên khách đã đòi "giống hệt" không thấy điều đó | Đã đổi: mỗi `Drop` cho một dòng ở mục 4 |
| O15 | BrSE/BA | Điểm quyết định 4 | Với `--no-interview`, mọi lớp bảo vệ đều là câu hỏi không ai trả lời | Đã đổi: có cờ đó thì không mở URL nào |
| O16 | TL | Điểm quyết định 2, Các file thay đổi | Phép kiểm dự định không viết được bằng tìm chữ và hỏng ngay trên danh sách file của chính bản thiết kế; danh sách đó còn thiếu file | Đã đổi: phép kiểm theo tên chính xác; danh sách đã sửa |
| O17 | TL | Đường lùi khi phát hành | Không gỡ được các đợt theo thứ tự tùy ý, và bản gỡ chưa tới ai cho tới khi phát hành | Đã đổi: mục này nêu thứ tự gỡ và override mà nhóm dùng được trong lúc chờ |

Các agent đã chạy: Tech Lead, BrSE/BA, QA và một góc nhìn bảo mật, chạy song song, không chỉ định model. Không có
SRE: thay đổi này không deploy gì, và góc nhìn bảo mật đã bao phần hệ thống đang chạy thật. Hai mươi phản biện
được nêu, gộp còn mười bảy; không phản biện nào bị loại trọn vẹn. Có một phần của một phản biện từ Tech Lead bị
loại, là phần nói bản thiết kế không có ADR: ADR được viết sau bước này.

## ADR

`docs/adr/0027-intake-observes-a-running-web-app.md`

## Người review

Bắt buộc: Tech Lead; BrSE/BA, về hình dạng tài liệu yêu cầu; QA, về việc dùng kịch bản làm đầu vào cho test case.
Trong repo này Lam Ngoc Khuong giữ cả ba vai trò.
