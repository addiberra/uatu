## ADDED Requirements

### Requirement: Results read and open from the keyboard
Each result's file heading SHALL start at the left, above its hits, keeping the end of a long path. Each hit's accessible name SHALL include its file and line. Enter in the query field SHALL open the first result shown.

#### Scenario: Reading one hit alone
- **WHEN** a screen reader reads a hit
- **THEN** it hears the file path, the line number and the line

#### Scenario: Enter from the field
- **WHEN** results are shown and the user presses Enter in the query field
- **THEN** the first result opens at its match
