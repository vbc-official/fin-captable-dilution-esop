import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
