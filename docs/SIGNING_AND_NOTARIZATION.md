# Signing and Notarization

## macOS

For clean public distribution outside the Mac App Store:
- sign with Developer ID Application
- enable hardened runtime
- notarize
- staple ticket
- verify

CI secrets likely needed:
- APPLE_ID
- APPLE_APP_SPECIFIC_PASSWORD
- APPLE_TEAM_ID
- CSC_LINK or certificate secret
- CSC_KEY_PASSWORD

## Windows

For beta/stable:
- sign installer and executable
- document publisher name
- unsigned alpha builds must be labeled

## Linux

Signing is optional for early AppImage/deb, but checksums should be published.

## Release labels

- unsigned alpha
- signed alpha
- signed/notarized beta
- stable
