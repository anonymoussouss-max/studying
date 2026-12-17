# Installs the Kaguya Desk helper for this Windows user (run it once; run it again to update).
#  - copies the helper to %USERPROFILE%\Kaguya Desk Helper
#  - starts it with Windows (a shortcut in your Startup folder) and adds it to the Start menu
#  - starts it now
# To remove it: run this with -Uninstall.
param([switch]$Uninstall)
$ErrorActionPreference = 'Stop'
$dest = Join-Path $env:USERPROFILE 'Kaguya Desk Helper'
$startup = [Environment]::GetFolderPath('Startup')
$programs = [Environment]::GetFolderPath('Programs')
$links = @((Join-Path $startup 'Kaguya Desk Helper.lnk'), (Join-Path $programs 'Kaguya Desk Helper.lnk'))

# stop a running helper first, so its files can be replaced
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -like '*KaguyaDeskHelper.ps1*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }

if ($Uninstall) {
  foreach ($l in $links) { if (Test-Path $l) { Remove-Item $l } }
  if (Test-Path $dest) { Remove-Item $dest -Recurse }
  'The Kaguya Desk helper is removed.'
  return
}

New-Item -ItemType Directory -Force $dest | Out-Null
Copy-Item (Join-Path $PSScriptRoot 'KaguyaDeskHelper.ps1') $dest -Force
$icon = Join-Path $PSScriptRoot '..\..\icon-192.png'
if (Test-Path $icon) { Copy-Item $icon (Join-Path $dest 'icon.png') -Force }
$discordId = Join-Path $PSScriptRoot 'discord-client-id.txt'
if (Test-Path $discordId) { Copy-Item $discordId $dest -Force }
$bridge = Join-Path $PSScriptRoot '..\openjarvis-bridge.cjs'
if (Test-Path $bridge) { Copy-Item $bridge $dest -Force }

$script = Join-Path $dest 'KaguyaDeskHelper.ps1'
$shell = New-Object -ComObject WScript.Shell
foreach ($l in $links) {
  $s = $shell.CreateShortcut($l)
  $s.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
  $s.Arguments = "-NoProfile -STA -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$script`""
  $s.WorkingDirectory = $dest
  $s.Description = 'Kaguya Desk: Ctrl+Alt+K brings the desk up'
  $s.Save()
}
Start-Process "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -ArgumentList "-NoProfile -STA -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$script`"" -WindowStyle Hidden
'Installed. Look for the desk icon by the clock (it may be under the ^ arrow). Press Ctrl+Alt+K to try it.'
