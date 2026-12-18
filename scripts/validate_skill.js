#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
  "id": "238",
  "slug": "fin-captable-dilution-esop",
  "title": "Quản trị Bảng sở hữu vốn (Cap Table), pha loãng cổ phần và quỹ ESOP",
  "description": "Xây dựng và mô phỏng Bảng cơ cấu sở hữu cổ phần (Cap Table) qua các vòng gọi vốn, tính toán chính xác tỷ lệ pha loãng khi chuyển đổi SAFE/Convertible Note, lập quỹ thưởng cổ phần nhân viên (ESOP) và kiểm soát quyền biểu quyết.",
  "category": "Tài chính Doanh nghiệp, Dòng tiền & Gọi vốn",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Cơ cấu cổ đông hiện tại",
      "detail": "Danh sách cổ đông sáng lập, nhà đầu tư hiện hữu, số lượng cổ phần nắm giữ và mệnh giá/loại cổ phần."
    },
    {
      "field": "Công cụ chuyển đổi chưa quy đổi",
      "detail": "Các khoản SAFE hoặc Convertible Note đã ký (giá trị đầu tư, Valuation Cap, tỷ lệ Discount %)."
    },
    {
      "field": "Điều khoản vòng gọi vốn mới",
      "detail": "Số tiền gọi mới (New Money), Định giá trước gọi vốn (Pre-money Valuation), yêu cầu quỹ ESOP mục tiêu (% Post-money)."
    },
    {
      "field": "Chính sách ESOP dự kiến",
      "detail": "Thời gian trao quyền (Vesting Schedule, thường 4 năm, Cliff 1 năm), giá thực hiện quyền mua (Strike Price)."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Thiết lập Cap Table cơ sở trên cơ sở pha loãng hoàn toàn (Fully Diluted)",
      "actions": [
        "Liệt kê toàn bộ cổ phần đã phát hành, quỹ ESOP đã cấp (Granted) và chưa cấp (Unallocated) để tính Tổng cổ phần pha loãng hoàn toàn.",
        "Đảm bảo tổng tỷ lệ sở hữu luôn cộng đúng 100.00% trên cơ sở Fully Diluted."
      ]
    },
    {
      "stepTitle": "Mô phỏng chuyển đổi các công cụ SAFE và Convertible Note",
      "actions": [
        "Tính giá chuyển đổi theo Valuation Cap và theo Discount Rate đối với từng nhà đầu tư SAFE/Note, chọn mức giá thấp hơn (có lợi hơn cho nhà đầu tư).",
        "Xác định rõ thứ tự chuyển đổi (Pre-money SAFE hay Post-money SAFE) để tính đúng số cổ phần phát hành thêm."
      ]
    },
    {
      "stepTitle": "Tính toán tác động của Quỹ ESOP (Option Pool Shuffle)",
      "actions": [
        "Kiểm tra điều khoản Term Sheet xem quỹ ESOP mới (ví dụ 10% Post-money) được tính vào trước hay sau Pre-money Valuation.",
        "Lưu ý: Nếu tạo ESOP trên Pre-money, toàn bộ phần pha loãng của quỹ ESOP sẽ do cổ đông cũ (Founders) gánh chứ không phải nhà đầu tư mới."
      ]
    },
    {
      "stepTitle": "Mô phỏng vòng gọi vốn mới (Priced Round) và Waterfall thoái vốn",
      "actions": [
        "Tính Giá mỗi cổ phần (Price per Share) của vòng mới, số cổ phần phát hành cho nhà đầu tư mới và tỷ lệ sở hữu còn lại của từng Founder.",
        "Chạy bảng phân phối tiền khi thoái vốn/bán công ty (Exit Waterfall) có xét quyền ưu tiên thanh toán (Liquidation Preference 1x)."
      ]
    },
    {
      "stepTitle": "Thiết lập quy tắc quản trị ESOP và lịch Vesting",
      "actions": [
        "Xây dựng quy chế phát hành ESOP tuân thủ Luật Doanh nghiệp 2020 (phát hành trực tiếp cổ phần hay thông qua công ty nắm giữ/quỹ).",
        "Theo dõi lịch Vesting hàng quý, xử lý thu hồi cổ phần chưa vest (Unvested) khi nhân sự nghỉ việc."
      ]
    }
  ],
  "rules": [
    "Post-money Valuation = Pre-money Valuation + Số tiền đầu tư vòng mới.",
    "Giá chuyển đổi SAFE = Min(Valuation Cap / Tổng cổ phần trước vòng mới, Giá cổ phần vòng mới x (1 - Discount %)).",
    "Giá cổ phần vòng mới = (Pre-money Valuation - Giá trị quỹ ESOP tăng thêm nếu tính trước đầu tư) / Tổng cổ phần trước vòng mới.",
    "Tỷ lệ sở hữu mới của cổ đông cũ = Tỷ lệ cũ x (1 - Tỷ lệ pha loãng vòng mới)."
  ],
  "pitfalls": [
    "Không phân biệt Pre-money và Post-money khi ký nhiều tờ SAFE liên tiếp, dẫn đến Founders bị pha loãng bất ngờ mất quyền kiểm soát khi vào Series A.",
    "Đồng ý yêu cầu tạo quỹ ESOP 15-20% trong Pre-money mà không đàm phán dựa trên kế hoạch tuyển dụng thực tế (Hiring Plan).",
    "Phát hành cổ phần thưởng cho nhân viên nhưng không cài điều khoản Vesting và mua lại khi nghỉ việc, khiến nhân viên làm 3 tháng nghỉ vẫn giữ cổ phần vĩnh viễn."
  ],
  "checklist": [
    "File Cap Table động (Dynamic Cap Table Model) qua 3 vòng gọi vốn (Seed, Series A, Series B).",
    "Bảng tính chuyển đổi SAFE/Convertible Note và phân tích tác động Option Pool Shuffle.",
    "Bảng mô phỏng phân phối tiền khi thoái vốn (Exit Waterfall) ở các mức định giá khác nhau.",
    "Khung Quy chế ESOP (Vesting 4 năm, Cliff 1 năm, điều khoản Good/Bad Leaver)."
  ]
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function renderFullPlaybook(payload) {
  const val = validateInput(payload || {});
  const out = [
    `# Playbook: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `Ready: ${val.ready} (${val.readinessPercent}%)`,
    "",
    "## Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((s, i) => {
    out.push(`${i + 1}. ${s.stepTitle}`);
    s.actions.forEach((a) => out.push(`   - ${a}`));
  });
  out.push("", "## Rules");
  SKILL_SPEC.rules.forEach((r) => out.push(`- ${r}`));
  return out.join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
