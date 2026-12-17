import {
  Children,
  Fragment,
  isValidElement,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

function optionsOf(children, group = null) {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child)) return [];
    if (child.type === Fragment) return optionsOf(child.props.children, group);
    if (child.type === "optgroup")
      return optionsOf(child.props.children, child.props.label);
    if (child.type !== "option") return [];
    const label = Children.toArray(child.props.children).join("");
    return [
      {
        value: String(child.props.value ?? label),
        label,
        group,
        disabled: !!child.props.disabled,
        name: child.props["aria-label"],
      },
    ];
  });
}

// Select-only combobox: native form value/validity retained; the popup is app-owned.
export default function Select({
  children,
  value,
  onChange,
  id,
  className = "",
  disabled,
  required,
  name,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
}) {
  const uid = useId();
  const trigger = useRef(null),
    popup = useRef(null),
    search = useRef({ text: "", time: 0 });
  const options = optionsOf(children);
  const selected = options.findIndex(
    (item) => item.value === String(value ?? ""),
  );
  const [open, setOpen] = useState(false),
    [active, setActive] = useState(-1);
  const listId = `${uid}-list`;
  const close = () => setOpen(false);
  const first = () => options.findIndex((item) => !item.disabled);
  const last = () => options.findLastIndex((item) => !item.disabled);
  function show(index = selected) {
    if (disabled || !options.length) return;
    setActive(index >= 0 && !options[index]?.disabled ? index : first());
    setOpen(true);
  }
  function choose(index) {
    const item = options[index];
    if (!item || item.disabled) return;
    onChange?.({
      target: { value: item.value },
      currentTarget: { value: item.value },
    });
    close();
    trigger.current?.focus({ preventScroll: true });
  }
  function move(from, delta) {
    for (let i = from + delta; i >= 0 && i < options.length; i += delta)
      if (!options[i].disabled) return i;
    return from;
  }
  function keyDown(event) {
    const { key } = event;
    if (key === "Tab") {
      close();
      return;
    }
    if (key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
      event.preventDefault();
      if (!open) {
        show(
          key === "Home"
            ? first()
            : key === "End"
              ? last()
              : selected >= 0
                ? selected
                : key === "ArrowUp"
                  ? last()
                  : first(),
        );
        return;
      }
      setActive(
        key === "Home"
          ? first()
          : key === "End"
            ? last()
            : move(active, key === "ArrowDown" ? 1 : -1),
      );
    } else if (key === "Enter" || key === " ") {
      event.preventDefault();
      if (open) choose(active);
      else show();
    } else if (
      key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      const now = Date.now();
      const text =
        (now - search.current.time > 600 ? "" : search.current.text) +
        key.toLocaleLowerCase();
      search.current = { text, time: now };
      const index = options.findIndex(
        (item) =>
          !item.disabled && item.label.toLocaleLowerCase().startsWith(text),
      );
      if (index >= 0) {
        event.preventDefault();
        if (open) setActive(index);
        else show(index);
      }
    }
  }
  useLayoutEffect(() => {
    if (!open) return;
    const button = trigger.current,
      list = popup.current;
    if (!button || !list) return;
    const win = document.defaultView;
    function position() {
      const r = button.getBoundingClientRect(),
        view = win.visualViewport;
      const x = view?.offsetLeft ?? 0,
        y = view?.offsetTop ?? 0;
      const w = view?.width ?? document.documentElement.clientWidth,
        h = view?.height ?? win.innerHeight;
      const below = y + h - r.bottom - 12,
        above = r.top - y - 12;
      if (r.bottom < y || r.top > y + h || r.right < x || r.left > x + w) {
        list.style.visibility = "hidden";
        return false;
      }
      list.style.visibility = "visible";
      const width = Math.max(0, Math.min(Math.max(r.width, 180), w - 16));
      list.style.width = `${width}px`;
      const placeBelow =
        below >= Math.min(280, list.scrollHeight) || below >= above;
      const max = Math.max(0, Math.min(280, placeBelow ? below : above));
      list.style.maxHeight = `${max}px`;
      list.style.left = `${Math.max(x + 8, Math.min(r.left, x + w - width - 8))}px`;
      list.style.top = `${placeBelow ? r.bottom + 4 : Math.max(y + 8, r.top - list.offsetHeight - 4)}px`;
      return true;
    }
    const outside = (event) => {
      if (!button.contains(event.target) && !list.contains(event.target))
        setOpen(false);
    };
    const scroll = (event) => {
      if (!(event.target instanceof win.Node) || !list.contains(event.target)) {
        if (!position()) setOpen(false);
      }
    };
    position();
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    win.addEventListener("resize", position);
    win.addEventListener("scroll", scroll, true);
    win.visualViewport?.addEventListener("resize", position);
    win.visualViewport?.addEventListener("scroll", position);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      win.removeEventListener("resize", position);
      win.removeEventListener("scroll", scroll, true);
      win.visualViewport?.removeEventListener("resize", position);
      win.visualViewport?.removeEventListener("scroll", position);
    };
  }, [open]);
  useLayoutEffect(() => {
    if (!open || active < 0) return;
    const list = popup.current,
      row = list?.querySelector(`[data-index="${active}"]`);
    if (!list || !row) return;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (
      row.offsetTop + row.offsetHeight >
      list.scrollTop + list.clientHeight
    )
      list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
  }, [open, active]);
  return (
    <div className={`app-select${className ? ` ${className}` : ""}`}>
      <select
        hidden
        tabIndex={-1}
        aria-hidden="true"
        name={name}
        value={value ?? ""}
        required={required}
        disabled={disabled}
        onChange={onChange}
      >
        {children}
      </select>
      <button
        ref={trigger}
        id={id || uid}
        type="button"
        className="app-select__trigger"
        role="combobox"
        aria-label={
          ariaLabel
            ? `${ariaLabel}: ${options[selected]?.name ?? options[selected]?.label ?? ""}`
            : undefined
        }
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        aria-required={required || undefined}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={
          open && active >= 0 ? `${uid}-${active}` : undefined
        }
        disabled={disabled}
        onClick={() => (open ? close() : show())}
        onKeyDown={keyDown}
      >
        <span>{options[selected]?.label ?? ""}</span>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      {open &&
        createPortal(
          <div
            ref={popup}
            id={listId}
            role="listbox"
            aria-label={ariaLabel}
            aria-labelledby={labelledBy}
            className="app-select__popup"
            onPointerDown={(event) => {
              if (event.pointerType === "mouse") event.preventDefault();
            }}
          >
            {options.map((item, index) => (
              <Fragment key={`${item.value}-${index}`}>
                {item.group && item.group !== options[index - 1]?.group && (
                  <div className="app-select__group" aria-hidden="true">
                    {item.group}
                  </div>
                )}
                <div
                  id={`${uid}-${index}`}
                  role="option"
                  data-index={index}
                  data-value={item.value}
                  aria-label={
                    item.name ||
                    (item.group ? `${item.group}: ${item.label}` : undefined)
                  }
                  aria-selected={index === selected}
                  aria-disabled={item.disabled || undefined}
                  className={`app-select__option${active === index ? " is-active" : ""}`}
                  onPointerMove={(event) => {
                    if (event.pointerType === "mouse" && !item.disabled)
                      setActive(index);
                  }}
                  onClick={() => choose(index)}
                >
                  {item.label}
                  {index === selected && <span aria-hidden="true">✓</span>}
                </div>
              </Fragment>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
