## MODIFIED Requirements

### Requirement: Narrow viewports stack the preview toolbar below the heading

When the preview header itself is narrow, it SHALL stack its heading above a wrapping toolbar, whatever the window's width or pointer type. Wider, the title SHALL share a row with the toolbar, above one row for the path and the facts. Controls MUST stay visible and tappable without crushing the title or overflowing horizontally, while the header stays pinned and opaque.

#### Scenario: Stack at a width-based breakpoint without losing controls
- **WHEN** the header is below the breakpoint chosen so portrait phones stack but landscape phones do not, regardless of pointer type
- **THEN** the heading appears first in a column, followed by a separate wrapping toolbar row containing view segments, wrap control, and action icons
- **AND** every control MUST stay visible and tappable, the toolbar MUST NOT crush or clip the title, and the header MUST NOT overflow horizontally

#### Scenario: Preserve header treatment while changing row layout
- **WHEN** the available width changes the preview-header layout
- **THEN** the header stays pinned and opaque in both layouts

#### Scenario: Portrait phone shows title and controls on separate rows
- **WHEN** the preview header renders at a portrait-phone width with a document active
- **THEN** the heading occupies its own full-width row and the toolbar renders below it
- **AND** all applicable controls (view segments, wrap, copy-source, outline) are visible and tappable
- **AND** no horizontal page scroll is introduced

#### Scenario: Landscape phone and desktop keep the single-row header
- **WHEN** the preview header renders wider than the breakpoint
- **THEN** the title and the toolbar share one row, and the path, type and facts take one row below across the whole width

#### Scenario: Preview squeezed by a neighbour
- **WHEN** the sidebar, Chat or a right-docked terminal leaves the header narrow in a wide window
- **THEN** the toolbar takes a row of its own and nothing in the header overlaps

#### Scenario: Split layouts
- **WHEN** Stacked or Side by side is shown in a narrow preview
- **THEN** every header control is inside the preview, as with one view

#### Scenario: Compact heading
- **WHEN** the header is stacked
- **THEN** the path stays on one line, its folders shortening before the file's name and never breaking inside a word
- **AND** the short SHA is hidden and the facts stay on one line

### Requirement: Touch devices can adjust the preview text size
On coarse-pointer devices the preview action bar SHALL provide a text-size control (`Aa`) that opens decrease and increase steps and stays open while they are used. They SHALL scale the document only, by a bounded scale (roughly 85% to 150%) with layout reflow, not a zoom. The step SHALL persist per device across reloads and documents. A diff SHALL follow the scale and offer the control too. The control SHALL NOT appear on fine-pointer devices.

#### Scenario: Larger reading text on a phone
- **WHEN** a user on a coarse-pointer device opens the text-size control and taps increase twice
- **THEN** the document body text renders two steps larger with lines re-wrapped to the viewport
- **AND** the preview header and sidebar chrome are unchanged

#### Scenario: Leaving the steps
- **WHEN** the steps are open and the reader taps elsewhere or presses Escape
- **THEN** they close

#### Scenario: Smaller text in a diff
- **WHEN** the reader taps the decrease-text-size control while Diff is shown
- **THEN** the diff's code, its line numbers and its rows get smaller

#### Scenario: Step persists across documents and reloads
- **WHEN** the user picks another document and later reloads the page
- **THEN** the preview renders at the previously chosen text-size step

#### Scenario: Bounds are enforced
- **WHEN** the user reaches the maximum step and taps increase again
- **THEN** the size does not change and the control communicates it is at its limit

#### Scenario: Desktop action bar is unchanged
- **WHEN** the action bar renders on a fine-pointer device
- **THEN** no text-size controls are shown

## ADDED Requirements

### Requirement: Actions keep their places across views

Copy-source SHALL be offered in every view of a document. The outline toggle SHALL keep its place there too, disabled with the reason as its description where there is nothing to list: in Source and Diff, and for a document without headings. Both SHALL be hidden when no document is shown. A toolbar too short for everything in touch mode SHALL leave out a disabled outline toggle, and Copy where Wrap needs the room.

#### Scenario: Source and Diff
- **WHEN** the user switches to Source view or Diff view
- **THEN** copy-source stays available where the toolbar has room for it
- **AND** the outline toggle is shown disabled, in the same place, and says that the outline needs the rendered view

#### Scenario: Outline toggle without headings
- **WHEN** a rendered document has no headings
- **THEN** the outline toggle is disabled while copy-source remains available

#### Scenario: Source on a phone
- **WHEN** Source is shown on a phone
- **THEN** the view chooser, Wrap and the text-size control share one row, and the source block's own Copy button copies the text

#### Scenario: No document
- **WHEN** a commit view or the empty state is shown
- **THEN** neither button is shown

### Requirement: Preview controls are large enough to hit
In touch mode every control in the preview toolbar, the bar over Both's panes and the Diff style toggle SHALL take a tap across at least 44 × 44 px of its own, not shared with a neighbour. In desktop mode each SHALL be at least 24 px in both directions.

#### Scenario: Phone toolbar
- **WHEN** a Markdown document is shown on a 390 px wide phone
- **THEN** a tap 21 px from a control's centre, in any direction, reaches that control
- **AND** the whole toolbar fits on one row

#### Scenario: Controls in the document
- **WHEN** a document with metadata and a code block is shown on a phone
- **THEN** the metadata card's heading and the code block's Copy button each take a tap across 44 px in both directions

### Requirement: Opening a neighbour does not make the preview header flicker
When Chat, the sidebar or the terminal opens, closes or changes its dock, the preview header SHALL be laid out for its new width in the first frame painted with it. Where the title and the toolbar still fit beside each other, the header SHALL keep its height.

#### Scenario: Chat opens in a 1440 px window
- **WHEN** the reader opens or closes Chat beside a document
- **THEN** the header and the top of the document stay at the same height
- **AND** no frame shows the header in the arrangement of the previous width

## REMOVED Requirements

### Requirement: Action bar is gated to applicable views and documents

**Reason**: Copy and Outline came and went with the view, so the controls moved under the pointer.

**Migration**: `Actions keep their places across views` replaces it.
