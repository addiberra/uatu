## MODIFIED Requirements

### Requirement: Outline supports filtering headings

The outline SHALL provide a text input that filters the visible heading entries
by substring match. Filtering SHALL affect only which entries are visible and
SHALL NOT change which heading is tracked as active. Enter in the input SHALL
open the match when there is exactly one.

#### Scenario: Filtering the outline
- **WHEN** the user types text into the outline filter
- **THEN** only entries whose text matches are shown

#### Scenario: Filter does not disturb active tracking
- **WHEN** a filter hides the currently active heading's entry
- **THEN** active-heading tracking continues against the real document position

#### Scenario: Enter opens the only match
- **WHEN** the filter leaves one entry and the user presses Enter
- **THEN** the document scrolls to that heading as if the entry had been clicked

#### Scenario: Enter with several matches
- **WHEN** the filter leaves more than one entry and the user presses Enter
- **THEN** nothing happens

## ADDED Requirements

### Requirement: Opening and closing the outline keeps the reading position
The block at the top of the visible document SHALL stay where it is when the outline opens or closes, although the document reflows. Closing the rail during a jump SHALL finish the jump. Returning the focus to the toggle MUST NOT scroll the document.

#### Scenario: Close after a jump
- **WHEN** the reader selects a heading in the rail and closes the outline
- **THEN** that heading is still at the top of the visible document

#### Scenario: Open while reading
- **WHEN** the reader opens the outline part-way down a document
- **THEN** the text they were reading stays in place
