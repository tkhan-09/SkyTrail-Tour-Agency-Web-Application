import { useState } from "react";

/**
 * StarRating — dual-mode component
 *
 * Display mode  (interactive=false): renders filled/half/empty stars read-only
 * Interactive mode (interactive=true): hover + click to pick a rating, calls onChange(value)
 *
 * Props:
 *   value        {number}   current rating (0-5, decimals ok for display)
 *   onChange     {fn}       called with new integer rating (interactive mode)
 *   interactive  {bool}     default false
 *   size         {number}   star px size, default 20
 *   showCount    {bool}     show (n) next to stars in display mode
 *   count        {number}   review count shown when showCount=true
 */
export default function StarRating({
  value = 0,
  onChange,
  interactive = false,
  size = 20,
  showCount = false,
  count = 0,
}) {
  const [hovered, setHovered] = useState(0);

  const display = interactive ? (hovered || value) : value;

  const getColor = (starIndex) => {
    const filled = display >= starIndex;
    const half   = !filled && display >= starIndex - 0.5;
    if (filled || half) return "#F59E0B";
    return "#2D3448";
  };

  const StarIcon = ({ index }) => {
    const filled   = display >= index;
    const half     = !filled && display >= index - 0.5 && !interactive;
    const color    = getColor(index);
    const isActive = interactive && (hovered >= index || (!hovered && value >= index));

    return (
      <svg
        key={index}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        style={{
          cursor: interactive ? "pointer" : "default",
          transition: "transform 0.12s, filter 0.12s",
          transform: interactive && hovered === index ? "scale(1.25)" : "scale(1)",
          filter: isActive ? "drop-shadow(0 0 4px #F59E0B80)" : "none",
          flexShrink: 0,
        }}
        onClick={() => interactive && onChange && onChange(index)}
        onMouseEnter={() => interactive && setHovered(index)}
        onMouseLeave={() => interactive && setHovered(0)}
      >
        {half ? (
          // Half star via clip
          <>
            <defs>
              <clipPath id={`half-${index}`}>
                <rect x="0" y="0" width="12" height="24" />
              </clipPath>
            </defs>
            <polygon
              points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
              fill="#2D3448" stroke="#2D3448" strokeWidth="1.5" strokeLinejoin="round"
            />
            <polygon
              points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
              fill="#F59E0B" stroke="#F59E0B" strokeWidth="1.5" strokeLinejoin="round"
              clipPath={`url(#half-${index})`}
            />
          </>
        ) : (
          <polygon
            points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
            fill={color}
            stroke={color}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        )}
      </svg>
    );
  };

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: interactive ? 4 : 3 }}>
      {[1, 2, 3, 4, 5].map(i => <StarIcon key={i} index={i} />)}
      {showCount && (
        <span style={{
          fontSize: size * 0.65,
          color: "#64748B",
          marginLeft: 6,
          fontFamily: "'DM Mono', monospace",
        }}>
          ({count})
        </span>
      )}
      {interactive && hovered > 0 && (
        <span style={{
          fontSize: size * 0.7,
          color: "#F59E0B",
          marginLeft: 8,
          fontFamily: "'DM Mono', monospace",
          fontWeight: 600,
        }}>
          {["", "Poor", "Fair", "Good", "Great", "Excellent"][hovered]}
        </span>
      )}
    </div>
  );
}
