# Google Docs API quirks (verified 2026-11-20, tabbed review-doc build)

## Tabs
- `documents().get(includeTabsContent=True)` required to read `tabs`; without it `tabs` is empty and you will think tabs are missing.
- `addDocumentTab: {tabProperties: {title}}` only (no tabLocation). The default tab (id "t.0") stays around: delete with `deleteTab: {tabId}` or repurpose; rename with `updateDocumentTabProperties`.
- Every ranged request (insertText, updateTextStyle, insertComment, deleteContentRange, insertInlineImage) takes `tabId` inside its Location/range.

## Styling
- Yellow highlight = `updateTextStyle` with `textStyle: {backgroundColor: {color: {rgbColor: {red:1, green:1, blue:0}}}}`, fields `backgroundColor`. The wrapper MUST be `{color: {rgbColor}}` (OptionalColor); a bare `{rgbColor}` errors, a bare `{color}`-less nesting silently no-ops.
- Read-back omits zero channels: rgbColor comes back as `{red:1, green:1}` (no blue) - compare with `not bg.get("blue")`, never `== 0.0`.
- Links: `textStyle: {underline: true, foregroundColor: {color: {rgbColor: {0x11/255, 0x55/255, 0xCC/255}}}, link: {url}}`, fields `underline,foregroundColor,link`.
- There is no `defaultTextStyle` on DocumentStyle; set fontSize per range (or accept the default).

## Comments
- `insertComment: {range: {tabId, startIndex, endIndex}, content}`. Content hard limit: 2048 UTF-8 code units - truncate change lists with a pointer to the full file.
- Comments can be listed/deleted via Drive `comments().list/.delete(fileId, commentId)`; `quotedFileContent.value` holds the anchored text (use it to dedupe comments by anchored title on rebuilds).

## Images
- `insertInlineImage` accepts ONLY `uri` (+ objectSize); there is no `imageObjectId` field despite what older docs say.
- An inline image occupies exactly 1 character slot in index arithmetic; insert images last, in reverse position order.
- Some cms.unitedconsulting.asia images return empty bodies to Google's fetcher ("There was a problem retrieving the image") while others work. Workaround: download with urllib, convert webp->PNG via PIL, upload to Drive (`MediaIoBaseUpload`), `permissions().create(type=anyone, role=reader)`, then insert `uri = https://drive.google.com/uc?export=download&id=<fileId>`.
- objectSize needs BOTH width and height in PT.

## Gotchas
- `updateDocumentStyle` documentFormat.documentMode "PAGELESS" works.
- `documents().get(tabsTabId=...)` does not exist in the python client; use includeTabsContent and filter.
- Re-running a tab build duplicates content: `deleteContentRange {range: {tabId, startIndex: 1, endIndex: bodyEnd-1}}` first; body end = last element endIndex of that tab's body.
