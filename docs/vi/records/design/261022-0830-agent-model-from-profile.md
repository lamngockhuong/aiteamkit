---
title: Team chọn model cho các agent mà atk sinh ra, thông qua profile
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-10-22
updated: 2026-10-23
ticket: none
---

Lam Ngoc Khuong duyệt ngày 2026-10-23, qua chỉ thị cho agent.

# Team chọn model cho các agent mà atk sinh ra, thông qua profile

Bản tiếng Việt để đọc cho tiện. Bản gốc là `docs/records/design/261022-0830-agent-model-from-profile.md`; khi hai bản khác nhau, bản
tiếng Anh là bản đúng.

## Tóm tắt

Hiện nay không skill `atk` nào và cũng không agent `atk` nào nêu tên model. Skill nào cũng chạy trên
model của phiên. Agent do skill sinh ra thì chạy trên model mà harness tự chọn khi không ai chỉ định,
tức là model của phiên, trừ khi người dùng đã đặt model mặc định cho subagent. Phần chi phí tăng nhanh
nhất không nằm ở phiên mà ở các agent: `atk:review` sinh một agent cho mỗi vòng, thêm `--parallel <N>`
thì số đó còn nhân lên; `atk:design-doc --challenge` và `atk:plan --challenge` sinh một agent cho mỗi
góc nhìn; và có bảy skill giao phần đọc diện rộng cho agent.

Nay cả ba harness đều cho phép chỉ định model khi sinh agent. Bản design này thêm hai dòng tùy chọn vào
mục Team của `.atk/profile.md`: một dòng cho agent đọc diện rộng, một dòng cho agent của một lần review
hay phản biện, mỗi dòng ghi model cho từng harness. Khi sinh loại agent nào, skill truyền model đã ghi
cho loại đó. Thiếu dòng, hoặc dòng không nhắc tới harness đang dùng, thì skill không truyền gì, y như
hiện nay. Kit không bao giờ tự chọn model, không bao giờ đổi model của phiên, và không bao giờ đổi model
của agent có ghi file hay của reviewer band 1.

## Yêu cầu

Không có tài liệu yêu cầu. Yêu cầu đến từ maintainer trong cuộc trao đổi ngày 2026-10-22: `atk` có nên gán
hay gợi ý model cho từng việc để giảm chi phí không. Các tiêu chí dưới đây diễn đạt lại nội dung trao đổi
đó, và là căn cứ để kiểm tra bản design này.

1. **Team quyết định, không phải kit.** Agent chạy trên model nào là chuyện đánh đổi giữa chi phí và chất
   lượng, thuộc quyền của một vai trò, theo `plugins/atk/shared/team-roles.md`. Kit không phát hành kèm
   tên model mặc định nào và không bao giờ tự hạ model.
2. **Không ghi dòng nào thì không có gì thay đổi.** Dự án không ghi gì thì harness nào cũng chạy như hiện
   nay.
3. **Đọc và review chọn riêng.** Đọc diện rộng trả về kết luận để phiên kiểm lại, còn một vòng review trả
   về finding để con người xử lý. Team phải hạ được model của phần đọc mà không đụng tới phần review.
4. **Không làm được thì chạy như cũ, không bao giờ dừng.** Harness không chỉ định được model cho từng
   agent thì vẫn sinh agent như hiện nay, và lần chạy báo rằng dòng đó không được áp dụng, theo mục "When
   the capability is missing" trong `plugins/atk/shared/host-capabilities.md`.
5. **Người đọc nhìn thấy được.** Lần chạy có áp dụng dòng nào thì cho biết đã yêu cầu model gì, ngay tại
   chỗ vốn đã liệt kê những agent được sinh ra.

## Hiện trạng

**Cả kit không có chỗ nào nêu tên model.** `plugins/atk/agents/read-only-reviewer.md:1-6` có `name`,
`description`, `tools: Read, Grep, Glob` và `readonly: true`, không có `model`. Không `SKILL.md` nào của
hai plugin có trường `model` trong frontmatter. Chỗ duy nhất nhắc tới chọn model là
`atkx:skill-eval --trigger --model <id>` (`plugins/atkx/skills/skill-eval/SKILL.md:14,64-65`), nhưng đó là
model dùng để đo trigger, không phải model để skill làm việc.

**Kit sinh agent ở những chỗ nào.**

| Ai sinh | Agent | Quy tắc nằm ở đâu |
|------------|-------|-------------------|
| `atk:review` | mỗi vòng một agent, các bản sao khi có `--parallel`, lượt quét | `plugins/atk/shared/host-capabilities.md:202-270`, `plugins/atk/skills/review/references/review-rounds.md` |
| `atk:review`, band 1 | một agent đa dụng làm trọn lần review và viết báo cáo | `plugins/atk/skills/review/references/review-rounds.md:172-187` |
| `atk:design-doc --challenge`, `atk:plan --challenge` | mỗi góc nhìn một agent | `plugins/atk/shared/independent-challenge.md`, qua `host-capabilities.md:202-208` |
| `init`, `catchup`, `spec`, `convention`, `security`, `fix`, `onboard` | một agent đọc diện rộng rồi trả về kết luận | `plugins/atk/shared/host-capabilities.md:272-296` |
| `atk:orchestrate` | các agent có ghi file, chạy trong pane, subagent hoặc ngay trong phiên | `plugins/atk/shared/host-capabilities.md:297-385`, `plugins/atk/skills/orchestrate/references/ways-to-run.md` |

Trên Claude Code, mọi agent chỉ đọc đều được sinh dưới tên `atk:read-only-reviewer`
(`host-capabilities.md:235-243`). Ghi model vào frontmatter của agent đó thì cả ba nhóm cùng bị áp một
lúc: vòng review, góc nhìn phản biện và đọc diện rộng. Vì vậy không thể dùng file agent để đáp ứng tiêu
chí 3.

**Lần chạy vốn đã báo sẽ sinh những gì.** `host-capabilities.md:219-225` buộc lần chạy phải báo số lượt
và số agent trước khi sinh agent đầu tiên, còn `review-rounds.md:276-288` quy định dòng mà `atk:review`
in ra. Ghi luôn model đã yêu cầu vào dòng đó là hợp lý nhất.

**Mỗi harness cho phép những gì, theo tài liệu đọc ngày 2026-10-22.**

| Harness | Chỉ định model khi sinh agent | Model trong file agent | Mặc định cho mọi subagent |
|---------|----------------------------|-------------------------|----------------------------|
| Claude Code | có, qua tham số `model` của công cụ `Agent`; được ưu tiên cao nhất | `model:` trong frontmatter của agent, cho phép `inherit` | `CLAUDE_CODE_SUBAGENT_MODEL`, chỉ dùng khi cả hai cách trước đều không đặt; `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` thì thắng cả hai |
| Cursor | có, "The parent agent can name a model when it launches a subagent" | `model: inherit` hoặc một model ID, mặc định là `inherit` | tài liệu không nói |
| Codex | có, giá trị chỉ định lúc sinh thắng các giá trị mặc định | `model` trong file TOML của agent tùy chỉnh, thắng giá trị chỉ định lúc sinh | `agents.default_subagent_model` trong `config.toml` |

Nguồn: `https://code.claude.com/docs/en/sub-agents`, `https://cursor.com/docs/subagents`,
`https://learn.chatgpt.com/docs/agent-configuration/subagents.md`, đều đọc ngày 2026-10-22. Ở đây chưa đo
lại điều nào. Diễn đàn của Cursor có hai báo cáo chưa đóng về việc model chỉ định cho subagent không được
dùng. Plugin của Codex không kèm agent (`docs/system-architecture.md:122-124`), nên trên Codex các agent
của kit là agent đa dụng, chỉ có giá trị chỉ định lúc sinh hoặc mặc định toàn cục mới tác động được.

**Những dòng làm thay đổi hành vi nằm ở đâu trong profile.**
`plugins/atk/shared/project-profile.md:200-241` liệt kê các mục trong phần Docs làm thay đổi cách skill
chạy. Trong đó có `Run trace: off`, một dòng mà không ghi cũng đã có nghĩa, nên không bao giờ để `TBD`.
Còn mục Team (`project-profile.md:190`) thì skill nào cũng đọc, kể cả nhóm `Not needed`, để lấy tên cho
các dòng `gate` (`plugins/atk/shared/run-trace.md:33-35`).

## Các phương án

Tiêu chí, xếp theo mức quan trọng: giữ tiền đề làm việc theo team (tiêu chí 1), tách đọc khỏi review (tiêu
chí 3), chạy ra sao trên ba harness, công sức, dễ quay lại như cũ, và người dùng bất ngờ đến đâu khi
agent không chạy trên model họ nghĩ.

### A. Hai dòng tùy chọn trong mục Team, truyền vào lúc sinh agent (được chọn)

Profile ghi cho từng harness hai model: một cho agent đọc diện rộng, một cho agent của lần review hay
phản biện. Skill truyền model đó khi sinh agent.

- Tiền đề team: dòng này là của team, do người viết và được duyệt cùng profile. Đạt.
- Tách riêng: hai dòng cho hai loại. Đạt.
- Harness: theo tài liệu, cả ba đều nhận model lúc sinh agent. Trên Codex, nếu có file agent tùy chỉnh đặt
  `model` thì file đó thắng giá trị chỉ định lúc sinh, nhưng kit không phát hành file nào như vậy. Đạt,
  chưa đo.
- Công sức: hai file dùng chung, template và phần dò tìm của init, dòng thông báo của các vòng review, tài
  liệu kiến trúc hệ thống và `CLAUDE.md`. Không có file mới.
- Quay lại như cũ: xóa hai dòng là xong.
- Bất ngờ: trên Claude Code và Codex, giá trị chỉ định lúc sinh thắng giá trị mặc định cho subagent mà
  người dùng tự đặt. Ai đã đặt `CLAUDE_CODE_SUBAGENT_MODEL` sẽ thấy giá trị của mình không có tác dụng với
  agent của kit, nhưng chỉ khi team có ghi model cho harness họ đang dùng; không có dòng thì mặc định của
  họ vẫn có hiệu lực. Dòng báo tổng số agent có ghi tên model, nên ai cũng thấy được điều này.

### B. Chỉ hướng dẫn cách đặt mặc định cho subagent của harness, không sửa skill nào

Team commit `CLAUDE_CODE_SUBAGENT_MODEL` trong `.claude/settings.json` của dự án, hoặc
`agents.default_subagent_model` trong cấu hình của Codex, còn kit chỉ viết hướng dẫn. Đây là cách team sẽ
nghĩ tới đầu tiên, vì không tốn gì.

- Tiền đề team: team quyết định qua một file có commit. Đạt.
- Tách riêng: chỉ có một giá trị cho mọi subagent của harness, không riêng gì của kit. Reviewer, agent đọc
  và cả những agent viết code do `atk:orchestrate` chạy dưới dạng subagent đều bị áp chung. Hạ model của
  agent viết code để tiết kiệm phần đọc là đi ngược mục đích. Không đạt.
- Harness: tài liệu của Cursor không nói tới mặc định toàn cục. Đạt một phần.
- Công sức: chỉ viết tài liệu.
- Phương án này thua ở tiêu chí tách riêng. Chọn A không làm mất cách này: người dùng vẫn đặt được, và nó
  có hiệu lực ở mọi chỗ profile không ghi gì.

### C. Phát hành thêm một agent chỉ đọc, đặt model rẻ hơn trong frontmatter

`atk:read-only-reader` với `model: haiku` dùng để đọc diện rộng, còn reviewer vẫn thừa hưởng model như cũ.

- Tiền đề team: kit chọn model. Không đạt, và chỉ riêng điểm này đã đủ để loại.
- Harness: tên `haiku` không có nghĩa gì trên Cursor hay Codex, và plugin của Codex không kèm agent.
- Ngoài ra, tên model bị ghi cứng trong file phát hành, mỗi lần có model mới là lại lỗi thời.

### D. Thêm trường `model:` vào từng `SKILL.md`

- Tiền đề team: kit chọn model. Trên Claude Code, trường này còn đổi luôn model của phiên trong lượt đó,
  nên người đã chọn model mạnh để sửa một lỗi khó sẽ bị chuyển sang model yếu hơn mà không được hỏi.
  Không đạt.
- Harness: tài liệu về skill của Cursor và Codex không có trường này.

## Cách tiếp cận được chọn

Phương án A.

### Hai dòng trong profile

Đặt trong mục Team của `.atk/profile.md`, sau `Working language`:

```markdown
- Reading agent model: claude-code sonnet; codex <a model ID Codex accepts>
- Review agent model: inherit
```

- **Reading agent model** áp dụng cho agent đọc diện rộng, theo mục "Reading wide, through an agent" trong
  `plugins/atk/shared/host-capabilities.md`.
- **Review agent model** áp dụng cho mọi agent do một lần review sinh ra, trừ reviewer band 1: các vòng,
  các bản sao khi có `--parallel`, lượt quét, và mọi góc nhìn của `--challenge`.
- Giá trị là danh sách cặp `<harness> <model>` cách nhau bằng `;`, hoặc `inherit`. Tên harness lấy đúng
  như phần đầu của run trace: `claude-code`, `cursor`, `codex`. Model là tên bất kỳ mà harness đó nhận lúc
  sinh agent, có thể là tên tắt như `sonnet` hoặc model ID đầy đủ, chép y như team đã viết. Kit không giữ
  bảng model nào và không kiểm tra tên.
- Thiếu dòng, ghi `inherit`, hoặc dòng không nhắc tới harness đang dùng thì không truyền model, tức là như
  hiện nay. Giống `Run trace`, dòng này không bao giờ để `TBD`: không ghi cũng là một câu trả lời.

Hai dòng nằm ở mục Team chứ không ở Docs, vì đây là quyết định về chi phí của team, cùng loại với chuyện
ai duyệt cái gì. Hơn nữa, skill nào cũng đã đọc Team, kể cả nhóm `Not needed`, nên không skill nào phải
đọc thêm.

### Skill làm gì

1. Đọc hai dòng này cùng với phần còn lại của profile, mỗi lần chạy một lần, theo mục "How a skill cites
   it" trong `plugins/atk/shared/project-profile.md`. Skill không sinh agent thì bỏ qua.
2. Khi sinh một agent chỉ đọc, tìm dòng ứng với loại agent đó, rồi tìm cặp ứng với harness ghi ở phần đầu
   của run trace. Có thì truyền model đó lúc sinh, không có thì không truyền gì.
3. Ở dòng báo lần chạy sẽ sinh những gì, `host-capabilities.md:219-225` và dạng cụ thể trong
   `review-rounds.md:276-288`, ghi thêm model đã yêu cầu; không truyền model thì không ghi thêm. Riêng đọc
   diện rộng thì ghi ở chỗ artifact liệt kê những gì đã đọc, hoặc trong thông báo kết thúc, tức những chỗ
   `host-capabilities.md:293-296` đã dùng sẵn.
4. Harness không cho chỉ định model lúc sinh agent thì cứ sinh như hiện nay, và báo ở cùng chỗ đó: dòng
   này ghi `<model>` cho harness đang dùng nhưng không truyền được, nên agent đã chạy theo lựa chọn của
   harness.
5. Harness từ chối sinh agent vì model, do tên không tồn tại hoặc bị danh sách cho phép của tổ chức chặn,
   thì thử lại một lần không kèm model, và báo ở cùng chỗ đó. Claude Code âm thầm thay model bị chặn bằng
   model khác; lần chạy không thấy được điều này, nên chỉ báo model đã yêu cầu, không phải model đã thật
   sự chạy.

### Không bao giờ áp dụng cho

- **Phiên.** Kit không bao giờ đổi model mà người dùng đang chạy.
- **Reviewer band 1.** Agent này chốt kết luận và viết báo cáo (`review-rounds.md:172-187`), đúng phần
  việc mà `host-capabilities.md:266-267` giữ lại cho agent gọi. Vì vậy nó chạy trên model mặc định của
  harness, giống như phiên, vì nếu không có agent này thì chính phiên phải làm phần việc đó.
- **Agent có ghi file**, tức mọi job của `atk:orchestrate`. Các job này viết code tới tận bước commit. Team
  muốn dùng model rẻ hơn ở đó thì chọn CLI của agent cùng các cờ trong bản đề xuất, vốn đã phải có người
  duyệt theo mục "Agents that write".

### Mô hình dữ liệu và migration

`N/A` về dữ liệu. Profile có thêm hai dòng tùy chọn; profile không có hai dòng này vẫn hợp lệ và giữ
nguyên.

### Contract API

`N/A`. Contract thay đổi ở đây là của profile: hai dòng trong mục Team như mô tả ở trên, do
`plugins/atk/shared/project-profile.md` quy định.

### Lỗi và trường hợp biên

- Dòng có cặp dành cho harness khác với harness đang chạy: bỏ qua cặp đó trong lần chạy này.
- Giá trị sai dạng, thiếu tên harness, hoặc có cặp thiếu model: coi như không có dòng. Trong thông
  báo kết thúc, lần chạy nêu tên dòng không đọc được, không đoán.
- Một harness được ghi hai lần: lấy cặp đầu tiên, và báo là đã bỏ qua cặp thứ hai.
- Mặc định cho subagent do người dùng tự đặt trên harness: không bị ảnh hưởng ở mọi chỗ không truyền
  model.

### Tương thích ngược

Tương thích hoàn toàn. Không có dòng thì không truyền model, và dự án nào hiện nay cũng đang như vậy.

### Phát hành

Gói trong một pull request, gồm các file dùng chung, phần thay đổi của init và tài liệu. `atk:init` không
bao giờ hỏi về hai dòng này, và chưa được yêu cầu thì không bao giờ tự ghi, giống cách xử lý `Run trace`
(`plugins/atk/skills/init/SKILL.md:94-100`). Template có sẵn một chú thích cho biết hai dòng đặt ở đâu, và
không ghi nghĩa là theo lựa chọn của phiên. `--audit` không báo thiếu hai dòng này.

### Rollback

Revert pull request. Profile nào còn giữ hai dòng vẫn hợp lệ: quy tắc không còn thì cũng không có gì đọc
tới.

### Khả năng quan sát

Dòng báo tổng số agent của lần chạy có ghi model đã yêu cầu. Mục `## Rounds` của báo cáo review chép lại
dòng đó, nên thông tin này được giữ lại. Run trace không có gì thêm: sáu loại sự kiện đã cố định
(`run-trace.md:171-185`), còn model chỉ là thông tin của lần sinh agent, không phải sự kiện.

### Ảnh hưởng tới bảo mật và quyền truy cập

Những gì agent được phép làm không thay đổi. Chạy trên model nào thì danh sách công cụ của
`atk:read-only-reviewer` và các quy tắc về prompt trong `host-capabilities.md` vẫn có hiệu lực. Tên model
không phải thông tin bí mật, ghi trong file được commit cũng không sao.

### Kỳ vọng về hiệu năng

Chi phí một lần review giảm theo tỉ lệ với giá của model mà team chọn cho các vòng, vì các vòng chiếm phần
lớn số token; phần của phiên không đổi. Model rẻ hơn có bỏ sót finding mà model mạnh hơn tìm ra hay không
thì bản design này không trả lời được. Tech Lead cho phép có dòng review dù chưa đo điều đó, theo câu trả
lời cho Q1. Vì vậy, để cân nhắc các finding của một lần review, người đọc dựa vào tên model ghi ở dòng báo
tổng số agent và trong báo cáo review.

### Các file phải sửa khi triển khai

- `plugins/atk/shared/project-profile.md`: dòng Team trong bảng Sections, và hai dòng mới đặt cạnh các mục
  làm thay đổi hành vi.
- `plugins/atk/shared/host-capabilities.md`: gạch đầu dòng về báo tổng số agent và mục Reading wide, theo
  các bước 2 tới 5 ở trên; gạch đầu dòng về reviewer, để nói rõ dòng review áp dụng cho agent nào.
- `plugins/atk/skills/review/references/review-rounds.md`: dòng chi phí ghi thêm tên model.
- `plugins/atk/shared/independent-challenge.md`: thêm một câu, rằng agent của từng góc nhìn dùng dòng
  review.
- `plugins/atk/skills/init/references/profile-template.md` và `references/detection.md`: chú thích, và quy
  định không bao giờ hỏi về hai dòng này.
- `docs/system-architecture.md` và `docs/vi/system-architecture.md`: dòng profile trong bảng nạp file, và
  cách truyền model trên từng harness; riêng Cursor thì ghi là theo tài liệu đọc ngày 2026-10-22, chưa đo,
  theo câu trả lời cho Q2.
- `CLAUDE.md`: dòng `project-profile.md` trong bảng các file dùng chung.

## Câu hỏi mở

Không còn câu nào.

### Đã trả lời

| Câu hỏi | Câu trả lời | Người trả lời | Ngày | Người chuyển lời |
|---|---|---|---|---|
| Q1. Dòng review có được phép ghi model rẻ hơn không, hay chỉ dòng đọc mới được? | "Cho cả hai dòng", chọn theo phương án nêu trong phiên: giữ design như đã viết, team quyết cả dòng đọc lẫn dòng review, và báo cáo review ghi tên model đã dùng | Lam Ngoc Khuong | 2026-10-22 | |
| Q2. Với agent của plugin, Cursor có dùng đúng model được chỉ định lúc sinh không? | "Ghi theo tài liệu", chọn theo phương án nêu trong phiên: lúc này chưa đo; `docs/system-architecture.md` ghi cách truyền trên Cursor là theo tài liệu đọc ngày 2026-10-22, chưa đo | Lam Ngoc Khuong | 2026-10-22 | |

ADR: `docs/adr/0009-agent-model-chosen-by-the-team-in-the-profile.md`
