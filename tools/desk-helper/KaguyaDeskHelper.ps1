# Kaguya Desk helper (12 Dec 2026): the desk as part of the laptop.
#  - Ctrl+Alt+K from anywhere: the desk comes to the front with the chat open, ready to type. Press it again to go back.
#  - If the desk isn't open, it opens in its own window in your normal browser profile (Brave first; same data, same lecture PDFs).
#  - A tray icon (bottom right): open the desk, talk to them, or quit.
# Notifications come from the desk itself (Settings → Laptop notifications), so nothing here reads your data. At login the helper opens the desk
# minimised, so its notifications keep coming all day.
# Built only from what ships with Windows (PowerShell and .NET): nothing to download.
param([switch]$Test, [switch]$Quiet)

$ErrorActionPreference = 'Stop'
$DeskUrl = 'https://anonymoussouss-max.github.io/studying/'
$Title = 'Kaguya Desk'   # every desk window's title contains this

Add-Type -AssemblyName System.Windows.Forms, System.Drawing
Add-Type -ReferencedAssemblies System.Windows.Forms -TypeDefinition @'
using System;
using System.Text;
using System.Runtime.InteropServices;
using System.Windows.Forms;

public class KdHotkeyWindow : NativeWindow, IDisposable {
    [DllImport("user32.dll")] static extern bool RegisterHotKey(IntPtr h, int id, uint mods, uint vk);
    [DllImport("user32.dll")] static extern bool UnregisterHotKey(IntPtr h, int id);
    public event EventHandler Pressed;
    public bool Ok;
    public KdHotkeyWindow(uint mods, uint vk) { CreateHandle(new CreateParams()); Ok = RegisterHotKey(Handle, 1, mods | 0x4000, vk); } // 0x4000: no auto-repeat
    protected override void WndProc(ref Message m) { if (m.Msg == 0x0312 && Pressed != null) Pressed(this, EventArgs.Empty); base.WndProc(ref m); }
    public void Dispose() { UnregisterHotKey(Handle, 1); DestroyHandle(); }
}

public static class KdWin {
    delegate bool EnumProc(IntPtr h, IntPtr p);
    [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr p);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
    [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int cmd);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
    [DllImport("user32.dll")] static extern void keybd_event(byte vk, byte scan, uint flags, UIntPtr extra);

    // the first visible top-level window whose title contains the text
    public static IntPtr Find(string text) {
        IntPtr found = IntPtr.Zero;
        EnumWindows(delegate (IntPtr h, IntPtr p) {
            if (!IsWindowVisible(h)) return true;
            StringBuilder sb = new StringBuilder(512); GetWindowText(h, sb, 512);
            if (sb.ToString().IndexOf(text, StringComparison.OrdinalIgnoreCase) >= 0) { found = h; return false; }
            return true;
        }, IntPtr.Zero);
        return found;
    }
    public static string TitleOf(IntPtr h) { StringBuilder sb = new StringBuilder(512); GetWindowText(h, sb, 512); return sb.ToString(); }
    public static bool IsFront(IntPtr h) { return h != IntPtr.Zero && GetForegroundWindow() == h; }
    public static void Hide(IntPtr h) { ShowWindow(h, 6); } // minimise: whatever you were doing comes back
    public static void Front(IntPtr h) {
        if (IsIconic(h)) ShowWindow(h, 9); // restore
        keybd_event(0x12, 0, 0, UIntPtr.Zero); keybd_event(0x12, 0, 2, UIntPtr.Zero); // a tap of Alt lets this process move focus
        SetForegroundWindow(h);
    }
}
'@

function Find-Browser {
  # the browser that holds your desk comes first: Brave, then Chrome, then Edge
  foreach ($exe in 'brave.exe', 'chrome.exe', 'msedge.exe') {
    foreach ($root in 'HKCU:', 'HKLM:') {
      $k = "$root\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\$exe"
      if (Test-Path $k) { $p = (Get-ItemProperty $k).'(default)'; if ($p -and (Test-Path $p)) { return $p } }
    }
  }
  foreach ($p in "$env:ProgramFiles\BraveSoftware\Brave-Browser\Application\brave.exe", "$env:LOCALAPPDATA\BraveSoftware\Brave-Browser\Application\brave.exe", "$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") {
    if (Test-Path $p) { return $p }
  }
  return $null
}
$Browser = Find-Browser

function Open-Desk([switch]$Chat) {
  $h = [KdWin]::Find($Title)
  if ($h -ne [IntPtr]::Zero) {
    [KdWin]::Front($h)
    if ($Chat) { Start-Sleep -Milliseconds 250; [System.Windows.Forms.SendKeys]::SendWait('^%+{F9}') } # the desk opens its chat on Ctrl+Alt+Shift+F9
    return
  }
  if (-not $Browser) { [System.Windows.Forms.MessageBox]::Show("Brave or Chrome wasn't found, so the desk can't open in its own window.", 'Kaguya Desk') | Out-Null; return }
  # its own app-style window, in your normal browser profile: the same saved desk as your browser tab
  Start-Process -FilePath $Browser -ArgumentList "--app=$DeskUrl"
  if ($Chat) {
    for ($i = 0; $i -lt 40; $i++) { Start-Sleep -Milliseconds 250; $h = [KdWin]::Find($Title); if ($h -ne [IntPtr]::Zero) { break } }
    if ($h -ne [IntPtr]::Zero) { Start-Sleep -Seconds 3; [KdWin]::Front($h); Start-Sleep -Milliseconds 250; [System.Windows.Forms.SendKeys]::SendWait('^%+{F9}') }
  }
}

# the wake-up core (12 Dec 2026): the desk full screen with its sigil and the day read out; Ctrl+Alt+J, the tray menu, or at login
function Wake-Desk {
  $h = [KdWin]::Find($Title)
  if ($h -ne [IntPtr]::Zero) { [KdWin]::Front($h); Start-Sleep -Milliseconds 250; [System.Windows.Forms.SendKeys]::SendWait('^%+{F8}'); return }
  if ($Browser) { Start-Process -FilePath $Browser -ArgumentList "--app=$($DeskUrl)?wake=1", '--start-maximized' }
}

function Toggle-Desk {
  $h = [KdWin]::Find($Title)
  if ([KdWin]::IsFront($h)) { [KdWin]::Hide($h) } else { Open-Desk -Chat }
}

if ($Test) {
  # a dry check: everything compiles, the browser is found, and an open desk window is seen. No hotkey, no tray, no windows moved.
  $h = [KdWin]::Find($Title)
  "browser: " + $(if ($Browser) { 'found' } else { 'missing' })
  "desk window: " + $(if ($h -ne [IntPtr]::Zero) { [KdWin]::TitleOf($h) } else { 'none open' })
  $k = New-Object KdHotkeyWindow 0x0002, 0x7A  # Ctrl+F11, released straight away: checks registration works
  "hotkey registration works: " + $k.Ok
  $k.Dispose()
  return
}

# one helper at a time
$created = $false
$mutex = New-Object System.Threading.Mutex($true, 'KaguyaDeskHelper', [ref]$created)
if (-not $created) { return }

[System.Windows.Forms.Application]::EnableVisualStyles()
$tray = New-Object System.Windows.Forms.NotifyIcon
$iconPath = Join-Path $PSScriptRoot 'icon.png'
if (Test-Path $iconPath) { $tray.Icon = [System.Drawing.Icon]::FromHandle(([System.Drawing.Bitmap]::new($iconPath)).GetHicon()) } else { $tray.Icon = [System.Drawing.SystemIcons]::Application }
$tray.Text = 'Kaguya Desk · Ctrl+Alt+K'
$menu = New-Object System.Windows.Forms.ContextMenuStrip
$null = $menu.Items.Add('Open the desk', $null, { Open-Desk })
$null = $menu.Items.Add('Talk to Iroha and Kaguya (Ctrl+Alt+K)', $null, { Open-Desk -Chat })
$null = $menu.Items.Add('Wake-up core (Ctrl+Alt+J)', $null, { Wake-Desk })
$null = $menu.Items.Add('-')
$null = $menu.Items.Add('Quit the helper', $null, { $tray.Visible = $false; [System.Windows.Forms.Application]::Exit() })
$tray.ContextMenuStrip = $menu
$tray.add_MouseClick({ param($s, $e) if ($e.Button -eq [System.Windows.Forms.MouseButtons]::Left) { Toggle-Desk } })
$tray.Visible = $true

$hot = New-Object KdHotkeyWindow 0x0003, 0x4B   # Ctrl (2) + Alt (1) + K
$hot.add_Pressed({ Toggle-Desk })
$wakeKey = New-Object KdHotkeyWindow 0x0003, 0x4A   # Ctrl + Alt + J
$wakeKey.add_Pressed({ Wake-Desk })
if ($hot.Ok) { $tray.ShowBalloonTip(4000, 'Kaguya Desk', 'Ctrl+Alt+K brings the desk up with the chat open. Press it again to go back.', 'Info') }
else { $tray.ShowBalloonTip(6000, 'Kaguya Desk', 'Ctrl+Alt+K is taken by another app. Click this tray icon to open the desk instead.', 'Warning') }

# at login the desk wakes up full screen with the wake-up core (it also keeps the notifications running); -Quiet opens it hidden instead
if ([KdWin]::Find($Title) -eq [IntPtr]::Zero -and $Browser) {
  if ($Quiet) {
    Start-Process -FilePath $Browser -ArgumentList "--app=$DeskUrl"
    for ($i = 0; $i -lt 60; $i++) { Start-Sleep -Milliseconds 250; $h = [KdWin]::Find($Title); if ($h -ne [IntPtr]::Zero) { [KdWin]::Hide($h); break } }
  } else { Wake-Desk }
}

[System.Windows.Forms.Application]::Run()
$hot.Dispose(); $tray.Dispose(); $mutex.ReleaseMutex()
