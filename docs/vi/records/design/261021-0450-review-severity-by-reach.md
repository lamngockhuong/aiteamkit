---
title: atk:review cân nhắc lỗ hổng trong luật cho agent hay gặp đến đâu, và một lần sửa để trạng thái chưa có luật cho một quy tắc mặc định
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-21
updated: 2026-10-21
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-10-21, qua chỉ thị cho agent. Cùng ngày 2026-10-21, theo chỉ thị của
người duyệt, design quay về `IN REVIEW` để bổ sung Q3 và Q4, hai câu được trả lời trong lúc viết code,
rồi được duyệt lại. Cũng trong ngày 2026-10-21 và theo chỉ thị của người duyệt, design được sửa để bổ
sung Q5 đến Q8, trả lời khi review PR #141, và vẫn giữ `APPROVED`.

# atk:review cân nhắc lỗ hổng trong luật cho agent hay gặp đến đâu, và một lần sửa để trạng thái chưa có luật cho một quy tắc mặc định

Bản tiếng Việt để đọc cho tiện. Bản gốc là
`docs/records/design/261021-0450-review-severity-by-reach.md`; khi hai bản khác nhau, bản tiếng Anh
là bản đúng.

## Tóm tắt

PR #139 phải qua bốn vòng review, và vòng nào cũng tìm ra lỗi mới ngay trong bản sửa của vòng trước.
Có hai lần, finding `BLOCKING` của vòng sau xuất hiện chính vì người sửa làm đúng từng chữ theo gợi ý
của vòng trước. Chẳng hạn, một lần review yêu cầu bỏ kính ngữ để "anh Khương" khớp với "Lam Ngoc Khuong"
(S60 của lần review lúc 01:58). Bản sửa bỏ `anh` và `em` ở cả hai vế khi so sánh, nên dòng "Đức Anh"
trong phần Team chỉ còn "Đức". Thế là một người khác tên Đức lại khớp chính xác với dòng đó, đúng lỗi
nhận nhầm người mà finding B3 trước đó muốn chặn (B1 của lần review lúc 04:08). Cùng lúc ấy,
`plugins/atk/shared/run-trace.md`, file mà skill nào chạy lần nào cũng phải đọc, phình từ 21.028 lên
24.781 byte.

Các finding đều có thật, cái nào cũng đã đối chiếu với file. Vòng lặp cứ phình ra mà không khép lại được
là vì hai lý do:

- **Review chỉ xếp hạng theo cơ chế gây lỗi.** Hễ chỉ ra được cơ chế thì một lỗ hổng trong quy tắc viết
  cho agent đã là `SHOULD FIX`, dù có thể chẳng ai gặp bao giờ: hai dòng Team "Trần Thị Hà" và "Trần Thị
  Hạ", một `user.name` tiếng Nhật, một trace bị cắt lúc nửa đêm đúng ở dòng `end`.
- **Gợi ý sửa nào cũng là một quy tắc mới, và người sửa cứ thế làm theo.** Mỗi quy tắc mới lại mở ra
  trạng thái mới, rồi vòng sau tìm ra chính những trạng thái đó.

Bản design này thay đổi ba điểm:

- `atk:review` gắn thêm `Reach` cho mỗi finding về quy tắc viết cho agent: `ordinary` nếu người dùng kit
  gặp điều kiện kích hoạt trong công việc hằng ngày, `edge` nếu không. Finding `edge` chỉ là `NIT`, trừ
  khi gây ra một trong năm hậu quả mà kit không bao giờ chấp nhận.
- Quy tắc 5 của `shared/team-roles.md` có thêm cách xử lý mặc định cho mọi trạng thái chưa có quy tắc:
  nói rõ là chưa có quy tắc, hỏi người liên quan, và không hỏi được ai thì dừng. Lỗ hổng nào cách mặc
  định này đã xử lý đúng thì không tính là finding.
- `atk:fix` và vòng lặp review rồi sửa chọn cách sửa hẹp nhất trong ba cách, và không bao giờ đưa quy
  tắc do review gợi ý vào mà chưa xem xét.

Code nằm ngoài phạm vi. Race condition hay lỗi lệch một đơn vị trong code của dự án vẫn giữ mức nghiêm
trọng như hiện nay, bất kể hay gặp hay hiếm gặp.

Lam Ngoc Khuong phụ trách thay đổi này và là người duyệt.

## Yêu cầu

Yêu cầu được nêu trong phiên ngày 2026-10-21, sau khi merge PR #139: viết design cho thay đổi của
`atk:review` đã đề xuất trong phiên đó, và sửa cả `atk:fix` ở chỗ cần thiết. Tiêu chí nghiệm thu, diễn
đạt lại ở đây:

1. Lỗ hổng trong quy tắc cho agent mà không team nào dùng kit gặp phải trong công việc hằng ngày thì
   không còn lên tới `SHOULD FIX` nữa. Ngoại lệ là khi hậu quả của nó phá vỡ tiền đề làm việc theo team,
   làm lộ thông tin bí mật hay dữ liệu cá nhân, làm quá những gì một người đã đồng ý, làm mất lịch sử,
   hoặc phá vỡ một contract công khai.
2. Review được phép gợi ý cứ để một trạng thái chưa có quy tắc, và coi đó là cách sửa hợp lệ, thay vì chỉ
   biết gợi ý thêm quy tắc.
3. Người sửa chọn thay đổi hẹp nhất và nói rõ đã chọn cách nào, để không đưa vào một quy tắc được gợi ý
   mà chưa ai cân nhắc lỗ hổng của chính quy tắc đó.
4. Lỗi trong code vẫn xếp hạng như hiện nay.
5. Reviewer tìm ra gì cũng không bị bỏ sót: finding `edge` vẫn có trong báo cáo, ở mức `NIT`.

## Hiện trạng

**Kết luận chỉ cho biết finding có thật hay không, chứ không cho biết nó hay xảy ra đến đâu.**
`plugins/atk/skills/review/SKILL.md:155-177` xếp mỗi finding ứng viên vào `CONFIRMED`, `PLAUSIBLE` hoặc
`REFUTED`, và cấm bác một ứng viên "for being unlikely" (`:170-173`). Với code thì quy tắc này đúng, vì
bác kiểu đó chính là "how a race condition ships". `PLAUSIBLE` dành cho điều kiện kích hoạt phụ thuộc
vào thời điểm hay cấu hình, và giới hạn finding ở mức `SHOULD FIX`. Còn trường hợp hễ gặp là chắc chắn
lỗi nhưng hiếm khi gặp thì chưa có chỗ nào nói tới. Lỗ hổng trong một quy tắc viết bằng lời chỉ cần đọc
là xác nhận được, nên mức nghiêm trọng nào nó cũng có thể nhận.

**Mức nghiêm trọng chỉ dựa vào hậu quả.** Bảng ở `review/SKILL.md:197-201` ghi "`SHOULD FIX`: Real
problem". Hiểu theo định nghĩa đó, một quy tắc viết bằng lời mà bỏ ngỏ một trạng thái thì luôn là vấn đề
có thật, dù bao lâu mới gặp một lần.

**Vòng `boundary` chuyên đi tìm trạng thái.** `plugins/atk/skills/review/references/review-rounds.md:45`
mở đầu bằng "Inputs and states, not lines", và vòng này không bao giờ được bỏ qua. Trong bốn vòng review
của PR #139, nó trả về 21, 28, 27 và 1 finding. Xét ba vòng review toàn bộ thay đổi thì đây là nguồn
finding lớn nhất.

**Dòng `Fix` của finding phải là một thay đổi cụ thể.**
`plugins/atk/skills/review/references/report-format.md:84` đòi "the concrete change", còn `:105` ghi "a
finding with no suggestion is a complaint". Trên thực tế, gặp một trạng thái chưa được định nghĩa thì
thay đổi cụ thể ấy luôn là một mệnh đề mới.

**Vòng lặp sửa mọi `SHOULD FIX`.** `plugins/atk/shared/review-fix-loop.md:86-88` viết: "Fix it, unless it
is genuinely separate work". `:93` yêu cầu bản sửa là "the smallest change that removes the finding".
`atk:fix` nhắc lại điều này ở bước 3, `plugins/atk/skills/fix/SKILL.md:129-135`, và cho vòng lặp ở
`:198`. Nhưng không chỗ nào chỉ cách phân biệt một thay đổi nhỏ thật với một quy tắc trông thì nhỏ mà mở
ra nhiều trạng thái mới.

**Kit chưa có cách xử lý mặc định cho trạng thái chưa có quy tắc.** Quy tắc 5 của
`plugins/atk/shared/team-roles.md:63-64` dặn chỉ hỏi những gì repository không trả lời được. Còn khi các
quy tắc đơn giản là không nhắc tới trường hợp đang gặp thì agent phải làm gì, không chỗ nào nói. Vì thế
lỗ hổng nào review tìm ra trông cũng như chỉ có thể lấp bằng một quy tắc mới.

**PR #139 đã tốn những gì.** Bốn lần review là bốn lần chạy `atk:review` ngày 2026-10-21, lúc 00:16,
01:58, 04:08 và 05:10:

| Review | Đối tượng | `BLOCKING` | `SHOULD FIX` | `NIT` |
|---|---|---|---|---|
| 00:16 | thay đổi ban đầu | 0 | 29 | 37 |
| 01:58 | bản sửa cho lần đó | 3 | 23 | 37 |
| 04:08 | bản sửa tiếp theo | 2 | 34 | 22 |
| 05:10 | các chỗ sửa lại cho bản sửa đó | 0 | 3 | 1 |

Cả hai finding `BLOCKING` của lần 04:08 đều bắt nguồn từ một gợi ý được làm theo y nguyên:

- B1 bắt nguồn từ S60 của lần 01:58, đã kể ở trên.
- B2 bắt nguồn từ cách sửa B2 của lần 01:58, trong đó bảo phải "limit" dòng 1 của
  `shared/state-signals.md`. Làm y như vậy thì dòng này mất luôn phần khuyến nghị cho trường hợp design
  nêu tên một tài liệu đã có.

Thử áp `Reach` vào một số finding `SHOULD FIX` của lần 04:08 thì được kết quả dưới đây. Mỗi dòng là nhận
định của bản design này khi nhìn lại, không phải số đo:

| Finding | Điều kiện kích hoạt | Reach | Có thuộc năm hậu quả không được hạ mức | Sẽ thành |
|---|---|---|---|---|
| S1 | Hai dòng Team chỉ khác nhau ở dấu thanh | `edge` | không | `NIT` |
| S2 | Tên được đưa vào là `田中太郎さん`, hậu tố dính liền | `edge` | không | `NIT` |
| S6 | `user.name` tiếng Trung, Nhật hoặc Hàn chỉ có một từ | `edge` | không | `NIT` |
| S34 | Sự kiện đầu tiên của phiên sau nửa đêm lại chính là sự kiện đóng phiên | `edge` | không | `NIT` |
| S12 | Chạy `--answer` trên một nhánh, còn PR thì đọc bằng cách checkout | `ordinary` | không | `SHOULD FIX` |
| S25 | `atk:orchestrate` gặp một design còn ở `DRAFT` | `ordinary` | không | `SHOULD FIX` |
| S7 | Dự án chỉ có một người duyệt, chạy không tương tác, đưa tên viết ngắn | `edge` | có, một lần phê duyệt bị giữ lại vì áp sai quy tắc | `SHOULD FIX` |
| B1 | Dòng Team là "Đức Anh", lời chuyển lại nhắc tới "anh Đức" | `ordinary` | có, quyết định của một vai trò lại do người khác đưa ra | `BLOCKING` |

## Phương án

Tiêu chí, xếp theo thứ tự ưu tiên: C1, review vẫn tìm ra những lỗi sẽ thật sự xảy ra; C2, vòng lặp khép
lại được; C3, chi phí cho mỗi lần chạy, qua các file dùng chung mà lần nào cũng phải đọc; C4, dễ quay lại
như cũ; C5, phải sửa `atk:review` nhiều đến đâu.

### A. Gắn reach cho finding về quy tắc của agent, có cách mặc định cho trạng thái chưa có quy tắc, và sửa hẹp nhất (được chọn)

`atk:review` gắn nhãn `Reach: ordinary` hoặc `Reach: edge` cho mỗi finding về quy tắc viết cho agent.
Finding `edge` chỉ là `NIT`, trừ khi hậu quả thuộc năm loại không được hạ mức. Quy tắc 5 của
`shared/team-roles.md` có thêm cách xử lý mặc định cho trạng thái chưa có quy tắc, và lỗ hổng nào cách
mặc định đã xử lý đúng thì không được tính là ứng viên. `atk:fix` và vòng lặp chọn cách sửa hẹp nhất
trong ba cách.

- C1: giữ được. Finding nào cũng vẫn được báo cáo, và năm loại hậu quả kia vẫn giữ đủ sức nặng dù hay gặp
  hay hiếm gặp.
- C2: tốt. Finding `edge` không còn kéo theo bản sửa, và nhờ có cách mặc định nên lỗ hổng không còn đòi
  quy tắc mới.
- C3: thêm một đoạn trong `team-roles.md` mà lần chạy nào cũng phải đọc. Đó là cái giá phải trả, nhưng
  nhỏ so với 3.753 byte mà `run-trace.md` tăng thêm chỉ sau một đợt review rồi sửa.
- C4: dễ. Chỉ sửa phần lời, bỏ nhãn đi là cách xếp hạng trở lại như hiện nay.
- C5: vừa phải. Một nhãn, một quy tắc về mức nghiêm trọng, một thay đổi ở vòng `boundary`, một dạng `Fix`
  mới.

### B. Chỉ sửa `atk:fix` và vòng lặp

Giữ nguyên review, để người sửa quyết định không sửa những gì.

- C1: giữ được.
- C2: yếu. Người sửa phải từ chối từng finding `SHOULD FIX`, trong khi bảng của vòng lặp ghi rằng
  `SHOULD FIX` thì phải sửa, trừ khi đó là việc riêng. Mỗi lần từ chối lại thành một tranh chấp cho Tech
  Lead phân xử.
- C3: không tốn. C4: dễ. C5: không phải sửa.
- Bị loại vì cách xếp hạng vẫn sai, và gánh nặng dồn sang người phải đọc mọi tranh chấp.

### C. Giới hạn số finding mỗi lần review trả về, hoặc chỉ cho một vòng

- C1: mất. Giới hạn kiểu này bỏ finding theo số lượng chứ không theo nặng nhẹ. Finding `BLOCKING` B1 của
  lần 04:08 là một trong 58 finding.
- C2: khép lại được, nhưng do bị ép chứ không phải do hết lỗi. C3: không tốn. C4: dễ.
- Bị loại vì thua ở C1, tiêu chí quan trọng nhất.

### D. Không làm gì, chờ run trace cho thấy lỗ hổng

Thôi không review phần lời để tìm trạng thái hiếm gặp nữa, mà để `atk:tailor --feedback` tìm ra những gì
các lần chạy thật gặp phải.

- C1: yếu đi. Một lần duyệt nhầm người chỉ bị phát hiện khi đã xảy ra ở một team nào đó.
- C2: tốt. C3: không tốn. C4: dễ. C5: vòng `boundary` mất một nửa đối tượng cần xem.
- Cứ theo quán tính thì team sẽ chọn phương án này vì rẻ nhất. Nó bị loại vì năm loại hậu quả kia phải
  được chặn trước khi chạy, chứ không phải để xảy ra rồi mới đếm. Run trace vẫn có ích, và phương án A
  dùng làm bằng chứng như mô tả bên dưới.

## Cách tiếp cận được chọn

### `Reach`, và những gì thay đổi theo

Phạm vi áp dụng là finding về một quy tắc viết cho agent làm theo: `SKILL.md` và `references/` của một
skill, một file dùng chung, một prompt, file chỉ dẫn agent của một dự án, hay bất kỳ file Markdown nào
agent đọc như chỉ dẫn. Code, cấu hình, schema và test vẫn xếp hạng như hiện nay. Finding liên quan cả hai, vừa
chỉ dẫn vừa đoạn code chạy theo chỉ dẫn đó, thì xếp hạng như code.

- **`ordinary`.** Điều kiện kích hoạt là đầu vào hay trạng thái mà người dùng gặp trong công việc hằng
  ngày. Người dùng ở đây là người dùng của bên làm theo quy tắc: với file của kit là các team dùng kit,
  với file của dự án là team dự án hoặc người dùng cuối (Q6 trong `Answered` bên dưới). Với kit, đó là
  một cái tên phổ biến trong các team đang dùng, một kiểu dự án thường thấy, một lần chạy bắt đầu đúng
  theo `## Invocation` của skill, một harness được kit hỗ trợ. Finding phải nói rõ là trường hợp nào.
- **`edge`.** Phải có một tổ hợp bất thường thì mới gặp: hai người có tên chỉ khác nhau ở dấu, một hệ chữ
  team không dùng, một phiên kết thúc đúng lúc nửa đêm. Có bằng chứng thì finding chuyển sang
  `ordinary`: một run trace, một record, một issue hay một test cho thấy điều kiện kích hoạt đã từng xảy
  ra một lần. Không có giá trị thứ ba cho điều kiện kích hoạt đã thấy trong một lần chạy: đó là
  `ordinary`, vì mức nghiêm trọng cũng như nhau (Q1 trong `Answered` bên dưới).

Finding `edge` là `NIT`, trừ khi gây ra một trong năm hậu quả sau. Khi đó finding giữ đúng mức nghiêm
trọng mà hậu quả ấy đáng nhận:

1. quyết định của một vai trò được đưa ra, hoặc một trạng thái phê duyệt được đặt, mà không có người nắm
   quyền đó, theo quy tắc 2 và 3 của `shared/team-roles.md`;
2. thông tin bí mật hay dữ liệu cá nhân bị ghi ra, gửi đi hoặc hiển thị, theo quy tắc 9;
3. một hành động vượt quá ranh giới đồng ý trong `shared/finalize-steps.md`;
4. lịch sử, hoặc phần việc chưa commit của một người, bị mất hoặc bị ghi đè;
5. một contract công khai bị phá vỡ, theo `shared/spec-docs.md`.

Năm hậu quả này ghi cố định trong `review/SKILL.md`, là mức sàn của kit, giống như
`shared/project-overrides.md` ghi cố định những gì một override không bao giờ được bỏ. Dự án muốn thêm
hậu quả riêng thì ghi một quy tắc kèm mức nghiêm trọng vào review checklist của mình, theo
`shared/review-checklist.md`; reach không bao giờ hạ mức đó (Q2 trong `Answered` bên dưới).

`PLAUSIBLE` không đổi, vẫn giới hạn ở `SHOULD FIX`. Reach là nhãn thứ hai đặt cạnh, ghi ở dòng
`Raised by` của finding theo dạng `Reach: edge`. Finding `NIT` viết gọn trong một dòng bảng thì ghi nhãn
này ở cột cùng tên.

### Cách xử lý mặc định cho trạng thái chưa có quy tắc

Quy tắc 5 của `shared/team-roles.md` có thêm một đoạn:

> A state no rule of the skill covers is not filled by guessing what the rule would have said. The
> run says the case is not covered, asks the person running the skill where the answer is theirs to
> give, and otherwise names the person rule 3 gives it to and asks them, then goes on with the
> answer. Where that person is not in the session, the run records the case as an open question
> carrying their name, per rule 1, in its artifact or its closing message, and goes on with what
> does not depend on it; nothing reaches them past the consent line of `shared/finalize-steps.md`.
> A run that can do neither stops, and names the case in its closing message and on its trace's
> `end` line.

Với quy tắc mà một lần chạy `atk` làm theo, vòng `boundary` và bước 5 của `review/SKILL.md` bỏ ứng viên
về trạng thái chưa có quy tắc nếu cách mặc định này đã xử lý đúng (Q6 trong `Answered` bên dưới), tức là
hỏi thì an toàn và người được hỏi đúng là người có quyền trả lời. Lỗ hổng mà chính cách mặc định cũng xử
lý sai thì vẫn là finding: lần chạy không thể dừng, không xác định được ai có quyền trả lời, hoặc câu hỏi
sẽ làm lộ thông tin bí mật. Báo cáo ghi đã bỏ bao nhiêu ứng viên theo cách này, như vẫn đếm số ứng viên
bị bác.

### Dòng `Fix` của một finding

`report-format.md` cho phép `Fix` thuộc một trong ba dạng, tên dạng ghi ở đầu dòng:

- **Correct:** có câu nói sai, và câu đó được viết lại.
- **Leave to the default:** có câu tự đoán xem quy tắc lẽ ra sẽ nói gì để lấp một trạng thái chưa có quy
  tắc, trong khi cách mặc định của quy tắc 5 đã trả lời đúng trạng thái đó. Câu ấy bị bỏ đi, hoặc không
  thêm vào. Trạng thái chỉ đơn thuần chưa có quy tắc mà cách mặc định xử lý đúng thì hoàn toàn không
  phải finding. Câu vừa sai vừa là lời đoán kiểu đó thì xét dạng này trước **Correct** (Q8 trong
  `Answered` bên dưới). Dạng này chỉ áp dụng cho quy tắc mà một lần chạy `atk` làm theo (Q6).
- **Add a rule:** dùng khi cách mặc định sẽ trả lời sai trong một trường hợp thường gặp, hoặc trong bất
  kỳ trường hợp nào gây ra một trong năm hậu quả. Cũng dùng khi file chỉ dẫn agent không thuộc phạm vi
  của quy tắc 5 và trạng thái đó cần một câu trả lời mà file chưa có (Q7 trong `Answered` bên dưới).
  Finding phải nêu trong một dòng những trạng thái mà chính quy tắc mới sẽ mở ra, để người sửa cân nhắc.

### Cách sửa hẹp nhất

Áp dụng cho dòng `SHOULD FIX` và đoạn văn ngay dưới nó trong `shared/review-fix-loop.md`, và cho bước 3
của `atk:fix`:

- Với quy tắc mà agent làm theo, lấy dạng đầu tiên trong ba dạng xóa được finding: sửa câu sai, rồi mới
  tới để cho cách mặc định, sau cùng mới thêm quy tắc. Riêng câu sai do đoán một trạng thái mà cách mặc
  định đã trả lời thì bỏ đi chứ không viết lại (Q8). Gợi ý sửa chỉ là gợi ý. Người sửa chọn dạng khác
  thì nói rõ dạng nào và vì sao.
- Bản sửa có thêm quy tắc thì phải nêu và cân nhắc những trạng thái quy tắc đó mở ra trước khi đưa vào.
- Bản sửa làm dài thêm một file mà lần chạy nào cũng đọc, tức `shared/team-roles.md`,
  `shared/run-trace.md` hay `shared/artifact-paths.md`, thì ghi kích thước trước và sau vào record.

Mục 5 trong mẫu báo cáo sửa lỗi có thêm một dòng: mỗi finding đã sửa theo dạng nào.

### Mô hình dữ liệu và migration

`N/A`. Không có dữ liệu lưu trữ.

### Contract API

`N/A`. Không cờ nào hay `argument-hint` nào thay đổi. Báo cáo review có thêm nhãn `Reach` và một dạng
`Fix`. Đọc báo cáo cũ sẽ không thấy hai mục này, và khi đó hiểu là "chưa đánh giá".

### Lỗi và trường hợp biên

- Reviewer không đánh giá được reach của một finding thì coi là `ordinary`. Nhầm thành `ordinary` chỉ tốn
  thêm một `SHOULD FIX`, còn nhầm thành `edge` thì để lọt một lỗi ra ngoài ở mức `NIT`.
- Finding vừa là `edge` vừa là `PLAUSIBLE` thì là `NIT`, và ghi cả hai nhãn.
- Quy tắc trong convention của dự án đã ghi sẵn mức nghiêm trọng thì giữ mức đó, theo
  `review/SKILL.md:211-212`. Reach không hạ mức của quy tắc do team đã viết ra.
- Finding về code: không có reach, vì nằm ngoài phạm vi.

### Tương thích ngược

Báo cáo viết trước thay đổi này không có `Reach`. Review lần hai trên cùng đối tượng vẫn dùng lại ID của
finding trước như cũ, rồi gắn thêm reach. Theo quy tắc đánh số lại ở `report-format.md:72`, finding bị hạ
từ `S` xuống `N` giữ ID cũ trong tiêu đề, `(was S3)`.

### Phát hành

Gói trong một pull request: các file của review, vòng lặp, `atk:fix`, quy tắc 5, và tài liệu liên quan ở
cả hai ngôn ngữ. Lần review tiếp theo cho một thay đổi của kit sẽ áp dụng ngay. Kết quả được đánh giá qua
hai lần review kế tiếp có sửa skill, dựa trên số finding ở từng mức và số finding `SHOULD FIX` mà mỗi
vòng sửa sinh thêm.

### Rollback

Revert pull request. Không có gì phụ thuộc vào nhãn này.

### Khả năng quan sát

Mục `## Rounds` của báo cáo review đếm finding theo reach, và đếm cả số ứng viên bị bỏ vì cách mặc định
đã xử lý. Record của lần sửa ghi mỗi finding đã sửa theo dạng nào. Có đủ những thông tin đó, lần review
sau sẽ biết vòng lặp sửa đã khép lại ra sao. Run trace không thay đổi.

### Ảnh hưởng tới bảo mật và quyền truy cập

Không nới rộng gì. Hậu quả số 2 và 3 bảo đảm thông tin bí mật và sự đồng ý luôn được xét ở đúng mức
nghiêm trọng, dù hay gặp hay hiếm gặp.

### Kỳ vọng về hiệu năng

Quy tắc 5 dài thêm khoảng 400 byte, lần chạy nào cũng phải đọc. Đổi lại, review quy tắc cho agent sẽ trả
về ít finding `SHOULD FIX` hơn, và vòng lặp sửa các quy tắc đó sẽ thêm ít dòng hơn sau mỗi vòng. Cả hai
điều này đều chưa đo.

### Các file phải sửa khi triển khai

- `plugins/atk/shared/team-roles.md`: quy tắc 5, cách xử lý mặc định.
- `plugins/atk/skills/review/SKILL.md`: bước 5, các ứng viên bị bỏ; bước 6, reach đặt cạnh bảng mức
  nghiêm trọng và năm hậu quả không được hạ mức, ghi cố định ở đó (Q2).
- `plugins/atk/skills/review/references/review-rounds.md`: vòng `boundary` và các con số trong mục
  `## Rounds` của báo cáo.
- `plugins/atk/skills/review/references/report-format.md`: `Reach` ở dòng `Raised by`, ba dạng `Fix`, và
  dạng một dòng của `NIT`.
- `plugins/atk/shared/review-fix-loop.md`: dòng `SHOULD FIX` và đoạn về cách sửa hẹp nhất.
- `plugins/atk/skills/fix/SKILL.md`: bước 3, và câu ở bước 6 yêu cầu bản sửa trong vòng lặp cũng phải
  theo bước 3.
- `plugins/atk/skills/fix/references/report-template.md`: mục 5, dạng sửa của từng finding.
- `docs/skills-overview.md`, `docs/codebase-summary.md` và bản `docs/vi/` tương ứng, ở những chỗ mô tả
  mức nghiêm trọng trong review hoặc quy tắc 5.

## Câu hỏi mở

Không còn câu nào.

### Answered

| Câu hỏi | Câu trả lời | Người trả lời | Ngày | Người chuyển lời |
|---|---|---|---|---|
| Q1. Hai giá trị reach, `ordinary` và `edge`, đã đủ chưa, hay cần giá trị thứ ba cho điều kiện kích hoạt đã thấy trong trace? | "ok, đồng ý", tức đồng ý với đề xuất nêu trong phiên: không cần giá trị thứ ba, vì có bằng chứng thì finding đã chuyển sang `ordinary` rồi | Lam Ngoc Khuong | 2026-10-21 | |
| Q2. Năm hậu quả không được hạ mức nên đặt trong `shared/review-checklist.md` để dự án thêm được hậu quả riêng, hay ghi cố định trong `review/SKILL.md`? | "ok, đồng ý", tức đồng ý với đề xuất nêu trong phiên: ghi cố định trong `review/SKILL.md`, làm mức sàn của kit; dự án thêm hậu quả riêng bằng một quy tắc kèm mức nghiêm trọng trong review checklist của mình | Lam Ngoc Khuong | 2026-10-21 | |
| Q3. S1 của lần review đầu tiên cho phần triển khai: "Leave to the default" có cùng điều kiện với ứng viên bị bỏ. Vậy dạng này dùng cho trường hợp nào? | "Định nghĩa lại", chọn theo đề xuất: dạng này dùng cho câu tự đoán một trạng thái mà cách mặc định đã trả lời, và cách sửa là bỏ câu đó hoặc không thêm vào; trạng thái chỉ đơn thuần chưa có quy tắc thì bỏ qua, không báo cáo | Lam Ngoc Khuong | 2026-10-21 | |
| Q4. S2 của cùng lần review: khi quy tắc 3 giao câu trả lời cho một vai trò khác, cách mặc định của quy tắc 5 có nên hỏi người đang chạy skill không? | "Thêm điều kiện", chọn theo đề xuất: chỉ hỏi người đang chạy skill khi họ có quyền trả lời, nếu không thì hỏi người được quy tắc 3 giao | Lam Ngoc Khuong | 2026-10-21 | |
| Q5. S1 của lần review PR #141: người được quy tắc 3 chỉ ra không có mặt trong phiên thì cách mặc định làm gì? | Chọn theo đề xuất của review: ghi một câu hỏi mở kèm tên người đó, làm tiếp những gì không phụ thuộc vào câu trả lời, không gửi gì vượt quá ranh giới đồng ý; chỉ dừng khi cả hai đều không làm được | Lam Ngoc Khuong | 2026-10-21 | |
| Q6. S2 của cùng lần review: cách mặc định, cùng việc bỏ ứng viên và dạng sửa dựa vào nó, có áp dụng cho file chỉ dẫn agent của chính dự án không? | "Giới hạn default", chọn theo đề xuất: chỉ áp dụng cho quy tắc mà một lần chạy `atk` làm theo; với mọi file chỉ dẫn agent khác thì giữ ứng viên lại và xếp hạng theo reach, và `ordinary` tính theo người dùng của bên làm theo quy tắc đó | Lam Ngoc Khuong | 2026-10-21 | |
| Q7. S3 của cùng lần review: finding `edge` được giữ lại vì gây ra một trong năm hậu quả thì sửa theo dạng nào? | Chọn theo đề xuất của review: **Add a rule**, và điều kiện của dạng này nay gồm cả mọi trường hợp gây ra một trong năm hậu quả. Ngoài ra, khi chọn "Mở rộng Add a rule" cho S18 của lần review bản sửa này, dạng này gồm thêm trạng thái trong file chỉ dẫn agent không thuộc phạm vi của quy tắc 5 mà cần một câu trả lời file chưa có | Lam Ngoc Khuong | 2026-10-21 | |
| Q8. S4 của cùng lần review: câu sai do đoán một trạng thái mà cách mặc định đã trả lời thì viết lại hay bỏ đi? | "Thêm ngoại lệ", chọn theo đề xuất: bỏ đi, nên riêng với câu đó **Leave to the default** xét trước **Correct**; ngoài ra thứ tự giữ nguyên | Lam Ngoc Khuong | 2026-10-21 | |

Q3 và Q4 được trả lời trong lúc triển khai design. Q3 làm thay đổi gạch đầu dòng `Leave to the default`
của `### The Fix of a finding`. Q4 làm thay đổi đoạn trích và đoạn ngay dưới nó trong
`### The default for a state no rule covers`, cùng với ADR.

Q5 tới Q8 được trả lời khi review pull request. Q5 làm thay đổi đoạn trích trong
`### The default for a state no rule covers`. Q6 làm thay đổi gạch đầu dòng `ordinary` của
`### Reach, and what it changes`, đoạn ngay dưới đoạn trích, và gạch đầu dòng `Leave to the default`. Trong
`### The Fix of a finding`, Q7 làm thay đổi gạch đầu dòng `Add a rule`. Q8 làm thay đổi gạch đầu dòng
`Leave to the default` ở cùng mục đó, và gạch đầu dòng đầu tiên của `### The narrowest fix`. Cả bốn câu
đều làm thay đổi ADR.

Q1 làm thay đổi `### Reach, and what it changes` (gạch đầu dòng `edge`). Q2 làm thay đổi cùng mục đó
(đoạn ngay sau năm hậu quả) và `### Files the implementation touches`.

ADR: `docs/adr/0008-review-weighs-reach-of-agent-rule-gaps.md`
