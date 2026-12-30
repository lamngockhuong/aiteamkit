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

`atkx:request-audit` chỉ ra những request API mà một trang web gọi thừa. Muốn vậy phải có một phép đếm
chạy hai lần ra cùng kết quả, dùng được với bất kỳ công cụ trình duyệt nào mà harness có, và không để
token hay id lọt vào phiên làm việc.

Công cụ trình duyệt nào cũng liệt kê được request của trang, nhưng mỗi công cụ in một kiểu và phần lớn
không có thời gian hay dung lượng. Resource Timing của trang có cả hai, và ở đâu cũng đọc như nhau. Bù
lại, danh sách này âm thầm dừng ở 250 mục, mất theo khi trang đóng hoặc tải lại, và thiếu bốn thứ:
method, request của worker, luồng đang mở, và câu trả lời gửi kèm `no-store` mà trang không đọc.

## Quyết định

- **Resource Timing là nguồn thứ nhất**, đọc bằng JavaScript chạy ngay trong trang. Bộ đếm là một
  observer nên không bị giới hạn 250 mục. Trước khi nó được gắn vào đã mất bao nhiêu mục thì kết quả đọc
  cũng ghi lại.
- **Danh sách request của công cụ trình duyệt là nguồn thứ hai.** Nguồn này cho biết method và những
  request mà chính trang không thấy. Chưa đối chiếu với nó thì chưa được kết luận trang nào không gọi gì.
- **Không có trình duyệt thì dùng file HAR do người dùng ghi lại.** Script lấy địa chỉ, method, thời gian,
  dung lượng và mã trạng thái từ file; agent không bao giờ mở file đó.
- **Ba script Node** lo việc đặt tên, thu thập, rồi đếm và so sánh, theo điều kiện của ADR 0002. Tên API
  được tạo ngay trong trang. Script chỉ nêu dấu hiệu, còn nguyên nhân do agent đọc trong code.
- **Số đếm thiếu gì thì in ngay bên cạnh.** Danh sách đầy, danh sách bị xóa, trang tải lại, trang bị rời
  đi hay thiếu một lần đọc đều được đánh dấu. Số đếm đã bị đánh dấu thì không đem so sánh, không dùng để
  tính giới hạn, và không bao giờ làm một trang trông như không gọi gì.

## Hệ quả

- `atkx` có skill thứ ba dùng script. `tests/verify.sh` kiểm tra các script này với một trang giả lập.
  Muốn thử trên trình duyệt thật thì phải chạy tay, vì CI không có trình duyệt.
- Skill đo được tới đâu là tùy công cụ trình duyệt của harness. Công cụ nào chỉ liệt kê request thì chỉ
  cho ra số đếm.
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
