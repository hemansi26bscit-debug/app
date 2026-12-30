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
$Java = Join-Path $JbrBin 'java.exe'
$Javac = Join-Path $JbrBin 'javac.exe'
$Keytool = Join-Path $JbrBin 'keytool.exe'

if (-not (Test-Path (Join-Path $DistDir 'index.html'))) {
  throw "dist/index.html not found. Run npm.cmd run build in Source-Code first."
}

if (Test-Path $OutDir) { Remove-Item -Recurse -Force $OutDir }
New-Item -ItemType Directory -Force -Path $OutDir, (Join-Path $OutDir 'compiled'), (Join-Path $OutDir 'gen'), (Join-Path $OutDir 'classes'), (Join-Path $OutDir 'dex'), (Join-Path $OutDir 'tools'), (Join-Path $OutDir 'assets\www') | Out-Null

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

# 6. Normalize ZIP separators to '/' AND store resources.arsc UNCOMPRESSED (required by Android 11–16!)
& $Javac --release 11 -d (Join-Path $OutDir 'tools') (Join-Path $ScriptDir 'FixApk.java')
if ($LASTEXITCODE -ne 0) { throw "javac FixApk failed" }
& $Java -cp (Join-Path $OutDir 'tools') FixApk (Join-Path $OutDir 'unsigned.apk') (Join-Path $OutDir 'dex\classes.dex') (Join-Path $OutDir 'normalized.apk')
if ($LASTEXITCODE -ne 0) { throw "FixApk failed" }

# 7. 4-byte align (mandatory for uncompressed resources.arsc on Android 11+)
& $ZipAlign -f -p 4 (Join-Path $OutDir 'normalized.apk') (Join-Path $OutDir 'aligned.apk')
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

# 8. Create local debug keystore & sign with v1 + v2 + v3 schemes
$Keystore = Join-Path $OutDir 'debug.keystore'
& $Keytool -genkeypair -keystore $Keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=JOBORA Debug,O=JOBORA,C=US" | Out-Null
if ($LASTEXITCODE -ne 0) { throw "keytool failed" }

New-Item -ItemType Directory -Force -Path (Split-Path -Parent $ApkOutput) | Out-Null
& $ApkSigner sign --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --ks $Keystore --ks-pass pass:android --key-pass pass:android --out $ApkOutput (Join-Path $OutDir 'aligned.apk')
if ($LASTEXITCODE -ne 0) { throw "apksigner sign failed" }

# 9. Strictly verify BOTH alignment and signatures
& $ZipAlign -c -v 4 $ApkOutput
if ($LASTEXITCODE -ne 0) { throw "zipalign verify failed" }

& $ApkSigner verify --verbose $ApkOutput
if ($LASTEXITCODE -ne 0) { throw "apksigner verify failed" }

$Size = (Get-Item $ApkOutput).Length
Write-Host "SUCCESS: Built verified Android APK at $ApkOutput ($Size bytes)"
