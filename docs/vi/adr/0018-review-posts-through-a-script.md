---
title: "ADR 0018: atk:review đăng review lên pull request bằng script"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-19
updated: 2026-11-19
ticket: none
---

# ADR 0018: atk:review đăng review lên pull request bằng script

## Bối cảnh

Khi có `--comment`, `atk:review` đăng finding thành các inline comment kèm một bản tổng kết. Kit đã
quy định mỗi comment gồm những gì, cách đọc các review trước và cách trả lời trong một luồng
comment, nhưng chưa nói gì về bước tạo chính review đó. Trong một phiên, lần chạy nào có đăng cũng
tự viết đoạn dựng payload và tự kiểm tra từng dòng inline với diff của pull request. Việc này dễ
hỏng: bản tổng kết có backtick, dấu nháy và khối `<details>`, đi qua shell quoting là lỗi, còn
GitHub thì từ chối cả review chỉ vì một dòng inline nằm ngoài mọi hunk giữa pull request và base. Đã
có một finding phải dời chỗ vì lý do này. `atk:tailor --feedback review --runs` ghi lại chuyện đó
ngày 2026-11-19, finding 1.

Với một base và một head cho trước, dòng nào nằm trong diff chỉ có một đáp án. ADR 0002 và ADR 0017
giao loại kiểm tra như vậy cho script chứ không giao cho agent.

## Quyết định

`atk:review` có thêm `scripts/post-review.mjs`, viết bằng Node với thư viện chuẩn. Script gọi `git`
qua hàm có sẵn trong `scripts/lib/git-history-stream.mjs` của `atk:security`, không chép thêm bản
thứ hai. Phiên dùng chức năng ghi file của harness để viết một file spec, gồm: repository, pull
request, base đã dùng khi lấy diff để che bí mật, commit được review, event, bản tổng kết và các
inline comment. Script kiểm tra từng dòng inline với `<base>...<commit>` của riêng file đó, lấy ba
dòng ngữ cảnh như GitHub hiển thị. Còn dòng nào nằm ngoài thì script không gửi gì, và chỉ ra dòng
được thêm gần nhất. Với `--post`, chỉ truyền sau khi người dùng đồng ý, script tạo một review duy
nhất qua `POST /repos/{owner}/{repo}/pulls/<n>/reviews` với payload truyền bằng file, rồi đọc lại
các comment của review đó và báo từng comment có nằm đúng dòng không. Script từ chối `APPROVE`, vì
phê duyệt là việc của con người. Script in ra một đối tượng JSON, không bao giờ in dòng nào của
file, và thoát với mã `0`; mã `3` khi có dòng nằm ngoài diff, GitHub từ chối review hoặc một comment
không nằm đúng dòng; mã `2` khi không chạy được.

Finding dời sang dòng nào, có để lại trong bản tổng kết không, và có đăng hay không vẫn do phiên và
người dùng quyết, theo `shared/ticket-adapters.md` và `references/report-format.md`.

## Hệ quả

- `atk:review` là skill `atk` thứ hai có script; `CLAUDE.md` và `docs/system-architecture.md` đã ghi
  như vậy.
- `tests/verify.sh` chạy script trên một repository do chính nó dựng, với một bản giả của `gh` đặt
  trong `PATH`, nên không gửi gì ra ngoài.
- Máy không có Node hoặc không có `gh` thì không đăng được; review vẫn được viết thành báo cáo.
- File bị đổi tên trong pull request được diff như file mới thêm, vì mỗi file được diff riêng. Dòng
  nào GitHub không hiển thị ở đó sẽ lọt qua bước kiểm tra rồi bị GitHub từ chối; khi đó không có gì
  được đăng và script thoát với mã `3`.

## Phương án đã loại

- **Một khối shell trong `shared/ticket-adapters.md`, giống bản quét che bí mật.** Nhỏ hơn và không
  cần ADR, nhưng phiên vẫn phải tự dựng JSON và tự kiểm tra vị trí từng dòng, mà đó chính là phần
  việc finding nói tới. Maintainer loại ngày 2026-11-19.
- **Mỗi inline comment gọi một lần.** Từng comment thành công hay thất bại độc lập, nhưng bản tổng
  kết và event lại đến riêng, và nếu một lần gọi lỗi giữa chừng thì pull request có mấy review đăng
  dở.
