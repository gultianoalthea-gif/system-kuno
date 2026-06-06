# Publish to GitHub

These instructions will help you publish the `inventory-system` project to GitHub from your machine.

Prerequisites
- `git` installed and configured (https://git-scm.com/downloads)
- (Optional) `gh` (GitHub CLI) installed and authenticated: https://cli.github.com/

Quick steps (copy-paste):

```powershell
cd "c:\Users\CLIENT\My project\inventory-system"
# initialize, add, commit
git init
git add -A
git commit -m "Initial commit"
# create remote on GitHub (use gh if available) or create a repo in GitHub UI
# with name "inventory-system" then add remote:
git remote add origin https://github.com/<your-username>/inventory-system.git
git branch -M main
git push -u origin main
```

If you have `gh` installed and authenticated, you can run the helper which will create the GitHub repo and push for you:

```powershell
# from the project folder
./publish-to-github.ps1
```

If you prefer the GitHub web UI: create an empty repo named `inventory-system` then follow the "push an existing repository" commands they show.

If you want me to attempt to create the GitHub repo for you from here, provide a repository name and a personal access token with `repo` scopes and I can automate remote creation and push. For security, paste the token directly into the terminal rather than chat.
