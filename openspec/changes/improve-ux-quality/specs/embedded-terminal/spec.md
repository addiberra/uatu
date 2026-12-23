## MODIFIED Requirements

### Requirement: Panel supports minimize and fullscreen display modes

The desktop panel header SHALL provide minimize, fullscreen, and Close controls. Minimize SHALL collapse to a header bar while keeping every PTY attached. Desktop fullscreen SHALL fill main content, retaining sidebar and topbar; touch fullscreen SHALL fill the visual viewport with the bottom tab bar as navigation chrome. Both changes SHALL be reversible without PTY-state loss, and active display mode SHALL persist across reloads.

#### Scenario: Touch fullscreen follows collapsing browser chrome
- **WHEN** touch fullscreen is active, including while the browser URL bar collapses or expands
- **THEN** dynamic-viewport units keep the panel pinned to the entire visual viewport without a gap
- **AND** no sidebar or preview is visible, the page behind cannot scroll, and the bottom tab bar remains navigation chrome

#### Scenario: Minimize collapses without losing the session
- **WHEN** a pane is running an active process (e.g., `tail -f` is producing output)
- **AND** the user clicks minimize
- **THEN** the panel body is hidden and only the header bar remains visible
- **AND** every PTY remains attached
- **AND** restoring the panel resumes display of accumulated output

#### Scenario: Fullscreen expands within the app grid
- **WHEN** the user clicks fullscreen in desktop mode
- **THEN** the panel expands to cover the main content area
- **AND** the sidebar and the topbar remain visible
- **AND** xterm fit recalculates so panes use the new dimensions

#### Scenario: Fullscreen covers the whole screen in touch mode
- **WHEN** the panel enters fullscreen in touch mode
- **THEN** the panel covers the visual viewport above the tab bar with no sidebar or preview visible
- **AND** the page behind the panel cannot scroll
- **AND** xterm fit recalculates so panes use the new dimensions

#### Scenario: Esc exits fullscreen
- **WHEN** the panel is in fullscreen mode
- **AND** the user presses `Esc` (and no confirmation modal is open)
- **THEN** in desktop mode the panel returns to its previous display mode, and in touch mode the Preview tab becomes active
- **AND** PTYs remain attached

#### Scenario: Display mode persists across reload
- **WHEN** the user puts the panel in fullscreen mode and reloads the page
- **THEN** on reload the panel is restored to fullscreen mode

#### Scenario: The toggle restores a minimized panel
- **WHEN** the panel is minimized in desktop mode and the user presses Ctrl+` or activates a Terminal toggle
- **THEN** the panel returns to its normal size with focus in the active pane, instead of being hidden

#### Scenario: Header controls are easy to hit
- **WHEN** the panel header renders
- **THEN** each control is at least 24 by 24 CSS pixels in desktop mode and at least 44 by 44 in touch mode

### Requirement: Panel supports splitting into multiple terminal panes

The panel SHALL provide a split control creating concurrent panes within it, each with its own PTY, `sessionId`, focus, Close (×) while there are several, and resizer between siblings. Panes SHALL be side-by-side when bottom-docked and stacked when right-docked. Pane count is bounded by the soft cap (8) and per-pane minimum drag size, preventing unusable widths; splitting SHALL be disabled at the cap. Closing the last pane SHALL hide the panel.

#### Scenario: Split dragging cannot collapse a pane below usable size
- **WHEN** the user drags a resizer between sibling panes
- **THEN** the per-pane minimum drag size bounds the layout so no pane collapses below usable width
- **AND** each pane retains independent focus, a close control, and a resizer between it and its sibling

#### Scenario: Split spawns a second pane with a fresh PTY
- **WHEN** a single-pane panel is open and the user activates split
- **THEN** a second pane appears
- **AND** within 500 milliseconds it is connected to a new PTY with its own `sessionId`
- **AND** keyboard focus moves to the new pane

#### Scenario: Split orientation matches dock
- **WHEN** the panel is bottom-docked and split
- **THEN** the two panes are arranged side-by-side, each occupying half the panel width by default
- **WHEN** the panel is right-docked and split
- **THEN** the two panes are stacked, each occupying half the panel height by default

#### Scenario: Inter-pane resizer adjusts split ratio
- **WHEN** the panel is split
- **AND** the user drags the resizer between the two panes
- **THEN** the panes' relative sizes change accordingly
- **AND** both xterm fit addons recompute their grids

#### Scenario: Split control disabled at the soft cap
- **WHEN** the panel already has the maximum number of panes (8)
- **THEN** the split control is disabled

#### Scenario: Closing the last pane hides the panel
- **WHEN** the panel has one pane (the user has previously closed the other or never split)
- **AND** the user closes it with the panel's Close control (after confirmation, if it has an attached PTY)
- **THEN** the panel is removed from layout
- **AND** the persisted visibility flag becomes hidden

#### Scenario: Closing one of multiple panes keeps the panel open
- **WHEN** the panel has two or more panes
- **AND** the user closes one (after confirmation, if attached)
- **THEN** that pane is removed
- **AND** the remaining panes expand to share the freed space
- **AND** the panel and the other PTYs remain visible

#### Scenario: One pane has one close control
- **WHEN** the panel shows a single pane
- **THEN** the pane has no close control of its own, since the panel's Close control does the same

### Requirement: Phone-class viewports hide panel geometry controls
In touch mode the panel header SHALL hide the split, dock-toggle, minimize and fullscreen controls and the panel resizer, keeping the title, font-size and close controls: the tab bar is the way out of the terminal. Hiding SHALL be presentation-only: stored dock, size, and split state remain intact and reappear in desktop mode.

#### Scenario: Touch header is slim
- **WHEN** the terminal panel renders in touch mode
- **THEN** the split, dock-toggle, minimize and fullscreen buttons and the resizer are not visible
- **AND** the font-size and close controls remain available

#### Scenario: Geometry state survives touch mode
- **WHEN** a session whose panel is right-docked and split is viewed in touch mode and later in desktop mode
- **THEN** the desktop view renders the panel right-docked with its split panes intact
