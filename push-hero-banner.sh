#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# push-hero-banner.sh
# Push the new landscape hero banner (Bengali + English) to
# gmauvibbl-star/mostafa-auvi-website
#
# WHAT IT DOES:
#   1. Clones your GitHub Pages repo (fresh, shallow)
#   2. Extracts the modified index.html, index-en.html and assets/img/hero-banner.png
#   3. Commits and pushes to main
#
# PREREQUISITES on your machine:
#   - git installed
#   - GitHub auth already set up (one of):
#       • `gh auth login`   (GitHub CLI)         — recommended
#       • OR an SSH key registered with GitHub, and the repo uses SSH
#       • OR a Personal Access Token (PAT) with `repo` scope
#
# USAGE:
#   1. Download both files to the SAME folder:
#        - push-hero-banner.sh
#        - hero-banner-update.tar.gz
#   2. From that folder, run:
#        bash push-hero-banner.sh
#
# If you prefer HTTPS with a PAT, run instead:
#   GH_TOKEN=ghp_xxxxx bash push-hero-banner.sh
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

REPO="gmauvibbl-star/mostafa-auvi-website"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TAR="${SCRIPT_DIR}/hero-banner-update.tar.gz"

# Colors
red()   { printf "\033[31m%s\033[0m\n" "$*"; }
green() { printf "\033[32m%s\033[0m\n" "$*"; }
yellow(){ printf "\033[33m%s\033[0m\n" "$*"; }
bold()  { printf "\033[1m%s\033[0m\n" "$*"; }

bold "=== Push hero banner to ${REPO} ==="

# --- sanity checks ---
command -v git >/dev/null 2>&1 || { red "git not found. Install git first."; exit 1; }
[ -f "${TAR}" ] || { red "Missing ${TAR}. Download hero-banner-update.tar.gz next to this script."; exit 1; }

# --- workspace ---
WORK="$(mktemp -d)"
trap 'rm -rf "${WORK}"' EXIT
yellow "Workspace: ${WORK}"

# --- clone ---
green ">> Cloning ${REPO} (shallow)..."
if [ -n "${GH_TOKEN:-}" ]; then
  git clone --depth 1 "https://x-access-token:${GH_TOKEN}@github.com/${REPO}.git" "${WORK}/repo"
else
  git clone --depth 1 "https://github.com/${REPO}.git" "${WORK}/repo"
fi
cd "${WORK}/repo"

# --- extract the update over the clone ---
green ">> Extracting modified files..."
tar -xzf "${TAR}" -C "${WORK}/repo"

# --- verify ---
[ -f "${WORK}/repo/index.html" ] || { red "index.html missing after extract"; exit 1; }
[ -f "${WORK}/repo/index-en.html" ] || { red "index-en.html missing after extract"; exit 1; }
[ -f "${WORK}/repo/assets/img/hero-banner.png" ] || { red "hero-banner.png missing after extract"; exit 1; }

# --- git identity (use your normal one if set globally) ---
git config user.name  >/dev/null 2>&1 || git config user.name  "Mostafa Auvi Website"
git config user.email >/dev/null 2>&1 || git config user.email "auvi-website@users.noreply.github.com"

# --- stage, show diff stat, commit ---
git add index.html index-en.html assets/img/hero-banner.png
yellow ">> Changes staged:"
git status --short

green ">> Committing..."
git commit -m "হিরো ব্যানার: landscape ছবি + নাম + decorative role line (বাংলা + ইংরেজি)

- assets/img/hero-banner.png: নতুন landscape হিরো ছবি (আকাশ + মাঠ + লেখকের পোর্ট্রেট)
- index.html (বাংলা): ফুল-ব্লিড landscape + বড় নাম 'মোস্তফা অভি' + ━━ ✦ কথাসাহিত্যিক ✦ ━━ decorative line + CTA
- index-en.html (English): ফুল-ব্লিড landscape + বড় নাম 'MOSTAFA AUVI' + ━━ ✦ AUTHOR ✦ ━━ decorative line + CTA
- বাঁদিকে dark scrim text legibility-র জন্য; মোবাইলে ছবি উপরে, নাম+roleline+CTA নিচে dark band-এ stack"

# --- push ---
green ">> Pushing to origin main..."
if [ -n "${GH_TOKEN:-}" ]; then
  git push "https://x-access-token:${GH_TOKEN}@github.com/${REPO}.git" HEAD:main
else
  git push origin HEAD:main
fi

bold ""
green "✓ Done! GitHub Pages will rebuild in ~30-60 seconds."
yellow "Check: https://gmauvibbl-star.github.io/mostafa-auvi-website/"
