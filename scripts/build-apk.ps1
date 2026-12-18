# Build with JDK 17, Android SDK 35 and no remote Gradle dependencies.
param([switch]$DeveloperTools)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
Set-Location -LiteralPath $root
$sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { (Resolve-Path .toolchain/sdk).Path }
$jdk = if ($env:JAVA_HOME) { $env:JAVA_HOME } else { (Get-ChildItem .toolchain -Directory -Filter 'jdk-*')[0].FullName }
$tools = Join-Path $sdk 'build-tools/35.0.0'
$platform = Join-Path $sdk 'platforms/android-35/android.jar'
$out = 'app/build/manual'
$src = 'app/src/main'
$keyDir = '.toolchain/signing'
@("$out/gen","$out/classes","$out/dex",$keyDir,'app/build/outputs/apk/debug') | ForEach-Object { New-Item -ItemType Directory -Force $_ | Out-Null }
function Run([string]$exe, [string[]]$arguments) {
    & $exe @arguments
    if ($LASTEXITCODE -ne 0) { throw "Build failed at $exe (exit $LASTEXITCODE)" }
}
$assets="$src/assets"
$version='V2.0.1'
if($DeveloperTools){
    $version+='-teste'
    $assets="$out/assets-test"
    New-Item -ItemType Directory -Force $assets | Out-Null
    Copy-Item "$src/assets/*" -Destination $assets -Force
    Add-Content "$assets/space.js" -Value (Get-Content -Raw 'scripts/space-lab.js')
}
$manifest = (Get-Content -Raw "$src/AndroidManifest.xml").Replace('<manifest ', ('<manifest package="br.com.entretelas.ingles" android:versionCode="58" android:versionName="{0}" ' -f $version))
[IO.File]::WriteAllText((Join-Path (Resolve-Path $out) 'AndroidManifest.xml'),$manifest)
Run "$tools/aapt2.exe" @('compile','--dir',"$src/res",'-o',"$out/res.zip")
Run "$tools/aapt2.exe" @('link','-I',$platform,'--manifest',"$out/AndroidManifest.xml",'-A',$assets,'--java',"$out/gen",'--min-sdk-version','29','--target-sdk-version','35','-o',"$out/base.apk","$out/res.zip")
$sources = @(Get-ChildItem "$src/java","$out/gen" -Recurse -Filter *.java | ForEach-Object FullName)
Run "$jdk/bin/javac.exe" (@('-encoding','UTF-8','--release','8','-classpath',$platform,'-d',"$out/classes") + $sources)
Run "$jdk/bin/jar.exe" @('cf',"$out/classes.jar",'-C',"$out/classes",'.')
Run "$jdk/bin/java.exe" @('-cp',"$tools/lib/d8.jar",'com.android.tools.r8.D8','--lib',$platform,'--min-api','29','--output',"$out/dex","$out/classes.jar")
Run "$jdk/bin/jar.exe" @('uf',"$out/base.apk",'-C',"$out/dex",'classes.dex')
Run "$tools/zipalign.exe" @('-f','4',"$out/base.apk","$out/aligned.apk")
if (!(Test-Path "$keyDir/debug.jks")) {
    Run "$jdk/bin/keytool.exe" @('-genkeypair','-keystore',"$keyDir/debug.jks",'-storepass','android','-keypass','android','-alias','androiddebugkey','-keyalg','RSA','-keysize','2048','-validity','10000','-dname','CN=EntreTelas Local Debug')
}
$apk=if($DeveloperTools){'app/build/outputs/apk/debug/EntreTelas-V2.0.1-teste.apk'}else{'app/build/outputs/apk/debug/EntreTelas.apk'}
Run "$jdk/bin/java.exe" @('-jar',"$tools/lib/apksigner.jar",'sign','--ks',"$keyDir/debug.jks",'--ks-pass','pass:android','--out',$apk,"$out/aligned.apk")
Run "$jdk/bin/java.exe" @('-jar',"$tools/lib/apksigner.jar",'verify','--verbose',$apk)
Write-Output (Resolve-Path $apk).Path
