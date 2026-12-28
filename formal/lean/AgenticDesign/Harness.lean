import Std

namespace AgenticDesign

/-- A successful first completion appends one assistant message; every later
completion appends a user answer and an assistant message. -/
def messagesAfter (turns : Nat) : Nat :=
  if turns = 0 then 0 else 2 * turns - 1

def pendingMessages (turns : Nat) : Nat :=
  messagesAfter turns + if turns = 0 then 1 else 2

theorem firstCompletion : messagesAfter 1 = 1 := by decide

theorem nextCompletion (turns : Nat) :
    pendingMessages turns = messagesAfter (turns + 1) := by
  simp only [pendingMessages, messagesAfter]
  split <;> split <;> omega

/-- The production prospective-length guard enforces at most `maximum` completed
turns, for every natural-number bound and every reachable conversation length. -/
theorem prospectiveBudget_enforcesTurnLimit (turns maximum : Nat)
    (positive : 0 < maximum)
    (allowed : pendingMessages turns ≤ 2 * maximum - 1) :
    turns + 1 ≤ maximum := by
  rw [nextCompletion] at allowed
  simp only [messagesAfter] at allowed
  split at allowed <;> omega

theorem reachableLengthBound (turns maximum : Nat)
    (withinLimit : turns ≤ maximum) :
    messagesAfter turns ≤ 2 * maximum := by
  unfold messagesAfter
  split <;> omega

#print axioms firstCompletion
#print axioms nextCompletion
#print axioms prospectiveBudget_enforcesTurnLimit
#print axioms reachableLengthBound

end AgenticDesign
