## MODIFIED Requirements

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
