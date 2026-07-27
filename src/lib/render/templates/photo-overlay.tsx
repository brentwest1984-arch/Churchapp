import type { TemplateProps } from "../types";
import { Watermark, Logo } from "../watermark";

export function PhotoOverlay(props: TemplateProps) {
  const { width, height, brandPrimary, headline, bodyText, churchName, photoDataUri } = props;

  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        flexDirection: "column",
        position: "relative",
        fontFamily: "Inter",
        backgroundColor: brandPrimary,
      }}
    >
      {photoDataUri ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoDataUri}
          width={width}
          height={height}
          style={{ position: "absolute", top: 0, left: 0, objectFit: "cover" }}
        />
      ) : null}

      <div
        style={{
          display: "flex",
          position: "absolute",
          top: 0,
          left: 0,
          width,
          height,
          background: "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.75) 100%)",
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          justifyContent: "flex-end",
          padding: width * 0.08,
          position: "relative",
        }}
      >
        <div style={{ display: "flex", marginBottom: height * 0.02 }}>
          <Logo props={props} />
        </div>
        <div
          style={{
            display: "flex",
            color: "#ffffff",
            fontSize: width * 0.05,
            fontWeight: 700,
            marginBottom: height * 0.015,
          }}
        >
          {headline}
        </div>
        <div
          style={{
            display: "flex",
            color: "rgba(255,255,255,0.9)",
            fontSize: width * 0.032,
            lineHeight: 1.35,
          }}
        >
          {bodyText}
        </div>
        <div
          style={{
            display: "flex",
            color: "rgba(255,255,255,0.7)",
            fontSize: width * 0.024,
            marginTop: height * 0.025,
          }}
        >
          {churchName}
        </div>
      </div>

      <Watermark show={props.watermark} width={width} />
    </div>
  );
}
