# Luồng dự án

Tài liệu này xếp 25 skill vào vòng đời dự án của một team: skill nào thuộc giai đoạn nào, ai viết
artifact, và ai phải chấp nhận artifact đó thì giai đoạn sau mới bắt đầu.

Đọc kèm: [skill-chain.md](./skill-chain.md) về đầu vào và đầu ra của từng skill,
[skill-lifecycle.md](./skill-lifecycle.md) về cách một skill chạy và lúc nào nó cần đến skill khác,
[../skills-overview.md](../skills-overview.md) về chuyện khi nào nên và không nên dùng một skill.

Tên vai trò lấy từ `plugins/atk/shared/team-roles.md`: PM, BrSE/BA, TL, Dev, QA, SRE và Stakeholder.
Team nhỏ thì một người kiêm vài vai. Vẫn phải gọi tên từng vai vì người viết và người duyệt một
artifact luôn là hai mục riêng, kể cả khi cả hai mục cùng ghi tên một người.

## Tổng quan các giai đoạn

```mermaid
flowchart TD
    P0["0. Thiết lập<br/><small>một lần cho mỗi dự án</small>"] --> P1["1. Yêu cầu"]
    P1 --> P2["2. Ước lượng"]
    P2 --> P3["3. Thiết kế"]
    P3 --> P4["4. Chia việc và xếp thứ tự"]
    P4 --> P5["5. Viết code"]
    P5 --> P6["6. Kiểm thử"]
    P6 --> P7["7. Phát hành"]
    P7 --> P8["8. Vận hành và rút kinh nghiệm"]
    P8 -.-> NC["Chu kỳ sau<br/><small>quay lại từ 1. Yêu cầu</small>"]
```

## Chi tiết từng giai đoạn

Mỗi hình thoi là chỗ một người chấp nhận hoặc trả lại artifact, không bao giờ là skill tự quyết.
Artifact bị trả lại thì về tay người viết, nên giai đoạn nào cũng có một vòng lặp.

```mermaid
flowchart TD
    subgraph S0["0. Thiết lập"]
        I0["atk:init<br/><small>Dev hoặc TL soạn</small>"] --> I1[".atk/profile.md ở DRAFT<br/><small>được commit, trừ khi thư mục gốc dự án không thuộc repo nào</small>"]
        I1 --> IA{"TL duyệt<br/>profile"}
        IA -->|Yêu cầu sửa| I0
        IA -->|Đã duyệt| IP["Profile APPROVED"]
        I1 --> I2["atk:tailor<br/><small>không bắt buộc, do TL hoặc vai trò phụ trách làm</small>"]
        I2 --> I3["Đã commit .atk/overrides/&lt;skill&gt;.md"]
        I3 --> IB{"Người duyệt<br/>của override duyệt"}
        IB -->|Yêu cầu sửa| I2
        IB -->|Đã duyệt| IO["Override APPROVED,<br/>có hiệu lực từ lần chạy sau"]
    end

    subgraph S1["1. Yêu cầu"]
        R0["atk:intake<br/><small>BrSE/BA soạn</small>"] --> R1{"Stakeholder<br/>chấp nhận phạm vi"}
        R1 -->|Còn câu hỏi mở chưa trả lời| R0
        R1 -->|Đã chấp nhận| R2["atk:catchup<br/><small>cho người vào sau</small>"]
    end

    subgraph S2["2. Ước lượng"]
        E0["atk:estimate<br/><small>Dev hoặc TL ước lượng point và giờ</small>"] --> E1{"PM lên kế hoạch sprint<br/>theo ước lượng và nhân lực"}
        E1 -->|Phạm vi quá lớn| R0
        E1 -->|Đã chốt| E2["Backlog của sprint"]
    end

    subgraph S3["3. Thiết kế"]
        D0{"Có đụng schema, contract công khai,<br/>module dùng chung hay hai service?"}
        D0 -->|Không| N0["Sang thẳng giai đoạn 4"]
        D0 -->|Có| D1["atk:design-doc<br/><small>TL hoặc Dev soạn, kèm ADR</small>"]
        D1 --> D2{"TL duyệt"}
        D2 -->|Yêu cầu sửa| D1
        D3["atk:spec<br/><small>phần này đang làm gì, hoặc đã thống nhất sẽ làm gì</small>"]
    end

    subgraph S4["4. Chia việc và xếp thứ tự"]
        B0{"Nhiều người<br/>cùng làm?"}
        B0 -->|Có| B1["atk:breakdown<br/><small>người phụ trách, luồng song song, phụ thuộc</small>"]
        B0 -->|Không| B2["atk:plan<br/><small>các phase và bước cho một người</small>"]
        B1 --> B2
        C0["atk:convention<br/><small>viết một lần, đồng bộ lại khi code đã khác</small>"]
    end

    subgraph S5["5. Viết code"]
        M0["atk:implement<br/><small>Dev</small>"] --> MV["atk:verify<br/><small>Dev chạy thử hệ thống thật trước khi review</small>"]
        MV -->|Còn lỗi| M0
        MV -->|Chạy đúng| MG["atk:git<br/><small>commit, push, pull request</small>"]
        MG --> M1["atk:review<br/><small>người review không bao giờ là tác giả</small>"]
        M1 -->|Có finding mức chặn| M0
        M1 -->|Đã duyệt| M2["Đã merge<br/><small>atk:git, khi có người yêu cầu đúng số PR</small>"]
    end

    subgraph S6["6. Kiểm thử"]
        V0["atk:qa<br/><small>QA Lead viết master test plan một lần, QA viết test plan và test case cho từng tính năng</small>"] --> V1["Tester chạy các case<br/><small>ghi kết quả bằng atk:qa --record</small>"]
        V0 --> VR["atk:run-cases<br/><small>agent chạy các case tự động được trên DEV hoặc staging</small>"]
        V1 --> V2{"QA xác nhận"}
        VR --> V2
        VR -->|MANUAL, BLOCKED, bị hoãn| V1
        V2 -->|Còn lỗi| F0["atk:fix"]
        F0 --> V1
    end

    subgraph S7["7. Phát hành"]
        L0["atk:release<br/><small>ghi chú, checklist, cách rollback</small>"] --> L1{"Stakeholder hoặc PM<br/>quyết định go"}
        L1 -->|Chưa| L0
        L1 -->|Go| L2["SRE deploy"]
    end

    subgraph S8["8. Vận hành và rút kinh nghiệm"]
        O0["atk:incident<br/><small>khi production gặp sự cố</small>"]
        O1["atk:retro<br/><small>cuối sprint hoặc cuối giai đoạn</small>"]
    end

    I1 --> R0
    R2 --> E0
    E2 --> D0
    N0 --> B0
    D2 -->|Đã duyệt| B0
    C0 --> M0
    B2 --> M0
    D0 -->|Có| D3
    M2 -.->|Contract thay đổi| D3
    D1 -.->|Contract: first, spec --from| D3
    M2 --> V0
    V2 -->|Đạt| L0
    SC["atk:security<br/><small>nằm ngoài chu trình</small>"] -.->|Tùy chọn, trước khi phát hành:<br/>checklist đọc record của skill này| L0
    L2 -.->|Tùy chọn, sau khi deploy| SC
    L2 --> O0
    L2 --> O1
    O1 -.->|Hành động rút ra đưa vào chu kỳ sau| R0
```

## Tra cứu theo giai đoạn

| Giai đoạn | Skill | Người viết | Người chấp nhận | Trạng thái artifact tại gate |
|-----|-------|------------|-----------------|------------------------------------|
| Mọi giai đoạn, một hoặc nhiều phần việc | `atk:orchestrate` | Dev hoặc TL, ai chạy thì người đó viết | TL, trên từng bản đề xuất; artifact của mỗi job vẫn có người duyệt riêng | `DRAFT` sang `APPROVED`, mỗi lần duyệt một record |
| 0. Thiết lập | `atk:init` | Dev hoặc TL, cùng PM ở phần tracker và phần team | TL duyệt thì profile mới hết là bản nháp; trong lúc chờ, các skill cần profile vẫn chạy được | `DRAFT` sang `APPROVED`, commit ngay từ `DRAFT`, trừ khi dự án dạng `workspace` không có repo nào để commit vào |
| 0. Thiết lập | `atk:tailor` | TL, hoặc người phụ trách kết quả của skill đó | Vai trò phụ trách kết quả của skill được tùy biến | `IN REVIEW` sang `APPROVED` |
| 1. Yêu cầu | `atk:intake` | BrSE/BA | Stakeholder, về phạm vi và tiêu chí | `IN REVIEW` sang `APPROVED` |
| 1. Yêu cầu | `atk:catchup` | Người mới tham gia | Không ai; phần kiểm tra mức độ hiểu do người đọc tự chấm | `DRAFT` |
| 2. Ước lượng | `atk:estimate` | Dev hoặc TL, về khối lượng | PM, thêm Stakeholder nếu khách hàng là bên hỏi | `IN REVIEW` sang `APPROVED` |
| 3. Thiết kế | `atk:design-doc` | TL hoặc Dev | TL, người quyết định cuối cùng về kỹ thuật | `IN REVIEW` sang `APPROVED` |
| 3. Thiết kế | `atk:spec` | Dev, riêng loại `screen` có thêm BrSE/BA | TL với loại `api` và `db`, BrSE/BA với loại `feature` và `screen` | `IN REVIEW` sang `APPROVED`, từ đó luôn cập nhật ngay trên file cũ |
| 4. Chia việc | `atk:breakdown` | TL hoặc PM | Từng Dev nhận task của mình | `IN REVIEW` sang `APPROVED` |
| 4. Xếp thứ tự | `atk:plan` | Dev | Chính tác giả, trừ khi gate của plan yêu cầu TL duyệt | `DRAFT` |
| 4. Quy tắc | `atk:convention` | TL | Cả team thống nhất, ghi lại theo từng quy tắc | `IN REVIEW` sang `APPROVED` |
| 5. Viết code | `atk:implement` | Dev | Người review thay đổi, qua `atk:review` | không có |
| 5. Viết code | `atk:verify` | Dev | Người review thay đổi, trước khi duyệt thay đổi đó | `IN REVIEW` sang `APPROVED` |
| 5. Viết code | `atk:review` | Người review, không bao giờ là tác giả | TL, khi vòng lặp review chạm giới hạn | không có |
| 5. Viết code | `atk:git` | Dev | Người review, tức người duyệt pull request được mở ra | không có |
| 6. Kiểm thử | `atk:qa --master` | QA Lead | PM duyệt tiêu chí kết thúc, thang mức nghiêm trọng của lỗi và cấp test chưa ai quyết; TL duyệt phần môi trường và các phần còn lại | `IN REVIEW` sang `APPROVED` |
| 6. Kiểm thử | `atk:qa` | QA | QA Lead hoặc TL; PM duyệt tiêu chí kết thúc và thang mức nghiêm trọng nếu test plan có ghi; TL duyệt các môi trường mà test plan ghi lại hoặc thêm vào | `IN REVIEW` sang `APPROVED` |
| 6. Kiểm thử | `atk:qa --record`, `--retest` | QA đã chạy các case | QA Lead hoặc TL | `IN REVIEW` sang `APPROVED` |
| 6. Kiểm thử | `atk:run-cases` | QA đã khởi động lần chạy | QA Lead hoặc TL | `IN REVIEW` sang `APPROVED` |
| Bất cứ lúc nào: định kỳ, hoặc trước hay sau khi phát hành; với `--delivery`, trước khi bàn giao repo cho khách | `atk:security` | Dev hoặc TL | TL, hoặc người phụ trách bảo mật nếu team có; finding nào chưa sửa thì PM hoặc Stakeholder phải chấp nhận; với `--delivery`, người phụ trách repo trả lời từng mục còn mở | `IN REVIEW` sang `APPROVED`; với `--delivery`, là báo cáo dẫn xuất, không có trạng thái phê duyệt |
| 7. Phát hành | `atk:release` | PM cùng SRE | Stakeholder hoặc PM đưa ra quyết định go | `IN REVIEW` sang `APPROVED` |
| 8. Vận hành | `atk:incident` | Incident Commander | TL và PM, về các hành động tiếp theo | `IN REVIEW` sang `APPROVED` |
| 8. Rút kinh nghiệm | `atk:retro` | PM hoặc cả team | Cả team, về ba hành động được chọn | `IN REVIEW` sang `APPROVED` |

## Tra cứu theo vai trò

Bảng liệt kê mỗi vai trò viết gì, chấp nhận gì và review gì nằm ở
[`plugins/atk/skills/init/references/role-defaults.md`](../../../plugins/atk/skills/init/references/role-defaults.md).
`atk:init` đọc bảng này khi đề xuất cột `Approves` của profile, nên bảng được phân phối cùng kit và
viết bằng tiếng Anh. Nội dung các cột tổng hợp từ mục `## Roles` của từng skill.

## Nằm ngoài chu trình

Bốn skill chạy khi có một sự kiện xảy ra chứ không theo giai đoạn, một skill trả lời câu hỏi, và một
skill đưa nhiều phần việc đi qua các giai đoạn cùng lúc. Cả sáu có thể chạy ở bất kỳ điểm nào trong
chu trình trên.

```mermaid
flowchart LR
    X1["Có báo lỗi"] --> X2["atk:fix<br/><small>chứng minh nguyên nhân rồi mới sửa code</small>"]
    X3["Có người mới vào"] --> X4["atk:onboard<br/><small>hết tuần đầu có một đóng góp đúng vai trò</small>"]
    X5["Có người rời đi,<br/>hoặc một giai đoạn kết thúc"] --> X6["atk:handover<br/><small>người nhận kiểm tra rồi mới ký</small>"]
    X7["Chưa biết<br/>làm gì tiếp"] --> X8["atk:help<br/><small>đọc dự án, chỉ ra một skill</small>"]
    X9["Đến kỳ rà soát bảo mật"] --> X10["atk:security<br/><small>quét codebase hiện tại</small>"]
    X11["Có phần việc cần<br/>đưa qua kit"] --> X12["atk:orchestrate<br/><small>đề xuất các job, chuyển mọi gate tới đúng người</small>"]
```

`atk:help` không có gate và cũng không có người duyệt, vì nó không viết artifact nào. Nó chỉ đọc các
gate ở trên: artifact còn `IN REVIEW` thì được báo là đang chờ người duyệt, không bao giờ được báo
là đã sẵn sàng cho giai đoạn sau.

`atk:orchestrate` có một gate riêng: bản đề xuất phải được TL duyệt thì các job mới được chạy. Ngoài
ra nó không thêm gate nào vào chu trình. Mỗi job là một skill ở trên, và artifact của job vẫn chờ ở
gate đã vẽ cho skill đó, với đúng người duyệt ghi ở đó.

`atk:fix` là skill duy nhất đưa công việc quay lại chu trình: lỗi tìm thấy ở giai đoạn 6 thì sửa
xong quay lại giai đoạn 6, còn lỗi tìm thấy sau khi phát hành thì mở ra giai đoạn 8.

`atk:security` không phải bước mà thay đổi nào cũng phải qua. Team chạy định kỳ trên codebase hiện
tại, và có thể chạy thêm quanh một lần phát hành: trước khi phát hành một bản đụng đến xác thực, dữ
liệu cá nhân, thanh toán hay tích hợp với hệ thống ngoài, và sau khi deploy. Nếu chạy trước,
`atk:release` đọc record này lúc soạn checklist. Đó là hai mũi tên nét đứt trong sơ đồ chu trình,
một đi vào bước phát hành của giai đoạn 7, một đi ra từ bước deploy, và cả hai đều tùy chọn. Finding
nào cần sửa thì chuyển sang `atk:fix` như mọi lỗi khác.

`atk:git` được vẽ ở giai đoạn 5 vì phần lớn pull request được mở ở đó, nhưng skill này không gắn với
giai đoạn nào. Skill nào làm xong việc cũng giao lại cho `atk:git`, nên artifact viết ở giai đoạn 1
hay bản sửa lỗi ở giai đoạn 8 đều kết thúc theo cùng một cách.

`atk:spec` được vẽ ở giai đoạn 3 vì đó là lúc team lần đầu ghi lại một phần của hệ thống làm gì,
nhưng mũi tên nét đứt đi từ bước merge mới là đường được dùng nhiều nhất. Theo
`plugins/atk/shared/spec-docs.md`, thay đổi nào làm đổi contract thì phải cập nhật tài liệu tham
chiếu trong cùng pull request, nên tài liệu còn được dùng lâu sau giai đoạn viết ra nó. Khi profile
ghi `Contract: first`, tài liệu cũng được viết ở giai đoạn 3, dựa trên thiết kế và ngay trong lúc
thiết kế còn đang review. Nhờ vậy contract và quyết định thiết kế được review cùng lúc, và các giai
đoạn sau đều làm theo cùng một tài liệu.

## Luồng này không quy định những gì

Luồng này không quy định sprint dài bao lâu, chia nhánh theo kiểu nào, hay tên cụ thể của người
duyệt. Đó là quyết định của team, kit chỉ ghi lại chứ không chọn thay. Người duyệt cho từng loại
artifact ghi trong `.atk/profile.md` (xem `plugins/atk/shared/project-profile.md`). Quy tắc về nhánh
và commit thì theo đúng những gì `atk:convention` tìm thấy trong repo.
