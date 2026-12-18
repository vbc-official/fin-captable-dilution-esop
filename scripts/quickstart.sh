#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="238"
SKILL_SLUG="fin-captable-dilution-esop"
REPO_URL="https://github.com/vbc-official/fin-captable-dilution-esop.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Cơ cấu cổ đông hiện tại" "Danh sách cổ đông sáng lập, nhà đầu tư hiện hữu, số lượng cổ phần nắm giữ và mệnh giá/loại cổ phần."
  printf '  - %s: %s\n' "Công cụ chuyển đổi chưa quy đổi" "Các khoản SAFE hoặc Convertible Note đã ký (giá trị đầu tư, Valuation Cap, tỷ lệ Discount %)."
  printf '  - %s: %s\n' "Điều khoản vòng gọi vốn mới" "Số tiền gọi mới (New Money), Định giá trước gọi vốn (Pre-money Valuation), yêu cầu quỹ ESOP mục tiêu (% Post-money)."
  printf '  - %s: %s\n' "Chính sách ESOP dự kiến" "Thời gian trao quyền (Vesting Schedule, thường 4 năm, Cliff 1 năm), giá thực hiện quyền mua (Strike Price)."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] File Cap Table động (Dynamic Cap Table Model) qua 3 vòng gọi vốn (Seed, Series A, Series B)."
  printf '%s\n' "2. [ ] Bảng tính chuyển đổi SAFE/Convertible Note và phân tích tác động Option Pool Shuffle."
  printf '%s\n' "3. [ ] Bảng mô phỏng phân phối tiền khi thoái vốn (Exit Waterfall) ở các mức định giá khác nhau."
  printf '%s\n' "4. [ ] Khung Quy chế ESOP (Vesting 4 năm, Cliff 1 năm, điều khoản Good/Bad Leaver)."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
