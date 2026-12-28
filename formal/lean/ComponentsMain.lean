import Lean
import AgenticDesign.Components
import AgenticDesign.Studio

open Lean AgenticDesign

private def evaluate (request : Json) : Except String Json := do
  let op ← (← request.getObjVal? "op").getStr?
  match op with
  | "progress" =>
    let maximum ← (← request.getObjVal? "max").getInt?
    -- Null is the bridge's explicit encoding of an omitted JS `value` prop.
    let valueJson := (request.getObjVal? "value").toOption.getD .null
    let value ← match valueJson with
      | .null => pure none
      | _ => pure (some (← valueJson.getInt?))
    return toJson (acceptsProgress maximum value)
  | "skeleton" =>
    let keys ← (← (← request.getObjVal? "keys").getArr?).toList.mapM Json.getStr?
    return toJson (sanitizeSkeletonKeys keys)
  | "shadow" =>
    let lengths ← (← (← request.getObjVal? "lengths").getArr?).toList.mapM Json.getInt?
    return toJson (acceptsShadowLengths lengths)
  | _ => throw "unknown component operation"

/-- JSON-lines differential oracle. Unsupported types/fractions fail instead
of being confused with JavaScript's runtime rejection or missing props. -/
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
      error.putStrLn s!"Lean component oracle: {reason}"
      return 1
  return 0
