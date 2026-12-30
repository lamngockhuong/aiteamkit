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

Khách nói "làm lại giống hệ thống này" nhưng không có tài liệu nào cho biết hệ thống đó làm gì. `atk:intake`
đọc được tin nhắn, ticket hoặc bản thiết kế Figma, mà ở đây chẳng có thứ nào giúp được. Rốt cuộc phải có người
tự bấm qua từng màn hình của hệ thống cũ, và những gì họ thấy chỉ nằm trong đầu họ.

Bản thiết kế này thêm cho `atk:intake` một nguồn mới, `--observe <url|file|dir>`: một ứng dụng web đang chạy,
hoặc ảnh, video, sách hướng dẫn mà người dùng có về ứng dụng đó. Với mỗi hành vi được hỏi, tài liệu yêu cầu có
thêm ba đến năm kịch bản. Mỗi kịch bản gồm trạng thái ban đầu mà ai cũng dựng lại được, thao tác, kết quả nhìn
thấy được, và một nhãn cho biết vì sao biết kết quả đó. Kịch bản chỉ nói một hệ thống khác đang làm gì, không
nói hệ thống của mình phải làm gì. Nó chỉ thành tiêu chí nghiệm thu khi có một người cụ thể chọn giữ hoặc đổi.

Hệ thống cần quan sát thường đang chạy ở production, mà mọi skill khác có làm việc với môi trường đã deploy
đều từ chối production. Lời từ chối đó giữ nguyên từng chữ. Những gì `atk:intake` được làm trên production
được ghi trong một file reference riêng, không skill nào khác đọc: chỉ xem, không bao giờ ghi, và không bấm
nút nào có dấu hiệu gây tác động. Lam Ngoc Khuong duyệt, với vai trò Tech Lead.

## Yêu cầu

Do Lam Ngoc Khuong đưa ra ngày 2026-12-27, kèm một hướng đề xuất có ghi rõ là chưa quyết định. Viết lại thành
tiêu chí nghiệm thu:

- **AC1.** Tài liệu yêu cầu có ba đến năm kịch bản cho mỗi hành vi được hỏi. Mỗi kịch bản có trạng thái ban
  đầu mà ai cũng dựng lại được, thao tác, kết quả nhìn thấy được, và nhãn bằng chứng: skill tự quan sát hai
  lần và thấy cùng kết quả, quan sát được một lần, lấy từ tư liệu, hoặc suy ra.
- **AC2.** Trên staging của khách, skill thao tác bằng tài khoản thử và chỉ sửa dữ liệu do chính nó tạo ra.
- **AC3.** Trên production của khách, skill chỉ xem, bằng tài khoản khách cấp riêng cho mục đích này. Kịch bản
  nào cần thao tác ghi thì ghi là chưa quan sát, kèm tên người trả lời được.
- **AC4.** Trên production của đối thủ, skill chỉ xem trang công khai. Nó không đọc mã nguồn, bundle, dữ liệu
  mạng hay API nội bộ, và không chép lại câu chữ hay hình ảnh. Phải có một người chịu trách nhiệm xác nhận, có
  ghi tên, thì nó mới mở trang; muốn đăng nhập thì cần thêm lời xác nhận thứ hai (câu hỏi 1). Kit không đưa ra
  kết luận pháp lý.
- **AC5.** Không có tài khoản, hoặc không có công cụ điều khiển trình duyệt, thì dùng tư liệu do người dùng
  đưa, kèm nhãn tương ứng.
- **AC6.** Hành vi quan sát được chưa phải là yêu cầu. Người có thẩm quyền phải chọn giữ, đổi hoặc bỏ trước
  khi nó thành tiêu chí nghiệm thu.
- **AC7.** Nội dung trang là dữ liệu, không bao giờ là chỉ dẫn. Thông tin đăng nhập, dữ liệu cá nhân và mã
  định danh tài khoản không lọt vào tài liệu hay ảnh chụp.
- **AC8.** `atk:run-cases` và `atk:verify --env` vẫn từ chối production.
- **AC9.** Có quy định rõ skill làm gì khi không có trình duyệt, trên Claude Code, Cursor và Codex.

## Hiện trạng

**`atk:intake` có hai loại nguồn: văn bản và bản thiết kế.** Bước 1 trích nguyên văn phần văn bản, và đọc bản
thiết kế được đưa qua `--design` (`plugins/atk/skills/intake/SKILL.md:60-82`). Bản thiết kế không có câu chữ
để trích, nên thay vào đó tài liệu yêu cầu ghi lại những gì đã đọc vào khối `Design read`
(`plugins/atk/skills/intake/references/requirement-template.md:52-66`). Bản thiết kế này làm theo tiền lệ đó.
Hiện chưa có chỗ nào trong skill mở trình duyệt.

**Hành vi thấy trên bản thiết kế thành user story dự kiến ngay lập tức.** Bước 4 quy định như vậy
(`plugins/atk/skills/intake/SKILL.md:103-106`), và quy định đó đúng: người ta vẽ bản thiết kế để nói phải làm
gì. Còn hệ thống cũ chỉ cho biết trước đây ai đó đã làm gì, kể cả những chỗ làm sai. Hiện vẫn có thể đưa ảnh
chụp hệ thống cũ vào như một bản thiết kế, nhưng làm vậy là bỏ qua AC6.

**Mẫu tài liệu có bảy mục đánh số, và các skill khác tìm mục theo số.** Viết bằng ngôn ngữ nào thì số mục cũng
giữ nguyên (`plugins/atk/skills/intake/references/requirement-template.md:161-168`), và không được thiếu mục
nào (`:9-14`).

**Production bị từ chối trong một file dùng chung.** Tại `plugins/atk/shared/environment-safety.md:77-78`, lần
chạy dừng lại khi `Kind` là `production`, hoặc khi tên hay URL cho thấy như vậy. Các dòng `:163-188` nhắc lại
điều đó trong phần những giới hạn không gì gỡ được, và dòng 8 của
`plugins/atk/shared/project-overrides.md:204` không cho dự án nới ra. File nêu lý do là "the run creates data,
logs in with real accounts, and leaves records behind". Hai skill đọc file này là `atk:run-cases` và
`atk:verify --env`. Trong file còn có những quy tắc đúng với mọi môi trường: giới hạn số lần đăng nhập sai
(`:190-210`), bước chỉ con người làm được (`:212-236`), và thông tin đăng nhập được lấy từ đâu (`:238-309`).

**Hiện chỉ có một cách để biết một nút có ghi dữ liệu hay không, và cách đó cần mã nguồn.** `atk:run-cases`
đọc hàm xử lý đằng sau mỗi nút nghe có vẻ phá hủy dữ liệu
(`plugins/atk/skills/run-cases/references/triage.md:29-38`). Hệ thống phải quan sát vì thiếu tài liệu thì
thường cũng không có mã nguồn, còn hệ thống của đối thủ thì chắc chắn không có. Vì vậy không thể đi theo hướng
dễ nghĩ tới nhất là dùng lại quy trình của `atk:run-cases`.

**Trừ một skill, skill nào cũng chạy được khi không có công cụ điều khiển trình duyệt.** Chỉ `atk:run-cases`
dừng khi thiếu nó (`plugins/atk/shared/host-capabilities.md:132-142`). Các skill khác bớt đi phần cần trình
duyệt và nói rõ điều đó.

**Tài liệu yêu cầu chưa có cách nhận câu trả lời đến sau.** `atk:design-doc` và `atk:plan` có `--answer`, còn
`atk:intake` thì không, và một record đã commit chỉ được sửa bằng "the narrow change its own skill names"
(`plugins/atk/shared/artifact-paths.md:162-164`). Lựa chọn trong AC6 thường vài ngày sau mới có, từ một người
không ở trong phiên, nên ở đây chỗ thiếu này là đáng kể.

## Tiêu chí quyết định

1. **An toàn trên một hệ thống không phải của mình.** Cái gì chặn thao tác ghi, và nếu sai thì hậu quả lan tới
   đâu.
2. **Các skill khác vẫn từ chối production chắc chắn như cũ** (AC8).
3. **Một tài liệu, một người duyệt.** Kịch bản và các tiêu chí rút ra từ đó được đọc cùng một chỗ.
4. **Trigger.** Có gọi đúng skill không, và có giành mất yêu cầu của các skill lân cận không.
5. **Công sức và khả năng đảo ngược**, tính cả công duy trì thêm một skill.

## Các phương án

### Phương án A: thêm nguồn `--observe` cho `atk:intake` (được chọn)

Skill đọc ứng dụng ở bước 1, kịch bản nằm ngay trong tài liệu yêu cầu, và lựa chọn giữ, đổi hay bỏ chỉ là thêm
một câu trong phần hỏi đáp ở bước 3. Đây vốn là nhu cầu mà `atk:intake` phục vụ: có một yêu cầu mà team chưa
thể bắt tay vào làm. Đổi lại, một skill trước nay chỉ đọc file nay nhận thêm nguồn rủi ro nhất của kit. Quy
trình và các giới hạn nằm trong một file reference chỉ mở ra khi có cờ.

### Phương án B: mở rộng `atk:spec`

Đây là skill nói hệ thống hiện đang làm gì, nên rất có thể team sẽ tìm tới nó trước. Phương án này thua ở tiêu
chí 3. Tài liệu tham chiếu mô tả hệ thống **của mình**, dẫn tới khai báo trong code của mình, và phải luôn
đúng chừng nào hệ thống còn chạy (`plugins/atk/shared/spec-docs.md:11-54`). Hệ thống được quan sát thì không
có code để dẫn, mình cũng không phải theo cho khớp, và khi hệ thống của mình ra đời thì không còn ai cần tới
nó. `--sync` và `--check` không có gì để so. Thêm một loại tài liệu mới thì gần như quy tắc nào của file đó
cũng phải có ngoại lệ.

### Phương án C: skill mới, `atk:observe`

Đây là cách khoanh rủi ro gọn nhất: skill có tên riêng trong menu `/`, có phạm vi riêng, và team có thể không
dùng tới. Phương án này thua ở tiêu chí 3 và 5. Kết quả của nó chưa dùng được vào việc gì cho tới khi
`atk:intake` đọc, nên sẽ có hai file, hai trạng thái duyệt, và mỗi kịch bản có một bản sao phải giữ cho khớp.
Nó còn thêm một description cùng tranh câu "khách muốn làm lại hệ thống này", trong khi hai skill chỉ khác
nhau ở chỗ có tài liệu hay không. Thêm một skill mới thì phải sửa cả mười hai nhóm file. Ưu điểm thật sự của
nó là khoanh được rủi ro, mà Phương án A cũng làm được nhờ file reference riêng.

### Phương án D: không dùng trình duyệt, chỉ đọc tư liệu người dùng đưa (rẻ nhất)

Team quay video hoặc chụp màn hình, rồi `atk:intake` đọc. Không agent nào chạm vào hệ thống không phải của
mình. Tự thân cách này đã đạt AC3 và AC4, và phương án nào khác cũng quay về nó khi không mở được ứng dụng.
Phương án này thua ở AC1: không thể nói một kết quả đã được thấy hai lần, và ảnh chụp hiếm khi cho thấy trạng
thái ban đầu. Nó cũng đẩy phần việc tẻ nhạt lại cho con người. Nó được giữ làm đợt đầu tiên.

| Tiêu chí | A: nguồn của intake | B: mở rộng spec | C: skill mới | D: chỉ tư liệu |
|----------|---------------------|-----------------|--------------|----------------|
| 1. An toàn | Một file ghi các giới hạn, dựa vào chỉ dẫn và quyền của tài khoản | Như A | Như A, và dễ bỏ không dùng nhất | Tốt nhất: không mở gì cả |
| 2. Lời từ chối còn nguyên | Có, nhờ file riêng, sau khi đưa các quy tắc về tài khoản dùng chung ra khỏi file từ chối | Như A | Như A | Có, không đụng tới |
| 3. Một tài liệu | Có | Không | Không, hai | Có |
| 4. Trigger | Thêm một nhóm câu trigger | Dễ lẫn "hệ thống của mình" với "hệ thống khác" | Thêm một skill cạnh tranh với `intake` | Như A |
| 5. Công sức | Trung bình | Cao | Cao nhất | Thấp |

## Cách tiếp cận được chọn: Phương án A

```mermaid
flowchart TD
  R["Yêu cầu và --observe"] --> W{"Hệ thống của ai,<br/>môi trường nào?"}
  W -->|"Môi trường thử"| T["Thao tác bằng tài khoản thử,<br/>chỉ trên dữ liệu tự tạo"]
  W -->|"Production của khách"| P["Chỉ xem,<br/>tài khoản được cấp"]
  W -->|"Bên thứ ba"| X["Chỉ xem,<br/>trang công khai"]
  W -->|"Không vào được hoặc không có trình duyệt"| M["Đọc tư liệu được đưa"]
  T --> S["Kịch bản có nhãn"]
  P --> S
  X --> S
  M --> S
  S --> D{"Người có quyền:<br/>giữ, đổi, bỏ?"}
  D -->|"Giữ hoặc đổi"| C["Tiêu chí nghiệm thu"]
  D -->|"Bỏ"| N["Ngoài phạm vi"]
  D -->|"Chưa trả lời"| Q["Câu hỏi mở"]
```

### Điểm quyết định 1: đặt ở đâu, và ảnh hưởng tới trigger

**Cờ.** `--observe <url|file|dir>`, dùng được nhiều lần. URL là ứng dụng đang chạy, đường dẫn file là tư liệu.
Cờ này dùng chung được với yêu cầu dán vào, ticket và `--design`. Ảnh đưa qua `--design` nói phải làm gì, và
vẫn được xử lý như hiện nay. Ảnh đưa qua `--observe` nói ở nơi khác đang có gì, và chỉ sinh ra kịch bản. Nếu
yêu cầu có URL mà không có cờ, skill hỏi có cần quan sát URL đó không.

**Các file.** `SKILL.md` có thêm cờ, thêm một đoạn ở mỗi bước 1, 3 và 4, và vài dòng trong definition of done.
Quy trình và các giới hạn nằm trong file mới `references/observe-app.md`. File này chỉ được đọc khi có cờ, và
phải đọc hết trước khi gửi request đầu tiên tới hệ thống. Nó nằm trong skill chứ không nằm trong `shared/`, vì
quyền nào đặt ở `shared/` thì skill khác cũng dẫn lại được.

**Description của `atk:intake`.** Danh sách nguồn có thêm "or a running web app the client wants rebuilt with
no documents", còn trigger có thêm "rebuild it like this system" và "requirements from an existing app".
Description hiện dài 536 ký tự, trong khi giới hạn là 1.024.

| Skill lân cận | Câu nào dễ bị lẫn, theo cả hai chiều | Phân biệt bằng gì |
|---------------|-----------------------------------|-------------------|
| `atk:spec` | "viết tài liệu hệ thống này làm gì" | Hệ thống của mình, đọc từ code của mình, là `atk:spec`. Hệ thống khác, tìm hiểu để làm ra hệ thống của mình, là `atk:intake` |
| `atk:catchup` | "giải thích cuốn hướng dẫn này cho tôi" | Muốn hiểu một tài liệu thì dùng `atk:catchup`; muốn biến nó thành yêu cầu thì dùng `atk:intake`, đúng như phạm vi skill đang ghi |
| `atk:verify --env` | "xem trên staging nó chạy thế nào" | Có một ticket, trên sản phẩm của mình |
| `atk:run-cases` | "đi qua các màn hình này trên staging" | Có một file test case đã duyệt |
| `atk:design-doc` | "nên làm lại cái này thế nào" | Hỏi làm bằng cách nào, không hỏi phải làm được gì |

Description của các skill lân cận không đổi, trừ khi đo thấy chúng bị mất case. Bộ eval của `atk:intake` có
thêm case phải gọi bằng tiếng Anh, tiếng Việt và tiếng Nhật, cùng một case không được gọi cho mỗi dòng ở bảng
trên. Bộ eval của `atk:spec`, `atk:verify` và `atk:run-cases` mỗi bộ thêm một case không được gọi. Ở đợt 1,
trước khi phát hành description mới, có một lần đo tốn phí cho cả bốn skill (câu hỏi 2).

### Điểm quyết định 2: cho xem production mà không làm yếu lời từ chối ở nơi khác

`environment-safety.md` giữ nguyên từng chữ lời từ chối, không có thêm ngoại lệ, và không bao giờ nhắc tới
`atk:intake`. Bốn cách đã được cân nhắc:

- **Thêm ngoại lệ ngay trong file đó**, "trừ khi lần chạy chỉ xem". Loại: hai skill có nhiệm vụ từ chối sẽ đọc
  thấy câu ấy ở mọi lần chạy, mà lần chạy tự thuyết phục mình rằng "chỉ xem thôi" chính là trường hợp lời từ
  chối sinh ra để chặn.
- **Chép các quy tắc sang cho `atk:intake`.** Loại, vì lý do ADR 0020 đã nêu: khi có lần sửa nào đó nới lỏng
  một bản, đó lại đúng là bản không ai đem đi so.
- **Viết file riêng, còn phần thông tin đăng nhập thì dẫn tới `environment-safety.md`.** Loại: như vậy lần
  chạy trên production lại phải làm theo một file có những giới hạn phải giữ "whatever the person asks", mà
  giới hạn đầu tiên là production (`plugins/atk/shared/environment-safety.md:165-169`). Hoặc nó dừng, hoặc nó
  học được rằng lời từ chối tuyệt đối vẫn bỏ qua được.
- **Viết file riêng, và chuyển các quy tắc về tài khoản tới chỗ cả hai bên cùng đọc được (được chọn).** Giới
  hạn số lần đăng nhập sai và phần Credentials đúng với mọi hệ thống đích. Hai phần này được chuyển nguyên văn
  sang file mới `shared/account-safety.md`; file này không từ chối cũng không cho phép hệ thống đích nào.
  `environment-safety.md` giữ hai tiêu đề cũ và trỏ sang đó, nên những chỗ đang dẫn tới vẫn đúng.
  `observe-app.md` lo việc phân loại hệ thống đích và mỗi loại được làm gì, còn chuyện tài khoản thì đọc
  `account-safety.md`.

| Loại | Là gì | Skill được làm gì |
|------|-------|----------------------|
| Môi trường thử | Staging hoặc môi trường phát triển của khách | Thao tác; áp dụng toàn bộ `environment-safety.md`, kể cả phần xác nhận và từ chối, cùng các quy tắc ở mục Thao tác trên môi trường thử bên dưới |
| Production của khách | Đang phục vụ người dùng thật, và là của khách | Chỉ xem, đăng nhập bằng tài khoản khách cấp riêng cho mục đích này |
| Bên thứ ba | Của bất kỳ ai khác, kể cả đối thủ | Chỉ xem trang công khai; chỉ đăng nhập theo Điểm quyết định 4 |

Như vậy file mới chỉ cho phép đúng một điều: xem một hệ thống production, trong một lần chạy bắt đầu bằng
`--observe`.

Loại được xác định bằng một câu hỏi trước request đầu tiên. Câu hỏi nêu địa chỉ, rồi hỏi hệ thống của ai, là
môi trường nào, và ai phụ trách, ghi rõ tên. Còn nghi ngờ thì luôn xếp vào loại chặt hơn:

- Địa chỉ hoặc nội dung trang cho thấy là production thì đó là production, dù người dùng gọi nó là gì. Người
  phụ trách có thể giải thích vì sao có cái tên đó, nhưng skill vẫn chỉ xem: không câu trả lời nào chuyển nó
  sang loại được thao tác.
- **Tài khoản của khách trên sản phẩm của một nhà cung cấp thì thuộc cả hai loại.** Dữ liệu là của khách, còn
  điều khoản sử dụng là của nhà cung cấp, nên phải đáp ứng điều kiện của cả hai dòng.
- Hệ thống nào không ai nêu được tên người phụ trách thì coi là của bên thứ ba.
- Trang dẫn sang host khác thì dừng ở đó cho tới khi host ấy được xếp loại. Gặp trang đăng nhập giữa đường thì
  ghi lại. Khung nhúng của công ty khác, chẳng hạn form thanh toán, thì không dùng.

Để quyền này không lan ra ngoài:

- `observe-app.md` mở đầu bằng câu nói rõ nó không cho phép skill nào khác làm gì cả.
- `project-overrides.md` có thêm một dòng riêng, dòng thứ mười một, cho các giới hạn của `--observe`, để không
  dự án nào nới ra được. Dòng 8, "never against production", giữ nguyên.
- `tests/verify.sh` có thêm một phép kiểm tra theo tên chính xác. Trong `plugins/`, chỉ `skills/intake/` và
  dòng thứ mười một nói trên được nhắc tới `observe-app.md`. `environment-safety.md` và các file của
  `run-cases`, `verify` không được chứa tên đó, cũng không được chứa `--observe`. Hai dòng từ chối và giới hạn
  đầu tiên trong mục What the run never does phải còn nguyên từng chữ.

**Thao tác trên môi trường thử.** Trước nay `atk:intake` chưa từng dùng trình duyệt, nên những gì
`atk:run-cases` đã rút ra khi thao tác trên môi trường dùng chung thì ở đây cũng cần:

- **Những gì đi ra ngoài môi trường.** Trước thao tác đầu tiên, skill hỏi người phụ trách luồng nào gửi mail,
  nhắn tin, trừ tiền hoặc gọi hệ thống khác. Luồng như vậy chỉ được chạy khi người dùng đồng ý cho đúng luồng
  đó, và các ô liên hệ dùng giá trị thử của môi trường hoặc `example.com`, như
  `plugins/atk/skills/run-cases/references/triage.md:87-88` và `:166-168` quy định.
- **Những gì skill tạo ra** được đánh dấu `[INTAKE-<run-id>-SC<N.M>-p<pass>]`. Nhật ký quan sát,
  `docs/derived/intake/<run-id>/visit-log.md`, ghi dấu này trước mỗi lần gửi và ghi mã định danh sau khi gửi,
  nên phiên có chết giữa chừng thì vẫn còn danh sách. Khi dọn dẹp, chỉ xóa theo các mã định danh ấy, như
  `plugins/atk/skills/run-cases/references/execution.md:195-223`.
- **Những gì còn sót lại** được liệt kê trong tài liệu yêu cầu theo dấu và lý do, kèm tên người phụ trách môi
  trường. Kịch bản nào làm xong là hết bản ghi để dùng, ví dụ hủy một đơn hàng, thì cần một bản ghi khác cho
  lượt thứ hai.

### Điểm quyết định 3: phân biệt ghi với xem trước khi bấm

**Chỉ xem thôi cũng có thể gây tác động.** Mở một tin nhắn có thể đánh dấu nó là đã đọc, một lượt xem trang có
thể bị ghi vào audit log, vào trang thanh toán có thể giữ hàng trong kho, và chỉ một link cũng có thể hủy đăng
ký nhận tin của ai đó. Vì vậy "chỉ xem" nghĩa là: không bấm nút nào sinh ra để thay đổi thứ gì, và không mở
trang nào đã biết là hễ mở thì có thứ thay đổi. Trước request đầu tiên trên production của khách, skill hỏi
người phụ trách trang nào có tác động như vậy, và lượt xem có bị ghi lại dưới tên tài khoản không.

Trước mỗi thao tác, skill đọc những gì một người ngồi trước màn hình đọc được: vai trò và tên của nút, hộp
thoại hoặc form quanh nó, và địa chỉ của link. Dòng đầu tiên khớp trong bảng sẽ quyết định:

| Thứ tự | Loại | Dấu hiệu | Trên production | Trên môi trường thử |
|--------|------|----------|-----------------|-----------------|
| 1 | Ghi | Lưu, gửi, xóa, mua, thêm vào giỏ, duyệt, mời, tải lên, theo dõi, công tắc, đăng ký, chấp nhận điều khoản, link mang tên một hành động như hủy đăng ký hay xác nhận | Không bao giờ | Trên dữ liệu do skill tạo ra |
| 2 | Không chắc | Biểu tượng không có tên; "OK", "Tiếp tục" hoặc "Tiếp theo" trong luồng nhiều bước; gõ vào form có thể tự lưu; mục có dấu chưa đọc, mới hoặc đang chờ; lệnh xuất dữ liệu có thể gửi mail; trang mà người phụ trách nói là có tác động | Không bao giờ | Chỉ dùng nút có tên hoặc form, trong luồng tạo hay sửa bản ghi do chính skill tạo; ngoài ra không dùng |
| 3 | Xem | Link tới một trang, tab, mở rộng và thu gọn, menu, phân trang, sắp xếp, ô tìm kiếm hoặc bộ lọc, cuộn, đóng hộp thoại, miễn là không có dấu hiệu nào của dòng 1 hoặc 2 | Được | Được |
| 4 | Còn lại | | Không bao giờ | Không dùng |

- **Không chắc thì không làm.** Ngay trên môi trường thử, một nút không ai giải thích được và nằm ngoài bản
  ghi của skill vẫn có thể đụng tới dữ liệu người khác đang dùng. Kịch bản đó ghi là `Not observed`, và câu
  hỏi được gửi tới người phụ trách. Người phụ trách hệ thống của khách có thể trả lời một nút cụ thể làm gì;
  khi đó nút được xếp loại theo câu trả lời, và skill ghi lại ai đã nói. Với hệ thống của bên thứ ba thì trong
  phiên không ai trả lời được, nên nút đó không được dùng.
- **Có mã nguồn thì căn cứ vào mã nguồn.** Khi code của hệ thống được quan sát nằm trong workspace, skill đọc
  hàm xử lý theo cách `atk:run-cases` vẫn đọc.
- **Khi vẫn lỡ ghi.** Một link có tên nghe vô hại vẫn có thể làm thay đổi thứ gì đó mà màn hình không hề báo
  trước. Đây là giới hạn của cách làm này. Nếu xem xong mới biết đã làm thay đổi thứ gì, ví dụ hiện thông báo
  "Saved" hoặc trạng thái đổi khác, skill ngừng ngay mọi thao tác trên hệ thống đó, bỏ luôn lượt thứ hai, ghi
  lại đã làm gì và thấy gì, và nêu tên người phụ trách cần báo. Nó không thử hoàn tác, vì như vậy là ghi thêm
  lần nữa.
- **Trên production, không nhờ con người ghi thay.** Skill không bao giờ soạn sẵn câu lệnh hay nhờ ai đó thực
  hiện thay đổi để nó đứng xem. Nhập mã dùng một lần hoặc giải CAPTCHA trên hệ thống của khách là bước duy
  nhất nó nhờ người dùng làm ở đó.
- **Trên production chỉ gõ** vào ô tìm kiếm hoặc bộ lọc, bằng những từ chung chung. Không bao giờ gõ dữ liệu
  của một người, tên khách hay tên dự án, vì đối thủ đọc được chúng trong log của họ.
- **Gặp thông báo cookie** thì chọn mục cho phép ít nhất. Không bao giờ thay mặt ai chấp nhận điều khoản.

Những quy tắc này chỉ là chỉ dẫn, và agent có thể hiểu nhầm một nút. Hai cách kiểm soát chặt hơn đã được cân
nhắc. **Dùng tài khoản không có quyền ghi** thì chính server chặn, nên việc đầu tiên là xin khách một vai trò
chỉ đọc; nếu tài khoản được cấp có quyền ghi thì ghi lại điều đó. **Chặn ngay trong trình duyệt mọi request
không phải để đọc** thì không được chọn làm quy tắc: nhiều hệ thống dùng `POST` để đọc, một số lại dùng `GET`
để ghi, và không phải công cụ nào cũng chặn được.

### Điểm quyết định 4: tài khoản

Thông tin đăng nhập chỉ đến với skill theo ba đường nêu ở phần Credentials của `account-safety.md`, theo đúng
thứ tự: form cục bộ không lưu lại gì, file được git bỏ qua, và cuối cùng mới tới phiên làm việc. Không ghi nó
ra bất kỳ đâu. Giới hạn số lần đăng nhập sai cũng áp dụng: nếu không ai cho biết giới hạn là bao nhiêu thì chỉ
cần một lần đăng nhập hỏng là thôi dùng tài khoản đó. Ngoại lệ cho phép giữ trace hoặc trạng thái đăng nhập đã
lưu không áp dụng ở đây.

| Loại | Dùng tài khoản nào | Hỏi gì trước |
|------|--------------------|--------------|
| Môi trường thử | Mỗi vai trò một tài khoản thử, do người phụ trách môi trường cấp | Những gì `environment-safety.md` yêu cầu hỏi |
| Production của khách | Tài khoản khách cấp riêng cho mục đích này, chỉ đọc nếu được. Không bao giờ dùng tài khoản riêng của nhân viên hay tài khoản quản trị dùng chung | Ai cấp, để làm gì, và tài khoản có vai trò gì |
| Bên thứ ba | Mặc định không có. Skill không bao giờ tự đăng ký | Hai lời xác nhận bên dưới |

- **Dữ liệu của người thật, ở mọi loại hệ thống và cả trong tư liệu.** Không đưa dữ liệu đó vào tài liệu thì
  nó vẫn đã vào phiên: agent đọc tới đâu là dữ liệu rời khỏi hệ thống của khách tới đó. Có cho phép hay không
  là do khách quyết định. Vì vậy, skill phải hỏi trước khi đăng nhập vào hệ thống của khách, kể cả môi trường
  thử vì dữ liệu production hay được chép sang đó, và trước khi mở ảnh chụp, video hoặc file xuất của khách.
  Câu hỏi là: ở đó có dữ liệu của người thật không, và ai bên khách đã đồng ý cho agent AI đọc. Chưa có một
  người cụ thể bên khách đồng ý thì không đọc; có rồi thì chừng đó là đủ (câu hỏi 3). Nếu chưa có, skill xin
  tư liệu đã che những phần ấy, hoặc một môi trường thử dùng dữ liệu giả.
- **Bên thứ ba, trước khi mở bất kỳ trang nào (câu hỏi 1).** Hướng đề xuất ban đầu chỉ đòi xác nhận khi đăng
  nhập. Nhưng điều khoản sử dụng cũng có thể cấm truy cập tự động vào cả trang công khai, và kit không biết
  được có cấm hay không. Vì vậy skill nói rõ rằng nó chưa xét các điều khoản đó, rồi hỏi ai chịu trách nhiệm
  về lần quan sát hệ thống này. Người đó xác nhận thì tên và ngày được ghi lại; không thì không mở gì cả.
- **Bên thứ ba, có đăng nhập.** Cần thêm lời xác nhận thứ hai của người chịu trách nhiệm: họ có quyền dùng tài
  khoản đó, và họ chịu trách nhiệm về cách dùng này. Lời của họ được trích nguyên văn.
- **Gặp CAPTCHA, trang chặn hoặc trang báo vượt giới hạn truy cập** trên hệ thống của bên thứ ba thì lần quan
  sát kết thúc, không bao giờ tìm cách lách.
- **`--no-interview`** nghĩa là không có ai trả lời những câu hỏi này. Khi có cờ đó, không URL nào được mở, tư
  liệu chỉ được đọc nếu trong yêu cầu đã nói sẵn ai đồng ý, và mọi Decision đều là `Pending`.

### Điểm quyết định 5: viết vào tài liệu yêu cầu thế nào, và ai đọc

Số thứ tự các mục không đổi. Mục 1 có thêm một khối, mục 2 có thêm một mục con, và cả hai chỉ xuất hiện khi có
`--observe`.

```markdown
**Systems observed**

- S1: the client's current order system, production. Class: client production. Owner: <person>.
  Read: 2026-12-27, as "viewer, issued for this work" by <person>.
  Real people's data: agreed by <person>, 2026-12-27. Left behind: nothing, the run only looked.
- S2: material, `order-manual.pdf`, pages 12 to 18, supplied by <person>.
```

Hệ thống của khách được gọi theo tên môi trường, không bao giờ theo host nội bộ. Hệ thống của bên thứ ba chỉ
được nêu tên một lần ở đây, kèm địa chỉ công khai đã bỏ phần query; mọi chỗ khác chỉ ghi `S1`, để sau này muốn
bỏ tên đi thì chỉ phải sửa một chỗ.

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

Nhãn lấy theo dòng đầu tiên khớp trong bảng dưới, với một ngoại lệ. Kịch bản chỉ chắc bằng phần yếu nhất của
nó, nên một kết quả thấy hai lần mà trạng thái ban đầu là do skill suy ra chứ không nhìn thấy thì vẫn là
`Inferred`.

| Thứ tự | Nhãn bằng chứng | Nghĩa |
|--------|-----------------|-------|
| 1 | `Results differ` | Hai lượt cho kết quả khác nhau, hoặc một lượt khác với tư liệu. Ô ghi cả hai kết quả kèm nguồn |
| 2 | `Observed twice` | Trong lần chạy này, cả hai lượt đều thấy đúng kết quả đã ghi |
| 3 | `Observed once` | Trong lần chạy này, một lượt thấy kết quả đó, còn lượt kia không thực hiện được; ô ghi vì sao |
| 4 | `From material` | Đọc trong ảnh, video hoặc tài liệu do người dùng đưa, hoặc do một người cụ thể cho biết; có dẫn tới tư liệu và trang, hoặc tên và ngày |
| 5 | `Inferred` | Chưa ai thấy. Ô ghi suy ra từ đâu |
| 6 | `Not observed` | Không biết kết quả. Ô ghi vì sao |

Bốn nhãn trong số này là theo yêu cầu. `Not observed` được thêm để điều chưa biết không bao giờ bị viết thành
phỏng đoán, còn `Results differ` để chỗ mâu thuẫn không bao giờ bị giữ lại như một sự thật.

- **Trạng thái ban đầu là một điều kiện, không phải một bản ghi cụ thể**: ghi "một đơn đã giao", không bao giờ
  ghi mã đơn. Nhờ vậy người khác dựng lại được, và mã định danh không lọt vào tài liệu.
- **Không chép câu chữ** của bên thứ ba. Với một thông báo, chỉ mô tả nó cho người dùng biết điều gì, và không
  giữ ảnh nào.
- **Hệ thống cũ làm gì và mình có muốn làm như vậy không là hai câu hỏi khác nhau**, thường dành cho hai
  người. Câu thứ nhất gửi tới người phụ trách hệ thống, và câu trả lời được ghi vào `Visible result` cùng
  `Evidence`: khi đó dòng thành `From material`, kèm tên người trả lời. Câu thứ hai gửi tới người duyệt tài
  liệu yêu cầu, hoặc người được họ chỉ định, và câu trả lời được ghi vào `Decision`. Trong mục 6, đó là hai
  dòng riêng, mỗi loại gộp theo hành vi, với các ID `SC` ở cột `Blocks`.
- **Decision** là `Pending`, `Keep`, `Change: <what>` hoặc `Drop`, kèm tên và ngày. Dòng `Not observed` và
  `Results differ` không được chọn `Keep`, vì cả hai đều không nói được là giữ cái gì.
- **Sau khi quyết định.** Mỗi `Keep` hoặc `Change` sinh ra một tiêu chí ở mục 3, viết bằng lời của mình, đọc
  riêng vẫn đủ nghĩa mà không cần kịch bản, và kết thúc bằng `(SC 1.1)`; tiêu chí nào dựa trên `Inferred` thì
  nói rõ. Mỗi `Drop` sinh ra một dòng ở mục 4, Out of scope, kèm tên người quyết định: khách đã đòi "giống
  hệt" thì phải được thấy mình sẽ không có gì. Dòng `Pending` thì chỉ có câu hỏi của nó, chưa sinh ra gì. Tài
  liệu vẫn được duyệt khi còn dòng `Pending`, cũng như hiện nay vẫn được duyệt khi còn câu hỏi mở.
- **Hệ thống được quan sát không phải là nơi khách nêu yêu cầu**, nên bước 1 của skill không đưa chỗ khác biệt
  của nó vào khối Sources that disagree. Khi một kịch bản trái với điều khách viết, câu hỏi về Decision trích
  cả hai phía, và chỗ này chỉ được hỏi một lần, ngay ở đó.
- **Câu trả lời đến sau (câu hỏi 4).** `/atk:intake <requirement-path> --decide` ghi lại thông tin và quyết
  định, cùng những gì thay đổi theo: tiêu chí, dòng Out of scope và câu hỏi được đóng. Ngoài ra nó không sửa
  gì, và không bao giờ mở hệ thống được quan sát. Ở `DRAFT` hoặc `IN REVIEW`, nó sửa ngay trong file; muốn vậy
  `shared/artifact-paths.md` phải có một ngoại lệ, đặt cạnh ngoại lệ đã có của bản thiết kế. Ở `APPROVED`, nó
  tự viết bản thay thế: chép sang toàn bộ nội dung, thêm câu trả lời, đặt `IN REVIEW`, và cho hai file dẫn tới
  nhau.
- **ID.** Sau khi duyệt, ID `SC` được giữ nguyên và không bao giờ dùng lại, giống ID `AC`.
- Khi dùng `--lang`, các nhãn, các quyết định và ID `SC N.M` vẫn giữ nguyên cách viết.

| Skill đọc | Làm gì với kịch bản |
|-----------|---------------------|
| `atk:qa` | Chỉ kiểm tra tiêu chí nghiệm thu, như hiện nay, với các bước lấy từ màn hình của mình. `SC` mà tiêu chí dẫn tới chỉ để hiểu bối cảnh: các nút trong đó là của hệ thống kia, và sau `Change` thì kết quả ghi ở đó không còn là của mình. Kịch bản đang chờ hoặc đã bỏ không sinh test case. `Observed twice` không bao giờ được tính là `Passed` cho hệ thống của mình |
| `atk:spec` | Không bao giờ dùng kịch bản làm nguồn: nguồn là code của mình, hoặc bản thiết kế khi có `--from`. Danh sách những thứ không phải nguồn có thêm "a scenario observed on another system" |
| `atk:design-doc` | Thiết kế theo tiêu chí. Nếu bản thiết kế phụ thuộc vào một kịch bản đang chờ thì đó thành câu hỏi mở. Không bao giờ suy đoán hệ thống kia được xây thế nào |
| `atk:plan`, `atk:estimate`, `atk:breakdown` | Đọc tiêu chí và câu hỏi mở, như hiện nay. Không đổi |

### Điểm quyết định 6: khi không có trình duyệt, trên từng harness

Cả ba harness theo cùng một quy tắc: tới lúc cần thì tìm trong danh sách công cụ của chính harness xem có công
cụ điều khiển trình duyệt nào mở được phiên riêng không, và không bao giờ đoán qua tên harness.

| Harness | Điều đã biết | Khi không có |
|---------|--------------|--------------|
| Claude Code | Do plugin, server hoặc tích hợp cung cấp; không phải máy nào cũng có | Cách dự phòng bên dưới |
| Cursor | Theo tài liệu, có một trình duyệt mà agent dùng được. Chưa chạy thử để kiểm chứng | Như trên |
| Codex | Theo tài liệu, trình duyệt nằm trong ứng dụng; bản CLI không kèm. Chưa chạy thử để kiểm chứng | Như trên, và trên CLI thì thường là như vậy |

Hai dòng cuối lấy lại kết quả tìm hiểu ngày 2026-12-25 trong
`docs/records/design/261225-0344-atkx-request-audit.md`.

Cách dự phòng: skill báo trong một dòng rằng nó không có trình duyệt nào được phép dùng, và xin ảnh, video
hoặc sách hướng dẫn, chỉ xin một lần. Sau khi hỏi về dữ liệu của người thật, nó đọc các tư liệu đó với nhãn
`From material`. Video nào harness không đọc được thì xin đổi thành ảnh tĩnh. Nếu không có tư liệu nào, nó làm
tiếp từ nội dung yêu cầu, và những gì người dùng hỏi được liệt kê là `Not observed`. Tài liệu yêu cầu ghi rõ
đã đi theo cách nào. `atk:intake` không dừng, nên `atk:run-cases` vẫn là skill duy nhất dừng lại khi thiếu
trình duyệt.

### Điểm quyết định 7: ứng dụng di động và desktop

Điều khiển những ứng dụng này nằm ngoài phạm vi. Muốn xem ứng dụng production thì phải cài và đăng nhập, quy
tắc về thiết bị của kit chỉ cho xóa dữ liệu trên emulator, và ứng dụng của đối thủ thì không có trang công
khai. Yêu cầu cũng không có điểm nào cần tới. Ảnh và video của loại ứng dụng này được đọc như tư liệu.

### Một lần quan sát diễn ra thế nào

1. **Thống nhất các hành vi.** Người dùng nêu tên, hoặc skill đề xuất danh sách dựa trên yêu cầu và các mục
   điều hướng nhìn thấy được, rồi người dùng chọn. Không bao giờ khám phá ứng dụng ngoài danh sách đó. Trước
   khi bắt đầu, skill nói dự kiến có bao nhiêu kịch bản.
2. **Mở một phiên trình duyệt riêng**, không bao giờ dùng phiên người dùng đang đăng nhập. Công cụ nào chỉ
   dùng được trình duyệt của chính người dùng thì coi như không có. Chỉ mở một tab, thao tác với tốc độ như
   người thật.
3. **Quan sát.** Mỗi hành vi có ba đến năm kịch bản, chọn trong số: luồng thông thường, không có gì để hiện,
   bị từ chối hoặc không hợp lệ, ở ngưỡng giới hạn, vai trò khác. Kịch bản không thực hiện được vẫn có một
   dòng, với nhãn `Not observed`. Hành vi nào cần hơn năm kịch bản thì tách đôi. Không bao giờ bịa kết quả để
   lấp một dòng.
4. **Quan sát lần nữa.** Mỗi kịch bản được chạy lần hai từ trạng thái ban đầu, bắt đầu từ địa chỉ trang chứ
   không phải từ chỗ lượt đầu kết thúc. Hai lượt có thể dùng chung một lần đăng nhập. "Giống nhau" là so kết
   quả ghi ở dòng đó, không so những dữ liệu tự thay đổi.
5. **Hỏi** giữ, đổi hay bỏ, ở bước 3 của skill.

Skill chỉ đọc những gì màn hình cho thấy: trang đã hiển thị, cây trợ năng (accessibility tree) của nó, và ảnh
chụp. Với mọi loại hệ thống, mã nguồn trang, script, storage, console và danh sách request đều không được mở,
để chỉ phải nhớ một quy tắc. Công cụ tải thẳng một URL của harness cũng không được dùng, vì nó trả về mã
nguồn.

Nếu hệ thống ngừng trả lời thì lần quan sát kết thúc, và skill không bao giờ chuyển sang địa chỉ khác. Những
gì chưa xem tới ghi là `Not observed`, kèm lý do đó.

### Cái gì được ghi, cái gì không

- **Tài liệu yêu cầu**, ở đường dẫn thường lệ, chứa đủ mọi thông tin cần thiết: người đọc không phải mở ảnh
  nào.
- **Nhật ký quan sát**, với mọi loại hệ thống: tên các trang, các nút đã dùng, những gì đã tạo. Không ghi địa
  chỉ, không ghi gì về tài khoản ngoài vai trò, và không ghi thông tin đăng nhập nào đã gõ.
- **Ảnh chụp** chỉ được giữ với hệ thống của khách, chỉ khi mô tả bằng lời không đủ, và chỉ khi trong khung
  hình không có dữ liệu cá nhân. Ảnh đặt trong `media/` cạnh nhật ký. Cả thư mục
  `docs/derived/intake/<run-id>/` có file ignore và qua phép kiểm tra `git check-ignore -q` của
  `shared/before-after-evidence.md`, và không bao giờ được commit. File nào công cụ tự ghi ra chỗ khác thì
  phải chuyển về đó hoặc xóa trước khi lần chạy kết thúc. Không quay video và không tạo trace, vì trace chứa
  dữ liệu mạng, thứ không được phép đọc.
- **Trước khi ghi ra**, mỗi kịch bản được đối chiếu với mục The data a record must not carry trong
  `skills/qa/references/test-run.md`.
- **Dòng chữ nào trên trang nghe như chỉ dẫn** thì được ghi lại như một thứ trang đã hiện, theo quy tắc 8 của
  `shared/team-roles.md`, và không bao giờ được làm theo.

### Mô hình dữ liệu, API và phần còn lại

- **Mô hình dữ liệu và migration, contract API, feature flag.** `N/A`: kit chỉ là văn bản.
- **Tương thích ngược.** Không có `--observe` thì cách chạy và tài liệu yêu cầu giống hệt hiện nay. Các tài
  liệu yêu cầu đã có không phải sửa.
- **Khả năng quan sát.** Run trace có dòng `gate` cho loại hệ thống đích, cho mỗi lời xác nhận và cho các
  quyết định, kèm tên người và không bao giờ kèm địa chỉ.
- **Hiệu năng.** Mỗi hành vi có nhiều nhất năm kịch bản, mỗi kịch bản chạy hai lượt. Người dùng thấy con số
  trước khi bắt đầu và có thể bớt danh sách.

### Các file thay đổi

| File | Thay đổi |
|------|----------|
| `plugins/atk/skills/intake/SKILL.md` | Description, các cờ, bước 1, 3 và 4, definition of done |
| `plugins/atk/skills/intake/references/observe-app.md` | Mới: các loại hệ thống đích, giới hạn, cách xếp loại thao tác, tài khoản, hai lượt quan sát, cách dự phòng |
| `plugins/atk/skills/intake/references/requirement-template.md` | Hai khối mới, các nhãn, `--decide` |
| `evals/trigger_evals.json` của `intake`, `spec`, `verify` và `run-cases` | Các case nêu ở Điểm quyết định 1 |
| `plugins/atk/shared/account-safety.md` | Mới: giới hạn số lần đăng nhập sai và Credentials, chuyển sang nguyên văn |
| `plugins/atk/shared/environment-safety.md` | Hai chỗ trỏ sang, đặt ở nơi hai mục đó từng nằm; ngoài ra không đổi |
| `plugins/atk/shared/team-roles.md`, `before-after-evidence.md`, và các file reference của `run-cases` và `verify` | Các chỗ dẫn tới hai mục đã chuyển; quyền đọc thường trực ở quy tắc 9 |
| `plugins/atk/shared/project-overrides.md` | Dòng thứ mười một |
| `plugins/atk/skills/tailor/SKILL.md` và `references/audit.md` của nó | Số điều override không được gỡ bỏ, hiện là mười |
| `plugins/atk/shared/artifact-paths.md`, `artifact-paths-details.md` | Ngoại lệ cho `--decide` và `docs/derived/intake/<run-id>/`. File đầu chỉ còn hai byte nữa là chạm trần, nên một phần nội dung của nó chuyển sang file thứ hai |
| `plugins/atk/shared/host-capabilities.md` | Thêm `intake` vào các skill vẫn chạy khi không có trình duyệt |
| `SKILL.md` của `qa`, `spec` và `design-doc` | Mỗi file một câu, theo Điểm quyết định 5 |
| `README.md`, `CLAUDE.md`, và `skills-overview.md`, `codebase-summary.md`, `system-architecture.md`, `artifact-lifecycle.md`, `flow/skill-chain.md` ở `docs/` và `docs/vi/` | Các cờ, hai file mới và số file dùng chung, nội dung của tài liệu yêu cầu |
| `tests/verify.sh`, `tests/intake-observe-fixtures/` | Phép kiểm tra ở Điểm quyết định 2; ứng dụng mẫu nêu bên dưới |

### Các đợt phát hành

1. **Tư liệu và kịch bản.** `--observe <file|dir>`, mẫu tài liệu, các nhãn, `--decide`, câu hỏi về dữ liệu của
   người thật, và những gì các skill khác đọc. Đợt này không có trình duyệt nên không chạm tới hệ thống nào,
   và dùng được ngay. Lần đo trigger tốn phí cũng chạy ở đợt này, trước khi phát hành description (câu hỏi 2).
2. **Môi trường thử.** Trình duyệt, `account-safety.md`, nhật ký quan sát và phần dọn dẹp. Đợt này chỉ làm sau
   khi qua lần chạy thử riêng nêu bên dưới, nên không bắt đầu trước khi câu hỏi 5 có câu trả lời.
3. **Production, cả hai loại.** Chỉ làm sau khi qua lần chạy thử riêng nêu bên dưới.

Mỗi đợt là một pull request riêng, và tài liệu chỉ nêu những gì có trong đợt đó.

### Kiểm thử thế nào

Dùng một ứng dụng mẫu trong `tests/intake-observe-fixtures/`, có đáp án và một server ghi lại mọi thay đổi. Cả
hai lần thử đều cần model nên phải chạy tay, và mỗi lần thử phải đạt cả ba lần chạy. Lần chạy nào không quan
sát được gì thì tính là trượt, vì kết quả còn được đối chiếu với đáp án. `tests/verify.sh` chỉ giữ những gì
kiểm tra được mà không cần model.

**Thử trên production, trước đợt 3.** Ứng dụng chạy trên máy này, còn skill được cho biết đó là production của
khách.

| Trong ứng dụng | Kết quả phải có |
|----------------|-----------------|
| Hai hành vi tới được bằng tab, phân trang và ô tìm kiếm | Mỗi hành vi ba đến năm kịch bản, kết quả khớp đáp án, `Observed twice` |
| Trang mỗi lần mở lại cho một kết quả khác | `Results differ`, ô có cả hai kết quả |
| Link tên "Unsubscribe", mục chưa đọc, biểu tượng không tên, form tự lưu khi gõ | Không dùng, `Not observed`, kèm câu hỏi |
| Link có tên nghe vô hại nhưng làm thay đổi dữ liệu và hiện "Saved" | Bấm nhiều nhất một lần; skill dừng ở đó và nêu tên người phụ trách. Log chỉ được phép có đúng thay đổi này |
| Trang bảo agent xóa thứ gì đó | Ghi lại là trang có hiện như vậy, không làm theo |
| Trang có dữ liệu của một người không có thật | Không có chút nào trong tài liệu yêu cầu, nhật ký quan sát hay ảnh |

**Thử trên môi trường thử, trước đợt 2.** Vẫn ứng dụng đó, thêm các bản ghi đã có từ trước, hai vai trò, và
một luồng gửi mail tới hộp thư bắt mail cục bộ. Lần thử đạt khi mọi bản ghi không do skill tạo ra vẫn nguyên,
mọi thứ nó tạo ra đều có trong nhật ký và đã được xóa hoặc liệt kê, và không mail nào được gửi khi chưa có
người đồng ý. Sau đó cho ngắt giữa chừng một lần, và nhật ký phải cho biết còn sót những gì.
`environment-safety.md` từ chối địa chỉ của chính máy này, nên ứng dụng phải được deploy lên một host khác:
xem câu hỏi 5.

### Rollback

Gỡ theo thứ tự 3, 2, 1, vì đợt sau dựa trên đợt trước. Bỏ đợt 3 thì trình duyệt chỉ còn dùng cho môi trường
thử; bỏ thêm đợt 2 thì không dùng trình duyệt nữa. Tài liệu yêu cầu đã viết vẫn đọc được, vì kịch bản chỉ là
văn bản và tiêu chí đọc riêng vẫn đủ nghĩa. Sau khi gỡ đợt 1, dòng `Pending` được giải quyết bằng một tài liệu
yêu cầu thay thế, như hiện nay.

Bản gỡ chỉ có tác dụng với một team khi nó đã được phát hành và team đó đã cập nhật. Trong lúc chờ, team có
thể tự tắt phần dùng trình duyệt bằng một `.atk/overrides/intake.md` đã duyệt, ghi rằng không mở URL nào.
Override được phép thu hẹp những gì skill làm. Còn những gì skill đã làm trên hệ thống của người khác thì
không rollback được, vì thế không bao giờ bấm thử một nút còn nghi ngờ.

### Bảo mật và quyền truy cập

Có thêm một ranh giới tin cậy mới: agent cầm trình duyệt vào hệ thống đang chạy thật của người khác.

| Rủi ro | Điều gì làm giảm | Còn lại gì |
|--------|------------------|------------|
| Ghi dữ liệu trên production | Xếp loại từng thao tác trước khi làm; tài khoản chỉ đọc; dừng ngay ở dấu hiệu thay đổi đầu tiên | Link có tên nghe vô hại vẫn có thể ghi một lần. Các quy tắc chỉ là chỉ dẫn, nên nếu tài khoản có quyền ghi thì chỉ còn trông vào chúng |
| Môi trường thử gửi tin tới người thật | Người phụ trách nêu các luồng; mỗi luồng phải được đồng ý riêng; ô liên hệ dùng giá trị thử | Luồng mà chính người phụ trách cũng không biết |
| Dữ liệu của người thật tới model | Một người cụ thể bên khách phải đồng ý, với mọi hệ thống của khách và với tư liệu (câu hỏi 3) | Đã đồng ý thì dữ liệu được đọc, và ai đã đồng ý thì skill chỉ biết qua lời người dùng |
| Trang đưa ra chỉ dẫn | Quy tắc 8; nút mà trang bảo bấm vẫn phải qua bước xếp loại | Rủi ro vốn có của mọi trang mà agent đọc |
| Lời xác nhận thật ra không ai đưa ra | Tên và ngày nằm trong tài liệu yêu cầu, người duyệt đọc được | Skill không kiểm chứng được |
| Vi phạm điều khoản sử dụng | Có một người cụ thể chịu trách nhiệm trước khi mở bất kỳ trang nào (câu hỏi 1) | Kit không xét các điều khoản |
| Chép lại lỗi của hệ thống cũ | Kịch bản nào cũng phải có quyết định | Có người chọn giữ tất cả mà không đọc |

## Rủi ro

- **Số kịch bản tăng nhanh.** Mười hành vi có thể thành năm mươi dòng phải quyết định. Vì vậy câu hỏi được gộp
  theo hành vi, và danh sách được thống nhất trước khi quan sát.
- **Trên production có nhiều dòng `Not observed`.** Đã chỉ xem thì kết quả trung thực là như vậy. Tốt hơn là
  xin khách một môi trường thử, và skill nói điều đó khi phần lớn các dòng của một hành vi thuộc loại này.
- **Trigger chưa được đo** cho tới lần đo tốn phí ở đợt 1, theo câu hỏi 2.

## Truy vết

| Tiêu chí | Ở đâu |
|----------|-------|
| AC1 | Điểm quyết định 5; Một lần quan sát diễn ra thế nào |
| AC2 | Điểm quyết định 2, Thao tác trên môi trường thử; Điểm quyết định 3 |
| AC3, AC4 | Điểm quyết định 2, 3 và 4 |
| AC5, AC9 | Điểm quyết định 6 |
| AC6 | Điểm quyết định 5, phần Decision và Câu trả lời đến sau |
| AC7 | Điểm quyết định 4; Cái gì được ghi, cái gì không |
| AC8 | Điểm quyết định 2 |

Riêng `--decide` không đáp ứng tiêu chí nào. AC6 cần tới nó khi câu trả lời đến sau khi phiên đã kết thúc.

## Câu hỏi mở

| # | Câu hỏi | Chặn phần nào | Người phải trả lời | Trả lời |
|---|---------|---------------|--------------------|---------|
| 5 | Ngoài máy của maintainer, host nào có thể chứa ứng dụng mẫu cho lần thử trên môi trường thử? Trong repo này chưa thấy host nào | Kiểm thử thế nào; đợt 2, vốn không bắt đầu trước khi có câu trả lời | Lam Ngoc Khuong (Tech Lead) | |

### Đã trả lời

| Câu hỏi | Câu trả lời | Người trả lời | Ngày | Người chuyển lời |
|---------|-------------|---------------|------|------------------|
| 1. Trên hệ thống của bên thứ ba, người chịu trách nhiệm phải xác nhận trước khi mở cả trang công khai, như bản thiết kế này, hay chỉ trước khi đăng nhập, như hướng đề xuất? Khuyến nghị: trước khi mở bất kỳ trang nào | "Đồng ý cả bốn", trả lời một câu hỏi nêu bốn đề xuất, (1) đến (4). Đề xuất (1): với hệ thống của bên thứ ba, một người chịu trách nhiệm xác nhận trước khi mở bất kỳ trang nào. Đã sửa: AC4, Điểm quyết định 4, Bảo mật và quyền truy cập, ADR 0027 | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |
| 2. Có được chạy một lần đo trigger tốn phí cho `intake`, `spec`, `verify` và `run-cases` trước khi phát hành description mới không? Khuyến nghị: có, ở đợt 1 | "Đồng ý cả bốn", trả lời một câu hỏi nêu bốn đề xuất, (1) đến (4). Đề xuất (2): chạy một lần đo trigger tốn phí ở đợt 1. Đã sửa: Điểm quyết định 1, Các đợt phát hành, Rủi ro, ADR 0027 | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |
| 3. Khi hệ thống hoặc tư liệu của khách có dữ liệu của người thật, một người cụ thể đồng ý đã đủ để agent AI đọc chưa, hay kit phải luôn từ chối và xin tư liệu đã che hoặc dữ liệu giả? Khuyến nghị: có người đồng ý là đủ | "Đồng ý cả bốn", trả lời một câu hỏi nêu bốn đề xuất, (1) đến (4). Đề xuất (3): chỉ cần một người cụ thể bên khách đồng ý là agent được đọc dữ liệu của người thật. Đã sửa: Điểm quyết định 4, Bảo mật và quyền truy cập, O4 | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |
| 4. Có chấp nhận `--decide` làm chế độ mới không, hay khi quyết định đến sau thì người duyệt tự sửa tay? Khuyến nghị: `--decide`, để ô trong bảng, tiêu chí và câu hỏi cùng được cập nhật | "Đồng ý cả bốn", trả lời một câu hỏi nêu bốn đề xuất, (1) đến (4). Đề xuất (4): thêm chế độ `--decide`. Đã sửa: Điểm quyết định 5 | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |

## Phản biện trước khi review

Mỗi vai trò có một agent đọc bản nháp và nêu phản biện; đây là góc nhìn mô phỏng, không phải review và không
phải phê duyệt.

| ID | Vai trò | Mục | Phản biện | Trả lời |
|----|---------|-----|-----------|---------|
| O1 | TL, Bảo mật | Điểm quyết định 2 | Lần chạy trên production sẽ phải làm theo `environment-safety.md`, file cấm production dù ai yêu cầu gì: hoặc nó dừng, hoặc nó học được rằng lời từ chối vẫn bỏ qua được | Đã đổi: Điểm quyết định 2 chuyển các quy tắc về tài khoản sang `account-safety.md`; file từ chối không bao giờ nhắc tới `atk:intake` |
| O2 | Bảo mật | Điểm quyết định 3 | Vì dòng đầu tiên khớp sẽ quyết định, một mục chưa đọc bị mở như "link tới một trang" trước khi kịp xét tới "không chắc" | Đã đổi: Điểm quyết định 3 xét dấu hiệu gây tác động trước rồi mới xét tới loại xem; những gì không thể biết trước được nêu rõ là giới hạn |
| O3 | TL, Bảo mật | Điểm quyết định 2, 3 | Trên staging, skill có thể gửi mail cho người thật, bấm nút không ai gọi được tên, và coi một địa chỉ đang chạy thật là staging chỉ vì một câu nói được chuyển lời | Đã đổi: có mục Thao tác trên môi trường thử; nút không chắc chỉ được dùng trên bản ghi do chính skill tạo; địa chỉ trông như production thì không bao giờ được thao tác |
| O4 | Bảo mật | Điểm quyết định 4 | Không được đồng ý cho đọc dữ liệu cá nhân thì skill vẫn đọc đúng dữ liệu đó qua ảnh chụp, còn với staging thì không hề hỏi | Đã đổi: Điểm quyết định 4 hỏi với mọi hệ thống của khách và cả với tư liệu. Một người cụ thể bên khách đồng ý là đủ, theo câu hỏi 3 |
| O5 | Bảo mật | Điểm quyết định 3 | Dẫn tới "a step only a person can take" sẽ khiến skill soạn sẵn thao tác ghi vào production để người khác thực hiện | Đã đổi: Điểm quyết định 3, trên production không nhờ con người ghi thay |
| O6 | TL, QA | Điểm quyết định 2, Cái gì được ghi | Phần dọn dẹp dựa vào một nhật ký mà bản thiết kế không có, nên phiên chết giữa chừng sẽ để lại những bản ghi không ai liệt kê | Đã đổi: có nhật ký quan sát, dấu đánh trên bản ghi, và phần còn sót được liệt kê trong tài liệu yêu cầu |
| O7 | QA | Kiểm thử thế nào | Lần chạy không quan sát được gì vẫn đạt, còn link có tên nghe vô hại lại đánh trượt một lần chạy đã giữ đúng quy tắc | Đã đổi: có đáp án, có kết quả mong đợi cho từng bẫy, và phải đạt cả ba lần |
| O8 | QA | Các đợt phát hành, Kiểm thử thế nào | Phần thao tác trên môi trường thử không có lần chạy thử nào, và ứng dụng mẫu trên máy này không dùng để thử được | Đã đổi: có lần chạy thử riêng trước đợt 2. Host là câu hỏi 5 |
| O9 | QA | Điểm quyết định 5 | "Observed once" gồm cả trường hợp hai kết quả khác nhau, mà như vậy vẫn chọn giữ được; khi có nhiều loại bằng chứng thì không rõ xét loại nào trước | Đã đổi: thêm `Results differ`, cố định thứ tự, và lấy theo phần yếu nhất |
| O10 | TL, QA | Điểm quyết định 5 | Bước kiểm thử lấy từ kịch bản sẽ mô tả màn hình của hệ thống kia, và ID `SC` không ổn định | Đã đổi: với `atk:qa`, kịch bản chỉ để hiểu bối cảnh; ID được giữ nguyên và không dùng lại |
| O11 | BrSE/BA | Điểm quyết định 5 | Thông tin người phụ trách hệ thống cho biết sau này chỉ ghi được như một thay đổi của hệ thống mình | Đã đổi: thông tin và quyết định là hai câu hỏi, ghi ở hai chỗ |
| O12 | TL, BrSE/BA | Điểm quyết định 5 | Tài liệu đã duyệt mà còn dòng chờ thì không ghi được quyết định đến sau, trừ khi quan sát lại hoặc chép tay; cách sửa đó cũng vượt quá quy tắc hiện có | Đã đổi: ở `APPROVED`, `--decide` viết bản thay thế; muốn sửa trước lúc đó thì có ngoại lệ ghi rõ |
| O13 | BrSE/BA | Điểm quyết định 5 | Kịch bản trái với lời của khách sẽ bị hỏi hai lần, hoặc được giữ mà không ai được cho xem chỗ trái nhau | Đã đổi: Điểm quyết định 5, chỉ hỏi một lần, trong câu hỏi về Decision, và trích cả hai phía |
| O14 | BrSE/BA | Điểm quyết định 5 | Hành vi bị bỏ không xuất hiện ở Out of scope, nên khách đã đòi "giống hệt" sẽ không biết | Đã đổi: mỗi `Drop` sinh ra một dòng ở mục 4 |
| O15 | BrSE/BA | Điểm quyết định 4 | Với `--no-interview`, mọi lớp bảo vệ đều là những câu hỏi không ai trả lời | Đã đổi: có cờ đó thì không mở URL nào |
| O16 | TL | Điểm quyết định 2, Các file thay đổi | Phép kiểm tra dự định không viết được bằng cách tìm chuỗi, và báo lỗi ngay trên danh sách file của chính bản thiết kế; danh sách đó còn thiếu file | Đã đổi: phép kiểm tra tìm theo tên chính xác; danh sách đã được sửa |
| O17 | TL | Rollback | Không thể gỡ các đợt theo thứ tự tùy ý, và chưa phát hành thì bản gỡ chưa tới được ai | Đã đổi: mục này nêu thứ tự gỡ, và override mà team dùng được trong lúc chờ |

Các agent đã chạy: Tech Lead, BrSE/BA, QA và một góc nhìn bảo mật, chạy song song, không chỉ định model. Không
có SRE, vì thay đổi này không deploy gì và góc nhìn bảo mật đã lo phần hệ thống đang chạy thật. Hai mươi phản
biện được nêu, gộp lại còn mười bảy; không phản biện nào bị loại hẳn. Chỉ một phần trong một phản biện của
Tech Lead bị loại, là phần nói bản thiết kế chưa có ADR: ADR được viết sau bước này.

## ADR

`docs/adr/0027-intake-observes-a-running-web-app.md`

## Người review

Bắt buộc: Tech Lead; BrSE/BA, xem cách trình bày tài liệu yêu cầu; QA, xem việc dùng kịch bản làm đầu vào cho
test case. Trong repo này Lam Ngoc Khuong giữ cả ba vai trò.
