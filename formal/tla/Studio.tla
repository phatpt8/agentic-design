------------------------------- MODULE Studio -------------------------------
EXTENDS Naturals, Sequences, TLC
CONSTANTS MaxRevision, MaxAttempts, LegacyCopy
ASSUME /\ MaxRevision \in Nat \ {0} /\ MaxAttempts = 2 /\ LegacyCopy \in BOOLEAN
VARIABLES editor, previous, lastAction
vars == <<editor, previous, lastAction>>

(* One representative foundation field, two normalized values, and two pending
   clipboard attempts. Invalid/valid edits and category changes increment the
   content revision. Clipboard completion is asynchronous and may arrive in
   either order. The bounds limit content changes and starts, not trace depth. *)
Initial == [value |-> 0, saved |-> 0, invalid |-> FALSE, storage |-> TRUE,
            category |-> "color", revision |-> 0, attempt |-> 0, notice |-> "none",
            ticket1 |-> 0, ticket2 |-> 0, pending1 |-> FALSE, pending2 |-> FALSE,
            noticeRevision |-> 0, noticeAttempt |-> 0]
Init == /\ editor = Initial /\ previous = Initial /\ lastAction = "initial"
CanExport(state) == ~state.invalid
Invalidated(state) == [state EXCEPT !.revision = @ + 1, !.notice = "none"]
Updated(value, stored) ==
  [Invalidated(editor) EXCEPT !.value = value, !.invalid = FALSE,
    !.saved = IF stored THEN value ELSE @, !.storage = stored]
Reset(stored) == Updated(0, stored)
Apply(action, next) == /\ editor' = next /\ previous' = editor /\ lastAction' = action
Edit == /\ editor.revision < MaxRevision
        /\ \/ Apply("invalid", [Invalidated(editor) EXCEPT !.invalid = TRUE])
           \/ \E value \in {0,1}, stored \in BOOLEAN :
                Apply("valid" \o ToString(value) \o IF stored THEN "Stored" ELSE "Unsaved", Updated(value,stored))
           \/ \E stored \in BOOLEAN : Apply(IF stored THEN "resetStored" ELSE "resetUnsaved", Reset(stored))
Category == \E category \in {"color","spacing"} :
  /\ (editor.category = category \/ editor.revision < MaxRevision)
  /\ Apply("category-" \o category,
           IF editor.category = category THEN editor
           ELSE [Invalidated(editor) EXCEPT !.category = category])
Copy == /\ editor.attempt < MaxAttempts
        /\ Apply("copy", IF ~CanExport(editor) THEN editor ELSE
             [editor EXCEPT !.attempt = @ + 1, !.notice = "none",
               !.ticket1 = IF editor.attempt = 0 THEN editor.revision ELSE @,
               !.ticket2 = IF editor.attempt = 1 THEN editor.revision ELSE @,
               !.pending1 = IF editor.attempt = 0 THEN TRUE ELSE @,
               !.pending2 = IF editor.attempt = 1 THEN TRUE ELSE @])
TicketRevision(id) == IF id = 1 THEN editor.ticket1 ELSE editor.ticket2
Pending(id) == IF id = 1 THEN editor.pending1 ELSE editor.pending2
Current(id) == /\ id = editor.attempt /\ TicketRevision(id) = editor.revision /\ CanExport(editor)
Settled(id, outcome) ==
  LET acceptable == LegacyCopy \/ Current(id)
  IN [editor EXCEPT
       !.pending1 = IF id = 1 THEN FALSE ELSE @,
       !.pending2 = IF id = 2 THEN FALSE ELSE @,
       !.notice = IF acceptable THEN outcome ELSE @,
       !.noticeRevision = IF acceptable THEN TicketRevision(id) ELSE @,
       !.noticeAttempt = IF acceptable THEN id ELSE @]
Settle == \E id \in 1..MaxAttempts, outcome \in {"copied","fallback"} :
  /\ Pending(id)
  /\ Apply(outcome \o ToString(id),Settled(id,outcome))
Next == Edit \/ Category \/ Copy \/ Settle
Spec == Init /\ [][Next]_vars

StateType(state) ==
 /\ state.value \in {0,1} /\ state.saved \in {0,1}
 /\ state.invalid \in BOOLEAN /\ state.storage \in BOOLEAN
 /\ state.category \in {"color","spacing"}
 /\ state.revision \in 0..MaxRevision /\ state.attempt \in 0..MaxAttempts
 /\ state.notice \in {"none","copied","fallback"}
 /\ state.ticket1 \in 0..MaxRevision /\ state.ticket2 \in 0..MaxRevision
 /\ state.pending1 \in BOOLEAN /\ state.pending2 \in BOOLEAN
 /\ state.noticeRevision \in 0..MaxRevision /\ state.noticeAttempt \in 0..MaxAttempts
TypeOK == StateType(editor) /\ StateType(previous)
InvalidDraftPreservesValues == lastAction = "invalid" =>
  /\ editor.value = previous.value /\ editor.saved = previous.saved /\ ~CanExport(editor)
FailedPersistencePreservesSaved == lastAction \in {"valid0Unsaved","valid1Unsaved","resetUnsaved"} => editor.saved = previous.saved
ResetClearsInvalidDraft == lastAction \in {"resetStored","resetUnsaved"} => /\ ~editor.invalid /\ editor.value = 0
NoStaleNotice == editor.notice # "none" =>
  /\ editor.noticeRevision = editor.revision
  /\ editor.noticeAttempt = editor.attempt
  /\ CanExport(editor)
CategoryPreservesDraft == lastAction \in {"category-color","category-spacing"} =>
  /\ editor.value = previous.value /\ editor.saved = previous.saved /\ editor.invalid = previous.invalid
=============================================================================
