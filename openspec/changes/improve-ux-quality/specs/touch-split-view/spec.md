## MODIFIED Requirements

### Requirement: A split control turns the second pane off and on
On a roomy viewport the tab bar SHALL hold one split control after the four tabs: a pressed toggle with an accessible name and a touch target of at least 44 by 44 CSS px that turns the Preview pane off and on. The split SHALL be on by default side by side and off by default stacked, and the choice SHALL persist per device, separately for each arrangement. With the split off, the active surface SHALL fill the usable area. The control SHALL NOT render on a viewport that is not roomy.

#### Scenario: A full-width terminal
- **WHEN** Terminal and Preview are showing on a 951 by 669 viewport and the user turns the split off
- **THEN** Terminal fills the usable area and gains columns
- **AND** the same session and output are shown

#### Scenario: The choice survives a reload
- **WHEN** the user turns the split off and reloads on the same device
- **THEN** the app boots with the split off

#### Scenario: The choice survives a fold
- **WHEN** the user turns the split off, folds the device, and unfolds it
- **THEN** the split is still off

#### Scenario: Portrait starts with one surface
- **WHEN** touch mode first runs on a 669 by 951 viewport with no stored choice
- **THEN** the active surface is shown alone and the split control is not pressed
- **AND** pressing it shows Preview in the top pane

#### Scenario: Rotation keeps each arrangement's choice
- **WHEN** the user has the split on side by side and off stacked, and rotates the device back and forth
- **THEN** landscape shows two panes and portrait shows one each time

#### Scenario: No control on a phone
- **WHEN** the tab bar renders on a viewport that is not roomy
- **THEN** it holds the four tabs and no split control

#### Scenario: The control on the Preview tab
- **WHEN** Preview is the active tab, alone on a roomy viewport, and the user taps the control
- **THEN** the last other tab used, Chat at first, opens beside Preview at once and the control is pressed
- **WHEN** the user taps it again
- **THEN** the split goes and that other tab fills the usable area

#### Scenario: What the control says
- **WHEN** the control is shown, on any tab and in either state
- **THEN** its label reads `Split`, its accessible name starts with `Split` and names the two surfaces, where they show, like `Split: Chat left, Preview right`, or `Split: Preview above Chat` where the panes stack, and it is pressed exactly while two panes show

## ADDED Requirements

### Requirement: The tab bar marks both surfaces of a split
While two panes show, the tab bar or rail SHALL mark both surfaces: the active tab as the selected one, filled, and Preview's with an outline and a description that says what it shows with. Only the active tab SHALL be `aria-selected`.

#### Scenario: Chat beside Preview
- **WHEN** Chat is active with Preview beside or above it
- **THEN** the Chat tab is filled and selected, and the Preview tab is outlined and described as `Shown with Chat`
- **WHEN** the split is turned off
- **THEN** only the active tab is marked

### Requirement: Dragging the divider stays light
While the split's divider is dragged, the panes SHALL follow it at most once per frame, without restyling the rest of the page. A terminal in the split SHALL keep its grid and be fitted once, when the drag ends or is cancelled.

#### Scenario: Terminal beside a diff
- **WHEN** the user drags the divider in many steps with Terminal and a diff showing
- **THEN** both panes follow the pointer, the terminal's columns stay as they were and its program is sent no resize
- **AND** on release the terminal is fitted to its new width once
