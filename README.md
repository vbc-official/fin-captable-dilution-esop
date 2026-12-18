# Quản trị Bảng sở hữu vốn (Cap Table), pha loãng cổ phần và quỹ ESOP

> **Nhóm chuyên môn:** Tài chính Doanh nghiệp, Dòng tiền & Gọi vốn | **Kho độc lập:** `vbc-official/fin-captable-dilution-esop` | **Giấy phép:** MIT

Xây dựng và mô phỏng Bảng cơ cấu sở hữu cổ phần (Cap Table) qua các vòng gọi vốn, tính toán chính xác tỷ lệ pha loãng khi chuyển đổi SAFE/Convertible Note, lập quỹ thưởng cổ phần nhân viên (ESOP) và kiểm soát quyền biểu quyết.

---

## 1. Chức năng cốt lõi của Skill

Skill này giúp AI Agent và người dùng thực hiện trọn vẹn nghiệp vụ **Quản trị Bảng sở hữu vốn (Cap Table), pha loãng cổ phần và quỹ ESOP** theo quy trình chuẩn hóa:
1. **Kiểm tra & thu thập đủ đầu vào bắt buộc:** Tự động rà soát 4 trường dữ liệu đầu vào trước khi xử lý.
2. **Thực thi theo quy trình 5 bước chuẩn:** Dẫn dắt từng bước từ phân tích điều kiện, áp dụng căn cứ pháp lý đến hoàn thiện hồ sơ/kết quả đầu ra.
3. **Kiểm soát rủi ro & nghiệm thu:** Áp dụng các quy tắc kiểm soát bắt buộc, cảnh báo lỗi thường gặp và xuất checklist nghiệm thu 4 điểm.

## 2. Khi nào kích hoạt & Câu lệnh gọi mẫu

- Các nhà sáng lập (Founders) chuẩn bị chia tỷ lệ cổ phần ban đầu, hoặc gọi vốn vòng mới và cần mô phỏng mức độ pha loãng.
- Công ty đã ký các thỏa thuận đầu tư dạng SAFE hoặc Trái phiếu chuyển đổi (Convertible Note) và cần tính số cổ phần phát hành khi chuyển đổi ở vòng Định giá (Priced Round).
- Doanh nghiệp thiết lập chương trình ESOP giữ chân nhân tài và cần tính toán quy mô quỹ ESOP (trước hay sau đầu tư - Pre-money vs Post-money Pool).

**Ví dụ câu lệnh gọi AI Agent (Prompt mẫu):**
- *"Áp dụng skill `fin-captable-dilution-esop` để thực hiện: Quản trị Bảng sở hữu vốn (Cap Table), pha loãng cổ phần và quỹ ESOP."*
- *"Kiểm tra dữ liệu đầu vào và lập checklist nghiệm thu cho nghiệp vụ Quản trị Bảng sở hữu vốn (Cap Table), pha loãng cổ phần và quỹ ESOP."*
- *"Hướng dẫn chi tiết từng bước và cảnh báo lỗi thường gặp khi làm Quản trị Bảng sở hữu vốn (Cap Table), pha loãng cổ phần và quỹ ESOP."*

## 3. Căn cứ pháp lý & Chuẩn nghiệp vụ

- Luật Doanh nghiệp 2020 (Chương V về Công ty cổ phần: cổ phần phổ thông, cổ phần ưu đãi biểu quyết/cổ tức/hoàn lại, phát hành cổ phần cho người lao động ESOP).
- Thông lệ hợp đồng đầu tư mạo hiểm (NVCA / Y Combinator Post-money SAFE, Valuation Cap, Discount Rate, Pro-rata Rights).
- Quy định về thuế TNCN đối với thu nhập từ chuyển nhượng chứng khoán/cổ phần và quyền mua cổ phần ESOP.

## 4. Dữ liệu đầu vào cần chuẩn bị

| Trường dữ liệu | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Cơ cấu cổ đông hiện tại** | Danh sách cổ đông sáng lập, nhà đầu tư hiện hữu, số lượng cổ phần nắm giữ và mệnh giá/loại cổ phần. |
| **Công cụ chuyển đổi chưa quy đổi** | Các khoản SAFE hoặc Convertible Note đã ký (giá trị đầu tư, Valuation Cap, tỷ lệ Discount %). |
| **Điều khoản vòng gọi vốn mới** | Số tiền gọi mới (New Money), Định giá trước gọi vốn (Pre-money Valuation), yêu cầu quỹ ESOP mục tiêu (% Post-money). |
| **Chính sách ESOP dự kiến** | Thời gian trao quyền (Vesting Schedule, thường 4 năm, Cliff 1 năm), giá thực hiện quyền mua (Strike Price). |

**Mẫu JSON đầu vào (`input.json`):**
```json
{
  "Cơ cấu cổ đông hiện tại": "<Danh sách cổ đông sáng lập, nhà đầu tư hiện hữu,>",
  "Công cụ chuyển đổi chưa quy đổi": "<Các khoản SAFE hoặc Convertible Note đã ký (giá >",
  "Điều khoản vòng gọi vốn mới": "<Số tiền gọi mới (New Money), Định giá trước gọi >",
  "Chính sách ESOP dự kiến": "<Thời gian trao quyền (Vesting Schedule, thường 4>"
}
```

## 5. Quy trình thực hiện chi tiết từng bước

### Bước 1: Thiết lập Cap Table cơ sở trên cơ sở pha loãng hoàn toàn (Fully Diluted)
  - Liệt kê toàn bộ cổ phần đã phát hành, quỹ ESOP đã cấp (Granted) và chưa cấp (Unallocated) để tính Tổng cổ phần pha loãng hoàn toàn.
  - Đảm bảo tổng tỷ lệ sở hữu luôn cộng đúng 100.00% trên cơ sở Fully Diluted.

### Bước 2: Mô phỏng chuyển đổi các công cụ SAFE và Convertible Note
  - Tính giá chuyển đổi theo Valuation Cap và theo Discount Rate đối với từng nhà đầu tư SAFE/Note, chọn mức giá thấp hơn (có lợi hơn cho nhà đầu tư).
  - Xác định rõ thứ tự chuyển đổi (Pre-money SAFE hay Post-money SAFE) để tính đúng số cổ phần phát hành thêm.

### Bước 3: Tính toán tác động của Quỹ ESOP (Option Pool Shuffle)
  - Kiểm tra điều khoản Term Sheet xem quỹ ESOP mới (ví dụ 10% Post-money) được tính vào trước hay sau Pre-money Valuation.
  - Lưu ý: Nếu tạo ESOP trên Pre-money, toàn bộ phần pha loãng của quỹ ESOP sẽ do cổ đông cũ (Founders) gánh chứ không phải nhà đầu tư mới.

### Bước 4: Mô phỏng vòng gọi vốn mới (Priced Round) và Waterfall thoái vốn
  - Tính Giá mỗi cổ phần (Price per Share) của vòng mới, số cổ phần phát hành cho nhà đầu tư mới và tỷ lệ sở hữu còn lại của từng Founder.
  - Chạy bảng phân phối tiền khi thoái vốn/bán công ty (Exit Waterfall) có xét quyền ưu tiên thanh toán (Liquidation Preference 1x).

### Bước 5: Thiết lập quy tắc quản trị ESOP và lịch Vesting
  - Xây dựng quy chế phát hành ESOP tuân thủ Luật Doanh nghiệp 2020 (phát hành trực tiếp cổ phần hay thông qua công ty nắm giữ/quỹ).
  - Theo dõi lịch Vesting hàng quý, xử lý thu hồi cổ phần chưa vest (Unvested) khi nhân sự nghỉ việc.

## 6. Công thức, Định mức & Quy tắc kiểm soát

- Post-money Valuation = Pre-money Valuation + Số tiền đầu tư vòng mới.
- Giá chuyển đổi SAFE = Min(Valuation Cap / Tổng cổ phần trước vòng mới, Giá cổ phần vòng mới x (1 - Discount %)).
- Giá cổ phần vòng mới = (Pre-money Valuation - Giá trị quỹ ESOP tăng thêm nếu tính trước đầu tư) / Tổng cổ phần trước vòng mới.
- Tỷ lệ sở hữu mới của cổ đông cũ = Tỷ lệ cũ x (1 - Tỷ lệ pha loãng vòng mới).

## 7. Lỗi thường gặp & Checklist nghiệm thu

### Lỗi thực tế cần tránh
- [!] Không phân biệt Pre-money và Post-money khi ký nhiều tờ SAFE liên tiếp, dẫn đến Founders bị pha loãng bất ngờ mất quyền kiểm soát khi vào Series A.
- [!] Đồng ý yêu cầu tạo quỹ ESOP 15-20% trong Pre-money mà không đàm phán dựa trên kế hoạch tuyển dụng thực tế (Hiring Plan).
- [!] Phát hành cổ phần thưởng cho nhân viên nhưng không cài điều khoản Vesting và mua lại khi nghỉ việc, khiến nhân viên làm 3 tháng nghỉ vẫn giữ cổ phần vĩnh viễn.

### Checklist đầu ra bắt buộc
- [ ] File Cap Table động (Dynamic Cap Table Model) qua 3 vòng gọi vốn (Seed, Series A, Series B).
- [ ] Bảng tính chuyển đổi SAFE/Convertible Note và phân tích tác động Option Pool Shuffle.
- [ ] Bảng mô phỏng phân phối tiền khi thoái vốn (Exit Waterfall) ở các mức định giá khác nhau.
- [ ] Khung Quy chế ESOP (Vesting 4 năm, Cliff 1 năm, điều khoản Good/Bad Leaver).

## 8. Hướng dẫn Cài đặt & Cấu trúc Kho

### Cài đặt trực tiếp vào dự án / công cụ AI
```bash
git clone https://github.com/vbc-official/fin-captable-dilution-esop.git
```

- **Antigravity Plugin:** chép thư mục này vào `%USERPROFILE%\.gemini\config\plugins\fin-captable-dilution-esop` (Windows) hoặc `~/.gemini/config/plugins/fin-captable-dilution-esop` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** chép `skills/fin-captable-dilution-esop/` vào `.agents/skills/fin-captable-dilution-esop` hoặc `.claude/skills/fin-captable-dilution-esop`.

### Cấu trúc tệp trong Repository
```text
fin-captable-dilution-esop/
├── SKILL.md                              # Hướng dẫn chuẩn cho AI Agent (YAML + 6 mục)
├── skills/fin-captable-dilution-esop/SKILL.md         # Bản tương thích Plugin/Agents
├── plugin.json                           # Metadata Antigravity Plugin
├── README.md                             # Tài liệu hướng dẫn đầy đủ
└── assets/icon.svg
```

## Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
