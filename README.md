# Fast msg

Lightweight, 100% offline quick-response app for Windows & web browsers — save quick messages, browse/upload GIFs & pictures, and copy emojis with minimal memory and negligible idle CPU usage.

## Features
- **Saved Messages**: Add (`+ New`), pin, edit, search, copy on click, and export/import JSON backups (`localStorage`).
- **GIFs & Stickers**: Upload or drag-and-drop local `.gif`, `.png`, `.webp`, `.jpg`, `.svg` files (`IndexedDB`), load folders in browser mode, or automatically view GIFs & pictures from your Windows device (`Pictures`, `Downloads`, `Desktop`) when using `Fast-msg.exe`.
- **Offline Emojis**: Built-in categorized & searchable offline emoji picker with a Recent strip.
- **Themes & Settings**: Switch between **Green & Grey** and flat **Dark** theme, toggle the mobile quick-open icon, and customize the global open-app shortcut (`Ctrl+Alt+F` by default).
- **Windows Desktop Host (`Fast-msg.exe`)**:
  - Single self-contained executable (~110 KB) compiled with .NET Framework (`csc.exe`).
  - Compact fixed `466×412` window with only a close (`×`) button that hides straight to the System Tray.
  - Global Windows hotkey (`RegisterHotKey`) to summon or hide-restore the window from anywhere.

- **Android Keyboard (`Fast-msg.apk`)**:
  - Lightweight (~50 KB) Android Input Method (`InputMethodService`) that fits directly inside your phone's keyboard.
  - Tap saved messages or emojis to insert straight into WhatsApp, Instagram, SMS, etc., and tap GIFs/stickers/device photos (`MediaStore`) to share via `commitContent`.
  - Includes a compact manager screen (`1. Enable Keyboard`, `2. Select Keyboard`, `Allow Media`) sharing storage with the keyboard.

## Quick Start
- **Windows Desktop App**: Double-click `Fast-msg.exe` (uses your installed Chrome or Edge in `--app` mode and stays in the System Tray when closed).
- **Android Keyboard**: Install `Fast-msg.apk` on Android 8.0+, open **Fast msg**, tap **1. Enable Keyboard**, then **2. Select Keyboard** (or switch keyboards via the keyboard icon while typing).
- **Standalone Offline HTML**: Double-click `Fast-msg.html` in any modern browser with no internet required.
- **Web Files**: Open `index.html` (with `styles.css` and `app.js`).

## Building `Fast-msg.exe` from Source
Requires Windows with .NET Framework 4.x (`csc.exe`) and Python 3 (to bundle `Fast-msg.html`):

```powershell
# 1. Bundle index.html + styles.css + app.js into Fast-msg.html
python -c "import re; h=open('index.html',encoding='utf-8').read(); c=open('styles.css',encoding='utf-8').read(); j=open('app.js',encoding='utf-8').read().replace('</script>',r'<\/script>'); h=re.sub(r'<link rel=\"stylesheet\" href=\"styles\.css(?:\?[^\"]*)?\" />',lambda _:'<style>\n'+c+'\n</style>',h); h=re.sub(r'<script src=\"app\.js(?:\?[^\"]*)?\"></script>',lambda _:'<!--FASTMSG_RUNTIME-->\n  <script>\n'+j+'\n</script>',h); open('Fast-msg.html','w',encoding='utf-8').write(h)"

# 2. Compile Fast-msg.exe
& "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /optimize+ "/out:Fast-msg.exe" "/win32icon:desktop-host\fastmsg.ico" "/resource:Fast-msg.html,FastMsg.html" /reference:System.dll,System.Drawing.dll,System.Windows.Forms.dll "desktop-host\FastMsg.cs"
```

## Building `Fast-msg.apk` from Source
Requires Android Studio / Android SDK (`build-tools` + `platforms`) and JBR (`javac`, `keytool`):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "android\build-apk.ps1"
```

## License
[MIT](LICENSE)
