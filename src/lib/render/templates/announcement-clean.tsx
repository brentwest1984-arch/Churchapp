import type { TemplateProps } from "../types";
import { Watermark, Logo } from "../watermark";

export function AnnouncementClean(props: TemplateProps) {
  const { width, height, brandPrimary, brandSecondary, headline, bodyText, churchName } = props;

  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#ffffff",
        position: "relative",
        fontFamily: "Inter",
      }}
    >
      <div style={{ display: "flex", height: height * 0.03, backgroundColor: brandPrimary }} />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          justifyContent: "center",
          padding: width * 0.1,
        }}
      >
        <div style={{ display: "flex", marginBottom: height * 0.04 }}>
          <Logo props={props} />
        </div>

        <div
          style={{
            display: "flex",
            color: brandSecondary,
            fontSize: width * 0.065,
            fontWeight: 700,
            lineHeight: 1.2,
            marginBottom: height * 0.03,
          }}
        >
          {headline}
        </div>

        <div
          style={{
            display: "flex",
            color: "#3a3a3a",
            fontSize: width * 0.036,
            lineHeight: 1.4,
          }}
        >
          {bodyText}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: `${height * 0.025}px ${width * 0.1}px`,
          color: brandPrimary,
          fontSize: width * 0.028,
          fontWeight: 700,
        }}
      >
        {churchName}
      </div>

      <Watermark show={props.watermark} width={width} />
    </div>
  );
}
