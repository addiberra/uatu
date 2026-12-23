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
