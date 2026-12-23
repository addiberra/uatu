## MODIFIED Requirements

### Requirement: The active tab persists per device
The active tab SHALL default to `Preview` on first use and SHALL persist per device, restoring on reload and when the workspace's root is opened. Opening a document's address SHALL show `Preview`. Restoring the Terminal tab at boot SHALL follow the terminal's existing restore semantics (no PTY auto-spawn beyond what the persisted terminal state already implies, and no focus steal).

#### Scenario: Reload lands on the last tab
- **WHEN** the user was on the Files tab and reloads
- **THEN** the app boots into touch mode with the Files tab active

#### Scenario: A document's address shows Preview
- **WHEN** the last tab was Chat and the user opens a link to a document of the workspace, including through the Hub's login page
- **THEN** the Preview tab is active and shows that document
- **AND** a reload keeps the tab that is then active

#### Scenario: Returning from a Hub page keeps the last tab
- **WHEN** the user follows the Hub's link back to where they were in the workspace
- **THEN** the last tab is active

### Requirement: Touch mode shows a bottom tab bar with four surfaces
In touch mode the UI SHALL render a bottom tab bar — fixed to the bottom edge, padded by the device's bottom safe-area inset, with `role="tablist"` and `aria-selected` on the active tab — containing exactly four tabs: `Files`, `Preview`, `Chat`, and `Terminal`. Exactly one tab's surface SHALL fill the viewport at a time. The bar SHALL NOT render in desktop mode.

#### Scenario: Software keyboard temporarily covers the navigation bar
- **WHEN** an input has focus and the software keyboard is visible
- **THEN** the keyboard MAY cover the bar according to platform convention
- **AND** the bar SHALL reappear when the keyboard dismisses

#### Scenario: One surface at a time
- **WHEN** the app renders in touch mode
- **THEN** the tab bar is visible above the home-indicator inset
- **AND** only the active tab's surface is visible above it

#### Scenario: Tab switching swaps surfaces
- **WHEN** the user taps the Chat tab, then the Terminal tab, and then the Preview tab
- **THEN** each tap makes that tab active (`aria-selected`) and its surface fills the viewport

#### Scenario: The bar returns when typing ends
- **WHEN** the user sends a message, closes the chat configuration, or dismisses the software keyboard, and no software keyboard is showing
- **THEN** the bar is visible, even though the composer may keep the focus
- **AND** it hides again when the user types or taps in the composer

#### Scenario: Tab labels are legible
- **WHEN** the bar shows its labels on a phone
- **THEN** each label is at least 11 CSS pixels and stays inside its tab at a width of 320 CSS pixels
