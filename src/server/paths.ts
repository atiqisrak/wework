import path from "path";

export const DATA_DIR = path.join(process.cwd(), "data");

export function dataPath(...segments: string[]) {
  return path.join(DATA_DIR, ...segments);
}
