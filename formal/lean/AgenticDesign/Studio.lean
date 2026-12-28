import Std

/-! Structured integer-length abstraction of Foundation Studio's supported
single-shadow validation. CSS tokenization, units, colors, browser parsing, and
floating-point values remain implementation correspondence obligations. -/
namespace AgenticDesign

def ValidShadowLengths (lengths : List Int) : Prop :=
  2 ≤ lengths.length ∧ lengths.length ≤ 4 ∧
    match lengths[2]? with
      | none => True
      | some blur => 0 ≤ blur

instance (lengths : List Int) : Decidable (ValidShadowLengths lengths) := by
  unfold ValidShadowLengths
  cases lengths[2]? <;> infer_instance

def acceptsShadowLengths (lengths : List Int) : Bool :=
  decide (ValidShadowLengths lengths)

theorem shadowAccepted_iff (lengths : List Int) :
    acceptsShadowLengths lengths = true ↔ ValidShadowLengths lengths := by
  simp [acceptsShadowLengths]

theorem shadowAccepted_lengthBounds (lengths : List Int)
    (accepted : acceptsShadowLengths lengths = true) :
    2 ≤ lengths.length ∧ lengths.length ≤ 4 := by
  have valid := (shadowAccepted_iff lengths).mp accepted
  exact ⟨valid.1, valid.2.1⟩

theorem shadowAccepted_nonnegativeBlur (lengths : List Int) (blur : Int)
    (accepted : acceptsShadowLengths lengths = true)
    (thirdLength : lengths[2]? = some blur) : 0 ≤ blur := by
  have valid := ((shadowAccepted_iff lengths).mp accepted).2.2
  simpa [thirdLength] using valid

theorem shadowNegativeBlur_rejected (lengths : List Int) (blur : Int)
    (thirdLength : lengths[2]? = some blur) (negative : blur < 0) :
    acceptsShadowLengths lengths = false := by
  cases accepted : acceptsShadowLengths lengths
  · rfl
  · have nonnegative := shadowAccepted_nonnegativeBlur lengths blur accepted thirdLength
    omega

theorem shadowOffsets_unrestricted (horizontal vertical : Int) :
    acceptsShadowLengths [horizontal, vertical] = true := by
  simp [acceptsShadowLengths, ValidShadowLengths]

theorem shadowSpread_unrestricted (horizontal vertical blur spread : Int)
    (nonnegative : 0 ≤ blur) :
    acceptsShadowLengths [horizontal, vertical, blur, spread] = true := by
  simp [acceptsShadowLengths, ValidShadowLengths, nonnegative]

#print axioms shadowAccepted_iff
#print axioms shadowAccepted_lengthBounds
#print axioms shadowAccepted_nonnegativeBlur
#print axioms shadowNegativeBlur_rejected
#print axioms shadowOffsets_unrestricted
#print axioms shadowSpread_unrestricted

end AgenticDesign
