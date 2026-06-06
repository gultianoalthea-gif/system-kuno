# publish-to-github.ps1
# Usage: run this in the inventory-system folder. It initializes git, commits, and optionally creates a GitHub repo.

$ErrorActionPreference = 'Stop'
$cwd = Get-Location
Write-Host "Running publish helper in $cwd"

# Check for git
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Error "git is not installed or not in PATH. Please install git first: https://git-scm.com/downloads"
    exit 1
}

# Initialize repo if needed
if (-not (Test-Path .git)) {
    git init
    Write-Host "Initialized empty git repository"
}

# Add files and commit
git add -A
if (-not (git rev-parse --verify HEAD -ErrorAction SilentlyContinue)) {
    git commit -m "chore: initial commit"
} else {
    $commitResult = git commit -m "chore: update" -a 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "No changes to commit"
    }
}

# If gh is available, offer to create a remote repo
if (Get-Command gh -ErrorAction SilentlyContinue) {
    $repoName = Read-Host "Enter GitHub repo name (default: inventory-system)"; if (-not $repoName) { $repoName = 'inventory-system' }
    gh repo create $repoName --public --source=. --remote=origin --push
    Write-Host "Created repo and pushed to origin"
    exit 0
}

# Otherwise, ask for remote URL
$remote = Read-Host "Enter remote Git URL (e.g. https://github.com/yourname/inventory-system.git) or leave empty to skip"
if ($remote) {
    git remote add origin $remote
    git branch -M main
    git push -u origin main
    Write-Host "Pushed to $remote"
} else {
    Write-Host "No remote provided. Local repo ready. Use 'git remote add' and 'git push' to publish."
}
