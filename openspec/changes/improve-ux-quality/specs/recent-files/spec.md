## MODIFIED Requirements

### Requirement: Recent rows identify the file and its age
Each Recent row SHALL show a filename, containing root-relative path and quiet relative write age, with the file-type icon, Git status letter, colours and selection its row in All has. Multi-root entries SHALL be distinguishable. Exact write time SHALL be available without requiring hover, through file details or an accessible row action. Ages SHALL advance while visible without refetching filesystem or Git data; future timestamps SHALL display as now rather than a negative age.

#### Scenario: Two exports have the same filename
- **WHEN** `renders/dry/test.wav` and `renders/wet/test.wav` appear in Recent
- **THEN** their containing paths distinguish them without opening Preview

#### Scenario: Ages advance while idle
- **WHEN** a visible row's write time becomes several minutes old without a file event
- **THEN** its age label advances without a server request

#### Scenario: From All to Recent
- **WHEN** a modified file is open and the user switches from All to Recent, in the light or the dark theme
- **THEN** its row has the same icon, the letter `M` in the same colour and the same selection colours
- **AND** its accessible name says it is modified
