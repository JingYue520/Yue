param(
  [string]$File = '',
  [string]$Name = 'chibi-maid',
  [int]$Tris = 75000,
  [int]$Tex = 2048
)

$ErrorActionPreference = 'Stop'
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

if (-not $File) {
  $downloads = Join-Path $env:USERPROFILE 'Downloads'
  $latest = Get-ChildItem -LiteralPath $downloads -Filter '*.glb' -File -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending |
    Select-Object -First 1

  if (-not $latest) {
    Write-Host "未在下载目录 ($downloads) 中找到 .glb 文件。" -ForegroundColor Yellow
    Write-Host "请先在 Tripo3D 页面点击「导出」-> 选择 GLB 下载，或传入文件路径：" -ForegroundColor Cyan
    Write-Host "  .\import-chibi-maid.ps1 -File 'C:\路径\你的模型.glb'" -ForegroundColor White
    exit 1
  }

  $File = $latest.FullName
  Write-Host "自动找到最近下载的 GLB 文件：$File ($(([math]::Round($latest.Length / 1MB, 2))) MB, $($latest.LastWriteTime))" -ForegroundColor Green
}

if (-not (Test-Path -LiteralPath $File)) {
  throw "找不到指定的 GLB 文件：$File"
}

Write-Host "开始将 $File 减面压缩为网页可用的 $Name 模型（目标面数：$Tris，贴图上限：${Tex}px）..." -ForegroundColor Cyan
& node (Join-Path $scriptDir 'optimize-model.mjs') $File $Name --tris $Tris --tex $Tex
if ($LASTEXITCODE -ne 0) {
  throw "optimize-model.mjs 执行失败，退出码：$LASTEXITCODE"
}

Write-Host "`n完成！已输出到 whale-house\assets\models\${Name}-opt.glb 与 ${Name}-opt.local.js" -ForegroundColor Green
