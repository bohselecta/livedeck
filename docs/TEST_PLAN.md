# Test Plan

## Unit tests

- manual parser
- username normalization
- import errors
- JSONL append
- snapshot atomic write
- snapshot rebuild from events
- batch snapshot cutoff
- mark read
- undo
- export JSON/CSV/Markdown

## Integration tests

- create session
- ingest manual comments
- group by viewer
- start batch
- mark read
- export
- reload session

## UI tests

- first-run demo
- operator desk layout
- reader mode
- keyboard shortcuts
- search
- failed import panel

## Desktop smoke

- packaged app launches
- app window appears
- no browser/localhost visible
- demo works
- manual mode works
- persistence after relaunch
- diagnostics export
