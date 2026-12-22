---
title: atk:help nêu tên skill của atkx, ngoại lệ duy nhất của quy tắc một chiều
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-02
updated: 2026-10-02
ticket: none
---

# atk:help nêu tên skill của atkx, ngoại lệ duy nhất của quy tắc một chiều

Bản tiếng Việt để đọc cho tiện. Bản gốc là
`docs/records/design/261002-0525-help-names-atkx.md`; hai bản có chỗ nào khác nhau thì theo bản tiếng
Anh.

## Tóm tắt

Trước đây `atk:help` không trả lời được câu hỏi về skill của `atkx`. Nhờ "đánh giá skill tôi vừa viết",
nó chỉ đáp là yêu cầu nằm ngoài kit, không hề nhắc tới `atkx:skill-eval`. Đó là do `CONV-011`: `atk`
không bao giờ nhắc tên `atkx`, để team chỉ cài `atk` không bao giờ bị chỉ tới chỗ họ không đi tiếp được.

Ngày 2026-10-02, maintainer quyết định bỏ quy tắc này cho riêng `atk:help`. Hai plugin nằm chung một
marketplace, nên với người đang hỏi phải chạy skill nào, đưa tên skill kèm dòng lệnh cài vẫn có ích hơn
câu "nằm ngoài kit". Từ nay, khi không skill `atk` nào phù hợp, `atk:help` nêu tên skill của `atkx`, kèm
lệnh cài nếu skill đó chưa được cài. Các skill khác, file dùng chung và hook vẫn không nhắc gì tới
`atkx`.

## Yêu cầu

Không có tài liệu yêu cầu nào. Yêu cầu được đưa ra ngay trong phiên đã viết record này:

| # | Tiêu chí | Nguồn |
|---|----------|-------|
| AC1 | Câu hỏi nào chỉ `atkx` xử lý được thì `atk:help` nêu tên skill của `atkx` | maintainer, 2026-10-02 |
| AC2 | Vẫn nêu tên dù `atkx` đã cài hay chưa, kèm lệnh cài nếu chưa cài | maintainer, 2026-10-02 |
| AC3 | Ngoại lệ chỉ dành cho `atk:help`; `CONV-011` vẫn áp dụng cho 23 skill còn lại, `shared/` và `hooks/` | maintainer, 2026-10-02 |
| AC4 | Plugin không đọc gì ngoài thư mục của mình (`CONV-012`) | `CLAUDE.md`, "Multi-manifest layout" |

## Hiện trạng

- **`help` tìm skill bằng cách đọc các thư mục bên cạnh.** Bước 2 của
  `plugins/atk/skills/help/SKILL.md` đọc `../*/SKILL.md`, ở đó chỉ có 24 skill `atk`. Trên máy người
  dùng, `plugins/atkx/` không nằm cạnh đó, nên `help` không đọc được skill của `atkx` từ đĩa.
- **`CONV-011` cấm nhắc tên này.** Ngày 2026-10-02, trước khi có thay đổi,
  `grep -rn "\batkx\b" plugins/atk/ --exclude=CHANGELOG.md` không in ra dòng nào.
- **`docs/adr/0001-atk-and-atkx-as-sibling-plugins.md`** ghi quy tắc này trong cùng quyết định tách hai
  kit thành hai plugin ngang hàng.

## Các phương án

### Phương án A: giữ quy tắc, sau này cho `atkx` một skill hướng dẫn riêng

`atk:help` giữ nguyên. Một skill `atkx` tên khác sẽ liệt kê skill của `atkx` và chuyển câu hỏi về vòng đời
dự án sang `/atk:help`. Đây là đề xuất đầu tiên trong phiên. Team chỉ cài `atk` sẽ không bị chỉ sang
`atkx`, nhưng ai hỏi `atk:help` vẫn nhận câu "nằm ngoài kit" cho một skill có ngay trong cùng marketplace.
Maintainer loại phương án này vì lý do đó.

### Phương án B: chỉ nêu tên skill của `atkx` khi `atkx` đã được cài

Team chỉ cài `atk` sẽ không biết có `atkx`. Maintainer loại phương án này và chọn AC2, vì người chưa biết
có `atkx` mới chính là người được câu trả lời giúp nhiều nhất.

### Phương án C: `atk:help` luôn nêu tên skill `atkx` phù hợp, kèm lệnh cài (được chọn)

- Đạt AC1 và AC2.
- Cái giá mà maintainer chấp nhận: team chỉ cài `atk` sẽ thấy gợi ý cài `atkx`. Nhưng họ làm theo được, vì
  dòng lệnh cài nằm ngay trong câu trả lời, còn quy tắc cũ cấm chỉ sang `atkx` chính là vì họ không làm
  theo được.

### Phương án D: cho mọi skill `atk` nêu tên `atkx`

Bị loại vì AC3. Skill đang chạy giữa chừng thì dừng lại và chỉ sang plugin khác, đó đúng là ngõ cụt mà quy
tắc này được đặt ra để tránh. Chỉ đường tới skill phù hợp vẫn là việc của `atk:help`.

## Hướng được chọn: Phương án C

### Danh sách nằm ở đâu

`plugins/atk/skills/help/references/atkx-skills.md` có một dòng cho mỗi skill `atkx`: dùng để làm gì, hỗ
trợ harness nào, kèm lệnh cài cho từng harness. Đây là bản sao, vì thư mục `atkx` nằm ngoài plugin `atk`
(AC4). Nếu skill có trong danh sách skill đang có của host thì `help` trả lời theo `description` lấy từ đó,
vì nội dung này mới hơn bản sao.

### `help` dùng danh sách thế nào

- **Chế độ hỏi.** Các dòng `atkx` được xét cùng các skill `atk`, xếp hạng bằng đúng cách bước 4 đang dùng
  để chọn giữa hai skill `atk`. Skill `atk` nào có `## Scope` nhận yêu cầu đó thì được chọn. Dòng `atkx`
  có `Use when` nêu thẳng yêu cầu thì thắng skill `atk` chỉ nghe na ná. Nếu cả hai vẫn cùng phù hợp thì nêu
  skill `atk`, còn skill `atkx` ghi ở `Also considered`. Bản nháp đầu chỉ đọc danh sách `atkx` khi không
  skill `atk` nào phù hợp; review chỉ ra rằng làm vậy thì câu "đánh giá skill tôi viết" có thể bị đưa sang
  `atk:review` mà không bao giờ tới `atkx:skill-eval`.
- **Các trường không có `SKILL.md` để đọc.** Danh sách ghi sẵn cách gọi từng skill, `Needs first` là
  `nothing; it needs no profile`, và `Approved by` là `none; it writes nothing a teammate approves`.
- **Chế độ skill.** Dùng khi tham số có tiền tố `atkx:` hoặc là một tên có trong danh sách.
- **Chế độ trạng thái.** Không bao giờ. Trên đĩa không có gì cho biết skill cần chạy tiếp theo là một skill
  `atkx`.
- **Đầu ra.** `Run: /atkx:<skill>`, thêm một dòng `Install` cho harness của người hỏi nếu skill chưa được
  cài.

### Giữ bản sao luôn đúng

Danh sách những chỗ phải sửa khi thêm, đổi tên hoặc xóa skill `atkx` trong `CLAUDE.md` có thêm nhóm thứ
chín: bảng Skills trong `atkx-skills.md`. Mục "Common verification commands" có một phép kiểm báo lỗi khi
bảng đó và `plugins/atkx/skills/` không khớp nhau.

### `CONV-011` sau thay đổi

`atk` không bao giờ gọi `atkx`, và chỉ `atk:help` nêu tên `atkx`. Phép kiểm trở thành:

```bash
grep -rn "\batkx\b" plugins/atk/ --exclude=CHANGELOG.md | grep -v '^plugins/atk/skills/help/'
```

### Những gì thay đổi

- `plugins/atk/skills/help/SKILL.md`: Scope, dòng về chế độ skill, bước 2, bước 4, Output, Definition of
  done.
- `plugins/atk/skills/help/references/atkx-skills.md`: file mới.
- `plugins/atk/shared/host-capabilities.md`: thêm một dòng cho phép riêng `atk:help` nêu tên skill của
  plugin đi kèm. Dòng này không viết ra tên plugin, để `CONV-011` vẫn áp dụng cho `shared/`.
- `plugins/atk/skills/help/evals/trigger_evals.json`: hai case dẫn tới `atkx`.
- `CLAUDE.md`: mục `atkx`, danh sách cho skill `atkx`, `CONV-011`, `CONV-013` và phép kiểm mới.
- `docs/adr/0001-atk-and-atkx-as-sibling-plugins.md` và bản tiếng Việt: phần sửa đổi trỏ về đây.
- `docs/system-architecture.md`, `docs/codebase-summary.md`, bản tiếng Việt của hai file này, và
  `.atk/profile.md`.

## Truy vết

| Tiêu chí | Đáp ứng ở đâu |
|----------|--------------------|
| AC1 | bước 4 của `help`, chế độ hỏi, và mục Which one wins trong `atkx-skills.md` |
| AC2 | dòng `Install` trong Output |
| AC3 | `grep -v` chỉ loại trừ đúng thư mục `help` |
| AC4 | danh sách là bản sao; `help` không đọc đường dẫn nào ngoài `plugins/atk/` |

## Người review

- Tech Lead: Lam Ngoc Khuong, người duyệt. `.atk/profile.md` không có BrSE hay SRE cho repository này, nên
  không cần thêm chữ ký nào.

Sửa đổi: `docs/adr/0001-atk-and-atkx-as-sibling-plugins.md`.
