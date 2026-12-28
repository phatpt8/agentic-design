import Lean
import AgenticDesign

open Lean AgenticDesign

private def numericField : String → Except String NumericField
  | "gap" => pure .gap
  | "radius" => pure .radius
  | "elevation" => pure .elevation
  | "blur" => pure .blur
  | "fontScale" => pure .fontScale
  | "duration" => pure .duration
  | _ => throw "unknown numeric field"

private def scaleField : String → Except String ScaleField
  | "spacing" => pure .spacing
  | "radius" => pure .radius
  | "zIndex" => pure .zIndex
  | "breakpoints" => pure .breakpoints
  | _ => throw "unknown scale field"

/-- Non-integral JSON numbers have no value in the integer abstraction. Reject
them instead of silently turning a valid JavaScript fraction into a fallback. -/
private def integer? (value : Json) : Except String (Option Int) := do
  match value with
  | .num _ => return some (← value.getInt?)
  | _ => return none

private def integersJson (values : List Int) : Json :=
  .arr (values.map toJson).toArray

private def evaluate (request : Json) : Except String Json := do
  let op ← (← request.getObjVal? "op").getStr?
  let fieldName ← (← request.getObjVal? "field").getStr?
  let value := (request.getObjVal? "value").toOption.getD .null
  match op with
  | "normalize" =>
    let field ← numericField fieldName
    let normalized := match ← integer? value with
      | some n => normalizeNumeric field n
      | none => field.fallback
    return toJson normalized
  | "scale" =>
    let field ← scaleField fieldName
    let values ← match value.getArr? with
      | .ok array => array.toList.mapM integer?
      | .error _ => pure []
    let candidate := match field with
      | .zIndex | .breakpoints => objectCandidate field values
      | _ => (values.mapM id).getD []
    return integersJson (normalizeTokenScale field candidate)
  | _ => throw "unknown operation"

/-- One JSON request per line; a malformed/unsupported request is a nonzero exit,
so differential testing cannot accidentally accept an ignored input. -/
def main : IO UInt32 := do
  let input ← IO.getStdin
  let output ← IO.getStdout
  let error ← IO.getStderr
  repeat
    let line ← input.getLine
    if line.isEmpty then return 0
    match Json.parse line >>= evaluate with
    | .ok response => output.putStrLn response.compress
    | .error reason =>
      error.putStrLn s!"Lean oracle: {reason}"
      return 1
  return 0
