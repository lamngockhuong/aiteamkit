# Vòng đời một skill

Tài liệu này mô tả một skill chạy thế nào, từ lúc được gọi đến lúc bàn giao công việc, và khi nào nó
cần đến skill khác thay vì tự làm tiếp.

Đọc kèm: [project-flow.md](./project-flow.md) về giai đoạn của từng skill và người chấp nhận
artifact, [skill-chain.md](./skill-chain.md) về đầu vào và đầu ra của từng skill,
[../skills-overview.md](../skills-overview.md) về chuyện khi nào nên dùng và khi nào không.

## Một skill gồm những gì

Mỗi skill là một file `SKILL.md`, các mục luôn theo cùng thứ tự. Đọc quen một skill là biết phải tìm
ở đâu trong skill khác.

| Mục | Trả lời câu hỏi |
|-----|---------|
| Front matter | Tên skill, phần mô tả để harness chọn skill, và các cờ |
| Đoạn mở đầu | Skill này dùng để làm gì, trong một đoạn |
| Scope | Làm những gì, và chủ động không làm những gì |
| Roles | Ai viết, ai duyệt, bế tắc thì chuyển lên cho ai |
| Invocation | Mọi cách gọi, và cần có sẵn những gì thì mới chạy |
| Workflow | Sơ đồ một dòng, rồi đến các bước đánh số |
| Output | Artifact, nơi lưu, và nội dung bắt buộc |
| Ticket | Đề nghị đưa gì lên tracker, và không bao giờ làm gì với ticket |
| Definition of done | Checklist để người review đối chiếu với lần chạy |

Phần chi tiết dài nằm trong `plugins/atk/skills/<name>/references/*.md`, bước nào cần thì mới mở.
Quy tắc dùng chung với skill khác nằm trong `plugins/atk/shared/*.md` và chỉ mở khi được dẫn tới.
Ngoài ra không nạp thêm gì: chỉ có nội dung `SKILL.md` lúc gọi skill, một file reference khi đến
bước cần nó, và `.atk/profile.md` một lần mỗi lần chạy, với những skill cần thông tin dự án.

## Diễn biến một lần chạy

```mermaid
flowchart TD
    S0["Điều kiện đầu vào<br/><small>có profile, không thì dừng</small>"] --> S1["Gate<br/><small>có được làm tiếp không</small>"]
    S1 --> S2["Phần việc chính"]
    S2 --> S3["Kiểm chứng<br/><small>bằng chứng, không phải lời khẳng định</small>"]
    S3 --> S4["Artifact<br/><small>viết cho người vắng mặt</small>"]
    S4 --> S5["Bàn giao<br/><small>ticket và bước nào phải xin phép</small>"]
```

Không phải skill nào cũng có đủ năm chặng. Biết skill bỏ qua chặng nào cũng hữu ích như biết nó chạy
chặng nào.

**Điều kiện đầu vào.** Skill nào chạy lệnh của dự án thì đọc `.atk/profile.md` trước, không có thì
dừng, vì một lệnh test đoán bừa mà lại thoát với mã 0 là loại bằng chứng tệ nhất. Skill nào làm từ
một tin nhắn chat thì không bao giờ đòi profile, và chỉ đọc hai chỗ trong đó. Một là dòng
`Run trace`, quyết định lần chạy có để lại trace hay không. Hai là cột Name và Host identifier của
mục Team, để lấy tên người ghi vào các dòng `gate` của trace. Trong nhóm này có ba skill tạo agent
chỉ đọc là `catchup`, `onboard` và `design-doc --challenge`. Ba skill đó đọc thêm chỗ thứ ba, là
dòng `Reading agent model` hoặc `Review agent model` trong mục Team, tùy loại agent. Skill nào thuộc
nhóm nào thì xem `plugins/atk/shared/project-profile.md`.

**Gate.** Phần lớn skill kiểm tra một điều gì đó trước khi bắt tay vào làm. `atk:implement` chấm
điểm xem việc này cần được thống nhất đến mức nào. `atk:fix` chứng minh nguyên nhân, rồi xem hành vi
hiện tại có phải là quyết định đã được ghi lại hay không. `atk:verify` kiểm tra lần chạy có đang trỏ
vào môi trường local không. Khi gate chặn lại, lần chạy dừng và đặt một câu hỏi, có ghi tên người
phải trả lời.

**Phần việc chính.** Soạn tài liệu, viết code, review, hoặc chạy thử một hệ thống đang hoạt động,
theo quy ước và lệnh có sẵn của dự án chứ không tự nghĩ ra.

**Kiểm chứng.** Mức bằng chứng tùy theo skill: skill viết code thì chạy bộ test của từng tầng,
`atk:qa` thì kiểm tra truy vết, còn tài liệu thì đọc lại nguồn đã dẫn. Với ba skill sửa code, một
lần chạy chứng minh được gì và không chứng minh được gì ghi ở
`plugins/atk/shared/layer-verification.md`.

**Artifact.** Một file Markdown đặt theo đường dẫn trong `plugins/atk/shared/artifact-paths.md`, mở
đầu bằng front matter ghi người phụ trách, người duyệt và trạng thái phê duyệt. Nội dung viết cho
người không có mặt trong cuộc trao đổi. Chỉ `atk:help` là không có artifact, vì ai cần câu trả lời
của nó thì đều đang có mặt.

**Bàn giao.** Skill đề nghị đưa artifact lên tracker, và không bao giờ đăng khi chưa cho người dùng
xem. Với thay đổi code, ranh giới nằm ở `plugins/atk/shared/finalize-steps.md`: mọi việc cho đến
commit đều ở trên máy, còn mọi việc sau commit thì lần nào cũng phải hỏi.

## Skill này gọi đến skill khác như thế nào

Trong hai mươi lăm file `SKILL.md`, tên của một skill khác được nhắc đến hai trăm sáu mươi tám lượt,
tạo thành một trăm hai mươi bảy cặp có thứ tự. Con số này đếm mọi `atk:<name>`, trừ tên của chính
skill trong file đó và trừ agent `atk:read-only-reviewer`. Nghe thì như một đồ thị dày đặc, nhưng
không phải: phần lớn chỉ để vạch ranh giới chứ không phải lời gọi. Quan hệ giữa hai skill có năm
loại, và chỉ bốn loại đầu diễn ra trong lúc chạy.

| Loại | Công việc đi đâu | Gặp ở |
|------|------------------|-------------|
| Gọi rồi làm tiếp | Skill kia chạy, trả kết quả, skill này làm tiếp | `implement` gọi `plan`, `implement` và `fix` gọi `review`, `fix` gọi `catchup` khi có `--findings`, `implement` gọi `spec`, `orchestrate` gọi mọi skill mà nó chạy thành job, và mọi skill làm xong việc gọi `git` |
| Dừng và giao lại | Skill này không sửa gì thêm; công việc chuyển sang skill kia | `implement` sang `design-doc`, `implement` sang `fix`, `plan` sang `design-doc`, `run-cases` sang `qa --record` khi harness không điều khiển tự động được client của lần chạy, dù là trình duyệt hay thiết bị |
| Hỏi và chờ đồng ý | Có thể không chạy, và record ghi rõ câu trả lời | `implement` và `fix` hỏi có chạy `verify` không |
| Gửi ngược một finding | Skill này làm tiếp; ghi nhận finding là việc của skill kia | `review` gửi cho `convention`, `verify` gửi cho `qa` |
| Viết file cho skill khác đọc | Không có lời gọi nào; giao ước giữa hai skill nằm trong một file | `init` cho mọi skill sửa code, `tailor` cho mọi skill, mọi skill cho `tailor` qua run trace, `convention` cho `implement` và `review`, `spec` cho `design-doc` và `qa`, `qa` cho `fix` và `release` qua record lần chạy, `run-cases` cho `qa --bug` và `--retest` qua record lần chạy mà nó viết |

```mermaid
flowchart TD
    IMP["atk:implement"]
    PLN["atk:plan"]
    DSG["atk:design-doc"]
    REV["atk:review"]
    VER["atk:verify"]
    FIX["atk:fix"]
    QA["atk:qa"]
    CNV["atk:convention"]
    SPC["atk:spec"]
    GIT["atk:git"]

    IMP -->|"gọi: việc cỡ vừa"| PLN
    IMP -->|"gọi: rồi sửa finding mức chặn"| REV
    FIX -->|"gọi: rồi sửa finding mức chặn"| REV
    IMP -->|"dừng: schema, contract, kiến trúc"| DSG
    IMP -->|"dừng: đầu vào là một lỗi"| FIX
    PLN -->|"dừng: cần so sánh các phương án"| DSG
    IMP -->|"gọi: contract đã đổi"| SPC
    IMP -->|"gọi: việc đã xong"| GIT
    IMP -.->|"hỏi: phải được đồng ý"| VER
    FIX -.->|"hỏi: phải được đồng ý"| VER
    REV -.->|"gửi lại chỗ thiếu quy ước"| CNV
    VER -.->|"gửi lại case chưa được test"| QA
```

Hai vòng nét liền là hai vòng mà team gặp hằng ngày. Vòng thứ nhất: `implement` và `fix` đều gọi
`review` trên chính kết quả của mình, nhiều nhất hai vòng, rồi chuyển lên cho một người có tên cụ
thể. Sửa hai vòng mà finding vẫn còn thì thường đó là vấn đề thiết kế đang bị vá tạm. Phần sửa ở
vòng hai được review thêm một lần nữa, và sau lần đọc đó thì không sửa gì thêm. Vòng thứ hai:
`implement` dừng ở gate dành cho việc lớn. Việc nào đụng đến schema, contract công khai, module dùng
chung hoặc nhiều hơn một service thì không được sửa file nào cho đến khi có người duyệt cách làm.

Mũi tên vào `atk:spec` chỉ vẽ từ `implement` cho sơ đồ dễ đọc. `fix` và `verify` cũng có nghĩa vụ y
như vậy, qua cùng bước đầu tiên trong `plugins/atk/shared/finalize-steps.md`. Trong ba skill này,
skill nào làm đổi một endpoint, response, mã lỗi, cột hay enum thì phải cập nhật luôn tài liệu tham
chiếu và bảo đảm tài liệu vẫn đúng.

## Nhắc tên không phải là gọi

Phần lớn những chỗ nhắc tên skill khác nằm trong mục `## Scope`, ở phần "does NOT handle". Chúng cho
người đọc biết việc mà skill này không nhận thì thuộc về skill nào, và không có lời gọi nào ở đó.
`atk:intake` nhắc `atk:estimate` nghĩa là ước lượng không phải việc của intake, chứ không phải
intake sẽ đi ước lượng.

Ranh giới rõ nhất là giữa `atk:fix` và `atk:incident`, và đây là chuyện thứ tự chứ không phải lời
gọi. Khi người dùng còn đang bị ảnh hưởng thì việc thuộc về `atk:incident`. Khi dịch vụ đã ổn định
và dòng thời gian không còn cần người trực ghi nữa thì `atk:fix` mới nhận phần code. Đường quay lại
chu trình này được vẽ trong `project-flow.md`.

Các chỗ nhắc này luôn nêu tên một skill `atk:` hoặc ghi "ngoài phạm vi kit". Team chỉ cài atk vẫn
phải biết đi tiếp thế nào, nên kit không bao giờ trỏ sang lệnh của kit khác: đó là ngõ cụt mà chỉ
khi làm theo mới phát hiện ra.

## Skill dùng gì ở ngoài kit

Khi kiểm chứng đã đạt và trước khi có người review, ba skill sửa code giao thay đổi cho chức năng
dọn code có sẵn của agent đang chạy skill. `atk:review` thì dùng khả năng chạy nhiều agent song song
để đọc một diff lớn nhiều lần độc lập. Cả hai chỉ giúp làm tốt hơn phần việc vốn thuộc về skill,
không bao giờ là điều kiện bắt buộc. Harness nào không có cả hai thì skill tự làm phần đó, và
artifact ghi rõ đã làm theo cách nào.

Quy tắc và ranh giới nằm ở `plugins/atk/shared/host-capabilities.md`. Khi dọn code thì tìm những gì,
xem `plugins/atk/shared/tidy-pass.md`.

## Tự đọc một skill

Mở `plugins/atk/skills/<name>/SKILL.md` và đọc ba phần theo thứ tự sau: sơ đồ một dòng ở đầu mục
`## Workflow`, tóm gọn cả skill; các bước đánh số ngay bên dưới; và `## Definition of done`, tức
những gì có thể đem ra đối chiếu sau khi skill chạy xong. Các file trong `references/` là chi tiết
của từng bước, chỉ nên mở khi đang cần xem đúng bước đó.
