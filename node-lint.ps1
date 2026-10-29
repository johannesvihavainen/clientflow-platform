Set-Location "C:\Users\johan\Documents\road-to-1k-per-month\clientflow-platform\web"
$env:"EXTRA_ARGS" = "-E 'npx --yes next lint'"
node node_modules\next\dist\bin\next.js start
