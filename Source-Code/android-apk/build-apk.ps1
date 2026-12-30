$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$SourceDir = Split-Path -Parent $ScriptDir
$RepoRoot = Split-Path -Parent $SourceDir
$DistDir = Join-Path $SourceDir 'dist'
$OutDir = Join-Path $ScriptDir 'build-out'
$ApkOutput = Join-Path $RepoRoot 'apk\jobora-1.0.0.apk'

$SdkDir = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$BuildTools = Join-Path $SdkDir 'build-tools\36.0.0'
$AndroidJar = Join-Path $SdkDir 'platforms\android-36\android.jar'
$JbrBin = 'C:\Program Files\Android\Android Studio\jbr\bin'

$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'

$Aapt2 = Join-Path $BuildTools 'aapt2.exe'
$D8 = Join-Path $BuildTools 'd8.bat'
$ZipAlign = Join-Path $BuildTools 'zipalign.exe'
$ApkSigner = Join-Path $BuildTools 'apksigner.bat'
$Javac = Join-Path $JbrBin 'javac.exe'
$Keytool = Join-Path $JbrBin 'keytool.exe'

if (-not (Test-Path (Join-Path $DistDir 'index.html'))) {
  throw "dist/index.html not found. Run npm.cmd run build in Source-Code first."
}

if (Test-Path $OutDir) { Remove-Item -Recurse -Force $OutDir }
New-Item -ItemType Directory -Force -Path $OutDir, (Join-Path $OutDir 'compiled'), (Join-Path $OutDir 'gen'), (Join-Path $OutDir 'classes'), (Join-Path $OutDir 'dex'), (Join-Path $OutDir 'assets\www') | Out-Null

# 1. Copy production web bundle into assets/www
Copy-Item -Recurse -Force (Join-Path $DistDir '*') (Join-Path $OutDir 'assets\www')

# 2. Compile Android resources
& $Aapt2 compile --dir (Join-Path $ScriptDir 'res') -o (Join-Path $OutDir 'compiled\res.zip')
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed" }

# 3. Link resources + manifest + assets -> unsigned APK
& $Aapt2 link `
  -I $AndroidJar `
  --manifest (Join-Path $ScriptDir 'AndroidManifest.xml') `
  -A (Join-Path $OutDir 'assets') `
  -o (Join-Path $OutDir 'unsigned.apk') `
  --java (Join-Path $OutDir 'gen') `
  --auto-add-overlay `
  (Join-Path $OutDir 'compiled\res.zip')
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed" }

# 4. Compile Java sources + generated R.java
$JavaFiles = @(
  (Join-Path $ScriptDir 'src\com\jobora\app\MainActivity.java'),
  (Join-Path $OutDir 'gen\com\jobora\app\R.java')
)
& $Javac --release 11 -cp $AndroidJar -d (Join-Path $OutDir 'classes') @JavaFiles
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

# 5. Convert bytecode to classes.dex using d8
$ClassFiles = Get-ChildItem -Recurse -Path (Join-Path $OutDir 'classes') -Filter '*.class' | Select-Object -ExpandProperty FullName
& $D8 --lib $AndroidJar --min-api 24 --output (Join-Path $OutDir 'dex') @ClassFiles
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

# 6. Inject classes.dex AND normalize all ZIP entry separators to POSIX '/' for Android AssetManager
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$SrcZip = [System.IO.Compression.ZipFile]::OpenRead((Join-Path $OutDir 'unsigned.apk'))
$NormalizedApk = Join-Path $OutDir 'normalized.apk'
if (Test-Path $NormalizedApk) { Remove-Item -Force $NormalizedApk }
$DstZip = [System.IO.Compression.ZipFile]::Open($NormalizedApk, [System.IO.Compression.ZipArchiveMode]::Create)
foreach ($entry in $SrcZip.Entries) {
  $cleanName = $entry.FullName.Replace('\', '/')
  # Preserve STORE (uncompressed) for resources.arsc as required by Android
  $level = if ($cleanName -eq 'resources.arsc') {
    [System.IO.Compression.CompressionLevel]::NoCompression
  } else {
    [System.IO.Compression.CompressionLevel]::Optimal
  }
  $newEntry = $DstZip.CreateEntry($cleanName, $level)
  $inStream = $entry.Open()
  $outStream = $newEntry.Open()
  $inStream.CopyTo($outStream)
  $outStream.Dispose()
  $inStream.Dispose()
}
$SrcZip.Dispose()
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($DstZip, (Join-Path $OutDir 'dex\classes.dex'), 'classes.dex', [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
$DstZip.Dispose()

# 7. Align APK
& $ZipAlign -f -p 4 $NormalizedApk (Join-Path $OutDir 'aligned.apk')
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

# 8. Create local debug keystore if missing & sign APK
$Keystore = Join-Path $OutDir 'debug.keystore'
& $Keytool -genkeypair -v -keystore $Keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=JOBORA Debug,O=JOBORA,C=US" | Out-Null
if ($LASTEXITCODE -ne 0) { throw "keytool failed" }

New-Item -ItemType Directory -Force -Path (Split-Path -Parent $ApkOutput) | Out-Null
& $ApkSigner sign --ks $Keystore --ks-pass pass:android --key-pass pass:android --out $ApkOutput (Join-Path $OutDir 'aligned.apk')
if ($LASTEXITCODE -ne 0) { throw "apksigner sign failed" }

# 9. Verify signature
& $ApkSigner verify --print-certs $ApkOutput
if ($LASTEXITCODE -ne 0) { throw "apksigner verify failed" }

$Size = (Get-Item $ApkOutput).Length
Write-Host "SUCCESS: Built signed APK at $ApkOutput ($Size bytes)"
