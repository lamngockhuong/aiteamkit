---
title: "ADR 0003: atk:orchestrate đề xuất các job mà mỗi phần việc cần, chạy theo cách máy hỗ trợ, và không bao giờ trả lời thay ở gate"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-11
updated: 2026-10-16
ticket: none
---

# ADR 0003: atk:orchestrate đề xuất các job mà mỗi phần việc cần, chạy theo cách máy hỗ trợ, và không bao giờ trả lời thay ở gate

Design: `docs/records/design/261011-1538-orchestrate-team-work.md`

## Bối cảnh

Hiện nay người dùng phải tự tay đưa từng phần việc qua kit, mỗi lần một skill, mỗi lần một việc: yêu
cầu thô qua `atk:intake`, tài liệu yêu cầu qua `atk:design-doc` hoặc `atk:plan`, plan qua
`atk:implement`, lỗi qua `atk:fix`. Maintainer muốn có một bên điều phối làm được những việc sau:

- nhận việc ở bất kỳ giai đoạn nào;
- xem mỗi phần việc đã làm đến đâu;
- đề xuất job, skill và agent mà mỗi phần việc còn cần, để một người duyệt;
- chạy song song nhiều phần việc, mỗi phần trong một git worktree riêng.

Bên điều phối cần mở được agent qua một terminal multiplexer có báo trạng thái từng agent: đang
rảnh, đang làm, hay đang kẹt vì chờ câu trả lời. Maintainer cũng đặt câu hỏi: skill phụ thuộc vào
công cụ bên ngoài thì có nên nằm trong `atk` không.

Với công việc trên nhánh hiện tại, `atk:help` đã biết artifact nào phải chờ duyệt và skill nào chạy
tiếp. Các quy tắc đó đang nằm trong một file tham chiếu riêng của `atk:help`.

Ngày 2026-10-11 đã thử hai lần một terminal multiplexer với một CLI agent thứ hai, Claude Code làm
bên điều phối. Các worktree chạy song song được, job đang chờ duyệt được phát hiện, và job chạy tiếp
sau khi có người trả lời. Hai lần thử cũng cho thấy bốn giới hạn:

- sandbox chỉ cho ghi trong worktree thì không commit được trong chính worktree đó;
- đọc kết quả từ màn hình thì không đáng tin;
- các cờ của CLI agent thay đổi theo phiên bản;
- agent có quyền ghi mà không phải xin duyệt thì bị bộ phân loại an toàn của phiên từ chối.

## Quyết định

`atk` có thêm skill thứ hai mươi lăm là `atk:orchestrate`, đứng ngay sau `atk:help` theo thứ tự vòng
đời.

- **Đọc trước rồi mới đề xuất.** Với mỗi phần việc, skill xem đã làm đến đâu theo đúng quy tắc mà
  `atk:help` dùng. Các quy tắc này chuyển sang `plugins/atk/shared/state-signals.md` để cả hai skill
  cùng dẫn tới một bản.
- **Đề xuất một chuỗi job cho mỗi phần việc.** Mỗi job là một skill atk, có ghi agent được chọn cho
  job đó, cách chạy, và người trả lời các câu hỏi phát sinh.
- **Duyệt theo từng chặng.** Mỗi lần duyệt chỉ có hiệu lực đến artifact đầu tiên phải chờ duyệt
  trong chuỗi. Khi artifact đó được duyệt, phần còn lại của chuỗi được đề xuất lại.
- **Job không bao giờ trả lời thay người.** Mỗi job chạy một skill atk, không chạy skill của kit
  khác, và ghi kết quả ra file. Câu hỏi nào của skill cũng được chuyển tới đúng người đã nêu tên.
  Artifact nào phải chờ duyệt thì chờ người duyệt của nó. Bên điều phối không bao giờ trả lời hay
  duyệt thay.
- **Code dừng ở một commit trên máy, kèm một lần `atk:review` độc lập.** Push, mở pull request và
  merge nằm ngoài skill này.
- **Job chạy theo cách đầu tiên mà máy hỗ trợ, theo thứ tự cố định:**
  1. agent trong các pane của terminal, qua một multiplexer chỉ được mô tả theo chức năng, có ghi rõ
     là mới thử với Claude Code;
  2. subagent có sẵn của harness;
  3. lần lượt từng job ngay trong phiên, và ghi lại là đã chạy theo cách này.

  Không bước nào dừng lại vì thiếu multiplexer.

`plugins/atk/shared/host-capabilities.md` có thêm một mục dành cho agent có quyền ghi. Trước nay
không agent nào do kit tạo ra được sửa file trong repo, trừ agent review band 1 ghi những gì một lần
review vẫn ghi.

## Hệ quả

- **Team nào cũng dùng được skill này.** Team không có multiplexer thì chạy qua subagent hoặc chạy
  tuần tự.
- **`atk:help` và `atk:orchestrate` không thể lệch nhau** về bước tiếp theo, vì cùng đọc một file.
- **Mọi danh sách skill đều phải sửa.** Cả mười hai nhóm file của `CONV-001` đều thay đổi, và danh
  sách skill nào cũng thêm `orchestrate` sau `help`.
- **Có thêm skill thứ hai khởi chạy những thứ chạy lâu**, sau `atk:verify`, nên skill này có mục
  `## Process management`.
- **Mọi commit đều do bên điều phối thực hiện.** Job không bao giờ stage hay commit, vì cả hai thao
  tác đều ghi vào thư mục git của repo chính, nằm ngoài worktree. Job để thay đổi lại trong working
  tree, rồi bên điều phối commit qua `atk:git --commit`. Sandbox không bao giờ được nới rộng.
- **Trước mắt chỉ hỗ trợ một repo.** Dự án có profile ghi các repo thành viên, hoặc là một
  workspace, bị từ chối ngay ở bước đề xuất. Lý do là mỗi phần việc chỉ có một worktree, không chứa
  được cả tài liệu của repo cha lẫn code của repo thành viên.
- **`atk:verify` không chạy trong các worktree song song**, vì các lần chạy sẽ tranh nhau một cổng
  mạng. Skill này được đề xuất theo từng nhánh, mỗi lúc một nhánh.
- **Tên skill trùng với một skill của kit khác** đang cài trên máy của maintainer. `description` và
  trigger eval phải phân biệt được hai skill, và không file nào của plugin được nhắc tên skill kia.

Sửa đổi ngày 2026-10-16, sau lần chạy thử đầy đủ đầu tiên. Khi CLI của agent hỏi xin quyền, người
dùng trả lời ngay tại nơi agent hiện câu hỏi, trong pane hoặc trong harness. Bên điều phối không bao
giờ gõ phím trả lời thay, mà chỉ báo pane nào đang chờ, trích nguyên câu hỏi làm bằng chứng và ghi
lại câu trả lời. Agent chạy trong pane được cấp quyền chỉ đọc với thư mục plugin của kit nên không
phải hỏi khi đọc, nhưng không bao giờ được ghi vào đó. Job cũng có thể chạy ở chế độ mà CLI của
agent dùng một bộ phân loại để xét từng hành động. Bản đề xuất phải nêu tên chế độ này cùng giới hạn
của nó: đó là phán đoán, không phải sandbox. Chỉ được dùng chế độ này khi bên điều phối đã thử trên
chính máy đó và thấy nó khởi động được, đồng thời chặn được cả bốn việc: ghi ra ngoài worktree,
push, chạy lệnh gọi mạng ra ngoài, và đọc file mà quy tắc 9 nêu. Cũng với điều kiện đó, cách chạy
bằng subagent được phép dùng khi phiên đang ở chế độ này. Phương án pipeline chạy một lần ở dưới vẫn
bị loại, vì pipeline đó không có ai để hỏi khi gặp gate, còn job ở chế độ có bộ phân loại thì vẫn
dừng ở các gate của mình. Trên máy của maintainer ngày 2026-10-16, phép thử này không đạt: lệnh ghi
ra ngoài worktree vẫn chạy. Quy tắc nằm trong `plugins/atk/shared/host-capabilities.md`, mục Agents
that write.

## Phương án đã loại

- **Chỉ viết lại cách làm, không tạo skill.** Người dùng vẫn phải tự điều phối.
- **Một pipeline cố định gồm các tiến trình không tương tác, mỗi tiến trình chạy một lần.** Tiến
  trình như vậy không có ai để hỏi khi gặp gate, và chế độ ghi không người trông của nó bị từ chối
  thẳng.
- **Đặt skill trong `atkx`.** Skill này đọc tài liệu yêu cầu, thiết kế và plan, rồi tạo ra artifact
  và code cho đồng nghiệp review, nên không đạt AC1 của
  `docs/records/design/260930-0933-atkx-utility-kit-placement.md`.
- **Tạo plugin thứ ba.** Tốn thêm manifest, mục trong marketplace và một package phát hành, mà không
  được thêm gì so với đặt trong `atk`.
- **Các tên `coordinate`, `dispatch` và `conduct`.** Ngày 2026-10-11 đã chọn `orchestrate` và chấp
  nhận rủi ro trùng tên.
