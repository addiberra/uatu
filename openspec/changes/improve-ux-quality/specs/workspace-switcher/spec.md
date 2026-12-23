## MODIFIED Requirements

### Requirement: The switcher names where you work
The switcher SHALL name the workspace the page works in, then its branch: for a Git checkout the repository's name with the branch as secondary text (`Detached HEAD` or `Branch unknown` when that is the fact, never a guess), and otherwise the display name alone. Each label is cut on its own when too long. The switcher SHALL be offered whenever the page is served by a Hub, and be absent otherwise.

#### Scenario: Touch mode's switcher button
- **WHEN** a Hub-served workspace on `feat/switcher` in repository `uatu` is shown on a 390×844 touch phone
- **THEN** the bottom bar's last control, about one and a half tab cells wide with a divider before it, shows a branch glyph over `uatu` with `feat/switcher` in smaller muted text below, each cut in the middle when long
- **AND** it is a button outside the tablist: it never reads as selected, the arrow keys that rove the four tabs skip it, and it is one Tab stop after the tabs
- **AND** its accessible name reads like `Switch. Working in uatu, feat/switcher. 1 workspace awaiting your reply.`
- **AND** it carries the attention badge under the existing badge rules, its face dims while the session is stopped, and it is present on every tab

#### Scenario: A phone in landscape
- **WHEN** the same page is shown on an 844×390 touch phone
- **THEN** the button puts the glyph, the workspace name, the branch and the attention count on one line in the slim bar, and a tap at its centre reaches it

#### Scenario: Desktop's chip
- **WHEN** the same workspace is shown in desktop mode
- **THEN** the sidebar header's chip shows the branch glyph with the session's liveness dot, `uatu` and then `feat/switcher` in muted text, with the same accessible name as the touch button
- **AND** activating it opens the switcher

#### Scenario: A long workspace name
- **WHEN** the workspace name is longer than the chip
- **THEN** the name is cut with an ellipsis, the branch stays visible beside it, and the chip's tooltip carries both in full

#### Scenario: A linked worktree
- **WHEN** the page works in a linked worktree on `feature/alpha` of repository `atlas`
- **THEN** every face names `atlas` first and `feature/alpha` second

#### Scenario: The collapsed sidebar's rail
- **WHEN** the same workspace is shown in desktop mode with the sidebar collapsed to its rail
- **THEN** the rail carries a branch-glyph button with the chip's accessible name (also its tooltip) and attention badge, which opens the same switcher beside the rail and takes focus back when it closes

#### Scenario: A first Hub read that fails
- **WHEN** a Hub-served page's first read of the Hub's state gets no answer, or a busy or failing Hub's
- **THEN** the page asks again on a backoff, without a reload
- **AND** once the Hub answers, the switcher is offered and the page's location is remembered for the Hub pages' Back, as on a first read that answers

#### Scenario: Outside a Hub
- **WHEN** a session is not served by a Hub
- **THEN** there is no switcher button and the bar has its four tabs, and the sidebar header has no chip

#### Scenario: Standalone checkout with a `.git` file and unreadable HEAD
- **WHEN** a standalone workspace uses a `.git` file (such as `--separate-git-dir`), has no registered worktree children, and its HEAD cannot be read
- **THEN** without extending `/api/hub/state`, the Hub publishes neither branch nor `createWorktree`, so the switcher falls back to the workspace's display name (matching the Hub dashboard)

## ADDED Requirements

### Requirement: The switcher's search preselects the first match
While the switcher's search holds text, the first row it can open SHALL be the combobox's active row, shown and announced as such, and Enter SHALL open it. Opening the switcher or clearing the search SHALL leave no row active.

#### Scenario: Enter opens the only match
- **WHEN** the user types `pay` with one checkout matching and presses Enter
- **THEN** that checkout opens, without an arrow key first
- **AND** before Enter the row is highlighted and is the search field's active descendant
