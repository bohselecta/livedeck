# AI Scripting Spec

## Rule

AI is optional. Exact Mode must work without AI.

## Modes

### Exact

Original comments grouped by viewer.

### Condensed

Compress repeated comments without changing intent.

Example:
```txt
@maya is asking what camera setup you are using.
Originals: 2 comments
```

### Host Rewrite

More natural host line, but must preserve intent.

Example:
```txt
@maya wants the camera rundown — looks like she asked twice while I was fiddling with the setup.
```

## Guardrails

- Never invent comments.
- Never change user intent.
- Originals remain visible.
- AI output is labeled as assistive.
- Do not mark original comments read just because AI summarized them.
- App runs without AI key.
