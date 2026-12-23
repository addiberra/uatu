## MODIFIED Requirements

### Requirement: Narrow viewports stack the preview toolbar below the heading

When the preview header itself is narrow, it SHALL stack its heading above a wrapping toolbar, whatever the window's width or pointer type. Controls MUST stay visible and tappable without crushing the title or overflowing horizontally, while sticky positioning and backdrop treatment remain unchanged.

#### Scenario: Stack at a width-based breakpoint without losing controls
- **WHEN** the header is below the breakpoint chosen so portrait phones stack but landscape phones do not, regardless of pointer type
- **THEN** the heading appears first in a column, followed by a separate wrapping toolbar row containing view segments, wrap control, and action icons
- **AND** every control MUST stay visible and tappable, the toolbar MUST NOT crush or clip the title, and the header MUST NOT overflow horizontally

#### Scenario: Preserve header treatment while changing row layout
- **WHEN** the available width changes the preview-header layout
- **THEN** sticky-header positioning and the existing backdrop treatment remain unchanged

#### Scenario: Portrait phone shows title and controls on separate rows
- **WHEN** the preview header renders at a portrait-phone width with a document active
- **THEN** the heading occupies its own full-width row and the toolbar renders below it
- **AND** all applicable controls (view segments, wrap, copy-source, outline) are visible and tappable
- **AND** no horizontal page scroll is introduced

#### Scenario: Landscape phone and desktop keep the single-row header
- **WHEN** the preview header renders wider than the breakpoint
- **THEN** heading and toolbar share one row exactly as today

#### Scenario: Preview squeezed by a neighbour
- **WHEN** the sidebar, Chat or a right-docked terminal leaves the header narrow in a wide window
- **THEN** the toolbar takes a row of its own and nothing in the header overlaps

#### Scenario: Compact heading
- **WHEN** the header is stacked
- **THEN** the path stays on one line, its folders shortening before the file's name and never breaking inside a word
- **AND** the "Preview" label and the short SHA are hidden and the facts stay on one line

## ADDED Requirements

### Requirement: Preview controls are large enough to hit
In touch mode every control in the preview toolbar, the layout chooser and the Diff style toggle SHALL take a tap across at least 44 × 44 px. In desktop mode each SHALL be at least 24 px in both directions. The "Preview" label SHALL be at least 11 px where it shows.

#### Scenario: Phone toolbar
- **WHEN** a Markdown document is shown on a 390 px wide phone
- **THEN** a tap 21 px from a control's centre, in any direction, reaches that control
- **AND** the whole toolbar fits on one row
