import AgenticDesign.Normalization

namespace AgenticDesign

inductive NumericField where
  | gap | radius | elevation | blur | fontScale | duration
  deriving DecidableEq

def NumericField.low : NumericField → Int
  | .gap => 8
  | .fontScale => 12
  | _ => 0

def NumericField.high : NumericField → Int
  | .gap => 32
  | .radius | .blur => 24
  | .elevation => 3
  | .fontScale => 22
  | .duration => 600

def NumericField.fallback : NumericField → Int
  | .gap | .fontScale => 16
  | .radius => 12
  | .elevation => 1
  | .blur => 8
  | .duration => 200

def normalizeNumeric (field : NumericField) (value : Int) : Int :=
  normalizeInt field.low field.high field.fallback value

theorem numericFallback_valid (field : NumericField) :
    InBounds field.low field.high field.fallback := by
  cases field <;> decide

theorem normalizeNumeric_valid (field : NumericField) (value : Int) :
    InBounds field.low field.high (normalizeNumeric field value) :=
  normalizeInt_valid _ _ _ _ (numericFallback_valid field)

theorem normalizeNumeric_idempotent (field : NumericField) (value : Int) :
    normalizeNumeric field (normalizeNumeric field value) = normalizeNumeric field value :=
  normalizeInt_idempotent _ _ _ _ (numericFallback_valid field)

inductive ScaleField where
  | spacing | radius | zIndex | breakpoints
  deriving DecidableEq

def ScaleField.fallback : ScaleField → List Int
  | .spacing => [4, 8, 12, 16, 24, 32]
  | .radius => [4, 8, 12]
  | .zIndex => [0, 1300, 1400]
  | .breakpoints => [0, 600, 900, 1200, 1536]

def ScaleField.high : ScaleField → Int
  | .zIndex => 100000
  | .breakpoints => 10000
  | _ => 1000

/-- Element fallback for object-backed groups precedes the all-or-default check. -/
def objectCandidate (field : ScaleField) (values : List (Option Int)) : List Int :=
  field.fallback.mapIdx fun index fallback =>
    match (values[index]?).bind id with
    | some value => normalizeInt 0 field.high fallback value
    | none => fallback

def normalizeTokenScale (field : ScaleField) (values : List Int) : List Int :=
  normalizeScale 0 field.high field.fallback.length field.fallback values

theorem scaleFallback_valid (field : ScaleField) :
    ValidScale 0 field.high field.fallback.length field.fallback := by
  cases field <;> decide

theorem normalizeTokenScale_valid (field : ScaleField) (values : List Int) :
    ValidScale 0 field.high field.fallback.length (normalizeTokenScale field values) :=
  normalizeScale_valid _ _ _ _ _ (scaleFallback_valid field)

theorem normalizeTokenScale_idempotent (field : ScaleField) (values : List Int) :
    normalizeTokenScale field (normalizeTokenScale field values) =
      normalizeTokenScale field values :=
  normalizeScale_idempotent _ _ _ _ _ (scaleFallback_valid field)

#print axioms numericFallback_valid
#print axioms normalizeNumeric_valid
#print axioms normalizeNumeric_idempotent
#print axioms scaleFallback_valid
#print axioms normalizeTokenScale_valid
#print axioms normalizeTokenScale_idempotent

end AgenticDesign
