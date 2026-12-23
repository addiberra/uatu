## MODIFIED Requirements

### Requirement: Layout chooser in the preview header

Markdown/AsciiDoc previews SHALL expose an inline layout chooser above the body as a sibling above `#preview` in the preview shell, not inside the pinned header pill. It MUST be a radio control labelled **Single**, **Side by side**, and **Stacked**, in the header chooser's segmented-pill primitive. It SHALL say that the last two show Source and Rendered together. Side by side SHALL be hidden while two columns do not fit.

#### Scenario: Preview kind or view mode determines layout-chooser visibility
- **WHEN** a non-document preview (commit view, review-score view, empty state) or a text/source document with identical rendered/source views (such as `.ts`, `.py`, `.json`) is active
- **THEN** the layout chooser SHALL NOT appear

#### Scenario: Diff suppresses layout orientation until another view is selected
- **WHEN** Diff is active
- **THEN** the layout chooser SHALL be hidden because Diff is single-pane with no split orientation in this version; these split layouts pair Source and Rendered only
- **WHEN** the view returns to Rendered or Source for a Markdown/AsciiDoc document
- **THEN** the layout chooser SHALL return

#### Scenario: Layout chooser appears for Markdown documents
- **WHEN** the active preview is a Markdown document
- **AND** the active view-mode is Rendered or Source
- **THEN** an inline layout chooser is rendered above the document body with three segments (Single, Side by side, Stacked)

#### Scenario: Layout chooser appears for AsciiDoc documents
- **WHEN** the active preview is an AsciiDoc document
- **AND** the active view-mode is Rendered or Source
- **THEN** an inline layout chooser is rendered above the document body with three segments (Single, Side by side, Stacked)

#### Scenario: Layout chooser is hidden for source / text files
- **WHEN** the active preview is a text or source file (for example `.ts`, `.py`, `.json`)
- **THEN** no inline layout chooser is rendered above the document body

#### Scenario: Layout chooser is hidden for non-document previews
- **WHEN** the active preview is a commit view, review-score view, or the empty state
- **THEN** no inline layout chooser is rendered above the document body

#### Scenario: Layout chooser is hidden when the active view-mode is Diff
- **WHEN** the active view-mode is Diff for a Markdown or AsciiDoc document
- **THEN** no inline layout chooser is rendered above the document body

#### Scenario: Layout chooser reappears when leaving Diff view-mode
- **WHEN** the active view-mode changes from Diff to Rendered or Source
- **AND** the active preview is a Markdown or AsciiDoc document
- **THEN** the inline layout chooser is rendered above the document body

#### Scenario: The chooser says what it splits
- **WHEN** the chooser is shown
- **THEN** `Source + Rendered:` stands before the split choices
- **AND** their accessible names are `Side by side, Source and Rendered` and `Stacked, Source above Rendered`

#### Scenario: Side by side does not fit
- **WHEN** the preview is too narrow for two columns
- **THEN** the chooser shows Single and Stacked only
- **AND** a stored side-by-side preference shows as Stacked

### Requirement: Side-by-side auto-stacks at narrow widths without overwriting preference

If stored layout is **side-by-side** but available preview-body width is below the readable two-pane threshold (480 px, never below `2 × minPaneSize` plus resizer width), the system SHALL render **stacked** without changing the stored preference. Above that threshold again, it SHALL restore side-by-side without user action.

#### Scenario: Available width determines automatic fallback
- **WHEN** side-by-side cannot fit two readable panes
- **THEN** the fallback threshold SHALL be no smaller than `2 × minPaneSize` plus resizer width, and the fallback MUST NOT overwrite the stored layout preference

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

### Requirement: Preview choosers follow the keyboard conventions of radio groups
The view chooser, the layout chooser and the Diff style toggle SHALL each have one Tab stop, on the checked choice. The arrow keys SHALL move the focus to the next or previous visible choice, wrapping around, and select it.

#### Scenario: Arrow key changes the view
- **WHEN** Rendered has the focus and the reader presses Right Arrow
- **THEN** Source is focused and selected

#### Scenario: Tab leaves the group
- **WHEN** a choice has the focus and the reader presses Tab
- **THEN** the focus moves past the group's other choices

#### Scenario: Focus survives the rerender
- **WHEN** an arrow key changes the Diff style and the diff renders again
- **THEN** the focus is on the newly selected style

### Requirement: The preview header offers each document's views

The preview header SHALL expose a per-document segmented radio chooser using the existing Mode toggle's visual language: Rendered/Source/Diff for Markdown and AsciiDoc, and Source/Diff only for text/source files. The chooser SHALL remain usable in split layouts and respect the preview-kind and preference-fallback rules below.

#### Scenario: View segments reflect document kind and preview context
- **WHEN** the active document is text/source (for example `.ts`, `.py`, `.json`)
- **THEN** Rendered SHALL NOT appear because there is no separate rendered representation

#### Scenario: Non-document and binary previews suppress view segments
- **WHEN** a non-document commit view, review-score view, empty state, or binary "preview unavailable" preview is active
- **THEN** the chooser SHALL NOT appear

#### Scenario: An unavailable view preference falls back for any document kind
- **WHEN** a document kind cannot provide the persisted preferred view
- **THEN** it SHALL fall back to the first segment (Source for text/source, Rendered for Markdown/AsciiDoc) without overwriting the preference

#### Scenario: A split view keeps every single view reachable
- **WHEN** side-by-side or stacked layout is active
- **THEN** the chooser SHALL remain visible so that Diff, Source or Rendered can replace both panes
- **AND** Source and Rendered SHALL both be marked as shown, in the colours of a selected segment, neither as the checked choice, and each SHALL explain that choosing it shows that view alone

#### Scenario: Chooser appears with three segments for Markdown documents
- **WHEN** the active preview is a Markdown document
- **AND** the active layout is single
- **THEN** the preview header displays the view chooser with Rendered, Source, and Diff segments

#### Scenario: Chooser appears with three segments for AsciiDoc documents
- **WHEN** the active preview is an AsciiDoc document
- **AND** the active layout is single
- **THEN** the preview header displays the view chooser with Rendered, Source, and Diff segments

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
- **THEN** the view chooser is rendered in the preview header with all three segments
- **AND** the Diff segment is clickable

#### Scenario: Clicking Source or Rendered while in split shows that view alone
- **WHEN** the active layout is side-by-side or stacked
- **AND** the user clicks the Source or Rendered segment in the view chooser
- **THEN** the clicked view replaces the split and is the checked choice
- **AND** the layout chooser shows Single

#### Scenario: Persisted preference not available for kind falls back to first available segment
- **WHEN** the persisted view preference is Rendered
- **AND** the active document is a text / source file (no Rendered segment is shown)
- **THEN** the chooser indicates Source is active
- **AND** the persisted preference value is unchanged

## REMOVED Requirements

### Requirement: Per-document Source/Rendered view toggle in the preview header

**Reason**: In a split, choosing Source or Rendered changed nothing on screen; it now shows that view alone.

**Migration**: `The preview header offers each document's views` replaces it.
