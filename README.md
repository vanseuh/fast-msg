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

## Quick Start
- **Windows Desktop App**: Double-click `Fast-msg.exe` (uses your installed Chrome or Edge in `--app` mode and stays in the System Tray when closed).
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

## License
[MIT](LICENSE)
