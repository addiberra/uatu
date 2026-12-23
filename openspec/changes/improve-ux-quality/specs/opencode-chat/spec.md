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
- **THEN** every other conversation with a waiting request says "Needs your answer" after its title, and every other one that is working says "Working"
- **AND** a long title is shortened so that the mark stays in view, and typing a title's first letters still finds it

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

### Requirement: Background work is a distinct conversation state

Subagent worker rows SHALL report truthful latest execution model and effort, cumulative tokens, and authoritative cumulative child-session USD cost. Missing values SHALL remain unreported, aliases MUST NOT duplicate receipt spend, and existing recovery SHALL refresh metadata without per-render polling.

#### Scenario: Worker execution metadata or authoritative child-session totals arrive, change, or are recovered
- **WHEN** worker execution metadata or authoritative child-session totals arrive, change, or are recovered
- **THEN** Subagent worker rows on desktop and touch SHALL show the latest child-execution model and reasoning effort together, cumulative tokens, and cumulative child-session cost in source-reported USD.
- **AND** Effort SHALL come only from assistant execution metadata, never the parent/configured selection or model-name inference.
- **AND** A newer execution without effort SHALL clear the older effort.
- **AND** Execution reports SHALL NOT claim independent downstream-provider confirmation.
- **AND** Cost SHALL use authoritative cumulative session snapshots, including compaction and reverted spend, exclude parent/descendant spend, and repeat one session snapshot across aliases/reused-child occurrences without adding those snapshots to receipts.
- **AND** An unreported model, effort, usage or cost SHALL leave its cell empty and SHALL say "not reported" in its accessible description; reported zero SHALL remain zero.
- **AND** Shell work SHALL NOT claim subagent effort or session cost.
- **AND** Sub-cent costs SHALL retain useful precision.
- **AND** Existing child-history recovery/inspection reads SHALL refresh this metadata without adding per-render history polling.
- **AND** Wide desktop rows SHALL remain aligned single lines; touch SHALL retain 44px Stop targets and use minimal metadata wrapping on very narrow screens without hiding tokens/model.

#### Scenario: Latest effort and cumulative session cost remain truthful
- **WHEN** a child runs high then medium and produces multiple priced assistant calls
- **THEN** medium is shown with the latest model and cost uses the authoritative cumulative session snapshot
- **AND** a later model lacking effort clears medium rather than inheriting it
- **AND** missing cost shows not reported while explicit reported zero shows zero
- **AND** history recovery/inspection retains the same model/effort and cost semantics

#### Scenario: Latest execution changes effort or model
- **WHEN** a child runs high then medium, followed by another model with no reported effort
- **THEN** its row shows medium after the second execution and not-reported effort with the new model after the third
- **AND** the parent's configured effort never substitutes for missing child effort

#### Scenario: Session cost is not a partial message sum or duplicated task cost
- **WHEN** native cumulative session totals arrive, including compaction and reverted spend
- **THEN** each snapshot replaces the prior total rather than adding to it
- **AND** launcher aliases/repeated child occurrences do not add another cost to receipts
- **AND** a provider without an authoritative aggregate remains not reported even when message prices are available, while explicit reported zero remains zero

#### Scenario: An agent can run work in the background
- **WHEN** an agent declares that it can run work in the background and tasks are live
- **THEN** Chat SHALL present them as a state of the conversation distinct from working and idle, and the composer status SHALL name how many tasks run
- **AND** a list SHALL name each task with its description and progress where reported, and each confirmed running and controllable task SHALL offer a stop action
- **AND** a settled task SHALL appear in the timeline as a row with its outcome and summary
- **AND** the state SHALL be populated when an existing conversation with live background work is opened, and SHALL clear when the agent authoritatively reports no live tasks
- **AND** an agent that does not declare the capability SHALL show none of it

#### Scenario: Background tasks run beside a turn, alone, or unconfirmed
- **WHEN** background tasks run beside a foreground turn, or alone, or their current state cannot be established
- **THEN** they SHALL remain visible beside a foreground turn, subject to the compact touch visibility rules in "Background inspection and controls remain accessible and workspace-confined"
- **AND** when only background work remains, the parent composer SHALL remain usable without requiring those workers to finish
- **AND** if recovery cannot establish current task state, Chat SHALL distinguish last-known state from current evidence, show that status is unavailable, and withhold controls whose target cannot be verified
- **AND** missing or failed reads alone MUST NOT be reported as successful completion or cancellation, and a later successful reconciliation SHALL clear the uncertainty

#### Scenario: Background tasks are listed while they run
- **WHEN** a conversation's agent reports one or more live background tasks
- **THEN** the composer status names the count
- **AND** each confirmed running and controllable task is listed with a stop action

#### Scenario: A settled task lands in the timeline
- **WHEN** a background task completes, fails, or is stopped
- **THEN** a timeline row records the outcome and the agent's summary
- **AND** the task leaves the live list

#### Scenario: A reopened conversation shows its live work
- **WHEN** the user opens a conversation whose agent still reports live background tasks
- **THEN** the background-work state is shown from that report

#### Scenario: Foreground and background coexist
- **WHEN** the parent is generating a response while two detached workers run
- **THEN** the parent reads as working and both workers remain listed
- **AND** when the parent ends, its background-work summary still names two live workers and its composer accepts new input

#### Scenario: Recovery cannot establish liveness
- **WHEN** a previously running task cannot be reconciled because provider reads fail or evidence is incomplete
- **THEN** Chat labels its state as unavailable rather than asserting a terminal outcome
- **AND** it preserves inspectable known content and offers recovery feedback without an unverified stop action

### Requirement: Desktop presents Preview and Chat as a persistent split

Desktop SHALL present a persistent Preview/Chat split with a draggable, fractionally persisted divider and a reopen strip for collapsed Chat. Opening Chat SHALL always show it; narrow viewports SHALL preserve the open preference. Chat state MUST NOT change terminal docking or sizing.

#### Scenario: Desktop Chat renders and changes state independently of terminal visibility
- **WHEN** the desktop work area is rendered or Chat is resized, collapsed, reopened, or auto-collapsed, regardless of whether the terminal is visible or docked
- **THEN** In desktop mode the work area SHALL present Preview and Chat side by side with a draggable divider between them; Chat SHALL NOT be movable or dockable.
- **AND** The split position SHALL be persisted as a fraction of the work-area width so window resizing preserves the proportion, and it SHALL be restored across reloads.
- **AND** A collapsed Chat SHALL render as a slim strip at the work area's right edge carrying a visible reopen affordance, and expanding SHALL restore the retained fraction.
- **AND** When the work area becomes too narrow to present both surfaces at their minimum usable widths, even with the sidebar's room, Chat SHALL auto-collapse with its open preference preserved and SHALL be restored when the viewport grows.
- **AND** Chat panel state MUST NOT alter the terminal's dock, sizing, visibility, or persistence behavior: a bottom-docked terminal SHALL span beneath both Preview and Chat, and a right-docked terminal SHALL keep the work area's right edge, with Chat between Preview and the terminal.

#### Scenario: Split proportion survives reload and resize
- **WHEN** a desktop user drags the divider to a new position, resizes the
  window, and reloads the page
- **THEN** Preview and Chat retain their fractional share of the work area
  throughout, subject to each surface's minimum width

#### Scenario: Collapsed panel reopens at its prior share
- **WHEN** the user collapses Chat and later activates the strip's reopen
  affordance
- **THEN** Chat expands to the fraction it had before collapsing

#### Scenario: Narrow viewport yields to Preview
- **WHEN** the viewport shrinks below the width needed for both surfaces with
  the sidebar out of the way, and later grows past it again
- **THEN** Chat auto-collapses while Preview remains usable
- **AND** Chat reopens automatically because the open preference was preserved

#### Scenario: Right-docked terminal keeps the right edge
- **WHEN** the terminal is docked right and Chat is open
- **THEN** the terminal occupies the work area's right edge exactly as it does
  with Chat collapsed
- **AND** Chat sits between Preview and the terminal

#### Scenario: Revealing chat content expands a collapsed panel
- **WHEN** an action that presents Chat content (such as find-in-chat) targets
  a collapsed panel
- **THEN** the panel expands to its retained fraction rather than acting on an
  invisible surface

#### Scenario: Opening Chat makes room
- **WHEN** the user opens Chat and the work area is under a comfortable width for the split while the sidebar takes a column
- **THEN** the sidebar yields its column and Chat opens beside Preview

#### Scenario: Opening Chat where no split fits
- **WHEN** the user opens Chat in a work area too narrow for both surfaces
- **THEN** Chat covers Preview until it is collapsed, or until something is opened in Preview
- **AND** the stored open preference for wider windows is unchanged

#### Scenario: Focus after opening and collapsing
- **WHEN** the user collapses Chat with its control
- **THEN** focus moves to the reopen strip
- **AND** activating the strip moves focus into Chat
