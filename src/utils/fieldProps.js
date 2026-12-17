// Shared controlled input props for planning, comparison and purchase lots.
export function fieldProps(values, key, type = "text", inputMode = "decimal") {
  return {
    ...(type === "select" ? {} : { type }),
    value: values[key],
    ...(type === "text" ? { inputMode, maxLength: 18 } : {}),
  };
}
