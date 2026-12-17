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

export function mapServerErrors(error, visiblePaths, aliases = {}) {
  const allowed = new Set(visiblePaths);
  const fields = {};
  const general = [];
  const issues =
    Array.isArray(error?.fieldPaths) && error.fieldPaths.length
      ? error.fieldPaths
      : Object.entries(error?.fields ?? {}).flatMap(([key, messages]) =>
          (Array.isArray(messages) ? messages : []).map((message) => ({
            path: [key],
            message,
          })),
        );
  for (const issue of issues) {
    if (typeof issue?.message !== "string") continue;
    const path = Array.isArray(issue.path) ? issue.path.join(".") : "";
    const key = /^prices\.\d+$/.test(path)
      ? "prices"
      : Object.hasOwn(aliases, path)
        ? aliases[path]
        : path;
    if (allowed.has(key)) {
      fields[key] ??= [];
      if (!fields[key].includes(issue.message)) fields[key].push(issue.message);
    } else if (
      !general.some(
        (item) => item.path === path && item.message === issue.message,
      )
    ) {
      general.push({ path, message: issue.message });
    }
  }
  if (!Object.keys(fields).length && !general.length && error?.message)
    general.push({ path: "", message: error.message });
  return { fields, general };
}

export function formFieldPaths(form) {
  return [...form.querySelectorAll("[data-field-path]")].map(
    (node) => node.dataset.fieldPath,
  );
}

export function revealServerError(form, fields) {
  const matches = [...form.querySelectorAll("[data-field-path]")].filter(
    (node) => Object.hasOwn(fields, node.dataset.fieldPath),
  );
  for (const field of matches) {
    for (
      let parent = field.parentElement;
      parent && parent !== form;
      parent = parent.parentElement
    ) {
      if (parent.tagName === "DETAILS") parent.open = true;
    }
  }
  const target = matches[0]?.querySelector(
    ".app-select__trigger, input:not([hidden]), textarea",
  );
  target?.focus({ preventScroll: true });
  target?.scrollIntoView?.({ block: "center", behavior: "instant" });
}
