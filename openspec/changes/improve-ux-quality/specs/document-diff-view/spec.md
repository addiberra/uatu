## MODIFIED Requirements

### Requirement: Diff view degrades gracefully in non-git, unchanged, and binary cases

When the reader chooses Diff for a file that is `unsupported-no-git`, `unchanged`, or `binary`, Diff SHALL replace diff content with one explanatory muted preview-body card, without loading or invoking `@pierre/diffs`, and SHALL keep Diff selected. Without Git history or changes, the card SHALL offer **Show document**.

#### Scenario: State cards explain the exact non-text outcome
- **WHEN** the active file returns a non-text diff kind
- **THEN** `unsupported-no-git` MUST identify no Git history; `unchanged` MUST identify no changes against the resolved base and SHALL display that ref; `binary` MUST identify a changed binary and SHALL display the ref
- **AND** the Diff segment SHALL remain selected so leaving requires no toggle reactivation

#### Scenario: Non-git workspace shows a muted "no git history" card
- **WHEN** the active Diff view targets a file whose watched root is not in a git repository
- **THEN** the preview body shows a muted card stating that no git history is available
- **AND** the `@pierre/diffs` library is not loaded for that render
- **AND** the Diff segment remains the active view

#### Scenario: Unchanged file shows a muted "no changes" card
- **WHEN** the active Diff view targets a file whose contents match the resolved review base
- **THEN** the preview body shows a muted card stating that the file has no changes
- **AND** the card displays the resolved base ref
- **AND** the `@pierre/diffs` library is not invoked for that render

#### Scenario: Binary file shows a muted "binary file changed" card
- **WHEN** the active Diff view targets a binary file that differs from the resolved review base
- **THEN** the preview body shows a muted card identifying the file as a changed binary
- **AND** the card displays the resolved base ref
- **AND** the `@pierre/diffs` library is not invoked for that render

#### Scenario: Show document leaves the Diff preference alone
- **WHEN** the reader activates Show document on an unchanged file's card
- **THEN** that file opens in Rendered, or in Source when it has no Rendered view
- **AND** the stored preference remains Diff, so the next changed file opens in Diff

## ADDED Requirements

### Requirement: Diff offers Unified and Split

Pierre-path Diff SHALL offer a Unified/Split toggle among the header's view options, with one global persisted preference, default Unified. Changing it MUST rerender from cached payload without a network round-trip or full document reload; fallback and non-Diff views SHALL omit it. Without room for two columns, Diff SHALL render Unified and hide the toggle, keeping the stored preference.

#### Scenario: The layout choice uses shared styling and independent persistence
- **WHEN** a Pierre-path Diff renders
- **THEN** its two-segment toggle SHALL have the view chooser's style
- **AND** Unified SHALL stack deletions above additions in classic Git shape; Split SHALL place deletions left and additions right
- **AND** one global preference SHALL persist in `localStorage` under a key distinct from `uatu:view-mode` and `uatu:view-layout`, defaulting Unified on first visit
- **WHEN** a segment is clicked
- **THEN** persistence MUST update immediately and the active diff MUST rerender in place using cached payload without fetch or full reload
- **AND** state-card and lightweight large-diff fallbacks SHALL omit the toggle, as SHALL every non-Diff view

#### Scenario: First visit defaults to Unified
- **WHEN** the user opens the Diff view for the first time on a fresh `localStorage`
- **AND** the diff renders via Pierre (not a fallback path)
- **THEN** a two-segment toggle is rendered with Unified active and Split inactive

#### Scenario: Clicking Split re-renders the diff in place
- **WHEN** the user clicks the Split segment of the toggle while a diff is rendered
- **THEN** the toggle indicates Split as active
- **AND** the active diff re-renders with Pierre's side-by-side layout using the already-cached payload
- **AND** no new fetch is made against `/api/document/diff`

#### Scenario: Diff-style preference persists across reload
- **WHEN** the user clicks Split
- **AND** reloads the page
- **AND** re-opens the Diff view
- **THEN** the toggle indicates Split as active and the diff renders side-by-side

#### Scenario: Fallback paths do not render the toggle
- **WHEN** the Diff view renders an `unsupported-no-git`, `unchanged`, `binary`, or large-diff lightweight-fallback state
- **THEN** no Unified / Split toggle is rendered

#### Scenario: Toggle does not appear outside the Diff view
- **WHEN** the active view-mode is Rendered or Source for any document
- **THEN** no Unified / Split toggle is rendered

#### Scenario: A phone shows Split as Unified
- **WHEN** the stored preference is Split and the preview is too narrow for Source and Rendered side by side
- **THEN** the diff renders unified and the toggle is hidden
- **WHEN** the preview is wide enough again
- **THEN** the diff renders side by side without user action

### Requirement: Diff text stays readable in both themes
Every syntax token SHALL have a contrast of at least 4.5:1 on each background a diff paints: unchanged, added and removed rows, and changed words, in both themes. The line numbers and the +/− counts SHALL reach the same contrast. Added and removed rows SHALL remain visibly tinted.

#### Scenario: Token on a changed word
- **WHEN** a comment lies inside a highlighted changed word in the light or dark theme
- **THEN** its contrast is at least 4.5:1

### Requirement: Diff states a file's name and counts once
The preview header SHALL be the one place that names the diffed file and shows its counts, additions first. The diff body SHALL add its own file header only for a rename, where it shows the old and the new name without counts.

#### Scenario: Modified file
- **WHEN** a modified file is shown in Diff
- **THEN** its counts appear once, as `+7 −152` in the facts strip

#### Scenario: Renamed file
- **WHEN** a renamed file is shown in Diff
- **THEN** the diff body names both paths

### Requirement: Diff rows state their change without colour
Every added row SHALL carry a plus and every removed row a minus beside its code. In Unified, a file with both versions SHALL show the old and the new line number in columns of their own. The marks and numbers MUST NOT become part of the code that is selected, copied or found.

#### Scenario: Unchanged row below an insertion
- **WHEN** a line was inserted above an unchanged one in Unified
- **THEN** the unchanged row shows its old number and its new number, one higher

#### Scenario: New file
- **WHEN** a file without an old version is shown in Unified
- **THEN** there is one column of numbers

### Requirement: Diff rows read in order to assistive technology
Each diff row SHALL be read as its change, its line number and its code, in the order of the file. The number columns SHALL be hidden from assistive technology. In Split, each side SHALL be a group named for its version.

#### Scenario: Reading a changed line
- **WHEN** a screen reader reads a replaced line 3
- **THEN** it meets `Removed, old line 3:` with the old code, then `Added, line 3:` with the new code

### Requirement: Diff offers previous and next change
While a diff with changed rows is shown, the view options SHALL offer Previous change and Next change, also on Shift+F7 and F7, and between them how many changes there are. Each SHALL bring the next group of adjacent changed rows into view, continue from the other end past the last one, and announce its place among the changes. The place SHALL show between the buttons until the reader scrolls on. A terminal in focus SHALL keep F7.

#### Scenario: Stepping past the last change
- **WHEN** the last of three changes is shown and the reader chooses Next change
- **THEN** the first change is in view, `Change 1 of 3` is announced and `1 of 3` shows between the buttons
- **WHEN** the reader scrolls away
- **THEN** `3 changes` shows there again

#### Scenario: No rows to step through
- **WHEN** Rendered, Source, an explanatory card or the plain large-diff fallback is shown
- **THEN** neither control is shown

## REMOVED Requirements

### Requirement: Diff view exposes a Unified / Split layout toggle inside the diff body

**Reason**: The settings of a view sat in three places: in the toolbar, above the panes and inside the diff.

**Migration**: `Diff offers Unified and Split` replaces it, among the header's view options.
