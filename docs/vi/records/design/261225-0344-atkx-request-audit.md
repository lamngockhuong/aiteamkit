---
title: atkx:request-audit - web app gọi API những gì, và phần nào có thể bỏ
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-25
updated: 2026-12-25
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-12-25, qua chỉ thị cho agent, kèm hai bổ sung: danh sách resource bị đầy,
và trang bị tải lại hoặc rời đi.

# atkx:request-audit - web app gọi API những gì, và phần nào có thể bỏ

Bản tiếng Việt để đọc cho tiện. Bản gốc là `docs/records/design/261225-0344-atkx-request-audit.md`; hai
bản có chỗ nào khác nhau thì theo bản tiếng Anh.

## Tóm tắt

Web app mở lâu thường hỏi server đi hỏi lại cùng một dữ liệu, và không ai hay vì trang vẫn chạy, còn code gọi API
thì rải ở nhiều component. `atkx:request-audit` là skill mới của plugin `atkx`. Skill mở trang, đếm những gì
trang gọi lúc tải, lúc để yên và lúc được dùng, lần theo từng dấu hiệu lãng phí vào code nếu có code, rồi đề
xuất cắt, gộp, tách hay giữ. Skill chỉ đo và báo cáo, không sửa gì.

Khó nhất là có được con số tin được. Danh sách request của trình duyệt âm thầm dừng ở 250 mục, mất khi trang
tải lại, và có những request không bao giờ xuất hiện trong đó. Với chuyện thứ nhất, skill dùng cách đếm không
vướng giới hạn; với chuyện thứ hai, nó nhận ra lúc trang tải lại; với chuyện thứ ba, nó đối chiếu với một
nguồn khác. Chỗ nào vẫn thiếu thì báo cáo ghi ngay cạnh con số.

## Yêu cầu

Maintainer đưa ra yêu cầu ngày 2026-12-24, sau khi tự đo một web app của mình. Viết lại thành tiêu chí
nghiệm thu:

1. **AC1.** Đếm request theo từng API lúc trang tải, lúc để yên và lúc được dùng, kèm chu kỳ, dung lượng và
   thời gian trả lời.
2. **AC2.** Trang không gọi gì thì nhận câu trả lời ngắn, không có báo cáo dài. Trang chỉ gọi khi được dùng
   không bị nhầm thành loại đó.
3. **AC3.** Có code thì mỗi dấu hiệu được lần tới code; không có code thì ghi là không biết.
4. **AC4.** Mỗi đề xuất là một trong bốn loại cắt, gộp, tách, giữ, kèm bằng chứng, lợi ích và đánh đổi.
5. **AC5.** Đo hai lần trên cùng một trang cho số gần như nhau, và chỉ so sánh hai lần đo cùng điều kiện.
6. **AC6.** Không có cookie, token, giá trị tham số, id hay nội dung trả về trong bất cứ thứ gì skill ghi ra.
7. **AC7.** Chỉ đo app mà người dùng được phép kiểm tra, không gửi thao tác ghi khi chưa được đồng ý, và
   không sửa code.
8. **AC8.** Số đếm nào biết là thiếu thì phải ghi là thiếu, và trang bị tải lại hay rời đi không bao giờ được
   báo như trang không gọi gì.

## Những gì đã đo trước khi quyết định

Đo trên các trang mẫu chạy ở 127.0.0.1, bằng một Chromium chạy ẩn riêng, đối chiếu với log của server:

- Resource Timing có đủ request do code của trang gửi, kèm thời điểm bắt đầu, thời lượng, dung lượng và mã
  trạng thái. Nó thiếu method, request của worker và luồng sự kiện đang mở. Câu trả lời từ origin khác có dung
  lượng bằng 0.
- Danh sách dừng ở 250 mục trên một trang đã nhận hơn 400 mục. Observer thì vẫn nhận tiếp, và khi được gắn
  muộn, nó được cho biết đã mất bao nhiêu mục.
- Câu trả lời gửi kèm `Cache-Control: no-store` mà trang không đọc nội dung thì không để lại mục nào, dù xem
  ngay, sau tám giây hay sau khi dọn bộ nhớ. Vẫn câu trả lời đó mà không có `no-store` thì có. Các lệnh ghi
  mà trang bỏ qua kết quả thường rơi vào loại này.
- Mở hai tab trong một trình duyệt thì tab nằm sau bị coi là ẩn, và timer nhanh của nó chỉ còn chạy bằng một
  phần mười.

## Các phương án

| Phương án | Lý do loại hoặc chọn |
|-----------|----------------------|
| A. Chỉ có hướng dẫn, agent tự đếm | Mỗi lần chạy ra một số, và địa chỉ thô, kể cả token, đi qua phiên làm việc |
| B. Bọc `fetch` trước khi trang tải | Thấy mọi thứ trang gửi, nhưng làm thay đổi thứ đang đo; lại cần chạy script trước code của trang, không phải công cụ nào cũng làm được |
| C. Kèm bộ điều khiển trình duyệt trong skill | Team nào cũng phải cài thêm, cho một việc harness làm được |
| D. Đọc Resource Timing qua trình duyệt của harness, dùng danh sách request của nó làm nguồn thứ hai, và dùng script để đặt tên và đếm (đã chọn) | Chạy với mọi công cụ thực thi được JavaScript trong trang; phần thiếu đã biết và được ghi rõ |

## Phương án chọn: D

```mermaid
flowchart LR
  T[1. Thống nhất mục tiêu] --> L[2. Lúc tải và để yên]
  L --> Q{3. Trang không gọi gì?}
  Q -- "không nút, không lệnh gọi" --> S[Trả lời ngắn]
  Q -- "có nút hoặc lệnh gọi" --> A[4. Thao tác được yêu cầu]
  Q -- "không" --> A
  A --> B[5. Bảng]
  B --> C[6. Đọc code]
  C --> V[7. Chi phí ở server]
  V --> P[8. Đề xuất]
  P --> R[9. Báo cáo]
```

### Dùng trình duyệt nào

| Harness | Cách đo |
|---------|---------|
| Claude Code | Công cụ trình duyệt có trong phiên, miễn là chạy được JavaScript trong trang |
| Codex | Tài liệu của họ nói trình duyệt có trong app, không có trong CLI; CLI cần cài thêm công cụ trình duyệt, hoặc dùng file HAR |
| Cursor | Tài liệu của họ nói agent đọc được request của trang; chưa tìm thấy chỗ nào nói chạy được JavaScript. Nếu không chạy được thì chỉ có số đếm |

Không có trình duyệt thì người dùng ghi một file HAR và `--har` đếm file đó; agent không bao giờ mở file.
Không có cả hai thì skill dừng với một dòng. Skill chỉ nói cần khả năng gì, không gọi tên công cụ cung cấp khả
năng đó, giống `plugins/atk/shared/host-capabilities.md`. Phiên trình duyệt là của riêng lần chạy, không bao
giờ là trình duyệt đang đăng nhập của người dùng.

### Script

- `scripts/lib/api-name.mjs` đặt tên cho một địa chỉ: id thành `{id}`, giá trị tham số bị bỏ. Nếu được cho
  biết các từ cố định trong route của dự án thì mọi đoạn khác cũng được gộp.
- `scripts/collect.mjs` in ra đoạn JavaScript để trình duyệt chạy. Việc đặt tên diễn ra ngay trong trang.
- `scripts/request-table.mjs` đếm các lần đọc, danh sách request hoặc file HAR, đánh dấu dấu hiệu, và so sánh.

### Khi danh sách đầy

Bộ đếm là một observer, vẫn nhận mục mới sau khi danh sách đầy. Nếu được gắn vào sau khi danh sách đã đầy, nó
được trình duyệt cho biết đã mất bao nhiêu mục. Con số đó nằm trong kết quả đọc, và bảng in `UNDERCOUNT` cùng
`at least N` cạnh số đếm. Với trình duyệt không cho biết, danh sách có 250 mục được coi là đầy. Trang đã tải
file mà danh sách trống thì được coi là đã tự xóa danh sách. Số đếm thiếu không dùng để tính giới hạn và không
đem so sánh.

### Khi trang bị tải lại hoặc rời đi

Mỗi lần đọc mang theo thời điểm trang được tải và một số thứ tự. Skill đọc trước khi rời trang. Bảng nhóm theo
trang, liệt kê khoảng thời gian giữa hai trang là không đếm được, đánh dấu lần đo bị cắt ngang bởi một lần tải
lại là đếm thiếu, và đánh dấu lần đọc bị thiếu. Khi gửi dạng rút gọn của bộ thu tới một trang không còn giữ
nó, câu trả lời là "đã mất" chứ không phải số đếm bằng không. Nếu có trang chưa từng được đọc thì kết luận là
không rõ.

### Trang không gọi gì

Trang chỉ gọi API khi có người dùng thì trước lúc đó trông y hệt trang tĩnh. Vì vậy, muốn kết luận trang không
gọi gì phải có đủ ba điều: cả lúc tải lẫn lúc để yên đều không có request, danh sách của công cụ trình duyệt
cũng không có, và trang không có nút hay ô nhập, code không có lệnh gọi. Nếu có nút hoặc lệnh gọi, skill hỏi
cần đo thao tác nào; không có ai để hỏi thì ghi rằng chưa đo thao tác.

### Một khoảng đo cố định

Agent phản hồi chậm nên định chờ 30 giây dễ thành 40 giây. `--seconds` chốt khoảng đo ở đúng độ dài yêu cầu,
dù đọc muộn tới đâu. Phần đến sau thuộc về lần đọc kế tiếp, hoặc về `between`, mốc không nằm trong bảng nào.

### Ranh giới với các skill lân cận

`atk:review` đọc diff và không chạy gì. `atk:verify` kiểm tra thay đổi có hoạt động không. Skill này đếm API
được gọi bao nhiêu lần và tốn gì. Tốc độ tải trang là việc của công cụ đo tốc độ, ngoài phạm vi bộ kit. Việc
sửa chuyển cho `atk:plan` và `atk:implement`.

### Đề xuất và quy tắc

Nhiều request chưa chắc đã nhiều việc, nên số đếm không bao giờ được trình bày thành CPU. Chỉ profile server
bằng công cụ dự án đã có, khi được đồng ý; không thì ghi `not measured`. Không bao giờ gộp API nhanh với API
chậm. Không nhân số đo của hai môi trường với nhau. Nếu giảm được sau nhiều thay đổi thì không được quy công
cho riêng thay đổi nào.

### Ngân sách request

Khi lúc để yên có chu kỳ và dự án có test trình duyệt, báo cáo kết thúc bằng giới hạn cho từng API: số dự
kiến trong 30 giây cộng một phần năm, làm tròn lên, cộng một. Skill không viết test.

### An toàn

Địa chỉ không phải của máy này thì hỏi một lần. Trên production chỉ đo lúc tải, lúc để yên và thao tác đọc.
Thao tác ghi cần được đồng ý riêng. Báo cáo nằm ở `<docs root>/derived/request-audit/`, chỉ khi git bỏ qua
chỗ đó; không thì ghi vào thư mục mà chỉ người dùng đọc được.

### Những thứ khác cần đổi

Các nhóm của `CONV-013`, `CLAUDE.md`, câu nói về `atkx` trong `site/index.html`, và `tests/verify.sh`, nơi
chạy `tests/request-audit-fixtures/check.mjs` mà không cần trình duyệt. Cùng thư mục đó có ba app mẫu và
`trial.mjs`, chạy tay, để đối chiếu số đếm trên trình duyệt thật với log của server.

- **Phát hành.** Dòng mới trong `atk:help` đi cùng `atk`, nên bản phát hành `atkx` được merge trước.
- **Rollback.** Xóa skill và hoàn nguyên các file trên, phát hành `atk` trước. Báo cáo đã ghi vẫn nằm yên,
  được git bỏ qua, tới khi chủ của nó xóa.

## Giới hạn đã biết

- Không nguồn nào đếm được tin nhắn WebSocket, và request của frame không được đếm.
- Id là một từ thường, như tên khách hàng hay tên người dùng, chỉ nhận ra được khi có danh sách từ của route.
- Endpoint GraphQL được tính là một API, vì tên thao tác nằm trong phần thân không được đọc.
- Dấu hiệu gọi nối tiếp chỉ dựa vào thời gian, và trang bận có thể che mất nó.
- Codex, Cursor và file HAR xuất từ trình duyệt thật chưa được kiểm chứng bằng lần chạy nào.

## Truy vết

| Tiêu chí | Ở đâu |
|----------|-------|
| AC1, AC5 | Script; Một khoảng đo cố định; Ngân sách request |
| AC2 | Trang không gọi gì |
| AC3, AC4 | Đề xuất và quy tắc |
| AC6, AC7 | Script; An toàn |
| AC8 | Khi danh sách đầy; Khi trang bị tải lại hoặc rời đi |

## Câu hỏi mở

Không có.

## ADR

`docs/adr/0023-request-audit-counts-from-inside-the-page.md`

## Người review

Lam Ngoc Khuong, với vai trò chủ bộ kit.
