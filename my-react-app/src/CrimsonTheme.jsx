import { useState } from "react";

export function IconPlayCircle() {
  return (
    <svg className="snp-play-circle-icon" viewBox="0 0 57 58" aria-hidden="true">
      <circle cx="28.5" cy="28.5" r="28.5" fill="#D9D9D9" />
      <path
        d="M38.097 26.8243C39.8276 27.8823 39.7988 30.4056 38.0445 31.4238L24.2876 39.4085C22.4911 40.4512 20.2431 39.1396 20.2668 37.0626L20.4527 20.7811C20.4765 18.7041 22.7538 17.4441 24.5261 18.5276L38.097 26.8243Z"
        fill="#1E1616"
      />
    </svg>
  );
}

export function IconPauseCircle() {
  return (
    <svg className="snp-play-circle-icon" viewBox="0 0 57 58" aria-hidden="true">
      <circle cx="28.5" cy="28.5" r="28.5" fill="#D9D9D9" />
      <rect x="21.5" y="19.5" width="5.5" height="18" rx="1" fill="#1E1616" />
      <rect x="30" y="19.5" width="5.5" height="18" rx="1" fill="#1E1616" />
    </svg>
  );
}

export function IconSkipPrevious() {
  return (
    <svg className="snp-skip-circle-icon" viewBox="105 79 29 29" aria-hidden="true">
      <path
        d="M119.5 107.516C127.241 107.516 133.516 101.241 133.516 93.5C133.516 85.7594 127.241 79.4844 119.5 79.4844C111.759 79.4844 105.484 85.7594 105.484 93.5C105.484 101.241 111.759 107.516 119.5 107.516Z"
        fill="#D9D9D9"
      />
      <path d="M113.955 88.0156H112.492V98.9844H113.955V88.0156Z" fill="#1E1616" />
      <path
        d="M126.203 89.2344C126.203 88.0157 125.686 87.7292 124.653 88.3752L118.003 92.5311C116.97 93.1771 116.97 93.823 118.003 94.4689L124.653 98.6249C125.686 99.2708 126.203 98.9844 126.203 97.7657V89.2344Z"
        fill="#1E1616"
      />
    </svg>
  );
}

export function IconSkipNext() {
  return (
    <svg className="snp-skip-circle-icon" viewBox="228 79 29 29" aria-hidden="true">
      <path
        d="M242.5 107.516C250.241 107.516 256.516 101.241 256.516 93.5C256.516 85.7594 250.241 79.4844 242.5 79.4844C234.759 79.4844 228.484 85.7594 228.484 93.5C228.484 101.241 234.759 107.516 242.5 107.516Z"
        fill="#D9D9D9"
      />
      <path d="M248.045 88.0156H249.508V98.9844H248.045V88.0156Z" fill="#1E1616" />
      <path
        d="M235.797 89.2344C235.797 88.0157 236.314 87.7292 237.347 88.3752L243.997 92.5311C245.03 93.1771 245.03 93.823 243.997 94.4689L237.347 98.6249C236.314 99.2708 235.797 98.9844 235.797 97.7657V89.2344Z"
        fill="#1E1616"
      />
    </svg>
  );
}

function IconCrimsonNote() {
  return (
    <svg className="snp-crimson-icon" viewBox="0 0 57 57" aria-hidden="true" overflow="hidden" shapeRendering="geometricPrecision">
      <circle cx="28.5" cy="28.5" r="28.5" fill="#D9D9D9" stroke="none" />
      <g transform="translate(12 15)">
        <path
          d="M16.125 21.0031C16.125 21.6677 16.3542 22.1833 16.8125 22.55C17.2708 22.9167 18.0271 23.1573 19.0812 23.2719C19.4479 23.3177 19.7403 23.4836 19.9585 23.7696C20.1767 24.0556 20.2738 24.3824 20.25 24.75C20.2271 25.1396 20.0896 25.4604 19.8375 25.7125C19.5854 25.9646 19.276 26.0677 18.9094 26.0219C17.0531 25.7927 15.6667 25.2601 14.75 24.4241C13.8333 23.5881 13.375 22.4478 13.375 21.0031C13.375 19.5135 13.9883 18.3049 15.2147 17.3772C16.4412 16.4496 18.1426 15.8936 20.3187 15.7094C21.2125 15.6406 21.883 15.4976 22.3304 15.2804C22.7777 15.0631 23.0009 14.7592 23 14.3687C23 13.8646 22.7594 13.4695 22.2781 13.1835C21.7969 12.8975 21.0062 12.6738 19.9062 12.5125C19.5396 12.4667 19.2472 12.2948 19.029 11.9969C18.8108 11.699 18.7256 11.3667 18.7732 11C18.8191 10.6104 18.9795 10.2955 19.2545 10.0554C19.5295 9.81517 19.8503 9.71758 20.217 9.7625C22.1191 10.0375 23.517 10.5476 24.4107 11.2929C25.3045 12.0381 25.7509 13.0634 25.75 14.3687C25.75 15.5833 25.3091 16.5344 24.4272 17.2219C23.5454 17.9094 22.2447 18.3219 20.525 18.4594C19.0583 18.574 17.9583 18.8435 17.225 19.2679C16.4917 19.6923 16.125 20.2707 16.125 21.0031ZM31.0781 25.0938L25.4062 19.4219L37.2656 7.5625C37.724 7.10417 38.2685 6.875 38.8991 6.875C39.5298 6.875 40.0738 7.10417 40.5312 7.5625L42.9375 9.96875C43.3958 10.4271 43.625 10.9716 43.625 11.6022C43.625 12.2329 43.3958 12.777 42.9375 13.2344L31.0781 25.0938ZM24.3406 27.5C23.951 27.5917 23.6073 27.4885 23.3094 27.1906C23.0115 26.8927 22.9083 26.549 23 26.1594L24.0656 20.9688L29.4969 26.4L24.3406 27.5Z"
          fill="#1E1616"
        />
      </g>
    </svg>
  );
}

function IconCrimsonTag() {
  return (
    <svg className="snp-crimson-icon" viewBox="0 0 57 57" aria-hidden="true" overflow="hidden" shapeRendering="geometricPrecision">
      <circle cx="28.5" cy="28.5" r="28.5" fill="#FF9735" stroke="none" />
      <path
        d="M20.5 19.5L24.667 11.0938H37.167L45.5 19.5L28.833 36.3135L20.5 19.5Z"
        fill="#D9D9D9"
        stroke="#322727"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="33.703" cy="16.2026" r="2.20264" fill="#D9D9D9" />
      <circle cx="30.5" cy="19" r="3" fill="#DB5E1A" />
    </svg>
  );
}

function IconCrimsonClip() {
  return (
    <svg
      className="snp-crimson-icon"
      viewBox="0 0 57 57"
      aria-hidden="true"
      overflow="hidden"
      shapeRendering="geometricPrecision"
    >
      <defs>
        <clipPath id="crimson-clip-mask">
          <circle cx="28.5" cy="28.5" r="28.5" />
        </clipPath>
      </defs>
      <circle cx="28.5" cy="28.5" r="28.5" fill="#DA5F1D" />
      <g clipPath="url(#crimson-clip-mask)">
        <path d="M22.594 22.219H20.188V35.781H22.594V22.219Z" fill="#1E1616" />
        <path d="M26.891 20.281H24.484V37.719H26.891V20.281Z" fill="#1E1616" />
        <path d="M31.187 19.312H28.781V38.688H31.187V19.312Z" fill="#1E1616" />
        <path
          d="M32.648 22.219C32.648 20.281 33.32 19.918 34.662 21.128L41.377 27.185C42.719 28.395 42.719 29.605 41.377 30.815L34.662 36.872C33.32 38.082 32.648 37.719 32.648 35.781V22.219Z"
          fill="#1E1616"
        />
        <path
          d="M34.797 26.481C34.797 25.577 35.115 25.401 35.751 25.952L38.312 28.173C38.948 28.724 38.948 29.276 38.312 29.827L35.751 32.048C35.115 32.599 34.797 32.423 34.797 31.519V26.481Z"
          fill="#DA5F1D"
        />
      </g>
    </svg>
  );
}

const CRIMSON_ACTIONS = [
  { id: "note", label: "Add Note", className: "snp-crimson-bubble--note", Icon: IconCrimsonNote },
  { id: "tag", label: "Tag", className: "snp-crimson-bubble--tag", Icon: IconCrimsonTag },
  { id: "clip", label: "Add Clip", className: "snp-crimson-bubble--clip", Icon: IconCrimsonClip },
];

export function CrimsonActionCluster({ onAction }) {
  const [open, setOpen] = useState(false);

  const handleAction = (id) => {
    setOpen(false);
    onAction(id);
  };

  return (
    <section
      className={`snp-crimson-cluster${open ? " snp-crimson-cluster--open" : ""}`}
      aria-label="Actions"
    >
      {CRIMSON_ACTIONS.map(({ id, label, className, Icon }, index) => (
        <button
          key={id}
          type="button"
          className={`snp-crimson-bubble snp-crimson-bubble--sat ${className}`}
          aria-label={label}
          tabIndex={open ? 0 : -1}
          aria-hidden={!open}
          style={{ "--sat-delay": `${index * 45}ms` }}
          onClick={() => handleAction(id)}
        >
          <Icon />
        </button>
      ))}

      <button
        type="button"
        className="snp-crimson-bubble snp-crimson-bubble--center"
        aria-label={open ? "收起功能菜单" : "展开功能菜单"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="snp-crimson-bubble-core" />
      </button>
    </section>
  );
}
