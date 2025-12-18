$ErrorActionPreference = 'Stop'

$container = 'pg'
$db = 'test'
$user = 'app'

$workspaceRoot = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$dropPath = Join-Path $workspaceRoot 'drop_db.sql'
$initPath = Join-Path $workspaceRoot 'init_db.sql'

Write-Host "Workspace root: $workspaceRoot"
Write-Host "Applying $dropPath to $container/$db..."
(Get-Content -Raw $dropPath) | docker exec -i $container psql -U $user -d $db

Write-Host "Applying $initPath to $container/$db..."
(Get-Content -Raw $initPath) | docker exec -i $container psql -U $user -d $db

docker exec -i $container psql -U $user -d $db -c "SELECT count(*) AS users_count FROM users;"
