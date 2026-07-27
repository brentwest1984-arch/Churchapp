import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { readFile } from "fs/promises";
import path from "path";
import { TEMPLATE_REGISTRY } from "./registry";
import type { TemplateKey, TemplateProps } from "./types";
import type { Size } from "./sizes";

let fontDataCache: { regular: Buffer; bold: Buffer } | null = null;

async function loadFonts(): Promise<{ regular: Buffer; bold: Buffer }> {
  if (fontDataCache) return fontDataCache;
  const fontsDir = path.join(process.cwd(), "public", "fonts");
  const [regular, bold] = await Promise.all([
    readFile(path.join(fontsDir, "Inter-Regular.ttf")),
    readFile(path.join(fontsDir, "Inter-Bold.ttf")),
  ]);
  fontDataCache = { regular, bold };
  return fontDataCache;
}

export async function fileToDataUri(publicUrl: string): Promise<string | undefined> {
  if (!publicUrl) return undefined;
  try {
    const filePath = path.join(process.cwd(), "public", publicUrl.replace(/^\//, ""));
    const buffer = await readFile(filePath);
    const ext = path.extname(filePath).slice(1) || "png";
    const mime = ext === "jpg" ? "jpeg" : ext;
    return `data:image/${mime};base64,${buffer.toString("base64")}`;
  } catch {
    return undefined;
  }
}

export interface RenderInput extends Size {
  templateKey: TemplateKey;
  props: Omit<TemplateProps, keyof Size>;
}

export async function renderTemplateToPng(input: RenderInput): Promise<Buffer> {
  const Component = TEMPLATE_REGISTRY[input.templateKey];
  const fonts = await loadFonts();

  const element = Component({ ...input.props, width: input.width, height: input.height });

  const svg = await satori(element, {
    width: input.width,
    height: input.height,
    fonts: [
      { name: "Inter", data: fonts.regular, weight: 400, style: "normal" },
      { name: "Inter", data: fonts.bold, weight: 700, style: "normal" },
    ],
  });

  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: input.width },
  });
  const pngData = resvg.render();
  return pngData.asPng();
}
