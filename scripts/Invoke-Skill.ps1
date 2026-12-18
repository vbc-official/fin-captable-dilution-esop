<#
.SYNOPSIS
PowerShell runner for standalone skill repository fin-captable-dilution-esop.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/fin-captable-dilution-esop'
)

$ErrorActionPreference = 'Stop'
$SkillId = '238'
$SkillSlug = 'fin-captable-dilution-esop'
$RepoUrl = 'https://github.com/vbc-official/fin-captable-dilution-esop.git'

$RequiredInputs = @(
    @{ Field = 'Cơ cấu cổ đông hiện tại'; Detail = 'Danh sách cổ đông sáng lập, nhà đầu tư hiện hữu, số lượng cổ phần nắm giữ và mệnh giá/loại cổ phần.' },
    @{ Field = 'Công cụ chuyển đổi chưa quy đổi'; Detail = 'Các khoản SAFE hoặc Convertible Note đã ký (giá trị đầu tư, Valuation Cap, tỷ lệ Discount %).' },
    @{ Field = 'Điều khoản vòng gọi vốn mới'; Detail = 'Số tiền gọi mới (New Money), Định giá trước gọi vốn (Pre-money Valuation), yêu cầu quỹ ESOP mục tiêu (% Post-money).' },
    @{ Field = 'Chính sách ESOP dự kiến'; Detail = 'Thời gian trao quyền (Vesting Schedule, thường 4 năm, Cliff 1 năm), giá thực hiện quyền mua (Strike Price).' }
)
$Checklist = @(
    'File Cap Table động (Dynamic Cap Table Model) qua 3 vòng gọi vốn (Seed, Series A, Series B).',
    'Bảng tính chuyển đổi SAFE/Convertible Note và phân tích tác động Option Pool Shuffle.',
    'Bảng mô phỏng phân phối tiền khi thoái vốn (Exit Waterfall) ở các mức định giá khác nhau.',
    'Khung Quy chế ESOP (Vesting 4 năm, Cliff 1 năm, điều khoản Good/Bad Leaver).'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Quản trị Bảng sở hữu vốn (Cap Table), pha loãng cổ phần và quỹ ESOP'
            Category = 'Tài chính Doanh nghiệp, Dòng tiền & Gọi vốn'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
