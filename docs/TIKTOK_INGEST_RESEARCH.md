# TikTok Ingest Research

## Conclusion

Do not build the core product around an official TikTok realtime LIVE comments API assumption.

The product should treat TikTok Capture as experimental and adapter-based, while Manual Mode remains the reliable core.

## Practical input

The most reliable user input is the creator handle:

```txt
@sirslopalot
sirslopalot
```

Links containing `/@username/` can be parsed to a handle.

Short links are out of v1 scope.

## User copy

```txt
TikTok Capture is experimental. If it fails, Manual Mode is still active.
Handles are most reliable. Short share links are not supported yet.
```
