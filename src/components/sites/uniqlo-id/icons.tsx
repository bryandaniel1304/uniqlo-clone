import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 24, ...props }: IconProps) {
  return {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    fill: "none",
    viewBox: "0 0 24 24",
    "aria-hidden": true,
    focusable: false,
    ...props,
  } as const;
}

export function UniqloLogo({
  width = 75,
  height = 34,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 90 40"
      width={width}
      height={height}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <title>UNIQLO home page</title>
      <path fill="red" d="M50 0h40v40H50zM0 0h40v40H0z" />
      <g fill="#fff">
        <path d="M79.48 5.47h2.53v12.64h-2.53zM63.47 13.9a4.21 4.21 0 0 1-8.42 0V5.47h2.53v8.43a1.68 1.68 0 1 0 3.36 0V5.47h2.53zm11.79 20.63h-8.42V21.89h2.53V32h5.89v2.53zm0-16.42h-2.53l-3.36-7.22v7.22h-2.53V5.47h2.53l3.36 7.22V5.47h2.53v12.64zm-16 3.78a4.21 4.21 0 0 0-4.21 4.22v4.21a4.21 4.21 0 0 0 4.21 4.21 4.34 4.34 0 0 0 .82-.07l.86 2.6h2.53l-1.25-3.75a4.2 4.2 0 0 0 1.25-3v-4.2a4.21 4.21 0 0 0-4.21-4.22m1.68 8.43a1.68 1.68 0 1 1-3.36 0v-4.21a1.68 1.68 0 1 1 3.36 0zm19.8-8.43a4.22 4.22 0 0 0-4.22 4.22v4.21a4.21 4.21 0 0 0 8.42 0v-4.21a4.21 4.21 0 0 0-4.21-4.22m1.68 8.43a1.68 1.68 0 0 1-3.37 0v-4.21a1.68 1.68 0 0 1 3.37 0zM22.74 15.16H34.1v2.52H22.74zM24 5.47h8.84V8H24zm-9.26 0H7.15V8h5.06v7.16H5.9v2.52h11.36v-2.52h-2.52V5.47zm8 16.84v12.22H34.1V22.31zM31.57 32h-6.31v-7.16h6.31zM7.15 22.31l-1.28 6.12h2.52l.76-3.59h5.07L12.73 32H5.14l-.51 2.53h10.11l2.52-12.22H7.15z" />
      </g>
    </svg>
  );
}

export function SearchIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path
        fill="currentColor"
        d="m21 20.152-5.348-5.348a6.56 6.56 0 0 0 1.529-4.214A6.597 6.597 0 0 0 10.59 4 6.597 6.597 0 0 0 4 10.59a6.597 6.597 0 0 0 6.59 6.59 6.56 6.56 0 0 0 4.215-1.528L20.152 21zM5.2 10.59a5.4 5.4 0 0 1 5.391-5.392 5.4 5.4 0 0 1 5.392 5.392 5.4 5.4 0 0 1-5.392 5.392A5.4 5.4 0 0 1 5.2 10.59"
      />
    </svg>
  );
}

export function HeartIcon({ size = 24, filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg {...base({ size, ...props })}>
      <path
        fill="currentColor"
        d="m12 19.5-6.553-6.7C4.516 11.875 4 10.665 4 9.4c0-2.794 2.125-4.9 4.943-4.9 1.027 0 2.096.442 3.057 1.253.962-.812 2.031-1.253 3.057-1.253C17.875 4.5 20 6.606 20 9.4c0 1.263-.516 2.474-1.452 3.406zM8.943 5.719c-2.121 0-3.72 1.583-3.72 3.681 0 .939.388 1.842 1.094 2.545L12 17.755l5.677-5.804c.712-.708 1.1-1.612 1.1-2.55 0-2.099-1.599-3.682-3.719-3.682-1.156 0-2.14.811-2.625 1.294L12 7.445l-.433-.432c-.484-.484-1.468-1.294-2.624-1.294"
        style={filled ? { fill: "#e00" } : undefined}
      />
    </svg>
  );
}

export function AccountIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path
        fill="currentColor"
        d="M15.727 10.787c.513-.7.82-1.548.82-2.464C16.546 5.94 14.506 4 12 4S7.454 5.94 7.454 8.323c0 .916.306 1.763.82 2.464L5 12.983V20h14v-7.017zM12 5.178c1.824 0 3.306 1.412 3.306 3.145S13.823 11.468 12 11.468s-3.306-1.411-3.306-3.145S10.177 5.178 12 5.178m5.76 13.644H6.24v-5.227l2.894-1.942a4.64 4.64 0 0 0 2.865.994 4.65 4.65 0 0 0 2.865-.994l2.895 1.941z"
      />
    </svg>
  );
}

export function CartIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path
        fill="currentColor"
        d="m7.044 6.566-.004-3.06H2.008v1.199h3.834l.014 10.754h12.897l2.24-8.894zm.01 7.694-.007-6.495h12.407l-1.635 6.495zm9.915 6.242a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3m-9.516 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3"
      />
    </svg>
  );
}

export function MenuIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path fill="currentColor" d="M5 5.8v1.29h14V5.8zm0 5.504v1.291h14v-1.29zm0 5.605v1.29h14v-1.29z" />
    </svg>
  );
}

export function CloseIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path
        fill="currentColor"
        d="m17.5 7.311-.81-.811L12 11.19 7.31 6.5l-.81.811 4.69 4.69L6.5 16.69l.81.81L12 12.812l4.69 4.69.81-.811L12.81 12z"
      />
    </svg>
  );
}

export function PauseCircleIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path
        fill="currentColor"
        d="M12 1C5.932 1 1 5.932 1 12s4.932 11 11 11 11-4.932 11-11S18.068 1 12 1m0 20.55c-5.27 0-9.55-4.28-9.55-9.55S6.73 2.45 12 2.45s9.55 4.28 9.55 9.55-4.28 9.55-9.55 9.55"
      />
      <path fill="currentColor" d="M8.7 7.5h1.535v8.953H8.7zm5.116 0h1.535v8.953h-1.535z" />
    </svg>
  );
}

export function PlayCircleIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path
        fill="currentColor"
        d="M12 1C5.932 1 1 5.932 1 12s4.932 11 11 11 11-4.932 11-11S18.068 1 12 1m0 20.55c-5.27 0-9.55-4.28-9.55-9.55S6.73 2.45 12 2.45s9.55 4.28 9.55 9.55-4.28 9.55-9.55 9.55"
      />
      <path fill="currentColor" d="M9.2 7.4v9.2l7.1-4.6z" />
    </svg>
  );
}

export function ArrowUpIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path fill="currentColor" d="M19.5 11.65 12 4.15l-7.5 7.5.85.85 6.05-6.05V20.5h1.2V6.45l6.05 6.05z" />
    </svg>
  );
}

export function ArrowLeftIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path fill="#fff" d="m15.766 21.5.992-.99-8.525-8.505 8.525-8.514-.992-.991-9.516 9.505z" />
      <path fill="currentColor" d="m16.758 20.51.992-.991-7.533-7.514 7.533-7.524-.992-.99-8.524 8.514z" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path fill="#fff" d="m8.234 21.5-.992-.99 8.525-8.505-8.525-8.514.992-.991 9.516 9.505z" />
      <path fill="currentColor" d="m7.242 20.51-.992-.991 7.533-7.514-7.533-7.524.992-.99 8.524 8.514z" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path fill="currentColor" d="m9.3 5.5-.85.85 4.65 4.65-4.65 4.65.85.85 5.5-5.5z" />
    </svg>
  );
}
