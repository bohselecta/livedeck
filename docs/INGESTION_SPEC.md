# Ingestion Spec

## Source philosophy

Ingestion is adapter-based. The product must work without any single external source.

## Incoming comment

```ts
type IncomingComment = {
  platform: "demo" | "manual" | "tiktok";
  source: "demo" | "manual" | "import" | "tiktok_experimental";
  externalId?: string;
  uniqueId: string;
  nickname?: string;
  avatarUrl?: string;
  text: string;
  timestamp: number;
  raw?: unknown;
};
```

## Demo Mode

Bundled seed data. No network. No API key.

## Manual Mode parser

Supported:

```txt
@maya: what camera is that?
maya: what camera is that?
maya - what camera is that?
maya<TAB>what camera is that?
[12:41] @maya: what camera is that?
```

Rules:
- Trim whitespace.
- Remove leading @ for normalized uniqueId.
- Preserve original text.
- Empty comments fail import.
- Failed lines go to Import Errors.

## Import Mode

CSV columns:
- timestamp optional
- username required
- comment required

Text import uses Manual Mode parser.

## TikTok Experimental Mode

Input:
- handle: `@user` or `user`
- URL containing `/@user`
- short links are not required in v1

States:
- idle
- connecting
- connected
- waiting_for_live
- disconnected
- failed

Failure messages:
- Creator not live
- Could not connect
- TikTok changed something
- Network unavailable
- Manual Mode available

Rules:
- runs in main process or controlled worker
- never renderer
- dependency import failure must not crash app
- retry with backoff
- Stop Capture available
- no infinite aggressive reconnect loop
