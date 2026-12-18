#!/usr/bin/env python3
"""Python runner and input validator for fin-captable-dilution-esop."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
