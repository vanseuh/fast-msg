$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Split-Path -Parent $root
$outApk = Join-Path $repoRoot 'Fast-msg.apk'

$jbrBin = 'C:\Program Files\Android\Android Studio\jbr\bin'
$javac = Join-Path $jbrBin 'javac.exe'
$keytool = Join-Path $jbrBin 'keytool.exe'
$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'

$sdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$buildTools = Get-ChildItem (Join-Path $sdk 'build-tools') | Sort-Object Name -Descending | Select-Object -First 1 -ExpandProperty FullName
$platformJar = Get-ChildItem (Join-Path $sdk 'platforms') | Sort-Object Name -Descending | Select-Object -First 1 | ForEach-Object { Join-Path $_.FullName 'android.jar' }

$aapt2 = Join-Path $buildTools 'aapt2.exe'
$d8 = Join-Path $buildTools 'd8.bat'
$zipalign = Join-Path $buildTools 'zipalign.exe'
$apksigner = Join-Path $buildTools 'apksigner.bat'

$buildDir = Join-Path $root 'build'
if (Test-Path $buildDir) { Remove-Item -Recurse -Force $buildDir }
$genDir = Join-Path $buildDir 'gen'
$clsDir = Join-Path $buildDir 'classes'
$dexDir = Join-Path $buildDir 'dex'
New-Item -ItemType Directory -Force $genDir, $clsDir, $dexDir | Out-Null

# Sync latest Fast-msg.html into android/assets
$rootHtml = Join-Path $repoRoot 'Fast-msg.html'
if (Test-Path $rootHtml) {
    Copy-Item $rootHtml (Join-Path $root 'assets\Fast-msg.html') -Force
}

$resZip = Join-Path $buildDir 'res.zip'
$unalignedApk = Join-Path $buildDir 'unaligned.apk'
$alignedApk = Join-Path $buildDir 'aligned.apk'

& $aapt2 compile --dir (Join-Path $root 'res') -o $resZip
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed" }

& $aapt2 link -o $unalignedApk -I $platformJar --manifest (Join-Path $root 'AndroidManifest.xml') -A (Join-Path $root 'assets') --java $genDir $resZip
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed" }

$javaFiles = @(
    Get-ChildItem (Join-Path $root 'src') -Filter '*.java' -Recurse | ForEach-Object { $_.FullName }
    Get-ChildItem $genDir -Filter '*.java' -Recurse | ForEach-Object { $_.FullName }
)
& $javac --release 8 -encoding UTF-8 -classpath $platformJar -d $clsDir @javaFiles
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

$classFiles = Get-ChildItem $clsDir -Filter '*.class' -Recurse | ForEach-Object { $_.FullName }
& $d8 --min-api 26 --lib $platformJar --output $dexDir @classFiles
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open($unalignedApk, [System.IO.Compression.ZipArchiveMode]::Update)
try {
    $dexPath = Join-Path $dexDir 'classes.dex'
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $dexPath, 'classes.dex') | Out-Null
} finally {
    $zip.Dispose()
}

& $zipalign -p -f 4 $unalignedApk $alignedApk
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

$keystore = Join-Path $root 'fastmsg-debug.jks'
if (-not (Test-Path $keystore)) {
    & $keytool -genkeypair -v -keystore $keystore -alias fastmsg -keyalg RSA -keysize 2048 -validity 10000 -storepass fastmsg -keypass fastmsg -dname "CN=Fast msg, O=vanseuh, C=IN"
    if ($LASTEXITCODE -ne 0) { throw "keytool failed" }
}

& $apksigner sign --ks $keystore --ks-pass pass:fastmsg --key-pass pass:fastmsg --ks-key-alias fastmsg --out $outApk $alignedApk
if ($LASTEXITCODE -ne 0) { throw "apksigner sign failed" }

& $apksigner verify --print-certs $outApk
if ($LASTEXITCODE -ne 0) { throw "apksigner verify failed" }

Get-Item $outApk | Select-Object Name, Length
