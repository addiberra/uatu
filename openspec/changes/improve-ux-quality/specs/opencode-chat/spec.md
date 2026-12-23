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

#### Scenario: The control is described to assistive technology
- **WHEN** the delivery of the current draft changes
- **THEN** the control's accessible description states what activating it does now: send, queue until the turn ends, steer the running turn or ask aside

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
- **WHEN** the transcript is too short for the dots at their full height
- **THEN** the dots close up and each stays its own target
- **AND** the rail and its targets stay within the transcript, clear of the header and the message field

#### Scenario: A narrow panel shows the configuration
- **WHEN** the desktop panel is too narrow for one row of composer controls, with any pointer
- **THEN** the model, mode and reasoning level have a row of their own beside Attach
- **WHEN** the configuration control is still too narrow for all three
- **THEN** the reasoning level is left out first and the mode stays visible

#### Scenario: The configuration control reads as a chooser
- **WHEN** the composer shows the configuration control
- **THEN** it carries a chevron and a tooltip naming what can be chosen

#### Scenario: A new conversation's model changes before the first message
- **WHEN** the opening line is shown and the user picks another model or mode
- **THEN** the line names the new choice

### Requirement: Each message says who wrote it

Every message in a conversation SHALL have an accessible name with its author and its time. The user's own messages SHALL be named "You", the agent's by the agent's name.

#### Scenario: A screen reader moves through the messages
- **WHEN** a conversation shows a user message and a reply from 07:47
- **THEN** they are named "You, 07:47" and "<Agent>, 07:47"
- **AND** a message without a known time is named by its author alone

#### Scenario: A subagent's transcript is read
- **WHEN** the reader opens a subagent's transcript
- **THEN** its prompts are named by the parent agent and its replies "Subagent"

### Requirement: Chat shows where there is more

A step's row SHALL name the command or file it acted on and carry an arrow that says whether it is open. A code block SHALL show at its edge that a line goes on past it.

#### Scenario: A finished step is collapsed
- **WHEN** a tool or command row is shown closed or open
- **THEN** its arrow points along the row when closed and down when open
- **AND** a long command or path is shortened to the row

#### Scenario: A line of code is wider than its block
- **WHEN** a reply's code runs past the block's edge
- **THEN** that edge is shaded until the reader has scrolled to the line's end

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
- **AND** The pinned separator SHALL be an opaque strip that meets the header and ends in a line across the whole transcript, so that no line of text runs behind or beside its label, and at most one day's label SHALL be visible at the top at a time.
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

### Requirement: Timeline position remains stable under streaming and navigation

Chat timelines and shell viewports SHALL preserve reading anchors and independent follow intent through streaming, navigation, layout, and command lifecycle changes. Latest controls SHALL resume stable following; manual upward scrolling SHALL immediately pause it without moving unrelated views.

#### Scenario: Content streams, older history is prepended, activity expands, or a conversation opens
- **WHEN** the reader scrolls, submits a message, receives streaming content, prepends older history, expands activity, opens or navigates between conversation and task views, or reloads the client
- **THEN** The Chat timeline SHALL follow the latest content until the reader deliberately scrolls upward.
- **AND** Following SHALL resume when deliberate downward reader movement returns within 48 CSS pixels of the bottom, including the boundary, or the reader activates the accessible latest-content affordance.
- **AND** Once following is paused, streaming, tool updates, image or code layout, and activity expansion MUST NOT steal the reading position; the latest-content affordance SHALL indicate unseen updates and return to the end.
- **AND** Prepending older history SHALL preserve the same visible content and offset.
- **AND** During a client session, each conversation and task view SHALL retain its own reading anchor and follow state across navigation: paused views restore their reading position, following views catch up to latest, and first-time views open at latest.
- **AND** Existing client-local restoration across reloads remains supported where possible.

#### Scenario: The reader scrolls a shell viewport upward, returns to its bottom, or activates latest output
- **WHEN** a shell viewport first shows or receives output, the reader scrolls it upward, returns to its bottom, or activates latest output
- **THEN** Each shell viewport SHALL have a follow state independent of the outer timeline and other shell items.
- **AND** It SHALL initially follow the bottom.
- **AND** Any upward reader scroll SHALL stop following, including a movement smaller than a near-bottom threshold.
- **AND** Returning to the bottom or activating the viewport's accessible latest-output control SHALL resume following.
- **AND** Incoming output while following SHALL keep the bottom visible without resetting the horizontal offset.
- **AND** While following is paused, incoming output SHALL preserve the visible rendered content and its vertical offset, and the latest-output control SHALL indicate unseen output.

#### Scenario: Shell output or layout changes, its presentation changes, or its command completes or fails
- **WHEN** shell output or layout changes, its presentation changes, or its command completes or fails
- **THEN** Output updates, layout resize, inline height adjustment, Pop out, Maximize, Restore size, Return to chat, changes between desktop and touch presentation, and completion or failure SHALL preserve the shell item's horizontal position, vertical reading anchor, chosen inline height, and follow state.
- **AND** Position and applied size SHALL be clamped only where the available content or layout cannot accommodate them.
- **AND** A layout change that clamps position to the bottom MUST NOT itself resume paused following.
- **AND** Resizing or popping out shell output SHALL preserve the outer timeline's reading anchor, and returning inline SHALL preserve its current reading anchor, including any deliberate outer scrolling while the nonmodal window was open.
- **AND** Shell scrolling and its latest-output control MUST NOT independently move the outer timeline to its end.
- **AND** Long shell output SHALL preserve long-chat responsiveness, text selection, copying, and find over available rendered output.

#### Scenario: Parent or child timelines or shell viewports follow append-only streaming or latest-control movement
- **WHEN** parent or child timelines or shell viewports follow incoming content or latest-control movement, initially present or restore a reading position, resize, change motion preference, or receive manual upward input
- **THEN** Following SHALL be smooth and stable in both parent and child outer timelines and in each shell output viewport, whether inline or popped out.
- **AND** Brief catch-up behind incoming content is permitted; repeated updates MUST NOT restart native smooth scrolling or introduce competing position writers.
- **AND** While following during passive append-only updates, automatic movement MUST NOT alternate upward and downward when the scroll extent is not shrinking.
- **AND** In controlled regression fixtures, following SHALL settle within 300ms after the final layout update.
- **AND** The reduced-motion preference SHALL disable follow animation.
- **AND** Initial presentation and reading-position restoration SHALL place content directly rather than animate from an unrelated position.
- **AND** Activating the relevant latest-content or latest-output control during streaming SHALL settle at the current bottom and continue following without oscillation between smooth movement and snapping.
- **AND** Any upward manual scroll SHALL interrupt automatic movement immediately and pause following, even during movement initiated by a latest control.
- **AND** Resize effects and programmatic scroll echoes MUST NOT change the reader's follow intent.
- **AND** A shrinking layout or content extent MAY cause a legitimate position clamp without being treated as follow jitter or resuming paused following.

#### Scenario: Paused reading or activated controls encounter layout changes
- **WHEN** following is paused and layout changes elsewhere, or the reader explicitly activates an expanding or collapsing control
- **THEN** while following is paused, layout changes elsewhere SHALL preserve the unchanged visible reading anchor within a 2px tolerance in controlled regression fixtures, rather than merely preserving a raw scroll offset
- **AND** explicitly activated expanding or collapsing controls SHALL remain stable and visible where the available viewport permits

#### Scenario: Already loaded ordinary assistant text enters a reading viewport
- **WHEN** already loaded ordinary assistant text enters a parent or child reading viewport, the reader scrolls, or subsequent unseen output arrives
- **THEN** that text SHALL retain real layout geometry rather than skipped-body placeholder heights
- **AND** this SHALL NOT require fetching additional history, materializing closed tool bodies, or changing independent shell scrolling
- **AND** deferred activity SHALL retain its existing presentation policy
- **AND** scrolling and subsequent unseen output SHALL preserve the same visible word and paused follow intent

#### Scenario: Loaded text remains ready and anchored during history reading

- **GIVEN** a long parent or child timeline whose ordinary assistant message bodies are already loaded
- **WHEN** the reader scrolls upward and then pauses
- **THEN** those message bodies are browser-layout-ready as they occupy the viewport
- **AND** the same visible word retains its offset within 2px through settling and later unseen output
- **AND** preparation does not countersteer toward later text or resume following
- **AND** closed tools remain deferred and their shell viewports keep independent scrolling

#### Scenario: Active reader follows streaming output
- **WHEN** the user is at the end of the timeline as assistant content streams
- **THEN** new content remains visible without repeated manual scrolling

#### Scenario: Fresh loaded text keeps its initial bottom placement
- **GIVEN** a parent or child view opens without a saved reading anchor
- **WHEN** its loaded transcript is first rendered
- **THEN** initial instant placement occurs after the rendering layout boundary and remains at the bottom through subsequent layout
- **AND** a snapshot replacement before placement retains the owed instant placement using the replacement's current geometry rather than animating from an unrelated position
- **AND** upward reader input before placement cancels that automatic movement and later output preserves the chosen reading position
- **AND** hiding or leaving the view prevents stale placement callbacks
- **AND** hiding retains the owed instant placement for the same view, which uses current geometry when shown again, while leaving the view or newer reader input clears it
- **AND** saved reading-anchor restoration and ordinary updates retain their existing atomic correction behavior

#### Scenario: A message sent while reading back is shown
- **GIVEN** following is paused above the end of the conversation
- **WHEN** the reader sends a message that joins the transcript at once
- **THEN** the transcript shows that message and follows the reply
- **WHEN** the message is held for later instead
- **THEN** it shows among the pending messages, and the reading position stays

#### Scenario: Reading older content is not interrupted
- **WHEN** the user scrolls above the end while content continues streaming
- **THEN** their visible content remains anchored
- **AND** an affordance reports and navigates to unseen latest content

#### Scenario: Any upward scroll leaves the end
- **WHEN** the user scrolls upward by less than the near-end distance while content continues streaming
- **THEN** the timeline is no longer pinned and the next update does not return it to the end

#### Scenario: Downward arrival within 48px resumes timeline following
- **GIVEN** following is paused in a parent or child outer timeline
- **WHEN** deliberate downward reader movement reaches a bottom gap of 48 CSS pixels or less
- **THEN** following resumes, including arrival exactly at 48px
- **AND** subsequent content follows without requiring actual-bottom arrival or a Latest activation
- **AND** deliberate downward movement that leaves a gap greater than 48px keeps following paused
- **AND** upward input inside the band still pauses immediately

#### Scenario: Near-bottom restoration and layout do not impersonate arrival
- **WHEN** a paused parent or child timeline is restored, corrected or clamped into the 48px band, or a scroll event reports no actual movement
- **THEN** following remains paused until deliberate downward reader arrival or activation of Latest
- **AND** repeated programmatic echoes do not change that intent

#### Scenario: Fractional downward arrival can resume following
- **GIVEN** a paused parent or child timeline near the resumption boundary
- **WHEN** actual downward reader movement of less than one CSS pixel enters the 48px band
- **THEN** following resumes without confusing the fractional arrival with a no-movement event or a correction echo
- **AND** the restored tolerance does not cause idle rounding of native bottom settling

#### Scenario: Sending preserves a paused reader's position
- **WHEN** the user submits a message while scrolled above the end
- **THEN** the same visible content remains anchored and following remains paused
- **AND** the sent message and subsequent reply do not pull the reader to the end
- **AND** deliberate downward arrival within 48px of the bottom or activating the latest-content affordance resumes following

#### Scenario: Loading older history preserves the viewport
- **WHEN** the user requests an older history page at the top of the loaded timeline
- **THEN** the previously visible first item remains at the same visual offset after insertion

#### Scenario: Expanding activity does not cause an unrelated jump
- **WHEN** the user expands or collapses a tool entry away from the timeline end
- **THEN** the chosen entry remains anchored in the viewport
- **AND** while following is paused, the activated row stays anchored through already-queued passive corrections, transcript renders, scroll echoes and same-view snapshot refreshes
- **AND** a disclosure opened or toggled by rendering rather than by reader activation does not take that priority

#### Scenario: Keyboard and accessibility focus remain navigable
- **WHEN** keyboard or accessibility navigation reveals a control outside the paused viewport
- **THEN** the control remains visible
- **AND** an ordinary timeline correction does not undo the requested navigation
- **AND** a focused button alone is not treated as a temporary shell handoff
- **AND** jumping to a pending request disclosure focuses its summary so keyboard navigation reaches the request's controls

#### Scenario: Collapsed activity does not steal the reading anchor
- **WHEN** a paused reader views a message after a collapsed activity group and the viewport width changes
- **THEN** unchanged visible text retains its reading position
- **AND** hidden activity descendants are excluded from reading anchors even if the browser reports placeholder layout boxes
- **AND** the collapsed group's visible summary remains available as an anchor

#### Scenario: Appending text during rewrap preserves an unchanged visible word
- **WHEN** a paragraph appends text while viewport width changes and a paused reader's visible word remains unchanged
- **THEN** the same visible word retains its offset within 2px in controlled regression fixtures
- **AND** changed text elsewhere in that paragraph does not itself discard the reading position or resume following

#### Scenario: History gestures avoid redundant anchor work
- **WHEN** a paused reader scrolls through loaded conversation history
- **THEN** each native scroll event performs at most one semantic reading-anchor measurement
- **AND** continuous upward touch movement does not repeat the same pause-intent capture without new work
- **AND** actual native movement, renewed gestures, direction changes and layout corrections still capture fresh intent where needed
- **AND** upward input interrupts a new latest-content request immediately

#### Scenario: History geometry avoids measuring every loaded row
- **WHEN** browser hit testing can resolve the viewport's reading row
- **THEN** semantic geometry measures the viewport row, retained row and explicitly activated row rather than all loaded history
- **AND** offscreen retained and explicitly activated rows remain available for anchoring
- **AND** unavailable or unusable hit testing falls back without discarding the reading anchor
- **AND** ordinary controlled row-lookup fixtures use at most four item-rectangle reads and twelve point queries per semantic measurement, with correctness fallback assessed separately

#### Scenario: Manual arrival settles at the native bottom
- **WHEN** a manual flick reaches the newest message with elastic overscroll or subpixel settling
- **THEN** idle follow frames do not clamp or round that native motion
- **AND** elastic rebound alone does not pause following
- **AND** deliberate upward input still pauses immediately
- **AND** subsequent appended content follows normally

#### Scenario: Newer input outranks pending snapshot placement
- **GIVEN** a parent or child snapshot is installed but its first render has not occurred
- **WHEN** the reader deliberately scrolls upward or activates Latest before that render
- **THEN** the newer paused reading position or explicit following choice survives first render and later updates
- **AND** the pending navigation restore or initial latest placement does not overwrite that intent

#### Scenario: Navigation retains intent beneath temporary answer positioning
- **GIVEN** a parent or child view temporarily positions a focused answer field
- **WHEN** the reader leaves and later reopens that view
- **THEN** the view restores its durable reading position and follow intent rather than persisting the temporary answer-field position
- **AND** header Back and browser Back preserve the same intent

#### Scenario: Departure before a loading transcript arrives preserves saved intent
- **GIVEN** a view has a saved reading position and its reopened transcript is still loading
- **WHEN** the surface changes layout and the reader leaves before the snapshot arrives
- **THEN** the next reopening retains the saved reading position rather than replacing it with empty or outgoing geometry
- **AND** a newer deliberate paused or following choice supersedes that saved intent

#### Scenario: Loading child restoration survives visibility and layout changes
- **GIVEN** a child transcript snapshot is still loading
- **WHEN** Chat is hidden and reopened, or the empty child surface changes size, before that snapshot arrives
- **THEN** the loading presentation does not consume the pending saved reading position or first-time latest placement
- **AND** layout-only callbacks do not impersonate newer reader input
- **AND** once content arrives, a paused child restores its saved visible anchor while a first-time child places directly at latest
- **AND** the outer timeline retains its independent reading position

#### Scenario: A question arrives while the reader follows or reads earlier content
- **WHEN** a pending question arrives through the live conversation stream in a parent or child view
- **THEN** an already-following reader continues to follow the newly rendered content
- **AND** a paused reader retains the same visible reading anchor within 2px in controlled regression fixtures
- **AND** paused following stays paused and its latest-content affordance remains available for unseen content

#### Scenario: Shell output initially follows independently
- **WHEN** a shell viewport first shows output and further output arrives
- **THEN** it shows the bottom of its scrollback
- **AND** an outer timeline scrolled away from its end retains its reading anchor

#### Scenario: Any upward shell scroll pauses following
- **WHEN** the reader scrolls a shell viewport upward even by less than a near-bottom threshold and more output arrives
- **THEN** the viewport preserves the reader's visible content and vertical offset instead of returning to the bottom
- **AND** its latest-output control indicates unseen output
- **AND** other shell viewports and the outer timeline retain their own follow state

#### Scenario: Returning to latest output resumes following
- **WHEN** the reader scrolls a paused shell viewport back to the bottom or activates its latest-output control
- **THEN** that viewport resumes following incoming output
- **AND** it preserves its horizontal offset and does not jump the outer timeline to its end

#### Scenario: Reading position survives output and layout changes
- **WHEN** the reader has paused shell following and scrolled horizontally, and the output updates, the layout resizes, the inline height changes, the viewport is popped out, maximized, restored to floating size, returned inline, changes between desktop and touch presentation, or the command completes or fails
- **THEN** the same rendered content remains at the same vertical offset and the horizontal offset is preserved wherever the content and layout permit
- **AND** the chosen inline height is retained with its applied size clamped to the available layout
- **AND** following remains paused even if clamping places the viewport at the bottom

#### Scenario: Diagonal shell reading retains horizontal progress
- **WHEN** downward and rightward native reader movement occurs together while shell output is following
- **THEN** the next follow correction and subsequent output preserve the new horizontal offset within available bounds, including when a height change coincides with that movement
- **AND** the shell and outer timeline retain their independent follow intent

#### Scenario: Following survives resize and completion
- **WHEN** a shell viewport is following and is resized, popped out, maximized, restored to floating size, returned inline, changes between desktop and touch presentation, or receives completion or failure
- **THEN** it remains at the bottom with following active
- **AND** its horizontal offset and chosen inline height are retained within available bounds

#### Scenario: Long scrollback remains usable
- **WHEN** a long conversation contains shell output spanning many viewport heights and further output streams
- **THEN** scrolling, resizing, and conversation controls remain responsive
- **AND** available rendered output remains selectable, copyable, and reachable through find in inline, floating, maximized, and touch full-area views
- **AND** streaming does not clear an existing selection in unchanged output or steal the outer reading anchor

#### Scenario: Passive following does not jitter during append
- **WHEN** a parent outer timeline, child outer timeline, or shell output viewport is following during passive append-only streaming and its scroll extent is not shrinking
- **THEN** automatic scrolling keeps the latest content visible without alternating upward and downward movement
- **AND** the same behavior applies to inline, floating, maximized, and touch full-area shell output

#### Scenario: Latest settles at the bottom during streaming
- **WHEN** the reader activates the latest control in a parent outer timeline, child outer timeline, or shell output viewport while content continues appending
- **THEN** the view settles at the current bottom and follows subsequent appends
- **AND** it does not oscillate between smooth movement and snapping

#### Scenario: Manual upward scrolling interrupts automatic movement
- **WHEN** the reader scrolls upward in a parent outer timeline, child outer timeline, or shell output viewport during automatic following or movement initiated by its latest control
- **THEN** automatic movement stops immediately and following pauses, even for movement smaller than the near-bottom threshold
- **AND** subsequent appends preserve the reader's position rather than completing the interrupted movement

#### Scenario: Resize and programmatic echoes preserve follow intent
- **WHEN** resize effects or scroll events caused by automatic movement occur in a parent outer timeline, child outer timeline, or shell output viewport
- **THEN** they do not change whether the reader has chosen to follow
- **AND** a legitimate position clamp after layout or content shrink is allowed
- **AND** clamping a paused view to the bottom does not resume following

#### Scenario: Automatic correction has one frame owner
- **WHEN** streaming, resize and a control reveal request automatic vertical correction in the same frame
- **THEN** each scrollport receives at most one automatic vertical position write in that animation frame in controlled regression fixtures
- **AND** upward reader input can cancel queued and in-flight movement

### Requirement: Conversation configuration follows the conversation

The Chat API SHALL expose effective model, mode and reasoning variant when determinable by the agent. Known configuration SHALL follow the conversation across clients/restarts without browser-storage authority. Absent fields mean unknown/not explicitly selected; the surface MUST NOT invent first-option/default selections. Unstaged prompts SHALL preserve effective configuration. Clients MAY stage offered choices locally; acceptance SHALL publish shared effective state and update unstaged clients.

#### Scenario: Known configuration is exposed on any conversation read
- **WHEN** an authenticated client reads a conversation, including after a workspace restart or on another client
- **THEN** The normalized Chat API SHALL expose the effective model, mode, and reasoning variant of a conversation when the agent can determine them.
- **AND** This configuration SHALL be conversation state rather than physical client presentation state: opening the conversation from another authenticated client or after a workspace restart SHALL restore the same known configuration without relying on that client's browser storage.

#### Scenario: Absent configuration is displayed without inventing a selection
- **WHEN** the agent cannot report a conversation's effective model, mode or reasoning variant
- **THEN** that absent field is displayed as unknown or not explicitly selected, not replaced with the first option or a claimed default
- **WHEN** the user sends a prompt without staging that field
- **THEN** the prompt preserves the agent's effective configuration rather than switching it

#### Scenario: A client stages an offered configuration and the agent accepts its next prompt
- **WHEN** a client stages an offered configuration, submits it or receives agent acceptance
- **THEN** A client MAY stage a different offered model, mode, or variant for its next prompt without changing another client.
- **AND** Once the agent accepts that prompt, the accepted configuration SHALL become the conversation's shared effective state and SHALL be published to subscribed clients.
- **AND** A client with no unsubmitted local selection SHALL update its controls from that publication; an explicitly staged selection remains local until submitted or discarded.

#### Scenario: Another device restores an existing conversation
- **WHEN** a user opens on a second device a conversation that previously accepted a prompt with a known model, mode, and reasoning variant
- **THEN** Chat displays that known configuration on the second device
- **AND** the second device does not derive the conversation's configuration from its own browser defaults

#### Scenario: Restart recovers provider-owned configuration
- **WHEN** the workspace restarts and a persisted conversation is opened again
- **THEN** Chat recovers every configuration field the agent persisted with that conversation
- **AND** a missing field is presented as unknown or agent-controlled rather than as a selected option

#### Scenario: Unknown configuration does not switch the conversation
- **WHEN** an existing conversation has no recoverable model or mode and the user sends a prompt without choosing one
- **THEN** the request omits that selection
- **AND** Chat does not switch the conversation to the first option listed by the current device

#### Scenario: Accepted configuration reaches another open client
- **WHEN** one client submits and the agent accepts a prompt with a different model, mode, or reasoning variant
- **THEN** that configuration becomes the conversation's effective configuration
- **AND** another subscribed client with no staged selection updates its controls without reopening the conversation

#### Scenario: An unsubmitted choice remains local
- **WHEN** one client selects a different offered model, mode, or variant but has not submitted a prompt
- **THEN** the conversation's shared effective configuration is unchanged
- **AND** another client neither displays nor applies the unsubmitted choice

#### Scenario: A staged choice survives a reload with the draft
- **WHEN** the user stages a model, mode or variant, sends nothing, and reloads the page on the same device
- **THEN** the same choice is staged again beside the draft, and the next prompt carries it
- **AND** it is dropped if the conversation's effective configuration has changed since, or its agent no longer offers the model

#### Scenario: Stale browser configuration is not authoritative
- **WHEN** browser storage contains a per-conversation selection that disagrees with the configuration recovered from the agent
- **THEN** the recovered conversation configuration wins
- **AND** the stale browser value is not sent implicitly with the next prompt

### Requirement: Compact touch composition preserves safe targets and conversation space

Compact touch Chat SHALL retain inline primary actions, one configuration/context pill, safe targets and bounded independent work cards without manual Continue UI. Viewport layout, safe areas, menus, reading anchors and request answering SHALL preserve reachable controls/drafts. Visible controls SHALL activate on the first tap during composition, with or without live updates. No manual Continue supersedes earlier availability/suppression rules without changing delivery/background API semantics.

#### Scenario: Touch Chat presents composer actions and configuration, with or without Hub automatic-steer policy
- **WHEN** touch Chat presents composer actions and configuration, with or without Hub automatic-steer policy
- **THEN** Touch chat SHALL keep inline Attach, one two-line agent/mode/model/effort and actual-context pill, Send with described Space-hold Queue access, and separate Stop.
- **AND** The pill SHALL directly open the existing single adaptive configuration picker and SHALL show actual occupancy plus used/limit where known, explicitly distinguishing estimated values from cumulative usage.
- **AND** Where no occupancy is reported, the pill SHALL say nothing about context.
- **AND** The top Options trigger/panel and duplicate touch context circle SHALL be absent.
- **AND** Unique account usage SHALL remain reachable.
- **AND** Manual Continue and What continues UI SHALL be absent in all chat modes, including standalone, with no replacement menu; the existing background API and authenticated automatic-steer policy SHALL remain unchanged.
- **AND** Standalone SHALL NOT gain automatic Hub policy.
- **AND** Visible composer action targets SHALL be at least 44×44 CSS pixels, with at least 8px separation between adjacent mutation actions, visible focus and non-overlapping hit regions.
- **AND** Unsupported actions SHALL be absent.
- **AND** Fixed keyboard delivery SHALL follow the approved Steer default; touch Enter newline semantics SHALL remain unchanged.

#### Scenario: Touch work cards retain layout budgets across disclosure and viewport states
- **WHEN** touch worker or pending cards are displayed, whether or not disclosure, viewport geometry, focus or text size changes
- **THEN** the in-flow dock SHALL retain its normal aggregate visual-height caps when both cards are collapsed: 35%, 25% from 48rem width, and 24% during hardware-keyboard editing.
- **AND** Loaded collapsed phone layouts SHALL leave at least 40% of the visual band for the transcript, and tested collapsed tablet layouts at least 35%, wherever measured minimum headers, whole action rows and composer physically permit it.
- **AND** When either card is expanded, the measured expanded-card policy below SHALL replace those caps and reading shares.
- **AND** In insufficient short bands the transcript SHALL yield space while both card headers and composer remain visible; touch SHALL NOT introduce a Show work fallback or hide either header.
- **AND** The worker disclosure SHALL remain below the transcript and above the composer through focus, repaint, keyboard show/hide, viewport resize and pan, rather than implicitly becoming a top sheet or reordering those regions.
- **AND** The sibling cards SHALL have independently scrolling content panes and no shared outer scroller, remaining content-sized for short lists.
- **AND** Opening and closing details SHALL preserve composing drafts and owned focus without forced keyboard blur.
- **AND** Composer Attach/picker/Send/Stop and existing pending replacement/batch safety SHALL remain reachable.
- **AND** Safe-area handling, measured desktop geometry, explicit bottom pinning, remote reading anchors and interaction-request answering SHALL be preserved.
- **AND** Larger text SHALL retain readable warnings and reachable primary controls using scrolling/reduced secondary content rather than shrunken targets.

#### Scenario: Menus fit and dismiss without activating underlying controls
- **WHEN** a reader opens, navigates or dismisses a menu
- **THEN** the menu fits the visual viewport and supports keyboard navigation and one-layer Escape with invoker restoration
- **AND** outside touch dismissal is consumed without activating the underlying action

#### Scenario: Visible controls activate on the first tap throughout composition
- **WHEN** a reader first taps any visible control during composition, whether incoming live updates are arriving or not
- **THEN** the control activates on that first tap without discarding the draft or attachment/configuration state

#### Scenario: Live and reduced-motion presentation preserve focus and truthful announcements
- **WHEN** Chat presents live updates or reduced-motion presentation
- **THEN** it does not steal focus or fabricate completion announcements

#### Scenario: Keyboard and landscape keep conversation space
- **WHEN** loaded touch chat uses 390px width with a 380px or 450px visual band, or 844px landscape width with a 230px visual band and the existing safe-area fixtures
- **THEN** Attach, the real picker, Send and Stop fit inside the visual band with their minimum targets/gaps
- **AND** collapsed cards leave at least 40% wherever measured minimum chrome permits it; expanded cards use the measured small-strip policy, and insufficient short bands retain both headers and reachable pending replacement/batch safety instead

#### Scenario: Two closed cards in the insufficient landscape keyboard band
- **WHEN** a 230px visual band has a 44px app header, 46px composer and two closed cards plus spacing requiring 72px
- **THEN** 68px remains for conversation rather than the infeasible 92px normal floor
- **AND** both card headers and composer actions remain fully visible without a touch Show work fallback

#### Scenario: Hardware keyboard and tablet budgets stay bounded
- **WHEN** loaded 390×844 chat is focused without a software keyboard, or the tested 768×1024 and 1024×768 tablet layouts are used
- **THEN** collapsed cards respect their applicable height cap and expanded cards use the measured small-strip policy, retaining the bottom safe inset
- **AND** the transcript keeps the applicable collapsed share or expanded strip without outer-surface scrolling

#### Scenario: Options dismiss without executing an underlying action
- **WHEN** a touch user taps outside the configuration picker over Revert, Send or Stop
- **THEN** only the picker dismisses and no underlying mutation is sent
- **AND** Escape closes only the top layer and restores its invoker or surviving equivalent

#### Scenario: Disclosure changes preserve the reading intention
- **WHEN** pending/worker details expand, collapse or settle while the reader is remotely scrolled or explicitly bottom-pinned
- **THEN** the current reading anchor or explicit bottom-pin intention is preserved respectively
- **AND** controls remain hit-testable after final layout reservation and reduced-motion handling
