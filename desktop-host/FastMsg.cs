using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

namespace FastMsgHost
{
    internal static class Program
    {
        private const string MutexName = "Local\\FastMsgAppSingletonV1";
        private const string ShowEventName = "Local\\FastMsgAppShowV1";

        [STAThread]
        private static void Main()
        {
            try { NativeWin32.SetProcessDPIAware(); } catch { }

            bool createdNew;
            using (Mutex mutex = new Mutex(true, MutexName, out createdNew))
            {
                if (!createdNew)
                {
                    try
                    {
                        using (EventWaitHandle ev = EventWaitHandle.OpenExisting(ShowEventName))
                        {
                            ev.Set();
                        }
                    }
                    catch { }
                    return;
                }

                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                Application.Run(new HostContext());
            }
        }
    }

    internal static class NativeWin32
    {
        public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
        public delegate void WinEventDelegate(IntPtr hWinEventHook, uint eventType, IntPtr hwnd, int idObject, int idChild, uint dwEventThread, uint dwmsEventTime);

        public const int WM_HOTKEY = 0x0312;
        public const int WM_CLOSE = 0x0010;
        public const int WM_NCLBUTTONDOWN = 0x00A1;
        public const int HTCAPTION = 2;

        public const uint MOD_ALT = 0x0001;
        public const uint MOD_CONTROL = 0x0002;
        public const uint MOD_SHIFT = 0x0004;
        public const uint MOD_WIN = 0x0008;
        public const uint MOD_NOREPEAT = 0x4000;

        public const int GWL_STYLE = -16;
        public const int GWLP_HWNDPARENT = -8;
        public const int WS_THICKFRAME = 0x00040000;
        public const int WS_MINIMIZEBOX = 0x00020000;
        public const int WS_MAXIMIZEBOX = 0x00010000;

        public const int SW_HIDE = 0;
        public const int SW_SHOW = 5;
        public const int SW_RESTORE = 9;

        public const uint SWP_NOSIZE = 0x0001;
        public const uint SWP_NOMOVE = 0x0002;
        public const uint SWP_NOZORDER = 0x0004;
        public const uint SWP_NOACTIVATE = 0x0010;
        public const uint SWP_FRAMECHANGED = 0x0020;

        public const uint EVENT_OBJECT_LOCATIONCHANGE = 0x800B;
        public const uint EVENT_OBJECT_DESTROY = 0x8001;
        public const uint EVENT_SYSTEM_FOREGROUND = 0x0003;
        public const uint WINEVENT_OUTOFCONTEXT = 0x0000;

        [StructLayout(LayoutKind.Sequential)]
        public struct RECT
        {
            public int Left, Top, Right, Bottom;
        }

        [DllImport("user32.dll")]
        public static extern bool SetProcessDPIAware();

        [DllImport("user32.dll", SetLastError = true)]
        public static extern bool RegisterHotKey(IntPtr hWnd, int id, uint fsModifiers, uint vk);

        [DllImport("user32.dll", SetLastError = true)]
        public static extern bool UnregisterHotKey(IntPtr hWnd, int id);

        [DllImport("user32.dll")]
        public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        public static extern int GetClassName(IntPtr hWnd, StringBuilder lpClassName, int nMaxCount);

        [DllImport("user32.dll")]
        public static extern bool IsWindow(IntPtr hWnd);

        [DllImport("user32.dll")]
        public static extern bool IsWindowVisible(IntPtr hWnd);

        [DllImport("user32.dll")]
        public static extern bool IsIconic(IntPtr hWnd);

        [DllImport("user32.dll")]
        public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

        [DllImport("user32.dll")]
        public static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);

        [DllImport("user32.dll")]
        public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);

        [DllImport("user32.dll", EntryPoint = "GetWindowLong")]
        private static extern int GetWindowLong32(IntPtr hWnd, int nIndex);

        [DllImport("user32.dll", EntryPoint = "GetWindowLongPtr")]
        private static extern IntPtr GetWindowLongPtr64(IntPtr hWnd, int nIndex);

        [DllImport("user32.dll", EntryPoint = "SetWindowLong")]
        private static extern int SetWindowLong32(IntPtr hWnd, int nIndex, int dwNewLong);

        [DllImport("user32.dll", EntryPoint = "SetWindowLongPtr")]
        private static extern IntPtr SetWindowLongPtr64(IntPtr hWnd, int nIndex, IntPtr dwNewLong);

        public static long GetWindowLongPtr(IntPtr hWnd, int nIndex)
        {
            return IntPtr.Size == 8 ? GetWindowLongPtr64(hWnd, nIndex).ToInt64() : GetWindowLong32(hWnd, nIndex);
        }

        public static void SetWindowLongPtr(IntPtr hWnd, int nIndex, long dwNewLong)
        {
            if (IntPtr.Size == 8) SetWindowLongPtr64(hWnd, nIndex, new IntPtr(dwNewLong));
            else SetWindowLong32(hWnd, nIndex, (int)dwNewLong);
        }

        [DllImport("user32.dll")]
        public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);

        [DllImport("user32.dll")]
        public static extern bool SetForegroundWindow(IntPtr hWnd);

        [DllImport("user32.dll")]
        public static extern bool BringWindowToTop(IntPtr hWnd);

        [DllImport("user32.dll")]
        public static extern bool ReleaseCapture();

        [DllImport("user32.dll")]
        public static extern IntPtr SendMessage(IntPtr hWnd, int Msg, IntPtr wParam, IntPtr lParam);

        [DllImport("user32.dll")]
        public static extern bool PostMessage(IntPtr hWnd, int Msg, IntPtr wParam, IntPtr lParam);

        [DllImport("user32.dll")]
        public static extern IntPtr SetWinEventHook(uint eventMin, uint eventMax, IntPtr hmodWinEventProc, WinEventDelegate lpfnWinEventProc, uint idProcess, uint idThread, uint dwFlags);

        [DllImport("user32.dll")]
        public static extern bool UnhookWinEvent(IntPtr hWinEventHook);

        [DllImport("kernel32.dll", SetLastError = true)]
        public static extern bool SetHandleInformation(IntPtr hObject, uint dwMask, uint dwFlags);
    }

    internal sealed class HotkeySinkForm : Form
    {
        public event Action HotkeyPressed;
        private const int HOTKEY_ID = 1001;

        public HotkeySinkForm()
        {
            ShowInTaskbar = false;
            FormBorderStyle = FormBorderStyle.FixedToolWindow;
            WindowState = FormWindowState.Minimized;
            Opacity = 0;
            Size = new Size(1, 1);
            Load += (s, e) => Visible = false;
            CreateHandle();
        }

        public bool ApplyHotkey(string combo)
        {
            try { NativeWin32.UnregisterHotKey(Handle, HOTKEY_ID); } catch { }
            if (string.IsNullOrWhiteSpace(combo)) return true;

            uint mods;
            uint vk;
            if (!TryParseHotkey(combo, out mods, out vk)) return false;
            return NativeWin32.RegisterHotKey(Handle, HOTKEY_ID, mods | NativeWin32.MOD_NOREPEAT, vk);
        }

        public void ReleaseHotkey()
        {
            try { NativeWin32.UnregisterHotKey(Handle, HOTKEY_ID); } catch { }
        }

        protected override void WndProc(ref Message m)
        {
            if (m.Msg == NativeWin32.WM_HOTKEY && m.WParam.ToInt32() == HOTKEY_ID)
            {
                if (HotkeyPressed != null) HotkeyPressed();
            }
            base.WndProc(ref m);
        }

        private static bool TryParseHotkey(string combo, out uint mods, out uint vk)
        {
            mods = 0;
            vk = 0;
            string[] parts = combo.Split(new[] { '+' }, StringSplitOptions.RemoveEmptyEntries);
            if (parts.Length == 0) return false;

            string keyToken = null;
            for (int i = 0; i < parts.Length; i++)
            {
                string p = parts[i].Trim();
                if (p.Equals("Ctrl", StringComparison.OrdinalIgnoreCase) || p.Equals("Control", StringComparison.OrdinalIgnoreCase))
                    mods |= NativeWin32.MOD_CONTROL;
                else if (p.Equals("Alt", StringComparison.OrdinalIgnoreCase))
                    mods |= NativeWin32.MOD_ALT;
                else if (p.Equals("Shift", StringComparison.OrdinalIgnoreCase))
                    mods |= NativeWin32.MOD_SHIFT;
                else if (p.Equals("Meta", StringComparison.OrdinalIgnoreCase) || p.Equals("Win", StringComparison.OrdinalIgnoreCase))
                    mods |= NativeWin32.MOD_WIN;
                else
                    keyToken = p;
            }

            if (string.IsNullOrEmpty(keyToken)) return false;

            if (keyToken.Length == 1)
            {
                char ch = char.ToUpperInvariant(keyToken[0]);
                if (ch >= 'A' && ch <= 'Z') { vk = (uint)ch; return true; }
                if (ch >= '0' && ch <= '9') { vk = (uint)ch; return true; }
                if (ch == '/') { vk = 0xBF; return true; }
            }

            if (keyToken.Equals("Plus", StringComparison.OrdinalIgnoreCase)) { vk = 0xBB; return true; }
            if (keyToken.Equals("Space", StringComparison.OrdinalIgnoreCase)) { vk = 0x20; return true; }
            if (keyToken.Equals("Enter", StringComparison.OrdinalIgnoreCase)) { vk = 0x0D; return true; }
            if (keyToken.Equals("Tab", StringComparison.OrdinalIgnoreCase)) { vk = 0x09; return true; }

            if ((keyToken[0] == 'F' || keyToken[0] == 'f') && keyToken.Length >= 2)
            {
                int fnum;
                if (int.TryParse(keyToken.Substring(1), out fnum) && fnum >= 1 && fnum <= 24)
                {
                    vk = (uint)(0x70 + (fnum - 1));
                    return true;
                }
            }

            try
            {
                Keys parsed;
                if (Enum.TryParse<Keys>(keyToken, true, out parsed))
                {
                    vk = (uint)(parsed & Keys.KeyCode);
                    return vk != 0;
                }
            }
            catch { }

            return false;
        }
    }

    internal sealed class TitleBarOverlayForm : Form
    {
        private readonly Action _onCloseClicked;
        private readonly Icon _appIcon;
        private IntPtr _targetHwnd = IntPtr.Zero;
        private bool _closeHovered;
        private Rectangle _closeRect;

        public TitleBarOverlayForm(Icon appIcon, Action onCloseClicked)
        {
            _appIcon = appIcon;
            _onCloseClicked = onCloseClicked;

            FormBorderStyle = FormBorderStyle.None;
            ShowInTaskbar = false;
            DoubleBuffered = true;
            BackColor = Color.White;
            StartPosition = FormStartPosition.Manual;
            CreateHandle();
        }

        protected override CreateParams CreateParams
        {
            get
            {
                CreateParams cp = base.CreateParams;
                cp.ExStyle |= 0x00000080; // WS_EX_TOOLWINDOW
                return cp;
            }
        }

        public void BindToBrowser(IntPtr browserHwnd)
        {
            _targetHwnd = browserHwnd;
            if (browserHwnd != IntPtr.Zero && NativeWin32.IsWindow(browserHwnd))
            {
                // Make this title bar owned by browserHwnd so Windows keeps it strictly above browserHwnd's top strip
                NativeWin32.SetWindowLongPtr(Handle, NativeWin32.GWLP_HWNDPARENT, browserHwnd.ToInt64());
                SyncToBrowser();
            }
        }

        public void SyncToBrowser()
        {
            if (_targetHwnd == IntPtr.Zero || !NativeWin32.IsWindow(_targetHwnd)) return;
            if (!NativeWin32.IsWindowVisible(_targetHwnd) || NativeWin32.IsIconic(_targetHwnd))
            {
                if (Visible) Hide();
                return;
            }

            NativeWin32.RECT r;
            if (!NativeWin32.GetWindowRect(_targetHwnd, out r)) return;

            int scaleW = r.Right - r.Left;
            int barH = ScalePx(34);
            int padX = ScalePx(1);
            int w = Math.Max(100, scaleW - padX * 2);
            int x = r.Left + padX;
            int y = r.Top + padX;

            if (!Visible) Show();
            NativeWin32.SetWindowPos(Handle, IntPtr.Zero, x, y, w, barH, NativeWin32.SWP_NOZORDER | NativeWin32.SWP_NOACTIVATE);
            _closeRect = new Rectangle(w - ScalePx(42), 0, ScalePx(42), barH);
            Invalidate();
        }

        private int ScalePx(int px96)
        {
            using (Graphics g = CreateGraphics())
            {
                return (int)Math.Round(px96 * (g.DpiY / 96.0));
            }
        }

        protected override void OnMouseMove(MouseEventArgs e)
        {
            bool hov = _closeRect.Contains(e.Location);
            if (hov != _closeHovered)
            {
                _closeHovered = hov;
                Invalidate(_closeRect);
            }
            base.OnMouseMove(e);
        }

        protected override void OnMouseLeave(EventArgs e)
        {
            if (_closeHovered)
            {
                _closeHovered = false;
                Invalidate(_closeRect);
            }
            base.OnMouseLeave(e);
        }

        protected override void OnMouseDown(MouseEventArgs e)
        {
            if (e.Button == MouseButtons.Left)
            {
                if (_closeRect.Contains(e.Location))
                {
                    if (_onCloseClicked != null) _onCloseClicked();
                    return;
                }
                if (_targetHwnd != IntPtr.Zero && NativeWin32.IsWindow(_targetHwnd))
                {
                    NativeWin32.ReleaseCapture();
                    NativeWin32.SendMessage(_targetHwnd, NativeWin32.WM_NCLBUTTONDOWN, (IntPtr)NativeWin32.HTCAPTION, IntPtr.Zero);
                    return;
                }
            }
            base.OnMouseDown(e);
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            Graphics g = e.Graphics;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.Clear(Color.White);

            int iconSize = ScalePx(18);
            int padL = ScalePx(10);
            int iconY = (Height - iconSize) / 2;

            if (_appIcon != null)
            {
                g.DrawIcon(_appIcon, new Rectangle(padL, iconY, iconSize, iconSize));
            }

            using (Font f = new Font("Segoe UI", 9.5f, FontStyle.Regular))
            using (SolidBrush tb = new SolidBrush(Color.FromArgb(44, 48, 53)))
            {
                StringFormat sf = new StringFormat { LineAlignment = StringAlignment.Center };
                g.DrawString("Fast msg", f, tb, new RectangleF(padL + iconSize + ScalePx(7), 0, Width - _closeRect.Width - padL - iconSize, Height), sf);
            }

            if (_closeHovered)
            {
                using (SolidBrush hb = new SolidBrush(Color.FromArgb(232, 17, 35)))
                {
                    g.FillRectangle(hb, _closeRect);
                }
            }

            Color crossColor = _closeHovered ? Color.White : Color.FromArgb(68, 72, 78);
            int cx = _closeRect.Left + _closeRect.Width / 2;
            int cy = _closeRect.Top + _closeRect.Height / 2;
            int arm = ScalePx(5);
            using (Pen p = new Pen(crossColor, 1.4f))
            {
                g.DrawLine(p, cx - arm, cy - arm, cx + arm, cy + arm);
                g.DrawLine(p, cx + arm, cy - arm, cx - arm, cy + arm);
            }

            using (Pen bp = new Pen(Color.FromArgb(220, 223, 228)))
            {
                g.DrawLine(bp, 0, Height - 1, Width, Height - 1);
            }
        }
    }

    internal sealed class HostContext : ApplicationContext
    {
        private const int Port = 4174;
        private const string ShowEventName = "Local\\FastMsgAppShowV1";
        private const string RunRegPath = @"Software\Microsoft\Windows\CurrentVersion\Run";
        private const string RunRegName = "FastMsg";

        private readonly HotkeySinkForm _sink;
        private readonly TitleBarOverlayForm _titleBar;
        private readonly NotifyIcon _tray;
        private readonly MenuItem _hotkeyItem;
        private readonly MenuItem _startupItem;
        private readonly byte[] _htmlBytes;
        private readonly string _dataDir;
        private readonly string _hotkeyFile;
        private readonly object _mediaLock = new object();
        private readonly Dictionary<string, string> _deviceMediaMap = new Dictionary<string, string>();
        private TcpListener _listener;
        private volatile bool _running = true;
        private string _currentHotkey;
        private EventWaitHandle _showEvent;
        private IntPtr _browserHwnd = IntPtr.Zero;
        private IntPtr _winEventHook = IntPtr.Zero;
        private NativeWin32.WinEventDelegate _winEventDelegate;
        private DateTime _lastLaunchUtc = DateTime.MinValue;
        private System.Windows.Forms.Timer _attachTimer;

        public HostContext()
        {
            _dataDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "FastMsg");
            Directory.CreateDirectory(_dataDir);
            _hotkeyFile = Path.Combine(_dataDir, "hotkey.txt");
            _currentHotkey = LoadSavedHotkey();
            _htmlBytes = LoadEmbeddedHtmlBytes();

            Icon appIcon = null;
            try { appIcon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }

            _sink = new HotkeySinkForm();
            _sink.HotkeyPressed += OpenAppWindow;

            _titleBar = new TitleBarOverlayForm(appIcon, HideToTray);

            MenuItem openItem = new MenuItem("Open Fast msg", (s, e) => OpenAppWindow()) { DefaultItem = true };
            _hotkeyItem = new MenuItem("Shortcut: " + _currentHotkey) { Enabled = false };
            _startupItem = new MenuItem("Start with Windows", ToggleStartup) { Checked = IsStartupEnabled() };
            MenuItem exitItem = new MenuItem("Exit", (s, e) => Shutdown());

            _tray = new NotifyIcon
            {
                Icon = appIcon ?? SystemIcons.Application,
                Visible = true,
                Text = "Fast msg",
                ContextMenu = new ContextMenu(new[] { openItem, _hotkeyItem, new MenuItem("-"), _startupItem, exitItem })
            };
            _tray.DoubleClick += (s, e) => OpenAppWindow();

            UpdateHotkey(_currentHotkey);
            StartHttpServer();
            StartShowEventListener();
            OpenAppWindow();
        }

        private string LoadSavedHotkey()
        {
            try
            {
                if (File.Exists(_hotkeyFile))
                {
                    return File.ReadAllText(_hotkeyFile, Encoding.UTF8).Trim();
                }
            }
            catch { }
            return "Ctrl+Alt+F";
        }

        private void UpdateHotkey(string combo)
        {
            _currentHotkey = combo ?? "";
            try { File.WriteAllText(_hotkeyFile, _currentHotkey, Encoding.UTF8); } catch { }
            _sink.ApplyHotkey(_currentHotkey);
            string label = string.IsNullOrEmpty(_currentHotkey) ? "None" : _currentHotkey;
            _hotkeyItem.Text = "Shortcut: " + label;
            _tray.Text = "Fast msg (" + label + ")";
        }

        private static byte[] LoadEmbeddedHtmlBytes()
        {
            Assembly asm = Assembly.GetExecutingAssembly();
            using (Stream stream = asm.GetManifestResourceStream("FastMsg.html"))
            using (StreamReader reader = new StreamReader(stream, Encoding.UTF8))
            {
                string html = reader.ReadToEnd().Replace("<!--FASTMSG_RUNTIME-->", "<script>window.__FASTMSG_EXE__=true;</script>");
                return Encoding.UTF8.GetBytes(html);
            }
        }

        private string ScanDeviceMediaJson()
        {
            List<FileInfo> found = new List<FileInfo>();
            HashSet<string> seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

            string userProfile = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
            string[] roots =
            {
                Environment.GetFolderPath(Environment.SpecialFolder.MyPictures),
                Path.Combine(userProfile, "Downloads"),
                Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory)
            };

            for (int r = 0; r < roots.Length; r++)
            {
                if (!string.IsNullOrEmpty(roots[r]) && Directory.Exists(roots[r]))
                {
                    ScanFolder(roots[r], 0, 2, seen, found);
                }
            }

            found.Sort((a, b) => b.LastWriteTimeUtc.CompareTo(a.LastWriteTimeUtc));
            if (found.Count > 200) found.RemoveRange(200, found.Count - 200);

            StringBuilder sb = new StringBuilder();
            sb.Append('[');
            lock (_mediaLock)
            {
                _deviceMediaMap.Clear();
                for (int i = 0; i < found.Count; i++)
                {
                    FileInfo fi = found[i];
                    string id = "dev-" + i;
                    _deviceMediaMap[id] = fi.FullName;
                    string ext = fi.Extension.ToLowerInvariant();
                    string kind = ext == ".gif" ? "gif" : "sticker";
                    string mime = GetMimeForExt(ext);
                    if (i > 0) sb.Append(',');
                    sb.Append("{\"id\":\"").Append(id)
                      .Append("\",\"name\":\"").Append(EscapeJson(fi.Name))
                      .Append("\",\"kind\":\"").Append(kind)
                      .Append("\",\"mime\":\"").Append(mime)
                      .Append("\"}");
                }
            }
            sb.Append(']');
            return sb.ToString();
        }

        private static void ScanFolder(string dir, int depth, int maxDepth, HashSet<string> seen, List<FileInfo> results)
        {
            if (depth > maxDepth || results.Count >= 600) return;
            try
            {
                foreach (string file in Directory.EnumerateFiles(dir))
                {
                    string ext = Path.GetExtension(file).ToLowerInvariant();
                    if (ext == ".gif" || ext == ".png" || ext == ".webp" || ext == ".jpg" || ext == ".jpeg")
                    {
                        if (seen.Add(file))
                        {
                            try
                            {
                                FileInfo fi = new FileInfo(file);
                                if (fi.Length > 0 && fi.Length <= 25 * 1024 * 1024)
                                {
                                    results.Add(fi);
                                }
                            }
                            catch { }
                        }
                    }
                }
                if (depth < maxDepth)
                {
                    foreach (string sub in Directory.EnumerateDirectories(dir))
                    {
                        string name = Path.GetFileName(sub);
                        if (string.IsNullOrEmpty(name) || name[0] == '.' || name.Equals("node_modules", StringComparison.OrdinalIgnoreCase))
                            continue;
                        ScanFolder(sub, depth + 1, maxDepth, seen, results);
                    }
                }
            }
            catch { }
        }

        private static string GetMimeForExt(string ext)
        {
            if (ext == ".gif") return "image/gif";
            if (ext == ".png") return "image/png";
            if (ext == ".webp") return "image/webp";
            return "image/jpeg";
        }

        private static string EscapeJson(string s)
        {
            return s.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\r", "").Replace("\n", "");
        }

        private void StartHttpServer()
        {
            _listener = new TcpListener(IPAddress.Loopback, Port);
            NativeWin32.SetHandleInformation(_listener.Server.Handle, 1, 0);
            _listener.Start();
            Thread t = new Thread(() =>
            {
                while (_running)
                {
                    try
                    {
                        TcpClient client = _listener.AcceptTcpClient();
                        ThreadPool.QueueUserWorkItem(_ => HandleClient(client));
                    }
                    catch
                    {
                        if (!_running) break;
                    }
                }
            }) { IsBackground = true };
            t.Start();
        }

        private void HandleClient(TcpClient client)
        {
            using (client)
            {
                try
                {
                    client.ReceiveTimeout = 2000;
                    client.SendTimeout = 10000;
                    NetworkStream ns = client.GetStream();
                    byte[] buf = new byte[8192];
                    int read = ns.Read(buf, 0, buf.Length);
                    if (read <= 0) return;

                    string req = Encoding.UTF8.GetString(buf, 0, read);
                    int headerEnd = req.IndexOf("\r\n\r\n", StringComparison.Ordinal);
                    if (headerEnd < 0) return;

                    string head = req.Substring(0, headerEnd);
                    string[] lines = head.Split(new[] { "\r\n" }, StringSplitOptions.None);
                    if (lines.Length == 0) return;

                    string[] reqParts = lines[0].Split(' ');
                    if (reqParts.Length < 2) return;

                    string method = reqParts[0].ToUpperInvariant();
                    string rawUrl = reqParts[1];
                    int qIdx = rawUrl.IndexOf('?');
                    string path = qIdx >= 0 ? rawUrl.Substring(0, qIdx) : rawUrl;
                    string query = qIdx >= 0 ? rawUrl.Substring(qIdx + 1) : "";

                    if (method == "GET" && (path == "/" || path == "/index.html"))
                    {
                        WriteResponse(ns, "200 OK", "text/html; charset=utf-8", _htmlBytes, "no-store");
                    }
                    else if (method == "GET" && path == "/api/health")
                    {
                        byte[] json = Encoding.UTF8.GetBytes("{\"ok\":true}");
                        WriteResponse(ns, "200 OK", "application/json; charset=utf-8", json, "no-store");
                    }
                    else if (method == "GET" && path == "/api/device-media")
                    {
                        byte[] json = Encoding.UTF8.GetBytes(ScanDeviceMediaJson());
                        WriteResponse(ns, "200 OK", "application/json; charset=utf-8", json, "no-store");
                    }
                    else if (method == "GET" && path == "/api/device-media-file")
                    {
                        string id = ExtractQueryParam(query, "id");
                        string filePath = null;
                        lock (_mediaLock)
                        {
                            _deviceMediaMap.TryGetValue(id, out filePath);
                        }
                        if (!string.IsNullOrEmpty(filePath) && File.Exists(filePath))
                        {
                            byte[] data = File.ReadAllBytes(filePath);
                            string mime = GetMimeForExt(Path.GetExtension(filePath).ToLowerInvariant());
                            WriteResponse(ns, "200 OK", mime, data, "public, max-age=60");
                        }
                        else
                        {
                            byte[] notFound = Encoding.UTF8.GetBytes("Not Found");
                            WriteResponse(ns, "404 Not Found", "text/plain; charset=utf-8", notFound, "no-store");
                        }
                    }
                    else if (method == "POST" && path == "/api/hotkey-pause")
                    {
                        if (!_sink.IsDisposed)
                        {
                            _sink.BeginInvoke((Action)(() => _sink.ReleaseHotkey()));
                        }
                        byte[] okJson = Encoding.UTF8.GetBytes("{\"ok\":true}");
                        WriteResponse(ns, "200 OK", "application/json; charset=utf-8", okJson, "no-store");
                    }
                    else if (method == "POST" && path == "/api/hotkey")
                    {
                        int contentLength = 0;
                        for (int i = 1; i < lines.Length; i++)
                        {
                            if (lines[i].StartsWith("Content-Length:", StringComparison.OrdinalIgnoreCase))
                            {
                                int.TryParse(lines[i].Substring(15).Trim(), out contentLength);
                            }
                        }

                        string body = req.Substring(headerEnd + 4);
                        int bodyBytesRead = Encoding.UTF8.GetByteCount(body);
                        while (bodyBytesRead < contentLength)
                        {
                            int more = ns.Read(buf, 0, Math.Min(buf.Length, contentLength - bodyBytesRead));
                            if (more <= 0) break;
                            body += Encoding.UTF8.GetString(buf, 0, more);
                            bodyBytesRead += more;
                        }

                        string hotkey = ExtractJsonString(body, "hotkey");
                        if (!_sink.IsDisposed)
                        {
                            _sink.BeginInvoke((Action)(() => UpdateHotkey(hotkey)));
                        }
                        byte[] okJson = Encoding.UTF8.GetBytes("{\"ok\":true}");
                        WriteResponse(ns, "200 OK", "application/json; charset=utf-8", okJson, "no-store");
                    }
                    else
                    {
                        byte[] notFound = Encoding.UTF8.GetBytes("Not Found");
                        WriteResponse(ns, "404 Not Found", "text/plain; charset=utf-8", notFound, "no-store");
                    }
                }
                catch { }
            }
        }

        private static string ExtractQueryParam(string query, string key)
        {
            if (string.IsNullOrEmpty(query)) return "";
            string[] pairs = query.Split('&');
            for (int i = 0; i < pairs.Length; i++)
            {
                int eq = pairs[i].IndexOf('=');
                if (eq > 0 && pairs[i].Substring(0, eq) == key)
                {
                    return Uri.UnescapeDataString(pairs[i].Substring(eq + 1));
                }
            }
            return "";
        }

        private static string ExtractJsonString(string json, string key)
        {
            string pattern = "\"" + key + "\"";
            int idx = json.IndexOf(pattern, StringComparison.Ordinal);
            if (idx < 0) return "";
            int colon = json.IndexOf(':', idx + pattern.Length);
            if (colon < 0) return "";
            int q1 = json.IndexOf('"', colon + 1);
            if (q1 < 0) return "";
            int q2 = json.IndexOf('"', q1 + 1);
            if (q2 < 0) return "";
            return json.Substring(q1 + 1, q2 - q1 - 1).Trim();
        }

        private static void WriteResponse(NetworkStream ns, string status, string contentType, byte[] body, string cacheControl)
        {
            string headers =
                "HTTP/1.1 " + status + "\r\n" +
                "Content-Type: " + contentType + "\r\n" +
                "Content-Length: " + body.Length + "\r\n" +
                "Cache-Control: " + cacheControl + "\r\n" +
                "Connection: close\r\n\r\n";
            byte[] hBytes = Encoding.ASCII.GetBytes(headers);
            ns.Write(hBytes, 0, hBytes.Length);
            ns.Write(body, 0, body.Length);
        }

        private void StartShowEventListener()
        {
            _showEvent = new EventWaitHandle(false, EventResetMode.AutoReset, ShowEventName);
            Thread t = new Thread(() =>
            {
                while (_running)
                {
                    if (_showEvent.WaitOne())
                    {
                        if (!_running) break;
                        try { _sink.BeginInvoke((Action)OpenAppWindow); } catch { }
                    }
                }
            }) { IsBackground = true };
            t.Start();
        }

        private void HideToTray()
        {
            _titleBar.Hide();
            if (_browserHwnd != IntPtr.Zero && NativeWin32.IsWindow(_browserHwnd))
            {
                NativeWin32.ShowWindow(_browserHwnd, NativeWin32.SW_HIDE);
            }
        }

        private void OpenAppWindow()
        {
            if (_browserHwnd != IntPtr.Zero && NativeWin32.IsWindow(_browserHwnd))
            {
                if (!NativeWin32.IsWindowVisible(_browserHwnd))
                {
                    NativeWin32.ShowWindow(_browserHwnd, NativeWin32.SW_SHOW);
                }
                if (NativeWin32.IsIconic(_browserHwnd))
                {
                    NativeWin32.ShowWindow(_browserHwnd, NativeWin32.SW_RESTORE);
                }
                NativeWin32.SetForegroundWindow(_browserHwnd);
                NativeWin32.BringWindowToTop(_browserHwnd);
                _titleBar.SyncToBrowser();
                return;
            }

            if ((DateTime.UtcNow - _lastLaunchUtc).TotalMilliseconds < 2500)
            {
                return;
            }
            _lastLaunchUtc = DateTime.UtcNow;

            string url = "http://127.0.0.1:" + Port + "/";
            string browser = FindBrowserExe();
            try
            {
                if (browser != null)
                {
                    Process.Start(new ProcessStartInfo
                    {
                        FileName = browser,
                        Arguments = "--app=" + url + " --window-size=466,412",
                        UseShellExecute = true
                    });
                    StartAttachTimer();
                }
                else
                {
                    Process.Start(new ProcessStartInfo { FileName = url, UseShellExecute = true });
                }
            }
            catch { }
        }

        private static IntPtr FindFastMsgWindow()
        {
            IntPtr found = IntPtr.Zero;
            NativeWin32.EnumWindows((hwnd, lParam) =>
            {
                StringBuilder title = new StringBuilder(128);
                NativeWin32.GetWindowText(hwnd, title, title.Capacity);
                if (!string.Equals(title.ToString(), "Fast msg", StringComparison.Ordinal)) return true;

                StringBuilder cls = new StringBuilder(64);
                NativeWin32.GetClassName(hwnd, cls, cls.Capacity);
                if (cls.ToString().StartsWith("Chrome_WidgetWin", StringComparison.Ordinal))
                {
                    found = hwnd;
                    return false;
                }
                return true;
            }, IntPtr.Zero);
            return found;
        }

        private void StartAttachTimer()
        {
            if (_attachTimer != null)
            {
                _attachTimer.Stop();
                _attachTimer.Dispose();
            }
            int attempts = 0;
            _attachTimer = new System.Windows.Forms.Timer { Interval = 50 };
            _attachTimer.Tick += (s, e) =>
            {
                attempts++;
                IntPtr hwnd = FindFastMsgWindow();
                if (hwnd != IntPtr.Zero)
                {
                    _attachTimer.Stop();
                    _attachTimer.Dispose();
                    _attachTimer = null;
                    AttachTitleBar(hwnd);
                }
                else if (attempts >= 80)
                {
                    _attachTimer.Stop();
                    _attachTimer.Dispose();
                    _attachTimer = null;
                }
            };
            _attachTimer.Start();
        }

        private void AttachTitleBar(IntPtr hwnd)
        {
            _browserHwnd = hwnd;

            // Lock window size (remove resize border, minimize, maximize) while keeping native Chrome focus & typing
            long style = NativeWin32.GetWindowLongPtr(hwnd, NativeWin32.GWL_STYLE);
            style &= ~(long)(NativeWin32.WS_THICKFRAME | NativeWin32.WS_MINIMIZEBOX | NativeWin32.WS_MAXIMIZEBOX);
            NativeWin32.SetWindowLongPtr(hwnd, NativeWin32.GWL_STYLE, style);

            int w = 466;
            int h = 412;
            using (Graphics g = _sink.CreateGraphics())
            {
                w = (int)Math.Round(466 * (g.DpiX / 96.0));
                h = (int)Math.Round(412 * (g.DpiY / 96.0));
            }
            Rectangle wa = Screen.PrimaryScreen.WorkingArea;
            int x = wa.Left + (wa.Width - w) / 2;
            int y = wa.Top + (wa.Height - h) / 2;
            NativeWin32.SetWindowPos(hwnd, IntPtr.Zero, x, y, w, h, NativeWin32.SWP_NOZORDER | NativeWin32.SWP_FRAMECHANGED);

            _titleBar.BindToBrowser(hwnd);
            HookBrowserEvents(hwnd);
        }

        private void HookBrowserEvents(IntPtr hwnd)
        {
            if (_winEventHook != IntPtr.Zero)
            {
                try { NativeWin32.UnhookWinEvent(_winEventHook); } catch { }
                _winEventHook = IntPtr.Zero;
            }
            uint pid;
            uint tid = NativeWin32.GetWindowThreadProcessId(hwnd, out pid);
            if (pid == 0) return;

            _winEventDelegate = (hHook, eventType, eventHwnd, idObj, idChild, dwThread, dwTime) =>
            {
                if (eventHwnd != _browserHwnd) return;
                if (eventType == NativeWin32.EVENT_OBJECT_LOCATIONCHANGE && idObj == 0)
                {
                    if (!_sink.IsDisposed) _sink.BeginInvoke((Action)(() => _titleBar.SyncToBrowser()));
                }
                else if (eventType == NativeWin32.EVENT_OBJECT_DESTROY && idObj == 0)
                {
                    if (!_sink.IsDisposed) _sink.BeginInvoke((Action)(() =>
                    {
                        _browserHwnd = IntPtr.Zero;
                        _titleBar.Hide();
                    }));
                }
            };
            _winEventHook = NativeWin32.SetWinEventHook(
                NativeWin32.EVENT_OBJECT_DESTROY,
                NativeWin32.EVENT_OBJECT_LOCATIONCHANGE,
                IntPtr.Zero,
                _winEventDelegate,
                pid,
                tid,
                NativeWin32.WINEVENT_OUTOFCONTEXT
            );
        }

        private static string FindBrowserExe()
        {
            string pf86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
            string pf = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
            string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            string[] candidates =
            {
                Path.Combine(pf86, @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(pf, @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(pf, @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(pf86, @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(local, @"Google\Chrome\Application\chrome.exe")
            };
            for (int i = 0; i < candidates.Length; i++)
            {
                if (!string.IsNullOrEmpty(candidates[i]) && File.Exists(candidates[i]))
                    return candidates[i];
            }
            return null;
        }

        private static bool IsStartupEnabled()
        {
            try
            {
                using (RegistryKey key = Registry.CurrentUser.OpenSubKey(RunRegPath, false))
                {
                    return key != null && key.GetValue(RunRegName) != null;
                }
            }
            catch { return false; }
        }

        private void ToggleStartup(object sender, EventArgs e)
        {
            try
            {
                using (RegistryKey key = Registry.CurrentUser.OpenSubKey(RunRegPath, true))
                {
                    if (key == null) return;
                    if (_startupItem.Checked)
                    {
                        key.DeleteValue(RunRegName, false);
                        _startupItem.Checked = false;
                    }
                    else
                    {
                        key.SetValue(RunRegName, "\"" + Application.ExecutablePath + "\"");
                        _startupItem.Checked = true;
                    }
                }
            }
            catch { }
        }

        private void Shutdown()
        {
            _running = false;
            try { if (_attachTimer != null) _attachTimer.Stop(); } catch { }
            try { if (_winEventHook != IntPtr.Zero) NativeWin32.UnhookWinEvent(_winEventHook); } catch { }
            try { if (_showEvent != null) _showEvent.Set(); } catch { }
            try { if (_listener != null) _listener.Stop(); } catch { }
            if (_browserHwnd != IntPtr.Zero && NativeWin32.IsWindow(_browserHwnd))
            {
                try { NativeWin32.PostMessage(_browserHwnd, NativeWin32.WM_CLOSE, IntPtr.Zero, IntPtr.Zero); } catch { }
            }
            _sink.ReleaseHotkey();
            _titleBar.Dispose();
            _tray.Visible = false;
            _tray.Dispose();
            _sink.Dispose();
            ExitThread();
        }
    }
}
