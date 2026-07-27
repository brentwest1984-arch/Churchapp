import type { TemplateProps } from "../types";
import { Watermark, Logo } from "../watermark";

export function VerseClassic(props: TemplateProps) {
  const { width, height, brandPrimary, brandSecondary, headline, bodyText, churchName } = props;

  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: brandPrimary,
        padding: width * 0.1,
        position: "relative",
        fontFamily: "Inter",
      }}
    >
      <div style={{ display: "flex", marginBottom: height * 0.04 }}>
        <Logo props={props} />
      </div>

      <div
        style={{
          display: "flex",
          color: "#ffffff",
          fontSize: width * 0.058,
          lineHeight: 1.35,
          textAlign: "center",
          fontWeight: 400,
        }}
      >
        {bodyText}
      </div>

      <div
        style={{
          display: "flex",
          marginTop: height * 0.05,
          color: brandSecondary,
          background: "#ffffff",
          padding: `${width * 0.02}px ${width * 0.04}px`,
          borderRadius: 999,
          fontSize: width * 0.032,
          fontWeight: 700,
        }}
      >
        {headline}
      </div>

      <div
        style={{
          display: "flex",
          position: "absolute",
          bottom: height * 0.05,
          color: "rgba(255,255,255,0.75)",
          fontSize: width * 0.024,
        }}
      >
        {churchName}
      </div>

      <Watermark show={props.watermark} width={width} />
    </div>
  );
}
