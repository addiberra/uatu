## ADDED Requirements

### Requirement: Back and Forward restore the scroll position
Back and Forward SHALL return a document to the scroll position it had when the reader left it, in preference to its address's fragment. The position SHALL last for the page's lifetime. Opening a document any other way SHALL start at its top or its fragment.

#### Scenario: Back after following a link
- **WHEN** the reader scrolls down a document, opens another and presses Back
- **THEN** the first document shows the place they left
- **AND** Forward does the same for the second

#### Scenario: Opening from Files
- **WHEN** the reader selects a document they read earlier
- **THEN** it opens at its top
