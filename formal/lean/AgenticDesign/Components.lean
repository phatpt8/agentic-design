import Std

/-! Mathematical projections of the `Progress` and `Skeleton` implementations
in `src/feedback/index.ts`. Progress uses integer values, after JavaScript's
finite-number classification. Skeleton models property-name filtering, not
DOM behavior or a proof of accessibility conformance. -/
namespace AgenticDesign

def ValidProgress (maximum : Int) (value : Option Int) : Prop :=
  0 < maximum ∧ match value with
    | none => True
    | some current => 0 ≤ current ∧ current ≤ maximum

instance (maximum : Int) (value : Option Int) :
    Decidable (ValidProgress maximum value) := by
  unfold ValidProgress
  cases value <;> infer_instance

def acceptsProgress (maximum : Int) (value : Option Int) : Bool :=
  decide (ValidProgress maximum value)

theorem progressAccepted_iff (maximum : Int) (value : Option Int) :
    acceptsProgress maximum value = true ↔ ValidProgress maximum value := by
  simp [acceptsProgress]

theorem progressAccepted_positiveMaximum (maximum : Int) (value : Option Int)
    (accepted : acceptsProgress maximum value = true) : 0 < maximum := by
  exact ((progressAccepted_iff maximum value).mp accepted).1

theorem progressAccepted_boundedValue (maximum current : Int)
    (accepted : acceptsProgress maximum (some current) = true) :
    0 ≤ current ∧ current ≤ maximum := by
  exact ((progressAccepted_iff maximum (some current)).mp accepted).2

theorem progressIndeterminate_iff (maximum : Int) :
    acceptsProgress maximum none = true ↔ 0 < maximum := by
  simp [progressAccepted_iff, ValidProgress]

theorem progressEndpoints_accepted (maximum : Int) (positive : 0 < maximum) :
    acceptsProgress maximum (some 0) = true ∧
      acceptsProgress maximum (some maximum) = true := by
  constructor
  · exact (progressAccepted_iff _ _).mpr ⟨positive, Int.le_refl 0, Int.le_of_lt positive⟩
  · exact (progressAccepted_iff _ _).mpr
      ⟨positive, Int.le_of_lt positive, Int.le_refl maximum⟩

theorem progressDefault_valid : acceptsProgress 1 none = true := by decide

def forbiddenSkeletonNames : List String :=
  ["children", "dangerouslySetInnerHTML", "contentEditable", "autoFocus",
   "accessKey", "draggable", "role", "tabIndex", "aria-hidden", "aria-label",
   "aria-labelledby"]

/-- Exact ASCII prefix recognized by the JavaScript `/^on[A-Z]/` expression. -/
def skeletonEventKey (key : String) : Bool :=
  match key.toList with
  | 'o' :: 'n' :: next :: _ => decide ('A' ≤ next ∧ next ≤ 'Z')
  | _ => false

def forbiddenSkeletonKey (key : String) : Bool :=
  skeletonEventKey key || forbiddenSkeletonNames.contains key

def sanitizeSkeletonKeys (keys : List String) : List String :=
  keys.filter fun key => !forbiddenSkeletonKey key

theorem skeletonRetained_iff (keys : List String) (key : String) :
    key ∈ sanitizeSkeletonKeys keys ↔
      key ∈ keys ∧ forbiddenSkeletonKey key = false := by
  simp [sanitizeSkeletonKeys]

theorem skeletonRetained_safe (keys : List String) (key : String)
    (retained : key ∈ sanitizeSkeletonKeys keys) :
    forbiddenSkeletonKey key = false :=
  ((skeletonRetained_iff keys key).mp retained).2

theorem skeletonSafeInput_preserved (keys : List String) (key : String)
    (member : key ∈ keys) (safe : forbiddenSkeletonKey key = false) :
    key ∈ sanitizeSkeletonKeys keys :=
  (skeletonRetained_iff keys key).mpr ⟨member, safe⟩

theorem skeletonForbiddenInput_removed (keys : List String) (key : String)
    (forbidden : forbiddenSkeletonKey key = true) :
    key ∉ sanitizeSkeletonKeys keys := by
  intro retained
  have safe := skeletonRetained_safe keys key retained
  simp [forbidden] at safe

theorem skeletonSanitizer_idempotent (keys : List String) :
    sanitizeSkeletonKeys (sanitizeSkeletonKeys keys) = sanitizeSkeletonKeys keys := by
  simp only [sanitizeSkeletonKeys, List.filter_filter]
  congr 1
  funext key
  cases forbiddenSkeletonKey key <;> rfl

structure SkeletonProjection where
  retainedInputKeys : List String
  ariaHidden : Bool
  deriving DecidableEq

/-- The forced `aria-hidden=true` output is separate from retained input keys. -/
def projectSkeleton (keys : List String) : SkeletonProjection :=
  ⟨sanitizeSkeletonKeys keys, true⟩

theorem skeletonOutput_hidden (keys : List String) :
    (projectSkeleton keys).ariaHidden = true := by rfl

theorem skeletonInput_cannotOverrideHidden (keys : List String) :
    "aria-hidden" ∉ (projectSkeleton keys).retainedInputKeys := by
  exact skeletonForbiddenInput_removed keys "aria-hidden" (by decide)

#print axioms progressAccepted_iff
#print axioms progressAccepted_positiveMaximum
#print axioms progressAccepted_boundedValue
#print axioms progressIndeterminate_iff
#print axioms progressEndpoints_accepted
#print axioms progressDefault_valid
#print axioms skeletonRetained_iff
#print axioms skeletonRetained_safe
#print axioms skeletonSafeInput_preserved
#print axioms skeletonForbiddenInput_removed
#print axioms skeletonSanitizer_idempotent
#print axioms skeletonOutput_hidden
#print axioms skeletonInput_cannotOverrideHidden

end AgenticDesign
