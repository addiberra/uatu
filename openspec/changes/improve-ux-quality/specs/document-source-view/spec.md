## MODIFIED Requirements

### Requirement: Layout preference is global and persisted

The **single**/**side-by-side**/**stacked** choice SHALL be one global preference, not per-document. It MUST persist to `localStorage` under a key distinct from Source/Rendered and default to **single** on first visit. Choosing Both SHALL show the arrangement last chosen; Rendered, Source or Diff SHALL replace it with that view alone. Each choice MUST apply at once, and to later documents and reloads.

#### Scenario: Layout choice is saved independently of view mode
- **WHEN** a user activates a layout-chooser segment
- **THEN** the layout MUST be persisted under a `localStorage` key distinct from Source/Rendered, without becoming a per-document choice

#### Scenario: First visit defaults to single layout
- **WHEN** the user opens UatuCode for the first time on a fresh `localStorage`
- **AND** opens a Markdown document
- **THEN** the document is shown in the single layout
- **AND** the view chooser indicates Rendered is active

#### Scenario: Layout preference persists across reload
- **WHEN** the user activates side-by-side layout
- **AND** reloads the page
- **THEN** the active document is shown in side-by-side layout
- **AND** the layout chooser indicates side-by-side is active

#### Scenario: Layout preference applies across documents
- **WHEN** the user activates stacked layout while document A is open
- **AND** then opens document B (Markdown or AsciiDoc) via the Files pane
- **THEN** document B is shown in stacked layout

#### Scenario: Both returns to the arrangement last chosen
- **WHEN** the reader stacks both views, chooses Rendered and later chooses Both
- **THEN** the views are stacked again

### Requirement: Split layouts render Source and Rendered together with a draggable resizer

Side-by-side and stacked layouts SHALL simultaneously render the active document's Source and Rendered views in adjacent panes separated by a draggable resizer. Each pane SHALL scroll by itself; `Both panes stay on the same section` says when one takes the other along. Orientation, rendering parity, and minimum sizing SHALL follow the rules below.

#### Scenario: A split is oriented and resized
- **WHEN** side-by-side is active
- **THEN** Source is left and Rendered right, with a vertical resizer adjusting horizontal allocation

#### Scenario: A stacked split is oriented and resized
- **WHEN** stacked is active
- **THEN** Source is above Rendered with a horizontal resizer adjusting vertical allocation

#### Scenario: Either split orientation enforces a minimum pane size
- **WHEN** a pane is dragged in either split orientation
- **THEN** each pane MUST retain a minimum size no smaller than 160 CSS pixels along the split axis during drag

#### Scenario: Split panes render their respective representations
- **WHEN** a split layout renders the active document
- **THEN** Source MUST follow single Source rendering rules: raw text in `<pre><code>`, line-number gutter, and the same distinguishing class on the whole-file `<pre>`
- **AND** Rendered MUST follow single Rendered rendering rules

#### Scenario: Side-by-side renders source on the left and rendered on the right
- **WHEN** a user is viewing a Markdown document
- **AND** activates the side-by-side layout
- **THEN** the preview body shows two panes: Source on the left, Rendered on the right
- **AND** a vertical resizer is rendered between them

#### Scenario: Stacked renders source above rendered
- **WHEN** a user is viewing a Markdown document
- **AND** activates the stacked layout
- **THEN** the preview body shows two panes: Source on top, Rendered below
- **AND** a horizontal resizer is rendered between them

#### Scenario: Dragging the resizer reallocates space between panes
- **WHEN** the layout is side-by-side
- **AND** the user drags the resizer to the right
- **THEN** the Source pane grows wider
- **AND** the Rendered pane shrinks by the same amount
- **AND** neither pane shrinks below its minimum size

#### Scenario: Panes scroll independently in split layouts
- **WHEN** the layout is side-by-side or stacked with link scrolling off
- **AND** the user scrolls one of the two panes
- **THEN** the other pane's scroll position is unchanged

#### Scenario: Source pane in split applies the same rendering as single Source view
- **WHEN** the layout is side-by-side or stacked for a Markdown or AsciiDoc document
- **THEN** the Source pane contains a `<pre><code>` block with the file's raw text and a line-number gutter
- **AND** the whole-file `<pre>` carries the same distinguishing class used in single Source view

### Requirement: Activating the layout chooser does not change the active document or navigation

Activating a layout segment MUST NOT change selected document, push history, alter Pin/Follow, switch Mode, or change Source/Rendered preference. It SHOULD apply without a full document reload and MUST NOT flash "Document unavailable" or an empty preview when representations are already in the in-memory document view cache. Missing representations SHALL follow the fetch rule below.

#### Scenario: A layout change requires an uncached representation
- **WHEN** only Source or Rendered is cached and the new layout requires the other
- **THEN** the missing representation MAY be fetched through the existing document API
- **AND** previously rendered content MUST remain visible during the fetch, without an empty-state flash

#### Scenario: Active path stays the same after layout change
- **WHEN** a user is viewing document A in single layout
- **AND** activates side-by-side layout
- **THEN** the preview-path label still shows document A's path
- **AND** the Files-pane selection still highlights document A

#### Scenario: Layout change does not flash an empty state
- **WHEN** a user activates side-by-side or stacked layout on a document whose Source and Rendered representations are both cached
- **THEN** the preview body updates to the split representation directly
- **AND** the preview does not show "Document unavailable" or any equivalent empty state during the transition

#### Scenario: Layout change preserves the Source / Rendered preference
- **WHEN** the Source / Rendered preference is Rendered
- **AND** the user shows Both and switches between Side by side and Stacked
- **THEN** the preference is still Rendered, as a code file and a later visit show

### Requirement: Side-by-side auto-stacks at narrow widths without overwriting preference

If the stored layout is **side-by-side** but each pane would be narrower than about 25 times the root text size (22 in a window less than 40 high), the system SHALL render **stacked** without changing the stored preference. The width SHALL be what the panes really get, without the preview's margins and an open outline's rail. With room again, it SHALL restore side-by-side without user action.

#### Scenario: Available width determines automatic fallback
- **WHEN** side-by-side cannot fit two readable panes
- **THEN** they SHALL be stacked, and the fallback MUST NOT overwrite the stored layout preference
- **AND** the fallback threshold SHALL be no smaller than `2 × minPaneSize` plus resizer width

#### Scenario: Auto-stack engages at narrow widths
- **WHEN** the layout preference is side-by-side
- **AND** the preview body width drops below the side-by-side threshold (for example because the sidebar is opened, the window is resized, or the terminal is docked side)
- **THEN** the preview body renders in stacked layout
- **AND** the stored layout preference remains side-by-side

#### Scenario: Auto-stack releases when width grows back
- **WHEN** the layout is auto-stacked because of narrow width
- **AND** the preview body width grows above the side-by-side threshold
- **THEN** the preview body renders in side-by-side layout without user action

#### Scenario: Auto-stack does not engage when preference is stacked or single
- **WHEN** the layout preference is stacked or single
- **THEN** the auto-stack fallback has no effect regardless of preview body width

#### Scenario: The outline takes the room
- **WHEN** side-by-side is shown in an 1100 px wide preview and the reader opens the outline
- **THEN** the panes are stacked beside the outline
- **WHEN** the reader closes the outline
- **THEN** the panes are side by side again

### Requirement: View-mode preference is global and persisted

The view choice SHALL be global, persisted, and apply to the current and every later document. It SHALL hold the documents' view (Rendered by default, or Source) and whether Diff is read. Source chosen on a text/source file SHALL NOT change the documents' view. Diff SHALL carry over to files with changes only: another file SHALL open in its documents' view, or Source for text/source files. Stored values SHALL be `"rendered"`, `"source"` or `"diff"`; others MUST count as missing.

#### Scenario: Stored view mode is outside the supported enum
- **WHEN** the stored view preference is not `"rendered"`, `"source"`, or `"diff"`
- **THEN** it MUST be treated as missing and fall back to Rendered

#### Scenario: First visit defaults to Rendered
- **WHEN** the user opens UatuCode for the first time with no stored preference
- **AND** opens a Markdown document
- **THEN** the document is shown in Rendered view
- **AND** the view chooser indicates Rendered is active

#### Scenario: View-mode persists across reload
- **WHEN** the user switches a document's view to Source
- **AND** reloads the page
- **THEN** the active document is shown in Source view
- **AND** the chooser indicates Source is active

#### Scenario: Diff preference persists across reload
- **WHEN** the user switches the view of a changed file to Diff
- **AND** reloads the page
- **THEN** the active document is shown in Diff view
- **AND** the chooser indicates Diff is active

#### Scenario: View-mode applies across documents
- **WHEN** the user switches the view to Source while document A is open
- **AND** then opens document B (Markdown or AsciiDoc) via the Files pane
- **THEN** document B is shown in Source view

#### Scenario: Source on a code file
- **WHEN** the reader leaves Diff for Source on a `.ts` file and opens a Markdown document
- **THEN** the document opens in the view last chosen on a document, Rendered by default

#### Scenario: Diff meets a file without changes
- **WHEN** Diff is chosen and the reader opens a file without changes or without Git history
- **THEN** a document opens in Rendered or Source as last chosen on a document, and a text/source file in Source
- **WHEN** the reader then opens a changed file
- **THEN** it opens in Diff

#### Scenario: A file written a moment ago
- **WHEN** Diff is chosen and the reader opens a file that the change list does not know about yet
- **THEN** the file's own diff decides whether it opens in Diff

#### Scenario: A search result shown in Source
- **WHEN** a project search result opens in Source because Rendered cannot show the match
- **THEN** the stored choice is unchanged and the next document opens in it

## ADDED Requirements

### Requirement: Both offers its two arrangements

While Both is the chosen view of a Markdown/AsciiDoc document, a bar between the preview header and the document SHALL expose a layout chooser: a radio control labelled **Side by side** and **Stacked**, in the header chooser's segmented-pill primitive and named for arranging Source and Rendered. It SHALL be hidden while two columns do not fit, since only Stacked is then possible.

#### Scenario: Preview kind or view mode determines layout-chooser visibility
- **WHEN** Rendered, Source or Diff is the chosen view, or a text/source document or a non-document preview (commit view, review-score view, empty state) is active
- **THEN** the layout chooser SHALL NOT appear

#### Scenario: Both is chosen for a document
- **WHEN** the reader chooses Both on a Markdown or AsciiDoc document in a wide preview
- **THEN** the layout chooser appears above the two panes with Side by side and Stacked
- **AND** the arrangement last chosen is the checked one, Side by side on first use

#### Scenario: Side by side does not fit
- **WHEN** the preview is too narrow for two columns
- **THEN** both views are stacked and the layout chooser is hidden
- **AND** a stored side-by-side preference is unchanged

### Requirement: Both panes stay on the same section
While Both shows a document with headings, choosing an outline entry SHALL bring its heading to the top of Rendered and its line to the top of Source. A visible, persisted **Link scrolling** toggle, on by default, SHALL keep the pane the reader is not scrolling on the same section, in proportion between two headings. A `#` line inside a code block SHALL NOT count as a heading.

#### Scenario: Outline entry
- **WHEN** Both is shown and the reader chooses an entry in the outline
- **THEN** Rendered shows the heading and Source shows the line that makes it

#### Scenario: Scrolling one pane
- **WHEN** link scrolling is on and the reader scrolls Source to a section
- **THEN** Rendered shows that section
- **WHEN** the reader turns link scrolling off and scrolls Source again
- **THEN** Rendered does not move, and the choice holds after a reload

#### Scenario: Nothing to link by
- **WHEN** the document has no heading
- **THEN** the toggle is not offered and the panes scroll separately

### Requirement: Header controls keep their places
Switching between Rendered, Both, Source and Diff SHALL leave the view chooser and the actions after it where they are in the header; controls that only one view needs SHALL appear before the chooser. The title SHALL use the width the controls leave free.

#### Scenario: From Rendered to Source in a wide preview
- **WHEN** the reader switches from Rendered to Source, where Wrap appears
- **THEN** the chooser, Copy and Outline have not moved

### Requirement: Preview choosers follow the keyboard conventions of radio groups
The view chooser, the layout chooser and the Diff style toggle SHALL each have one Tab stop, on the checked choice. The arrow keys SHALL move the focus to the next or previous visible choice, wrapping around, and select it.

#### Scenario: Arrow key changes the view
- **WHEN** Rendered has the focus and the reader presses Right Arrow
- **THEN** Both is focused and selected

#### Scenario: Tab leaves the group
- **WHEN** a choice has the focus and the reader presses Tab
- **THEN** the focus moves past the group's other choices

#### Scenario: Focus survives the rerender
- **WHEN** an arrow key changes the Diff style and the diff renders again
- **THEN** the focus is on the newly selected style

### Requirement: The preview header offers each document's views

The preview header SHALL expose one segmented radio chooser holding every way to show the document: Rendered/Both/Source/Diff for Markdown and AsciiDoc, and Source/Diff only for text/source files. **Both** SHALL show Source and Rendered together, and SHALL be the one checked choice while they are. The other choices SHALL each show that view alone.

#### Scenario: View segments reflect document kind and preview context
- **WHEN** the active document is text/source (for example `.ts`, `.py`, `.json`)
- **THEN** Rendered and Both SHALL NOT appear because there is no separate rendered representation

#### Scenario: Non-document and binary previews suppress view segments
- **WHEN** a non-document commit view, review-score view, empty state, or binary "preview unavailable" preview is active
- **THEN** the chooser SHALL NOT appear

#### Scenario: An unavailable view preference falls back for any document kind
- **WHEN** a document kind cannot provide the persisted preferred view
- **THEN** it SHALL fall back to the first segment (Source for text/source, Rendered for Markdown/AsciiDoc) without overwriting the preference

#### Scenario: A split view keeps every single view reachable
- **WHEN** side-by-side or stacked layout is active
- **THEN** the chooser SHALL remain visible so that Diff, Source or Rendered can replace both panes
- **AND** Both SHALL be the only segment that looks selected and the only one reported as checked

#### Scenario: Chooser appears with four segments for Markdown documents
- **WHEN** the active preview is a Markdown document
- **AND** the active layout is single
- **THEN** the preview header displays the view chooser with Rendered, Both, Source, and Diff segments

#### Scenario: Chooser appears with four segments for AsciiDoc documents
- **WHEN** the active preview is an AsciiDoc document
- **AND** the active layout is single
- **THEN** the preview header displays the view chooser with Rendered, Both, Source, and Diff segments

#### Scenario: Chooser appears with Source and Diff for text / source files
- **WHEN** the active preview is a text or source file (for example `.ts`, `.py`, `.json`)
- **THEN** the preview header displays the view chooser with Source and Diff segments only
- **AND** the Rendered segment is not shown

#### Scenario: Chooser is hidden for non-document previews
- **WHEN** the active preview is a commit view, review-score view, or the empty state
- **THEN** the view chooser is not rendered in the preview header

#### Scenario: Chooser stays visible in split layouts so Diff remains reachable
- **WHEN** the active layout is side-by-side or stacked
- **AND** the active preview is a Markdown or AsciiDoc document
- **THEN** the view chooser is rendered in the preview header with all four segments
- **AND** the Diff segment is clickable

#### Scenario: Clicking Source or Rendered while in split shows that view alone
- **WHEN** the active layout is side-by-side or stacked
- **AND** the user clicks the Source or Rendered segment in the view chooser
- **THEN** the clicked view replaces the split and is the checked choice
- **AND** the layout chooser is gone

#### Scenario: Persisted preference not available for kind falls back to first available segment
- **WHEN** the persisted view preference is Rendered
- **AND** the active document is a text / source file (no Rendered segment is shown)
- **THEN** the chooser indicates Source is active
- **AND** the persisted preference value is unchanged

## REMOVED Requirements

### Requirement: Layout chooser in the preview header

**Reason**: The view chooser and the layout chooser were two rows of competing controls. Both is now one of the views, and only its arrangement is a separate choice.

**Migration**: `Both offers its two arrangements` replaces it.

### Requirement: Per-document Source/Rendered view toggle in the preview header

**Reason**: In a split, choosing Source or Rendered changed nothing on screen; it now shows that view alone, and Both names the combined view.

**Migration**: `The preview header offers each document's views` replaces it.
