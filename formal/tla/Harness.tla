------------------------------ MODULE Harness ------------------------------
EXTENDS Naturals, Sequences, TLC

(* An atomic-call abstraction of src/harness/index.js. Content is represented
   by role and response-category tokens, not arbitrary HTML or JavaScript.
   Only sessions returned by createSession/advance are in the initial scope.
   An adapter must not hold or mutate an external alias to the caller's session.
   Caller-owned sessions are not shared mutable runtime state: each successful
   advance returns a new session. Concurrent calls on one source are forks. *)
CONSTANTS MaxTurns, LegacyGuard
ASSUME /\ MaxTurns \in Nat \ {0}
       /\ LegacyGuard \in BOOLEAN

VARIABLES session, previous, lastAnswer, lastOutcome
vars == <<session, previous, lastAnswer, lastOutcome>>

Statuses == {"ready", "awaiting-answer", "generated", "blocked"}
Answers == {"absent", "valid", "invalid"}
Responses == {"question", "result", "blocked"}
Failures == {"rejected", "adapter-error", "invalid-response"}

InitialSession == [status |-> "ready", messages |-> <<>>, turns |-> 0,
                   question |-> FALSE, result |-> FALSE, reason |-> FALSE,
                   checks |-> "unset", foundation |-> "original"]

Init == /\ session = InitialSession
        /\ previous = InitialSession
        /\ lastAnswer = "absent"
        /\ lastOutcome = "initial"

AppendCount == IF session.status = "ready" THEN 1 ELSE 2
BudgetAllowed == IF LegacyGuard
                 THEN Len(session.messages) < 2 * MaxTurns
                 ELSE Len(session.messages) + AppendCount <= 2 * MaxTurns - 1
AnswerAllowed(answer) == IF session.status = "ready"
                         THEN answer = "absent"
                         ELSE answer = "valid"
Allowed(answer) == BudgetAllowed /\ AnswerAllowed(answer)
AppendedMessages(before) ==
    IF before.status = "ready"
    THEN Append(before.messages, "assistant")
    ELSE Append(Append(before.messages, "user"), "assistant")

Completed(before, response) ==
    [before EXCEPT
        !.status = CASE response = "question" -> "awaiting-answer"
                     [] response = "result" -> "generated"
                     [] OTHER -> "blocked",
        !.messages = AppendedMessages(before),
        !.turns = @ + 1,
        !.question = (response = "question"),
        !.result = (response = "result"),
        !.reason = (response = "blocked"),
        !.checks = IF response = "result" THEN "not-run" ELSE @]

Complete(answer, response) ==
    /\ Allowed(answer)
    /\ session' = Completed(session, response)
    /\ previous' = session
    /\ lastAnswer' = answer
    /\ lastOutcome' = response

Fail(answer, outcome) ==
    /\ Allowed(answer)
    /\ outcome \in {"adapter-error", "invalid-response"}
    /\ UNCHANGED session
    /\ previous' = session
    /\ lastAnswer' = answer
    /\ lastOutcome' = outcome

Reject(answer) ==
    /\ ~Allowed(answer)
    /\ UNCHANGED session
    /\ previous' = session
    /\ lastAnswer' = answer
    /\ lastOutcome' = "rejected"

Next == \E answer \in Answers :
          \/ (\E response \in Responses : Complete(answer, response))
          \/ (\E outcome \in {"adapter-error", "invalid-response"} :
                Fail(answer, outcome))
          \/ Reject(answer)

Spec == Init /\ [][Next]_vars

SessionType(value) ==
    /\ DOMAIN value = {"status", "messages", "turns", "question", "result",
                       "reason", "checks", "foundation"}
    /\ value.status \in Statuses
    /\ value.messages \in Seq({"user", "assistant"})
    /\ value.turns \in 0..(MaxTurns + 1)
    /\ value.question \in BOOLEAN
    /\ value.result \in BOOLEAN
    /\ value.reason \in BOOLEAN
    /\ value.checks \in {"unset", "not-run"}
    /\ value.foundation = "original"
TypeOK == /\ SessionType(session)
          /\ SessionType(previous)
          /\ lastAnswer \in Answers
          /\ lastOutcome \in Responses \cup Failures \cup {"initial"}

TurnBudget == session.turns <= MaxTurns
HistoryAccounting ==
    /\ Len(session.messages) = IF session.turns = 0 THEN 0
                              ELSE 2 * session.turns - 1
    /\ \A index \in 1..Len(session.messages) :
         session.messages[index] = IF index % 2 = 1 THEN "assistant" ELSE "user"
PayloadMatchesStatus ==
    /\ (session.status = "ready") = (session.turns = 0)
    /\ session.question = (session.status = "awaiting-answer")
    /\ session.result = (session.status = "generated")
    /\ session.reason = (session.status = "blocked")
GeneratedIsUnchecked == session.status = "generated" => session.checks = "not-run"
FailureAtomicity == lastOutcome \in Failures => session = previous
SuccessAppendsExactlyOnce ==
    lastOutcome \in Responses =>
      /\ session.turns = previous.turns + 1
      /\ session.messages = AppendedMessages(previous)
FoundationPreserved == session.foundation = InitialSession.foundation
=============================================================================
