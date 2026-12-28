------------------------ MODULE ComponentLibraryCopy ------------------------
EXTENDS Naturals, Sequences, TLC
CONSTANTS MaxCopies, LegacyCopyGuard
ASSUME /\ MaxCopies \in Nat \ {0} /\ LegacyCopyGuard \in BOOLEAN
VARIABLES state, previous, lastAction, lastTarget, lastIndex, lastOutcome
vars == <<state, previous, lastAction, lastTarget, lastIndex, lastOutcome>>
Targets == {"a", "b"}
Initial == [targets |-> <<>>, pending |-> <<>>, effect |-> 0,
            effectTarget |-> "", selection |-> "", stale |-> FALSE]
Init == /\ state = Initial /\ previous = Initial /\ lastAction = "initial"
        /\ lastTarget = "" /\ lastIndex = 0 /\ lastOutcome = ""
Allowed(index) == IF LegacyCopyGuard
    THEN \A later \in (index + 1)..Len(state.targets) :
                state.targets[later] # state.targets[index]
    ELSE index = Len(state.targets)
Start(target) ==
    /\ Len(state.targets) < MaxCopies
    /\ state' = [state EXCEPT !.targets = Append(@, target),
                             !.pending = Append(@, TRUE)]
    /\ previous' = state /\ lastAction' = "start" /\ lastTarget' = target
    /\ lastIndex' = 0 /\ lastOutcome' = ""
Settle(index, outcome) ==
    /\ state.pending[index]
    /\ state' = [state EXCEPT
          !.pending[index] = FALSE,
          !.effect = IF Allowed(index) THEN index ELSE @,
          !.effectTarget = IF Allowed(index) THEN state.targets[index] ELSE @,
          !.selection = IF Allowed(index) /\ outcome = "fallback"
                        THEN state.targets[index] ELSE @,
          !.stale = @ \/ (Allowed(index) /\ index # Len(state.targets))]
    /\ previous' = state /\ lastAction' = "settle" /\ lastTarget' = ""
    /\ lastIndex' = index /\ lastOutcome' = outcome
Idle == UNCHANGED vars
Next == \/ (\E target \in Targets : Start(target))
        \/ (\E index \in 1..Len(state.targets), outcome \in {"copied", "fallback"} : Settle(index, outcome))
        \/ Idle
Spec == Init /\ [][Next]_vars
StateType(value) ==
    /\ value.targets \in Seq(Targets) /\ Len(value.targets) <= MaxCopies
    /\ value.pending \in Seq(BOOLEAN) /\ Len(value.pending) = Len(value.targets)
    /\ value.effect \in 0..Len(value.targets)
    /\ value.effectTarget \in Targets \cup {""}
    /\ value.selection \in Targets \cup {""} /\ value.stale \in BOOLEAN
TypeOK == /\ StateType(state) /\ StateType(previous)
          /\ lastAction \in {"initial", "start", "settle"}
          /\ lastTarget \in Targets \cup {""}
          /\ lastIndex \in 0..MaxCopies /\ lastOutcome \in {"", "copied", "fallback"}
NoStaleCopyEffects == ~state.stale
StaleCallbacksDoNotPublish ==
    lastAction = "settle" /\ lastIndex # Len(previous.targets) =>
      /\ state.effect = previous.effect
      /\ state.effectTarget = previous.effectTarget
      /\ state.selection = previous.selection
SuccessfulCopyDoesNotSelect ==
    lastAction = "settle" /\ lastOutcome = "copied" => state.selection = previous.selection
=============================================================================
