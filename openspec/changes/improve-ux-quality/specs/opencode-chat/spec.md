## MODIFIED Requirements

### Requirement: Desktop presents Preview and Chat as a persistent split

Desktop SHALL present a persistent Preview/Chat split with a draggable, fractionally persisted divider and a reopen strip for collapsed Chat. Opening Chat SHALL always show it; narrow viewports SHALL preserve the open preference. Chat state MUST NOT change terminal docking or sizing.

#### Scenario: Desktop Chat renders and changes state independently of terminal visibility
- **WHEN** the desktop work area is rendered or Chat is resized, collapsed, reopened, or auto-collapsed, regardless of whether the terminal is visible or docked
- **THEN** In desktop mode the work area SHALL present Preview and Chat side by side with a draggable divider between them; Chat SHALL NOT be movable or dockable.
- **AND** The split position SHALL be persisted as a fraction of the work-area width so window resizing preserves the proportion, and it SHALL be restored across reloads.
- **AND** A collapsed Chat SHALL render as a slim strip at the work area's right edge carrying a visible reopen affordance, and expanding SHALL restore the retained fraction.
- **AND** When the work area becomes too narrow to present both surfaces at their minimum usable widths, even with the sidebar's room, Chat SHALL auto-collapse with its open preference preserved and SHALL be restored when the viewport grows.
- **AND** Chat panel state MUST NOT alter the terminal's dock, sizing, visibility, or persistence behavior: a bottom-docked terminal SHALL span beneath both Preview and Chat, and a right-docked terminal SHALL keep the work area's right edge, with Chat between Preview and the terminal.

#### Scenario: Split proportion survives reload and resize
- **WHEN** a desktop user drags the divider to a new position, resizes the
  window, and reloads the page
- **THEN** Preview and Chat retain their fractional share of the work area
  throughout, subject to each surface's minimum width

#### Scenario: Collapsed panel reopens at its prior share
- **WHEN** the user collapses Chat and later activates the strip's reopen
  affordance
- **THEN** Chat expands to the fraction it had before collapsing

#### Scenario: Narrow viewport yields to Preview
- **WHEN** the viewport shrinks below the width needed for both surfaces with
  the sidebar out of the way, and later grows past it again
- **THEN** Chat auto-collapses while Preview remains usable
- **AND** Chat reopens automatically because the open preference was preserved

#### Scenario: Right-docked terminal keeps the right edge
- **WHEN** the terminal is docked right and Chat is open
- **THEN** the terminal occupies the work area's right edge exactly as it does
  with Chat collapsed
- **AND** Chat sits between Preview and the terminal

#### Scenario: Revealing chat content expands a collapsed panel
- **WHEN** an action that presents Chat content (such as find-in-chat) targets
  a collapsed panel
- **THEN** the panel expands to its retained fraction rather than acting on an
  invisible surface

#### Scenario: Opening Chat makes room
- **WHEN** the user opens Chat and the work area is under a comfortable width for the split while the sidebar takes a column
- **THEN** the sidebar yields its column and Chat opens beside Preview

#### Scenario: Opening Chat where no split fits
- **WHEN** the user opens Chat in a work area too narrow for both surfaces
- **THEN** Chat covers Preview until it is collapsed, or until something is opened in Preview
- **AND** the stored open preference for wider windows is unchanged

#### Scenario: Focus after opening and collapsing
- **WHEN** the user collapses Chat with its control
- **THEN** focus moves to the reopen strip
- **AND** activating the strip moves focus into Chat
