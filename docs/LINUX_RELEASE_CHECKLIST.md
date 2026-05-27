# Linux Release Checklist

## Targets

- AppImage x64
- deb x64
- rpm optional later

## QA platforms

- Ubuntu LTS
- Linux Mint
- Fedora optional

## QA

- AppImage launches after permission step if needed
- deb installs/removes cleanly
- No terminal required after install
- No localhost/browser
- Demo Mode works offline
- Manual Mode works
- Session persistence works
- Export path works
- Reader Mode fullscreen works
- No missing shared library errors
- Wayland/X11 window behavior acceptable
