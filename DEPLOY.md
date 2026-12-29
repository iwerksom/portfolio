# Deploying to Nordic Way

The server **cannot build** (it runs out of memory on `npm run build`). The site is built on your own machine and the `.next` folder is uploaded over FTP. Code, `public/` files and packages come from git.

Server app root: `/home/iwerksom/schoustrup-thomsen.dk/portfolio` · Node 22 · start file `server.js`.

## Automatic deploy

**Merge to `main`, and the site updates itself.** The workflow `.github/workflows/deploy.yml` builds the site on GitHub, sends it to the server over SSH, restarts the app and checks that the live pages come from the new build. If that check fails, it puts the previous version back and the run turns red under **Actions**.

To deploy again without a merge: GitHub → **Actions** → **Deploy** → **Run workflow**.

It replaces the whole `.next` folder, so old cached pages (`.next/server/route-cache`) never survive a deploy. It installs Next on the server only when the version in `package-lock.json` has changed.

### One-time setup

1. Make a key that is only used for deploys (PowerShell):
   ```powershell
   ssh-keygen -t ed25519 -f "$HOME\.ssh\portfolio_deploy" -N '""' -C "github-deploy-portfolio"
   ```
2. Still in PowerShell, run this. It puts a finished line on the clipboard:
   ```powershell
   "mkdir -p ~/.ssh && chmod 700 ~/.ssh && echo 'restrict $((Get-Content "$HOME\.ssh\portfolio_deploy.pub" -Raw).Trim())' >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys" | Set-Clipboard
   ```
   Then paste (not the command above, but what it copied) in the cPanel Terminal and press Enter.
3. Test the key in PowerShell. It should print `ok`:
   ```powershell
   ssh -i "$HOME\.ssh\portfolio_deploy" -o IdentitiesOnly=yes -p 33 iwerksom@cp09.nordicway.dk "echo ok"
   ```
4. Give the private key to GitHub, in the environment `production`:
   ```powershell
   Get-Content "$HOME\.ssh\portfolio_deploy" -Raw | gh secret set DEPLOY_SSH_KEY --env production --repo iwerksom/portfolio
   ```

The environment (GitHub → **Settings** → **Environments** → `production`) only lets `main` use the key. Keep no copy as a normal repository secret, because every branch can read those. The site is built in a separate job that never gets the key.

Anyone who can push to `main` can still reach the key, so keep the list of collaborators short.

The key gives access to the whole hosting account. To take it back, delete its line (`github-deploy-portfolio`) from `~/.ssh/authorized_keys` on the server.

### Guards against bad npm packages

A malicious package could put code in the site, so these run on every pull request and again before every deploy:

- **No install scripts** (`.npmrc`): packages cannot run code while they are being installed.
- **`scripts/check-packages.mjs`**, before anything is installed: every package comes from npm's registry with a checksum, none is known malware (npm's and GitHub's lists), and nothing the live site uses has a high or critical flaw.
- **`npm audit signatures`**: the installed packages are signed by npm.
- **7 days old** (pull requests only): a new version must have been public for a week. `.npmrc` makes npm 11.10 and later pick such versions by itself.

Need a security fix before the 7 days are up? Add `min-release-age-exclude[]=<package>` to `.npmrc` in the same pull request, and remove it later.

They cannot catch a malicious version that nobody has discovered after 7 days. If that happens, revert the merge and replace `ANTHROPIC_API_KEY` and `GITHUB_TOKEN`, because the running site can read both.

## Manual deploy (backup)

Use this only when GitHub Actions is not available.


1. **Merge to `main`** (CI must be green), then locally:
   ```powershell
   git switch main
   git pull
   ```
   Stop `npm run dev` first. A build and the dev server fight over `.next`.
2. **On the server** (cPanel Terminal) pull code and packages:
   ```bash
   bash update.sh
   ```
   It prints the commit, the installed Next version against the lockfile, and whether `.next` exists. It stops with `✗` if something is wrong. Fix that first.
   Needed whenever code, `public/` files or `package.json` changed. Not needed for a content-only change that is already pulled.
3. **Build and upload** from your machine:
   ```powershell
   .\deploy-local.ps1 -DryRun     # optional: list what would change
   .\deploy-local.ps1 -Restart    # build, upload, restart, health-check
   ```
   It asks for the FTP password (never stored). It refuses to run unless local `main` equals `origin/main`.
4. **If the site still shows the old version** the `tmp/restart.txt` trick did not restart it: press **Restart** in the cPanel Node.js panel, then:
   ```powershell
   .\deploy-local.ps1 -CheckOnly
   ```

Changed an environment variable in cPanel (`ANTHROPIC_API_KEY`, `GITHUB_TOKEN`)? That only applies after a restart.

## Why the order matters

- **Server Next must equal the build's Next.** A build made with Next 16.4.2 running on 16.2.2 returns 500 on every page (`Cannot read properties of undefined (reading 'kind')` in `stderr.log`). `package.json` now requires `next ^16.4.5`; when you upgrade Next, run `update.sh` before restarting. `deploy-local.ps1` compares the two versions after the upload and exits with code 2 on a mismatch.
- **`.next` is not in git** (gitignored since 2026-09-04). `update.sh` runs `git clean -fd`, which keeps ignored files, so the uploaded `.next` survives.
- **`public/` files travel with git**, not with the `.next` upload. New images or the game under `public/play` need the merge plus `update.sh`.

## When it goes wrong

| Symptom | Look at | Likely cause |
|---|---|---|
| 500 on every page | `tail -40 stderr.log` in the app root | Next version mismatch (see above), or `.next` incomplete |
| Old site still showing | `.\deploy-local.ps1 -CheckOnly`, then cPanel **Restart** | App not restarted |
| `update.sh` ends with `✗ .next/BUILD_ID is missing` | | No build uploaded yet: run `deploy-local.ps1` |
| FTP says "Lost connection" mid-upload | | Normal on this host. WinSCP reconnects and resumes |
| Tagline shows the fallback line | cPanel env vars | `ANTHROPIC_API_KEY` missing, or app not restarted after adding it |
| GitHub feed has no private-repo rows | cPanel env vars | `GITHUB_TOKEN` missing |
| A private project always shows its manual status | `GITHUB_TOKEN` permissions | The token needs **Pull requests: Read** (and Contents: Read for the feed) on `the-margin`, `endbringers-game` and `brians-origin-story` |

Run the server directly to see a startup error:
```bash
source /home/iwerksom/nodevenv/schoustrup-thomsen.dk/portfolio/22/bin/activate && cd /home/iwerksom/schoustrup-thomsen.dk/portfolio && PORT=3999 NODE_ENV=production node server.js
```

## Rolling back

Check out the previous good commit locally, build and upload it, then run `update.sh` on that commit:

```powershell
git switch --detach <good-commit>
.\deploy-local.ps1 -AllowAnyBranch -Restart
git switch main
```

(`update.sh` pulls `origin/main`, so for a rollback that must also change the server's code, revert on `main` with a PR instead.)
