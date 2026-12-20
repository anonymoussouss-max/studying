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
using System.IO.Pipes;
using System.IO;
using System.Threading;
using System.Diagnostics;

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

// Discord Rich Presence over the local IPC pipe. The helper sets "Studying" while the desk window is open.
public class KdDiscord : IDisposable {
    private NamedPipeClientStream pipe;
    private readonly string clientId;
    private readonly int pid;
    private volatile bool connected;
    private long start;
    private readonly object writeLock = new object();
    private readonly string logPath;

    public KdDiscord(string clientId, string logPath) {
        this.clientId = clientId;
        this.logPath = logPath;
        this.pid = Process.GetCurrentProcess().Id;
    }

    private void Log(string msg) {
        try { if (!string.IsNullOrEmpty(logPath)) File.AppendAllText(logPath, DateTime.Now.ToString("HH:mm:ss") + " " + msg + "\r\n"); } catch { }
    }

    public bool Connected { get { return connected; } }

    public bool Connect() {
        if (connected) return true;
        Log("connect attempt");
        for (int i = 0; i < 10; i++) {
            NamedPipeClientStream p = null;
            try {
                p = new NamedPipeClientStream(".", "discord-ipc-" + i, PipeDirection.InOut, PipeOptions.None);
                p.Connect(200);
                pipe = p;
                Send(0, "{\"v\":1,\"client_id\":\"" + clientId + "\"}");
                string resp = Read();
                if (resp != null && resp.IndexOf("\"evt\":\"READY\"", StringComparison.Ordinal) >= 0) {
                    connected = true;
                    Log("connected on discord-ipc-" + i);
                    return true;
                }
                p.Dispose();
                pipe = null;
            } catch {
                if (p != null) { try { p.Dispose(); } catch { } }
                pipe = null;
            }
        }
        Log("connect failed");
        return false;
    }

    // Read one response, answering any PING frames Discord sends in the meantime.
    private string ReadResponse() {
        for (int i = 0; i < 8; i++) {
            string msg = Read();
            if (msg == null) { connected = false; return null; }
            if (msg.IndexOf("\"cmd\":\"PING\"", StringComparison.Ordinal) >= 0) { Send(4, "{}"); continue; }
            return msg;
        }
        return null;
    }

    private void Send(int op, string json) {
        if (pipe == null) return;
        byte[] bytes = Encoding.UTF8.GetBytes(json);
        byte[] header = new byte[8];
        BitConverter.GetBytes(op).CopyTo(header, 0);
        BitConverter.GetBytes(bytes.Length).CopyTo(header, 4);
        lock (writeLock) {
            pipe.Write(header, 0, 8);
            pipe.Write(bytes, 0, bytes.Length);
            pipe.Flush();
        }
    }

    private string Read() {
        if (pipe == null) return null;
        byte[] header = new byte[8];
        int read = 0;
        while (read < 8) {
            int n = pipe.Read(header, read, 8 - read);
            if (n <= 0) return null;
            read += n;
        }
        int len = BitConverter.ToInt32(header, 4);
        if (len < 0 || len > 1048576) return null;
        byte[] payload = new byte[len];
        read = 0;
        while (read < len) {
            int n = pipe.Read(payload, read, len - read);
            if (n <= 0) return null;
            read += n;
        }
        return Encoding.UTF8.GetString(payload);
    }

    public bool SetActivity(string details, string state) {
        if (!connected) return false;
        if (start == 0) start = (long)(DateTime.UtcNow - new DateTime(1970, 1, 1)).TotalMilliseconds;
        string activity = "{\"details\":\"" + Escape(details) + "\",\"state\":\"" + Escape(state) + "\",\"timestamps\":{\"start\":" + start + "},\"assets\":{\"large_image\":\"images\",\"large_text\":\"Kaguya Desk\"},\"instance\":true}";
        string json = "{\"cmd\":\"SET_ACTIVITY\",\"args\":{\"pid\":" + pid + ",\"activity\":" + activity + "},\"nonce\":\"" + Guid.NewGuid().ToString() + "\"}";
        try {
            Send(1, json);
            string resp = ReadResponse();
            if (resp != null && resp.IndexOf("\"evt\":\"ERROR\"", StringComparison.Ordinal) >= 0) Log("set activity error: " + resp);
            return true;
        } catch { connected = false; Log("set activity failed"); return false; }
    }

    public void Clear() {
        if (!connected) return;
        string json = "{\"cmd\":\"SET_ACTIVITY\",\"args\":{\"pid\":" + pid + ",\"activity\":null},\"nonce\":\"" + Guid.NewGuid().ToString() + "\"}";
        try { Send(1, json); ReadResponse(); Log("cleared"); } catch { connected = false; }
        start = 0;
    }

    private static string Escape(string s) {
        if (s == null) return "";
        return s.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\n", "\\n").Replace("\r", "\\r");
    }

    public void Dispose() {
        connected = false;
        // The reader thread may be blocked in Read(); closing the pipe here can wait on it.
        // The process exit closes the handle, and Discord clears the activity when the pipe goes away.
    }
}
'@

function Find-Desk {
  # the desk's title is "Kaguya Desk" on the main view, "In session · <subject>" while a session is open,
  # and "...No.1? 🌙" while its tab is hidden
  $h = [KdWin]::Find($Title)
  if ($h -eq [IntPtr]::Zero) { $h = [KdWin]::Find('In session') }
  if ($h -eq [IntPtr]::Zero) { $h = [KdWin]::Find('No.1?') }
  return $h
}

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

# Local AI services: OpenJarvis and the desk bridge, started at login and kept alive.
$JarvisExe = Join-Path $env:LOCALAPPDATA 'OpenJarvis\src\.venv\Scripts\jarvis.exe'
$NodeExe = (Get-Command node -ErrorAction SilentlyContinue).Source
if (-not $NodeExe) { $NodeExe = 'C:\Program Files\nodejs\node.exe' }
$BridgeScript = Join-Path $PSScriptRoot 'openjarvis-bridge.cjs'
function Start-AiServices {
  if (Test-Path $JarvisExe) {
    $running = Get-CimInstance Win32_Process -Filter "Name='jarvis.exe'" | Where-Object { $_.CommandLine -like '*serve*' }
    if (-not $running) {
      $outLog = Join-Path $PSScriptRoot 'openjarvis.log'
      $errLog = Join-Path $PSScriptRoot 'openjarvis.err.log'
      Start-Process -FilePath $JarvisExe -ArgumentList 'serve', '--host', '127.0.0.1', '--port', '8000' -WindowStyle Hidden -RedirectStandardOutput $outLog -RedirectStandardError $errLog
    }
  }
  if ($NodeExe -and (Test-Path $BridgeScript)) {
    $running = Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object { $_.CommandLine -like '*openjarvis-bridge.cjs*' }
    if (-not $running) { Start-Process -FilePath $NodeExe -ArgumentList "`"$BridgeScript`"" -WindowStyle Hidden }
  }
}

# Discord Rich Presence: put your Discord application ID in discord-client-id.txt next to this script.
$DiscordIdFile = Join-Path $PSScriptRoot 'discord-client-id.txt'
$DiscordId = ''
if (Test-Path $DiscordIdFile) { $DiscordId = (Get-Content $DiscordIdFile -Raw).Trim() }
$script:Discord = $null
if ($DiscordId) { $script:Discord = New-Object KdDiscord -ArgumentList $DiscordId, (Join-Path $PSScriptRoot 'discord-presence.log') }

function Open-Desk([switch]$Chat) {
  $h = Find-Desk
  if ($h -ne [IntPtr]::Zero) {
    [KdWin]::Front($h)
    if ($Chat) { Start-Sleep -Milliseconds 250; [System.Windows.Forms.SendKeys]::SendWait('^%+{F9}') } # the desk opens its chat on Ctrl+Alt+Shift+F9
    return
  }
  if (-not $Browser) { [System.Windows.Forms.MessageBox]::Show("Brave or Chrome wasn't found, so the desk can't open in its own window.", 'Kaguya Desk') | Out-Null; return }
  # its own app-style window, in your normal browser profile: the same saved desk as your browser tab
  Start-Process -FilePath $Browser -ArgumentList "--app=$DeskUrl"
  if ($Chat) {
    for ($i = 0; $i -lt 40; $i++) { Start-Sleep -Milliseconds 250; $h = Find-Desk; if ($h -ne [IntPtr]::Zero) { break } }
    if ($h -ne [IntPtr]::Zero) { Start-Sleep -Seconds 3; [KdWin]::Front($h); Start-Sleep -Milliseconds 250; [System.Windows.Forms.SendKeys]::SendWait('^%+{F9}') }
  }
}

# the wake-up core (12 Dec 2026): the desk full screen with its sigil and the day read out; Ctrl+Alt+J, the tray menu, or at login
function Wake-Desk {
  $h = Find-Desk
  if ($h -ne [IntPtr]::Zero) { [KdWin]::Front($h); Start-Sleep -Milliseconds 250; [System.Windows.Forms.SendKeys]::SendWait('^%+{F8}'); return }
  if ($Browser) { Start-Process -FilePath $Browser -ArgumentList "--app=$($DeskUrl)?wake=1", '--start-maximized' }
}

function Toggle-Desk {
  $h = Find-Desk
  if ([KdWin]::IsFront($h)) { [KdWin]::Hide($h) } else { Open-Desk -Chat }
}

if ($Test) {
  # a dry check: everything compiles, the browser is found, and an open desk window is seen. No hotkey, no tray, no windows moved.
  $h = Find-Desk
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
$discordItem = New-Object System.Windows.Forms.ToolStripMenuItem('Discord presence')
$discordItem.Checked = $true
$discordItem.add_Click({ $discordItem.Checked = -not $discordItem.Checked; if (-not $discordItem.Checked -and $script:Discord) { $script:Discord.Clear() } })
$menu.Items.Add($discordItem) | Out-Null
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

# Discord presence: "Studying" while the desk window is open and not minimised
$discordTimer = New-Object System.Windows.Forms.Timer
$discordTimer.Interval = 5000
$discordTimer.add_Tick({
  if (-not $script:Discord -or -not $discordItem.Checked) { return }
  $h = Find-Desk
  $open = $h -ne [IntPtr]::Zero
  if ($open) {
    if (-not $script:Discord.Connected) { $script:Discord.Connect() | Out-Null }
    if ($script:Discord.Connected) { $script:Discord.SetActivity('Studying', 'Kaguya Desk') | Out-Null }
  } elseif ($script:Discord.Connected) { $script:Discord.Clear() }
})
$discordTimer.Start()

# Local AI services: start at login and keep them alive
Start-AiServices
$aiTimer = New-Object System.Windows.Forms.Timer
$aiTimer.Interval = 60000
$aiTimer.add_Tick({ Start-AiServices })
$aiTimer.Start()

# at login the desk wakes up full screen with the wake-up core (it also keeps the notifications running); -Quiet opens it hidden instead
if (Find-Desk -eq [IntPtr]::Zero -and $Browser) {
  if ($Quiet) {
    Start-Process -FilePath $Browser -ArgumentList "--app=$DeskUrl"
    for ($i = 0; $i -lt 60; $i++) { Start-Sleep -Milliseconds 250; $h = Find-Desk; if ($h -ne [IntPtr]::Zero) { [KdWin]::Hide($h); break } }
  } else { Wake-Desk }
}

[System.Windows.Forms.Application]::Run()
$aiTimer.Stop()
$discordTimer.Stop()
if ($script:Discord) { $script:Discord.Dispose() }
$hot.Dispose(); $tray.Dispose(); $mutex.ReleaseMutex()
