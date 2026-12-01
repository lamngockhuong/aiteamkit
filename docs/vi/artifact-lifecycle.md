# Vòng đời artifact

Mọi skill trong kit có ghi file đều ghi Markdown vào repo của bạn, trừ một ngoại lệ nói bên dưới;
`atk:help` không ghi gì ngoài run trace của nó, vì nó trả lời ngay trong phiên. Tuần đầu tiên dùng `atk`, đội nào cũng hỏi
hai câu: có phải commit hết không, và sau này có được xóa bớt không. Tài liệu này trả lời cả hai và
nói rõ mỗi lựa chọn mất gì, để đội tự quyết thay vì đoán.

Đường dẫn của từng artifact nằm ở [plugins/atk/shared/artifact-paths.md](../../plugins/atk/shared/artifact-paths.md), và khi
hai bên nói khác nhau thì file đó đúng. Ở đây chỉ bàn chuyện gì xảy ra với một file sau khi công
việc sinh ra nó đã merge.

## Ba câu hỏi xếp chỗ cho mọi artifact

Điều quyết định không phải tài liệu nói về cái gì, mà là nó có phải bản duy nhất hay không, và nó có
tự nhận là đang mô tả hiện tại hay không.

```mermaid
flowchart TB
    Q1{"Bản gốc có nằm ở chỗ khác,<br/>hoặc chạy lại skill<br/>là ra lại không?"}
    Q2{"Tên file có mang mã ticket,<br/>ngày, sprint hay số phiên bản không?"}
    D["Dẫn xuất<br/><small>docs/derived/</small>"]
    R["Bản ghi<br/><small>docs/records/</small>"]
    F["Tham chiếu<br/><small>tầng đầu của docs/</small>"]

    Q1 -->|Có| D
    Q1 -->|Không| Q2
    Q2 -->|Có, nó mô tả một thời điểm| R
    Q2 -->|Không, nó mô tả hệ thống| F
```

## Ba nhóm

| Nhóm | Gồm những gì | Commit | Sửa về sau | Xóa về sau |
|------|--------------|--------|------------|------------|
| Tham chiếu | `docs/api/`, `docs/database/`, `docs/features/`, `docs/screens/`, `docs/qa/`, `docs/security/`, `docs/standards/` và `docs/conventions.md`, các tài liệu onboarding, `docs/runbooks/`, `.atk/profile.md`, `.atk/overrides/` | Có, trừ hình dạng `workspace`, nơi gốc dự án không thuộc repository nào nên không gì theo dõi chúng | Luôn luôn, sửa tại chỗ | Không. Đây là lời khẳng định duy nhất về việc hệ thống hôm nay làm gì, hoặc, khi `Contract: first`, đã được thống nhất sẽ làm gì |
| Bản ghi | mọi thứ dưới `docs/records/`, cộng `docs/adr/` | Có | Không. Cho nó nghỉ thay vì sửa. Thiết kế và ADR đi kèm được sửa tại chỗ cho tới khi `APPROVED`, và một kế hoạch đã `APPROVED` được sửa tại chỗ cho tới khi có phase bắt đầu. Record của một lần chạy test chỉ được đổi `status`, các ô `Ticket`, và phần che dữ liệu có ghi lại, không gì khác | Chỉ khi có người quyết cho từng file, không bao giờ bằng một luật quét |
| Dẫn xuất | mọi thứ dưới `docs/derived/` | Tùy đội, trừ progress log, run trace, trang document mode của `atk:catchup` trong `docs/derived/catchup/documents/`, snapshot việc tương tự của `atk:estimate` trong `docs/derived/estimate/`, báo cáo kiểm tra trước bàn giao của `atk:security` trong `docs/derived/security/delivery/`, và media của một lượt chạy trong `docs/derived/<skill>/<run-id>/media/`, sáu thứ không bao giờ được stage | Chạy lại skill | Được, thoải mái, trừ progress log chưa xong: xóa nó là mất phần việc đã loại trừ, và snapshot việc tương tự: xóa nó thì lần ước lượng sau phải đọc lại toàn bộ tracker một lượt, và khi tracker sập thì mất chỗ dựa; báo cáo kiểm tra trước bàn giao thì phải xóa trước khi bàn giao bằng cách copy hay nén thư mục |

## Ba file không thuộc nhóm nào

`atk:convention` có thể soạn `CONTRIBUTING.md`, template pull request và `CODEOWNERS`, và chỉ soạn
khi bạn chọn. Chúng không phải artifact của kit và không nhóm nào ở trên xếp chỗ cho chúng. Chúng là
file cộng tác của chính dự án bạn, giống như file cấu hình linter: code host đọc chúng, người chưa
từng cài `atk` vẫn bị chúng ràng buộc, và một trong ba file không phải Markdown.

Nói gọn thì thế này. **Luôn commit chúng.** Sửa bất cứ lúc nào đội quyết sửa, sửa tại chỗ, bằng tay
hoặc bằng một lượt chạy khác của skill đã soạn ra chúng. Xóa một file thì mất đúng phần việc host
thôi làm giúp: không có template thì reviewer chỉ còn nhìn diff, không có `CODEOWNERS` thì review
thôi tự động định tuyến.

## Một bản ghi nêu tên một lỗ hổng còn mở

Bản ghi bảo mật do `atk:security` viết là một bản ghi như mọi bản ghi khác, không bao giờ sửa sau khi
đã commit, với một khác biệt: chừng nào các phát hiện trong đó chưa được sửa, nó chỉ cho bất kỳ ai đọc
thấy hệ thống yếu ở đâu. Hãy commit nó ở nơi những người được phép biết đọc được và không ai khác đọc
được. Trong một repository mà khách hàng hoặc công chúng đọc được, điều đó có thể nghĩa là một
repository riêng tư hoặc tracker riêng tư của đội, và skill hỏi người duyệt trước khi commit chứ không
phải sau. Khi mọi phát hiện trong đó đã được sửa hoặc được chấp nhận, nó lại là một bản ghi bình
thường.

## Xóa mỗi nhóm thì mất gì

**Tham chiếu.** Mất câu trả lời cho "endpoint này hôm nay làm gì", và cả đội quay lại đọc mã nguồn
để biết. Đó đúng là chi phí mà tài liệu tham chiếu sinh ra để bỏ đi. Không có gì khác trong repo đưa
ra cùng lời khẳng định ấy, và cũng vì vậy một dòng cũ nằm trong nhóm này là sai chứ không chỉ là lỗi
thời.

**Bản ghi.** Mất câu trả lời cho "vì sao lại làm như thế này". Mã nguồn không mang theo điều đó, còn
tài liệu tham chiếu thì không có chỗ cho phương án đã thua. Câu hỏi quay lại dưới những hình thức
rất cụ thể: người mới đề xuất đúng cách làm mà một thiết kế cũ đã loại vì một lý do giờ không ai gọi
tên được; khách hàng hỏi bản 1.4.2 có những gì; bên kiểm toán hỏi biên bản sự cố và các hành động
khắc phục; người bàn giao đã đi sáu tháng trước và file bàn giao là thứ duy nhất còn lại; một nhánh
không ai nhớ đã mở đến từ một yêu cầu của khách, và chỉ bản đề xuất điều phối đã chạy nó mới cho
biết là yêu cầu nào.

**Dẫn xuất.** Không mất gì, trừ progress log, run trace, snapshot việc tương tự, báo cáo kiểm tra trước bàn giao và media của một lượt chạy nói ở dưới. Bản ghi triển khai và bản ghi chuyển giao
đều là bản sao của thứ nằm trên pull request, bản ghi phản hồi là bản sao của thứ đã gửi lên repo
của kit, bản tóm tắt của `atk:catchup` chạy lại là có, báo cáo review cũng vậy: chạy lại
`atk:review`, hoặc `atk:plan --review` nếu thứ được soát là một bản kế hoạch, hoặc `atk:qa --review`
nếu đó là một file test case; còn báo cáo lỗi thiết lập thì chạy lại `atk:onboard` trên kho mã ở
trạng thái lúc đó; triage report và run log của `atk:run-cases` thì đã được run record đứng trước
chúng trích dẫn và tóm tắt. Điều đó chỉ đúng khi đã có record theo sau: sau một lần chạy thử, trên
harness không có khả năng tự động hoá mà client của lần chạy cần, trình duyệt hay thiết bị, hoặc sau một lần chạy không viết record, triage
report là bản duy nhất ghi phạm vi đã thống nhất và run log là danh sách duy nhất những gì lần chạy
có thể đã để lại trên môi trường, nên giữ cả hai cho tới khi có người xử lý. Ảnh chụp trong thư mục
`evidence/` của lần chạy ấy chờ người khởi động lần chạy xác nhận, là bản duy nhất cho tới lúc đó,
và không bao giờ được commit khi còn chờ. Các lượt review ấy, khi chạy mà không kèm `--comment`, đều
không đăng gì lên pull request, nên tới khi chạy lại, báo cáo của nó là bản viết duy nhất: đó là lý
do nên giữ thư mục, không phải lý do để sợ xóa. Progress log mà `atk:fix`, `atk:verify`,
`atk:implement` và `atk:orchestrate` ghi dần trong lúc chạy là loại thứ chín, cùng các file kết quả
job mà `atk:orchestrate` giữ ở cùng đường dẫn trong worktree của từng job rồi chép về cạnh log của nó: xóa nó thì mất phần việc đã loại trừ, và lần chạy
sau làm lại từ đầu, còn với `atk:orchestrate` thì mất luôn ghi chép job nào của phần việc nào đã đi
tới đâu. Run trace mà mọi skill để lại trong `docs/derived/traces/<skill>/`, trừ
khi profile ghi `Run trace: off`, là loại thứ mười: không bao giờ được stage, mỗi skill chỉ bị cắt về hai mươi trace khi
`atk:tailor --feedback --runs` đề nghị và có người đồng ý, và chỉ được đọc để cải thiện skill, nên xóa một trace thì mất phần bằng chứng ấy và không ảnh
hưởng gì phía sau. Trang mà `atk:catchup` viết ở document mode, trong
`docs/derived/catchup/documents/`, là loại thứ mười một: một trang tạm được giữ ngoài git bằng file
ignore trong chính thư mục của nó, không bao giờ được đề nghị commit, và không lượt chạy nào sau đó
đọc, vì `atk:fix --findings` chỉ đi qua trang mà chính lời gọi `atk:catchup` của nó trả về trong cùng
phiên, nên xóa một trang chỉ tốn công chạy lại skill. Snapshot việc tương tự mà `atk:estimate` giữ trong
`docs/derived/estimate/`, mỗi tracker và dự án một file, là loại thứ mười hai: được giữ ngoài git bằng
file ignore trong chính thư mục của nó, không bao giờ được stage, và được lần chạy sau của
`atk:estimate` đọc để cập nhật từ những gì đã đổi và dùng thay tracker khi tracker sập, nên xóa nó
thì lần chạy ấy phải đọc lại toàn bộ tracker một lượt, và khi tracker sập thì mất chỗ dựa. Báo cáo
mà `atk:security --delivery` viết trong `docs/derived/security/delivery/`, cùng file chi tiết của
lượt quét lịch sử nằm cạnh, là loại thứ mười ba: được giữ ngoài git bằng file ignore trong chính thư
mục của nó, được xác nhận bằng `git check-ignore -q` trước khi ghi, và không lượt chạy nào sau đó
đọc, nên xóa nó thì phải hỏi lại chủ repo những câu đã trả lời; phải xóa nó trước khi bàn giao repo
bằng cách copy hay nén thư mục làm việc, vì bản copy sẽ mang nó theo. Thư mục media mà một lượt
chạy giữ trong `docs/derived/<skill>/<run-id>/media/`, gồm bản quay, output thô và các script đã
tạo ra chúng, là loại thứ mười bốn: được giữ ngoài git bằng file ignore trong chính thư mục của nó,
được xác nhận bằng `git check-ignore -q` trước khi ghi từng file, và không lượt chạy nào sau đó
đọc, nên xóa nó thì mất bản quay và các script QA dùng để chạy lại, còn những dòng báo cáo cần thì
đã được chép vào báo cáo khi lượt chạy kết thúc; giống báo cáo kiểm tra trước bàn giao, nó phải bị xóa
trước khi bàn giao repo bằng cách copy hay nén, vì output thô và bản quay trong đó chưa từng được che.
Có mười một
skill đọc một trong mười bốn loại: progress log, run log của `atk:run-cases`, báo cáo review, run
trace, và snapshot việc tương tự. Bốn skill ghi progress log, trước khi bắt đầu,
mỗi skill đọc progress log chưa xong mới nhất của mình và đề nghị chạy tiếp, nhưng hỏi người dùng
trước, khi branch hoặc commit khởi đầu của log không còn khớp. `atk:run-cases` đọc run log của lần
chạy trước trên cùng file test case, để đề nghị chạy tiếp những case lần đó đã hoãn và để nêu dữ
liệu đã tạo mà không có record theo sau; nếu lần đó có viết record thì record ghi đúng những thứ ấy,
nên người chạy tự nêu các case qua `--only`. Bốn skill còn lại đều đọc báo cáo review: lượt
`atk:review` thứ hai trên cùng một đối tượng đọc báo cáo mới nhất của đối tượng đó để giữ lại mã
định danh của các phát hiện, cùng với bản tóm tắt mới nhất mà một lượt chạy `--comment` trước đã
đăng trên cùng pull request, và khi không có cả hai thì đánh số lại từ 1 và nói rõ điều đó;
`atk:plan --review` đọc báo cáo mới nhất của cùng bản kế hoạch, cũng để giữ mã định danh, và để phân
biệt một kết quả tác giả đã thấy mà không sửa với một kết quả vừa mới sinh ra sau một tuần commit;
`atk:qa --review` đọc báo cáo mới nhất của cùng file test case, cũng để giữ mã định danh; còn
`atk:convention` đọc mục `Convention gaps` của báo cáo, đó là đường đi để một luật mà lượt review
muốn có tới được tài liệu ghi luật. `atk:fix`, một trong bốn skill đầu, còn đọc báo cáo review được
đưa cho nó dưới `--findings`, để cùng tác giả đi qua từng phát hiện. Còn
`atk:tailor --feedback --runs` đọc các run trace của một
skill để đếm những gì lặp lại giữa các lần chạy; nó không xóa trace nào trong lúc đọc, và chỉ sau đó
mới đề nghị xóa những trace cũ nhất vượt quá hai mươi. Xóa báo cáo ấy làm lượt review sau mất một bộ mã định danh, trừ
khi một lượt chạy `--comment` đã đăng chúng lên pull request, mất những khoảng trống quy ước đáng
lẽ được mang sang, và mất đầu vào của `atk:fix --findings` với một review chưa từng được đăng, chứ
không đứt mắt xích nào.

## Lịch sử git không phải đường lùi

Xóa một file khỏi cây làm việc rồi trông vào `git log` để lấy lại nghe thì an toàn nhưng không phải.
Muốn tìm lại, người ta phải biết là từng có một file như vậy và đoán đúng tên nó. Người mới vào
tháng trước tìm khắp cây thư mục, không thấy gì, và kết luận rằng chưa ai từng nghĩ tới câu hỏi đó.

ADR là chỗ dễ thấy nhất. Số ADR không bao giờ dùng lại, nên một khoảng trống trong dãy số là một
quyết định đã biến mất mà không để lại dòng nào nói nó từng quyết điều gì.

## Thư mục duy nhất được phép để ngoài git

`docs/derived/` là phần duy nhất của cây thư mục mà kit nói dự án có thể không đưa vào git. Một dòng
trong `.gitignore` là các bản sao thôi dồn lại. Không mắt xích nào trong chuỗi skill đứt, vì mọi bản
gốc vẫn nằm trên pull request hoặc chỉ cách một câu lệnh. Dự án có commit thư mục này thì vẫn để
progress log, run trace, các trang document mode của `atk:catchup`, các snapshot việc tương tự
của `atk:estimate`, các báo cáo kiểm tra trước bàn giao của `atk:security` và thư mục media của
một lượt chạy ở ngoài, vì mỗi log là trạng thái làm
việc của một người, mỗi trace là bản tường thuật một lượt chạy, mỗi trang là một bản giải thích tạm,
mỗi snapshot là bản chép tracker của riêng một cây làm việc mà đồng đội sẽ tưởng là mới nhất, mỗi
báo cáo là danh sách những gì sẽ lộ ra cho khách, mỗi thư mục media là output chưa ai che, và git
không bao giờ nhận cả sáu, dù dự án làm gì.

Đừng nối dòng đó sang `docs/records/`, vì hai lý do không liên quan gì tới dung lượng đĩa:

- **Một artifact không được commit thì không ai duyệt được.** Mỗi artifact mang một `status` và một
  người duyệt không phải tác giả. Một tài liệu yêu cầu đang ở `IN REVIEW` trên máy một người thì
  không phải đang được duyệt; không ai khác nhìn thấy nó.
- **Skill đọc bản ghi trong lúc công việc còn đang chạy.** `atk:qa` truy vết từng test case về tiêu
  chí nghiệm thu trong tài liệu yêu cầu, `atk:breakdown` đọc thiết kế, còn `atk:review` đối chiếu
  thay đổi với cả hai. Một luật giấu cả thư mục thì không phân biệt được tài liệu của sprint này với
  tài liệu ba năm trước.

## Cho một bản ghi nghỉ mà không xóa nó

Một bản ghi đã có bản thay thế thì giữ nguyên nội dung và nhận `status: SUPERSEDED`, kèm liên kết
tới bản mới và liên kết ngược lại. Nội dung vẫn đúng về thời điểm mà nó mô tả; chỉ có lời tự nhận là
hiện hành bị rút lại. Hai file cùng đọc như đang hiện hành là thất bại mà cách này ngăn, và nó tốn
đúng hai liên kết.

Dùng cách này mỗi khi một thiết kế thứ hai phủ lên phần mà thiết kế đầu đã phủ, hoặc một tài liệu
yêu cầu được viết lại sau khi phạm vi được thương lượng lại. Đây là câu trả lời cho "file này cũ
rồi", và nó tốt hơn xóa vì nó còn sống sót được câu hỏi "chuyện này từng được cân nhắc chưa".

## Ba chính sách một đội có thể chọn

| Chính sách | Dành cho | Đánh đổi gì |
|------------|----------|-------------|
| Commit hết | Mặc định. Đội có khách hàng, có kiểm toán, có người ra vào, hoặc bất kỳ ai sẽ đọc repo mà không có mặt trong cuộc trò chuyện sinh ra nó | Không mất gì, đổi lại cây docs lớn hơn |
| Commit hết trừ `docs/derived/` | Đội có lịch sử review và triển khai vốn đã nằm trên pull request và không muốn thêm một bản sao trong repo | Các bản sao tại chỗ. Muốn đọc thì mở pull request |
| Dọn bản ghi theo từng trường hợp | Repo đủ già để có những bản ghi chết thật, ví dụ thiết kế cho một module không còn tồn tại | Cần người quyết cho từng file. Đây không phải việc chạy theo lịch |

Cái thứ ba là một quyết định chứ không phải chính sách tự động hóa được. Một luật xóa mọi bản ghi
quá một năm tuổi thì không phân biệt được một thiết kế đã chết với biên bản sự cố giải thích vì sao
có một cảnh báo. Nếu một thư mục đã phình tới mức khó chịu, hãy sắp nó theo năm trước khi sắp nó
vào sọt rác.

## Điều này không thay đổi cái gì

Dự án nào đang giữ các tài liệu này ở chỗ khác thì cứ giữ nguyên ở đó. Bố cục trên là mặc định của
kit cho một cây thư mục trống, không phải một cuộc di chuyển phải làm với dự án đã ghi vào
`docs/design/` suốt một năm. Chẻ đôi một thư mục còn tệ hơn cả hai bố cục, và `atk` đọc bố cục của
chính dự án trước.
