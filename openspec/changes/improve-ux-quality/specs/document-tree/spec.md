## MODIFIED Requirements

### Requirement: Reveal the active document via temporary inclusion when follow crosses the filter boundary

When the filter is `Changed` and follow-mode auto-switches the active document to a path that is not in the filtered set, the path set fed to the library MUST be expanded to include exactly that path plus its ancestor directories, so the row is rendered and selected. Reveal MUST NOT toggle the user's filter setting: `Changed` remains active throughout.

#### Scenario: Temporary active-path inclusion is distinguishable and replaced on selection change
- **WHEN** a Follow-revealed temporary row is shown or the active document subsequently changes
- **THEN** the row MUST have a distinguishing cue (italics and a `not changed` mark, at full contrast) separating "here because Follow asked" from change-set membership
- **AND** every subsequent active-document change, to an in-set or out-of-set path, MUST recompute temporary inclusion and remove the previous temporary row, adding the new one only when outside the set

#### Scenario: Follow auto-switch to an unfiltered path reveals only that one row
- **WHEN** the filter is `Changed`
- **AND** follow-mode auto-switches the active document to `docs/glossary.md` which is not in the change set
- **THEN** the tree includes `docs/glossary.md` and its ancestor directories
- **AND** every other row in the tree continues to be a change-set entry or its ancestor
- **AND** the filter chip continues to read `Changed`

#### Scenario: The temporarily-revealed row carries a visual cue
- **WHEN** a row was added to the tree solely because it is the follow-revealed active path
- **THEN** that row reads `not changed` and is in italics, distinct from the rows around it
- **AND** its text keeps the contrast of any other row, and its accessible name says that it is the open file and not changed

#### Scenario: Switching the active document to another unfiltered path replaces the temporary inclusion
- **WHEN** the filter is `Changed`
- **AND** a temporary reveal is showing path P1
- **AND** follow-mode auto-switches the active document to a different unfiltered path P2
- **THEN** P1 is no longer included in the tree
- **AND** P2 (and its ancestors) is now included with the same visual cue

### Requirement: Display sidebar file count breakdown
The sidebar SHALL display one quiet count of eligible file entries in the selected All, Recent, or Changed view after visibility, filename/path, and media-type filtering. Its accessible name SHALL identify it as a file/result count.

#### Scenario: File count measures eligible entries rather than visible rows or subcounts
- **WHEN** the sidebar count is computed
- **THEN** it SHALL include eligible entries outside the viewport and exclude directories; All SHALL count files regardless of collapsed folders
- **AND** Changed SHALL count changed files only, not an unchanged file listed because it is open
- **AND** the count MUST NOT display binary subcounts, hidden counts, or N-of-M wording

#### Scenario: Counter shows only the total when the tree is uniform
- **WHEN** All contains three eligible text files
- **THEN** the quiet count is 3 and its accessible label identifies three files

#### Scenario: Counter surfaces the binary subcount
- **WHEN** All contains a mix of text and binary files
- **THEN** the count includes all eligible files without a binary subcount

#### Scenario: Counter never includes a hidden segment
- **WHEN** exposure or visibility rules omit files
- **THEN** the count reflects the eligible set and has no hidden segment

#### Scenario: Counter shows `N of M` form under the Changed filter
- **WHEN** Changed contains 12 eligible entries in a workspace with 1,840 indexed entries
- **THEN** the quiet count is 12 rather than 12 of 1,840

#### Scenario: Binary subcount under filter reflects the visible binary count
- **WHEN** two of Changed's 12 eligible files are binary
- **THEN** the quiet count remains 12 with no separate binary statistic

#### Scenario: Collapsed folders do not shrink the count
- **WHEN** All contains 128 eligible files and most containing directories are collapsed
- **THEN** the count remains 128 rather than counting mounted rows

## ADDED Requirements

### Requirement: Ignored files stay readable
A row for an ignored file SHALL be quieter than a tracked file's, in the tree and in Recent, with its name at a contrast of at least 4.5 to 1 in both themes.

#### Scenario: Ignored files shown in the light theme
- **WHEN** ignored files are shown in the tree or in Recent
- **THEN** their names are greyer than a tracked file's and keep a contrast of at least 4.5 to 1 against the row

### Requirement: Open folders survive leaving the workspace
The folders open in the full tree SHALL be kept per workspace for the browser tab's session, and opened again when the page returns or reloads, each as soon as it is listed. A new tab SHALL start from the folders the workspace was last left with in this browser. A folder Git ignores as a whole SHALL NOT be opened again unasked, since that would list its contents.

#### Scenario: To another workspace and back
- **WHEN** the user opens `guides`, goes to another workspace in the same tab, and returns
- **THEN** `guides` is open

#### Scenario: A new tab
- **WHEN** the user leaves the workspace with `guides` open and opens it in a new tab or in the installed app started again
- **THEN** `guides` is open
- **AND** closing it there is what that tab remembers from then on

#### Scenario: Left while Changed was shown
- **WHEN** the page is left with Changed selected and the user selects All after returning
- **THEN** the folders that were open under All are open

### Requirement: Tree rows suit the pointer and show the open file
File rows SHALL be at least 44px tall in touch mode and keep their compact height in desktop mode, with the tree's scrolling and keyboard use following the row height. When the tree first shows, and when its pane changes size before the user works in it, the open file's row SHALL be in view. A file opened from outside the tree SHALL bring its row into view.

#### Scenario: Rows on a phone
- **WHEN** the Files tab is shown in touch mode
- **THEN** each row is 44px tall and a tap anywhere on it opens that row
- **AND** a switch to desktop mode restores the compact rows with the same folders open and the same file selected

#### Scenario: The open file is far down the tree
- **WHEN** a page loads with a file selected that is below the visible rows
- **THEN** the tree scrolls until its row is in view
- **AND** once the user scrolls or uses the tree, a pane resize no longer moves it

#### Scenario: Another file opens while the tree is scrolled away
- **WHEN** Follow, a link or a search result opens a file whose row is out of view
- **THEN** the tree scrolls until that row is in view, without taking focus
- **AND** it stays where it is while the pointer or the keyboard focus is in the tree

### Requirement: A row says when its file was written
A file row SHALL show how long ago its file was written, whole at any sidebar width: the file's name gives way first. The clock mark SHALL belong to the most recently written of all files, and show only when that file is listed.

#### Scenario: A filter hides the newest file
- **WHEN** `NOTES.md` was written last and the filter lists only `README.md`
- **THEN** no row carries the mark

#### Scenario: What a row is called
- **WHEN** a screen reader reads a row's age, in the tree or in Recent
- **THEN** it hears words such as `Written 5 minutes ago`, and `Latest write` first for the marked file in the tree

#### Scenario: A narrow phone
- **WHEN** the Files tab is 320px wide and a file name is long
- **THEN** the name is cut with an ellipsis and the age is whole
