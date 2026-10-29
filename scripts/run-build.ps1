# Build wrapper to bypass PowerShell execution policy restrictions
$NodePath = 'C:/Program Files/nodejs/node.exe'
$CommandToRun = $args[0]

Write-Host "Execute: $CommandToRun"
try {
    & $NodePath "$CommandToRun"
} catch {
    Write-Error "Failed to execute Node.js: $_"
    exit 1
}
