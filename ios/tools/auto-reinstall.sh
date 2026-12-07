#!/bin/zsh
# Keeps a free Apple ID install of the app alive.
#
# Free accounts sign apps with a profile that expires after 7 days. When the
# profile is within RENEW_DAYS of expiring, this deletes it, rebuilds (Xcode
# makes a fresh 7-day profile) and reinstalls on the iPhone over Wi-Fi or USB.
# If the phone can't be reached it tries again on the next run.
# --force rebuilds and reinstalls now (e.g. after changing the app), renewing
# the profile only if it is due.
#
# Xcode's Apple ID sign-in goes stale after a few days and command-line builds
# can't renew it, so before building this opens Xcode in the background (and
# quits it again if it wasn't already open). If a build or install still
# fails, it shows a macOS notification and keeps the failed build's log.
#
#   ios/tools/auto-reinstall.sh <device-udid> [--force]
#
# Meant to run from a LaunchAgent a couple of times a day; see ios/README.md.

set -uo pipefail

DEVICE=${1:?usage: auto-reinstall.sh <device-udid> [--force]}
FORCE=${2:-}
RENEW_DAYS=3
XCODE_WAIT=45   # seconds to give Xcode to refresh the sign-in before building
IOS_DIR=${0:A:h:h}
BUNDLE_ID=$(xcodebuild -project "$IOS_DIR/ClimbingFinder.xcodeproj" -target ClimbingFinder -showBuildSettings 2>/dev/null | awk -F" = " '$1 ~ /^ *PRODUCT_BUNDLE_IDENTIFIER$/ {print $2; exit}')
[[ -n $BUNDLE_ID ]] || { print -u2 "Could not read the bundle ID; is ios/Signing.local.xcconfig set up?"; exit 1 }
PROFILES="$HOME/Library/Developer/Xcode/UserData/Provisioning Profiles"
STATE="$HOME/Library/Application Support/ClimbFinderReinstall"
mkdir -p "$STATE"

log() { print -r -- "$(date '+%F %T') $*"; }

notify() {
  osascript -e 'on run argv' -e 'display notification (item 2 of argv) with title (item 1 of argv)' -e 'end run' \
    "Climb Finder" "$1" >/dev/null 2>&1
}

# When the copy on the phone stops opening, as text ("" if unknown).
phone_expiry() {
  local exp=$(cat "$STATE/installed-expires" 2>/dev/null)
  [[ -n $exp ]] && date -r "$exp" '+%a %-d %b %H:%M'
}

# The newest profile for this app: "<uuid> <expiry epoch> <path>".
current_profile() {
  local f plist best="" best_exp=0 exp
  for f in "$PROFILES"/*.mobileprovision(N); do
    plist=$(security cms -D -i "$f" 2>/dev/null) || continue
    [[ $(plutil -extract Entitlements.application-identifier raw - <<<"$plist" 2>/dev/null) == *".$BUNDLE_ID" ]] || continue
    exp=$(date -j -u -f '%Y-%m-%dT%H:%M:%SZ' "$(plutil -extract ExpirationDate raw - <<<"$plist")" +%s)
    if (( exp > best_exp )); then
      best_exp=$exp
      best="$(plutil -extract UUID raw - <<<"$plist") $exp $f"
    fi
  done
  print -r -- "$best"
}

profile=$(current_profile)
uuid=${${(s: :)profile}[1]:-}
expires=${${(s: :)profile}[2]:-0}
renew_at=$(( $(date +%s) + RENEW_DAYS * 86400 ))

# Remember the installed copy's expiry; the profile file itself is deleted at renewal.
if [[ -n $uuid && ! -s $STATE/installed-expires && $(cat "$STATE/installed-profile" 2>/dev/null) == "$uuid" ]]; then
  print -r -- "$expires" >"$STATE/installed-expires"
fi

if [[ -n $uuid && $FORCE != --force && $expires -gt $renew_at && $(cat "$STATE/installed-profile" 2>/dev/null) == "$uuid" ]]; then
  log "OK: installed profile valid until $(date -r "$expires" '+%F %H:%M'); nothing to do."
  exit 0
fi

if [[ -n $uuid && $expires -le $renew_at ]]; then
  log "Profile expires $(date -r "$expires" '+%F %H:%M'); removing it so Xcode issues a new one."
  rm -f "${profile#* * }"
fi

opened_xcode=""
if ! pgrep -qx Xcode; then
  log "Opening Xcode in the background to refresh the Apple ID sign-in…"
  open -g -j -a Xcode && opened_xcode=1 && sleep $XCODE_WAIT
fi

log "Building $BUNDLE_ID…"
xcodebuild -project "$IOS_DIR/ClimbingFinder.xcodeproj" -scheme ClimbingFinder \
  -destination 'generic/platform=iOS' -derivedDataPath "$STATE/build" \
  -allowProvisioningUpdates build >"$STATE/last-build.log" 2>&1
build_status=$?
[[ -n $opened_xcode ]] && osascript -e 'quit app "Xcode"' >/dev/null 2>&1

if (( build_status != 0 )); then
  kept="$STATE/failed-build-$(date '+%Y%m%d-%H%M').log"
  cp "$STATE/last-build.log" "$kept"
  old=("$STATE"/failed-build-*.log(Nom[11,-1])); (( $#old )) && rm -f $old
  log "FAILED: build (see $kept)."
  if grep -q "No Accounts" "$STATE/last-build.log"; then
    msg="Couldn't renew: Xcode is signed out. Open Xcode → Settings → Accounts and sign in."
  else
    msg="Couldn't renew: the build failed. Log: $kept"
  fi
  [[ -n $(phone_expiry) ]] && msg+=" The app stops opening $(phone_expiry)."
  notify "$msg"
  exit 1
fi
uuid=${${(s: :)$(current_profile)}[1]:-}

if ! xcrun devicectl device info details --device "$DEVICE" --timeout 30 >/dev/null 2>&1; then
  log "iPhone not reachable (needs to be on the same Wi-Fi and unlocked recently); will retry next run."
  exp=$(cat "$STATE/installed-expires" 2>/dev/null)
  if [[ -n $exp ]] && (( exp - $(date +%s) < 86400 )); then
    notify "Couldn't reach your iPhone to renew the app, and it stops opening $(phone_expiry). Unlock it on the Mac's Wi-Fi."
  fi
  exit 2
fi

log "Installing on the iPhone…"
if xcrun devicectl device install app --device "$DEVICE" --timeout 300 \
     "$STATE/build/Build/Products/Debug-iphoneos/ClimbingFinder.app" >"$STATE/last-install.log" 2>&1; then
  print -r -- "$uuid" >"$STATE/installed-profile"
  new_exp=${${(s: :)$(current_profile)}[2]:-0}
  print -r -- "$new_exp" >"$STATE/installed-expires"
  log "Installed. Good until $(date -r "$new_exp" '+%F %H:%M')."
else
  log "FAILED: install (see $STATE/last-install.log); will retry next run."
  msg="Couldn't install the renewed app on your iPhone; will retry."
  [[ -n $(phone_expiry) ]] && msg+=" It stops opening $(phone_expiry)."
  notify "$msg"
  exit 3
fi
