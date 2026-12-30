---
title: "Spike: can a coordinator tell an empty input, typed text and a suggestion apart in an agent's pane"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-27
updated: 2026-12-27
ticket: "#274"
---

Lam Ngoc Khuong duyệt ngày 2026-12-27, qua chỉ thị cho agent. Kèm theo là hai quyết định. Quy tắc ở phần
Khuyến nghị được đưa thẳng vào thay đổi 1 của bản thiết kế, có dẫn tới record này, chứ không viết bản thiết kế
mới thay cho bản đã duyệt. OpenCode được coi là agent không đọc được ô nhập, cho đến khi thử lại với một model
còn hạn mức.

# Spike: bên điều phối có phân biệt được ô nhập trống, chữ gõ dở và gợi ý trong pane của agent không

Design: `docs/records/design/261227-0555-274-orchestrate-pane-job-gaps.md`; spike này là thay đổi 0 của bản
thiết kế đó.

## Tóm tắt

Bạn gõ "khoan đã, đừng" vào pane của một job rồi dừng lại suy nghĩ. Đúng lúc đó bên điều phối có một dòng cần
gửi. Nếu đọc màn hình dạng chữ thường, chữ của bạn và một gợi ý do agent tự hiện trông giống hệt nhau. Nếu đọc
kèm định dạng thì khác: gợi ý và chữ mẫu lúc mới mở được vẽ mờ, còn chữ gõ thì không.

- **Phân biệt chữ gõ với gợi ý hoặc ô trống: được, trên Claude Code và Codex**, khi đọc kèm định dạng. Trong
  73 lần đọc chữ gõ, không lần nào bị nhầm thành trống.
- **Đọc chữ thường: không được.** Cùng một câu, gõ vào hay do agent gợi ý đều cho ra màn hình y hệt.
- **OpenCode chưa kết luận được.** Hạn mức miễn phí hết trước khi chạy xong một lượt.
- **Ô nhập trống không chứng minh rằng không có hộp thoại nào đang mở**, trong khi bản thiết kế lại dựa vào
  điều đó. Trên Claude Code, có khoảng 0,7 giây ô nhập trống mà hộp thoại xin quyền vẫn đang chờ. Trên cả hai
  agent, chữ gửi nhầm vào hộp thoại đã duyệt luôn lệnh; riêng Codex còn không cần Enter.

Theo tiêu chí viết trước khi thử, câu trả lời là **chỉ với một số agent**, và phải kèm quy tắc ở phần Khuyến
nghị. Chỉ đọc một lần xem ô nhập có trống không là chưa đủ.

## Câu hỏi

Dựa vào những gì multiplexer cho đọc, bên điều phối có phân biệt được ô nhập trống, chữ gõ dở và gợi ý trong
pane của agent không?

Có câu trả lời thì mới làm được thay đổi 1 của bản thiết kế, gồm điểm 1 và điểm 3. Câu trả lời cho biết nên
chọn phương án B của điểm 3, tức đọc ô nhập và chỉ gửi khi ô trống, hay phương án A, tức chỉ xem trạng thái.
Nếu không phân biệt được chữ gõ với gợi ý thì phương án B sẽ giữ job lại vô ích, hoặc gửi mất chữ của người
dùng.

## Giới hạn thời gian

Một giờ, do Tech Lead Lam Ngoc Khuong đặt. Đã dùng khoảng 18 phút, từ 09:37 đến 09:55 ngày 2026-12-27, trong
đó hai phút chờ người dùng trả lời các hộp thoại tin cậy. Thời gian viết và chạy kiểm tra của repo không tính.

## Thế nào thì được coi là câu trả lời

Viết trước khi thử, khi chưa mở agent nào.

Mỗi agent có sáu trạng thái: **E** trống; **P** trống, có chữ mẫu lúc mới mở; **S** có gợi ý sau khi xong một
lượt; **T1** có một dòng gõ dở, chưa gửi; **T2** có nhiều dòng gõ dở, chưa gửi; **D** hộp thoại xin quyền đang
mở. Từng trạng thái được cố ý tạo ra nên biết chắc trạng thái thật, sau đó đọc dạng chữ thường và dạng kèm
định dạng.

- **Có**: trên mọi agent đã thử, một quy tắc chỉ dựa vào màn hình xếp được T1 và T2 về một phía, E, P và S về
  phía kia, và không bao giờ đọc D thành trống; đúng trong mọi lần đọc, ở ít nhất hai độ rộng pane.
- **Không**: trên mọi agent đã thử, có lần đọc T1 hoặc T2 giống hệt một lần đọc E, P hoặc S, kể cả khi kèm
  định dạng, nên không quy tắc nào tách được.
- **Chỉ với một số agent**: quy tắc đúng trên agent này mà sai trên agent khác, hoặc phải dựa vào dấu hiệu
  riêng của một agent.

Chỉ cần một lần chữ gõ bị đọc thành trống là quy tắc hỏng, vì khi đó chữ của người dùng bị gửi đi. Gợi ý bị đọc
thành chữ gõ thì quy tắc chưa hỏng, nhưng vẫn được đếm, vì nó làm job đứng chờ vô ích.

Trạng thái nào không tạo ra được thì ghi là chưa thấy, chứ không ghi là đạt.

## Đã làm những gì

Chỉ thử trực tiếp trên các agent thật, trên một máy Linux, giữ nguyên cấu hình của chủ máy: theme theo terminal, Claude Code
dùng phím vim. Các agent chạy trong một thư mục tạm trống, trong những pane mở riêng cho lần thử: Claude Code ở
chế độ hỏi quyền, Codex ở chế độ hỏi khi cần và dùng sandbox chỉ đọc lúc thử hộp thoại, OpenCode theo mặc
định. Màn hình đang hiển thị được đọc bằng một script tạm, dạng chữ thường và dạng kèm định dạng; script và
các bản chụp đã xóa.

| Agent | Phiên bản | Đã thử |
|-------|-----------|--------|
| Claude Code | 2.1.358 | Cả sáu trạng thái |
| Codex | codex-cli 0.177.4 | Năm trạng thái. Qua 8 lượt không thấy gợi ý nào |
| OpenCode | 2.3.2 | Ba trạng thái và ô trống sau một lượt hỏng. Chưa thấy gợi ý và hộp thoại xin quyền, vì hạn mức miễn phí hết ngay ở lượt đầu |

Chữ được đặt vào ô nhập mà không gửi, xóa đi, rồi đọc lại. Claude Code và Codex được thử ở độ rộng 80, 45 và 28
cột, bên cạnh độ rộng đầy đủ là 168.

## Kết quả

### 1. Từng trạng thái trông thế nào

"Phân biệt được" nghĩa là phân biệt với chữ gõ; ở các dòng về chữ gõ thì là phân biệt với những trạng thái còn
lại.

| Trạng thái | Claude Code | Codex | OpenCode |
|------------|-------------|-------|----------|
| Trống | Không có gì sau dấu nhắc, hoặc có chữ mờ | Luôn hiện một câu mẫu cố định | Không có gì sau dấu nhắc, khi đã thử chạy một lượt |
| Chữ mẫu lúc mới mở | `Try "..."`, mờ. Chỉ phân biệt được khi kèm định dạng | `Ask Codex to do anything`, mờ. Phân biệt được nhờ định dạng, hoặc nhờ câu chữ cố định | `Ask anything... "..."`, màu xám. Chỉ phân biệt được khi kèm định dạng |
| Gợi ý sau một lượt | Mờ. Chỉ phân biệt được khi kèm định dạng | Chưa thấy | Chưa thấy |
| Một dòng gõ dở | Chữ thường. Phân biệt được | Chữ thường. Phân biệt được | Chữ sáng. Phân biệt được |
| Nhiều dòng gõ dở | Chữ thường, trên nhiều hàng. Phân biệt được | Như trên | Như trên |
| Hộp thoại xin quyền | Thường không có ô nhập trên màn hình, nhưng xem kết quả 3 | Không có ô nhập trên màn hình | Chưa thấy |

- **Dấu hiệu nằm ở định dạng, và mỗi agent một kiểu.** Claude Code và Codex dùng thuộc tính chữ mờ của terminal
  (SGR 2). OpenCode dùng màu: chữ mẫu màu xám `128,128,128`, chữ gõ màu `238,238,238`. *Đã xác nhận bằng thử
  nghiệm.*
- **Chữ thường không đủ.** Sau khi đọc một gợi ý, tôi gõ lại đúng câu đó: hai màn hình dạng chữ thường giống hệt
  nhau, hai màn hình kèm định dạng thì khác. Cũng không thể ghi nhớ chữ mẫu theo nội dung, vì qua các lần mở
  Claude Code đã hiện bốn câu khác nhau. *Đã xác nhận.*
- **Độ rộng không ảnh hưởng** trên Claude Code và Codex, kể cả ở 28 cột, khi một dòng bị ngắt thành ba hàng.
  Phải đọc cả ô nhập, không chỉ hàng đầu. *Đã xác nhận.*
- **Theme.** Chỉ thử một theme. Chữ mờ là thuộc tính chứ không phải màu, nên đổi theme nhiều khả năng vẫn dùng
  được; màu xám của OpenCode thì có thể không. *Suy luận.*
- **Tắt màu thì hết khác biệt.** Mở Claude Code với `NO_COLOR=1`, chữ mẫu trông y như chữ gõ. Nhầm theo hướng
  này thì vẫn an toàn, vì chỉ là chữ mẫu bị đọc thành chữ gõ. *Đã xác nhận, một lần mở.*
- **Gợi ý hiện muộn, hoặc không hiện.** Khi có, nó xuất hiện khoảng 1 giây sau khi lượt kết thúc; không phải lượt
  nào cũng có. *Đã xác nhận.*

### 2. Tỉ lệ đọc sai

Bảng này chấm ba cách đọc trên những màn hình đã biết trạng thái thật. Đọc sai là khi chữ gõ bị coi là trống
(nguy hiểm), hoặc chữ mẫu hay gợi ý bị coi là chữ gõ (chờ vô ích).

| Agent | Trạng thái thật | Số lần đọc | Chữ thường, cứ có chữ là chữ gõ: sai | Theo định dạng: sai | Theo định dạng và dấu nhắc: sai |
|-------|-----------------|------------|--------------------------------------|---------------------|---------------------------------|
| Claude Code | Chữ gõ | 43 | 0 | 0 | 0 |
| Claude Code | Gợi ý, 3 câu khác nhau | 25 | 25 | 0 | 0 |
| Claude Code | Chữ mẫu lúc mới mở | 15 | 15 | 0 | 0 |
| Claude Code | Trống hẳn | 10 | 0 | 0 | 0 |
| Claude Code | Chế độ shell, chưa gõ gì sau `!` | 1 | 1 | 1 | 0 |
| Codex | Chữ gõ | 30 | 0 | 0 | 0 |
| Codex | Câu mẫu cố định | 23 | 23 | 0 | 0 |
| Codex | Chế độ shell, chưa gõ gì sau `!` | 2 | 2 | 2 | 0 |
| Cả hai | Chỉ gõ dấu cách | 2 | 2 | 2 | 2 |

Đây là số lần đọc, không phải số lần thử độc lập: nhiều lần chỉ lặp lại một trạng thái ở độ rộng khác hoặc sau
khi xóa, và 25 lần đọc gợi ý chỉ gồm ba câu. Không sai lần nào trong 73 là bằng chứng tốt cho hai phiên bản này,
không phải lời bảo đảm. OpenCode không có trong bảng: 6 lần đọc chữ gõ đều sáng, các chữ mẫu đều xám, nhưng quá
ít để nêu tỉ lệ.

- **Chế độ shell là trường hợp nguy hiểm.** Khi gõ `!`, cả hai agent đổi dấu nhắc thành `!` và không hiện gì sau
  đó. Nếu chỉ xét định dạng thì đó là ô trống, và dòng gửi vào sẽ chạy như một lệnh shell. OpenCode cũng vậy, kèm
  chữ mẫu màu xám `Run a command...`. Trên Claude Code và Codex, kiểm tra dấu nhắc có đúng là dấu thường ngày
  không thì phát hiện được.
- **Chỉ có dấu cách** thì bị đọc thành trống. Có gửi nhầm cũng không mất gì đáng kể.

### 3. Ô nhập trống không chứng minh rằng không có hộp thoại đang mở

Bản thiết kế viết rằng ô nhập trống trên màn hình cho thấy không có hộp thoại nào đang mở. Với Claude Code
2.1.358, điều đó sai.

- **Chữ gõ dở và hộp thoại cùng nằm trên màn hình.** Khi người dùng đang gõ mà hộp thoại mở ra, cả hai cùng hiện,
  kèm dòng "Send or clear your message to answer", và multiplexer báo pane đang nghỉ chứ không báo `blocked`. *Đã
  xác nhận: một lần khi chữ được gõ trước, và 8 trên 8 lần trong một phiên khi chữ được gõ lúc hộp thoại đã mở.*
- **Trong khoảng 0,7 giây sau khi xóa chữ đó, ô nhập trống mà hộp thoại vẫn mở.** Cả 8 lần xóa đều thấy vậy.
  Trong 6 lần có ít nhất một lần đọc thấy pane đang nghỉ, đúng điều kiện mà bản thiết kế coi là gửi được. Chậm
  nhất 1 giây sau, ô nhập biến mất và pane chuyển sang `blocked`. *Đã xác nhận trong một phiên. Ở hai phiên
  sau, chữ gõ lúc hộp thoại đang mở bị bỏ qua nên không tạo lại được khoảng này. Chưa rõ vì sao các phiên khác
  nhau.*
- **Hộp thoại lúc khởi động cũng có thể bị báo là đang nghỉ.** Hộp thoại xem lại hook của Codex được báo là `idle`.
  Lúc đó trên màn hình không có ô nhập, nên bước đọc ô nhập vẫn chặn được việc gửi. *Đã xác nhận, một lần.*

**Gửi nhầm thì xảy ra chuyện gì:**

| Gửi vào hộp thoại xin quyền đang mở | Kết quả |
|-------------------------------------|---------|
| Codex: chữ `yes`, không Enter | Chữ `y` đã duyệt lệnh và lệnh chạy, 1 trên 1 lần. Hộp thoại này còn có phím `p`, cho phép vĩnh viễn các lệnh như vậy |
| Claude Code: một dòng rồi Enter | Mục "Yes" đang được chọn sẵn được chấp nhận và lệnh chạy, 2 trên 3 lần. Lần còn lại dòng đó được xếp hàng chờ, không có gì được duyệt |

Các lệnh này chỉ tạo file trống trong thư mục tạm.

### 4. Cách thử của điểm 3

Theo bản thiết kế, lần thử đọc ô nhập trống, đặt một từ đánh dấu mà không gửi, đọc lại rồi so sánh.

- **Chưa đủ.** Trên cả ba agent hai lần đọc đều khác nhau, nên lần thử vẫn đạt ngay cả khi đọc dạng chữ thường,
  rồi sau đó mọi gợi ý đều bị coi là chữ gõ (25 trên 25 lần với Claude Code).
- **Không phát hiện được agent có hiện gợi ý hay không.** Agent dùng để thử chưa xong lượt nào nên chưa có gợi ý.
  Chữ mẫu lúc mới mở dùng thay được: trên Claude Code nó cùng định dạng với gợi ý.
- **Thêm một điều là đủ: so sánh cả định dạng.** Chữ mẫu trước khi đặt từ đánh dấu và chính từ đánh dấu phải được
  vẽ khác nhau. Khi đó lần thử ghi lại dấu nhắc thường ngày và định dạng của chữ mẫu. Nếu hai thứ trông giống
  nhau, như khi có `NO_COLOR`, hoặc không có chữ mẫu nào, thì sau này không nhận ra được gợi ý và nó bị đọc thành
  chữ gõ.
- **Không được gõ vào hộp thoại.** Theo kết quả 3, riêng từ đánh dấu cũng có thể trả lời một hộp thoại. Chỉ đặt từ
  đánh dấu khi trên màn hình đã có ô nhập với dấu nhắc của nó.

### 5. Những điều gặp thêm

- **Phím vim nuốt mất chữ đầu.** Khi ô nhập ở chế độ NORMAL, `Answer to stop 1` gửi bằng phím thô chỉ còn
  `nswer to stop 1`. Gửi theo kiểu dán (bracketed paste) thì đến đủ, 1 trên 1 lần.
- **Lượt hỏng có thể trả lại dòng đã gửi.** OpenCode hết hạn mức thì hiện lại đúng dòng bên điều phối vừa gửi
  trong ô nhập. Dòng đó bị đọc thành chữ gõ, và người dùng bị hỏi về một câu không phải của mình.

## Khuyến nghị

Đây là khuyến nghị. Tech Lead là người quyết định.

**Giữ phương án B của điểm 3**, cho agent nào mà lần thử cho thấy chữ mẫu và chữ gõ được vẽ khác nhau. Kết quả 3
loại phương án A. Quy tắc dưới đây viết cho mọi multiplexer và mọi agent:

> 1. Đọc cả ô nhập **kèm định dạng**. Nơi nào chỉ đọc được chữ thường thì cứ có chữ là coi như chữ gõ.
> 2. Ô nhập **trống** chỉ khi có đủ các điều sau: pane đang nghỉ; ô nhập có trên màn hình với đúng dấu nhắc mà lần
>    thử đã ghi; trên màn hình không có gì yêu cầu chọn hay xác nhận; và sau dấu nhắc không có gì, hoặc mọi ký tự
>    nhìn thấy đều mang định dạng chữ mẫu mà lần thử đã ghi.
> 3. Đọc **hai lần, cách nhau ít nhất 2 giây**. Cả hai lần đều phải cho kết quả trống. Sau đó gửi ngay.
> 4. **Mọi trường hợp khác đều là không trống**: dấu nhắc khác, định dạng lẫn lộn, không thấy ô nhập, đọc không
>    được. Không gửi, không xóa, báo cho người dùng biết là pane nào.
> 5. Không bao giờ gõ để dò. Ngoài pane của chính lần thử, từ đánh dấu sẽ lẫn vào chữ của người dùng hoặc trả lời
>    một hộp thoại.
> 6. Gửi theo kiểu dán nếu multiplexer làm được, rồi Enter, và kiểm tra pane đã hết trạng thái nghỉ.

**Khi không chắc, đọc thành chữ gõ.** Nghi ngờ nhầm thì mất thời gian chờ và một câu hỏi cho người dùng. Nhầm theo
hướng kia thì gửi mất chữ của họ, hoặc duyệt một lệnh.

Con số 2 giây lấy từ khoảng trống ở kết quả 3, khoảng này đều hết trong vòng 1 giây ở cả 8 lần xóa. Đọc lần
hai thì bắt được khoảng này chỉ là **suy luận**, chưa thử được, vì nó không xuất hiện lại khi chạy quy tắc.
Trong lần chạy ấy, quy tắc nhận đúng ô thật sự trống 5 trên 5 lần, và từ chối chữ gõ cùng chế độ shell 3 trên
3 lần.

**Những chỗ khác với các tài liệu đã duyệt.** Cả hai tài liệu đều được giữ nguyên.

| Tài liệu | Viết | Thực tế thấy |
|----------|------|--------------|
| Bản thiết kế, điểm 1, đoạn về quy tắc gõ | Ô nhập trống trên màn hình cho thấy không có hộp thoại nào đang mở | Không đúng trên Claude Code. Cần đọc hai lần và xem có hộp thoại không |
| Bản thiết kế, điểm 1, cùng đoạn | Một dòng gửi kèm Enter sẽ trả lời hộp thoại | Trên Codex chỉ cần một chữ cái, không cần Enter |
| Bản thiết kế, điểm 3, đoạn về trường hợp không đọc được | Lần thử so sánh hai lần đọc | Phải so sánh theo định dạng, nếu không lần thử vẫn đạt mà gợi ý vẫn giữ job lại |
| ADR 0028, phần Hệ quả | Gợi ý có thể bị coi là chữ gõ và giữ job lại | Đúng khi đọc chữ thường. Đọc kèm định dạng thì 0 trên 25 lần với Claude Code |

Quyết định của ADR 0028, không gửi gì vào ô nhập chưa trống, vẫn đúng. Điều cần đổi là cách xác định thế nào là
trống.

## Còn chưa biết

| Chưa trả lời được | Ai hoặc điều gì sẽ trả lời |
|-------------------|----------------------------|
| Trong thực tế, hai lần đọc cách nhau 2 giây có bắt được khoảng trống ở kết quả 3 không; và vì sao một phiên Claude Code nhận chữ khi hộp thoại đang mở còn các phiên sau thì không | Một lần thử trong thay đổi 1, do người viết thay đổi đó làm |
| OpenCode: gợi ý sau một lượt, hộp thoại xin quyền, nhiều độ rộng | Một spike ngắn thứ hai, khi Lam Ngoc Khuong cung cấp model còn hạn mức |
| Codex có bao giờ hiện gợi ý sau một lượt không | Người viết thay đổi 1, từ tài liệu của Codex hoặc một lần chạy dài hơn |
| Theme khác, terminal nền sáng, và agent đã tắt gợi ý. Muốn thử phải đổi cấu hình, mà spike này không được phép đổi | Lam Ngoc Khuong, trên máy hoặc profile được phép đổi cấu hình |
| Multiplexer khác có giữ định dạng khi trả về màn hình không | Lần thử đầu mỗi lần chạy, trên từng máy |
| Các phiên bản mới hơn của từng agent. Mọi kết quả trên đều dựa vào cách agent vẽ màn hình, mà bản phát hành nào cũng có thể đổi | Lần thử đầu mỗi lần chạy |
