import Std

/-! Integer abstraction of `src/tokens.js`. JavaScript number classification,
floating point, property access, and parsing are outside these theorems. -/
namespace AgenticDesign

def InBounds (low high value : Int) : Prop := low ≤ value ∧ value ≤ high
instance (low high value : Int) : Decidable (InBounds low high value) :=
  inferInstanceAs (Decidable (low ≤ value ∧ value ≤ high))

def normalizeInt (low high fallback value : Int) : Int :=
  if InBounds low high value then value else fallback

theorem normalizeInt_valid (low high fallback value : Int)
    (fallbackValid : InBounds low high fallback) :
    InBounds low high (normalizeInt low high fallback value) := by
  unfold normalizeInt
  split <;> assumption

theorem normalizeInt_preserves (low high fallback value : Int)
    (valid : InBounds low high value) :
    normalizeInt low high fallback value = value := by
  simp [normalizeInt, valid]

theorem normalizeInt_rejects (low high fallback value : Int)
    (invalid : ¬ InBounds low high value) :
    normalizeInt low high fallback value = fallback := by
  simp [normalizeInt, invalid]

theorem normalizeInt_idempotent (low high fallback value : Int)
    (fallbackValid : InBounds low high fallback) :
    normalizeInt low high fallback (normalizeInt low high fallback value) =
      normalizeInt low high fallback value := by
  exact normalizeInt_preserves _ _ _ _ (normalizeInt_valid _ _ _ _ fallbackValid)

def ValidScale (low high : Int) (size : Nat) (values : List Int) : Prop :=
  values.length = size ∧ values.Pairwise (· < ·) ∧
    ∀ value ∈ values, InBounds low high value
instance (low high : Int) (size : Nat) (values : List Int) :
    Decidable (ValidScale low high size values) := by
  unfold ValidScale
  infer_instance

def normalizeScale (low high : Int) (size : Nat)
    (fallback values : List Int) : List Int :=
  if ValidScale low high size values then values else fallback

theorem normalizeScale_valid (low high : Int) (size : Nat)
    (fallback values : List Int) (fallbackValid : ValidScale low high size fallback) :
    ValidScale low high size (normalizeScale low high size fallback values) := by
  unfold normalizeScale
  split <;> assumption

theorem normalizeScale_preserves (low high : Int) (size : Nat)
    (fallback values : List Int) (valid : ValidScale low high size values) :
    normalizeScale low high size fallback values = values := by
  simp [normalizeScale, valid]

theorem normalizeScale_rejects (low high : Int) (size : Nat)
    (fallback values : List Int) (invalid : ¬ ValidScale low high size values) :
    normalizeScale low high size fallback values = fallback := by
  simp [normalizeScale, invalid]

theorem normalizeScale_idempotent (low high : Int) (size : Nat)
    (fallback values : List Int) (fallbackValid : ValidScale low high size fallback) :
    normalizeScale low high size fallback
      (normalizeScale low high size fallback values) =
        normalizeScale low high size fallback values := by
  exact normalizeScale_preserves _ _ _ _ _
    (normalizeScale_valid _ _ _ _ _ fallbackValid)

#print axioms normalizeInt_valid
#print axioms normalizeInt_preserves
#print axioms normalizeInt_rejects
#print axioms normalizeInt_idempotent
#print axioms normalizeScale_valid
#print axioms normalizeScale_preserves
#print axioms normalizeScale_rejects
#print axioms normalizeScale_idempotent

end AgenticDesign
