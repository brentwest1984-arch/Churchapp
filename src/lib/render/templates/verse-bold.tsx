import type { TemplateProps } from "../types";
import { Watermark, Logo } from "../watermark";

export function VerseBold(props: TemplateProps) {
  const { width, height, brandPrimary, brandSecondary, headline, bodyText, churchName } = props;

  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        flexDirection: "column",
        backgroundColor: brandSecondary,
        position: "relative",
        fontFamily: "Inter",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          justifyContent: "center",
          padding: width * 0.09,
        }}
      >
        <div
          style={{
            display: "flex",
            color: brandPrimary,
            fontSize: width * 0.04,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: 2,
            marginBottom: height * 0.03,
          }}
        >
          {headline}
        </div>
        <div
          style={{
            display: "flex",
            color: "#ffffff",
            fontSize: width * 0.075,
            lineHeight: 1.2,
            fontWeight: 700,
          }}
        >
          {bodyText}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: brandPrimary,
          padding: `${height * 0.03}px ${width * 0.09}px`,
        }}
      >
        <div style={{ display: "flex", color: "#ffffff", fontSize: width * 0.028 }}>
          {churchName}
        </div>
        <Logo props={props} />
      </div>

      <Watermark show={props.watermark} width={width} />
    </div>
  );
}
