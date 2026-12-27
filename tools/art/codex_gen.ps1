# Generate one image with the Codex app's built-in image tool (ChatGPT sign-in, no API key).
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools/art/codex_gen.ps1 -Check
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools/art/codex_gen.ps1 `
#       -PromptFile <prompt.txt> -Out assets/candidates/my-game/hero/hero.png [-Refs "a.png;b.png"]
#
# Codex works in an empty temp folder, so it never sees or edits the repo.
# An existing file is never overwritten: the result becomes -v2, -v3, ...
# Exit codes: 0 saved, 2 bad input, 3 Codex missing or signed out,
#             4 the account has no image tool, 5 failed or no image, 6 timed out.
param(
    [switch]$Check,
    [string]$PromptFile,
    [string]$Out,
    [string]$Refs = '',          # reference images, separated by ;
    [string]$Model = '',
    [int]$TimeoutSec = 480
)
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false)

function Stop-With([int]$Code, [string]$Text) { Write-Output $Text; exit $Code }

function Find-Codex {
    if ($env:CODEX_EXE -and (Test-Path -LiteralPath $env:CODEX_EXE)) { return $env:CODEX_EXE }
    $app = Get-AppxPackage OpenAI.Codex | Sort-Object { [version]$_.Version } -Descending | Select-Object -First 1
    if ($app) {
        $exe = Join-Path $app.InstallLocation 'app\resources\codex.exe'
        if (Test-Path -LiteralPath $exe) { return $exe }
    }
    $cmd = Get-Command codex.exe -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    return $null
}

# Runs Codex with a time limit. On timeout the whole process tree this script started is ended.
function Invoke-Codex([string]$Exe, [string]$Arguments, [string]$StdIn, [int]$Limit) {
    $info = New-Object System.Diagnostics.ProcessStartInfo
    $info.FileName = $Exe; $info.Arguments = $Arguments
    $info.UseShellExecute = $false; $info.CreateNoWindow = $true
    $info.RedirectStandardInput = $true; $info.RedirectStandardOutput = $true; $info.RedirectStandardError = $true
    $info.StandardOutputEncoding = $utf8; $info.StandardErrorEncoding = $utf8
    $p = [System.Diagnostics.Process]::Start($info)
    $o = $p.StandardOutput.ReadToEndAsync(); $e = $p.StandardError.ReadToEndAsync()
    $bytes = $utf8.GetBytes($StdIn)
    $p.StandardInput.BaseStream.Write($bytes, 0, $bytes.Length); $p.StandardInput.Close()
    $done = $p.WaitForExit($Limit * 1000)
    if (-not $done) { & "$env:SystemRoot\System32\taskkill.exe" /PID $p.Id /T /F | Out-Null; $p.WaitForExit(5000) | Out-Null }
    $text = ''
    foreach ($t in @($o, $e)) { if ($t.Wait(3000)) { $text += $t.Result + "`n" } }
    $code = -1; if ($done) { $code = $p.ExitCode }
    return [pscustomobject]@{ TimedOut = (-not $done); Code = $code; Text = $text }
}

$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
function Resolve-InRepo([string]$Path) {
    if ([IO.Path]::IsPathRooted($Path)) { return [IO.Path]::GetFullPath($Path) }
    return [IO.Path]::GetFullPath((Join-Path $root $Path))
}

# --- inputs, checked before anything is sent ---
$refFiles = @()
if (-not $Check) {
    if (-not $PromptFile -or -not $Out) { Stop-With 2 'BAD_INPUT: -PromptFile and -Out are both needed (or use -Check).' }
    $promptPath = Resolve-InRepo $PromptFile
    if (-not (Test-Path -LiteralPath $promptPath)) { Stop-With 2 "BAD_INPUT: no prompt file at $promptPath" }
    $prompt = [IO.File]::ReadAllText($promptPath, $utf8)
    if (-not $prompt.Trim()) { Stop-With 2 'BAD_INPUT: the prompt file is empty.' }
    $outPath = Resolve-InRepo $Out
    $assets = (Join-Path $root 'assets') + '\'
    if (-not $outPath.StartsWith($assets, [StringComparison]::OrdinalIgnoreCase)) { Stop-With 2 'BAD_INPUT: -Out must be inside assets/.' }
    if ([IO.Path]::GetExtension($outPath) -ne '.png') { Stop-With 2 'BAD_INPUT: -Out must end in .png' }
    foreach ($r in ($Refs -split ';' | Where-Object { $_.Trim() })) {
        $rp = Resolve-InRepo $r.Trim()
        if (-not (Test-Path -LiteralPath $rp)) { Stop-With 2 "BAD_INPUT: no reference image at $rp" }
        $refFiles += $rp
    }
}

$codex = Find-Codex
if (-not $codex) { Stop-With 3 'NO_CODEX: the Codex app was not found. Install it or set CODEX_EXE.' }
$login = Invoke-Codex $codex 'login status' '' 30
if ($login.TimedOut -or $login.Code -ne 0) { Stop-With 3 'SIGNED_OUT: open the Codex app and sign in.' }

$work = Join-Path ([IO.Path]::GetTempPath()) ('codex-art-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null

$refArgs = ''; $i = 0
foreach ($r in $refFiles) {
    $i++
    $copy = Join-Path $work ("ref-$i" + [IO.Path]::GetExtension($r))
    Copy-Item -LiteralPath $r -Destination $copy
    $refArgs += " -i `"$copy`""
}

$rules = @'
Use the built-in image_gen tool, one call, one image. Never use a CLI or API fallback and never draw the image with code.
If the image_gen tool is not available, reply exactly TOOL_UNAVAILABLE and stop.
'@
if ($Check) {
    $ask = 'Do not generate anything. Look only at your own list of tools. If the built-in image_gen tool is in it, reply exactly TOOL_AVAILABLE. Otherwise reply exactly TOOL_UNAVAILABLE.'
    $TimeoutSec = [Math]::Min($TimeoutSec, 50)
} else {
    $ask = $rules + "`nCopy the finished image to result.png in the current folder. Keep its transparency.`n"
    if ($i) { $ask += "Attached reference images, in order: ref-1 to ref-$i.`n" }
    $ask += "`nIMAGE BRIEF:`n" + $prompt
}

$last = Join-Path $work 'last-message.txt'
$codexArgs = "exec --ephemeral --skip-git-repo-check -s workspace-write -C `"$work`" -o `"$last`""
if ($Model) { $codexArgs += " -m `"$Model`"" }
$codexArgs += "$refArgs -"
$run = Invoke-Codex $codex $codexArgs $ask $TimeoutSec

$reply = ''
if (Test-Path -LiteralPath $last) { $reply = [IO.File]::ReadAllText($last, $utf8).Trim() }
$result = Join-Path $work 'result.png'

if ($Check) {
    if ($reply -match '\bTOOL_AVAILABLE\b') { Stop-With 0 'READY: Codex says it can generate images.' }
    if ($reply -match 'TOOL_UNAVAILABLE') { Stop-With 4 'TOOL_UNAVAILABLE: this Codex account or session has no image tool.' }
    if ($run.TimedOut) { Stop-With 6 "TIMED_OUT after $TimeoutSec s." }
    Stop-With 5 ("FAILED: unclear answer. Codex said: $reply")
}
if (-not (Test-Path -LiteralPath $result)) {
    if ($reply -match 'TOOL_UNAVAILABLE') { Stop-With 4 'TOOL_UNAVAILABLE: this Codex account or session has no image tool.' }
    if ($run.TimedOut) { Stop-With 6 "TIMED_OUT after $TimeoutSec s. Work folder: $work" }
    $tail = $run.Text.Trim(); if ($tail.Length -gt 1200) { $tail = $tail.Substring($tail.Length - 1200) }
    Stop-With 5 "FAILED: no image came back (exit $($run.Code)). Work folder: $work`n$tail"
}

$head = New-Object byte[] 26
$fs = [IO.File]::OpenRead($result); $n = $fs.Read($head, 0, 26); $fs.Close()
if ($n -lt 26 -or $head[0] -ne 0x89 -or $head[1] -ne 0x50 -or $head[2] -ne 0x4E -or $head[3] -ne 0x47) { Stop-With 5 "FAILED: result.png is not a PNG. Work folder: $work" }
$w = ([int]$head[18] * 256) + $head[19]; $h = ([int]$head[22] * 256) + $head[23]
$alpha = ($head[25] -eq 4 -or $head[25] -eq 6)

$dir = Split-Path $outPath; New-Item -ItemType Directory -Force -Path $dir | Out-Null
$stem = [IO.Path]::GetFileNameWithoutExtension($outPath); $target = $outPath; $v = 2
while (Test-Path -LiteralPath $target) { $target = Join-Path $dir "$stem-v$v.png"; $v++ }
Copy-Item -LiteralPath $result -Destination $target
# The image is saved: clear this run's temp folder (its own files only) so the system drive does not fill up.
Get-ChildItem -LiteralPath $work -File -Force | Remove-Item -Force -ErrorAction SilentlyContinue
if (-not (Get-ChildItem -LiteralPath $work -Force)) { Remove-Item -LiteralPath $work -Force -ErrorAction SilentlyContinue }
Write-Output "SAVED: $($target.Substring($root.Length + 1).Replace('\', '/'))"
Write-Output "SIZE: ${w}x${h}  ALPHA_CHANNEL: $alpha"
exit 0
