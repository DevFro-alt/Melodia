$folder = Split-Path -Parent $MyInvocation.MyCommand.Path
$exe    = Join-Path $folder "Melodia.exe"
$ico    = Join-Path $folder "logo melodia utama (1).ico"

$shortcuts = @(
    "$env:USERPROFILE\Desktop\Melodia.lnk",
    "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Melodia.lnk"
)

$shell = New-Object -ComObject WScript.Shell
foreach ($path in $shortcuts) {
    $sc = $shell.CreateShortcut($path)
    $sc.TargetPath = $exe
    $sc.WorkingDirectory = $folder
    $sc.IconLocation = "$ico,0"
    $sc.Description = "Melodia — Music Every Moment in Rhythm"
    $sc.Save()
}

Write-Host "Melodia shortcuts created on Desktop and Start Menu!" -ForegroundColor Green