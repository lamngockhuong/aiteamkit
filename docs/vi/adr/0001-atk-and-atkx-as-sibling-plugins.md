---
title: "ADR 0001: atk và atkx là hai plugin nằm cạnh nhau trong một repo"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-09-30
updated: 2026-10-02
ticket: none
---

# ADR 0001: atk và atkx là hai plugin nằm cạnh nhau trong một repo

Design: `docs/records/design/260930-0933-atkx-utility-kit-placement.md`

## Bối cảnh

Có những skill hữu ích nhưng không thuộc giai đoạn nào trong vòng đời dự án của team, và cũng không
viết ra artifact nào cho đồng nghiệp review. Ví dụ đầu tiên là skill đánh giá một skill khác. Đưa
chúng vào `atk` thì tiền đề của kit yếu đi, nên cần kit thứ hai là `atkx`. Skill của `atkx` được
phép gọi skill của `atk`, còn `atk` không bao giờ gọi hay nhắc tên `atkx`.

Repo này hiện được cài như một plugin duy nhất với `"source": "./"`, nên bản cài nào cũng kéo theo
toàn bộ cây thư mục, kể cả `docs/`, `plans/` và `.atk/`. Theo tài liệu của Claude Code, Cursor và
Codex, một repo có thể chứa nhiều plugin, mỗi plugin một thư mục, và cả ba đều từ chối đường dẫn trỏ
ra ngoài thư mục của plugin. Vì vậy hai kit trong cùng repo không thể dùng chung file, và ngày
2026-10-01 maintainer đã quyết định là không dùng chung.

## Quyết định

`atk` chuyển vào `plugins/atk/`, còn `atkx` được tạo ở `plugins/atkx/`. Mỗi bên là một plugin hoàn
chỉnh có ba manifest riêng và không đọc file nào của bên kia, kể cả qua symlink. Thư mục gốc của
repo chứa ba file marketplace, mỗi harness một file, và tài liệu của chính repo.

`atkx` khai báo phụ thuộc vào `atk` trong `plugin.json` dành cho Claude Code. Khi chạy, skill của
`atkx` còn tự kiểm tra xem skill `atk` cần gọi đã được cài chưa, vì tài liệu của Cursor và Codex
không có trường nào để khai báo phụ thuộc.

`atk` có thêm một quy tắc review, `CONV-011`: không file nào trong `plugins/atk/` được nhắc tên lệnh
của `atkx`.

## Hệ quả

- Bản cài `atk` chỉ còn gồm `plugins/atk/`, ít hơn hiện nay.
- Định danh plugin `atk@atk` giữ nguyên, còn `source` đổi từ `./` thành `./plugins/atk`. Maintainer
  chấp nhận khả năng người đang dùng phải cài lại.
- Phải viết lại khoảng một nghìn chỗ dẫn đường dẫn nằm ngoài hai plugin, trong đó có mọi lệnh kiểm
  tra trong `CLAUDE.md`. Record đã commit thì giữ đường dẫn cũ.
- Hai package phát hành giúp mỗi kit có phiên bản riêng, và tag đổi từ `v0.0.21` thành `atk-v0.0.22`
  và `atkx-v0.0.1`. Phần khai báo phụ thuộc không ghi khoảng phiên bản, vì để đối chiếu khoảng phiên
  bản, Claude Code cần tag dạng `atk--v0.0.22`, mà release-please lại không đọc ngược được dạng này.
- Bản cài theo bố cục cũ có thể không cập nhật được sang `source` mới. Khi đó người dùng phải gỡ ra
  cài lại.
- Quy tắc nào cả hai kit đều cần thì viết ở cả hai nơi, và bản chép ghi rõ nó lấy từ file nào.

Ghi chú thêm ngày 2026-10-01, trước khi việc chuyển thư mục được merge: hai dự đoán ở trên đã không
đúng. `v0.1.0` được phát hành trước khi chuyển, nên các tag đầu tiên sau đó là `atk-v0.1.1` và
`atkx-v0.0.1`, còn `atk-v0.1.0` được gắn vào commit của `v0.1.0` để làm mốc. Trên Claude Code, bản
cài từ `v0.1.0` đã cập nhật được sang `source` mới khi phiên bản vượt qua `0.1.0`, nên ở đó không ai
phải cài lại. Bản thân quyết định không thay đổi.

Sửa đổi ngày 2026-10-02: `CONV-011` có một ngoại lệ. Khi không có skill `atk` nào phù hợp,
`atk:help` nêu tên một skill của `atkx`, kèm lệnh cài nếu skill đó chưa được cài. Danh sách này nằm
ngay trong skill `help`. Mọi phần khác của `atk` vẫn không nhắc gì đến `atkx`, và `atk` vẫn không
gọi skill nào của `atkx`. Quyết định này ghi ở `docs/records/design/261002-0525-help-names-atkx.md`.

## Phương án đã loại

- **Tạo thư mục con `atkx/`, để nguyên `atk` ở thư mục gốc.** Khi đó `atk` vẫn phân phối cả repo, kể
  cả `atkx/`.
- **Để `atkx` ở một repo riêng.** Đây là cách rẻ nhất và là lựa chọn của bản nháp đầu, nhưng
  maintainer muốn cả hai kit nằm trong repo này, và ngày 2026-10-01 đã chấp nhận những chi phí mà
  cách này tránh được.
- **Đưa các tiện ích này vào `atk` như skill bình thường.** Skill không có artifact và không có
  người duyệt thì không đạt tiêu chí nhận skill của repo. Cũng vì tiêu chí này mà `simplify` không
  được nhận còn `spec` thì có.
