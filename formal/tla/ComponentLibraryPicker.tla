----------------------- MODULE ComponentLibraryPicker -----------------------
EXTENDS Naturals, TLC
CONSTANT LegacyNavigation
ASSUME LegacyNavigation \in BOOLEAN
VARIABLES state, previous, lastAction, lastCategory, lastChoice
vars == <<state, previous, lastAction, lastCategory, lastChoice>>
Categories == {"", "inputs", "content", "empty"}
Choices == {"", "button", "section"}
CategoryOf(choice) == CASE choice = "button" -> "inputs"
                          [] choice = "section" -> "content"
                          [] OTHER -> ""
Selected(category, choice) ==
    IF choice # "" /\ CategoryOf(choice) = category THEN choice ELSE ""
Initial == [category |-> "", choice |-> "", destination |-> "",
            destinationCategory |-> ""]
Init == /\ state = Initial /\ previous = Initial
        /\ lastAction = "initial" /\ lastCategory = "" /\ lastChoice = ""
Category(category, notify) ==
    /\ state.destination = ""
    /\ state' = [state EXCEPT !.category = category,
          !.choice = IF notify THEN "" ELSE @]
    /\ previous' = state
    /\ lastAction' = IF notify THEN "category" ELSE "silent-category"
    /\ lastCategory' = category /\ lastChoice' = ""
Choose(choice) ==
    /\ state.destination = ""
    /\ state' = [state EXCEPT !.choice = Selected(state.category, choice)]
    /\ previous' = state /\ lastAction' = "choice"
    /\ lastCategory' = "" /\ lastChoice' = choice
Submit ==
    /\ state.destination = ""
    /\ state' = [state EXCEPT
          !.choice = IF LegacyNavigation THEN @ ELSE Selected(state.category, @),
          !.destination = IF LegacyNavigation THEN state.choice
                          ELSE Selected(state.category, state.choice),
          !.destinationCategory = state.category]
    /\ previous' = state /\ lastAction' = "submit"
    /\ lastCategory' = "" /\ lastChoice' = ""
Idle == UNCHANGED vars
Next == \/ (\E category \in Categories, notify \in BOOLEAN : Category(category, notify))
        \/ (\E choice \in Choices : Choose(choice)) \/ Submit \/ Idle
Spec == Init /\ [][Next]_vars
StateType(value) == value \in [category: Categories, choice: Choices,
    destination: Choices, destinationCategory: Categories]
TypeOK == /\ StateType(state) /\ StateType(previous)
          /\ lastAction \in {"initial", "category", "silent-category", "choice", "submit"}
          /\ lastCategory \in Categories /\ lastChoice \in Choices
NavigationWithinCategory == state.destination # "" =>
    CategoryOf(state.destination) = state.destinationCategory
ChoiceEventIsValidated == lastAction = "choice" =>
    state.choice = Selected(previous.category, lastChoice)
=============================================================================
