## ADDED Requirements

### Requirement: Facts and Git status never move the document
The facts strip SHALL be one line of constant height whatever it holds, shortening the author's name first. Pending or repeated Git reads SHALL be named in it only once they take longer than about 700 ms. Author and commit already shown SHALL stay while they are read again.

#### Scenario: Files are saved repeatedly
- **WHEN** the shown file is saved several times in a row, with Git answering quickly or slowly
- **THEN** the header, the document and the sidebar's panes stay at the same position and height throughout

#### Scenario: An ordinary save
- **WHEN** Git answers within half a second of a save
- **THEN** no Git status is shown at any time

#### Scenario: A slow read
- **WHEN** Git has not answered a second after a save
- **THEN** the strip reads `Refreshing Git…` after the facts it already showed
