// Suppress browser validation bubbles, but preserve native constraints and server validation.
export function submitValidated(event, submit) {
  const form = event.currentTarget;
  const invalid = [...form.elements].filter(
    (control) => control.willValidate && !control.validity.valid,
  );
  if (!invalid.length) return submit(event);
  event.preventDefault();
  for (const control of invalid) {
    for (
      let parent = control.parentElement;
      parent && parent !== form;
      parent = parent.parentElement
    ) {
      if (parent.tagName === "DETAILS") parent.open = true;
    }
    control.checkValidity(); // dispatches invalid; unlike reportValidity, no browser popup
  }
  const first = invalid[0];
  const target =
    first.closest(".app-select")?.querySelector(".app-select__trigger") ||
    first;
  target.focus({ preventScroll: true });
  target.scrollIntoView?.({ block: "center", behavior: "instant" });
}
