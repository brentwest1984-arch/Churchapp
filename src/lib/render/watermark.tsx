import type { TemplateProps } from "./types";

export function Watermark({ show, width }: { show: boolean; width: number }) {
  if (!show) return null;
  return (
    <div
      style={{
        position: "absolute",
        bottom: width * 0.03,
        right: width * 0.03,
        display: "flex",
        alignItems: "center",
        color: "rgba(255,255,255,0.85)",
        fontSize: width * 0.022,
        fontFamily: "Inter",
        background: "rgba(0,0,0,0.35)",
        padding: `${width * 0.01}px ${width * 0.02}px`,
        borderRadius: width * 0.01,
      }}
    >
      Made with Church Content Engine
    </div>
  );
}

export function Logo({ props }: { props: TemplateProps }) {
  if (!props.logoDataUri) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={props.logoDataUri}
      width={props.width * 0.14}
      height={props.width * 0.14}
      style={{ objectFit: "contain" }}
    />
  );
}
