// archiver@8 is an ESM rewrite with no bundled types yet and no published
// @types/archiver release for it. This covers only the surface we use.
declare module "archiver" {
  import { Transform } from "stream";

  interface EntryData {
    name: string;
  }

  export class Archiver extends Transform {
    file(filepath: string, data: EntryData): this;
    append(source: string | Buffer, data: EntryData): this;
    finalize(): Promise<void>;
  }

  export class ZipArchive extends Archiver {
    constructor(options?: { zlib?: { level?: number } });
  }
}
