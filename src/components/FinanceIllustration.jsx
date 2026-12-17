// Original, decorative inline SVGs. No network requests, data claims or external artwork.
export default function FinanceIllustration({
  kind = "overview",
  className = "",
}) {
  if (kind !== "overview")
    return (
      <svg
        className={className}
        viewBox="0 0 56 48"
        width="56"
        height="48"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <rect
          x="4"
          y="3"
          width="48"
          height="42"
          rx="10"
          fill="#13d18a"
          fillOpacity=".07"
          stroke="#13d18a"
          strokeOpacity=".25"
        />
        {kind === "sale" ? (
          <>
            <path
              d="M15 15h26M15 24h17M15 33h11"
              stroke="#aab6c2"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="m32 32 4 4 8-10"
              stroke="#6ee7b7"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : kind === "target" ? (
          <>
            <circle cx="28" cy="24" r="14" stroke="#6ee7b7" strokeWidth="1.7" />
            <circle cx="28" cy="24" r="8" stroke="#6ee7b7" strokeWidth="1.7" />
            <circle cx="28" cy="24" r="2.5" fill="#6ee7b7" />
          </>
        ) : (
          <>
            <path
              d="M14 17h28M14 30h28M20 12v10M36 25v10"
              stroke="#6ee7b7"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle
              cx="20"
              cy="17"
              r="4"
              fill="#102a28"
              stroke="#6ee7b7"
              strokeWidth="2"
            />
            <circle
              cx="36"
              cy="30"
              r="4"
              fill="#102a28"
              stroke="#6ee7b7"
              strokeWidth="2"
            />
          </>
        )}
      </svg>
    );
  return (
    <svg
      className={className}
      viewBox="0 0 240 144"
      width="240"
      height="144"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse
        cx="120"
        cy="129"
        rx="89"
        ry="8"
        fill="#13d18a"
        fillOpacity=".06"
      />
      <rect
        x="24"
        y="17"
        width="151"
        height="99"
        rx="13"
        fill="#0e1a22"
        stroke="#344754"
      />
      <path
        d="M40 37h39M40 46h25"
        stroke="#8599a8"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M42 65h114M42 81h114M42 97h114"
        stroke="#344754"
        strokeDasharray="3 4"
      />
      <rect
        x="49"
        y="67"
        width="17"
        height="30"
        rx="3"
        fill="#6ee7b7"
        fillOpacity=".62"
      />
      <rect
        x="76"
        y="80"
        width="17"
        height="17"
        rx="3"
        fill="#f59e0b"
        fillOpacity=".8"
      />
      <rect
        x="103"
        y="74"
        width="17"
        height="23"
        rx="3"
        fill="#ef7777"
        fillOpacity=".8"
      />
      <rect
        x="130"
        y="57"
        width="17"
        height="40"
        rx="3"
        fill="#13d18a"
        fillOpacity=".8"
      />
      <rect
        x="155"
        y="54"
        width="60"
        height="74"
        rx="12"
        fill="#14252e"
        stroke="#49606d"
      />
      <rect
        x="166"
        y="65"
        width="38"
        height="17"
        rx="4"
        fill="#0b1118"
        stroke="#344754"
      />
      <path
        d="M171 74h9m6 0h13"
        stroke="#6ee7b7"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {[0, 1, 2].map((row) =>
        [0, 1, 2].map((col) => (
          <rect
            key={`${row}-${col}`}
            x={166 + col * 13}
            y={89 + row * 11}
            width="10"
            height="8"
            rx="2"
            fill={row === 2 && col === 2 ? "#13d18a" : "#344754"}
          />
        )),
      )}
      <path
        d="M193 20v14m-7-7h14M16 60v8m-4-4h8"
        stroke="#6ee7b7"
        strokeOpacity=".8"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}
