## ADDED Requirements

### Requirement: The sidebar is a drawer in a narrow desktop window
In desktop mode at 900 CSS pixels and below, Preview SHALL be visible and fill the window's height, and the sidebar SHALL show as its rail. The rail's expand control SHALL open the sidebar as a drawer over the work area, which does not move. Opening and closing the drawer SHALL NOT change the stored collapse preference.

#### Scenario: A narrow window shows Preview
- **WHEN** a desktop window loads or is narrowed to 900 pixels or less
- **THEN** Preview fills the height beside the rail, and the page itself does not scroll

#### Scenario: Dismissing the drawer
- **WHEN** the drawer is open and the user presses Escape, presses outside it, or uses its close control
- **THEN** it closes and focus returns to the rail's expand control

#### Scenario: Choosing a file closes the drawer
- **WHEN** the user opens a document, a search result or a commit from the drawer
- **THEN** the drawer closes and Preview shows it with focus
- **AND** expanding a directory, changing a filter or resizing a pane leaves the drawer open

#### Scenario: The drawer is modal over the work area
- **WHEN** the drawer is open
- **THEN** the work area behind it is dimmed and takes no focus or input

#### Scenario: A short or zoomed window
- **WHEN** the drawer is taller than the window
- **THEN** the drawer scrolls, and the Files pane keeps several rows

#### Scenario: Widening the window
- **WHEN** the window grows past 900 pixels
- **THEN** the sidebar is a column again, expanded or collapsed as last chosen there

## MODIFIED Requirements

### Requirement: Collapse and expand the sidebar
The browser UI SHALL provide a control to collapse the sidebar to a narrow rail and a control (or the same toggled control) to restore full width. The preference SHALL persist across reloads in the same browser for that origin; the preview MUST use freed width. The rail SHALL expose Follow and Terminal icon toggles with the state and access behavior below.

#### Scenario: Collapsed-sidebar controls are used by pointer or keyboard
- **WHEN** the sidebar is collapsed
- **THEN** rail Follow and Terminal toggles SHALL drive the same state as expanded-sidebar counterparts without requiring expansion or a keyboard shortcut, including on touch devices
- **AND** each toggle MUST be pointer- and keyboard-reachable and reflect its current state: `aria-pressed` mirrors `followEnabled`, and the terminal control mirrors panel visibility

#### Scenario: Collapsing hides the document list
- **WHEN** a user clicks the sidebar collapse control
- **THEN** the sidebar shrinks to a narrow rail showing the expand control, a Follow toggle, and a Terminal toggle
- **AND** the preview pane grows to fill the freed width

#### Scenario: Toggling the terminal from the rail
- **WHEN** the sidebar is collapsed and the user activates the rail's Terminal toggle
- **THEN** the terminal panel shows (or hides) exactly as the expanded sidebar's Terminal control would
- **AND** the sidebar remains collapsed

#### Scenario: Toggling Follow from the rail
- **WHEN** the sidebar is collapsed and the user activates the rail's Follow toggle
- **THEN** `followEnabled` flips exactly as the sidebar-header Follow chip would flip it
- **AND** the rail toggle's pressed state reflects the new value

#### Scenario: Sidebar collapse persists across reloads
- **WHEN** a user collapses the sidebar and then reloads the page in the same browser
- **THEN** the sidebar is still collapsed after the reload

#### Scenario: Expanding restores the document list
- **WHEN** a user clicks the expand control on a collapsed sidebar
- **THEN** the document list returns to its previous width

#### Scenario: Focus follows the control
- **WHEN** the user collapses or expands the sidebar with its control
- **THEN** focus moves to the control that undoes it

#### Scenario: The sidebar yields its column to Chat
- **WHEN** Chat is open and the work row is too narrow for a comfortable Preview beside it
- **THEN** the sidebar shows as its rail while that lasts, and the stored preference is unchanged
- **AND** the column returns when Chat closes or the row grows
- **AND** expanding the sidebar meanwhile shows it, until Chat is opened again

## REMOVED Requirements

### Requirement: File tree keeps a usable height in the stacked layout
**Reason**: Desktop mode no longer stacks the sidebar above Preview at 900 pixels and below; the sidebar is a drawer there.
**Migration**: See "The sidebar is a drawer in a narrow desktop window", which keeps the file tree's usable height.
