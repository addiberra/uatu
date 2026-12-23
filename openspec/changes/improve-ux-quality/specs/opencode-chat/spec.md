## ADDED Requirements

### Requirement: A waiting conversation is found from every way into Chat

Chat SHALL lead the user to a conversation in which a permission request or question waits. The collapsed Chat strip, the touch Chat tab and the conversation chooser SHALL say that one waits. Chat SHALL NOT move a user out of a conversation they have open.

#### Scenario: Chat is opened while a request waits
- **WHEN** Chat first opens in a workspace where a request waits and the user has not named a conversation
- **THEN** the most recent waiting conversation opens at its latest content, unless the remembered conversation waits too
- **AND** a reload keeps the conversation the user had open

#### Scenario: The strip and the tab announce a waiting conversation
- **WHEN** a request waits in the workspace, also before Chat has been opened
- **THEN** the collapsed strip and the touch Chat tab show a badge and include "a conversation needs your answer" in their accessible names

#### Scenario: The chooser marks what other conversations are doing
- **WHEN** the user opens the conversation chooser
- **THEN** every other conversation with a waiting request starts with "Needs your answer", and every other one that is working starts with "Working"

#### Scenario: A request arrives in another conversation
- **WHEN** a request is raised in a conversation other than the one shown
- **THEN** the shown conversation and its draft stay as they are
- **AND** a control beside the chooser says how many conversations wait and opens the most recent one at its request

### Requirement: A stopped reply says that it was stopped

A turn that ended by a stop SHALL keep a visible "Stopped" marker at its end, and its unfinished steps SHALL read as stopped rather than running. Both SHALL derive from the conversation status the agent reports.

#### Scenario: The user stops a running reply
- **WHEN** a turn ends as interrupted
- **THEN** a "Stopped" marker follows the turn's last content
- **AND** its tools, commands and reasoning that had not finished read "stopped"
- **AND** a step whose background worker still runs keeps its own status

#### Scenario: The marker outlives the next turn
- **WHEN** another message is sent after a stopped reply, or the page is reloaded on the same device
- **THEN** the marker stays between the stopped reply and the next message

#### Scenario: Undo is not a stopped reply
- **WHEN** a turn is interrupted because its message was undone
- **THEN** no marker is shown

### Requirement: The send control names what it will do

The visible label of the send control, its accessible name and the keyboard hint SHALL state the same delivery for the current draft: send, queue, steer or ask. A change of label SHALL NOT move or resize the composer's controls.

#### Scenario: A turn runs
- **WHEN** a turn is running and the agent holds messages until it ends
- **THEN** the control reads "Queue" and the hint reads "Enter: queue"
- **WHEN** the agent can steer the running turn with the current draft
- **THEN** the control reads "Steer" and the hint names Enter for steering and Alt+Enter for queueing

#### Scenario: Nothing runs
- **WHEN** no turn is running and nothing is held
- **THEN** the control reads "Send" and the hint reads "Enter: send"

### Requirement: Chat keeps keyboard focus when a control resolves itself

Focus SHALL NOT fall to the page body when Stop or a request's answer disables or removes the control that held it. It SHALL go to the next useful place without opening a software keyboard.

#### Scenario: The user stops a reply
- **WHEN** Stop is activated while it holds focus
- **THEN** focus moves to the message field, or in touch mode to the transcript

#### Scenario: The user answers a request
- **WHEN** a permission or question is answered from its card
- **THEN** focus moves to the next request that needs an answer, or else to the message field, or in touch mode to the transcript
- **AND** a user who moved focus elsewhere in the meantime is left there

#### Scenario: The answer is refused
- **WHEN** the answer cannot be delivered
- **THEN** the card's controls are available again and focus returns to the one that was used

### Requirement: Request cards separate what is asked from how to answer

A permission card SHALL show the command or resource in a padded code block, clear of its buttons. A question SHALL report a missing answer beside its options, and a finished question SHALL show the chosen answer.

#### Scenario: A question is submitted without a required answer
- **WHEN** the user submits a question that still needs an answer
- **THEN** the message appears beside that question's options and is associated with them
- **AND** focus moves to the first control that answers it, and the message goes once an answer is given

#### Scenario: A question was answered
- **WHEN** a question has been answered and its agent reports the answer
- **THEN** the finished card's summary shows it without being opened

### Requirement: Chat text stays legible and its small controls reachable

User and agent messages SHALL share one text family. Chat labels SHALL be at least 11px. Prompt-rail dots and step summaries SHALL be at least 24px high, and 44px in touch mode. The transcript SHALL have a short accessible name.

#### Scenario: The prompt rail has less room than its dots need
- **WHEN** the touch transcript is too short for 44px dots
- **THEN** the dots close up and each stays its own target

#### Scenario: A narrow panel shows the configuration
- **WHEN** the configuration control is too narrow for the model, mode and reasoning level
- **THEN** the reasoning level is left out first and the mode stays visible

#### Scenario: A worker's figures are unknown
- **WHEN** the agent does not report a worker's model, usage or cost
- **THEN** its cell is empty and its accessible description says that it was not reported

#### Scenario: A new conversation's model changes before the first message
- **WHEN** the opening line is shown and the user picks another model or mode
- **THEN** the line names the new choice

### Requirement: Streaming text does not repeat unrelated layout work

While reply text streams, Chat SHALL measure the work region and the prompt rail only when something they depend on has changed.

#### Scenario: Text streams under an unchanged work region
- **WHEN** a reply grows and neither the work region's content nor its size changes
- **THEN** the work region is not measured again

## MODIFIED Requirements

### Requirement: The conversation timeline marks the day its content happened

Parent and subagent timelines SHALL show sticky reader-local day separators from provider timestamps, handling unknown and future times safely. Separators SHALL remain distinct from timeline items, avoid obscuring content, and relabel at midnight without new activity.

#### Scenario: Live or replayed content crosses reader-local days, the reader scrolls or navigates, or local midnight passes
- **WHEN** live or replayed content crosses reader-local days, the reader scrolls or navigates, or local midnight passes
- **THEN** For every agent's conversations, the timeline — the main transcript and a subagent drill-down alike — SHALL place a day separator at the start of each run of content that happened on one local calendar day of the reader, including the first day shown.
- **AND** Content with no known time — none reported, or a placeholder time before the year 2001 — SHALL be treated as belonging to the day of the content before it and SHALL NOT start a separator.
- **AND** Content whose reported time is later than the reader's clock SHALL be treated as happening now, so that no separator names a day after the reader's current day.
- **AND** A separator SHALL read "Today" or "Yesterday" for those days, and otherwise the short weekday and the ISO date (`YYYY-MM-DD`), such as "Sun 2026-09-20"; days SHALL be those of the reader's time zone, and only the weekday name MAY follow the reader's locale.
- **AND** Replayed or paged-in history SHALL be separated by the same rule as live content, from the times each agent reports for it.

#### Scenario: A day's pinned label leaves conversation content reachable
- **GIVEN** the timeline contains reader-local day separators
- **WHEN** the reader scrolls through a day or navigates to content within it
- **THEN** While the reader scrolls through a day's content, that day's separator SHALL remain visible at the top of the transcript until the next day's separator replaces it.
- **AND** The pinned separator SHALL be an opaque strip as wide as the transcript's text, so that no line of text runs behind or beside its label, and at most one day's label SHALL be visible at the top at a time.
- **AND** Content scrolled to — by prompt navigation, by revealing an item, or by find — SHALL come to rest below the pinned separator rather than under it, and a separator that is not pinned SHALL NOT cover any part of the content before it.
- **AND** Separators SHALL NOT be treated as timeline items: they SHALL NOT participate in scroll anchoring, activity grouping, item actions, or find matches.

#### Scenario: Existing day labels roll over without another message
- **WHEN** the reader's local calendar day changes with a conversation still shown
- **THEN** the existing separators SHALL be relabelled without waiting for new content

#### Scenario: Messages on different days are separated
- **WHEN** a conversation has messages from two days ago, yesterday, and today
- **THEN** the timeline shows a separator with the short weekday and ISO date, such as "Wed 2026-09-23", before the first of the oldest day's content
- **AND** a "Yesterday" separator before yesterday's first content
- **AND** a "Today" separator before today's first content

#### Scenario: A single-day conversation from the past states its day
- **WHEN** the reader reopens a conversation whose content all happened on one earlier day
- **THEN** one separator naming that day appears above its first content

#### Scenario: Replayed history is dated
- **WHEN** the reader opens a Claude Code or OpenCode conversation whose history is read back from the agent's stored transcript
- **THEN** its day separators reflect the times the agent recorded for that content, not the time it was read

#### Scenario: The day stays visible while scrolling back
- **WHEN** the reader scrolls up through a long day of content so that its separator has scrolled out of view
- **THEN** that day's separator remains visible at the top of the transcript
- **AND** it is replaced by the earlier day's separator once the reader scrolls past that day's boundary

#### Scenario: Only the day label covers the transcript
- **WHEN** a day's separator is pinned at the top of the transcript while the reader scrolls through that day
- **THEN** the transcript ends at the strip's lower edge, with no text visible around the label
- **AND** when the next day's separator reaches the top, only one day's label is visible, never one behind the other

#### Scenario: Expanded pending work leaves the transcript a few lines
- **WHEN** the reader expands the pending-work dock in touch mode over a conversation with day separators
- **THEN** the separators scroll with their content instead of staying pinned, so the messages and their actions stay reachable in the remaining space

#### Scenario: Separators follow the reader's time zone
- **WHEN** two messages were sent at 23:50 and 00:10 in the reader's time zone
- **THEN** a day separator appears between them, regardless of the agent's or server's time zone

#### Scenario: A time slightly ahead of the reader's clock is today
- **WHEN** it is 23:59 for the reader and a message arrives stamped 00:01 of the next day by an agent whose clock runs ahead
- **THEN** the message appears under the "Today" separator
- **AND** no separator names the next day

#### Scenario: Scrolled-to content is not hidden under the pinned day
- **WHEN** the reader jumps to a prompt, or find reveals a match, inside a day whose separator is pinned at the top of the transcript
- **THEN** the prompt or the match comes to rest below the pinned separator

#### Scenario: Find does not match day separators
- **WHEN** the reader searches the conversation for "Today" or "Yesterday"
- **THEN** only occurrences in the conversation's content are counted, not the separators' labels
- **AND** a separator relabelled at midnight does not change the count of an open search

#### Scenario: Labels roll over at midnight
- **WHEN** a conversation stays open across the reader's local midnight
- **THEN** the separator that read "Today" reads "Yesterday" and the one that read "Yesterday" reads the short weekday and ISO date, without new content arriving

#### Scenario: Separators do not disturb reading position
- **WHEN** a new day's first content arrives while the reader is paused above the end of the timeline
- **THEN** the reader's anchored position is preserved as for any other appended content

### Requirement: Routine Chat status is compact and accessible
Chat SHALL represent routine composer states in an always-present fixed-size status region. Each state SHALL have a programmatic name and a non-colour-only visual distinction. Active-state motion MUST stop when the user prefers reduced motion. Significant transitions SHALL be announced without announcing elapsed-time ticks, and elapsed working time SHALL remain available outside the fixed visible footprint.

#### Scenario: Assistive technology receives the current state
- **WHEN** the routine status changes without variable-width visible text
- **THEN** the current state has an accessible name
- **AND** significant transitions are announced without repeating every streaming update

#### Scenario: Rest and a stopped reply do not look like success
- **WHEN** the conversation is at rest
- **THEN** the status region keeps its place and shows no mark
- **WHEN** the last reply was stopped
- **THEN** the region shows a mark of its own and its accessible name is "Stopped"

#### Scenario: Reduced motion removes continuous animation
- **WHEN** the user prefers reduced motion and Chat is working
- **THEN** the state remains visually distinguishable
- **AND** no continuous status animation runs

### Requirement: Completed assistant content has scoped copy actions

Completed assistant code blocks SHALL offer safe, accessible, code-only copying without whole-answer copy actions. Feedback and clipboard failure SHALL preserve geometry and content and MUST NOT produce uncaught errors.

#### Scenario: A completed assistant message contains a fenced code block
- **WHEN** a completed assistant message contains a fenced code block
- **THEN** Each fenced code block inside completed assistant content SHALL offer an accessible copy action that writes only the code content with its source line breaks, excluding syntax markup, fence delimiters, controls, and the parser-synthesized trailing newline.
- **AND** Completed assistant messages MUST NOT present a whole-answer copy action.

#### Scenario: A keyboard or coarse-pointer reader copies code and clipboard access succeeds or fails
- **WHEN** a keyboard or coarse-pointer reader copies code and clipboard access succeeds or fails
- **THEN** Code-block copy controls SHALL be keyboard operable and directly reachable on coarse-pointer devices.
- **AND** Success and failure feedback SHALL be perceivable without resizing the message, code block, or composer.
- **AND** Clipboard failure MUST leave conversation content unchanged and MUST NOT produce an uncaught error.

#### Scenario: Copy a completed assistant answer
- **WHEN** the user views a completed assistant message containing prose or fenced code
- **THEN** the message does not present an action to copy the whole answer
- **AND** each completed fenced code block retains its own scoped copy action

#### Scenario: Copy one fenced code block
- **WHEN** the user activates copy for a fenced code block in completed assistant content or uncaptured Markdown surfaces such as side-reader answers, request plans, or subagent results
- **THEN** the clipboard receives only that block's code with its internal line breaks preserved and the single parser-synthesized trailing newline omitted
- **AND** syntax markup, fences, and control labels are excluded
- **AND** captured inline SVG visual source copies remain byte-exact

#### Scenario: Streaming answer is not presented as complete
- **WHEN** an assistant message is still streaming
- **THEN** it does not present a whole-message copy action
- **AND** completing the message does not add a whole-message copy action

#### Scenario: Touch copy does not depend on hover
- **WHEN** a coarse-pointer user views a fenced code block in completed assistant content
- **THEN** its code-copy action is reachable by tap
- **AND** no hover state is required to reveal it

#### Scenario: The copy action covers no code
- **WHEN** a code block shows its copy action, at any width and with any pointer
- **THEN** the action has a row of its own above the first line of code, and every character of the code is visible or reachable by scrolling the block
- **AND** the row is there while the block still streams, so completing the reply moves nothing

#### Scenario: Copy feedback preserves geometry
- **WHEN** a code-block copy succeeds or fails
- **THEN** Chat reports the outcome accessibly
- **AND** the message, code block, composer, and surrounding timeline retain their dimensions

#### Scenario: Clipboard failure is contained
- **WHEN** clipboard access is unavailable or rejects the write
- **THEN** conversation content remains unchanged
- **AND** Chat reports failure without an uncaught error
