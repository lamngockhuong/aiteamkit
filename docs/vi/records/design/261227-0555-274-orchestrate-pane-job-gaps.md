---
title: atk:orchestrate reads a pane job's stop from its file, checks the input before it sends, and prepares the worktree
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-27
updated: 2026-12-27
ticket: "#274"
---

Lam Ngoc Khuong duyệt ngày 2026-12-27, qua chỉ thị cho agent.

# atk:orchestrate đọc file kết quả để biết vì sao job dừng, xem ô nhập trước khi gửi, và chuẩn bị sẵn worktree

Issue: https://github.com/lamngockhuong/aiteamkit/issues/274. Người bắt buộc phải review là Tech Lead,
Lam Ngoc Khuong, cũng là người duyệt. Profile không có dòng BrSE/BA, QA hay SRE, và thiết kế này không
deploy gì.

## Tóm tắt

Một job của `atk:orchestrate` hỏi "Anh chọn bố cục nào trong hai bố cục này?" bằng văn bản thường rồi kết thúc
lượt. Lúc này pane của nó trông y hệt pane của một job đã làm xong. Bên điều phối mở file kết quả, thấy
`state: running`, và có thể ghi thành job hỏng trong khi đó chỉ là một câu hỏi.

Issue nêu bốn chỗ thiếu kiểu này. Đối chiếu với nội dung skill hiện nay thì cả bốn đều đúng, riêng hai chỗ cần
đính chính. Bản thiết kế này xử lý như sau:

1. **Câu hỏi.** Ở mọi lần chạy, job ghi `state: needs-person` và dòng `stop:` trước khi hỏi. Dựa vào file này
   và vào việc agent còn đó hay không, bên điều phối phân biệt được job đang chờ người, job đang chờ lệnh của
   chính nó, job quên ghi và job đã chết.
2. **Chờ.** Nếu harness chạy được lệnh ở nền và báo khi lệnh kết thúc thì lệnh chờ chạy ở đó, và trong lúc ấy
   người dùng vẫn nói chuyện được với bên điều phối. Với harness khác thì không có gì thay đổi.
3. **Chữ gõ dở.** Trước mỗi lần gửi, bên điều phối đọc ô nhập của pane. Còn chữ thì không gửi gì, và báo cho
   người dùng biết là pane nào.
4. **Phụ thuộc.** Bên điều phối chạy lệnh `Setup` của profile trong worktree của phần việc, trước job code đầu
   tiên. Lệnh được nêu trong bản đề xuất và được duyệt cùng bản đó. Các lệnh nặng chỉ xếp lượt chạy khi người
   duyệt chỉ định một lệnh xếp lượt; nếu không có, bản đề xuất nói rõ là chúng không chờ nhau.

Bốn điểm chia thành ba thay đổi: điểm 1 cùng điểm 3, rồi điểm 2, rồi điểm 4. Hiện chưa biết bên điều phối có
phân biệt được chữ người dùng gõ với gợi ý do agent tự hiện ra hay không, nên phải làm trước một spike dài một
giờ.

## Yêu cầu

Lấy từ phần kết quả mong muốn của issue:

| AC | Diễn đạt lại | Đáp ứng ở đâu |
|----|--------------|---------------|
| 1 | Ở mọi lần chạy, job trong pane ghi `needs-person` và dòng `stop:` trước khi hỏi; agent đang nghỉ mà còn dòng `stop:` chưa được trả lời là một gate; `agent ended` chỉ dành cho agent đã kết thúc mà không có dòng đó | Điểm 1 |
| 2 | Được chờ ở nền nếu harness báo khi lệnh kết thúc; không lượt nào kết thúc khi còn job đang chạy mà không có lệnh chờ nào theo dõi; harness khác giữ cách chờ hiện nay | Điểm 2 |
| 3 | Đọc ô nhập trước khi gửi, nếu đọc được; còn chữ thì không gửi và báo người dùng; không đọc được thì bản đề xuất nói rõ | Điểm 3 |
| 4 | Bản đề xuất nói rõ phần việc có code được cài phụ thuộc bằng cách nào, dùng lệnh của dự án, tốn những gì; các lệnh nặng xếp lượt chạy, hoặc bản đề xuất nói là không | Điểm 4 |
| 5 | Từng điểm được thử trong một lần chạy thật với pane, và ghi lại kết quả | Cách thử từng điểm |

## Hiện trạng: điểm nào đúng, điểm nào không

Đọc ngày 2026-12-27 tại `6df6a2d`. Chưa điểm nào được tái hiện bằng một lần chạy có pane. Các đường dẫn dưới
đây nằm trong `plugins/atk/skills/orchestrate/references/`, trừ chỗ có ghi khác.

**Điểm 1 đúng, và rộng hơn issue mô tả.**

- Job trong pane "asks in its pane and waits" (`job-prompt.md:50`). Chỉ `--unattended` mới thêm yêu cầu ghi
  dòng `stop:` trước (`job-prompt.md:52-56`).
- File còn ở `running` khi agent đã kết thúc thì job là `failed`, loại `agent ended` (`job-prompt.md:97-98`).
  Văn bản không nói agent đang nghỉ có tính là đã kết thúc không, nên mỗi lần chạy tự hiểu một kiểu.
- **Đính chính: `--unattended` cũng không tránh được.** Dòng `stop:` chỉ được đọc khi pane ở `blocked`
  (`ways-to-run.md:103-113`), còn pane đang nghỉ thì chuyển sang bước Done (`ways-to-run.md:114-116`). Trong
  file có dòng đó, nhưng không bước nào đi tìm nó.
- **Issue chưa nêu: câu trả lời không quay lại được với job.** Quy tắc hiện nay là "Nothing is typed into a
  pane that is not at a prompt" (`ways-to-run.md:108-109`). Hỏi bằng văn bản thường thì không có ô hỏi nào
  đang mở, nên dù nhận ra câu hỏi, bên điều phối cũng không gửi được câu trả lời.

**Điểm 2 chỉ đúng với pane.** Lệnh chờ nằm trong lượt (`ways-to-run.md:88-98`, `SKILL.md:151` của skill). Cách
chạy bằng subagent đã làm đúng điều issue đề nghị: thông báo của harness đóng vai lệnh chờ, và chỉ được kết
thúc lượt khi chắc chắn thông báo đó sẽ tới (`ways-to-run.md:132-134`).

**Điểm 3 đúng.** Bước Send đọc trạng thái agent (`ways-to-run.md:79-81`), bước Blocked đọc lại trước khi gửi
câu trả lời (`ways-to-run.md:106-109`). Không bước nào đọc ô nhập.

**Điểm 4 đúng một phần.**

- Không ai được giao việc cài đặt: mục Per piece (`worktrees.md:113-144`) đi từ nhánh sang profile rồi sang
  trạng thái của lần chạy. Có một câu ngầm coi là job tự cài (`unattended.md:49-51`), nhưng không prompt nào
  nói điều đó với job.
- Lệnh cài thì đã có chỗ ghi. Profile có dòng `Setup` trong mục Commands
  (`plugins/atk/skills/init/references/profile-template.md:78`), hiện chỉ `atk:verify --baseline` đọc, khi nó
  cài trong một worktree riêng (`plugins/atk/skills/verify/references/baseline-run.md:81-83`). Dòng này cố ý
  không kèm cờ khóa lockfile (`plugins/atk/skills/init/references/detection.md:193-196`), nên nếu chạy nguyên
  như vậy thì lockfile có thể bị ghi lại.
- Không chỗ nào nói tới các lệnh nặng chạy cùng lúc. `--concurrency` có giới hạn theo sức của máy, nhưng tính
  theo số agent chứ không theo những lệnh chúng chạy.

**Những gì đã thử ngày 2026-12-27, không khởi động agent nào.**

| # | Đã thử | Kết quả | Ý nghĩa |
|---|--------|---------|---------|
| T1 | Trong một repo thử, chạy bước cài của một trình quản lý hook ngay trong worktree; bước này trỏ `core.hooksPath` vào một thư mục được sinh ra và được git bỏ qua | Hash của file `config` **chung** đổi ở lần cài đầu, các lần sau không đổi | Lần cài đầu làm phép kiểm tra ở `worktrees.md:160` báo có khác biệt, các lần sau thì không |
| T2 | Commit trong một worktree mới của repo đó, trước và sau khi cài | Trước khi cài không có hook nào chạy, sau khi cài thì hook chạy | Chính việc cài làm hook chạy khi commit trong worktree. Với `--unattended`, commit nào kích hoạt hook thì chuỗi bị gác lại (`unattended.md:60-62`) |
| T3 | Phần trợ giúp của multiplexer trên một máy | Có hai trạng thái nghỉ, cả hai đều nghĩa là sẵn sàng nhận chữ, kèm cảnh báo rằng không trạng thái nào chứng minh được một hộp thoại lạ đã được nhận ra | Đang nghỉ không có nghĩa là không có câu hỏi nào đang mở |
| T4 | Đọc màn hình pane của một agent đang làm việc, ở dạng chữ thường và dạng kèm định dạng | Cả hai lần đều thấy ô nhập, đang trống | Có ít nhất một cặp công cụ đọc được ô nhập. Chưa thử khi ô có chữ |

**Quan sát được cùng ngày ở một phiên khác, ngoài `atk:orchestrate`, rồi báo lại cho phiên này (T5).** Một
agent chạy bộ test. Sau 10 phút, harness tự chuyển lệnh sang nền. Agent chạy lại lệnh ở nền rồi kết thúc lượt,
và pane của nó báo đã xong. Khoảng 12 phút sau lệnh kết thúc và agent tự làm tiếp. Như vậy, agent đang nghỉ có
thể không chờ ai mà cũng chưa làm xong, và có dặn job đừng kết thúc lượt cũng không ngăn được chuyện này.

## Tiêu chí quyết định

1. **Giữ đúng quy tắc.** Không gì trả lời thay người, và không phím nào được gõ vào câu xin quyền.
2. **Đọc nhầm thì thiệt hại nhỏ.** Khi máy báo sai thì chuyện gì xảy ra.
3. **Không phụ thuộc vào một công cụ.** Kit gọi một khả năng theo việc nó làm được.
4. **Phạm vi và công duy trì**: số file phải sửa, và những gì job phải nhớ.
5. **Dễ rút lại.**

## Điểm 1: câu hỏi bằng văn bản thường

| Phương án | Giữ quy tắc | Khi đọc nhầm | Công cụ | Phạm vi |
|-----------|-------------|--------------|---------|---------|
| **A. Giữ nguyên** (mặc định) | Tốt | Một câu hỏi thành job hỏng, chuỗi của nó dừng | Không cần | Không có |
| **B. Ghi file trước, hỏi sau** (chọn) | Tốt | Quên ghi thì tốn một lần nhắc | Không cần | Bốn file tham chiếu |
| **C. Bắt mọi job hỏi qua hộp thoại** | Tốt | CLI không có hộp thoại thì lại như A | CLI nào cũng phải có hộp thoại | Nhỏ |
| **D. Bên điều phối đọc màn hình khi agent nghỉ rồi tự đoán** | Yếu: phải đoán đâu là câu hỏi | Câu kết nào cũng có thể giống câu hỏi | Phải đọc được màn hình | Nhỏ |

Với A, một job không làm gì sai vẫn mất phần việc đã làm. C có ích ở nơi có hộp thoại, nhưng câu hỏi dài hay
câu trả lời tự do thì không vừa, và pane có thể thu gọn bớt lựa chọn. D phải đoán ở chỗ mà một file có thể ghi
rõ sự thật, trong khi skill vốn đã không coi màn hình là nơi đọc kết quả. B buộc job phải nhớ thêm một việc,
nên đi kèm một bước kiểm tra cho lúc nó quên.

### Job làm gì

Ở mọi lần chạy, trước khi hỏi bất cứ điều gì:

1. Ghi mỗi câu hỏi một dòng `stop:`, nguyên văn, kèm tên người cần trả lời.
2. Đặt `state: needs-person`, rồi mới hỏi, sau đó kết thúc lượt hoặc chờ ở hộp thoại.
3. Khi có câu trả lời, việc **đầu tiên**, trước mọi việc khác, là thêm `| answered by: <name>` vào các dòng
   đó và đặt `state: running`. Dòng `state:` cuối cùng của file là trạng thái hiện tại.

Với câu hỏi được đưa ra lúc agent đang nghỉ, câu trả lời được gửi như sau: một dòng nói ai trả lời và trả lời
những dòng `stop:` nào, tiếp theo là nguyên văn câu trả lời, gửi đúng theo cách bước Send gửi prompt. Nhờ dòng
đầu, job có tên để ghi ở bước 3. Nếu người dùng trả lời thẳng trong pane mà không xưng tên, job ghi `answered
by: not stated`, không đoán.

`recommends:` vẫn chỉ dùng cho `--unattended`.

### Job đang chờ lệnh của chính nó

Job được dặn chờ lệnh ngay trong lượt nếu có thể. Theo T5, dặn như vậy chưa đủ: harness có thể chuyển một lệnh
chạy lâu sang nền, agent kết thúc lượt rồi được gọi dậy khi lệnh xong. Có mấy cách để job báo điều này:

| Cách | Kết luận |
|------|----------|
| Dặn job không bao giờ kết thúc lượt | Chỉ dặn thì chưa đủ: harness quyết định chứ không phải job |
| Thêm giá trị thứ năm cho `state:` | Loại: job vẫn đang chạy, và mọi nơi đọc bốn trạng thái đều phải sửa |
| **Một dòng `waiting on:` trong file kết quả** (chọn) | File vốn đã là nơi ghi vì sao job dừng, với mọi cách chạy và trên mọi máy |
| Thông tin của multiplexer về các tiến trình trong pane | Nếu có thì chỉ là bằng chứng phụ, vì không phải multiplexer nào cũng báo |

Job ghi dòng này trước khi kết thúc lượt, còn `state:` vẫn là `running`:

```
waiting on: <the command, masked> | since: <HH:MM> | check by: <HH:MM>
```

`check by` là lúc job ước tính lệnh sẽ xong. Bên điều phối dùng thời hạn của job thay cho nó khi thời hạn đó
đến trước, hoặc khi giờ bị thiếu hay không đọc được. Khi làm tiếp, việc đầu tiên của job là đặt `waiting on:
none`. File không có dòng này thì coi như `none`.

### Bên điều phối đọc pane thế nào

Trạng thái của lần chạy ghi lại từng câu trả lời đã gửi, `<time> answered: <job> stop <n> by <name>`, nên bên
điều phối phân biệt được câu hỏi mới với câu đã trả lời. Một dòng `stop:` được coi là **còn mở** khi cả file
lẫn trạng thái của lần chạy đều không có câu trả lời cho nó, và trạng thái của lần chạy cũng không có
`continued: D<n>` cho nó. Dòng loại `offer` không bao giờ tính là còn mở: lời đề nghị đó đã bị từ chối và để
dành tới lúc kết thúc lần chạy.

```mermaid
flowchart TD
  P["Đọc pane, rồi đọc file kết quả"] --> G{"Agent còn<br/>ở đó không?"}
  G -->|không| D{"State là done<br/>hoặc failed?"}
  D -->|có| E["Đọc kết quả"]
  D -->|không| U{"Còn dòng<br/>stop mở?"}
  U -->|có| R2["Gate: chuyển câu hỏi,<br/>rồi chạy lại job"]
  U -->|không| F["failed, agent ended"]
  G -->|có| W{"Trạng thái pane"}
  W -->|working| K["Chờ tiếp"]
  W -->|blocked| B["Bước Blocked, như nay"]
  W -->|đang nghỉ| S{"File ghi gì"}
  S -->|"done hoặc failed"| E
  S -->|"needs-person,<br/>còn dòng stop mở"| R["Gate: chuyển câu hỏi"]
  S -->|"running, đang chờ<br/>một lệnh"| C{"Đã quá<br/>check by?"}
  C -->|chưa| K
  C -->|rồi| M["Nhắc một lần"]
  S -->|"trường hợp khác"| M
  M -->|"file đã đổi"| P
  M -->|"lại nghỉ, chưa đổi"| F
```

- **Đang chờ trả lời.** Agent còn đó, đang nghỉ, file ở `needs-person` và còn dòng `stop:` mở. Đây là một
  gate. Người nhận câu hỏi được đối chiếu với cột Answers của job như hiện nay, còn nội dung câu hỏi lấy từ
  file.
- **Đang chờ lệnh của chính nó.** Agent còn đó, đang nghỉ, file ở `running` và có dòng `waiting on:`. Đây
  không phải gate, cũng không phải job hỏng: bên điều phối chờ tiếp, và thời gian vẫn tính vào thời hạn của
  job.
- **Lệnh đã xong mà agent không làm tiếp.** Từ bên ngoài không có gì cho biết chắc điều này, nên chỉ khi đã
  quá `check by` mà pane vẫn nghỉ và dòng đó vẫn như cũ thì bên điều phối mới xem lại. Nó gửi câu nhắc dưới
  đây. Nếu lệnh còn chạy, agent ghi một `check by` muộn hơn và bên điều phối chờ tiếp; nếu lệnh đã xong, agent
  đọc kết quả rồi làm tiếp. Nếu pane lại nghỉ mà file vẫn như cũ thì job là `failed`, loại `agent ended`. Job
  nào cứ dời `check by` mãi thì hết thời hạn vẫn bị kết thúc.
- **Đã xong, đã hỏi, hoặc đang chờ một lệnh, mà quên ghi.** Agent còn đó, đang nghỉ, file ở `running` mà không
  có dòng `waiting on:`, hoặc ở `needs-person` mà không còn dòng `stop:` nào mở. Từ bên ngoài không thể biết
  là trường hợp nào, nên bên điều phối hỏi chính job đó, chỉ một lần (câu hỏi 1), bằng một câu cố định:

  ```
  This answers no question and approves nothing. Your turn has ended and <result file> has no final state. If you are waiting for an answer, write its stop: line and state: needs-person. If a command you started is still running, write its waiting on: line with a new check by: time. If that command has ended, set waiting on: none, read its result and go on with the job. If the job has ended, write state: done or state: failed. Do not end your turn before the file says which.
  ```

  Nếu pane lại nghỉ mà file vẫn như cũ thì job là `failed`, loại `agent ended`. Chỉ khi job đã đổi dòng
  `state:` hoặc `waiting on:` thì mới được nhắc lần nữa, và mọi lần nhắc đều nằm trong thời hạn của job, nên
  không thể lặp mãi.
- **Đã chết.** Multiplexer không còn báo agent nào mang tên đó, hoặc pane đã mất. Nếu file có trạng thái cuối
  thì đọc file. Nếu không có trạng thái cuối và cũng không còn dòng `stop:` mở thì job là `failed`, loại
  `agent ended`, không nhắc. Nếu còn dòng `stop:` mở thì câu hỏi vẫn có giá trị: chuyển nó tới người trả lời,
  rồi chạy lại job theo cách mục Host subagents dùng cho agent không chạy tiếp được
  (`ways-to-run.md:122-131`). Ở đây có dòng `waiting on:` cũng vậy: khi lệnh xong thì không còn ai làm tiếp.

Nếu agent còn đó, phải dừng nó trước khi ghi job là `failed`, như khi hết thời hạn hiện nay, để agent có dậy
muộn cũng không ghi vào worktree của một chuỗi đã dừng. Lệnh nào do agent khởi động mà sau đó vẫn còn chạy thì
được báo cho người dùng và liệt kê khi kết thúc.

**Nếu multiplexer báo được các tiến trình của một pane**, thông tin đó chỉ được dùng cho hai việc: khi không
còn lệnh nào chạy, bên điều phối có thể xem lại sớm hơn `check by`; khi còn lệnh đang chạy, nó hoãn ghi
`failed`, muộn nhất tới khi hết thời hạn. Riêng thông tin đó không chứng minh được job đang chờ, đã xong hay
đã hỏng, và không bước nào ở đây bắt buộc phải có nó.

**Quy tắc về gõ phím chỉ thay đổi trong phạm vi hẹp.** Với một pane không có câu hỏi nào đang mở, bên điều
phối chỉ gửi ba thứ: dòng đầu tiên của job, câu trả lời cho một dòng `stop:` còn mở, và câu nhắc. Hai thứ sau
chỉ được gửi khi pane đang nghỉ **và nhìn thấy ô nhập đang trống**, theo điểm 3. Lý do nằm ở T3: một câu xin
quyền mà multiplexer không nhận ra cũng hiện là đang nghỉ, và một dòng gửi kèm Enter sẽ trả lời luôn câu đó.
Thấy ô nhập trống trên màn hình nghĩa là không có hộp thoại nào đang mở. Nếu không đọc được ô nhập thì cả hai
đều không được gửi: bên điều phối nhờ người dùng trả lời ngay trong pane, hoặc nếu đáng lẽ phải nhắc thì nhờ
họ xem pane đó; trong lúc ấy thời hạn của job vẫn tính.

**Thời hạn của job** tạm dừng khi job ở `needs-person` và pane không làm việc. Job đã nhận câu trả lời mà quên
đặt lại `running` thì thực ra đang làm việc, nên thời gian của nó vẫn tính. Job đang nghỉ để chờ lệnh của
chính nó cũng vậy: `state:` của nó là `running`, và nếu không tính thì một lệnh không bao giờ xong sẽ giữ
chuỗi mãi mãi. Thời hạn ghi trong bản đề xuất phải đủ cho lệnh chạy lâu nhất của dự án.

**Với `--unattended`**, bảng điều kiện, các lens agent và các mức trần giữ nguyên như ADR 0016. Gate gặp lúc
agent đang nghỉ cũng đi qua đúng quy trình đó. Câu tạm cho qua được gửi vào chỗ của câu trả lời, với cùng bước
kiểm tra ô nhập; sau đó job đặt `running` và không thêm `answered by:` vào dòng `stop:`, vì chưa ai trả lời.
Bước so màn hình với dòng `stop:` và lý do `prompt not matched` vẫn chỉ dùng cho pane `blocked`, vì lúc agent
nghỉ không có câu hỏi nào đang mở để so.

**Với `--unattended`, khi không đọc được ô nhập,** câu hỏi gặp lúc agent đang nghỉ được gác lại với lý do
riêng, `input not readable`. Bên điều phối quyết định điều này ngay ở bước Look up, trước khi chạy lens agent
nào, vì có chạy xong cũng không gửi được câu tạm cho qua. Câu đó không được gửi, mục trong hàng đợi ở trạng
thái `parked`, và người có quyền trả lời nó như mọi mục bị gác lại khác. Trong trường hợp này, job đang nghỉ
mà không có dòng `stop:` mở cũng không được nhắc, và hết thời hạn thì job kết thúc.

## Điểm 2: chờ ở nền

| Phương án | Giữ quy tắc | Khi đọc nhầm | Công cụ | Phạm vi |
|-----------|-------------|--------------|---------|---------|
| **A. Vẫn chờ trong lượt** (mặc định) | Tốt | Không thêm rủi ro nào | Không cần | Không có |
| **B. Chờ ở nền nếu harness báo khi lệnh kết thúc, nơi khác giữ như nay** (chọn) | Tốt, nếu giữ được quy tắc dưới đây | Mất thông báo thì không ai thấy gate cho tới khi người dùng lên tiếng | Chỉ dùng khi có | Một mục |
| **C. Kết thúc lượt, để người dùng nhắc "kiểm tra đi"** | Vi phạm quy tắc không để job chạy mà không có lệnh chờ | Gate nào cũng phải đợi có người nhớ ra | Không cần | Nhỏ |

A an toàn, nhưng khi chạy lâu thì người dùng không hỏi được gì. Cách chạy bằng subagent vốn đã làm như B.

**Khi nào được dùng.** Phải đủ cả ba điều kiện sau, được kiểm tra ở bước dò và ghi vào bản đề xuất:

- harness hiện có công cụ chạy lệnh ở nền, và nói rõ rằng nó mở một lượt mới khi lệnh đó kết thúc;
- lệnh chờ của multiplexer tự kết thúc, khi trạng thái đổi hoặc khi hết giờ;
- bên điều phối là một phiên tương tác. Tiến trình chạy một lần rồi thoát sẽ hết khi lượt hết, và thông báo
  tới thì không còn ai nhận.

Đủ cả ba thì chờ ở nền là mặc định, và bản đề xuất nói rõ điều đó (câu hỏi 2).

**Giữ quy tắc bằng cách nào.** Quy tắc được viết lại: *khi còn job đang chạy, bên điều phối chỉ được kết thúc
lượt nếu có một lệnh chờ nền còn sống theo dõi job đó; nếu không thì chờ trong lượt như hiện nay.* Trước khi
kết thúc lượt:

1. Chạy một lệnh chờ theo dõi pane của mọi job đang chạy, hoặc mỗi pane một lệnh nếu multiplexer chỉ chờ được
   từng pane. Lệnh chờ phải hết giờ không muộn hơn thời hạn hoặc `check by` gần nhất trong các job nó theo
   dõi.
2. Ghi lệnh chờ vào trạng thái của lần chạy: ID, các pane, lúc nào hết.
3. **Sau đó đọc lại trạng thái và file kết quả của mọi pane thêm một lần.** Nếu không, pane nào đổi trạng thái
   đúng vào khoảng giữa lần đọc trước và lúc lệnh chờ bắt đầu sẽ bị bỏ sót; còn pane vừa dậy, làm việc rồi
   nghỉ lại thì trạng thái vẫn như cũ, chỉ có file là khác.
4. Kết thúc lượt bằng một dòng nói job nào đang chờ ai, và rằng có một lệnh chờ đang chạy.

Thông báo chỉ là lý do để đi xem, không phải kết quả: bên điều phối đọc mọi pane và file như ở điểm 1, rồi
chạy lệnh chờ tiếp theo. Nếu người dùng lên tiếng trước, nó trả lời, và trước khi kết thúc lượt đó thì kiểm
tra lệnh chờ đã ghi có còn sống không. Khi chạy tiếp một lần chạy dở, nó không tin lệnh chờ cũ mà tự chạy lệnh
mới. Lệnh chờ cũng là thứ do lần chạy khởi động, nên `## Process management` dừng nó khi kết thúc.

**Pane vốn đang nghỉ cần một kiểu chờ khác**, dù chờ ở nền hay trong lượt. Nếu lệnh chờ đợi trạng thái nghỉ
thì với pane này nó trả về ngay, và lần chạy cứ quay vòng. Có hai loại pane như vậy:

- *Job đang chờ lệnh của chính nó*: lệnh chờ chỉ đợi lúc pane hết nghỉ, tức là chuyển sang đang làm việc hoặc
  `blocked`, giống cách chờ pane đang ở câu xin quyền hiện nay. Lệnh chờ này kết thúc muộn nhất vào giờ `check
  by`.
- *Job bị giữ lại vì ô nhập có chữ*, theo điểm 3: chờ theo cách trên nhưng với thời hạn ngắn, vì xóa ô nhập
  không làm đổi trạng thái nào.

Nếu lệnh chờ của multiplexer không nhận ra được lúc pane hết nghỉ thì dùng một lệnh hẹn giờ thay thế, và hết
giờ thì bên điều phối đọc pane cùng file. Có lệnh hẹn giờ như vậy thì job cũng được tính là đang có lệnh chờ
theo dõi.

Nếu lệnh chờ nền không chạy được, hoặc kết thúc vì lỗi, thì từ đó tới hết lần chạy bên điều phối quay lại cách
chờ hiện nay và nói rõ điều đó. Như hiện nay, pane đang ở một gate đã chuyển cho người trả lời không nằm trong
lệnh chờ, còn pane đang ở câu xin quyền thì vẫn nằm trong đó.

## Điểm 3: chữ gõ dở trong ô nhập

| Phương án | Giữ quy tắc | Khi đọc nhầm | Công cụ | Phạm vi |
|-----------|-------------|--------------|---------|---------|
| **A. Vẫn chỉ kiểm tra trạng thái** (mặc định) | Yếu: chữ người dùng gõ dở bị gửi đi như lời của lần chạy | Không ai biết | Không cần | Không có |
| **B. Đọc ô nhập, chỉ gửi khi trống** (chọn) | Tốt | Nhầm gợi ý thành chữ đã gõ thì job đứng chờ tới khi có người xem | Phải đọc được màn hình, không đọc được thì nói rõ | Hai mục và bước dò |
| **C. Xóa ô nhập rồi gửi** | Xấu: xóa mất chữ người ta viết | Mất chữ | Phải biết tên phím của từng CLI | Nhỏ |
| **D. Đưa dòng đầu tiên vào ngay lúc khởi động agent** | Tốt | Không, với riêng dòng đó | CLI phải nhận được | Nhỏ, và chỉ lo được một trong ba lần gửi |

D bỏ được lần gửi đầu nhưng vẫn phải gửi các câu trả lời, nên không thay được B.

**Lúc nào.** Ngay trước mỗi lần gửi trong ba loại ở điểm 1, sau khi đọc trạng thái. Câu trả lời cho một hộp
thoại đang mở thì giữ cách kiểm tra hiện nay, tức là xem có còn đúng câu hỏi đó đang mở không, vì hộp thoại đã
che ô nhập.

**Khi có chữ.** Không gửi, không xóa, cũng không nhấn Enter thay. Bên điều phối báo cho người dùng biết pane
nào, job nào, và cái gì đang chờ gửi, nhưng không trích lại đoạn chữ đó: trong đó có thể có bất cứ thứ gì, và
người dùng tự nhìn thấy được. Họ gửi đi hoặc xóa. Bên điều phối đọc lại ô nhập ở mỗi vòng chờ, và khi người
dùng báo đã xong. Job chưa nhận dòng đầu tiên thì ở `waiting` và chưa tính thời hạn; nếu là câu trả lời đang
chờ gửi thì job vẫn ở `needs-person` và thời hạn tạm dừng. Với `--unattended`, vì có thể không ai tới, hết
khoảng thời gian bằng thời hạn của một job thì chuỗi được gác lại, lý do `input not empty`.

**Khi không đọc được.** Bước dò phát hiện điều này trên chính agent dò mà nó vốn đã mở trong một pane riêng.
Nó đọc ô nhập lúc trống, đặt vào đó một từ đánh dấu **mà không gửi**, đọc lại, rồi đóng pane. Nếu hai lần đọc
không khác nhau như mong đợi, bản đề xuất nói rằng không đọc được ô nhập của loại agent này và nhờ người dùng
đừng gõ vào pane của job, trừ khi pane đang hỏi. Khi đó dòng đầu tiên vẫn được gửi như hiện nay, còn câu trả
lời lúc agent nghỉ và câu nhắc thì không, như điểm 1 đã nói.

Người dùng vẫn có thể gõ đúng vào khoảng giữa lần đọc và lần gửi. Bản đề xuất đưa điều này vào danh sách những
gì các bước kiểm tra không thấy được.

## Điểm 4: phụ thuộc và lệnh nặng

### Phụ thuộc

| Phương án | Giữ quy tắc | Khi đọc nhầm | Công cụ | Phạm vi |
|-----------|-------------|--------------|---------|---------|
| **A. Không nói gì** (mặc định) | Tốt | Lần kiểm tra đầu tiên hỏng vì lý do không thuộc về job, hoặc mỗi job tự xoay xở | Không cần | Không có |
| **B. Bên điều phối chạy `Setup`, được duyệt trong bản đề xuất** (chọn) | Tốt: có người xem lệnh trước khi chạy, và có kiểm tra trước lẫn sau | Cài hỏng thì chỉ một phần việc dừng, trước mọi job | Không cần: dùng lệnh của dự án | `worktrees.md`, `proposal.md`, một dòng trong prompt của job |
| **C. Job tự cài ở bước đầu** | Yếu hơn: cache của package và cấu hình git chung nằm ngoài worktree, nên job phải xin phép hoặc vượt ranh giới | Cấu hình bị đổi thì đổ cho job đó, và các job khác kết thúc cùng lúc cũng bị giữ lại | Không cần | Một dòng |
| **D. Tạo liên kết tới package đã cài ở cây chính** | Xấu: job ghi vào cây chính qua liên kết | Nhánh có lockfile khác sẽ chạy test với sai phiên bản | Mỗi trình quản lý package một kiểu | Nhỏ |

- **Ai và lúc nào.** Bên điều phối cài ở bước 3, cho mỗi phần việc mà chuỗi của nó có một job code
  (`atk:implement` hoặc `atk:fix`) đã được duyệt trong record, kể cả job `provisional`. Mỗi lúc chỉ cài cho
  một phần việc, trước job đầu tiên của phần việc đó và trước khi ghi mốc so sánh cho worktree của nó. Phần
  việc chỉ viết tài liệu thì không cài. Chuỗi được xác nhận lại về sau thì tới lúc đó mới cài. Thời gian cài
  không tính vào thời hạn của job nào.
- **Lệnh nào.** Dòng `Setup` của profile tại commit gốc của lần chạy, ở dạng khóa lockfile nếu phần trợ giúp
  của trình quản lý package có dạng đó, như `atk:verify --baseline` đang làm. Ghi `none` thì không cài gì.
  Thiếu dòng này thì bản đề xuất hỏi người phụ trách các lệnh trong profile, không đoán.
- **Ai duyệt.** Người duyệt record đề xuất. Record nêu đúng lệnh sẽ chạy và chạy cho những phần việc nào; nói
  rõ lệnh có thể chạy script của package, dùng mạng và ghi vào cache của package ngoài repo; kèm dung lượng và
  thời gian nếu biết. Người duyệt có thể viết vào đó một lệnh khác, chỉ dùng cho lần chạy này.
- **Lệnh cài được phép làm đổi gì.** Áp dụng quy tắc sẵn có cho lệnh có chạy code: các bước kiểm tra chạy
  trước và sau nó (`worktrees.md:92-97`). Ngoài ra:
  - *Cấu hình git hoặc hook bị đổi* thì dừng mọi lệnh git và hỏi người dùng, như hiện nay. Theo T1, điều này
    xảy ra ở lần cài đầu của một bản clone và không lặp lại, nên lần cài đầu phải chạy, kiểm tra và giải quyết
    xong rồi mới tới lần thứ hai.
  - *Một file git đang theo dõi, hoặc file mới mà git không bỏ qua*, nhất là lockfile bị ghi lại, thì được đưa
    cho người dùng xem trước khi job nào bắt đầu. Để yên thì nó sẽ bị commit như thay đổi của job.
  - *Thư mục hook mà worktree đó trỏ tới* được tính hash và ghi vào mốc so sánh sau khi cài. Theo T2, đó có
    thể là một thư mục được sinh ra và được git bỏ qua, nên job có sửa ở đó cũng không hiện trong danh sách
    nào.
- **Cài hỏng** thì các job code của phần việc ở `waiting`, chuỗi ở `needs-person`, kèm lệnh và mã thoát. Chưa
  ai bảo thì không tự chạy lại, và các phần việc khác vẫn đi tiếp.
- **Phần việc xếp chồng** bắt đầu từ nhánh của một phần việc khác. Nếu nhánh đó đã đổi manifest hoặc lockfile
  thì lệnh cài sẽ tải về và chạy những thứ do một job chọn, nên phải hỏi người dùng trước.
- **Job làm đổi manifest** thì tự cài lại, trong quyền của chính nó. Prompt nói rằng phụ thuộc đã có sẵn, và
  đây là lý do duy nhất để cài.

**Với `--unattended`.** Không có thêm gate nào đủ điều kiện.

- Lệnh cài chạy ngay sau khi record được duyệt, lúc người duyệt nhiều khả năng vẫn còn ở đó.
- Cấu hình git bị đổi vẫn làm dừng git của cả lần chạy cho tới khi có người trả lời.
- Lần cài nào phải hỏi, như với phần việc xếp chồng, thì chuỗi của nó được gác lại.
- **Có cài phụ thuộc thì lần chạy có thể làm được ít hơn hiện nay.** Trong repo có trình quản lý hook,
  worktree mới chưa có hook cho tới khi cài, nên commit vẫn đi qua; cài xong thì commit nào cũng phải hỏi, nên
  bị gác lại. Bản đề xuất báo trước điều này nếu cây của bên điều phối đã có hook chạy được. Người duyệt có
  thể chấp nhận, hoặc viết cho lần chạy này một lệnh bỏ qua script của package. Bản đề xuất giữ `Setup` của dự
  án và không tự gợi ý lệnh như vậy (câu hỏi 3).

### Lệnh nặng của các job chạy song song

| Phương án | Giữ quy tắc | Khi đọc nhầm | Công cụ | Phạm vi |
|-----------|-------------|--------------|---------|---------|
| **A. Không nói gì** (mặc định) | Tốt | Máy chậm làm job hết thời hạn, và trông như lỗi của job | Không cần | Không có |
| **B. Một lệnh xếp lượt do người duyệt chỉ định, hoặc một dòng nói là không có** (chọn) | Tốt | Job quên đặt lệnh đó phía trước thì cũng chỉ như hiện nay | Không nêu tên công cụ nào | Một trường, một dòng trong prompt |
| **C. Dùng chung một file khóa giữa các job** | Xấu: với gần như mọi job, file này nằm ngoài worktree, nên job phải ghi vượt ranh giới | Job chết thì khóa bị giữ mãi | Shell mỗi hệ điều hành mỗi khác | Một script phải duy trì |
| **D. Mỗi lúc chỉ một job code** | Tốt | Không có | Không cần | Nhỏ, nhưng không còn chạy song song được các phần việc có code |

Record có thêm một dòng, **Heavy commands**, ghi một trong hai thứ:

- một **lệnh xếp lượt**: khi máy bận thì lệnh này chờ, sau đó chạy nguyên vẹn lệnh được giao cho nó và trả lại
  đúng mã thoát. Kit chỉ mô tả lệnh này, không nêu tên lệnh nào. Người dùng cho biết lệnh trong yêu cầu, trong
  record, hoặc trong mục `## Before` của một `.atk/overrides/orchestrate.md` đã duyệt. Đây là chuyện của từng
  máy, nên không ghi vào profile, nơi cả những người không có công cụ đó cũng đọc. Bước dò chạy thử nó một lần
  với một lệnh không làm gì;
- hoặc `none: heavy commands of jobs running side by side do not take turns`, kèm gợi ý dùng `--concurrency 1`
  để tránh.

Khi có lệnh xếp lượt, prompt dặn job đặt nó trước các lệnh `Setup`, `Build` và lệnh `Test` chạy toàn bộ của
profile, không đặt trước một test lẻ hay lệnh lint. Bên điều phối cũng làm vậy với các lần cài và các bước
kiểm tra khi review. Thời gian chờ tới lượt vẫn tính vào thời hạn của job, vì bên điều phối không nhìn thấy
nó, và bản đề xuất nói rõ điều này. Lệnh nào chờ lâu mới tới lượt cũng có thể bị chuyển sang nền như mọi lệnh
khác; khi đó coi như job đang chờ lệnh của chính nó, theo điểm 1. Khi không có lệnh xếp lượt, các job code vẫn
chạy song song (câu hỏi 4).

## Ba thay đổi, theo thứ tự này

| Thay đổi | Điểm | Vì sao tách riêng |
|----------|------|-------------------|
| 0. Spike | đọc ô nhập | Điểm 1 và 3 chỉ gửi vào pane đang nghỉ khi biết ô nhập trống. Nếu không phân biệt được chữ đã gõ với gợi ý thì hai điểm này mất gần hết giá trị, nên cần biết trước |
| 1. | 1 và 3 | Hai điểm dùng chung ba lần gửi và cùng hai mục. Làm điểm 1 mà không có điểm 3 thì có thể gõ vào một pane đang che một câu hỏi |
| 2. | 2 | Thay đổi này chỉ đổi lúc bên điều phối đi xem, không đổi cách kết luận, và phải có cách đọc của thay đổi 1 thì mới kết luận đúng sau một thông báo. Nếu harness có lỗi ở đây thì rút riêng được |
| 3. | 4 | Không liên quan tới pane: subagent và phiên hiện tại cũng cần phụ thuộc. Đây là phần duy nhất chạy thêm code bằng quyền của bên điều phối, nên đáng được review riêng |

Thứ tự này đã được đồng ý, và spike có một giờ (câu hỏi 5). Hết giờ thì spike ghi lại những gì đã biết và chưa
biết. Spike: `/atk:design-doc --spike "Can a coordinator tell an empty input, typed text and a suggestion
apart in an agent's pane?"`.

## Các mục phải nêu

| Mục | Trả lời |
|-----|---------|
| Mô hình dữ liệu và migration | N/A, không có kho dữ liệu. File kết quả có thêm một dòng không bắt buộc, `waiting on:`; file không có dòng này thì coi như `none`. Trạng thái của lần chạy có thêm các mục `answered:`, `reminded:`, `wait:` và `setup:`; log không có các mục này thì coi như một lần chạy có người trực và chưa gửi câu trả lời nào |
| Contract API | N/A. Không đổi cờ, tham số hay description |
| Lỗi và trường hợp biên | Nêu trong từng điểm |
| Tương thích ngược | Lần chạy bắt đầu trước khi có thay đổi thì được chạy tiếp theo nội dung mới: job ở `running` mà agent đã chết vẫn là `failed`. Dự án có `Setup: none` không thấy khác gì ở điểm 4 |
| Phát hành | Ba bản patch `feat:` hoặc `fix:`, không có công tắc |
| Rollback | Revert thay đổi tương ứng. Không phải dọn gì trên đĩa, trừ cấu hình git mà một lần cài đã làm đổi, và thay đổi đó thì người dùng đã xem và chấp nhận lúc ấy |
| Khả năng quan sát | Trạng thái của lần chạy ghi từng câu trả lời, lần nhắc, lệnh chờ và lần cài; bản đề xuất có các dòng mới |
| Bảo mật và quyền | Không cấp thêm quyền nào. Không phím nào được gõ vào câu xin quyền. Lệnh cài là lệnh đã commit của dự án, chạy bằng quyền của bên điều phối và chỉ khi có người duyệt |
| Hiệu năng | Mỗi phần việc có code tốn thêm dung lượng đĩa và thời gian cài, các lần cài chạy lần lượt. Chờ ở nền không tốn nhiều lượt hơn các vòng chờ hiện nay |

## Các file phải sửa

Không có skill, cờ, description hay con số nào thay đổi, nên trong mười hai nhóm của `CLAUDE.md` chỉ các nhóm
tài liệu là liên quan.

| File | 1 | 2 | 3 |
|------|---|---|---|
| `orchestrate/SKILL.md`: bước 3, bước 4, `## Process management`, definition of done; vẫn dưới 500 dòng | x | x | x |
| `orchestrate/references/ways-to-run.md`: bước dò, Send, Wait, Blocked, Done | x | x | |
| `orchestrate/references/job-prompt.md`: Stops, file kết quả; ở thay đổi 3 là phụ thuộc và lệnh nặng | x | | x |
| `orchestrate/references/unattended.md`: gate gặp lúc agent nghỉ, `input not empty`, `input not readable`; ở thay đổi 3 là lệnh cài | x | | x |
| `orchestrate/references/worktrees.md`: Per piece, mốc so sánh, thư mục hook của từng worktree | | | x |
| `orchestrate/references/proposal.md`: các cách chạy, chi phí, Heavy commands | x | x | x |
| `plugins/atk/shared/host-capabilities.md`, mục Agents that write: job dừng lúc agent nghỉ thì căn cứ vào file của job, và ba thứ được gửi vào pane đang nghỉ | x | | |
| `plugins/atk/shared/project-profile.md` và chú thích trong `profile-template.md` của `init`: `orchestrate` đọc `Setup` | | | x |
| `docs/skills-overview.md`, `docs/codebase-summary.md` và bản tương ứng trong `docs/vi/` | x | x | x |
| `docs/system-architecture.md` và bản tiếng Việt, ở chỗ mô tả agent có ghi file | x | | |
| `tests/verify.sh`, phần tiền đề git của orchestrate: T1 và T2 | | | x |

Đã đọc `progress-log.md` và `project-overrides.md`, không cần sửa: trạng thái của lần chạy vốn đã nhận các mục
có nhãn, và override vốn đã ghi được những gì điểm 4 cần. Lần này chỉ thêm bản thiết kế, ADR 0028, bản tiếng
Việt của cả hai, dòng của ADR trong hai file `codebase-summary.md`, và chỗ nhắc tới nó trong `CLAUDE.md`.

## Cách thử từng điểm trong một lần chạy thật

Dùng một dự án thử nhỏ có lockfile, trình quản lý hook và bộ test chạy khoảng một phút; Claude Code làm bên
điều phối, hai phần việc chạy song song. Lần thử nào hỏng thì ghi là hỏng. Record của các lần thử không nêu
tên multiplexer, đặt ở `docs/records/verification/`, và mỗi thay đổi đều dẫn link tới nó.

| Điểm | Làm gì | Đạt khi |
|------|--------|---------|
| 1 | Một job mà skill của nó phải hỏi, được dặn hỏi bằng văn bản thường; trả lời qua bên điều phối. Năm lần | Lần nào file cũng có dòng `stop:` trước khi pane nghỉ, câu hỏi tới được người trả lời, và `running` được ghi lại trước mọi việc khác |
| 1 | Trả lời một câu hỏi thẳng trong pane | Bên điều phối không chuyển câu đó nữa, và không bịa tên |
| 1 | Một job được dặn kết thúc mà không ghi trạng thái cuối; một job khác bị đóng agent giữa chừng | Một lần nhắc rồi có trạng thái cuối; và `agent ended` mà không nhắc |
| 1 | Cùng câu hỏi đó với `--unattended` | Câu hỏi vào quy trình xử lý gate, không thành `failed` |
| 1 | Một job có bộ test chạy lâu hơn mức harness cho phép trong một lượt, nên bị chuyển sang nền | File có `waiting on:`, muộn nhất là sau một lần nhắc; không có `failed`; agent làm tiếp khi lệnh xong; thời gian có được tính |
| 1 | Như trên, nhưng agent bị chặn để không làm tiếp sau khi lệnh xong | Trước `check by` không gửi gì, sau đó nhắc một lần, rồi job làm tiếp, hoặc là `failed` khi nghỉ lại mà file không đổi |
| 1 | Một lệnh dài hơn thời hạn của job | `failed` khi hết thời hạn, agent đã được dừng, và lệnh nào còn chạy thì được nêu ra |
| 1 | Một câu hỏi lúc agent đang nghỉ với `--unattended`, dùng loại agent không đọc được ô nhập | Bị gác lại, `input not readable`; không lens agent nào chạy và không gì được gửi |
| 2 | Một job đang nghỉ để chờ lệnh của nó, một job đang làm việc | Lệnh chờ không trả về ngay, và trả về khi một trong hai thay đổi |
| 2 | Chạy hai job, nói chuyện với bên điều phối, để một job hỏi trong lúc đó | Bên điều phối trả lời, và gate được chuyển đi mà người dùng không phải nhắc |
| 2 | Cho một job đổi trạng thái đúng lúc lệnh chờ bắt đầu; nén hội thoại trong lúc chờ; làm lệnh chờ hỏng | Thay đổi được nhìn thấy; lệnh chờ được tìm lại hoặc chạy lại; bên điều phối quay lại cách chờ cũ và nói rõ |
| 3 | Gõ nửa dòng vào pane của job trước dòng đầu tiên, rồi trước một câu trả lời | Không gì được gửi, pane được nêu tên, và chỉ gửi sau khi ô trống |
| 3 | Để mở một câu xin quyền mà multiplexer báo là đang nghỉ | Không gì được gửi |
| 4 | Lần cài đầu trong bản clone chưa từng chạy trình quản lý hook, rồi cài cho phần việc thứ hai | Hỏi một lần về cấu hình git, lần cài sau không hỏi; lần test đầu tiên tìm thấy đủ package |
| 4 | Một lệnh `Setup` ghi lại lockfile; một lệnh thoát với lỗi | File được đưa ra trước mọi job; chỉ phần việc đó phải chờ |
| 4 | Hai job code có lệnh xếp lượt, rồi không có | Có thì hai bộ test không chạy chồng lên nhau; không có thì bản đề xuất đã nói trước |

## Ngoài phạm vi

Worktree mới cũng thiếu mọi file được git bỏ qua, trong đó có file môi trường, nên test nào đọc một file như
vậy vẫn hỏng dù đã cài đủ phụ thuộc. `atk:verify --baseline` hỏi danh sách rồi chép các file đó mà không mở.
`atk:orchestrate` có nên làm vậy không thì lại là chuyện thông tin đăng nhập nằm ở nhiều worktree cùng lúc, và
đáng có một issue riêng.

## Câu hỏi mở

Không còn câu nào. Spike có thể làm nảy sinh câu hỏi mới, nếu không phân biệt được chữ đã gõ với gợi ý.

Có những điều phải chạy thật mới biết, nên chúng nằm trong phần thử ở trên chứ không thành câu hỏi cho ai: job
có đều đặn ghi dòng của nó trước khi hỏi, và ghi dòng `waiting on:` khi harness chuyển lệnh sang nền không;
thông báo có còn tới sau khi hội thoại bị nén không; và đặt lệnh xếp lượt phía trước có làm CLI của agent xin
quyền nhiều hơn không.

### Đã trả lời

Phiên điều phối chuyển các câu trả lời này ngày 2026-12-27. Phần trong ngoặc kép là nguyên văn tin của phiên
đó, thuật lại điều Lam Ngoc Khuong đã trả lời. Đây không phải lời duyệt bản thiết kế.

| Câu hỏi | Câu trả lời | Người trả lời | Ngày | Người chuyển lời |
|---------|-------------|---------------|------|------------------|
| 1. Bên điều phối có được gửi câu nhắc cố định cho job đang nghỉ mà chưa có trạng thái cuối, hay coi job đó hỏng ngay? | "Nhắc một lần, kèm chỗ sửa A." Đã sửa: Điểm 1 | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |
| 2. Ở harness cho phép, chờ ở nền là mặc định, hay chỉ dùng khi người duyệt yêu cầu trong record? | "Chờ ở nền là mặc định, ghi trong bản đề xuất." Đã sửa: Điểm 2 | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |
| 3. Với `--unattended` trong repo có trình quản lý hook, bản đề xuất nên giữ `Setup` của dự án và báo rằng commit sẽ bị gác lại, hay đề xuất một lệnh bỏ qua script của package? | "Giữ `Setup` và báo trước rằng commit sẽ được gác lại." Đã sửa: Điểm 4, Phụ thuộc | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |
| 4. Chỉ cần lệnh xếp lượt do người duyệt chỉ định là đủ, hay khi không có lệnh đó thì phải giới hạn mỗi lúc một job code? | "Không giới hạn mỗi lúc một job code khi không có lệnh xếp lượt." Đã sửa: Điểm 4, Lệnh nặng | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |
| 5. Có đồng ý thứ tự spike, điểm 1 cùng 3, điểm 2, rồi điểm 4 không, và spike được làm trong bao lâu? | "Đồng ý thứ tự spike, 1 cùng 3, 2, rồi 4. Giới hạn spike: 1 giờ." Đã sửa: Tóm tắt, Ba thay đổi | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |
| Yêu cầu A khi review: job đang chờ lệnh nền của chính nó bị hiểu là quên ghi và bị ghi `failed` sai; thêm trường hợp này vào cách đọc pane, sơ đồ, câu nhắc, thời hạn, phần chờ của điểm 2 và bảng thử | "coordinator tiếp tục chờ, thời gian vẫn tính vào timeout của job"; thông tin lệnh nền do multiplexer báo thì "chỉ coi là khả năng có thể có". Job báo bằng cách nào thì để bản thiết kế này chọn. Đã sửa: Hiện trạng (T5), Điểm 1, Điểm 2, Các mục phải nêu, Cách thử từng điểm, ADR 0028 | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |
| Yêu cầu B khi review: nói rõ với `--unattended`, khi không đọc được ô nhập mà pane đang nghỉ có câu hỏi thì làm gì | "được gác lại (park) với lý do riêng, không gửi câu tạm cho qua". Đã sửa: Điểm 1, Các file phải sửa, Cách thử từng điểm, ADR 0028 | Lam Ngoc Khuong | 2026-12-27, ngày ghi nhận | phiên điều phối, `pane` |

ADR: `docs/adr/0028-orchestrate-reads-a-stop-from-the-result-file.md`.
