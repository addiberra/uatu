## ADDED Requirements

### Requirement: The sidebar offers project search by name
The sidebar SHALL show a control labelled `Search in files`, in desktop and touch mode, whose tooltip names the platform's shortcut (⇧⌘F or Ctrl+Shift+F). Activating it SHALL open and focus the Search pane. The default pane set stays unchanged.

#### Scenario: Searching with the pane hidden
- **WHEN** a user with the default panes activates `Search in files`
- **THEN** the Search pane appears and its query field has focus

### Requirement: The panes menu can be dismissed
The sidebar panes menu SHALL close on Escape, returning focus to its button, and on a press outside it.

#### Scenario: Escape and outside press
- **WHEN** the panes menu is open and the user presses Escape, or presses elsewhere
- **THEN** the menu closes, and after Escape its button has focus

### Requirement: The filename filter leads to its matches
With a query in the Files filename filter, ArrowDown SHALL move focus to the first matching file and Enter SHALL open it. A query with no counted match SHALL say what was searched, naming the query, and under Changed SHALL say only changed files were searched and offer to search all files.

#### Scenario: Keyboard from the filter
- **WHEN** the user types `setup` and presses Enter
- **THEN** the first matching file in the view's order opens

#### Scenario: Nothing changed matches
- **WHEN** Changed is selected and no changed file matches `setup`
- **THEN** Files reads `No changed files match “setup”.` with `Search all files`
- **AND** activating it selects All and keeps the query

### Requirement: Change Overview takes its content's height
A Change Overview pane the user has not resized SHALL take the height its content needs, within the pane stack's fitting and minimum rules.

#### Scenario: Room for the whole overview
- **WHEN** the sidebar has room and no stored height
- **THEN** Change Overview shows all of its rows without scrolling and Files takes the rest

### Requirement: Sidebar controls and text stay usable
Sidebar pane actions, filter segments, search hits and the connection control SHALL have a hit area at least 24px in desktop mode and 44px in touch mode. Sidebar text SHALL be at least 11px.

#### Scenario: Touch targets
- **WHEN** the Files tab is shown in touch mode
- **THEN** those controls and the search control answer a tap over at least 44px of height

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

### Requirement: Animate the live connection indicator
The sidebar connection indicator SHALL communicate the current live-channel state with labels, tooltip, and a subtle connected pulse. It MUST reflect authoritative state, distinguish recovery from a stopped Hub session, and respect reduced motion. Placement, lifecycle transitions, and independence from Chat and Mode SHALL follow the rules below.

#### Scenario: The channel connects or begins recovery
- **WHEN** the current live channel has supplied authoritative state that the UI received and applied
- **THEN** the indicator SHALL subtly pulse to distinguish live state from a static label, and its label MUST read `Connected`
- **AND** the pulse MUST be disabled for operating-system reduced motion

#### Scenario: Initial connection and recovery have distinct pending labels
- **WHEN** the first successful connection has not occurred
- **THEN** the indicator's label MUST be `Connecting`
- **WHEN** the connection is recovering
- **THEN** its label MUST be `Reconnecting` without animation
- **AND** the pulse MUST stop when the channel enters reconnecting state
- **AND** it MUST remain reconnecting until a current replacement supplies authoritative state, then return immediately to connected without waiting for a file change

#### Scenario: Hub session state distinguishes stopped from unreachable
- **WHEN** a hub-served channel is not confirmed live
- **THEN** the label MUST be `Stopped` if the hub reports the current session not running, sourced from the activity topic prompting a read of Hub workspace state
- **AND** a stopped session MUST NOT read `Reconnecting`, which is reserved for transport gaps or an unreachable child of a running session
- **AND** a running session whose child is momentarily unreachable SHALL stay `Reconnecting`
- **AND** a start from anywhere SHALL clear `Stopped` via the stream without reload

#### Scenario: Connection chrome is displayed beside independent Chat status
- **WHEN** the shell renders its connection indicator
- **THEN** it SHALL be inside the sidebar header beneath the `UatuCode` wordmark, not per-document preview controls; sidebar collapse MAY hide it with the chrome
- **AND** its hover tooltip MUST describe the current UatuCode backend connection state, for example `Connected to the UatuCode backend` or `The workspace session is stopped`
- **AND** label and animation MUST NOT vary by Mode-equivalent state because the SPA is single-mode
- **AND** on Hub pages it SHALL reflect brokered-stream transport and the current workspace's applied `document` state; Chat-topic resync or unavailability MUST NOT change it, and Chat status SHALL remain in Chat

#### Scenario: A page is served directly without a Hub
- **WHEN** a directly served page displays connection state without a Hub
- **THEN** it never shows `Stopped`

#### Scenario: A Chat topic resyncs independently of shell connection rendering
- **WHEN** a Chat topic reports scoped resync or unavailability
- **THEN** it MUST NOT change the shell connection indicator, and Chat transport status SHALL remain scoped to the Chat surface

#### Scenario: The indicator pulses while connected to the server
- **WHEN** the browser UI's current event channel supplies authoritative state that the client applies
- **THEN** the connection indicator displays a pulsing animation labeled `Connected`
- **AND** the indicator's hover tooltip reads `Connected to the UatuCode backend`

#### Scenario: Reconnecting stops the pulse
- **WHEN** the browser UI's event channel reports an error and enters a reconnecting state
- **THEN** the indicator stops pulsing
- **AND** the label reads `Reconnecting`
- **AND** the hover tooltip describes the reconnecting state

#### Scenario: Successful recovery clears reconnecting immediately
- **WHEN** a replacement event channel supplies and applies its authoritative state
- **THEN** the indicator returns to `Connected` without waiting for a watched file to change
- **AND** an older recovery attempt cannot return the indicator to a stale state

#### Scenario: A stopped session reads Stopped, not Reconnecting
- **WHEN** the viewed workspace's session is stopped from the dashboard or another device while its page is open
- **THEN** the indicator's label changes to `Stopped` without the page reloading
- **AND** the indicator does not pulse
- **AND** the hover tooltip says the workspace session is stopped

#### Scenario: An unreachable child of a running session stays Reconnecting
- **WHEN** the stream reports the current workspace not running but the hub's workspace state still lists its session as running
- **THEN** the indicator reads `Reconnecting`
- **AND** no start is offered

#### Scenario: A start from elsewhere clears Stopped
- **WHEN** a stopped session whose page reads `Stopped` is started from the dashboard or another device
- **THEN** the page's indicator leaves `Stopped` from the stream update and returns to `Connected` once the replacement state is applied, without a reload

#### Scenario: Chat status does not misrepresent document connectivity
- **WHEN** a chat topic on the brokered stream requires a resync while the stream and its `document` topic remain confirmed live
- **THEN** the shell connection indicator remains `Connected`
- **AND** Chat reports its own status within the Chat surface

#### Scenario: Reduced-motion users see no animation
- **WHEN** the operating system reports a reduced-motion preference
- **THEN** the indicator does not pulse even while connected
- **AND** the live state is still communicated (e.g. via color and label)

#### Scenario: Indicator lives under the UatuCode wordmark
- **WHEN** the SPA renders the sidebar header
- **THEN** the connection indicator is rendered inside `.sidebar-header > .brand > .brand-text`, immediately below the `UatuCode` wordmark
- **AND** the connection indicator is NOT rendered in the preview toolbar

#### Scenario: Indicator hides when the sidebar is collapsed
- **WHEN** a user collapses the sidebar
- **THEN** the connection indicator is no longer visible (it lives inside the sidebar chrome that the collapse hides)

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

### Requirement: Expanded panes keep usable content height
Every expanded pane SHALL keep its fixed chrome (header and any toolbar) plus a minimum content height of a few rows in the desktop stack allocation, in both resize gestures, and whenever the stack height changes. A collapsed pane SHALL show its header row only, and Search without a query its input only.

#### Scenario: Requests that do not fit shrink toward the minimums
- **WHEN** the expanded panes' stored heights exceed the stack
- **THEN** each pane keeps at least its minimum and the space above the minimums is shared in proportion to the stored heights
- **AND** when even the minimums do not fit, the panes split the stack in proportion to their minimums

#### Scenario: Requests that fit
- **WHEN** the expanded panes' stored heights fit the stack
- **THEN** each pane the user has sized keeps its stored height, and the Files pane (or, when it is folded or hidden, the last expanded pane) takes the spare height

#### Scenario: A collapsed Files pane is its header only
- **WHEN** the Files pane is collapsed, in either mode
- **THEN** neither its toolbar nor its tree shows

#### Scenario: A resize stops at the minimum
- **WHEN** the user drags a pane boundary toward a pane's minimum
- **THEN** that pane stops at its minimum; collapsing the pane remains the way to reclaim its space

#### Scenario: A drag in a fitted stack moves only its boundary
- **WHEN** the user drags a pane boundary, with the resizer or a coarse pointer's header, while the stack is fitted below the stored heights
- **THEN** the boundary follows the pointer, only the two panes beside it change height, and every other pane keeps its fitted height
- **AND** the stored heights are set so the next fit shows the same layout
- **WHEN** the two panes cannot both keep their minimums
- **THEN** the boundary does not move and no height is stored

#### Scenario: The stack refits when its height changes
- **WHEN** the window is resized, the mode changes, or touch mode's Files tab comes forward
- **THEN** the panes are fitted again to the stack's new height
- **AND** the fit leaves the stored heights as the user asked for them, so a window shrunk and then restored shows the panes at their stored heights again

#### Scenario: Files comes first in a stack nobody has sized
- **WHEN** Change Overview, Files and Git Log or Usage are shown and the user has resized none of them
- **THEN** Files gets a comfortable height, about seven rows, before the panes beside it get more than their minimum

#### Scenario: Search without a query
- **WHEN** Search is open in the desktop stack with no query
- **THEN** it takes its header and input only, and has no divider of its own
- **WHEN** a query shows results
- **THEN** Search and Files keep usable heights and the other panes give way, until the user resizes them

#### Scenario: The last pane shown
- **WHEN** no expanded pane follows a pane
- **THEN** no divider is shown below it

### Requirement: The sidebar hosts a Search pane in the pane stack

The sidebar SHALL include a Search pane participating in the existing pane-stack
behavior: it can be collapsed, hidden, resized while it shows results, and restored from the panels
menu, and its visibility and height SHALL persist across reloads like the other
panes. The pane SHALL be present but may default to hidden, since it is opened
on demand by its shortcut.

#### Scenario: Search pane behaves like its siblings

- **WHEN** the user collapses, hides, and then restores the Search pane from the panels menu
- **THEN** it behaves identically to the Files and Git Log panes and its state persists across a reload

#### Scenario: Shortcut reveals a hidden pane

- **WHEN** the Search pane is hidden and the user opens project search by its shortcut
- **THEN** the pane becomes visible and expanded without disturbing the other panes' persisted state

## REMOVED Requirements

### Requirement: File tree keeps a usable height in the stacked layout
**Reason**: Desktop mode no longer stacks the sidebar above Preview at 900 pixels and below; the sidebar is a drawer there.
**Migration**: See "The sidebar is a drawer in a narrow desktop window", which keeps the file tree's usable height.
