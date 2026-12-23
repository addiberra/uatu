## ADDED Requirements

### Requirement: Results read and open from the keyboard
Each result's file heading SHALL start at the left, above its hits, keeping the end of a long path. Each hit's accessible name SHALL include its file and line. Enter in the query field SHALL open the first result shown.

#### Scenario: Reading one hit alone
- **WHEN** a screen reader reads a hit
- **THEN** it hears the file path, the line number and the line

#### Scenario: Enter from the field
- **WHEN** results are shown and the user presses Enter in the query field
- **THEN** the first result opens at its match

### Requirement: Opening a result keeps your place
Opening a result SHALL leave the results at their scroll position and mark that result as the selected one, visibly and to assistive technology, until another is opened or the results change without it.

#### Scenario: Opening a result far down
- **WHEN** the user scrolls the results and opens one
- **THEN** the results have not moved, and that result alone is selected (`aria-selected`)

### Requirement: Results that go on are seen to go on
While the results list continues below its pane's edge, its last lines SHALL fade. At its end, or when every result fits, they SHALL NOT.

#### Scenario: Scrolling to the end
- **WHEN** more results are listed than the pane shows
- **THEN** the lines at the bottom edge fade until the user has scrolled to the last one
