---
title: "ADR 0023: atkx:request-audit đếm request từ bên trong trang, bằng script"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-25
updated: 2026-12-25
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-12-25, qua chỉ thị cho agent.

# ADR 0023: atkx:request-audit đếm request từ bên trong trang, bằng script

Design: `docs/records/design/261225-0344-atkx-request-audit.md`

## Bối cảnh

`atkx:request-audit` chỉ ra request API nào của một trang web là thừa. Câu trả lời dựa vào một phép đếm
phải ra cùng kết quả ở cả hai lần chạy, dùng được với mọi công cụ trình duyệt mà harness có, và không để
token hay id đi qua phiên làm việc.

Công cụ trình duyệt nào cũng liệt kê được request của trang, nhưng mỗi công cụ in một kiểu và phần lớn
không có thời gian hay dung lượng. Resource Timing của trang có cả hai và ở đâu cũng đọc giống nhau. Đổi
lại, danh sách này dừng ở 250 mục mà không báo gì, mất theo trang, và thiếu bốn thứ: method, request của
worker, luồng đang mở, và câu trả lời gửi kèm `no-store` mà trang không đọc.

## Quyết định

- **Resource Timing là nguồn thứ nhất**, đọc bằng JavaScript chạy trong trang. Bộ đếm là một observer nên
  không bị chặn ở 250 mục. Số mục đã mất trước khi nó được gắn vào cũng nằm trong kết quả đọc.
- **Danh sách request của công cụ trình duyệt là nguồn thứ hai.** Nguồn này cho biết method và những gì
  trang không thấy được. Chưa đối chiếu với nó thì chưa kết luận trang nào im lặng.
- **Không có trình duyệt thì dùng file HAR do người dùng ghi lại.** Script lấy địa chỉ, method, thời gian,
  dung lượng và mã trạng thái từ file; agent không bao giờ mở file đó.
- **Ba script Node** lo việc đặt tên, thu thập, rồi đếm và so sánh, theo điều kiện của ADR 0002. Tên API
  được tạo ngay trong trang. Script chỉ nêu dấu hiệu, còn nguyên nhân do agent đọc trong code.
- **Thiếu gì thì in ngay cạnh con số.** Danh sách đầy, danh sách bị xoá, trang tải lại, trang bị rời đi hay
  thiếu một lần đọc đều được đánh dấu. Số đã bị đánh dấu thì không đem so sánh, không dùng để tính giới
  hạn, và không bao giờ khiến một trang trông như im lặng.

## Hệ quả

- `atkx` có skill thứ ba dùng script. `tests/verify.sh` kiểm tra các script này với một trang giả lập. Phép
  thử trên trình duyệt thật phải chạy tay, vì CI không có trình duyệt.
- Skill đo được tới đâu tuỳ công cụ trình duyệt của harness. Công cụ chỉ liệt kê request thì chỉ có số đếm.
- `atk` chỉ đổi một dòng trong `plugins/atk/skills/help/references/atkx-skills.md`, nên bản phát hành
  `atkx` được merge trước.
- `references/safety.md` giữ một bản sao có đánh dấu của bảng các đường dẫn không được mở;
  `tests/verify.sh` giữ cho bản sao khớp với bản gốc.

## Phương án đã loại

- **Để agent đếm từ danh sách của công cụ.** Danh sách dài thì agent đếm sai, và địa chỉ thô lọt vào phiên
  làm việc.
- **Bọc hàm `fetch` của trang.** Thấy được nhiều hơn, nhưng làm thay đổi chính thứ đang đo.
- **Kèm sẵn một bộ điều khiển trình duyệt.** Người dùng phải cài thêm một thứ, trong khi harness đã có khả
  năng này.
- **Nâng giới hạn của trình duyệt thay vì dùng observer.** Cách này chỉ có tác dụng từ lúc nâng, và không
  cho biết trước đó đã mất bao nhiêu.
