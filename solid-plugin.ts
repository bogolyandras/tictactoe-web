import { transformAsync } from "@solidjs/compiler";
import type { BunPlugin } from "bun";

export const solid = (): BunPlugin => ({
  name: "solid",
  setup(build) {
    build.onLoad({ filter: /\.[jt]sx$/ }, async ({ path }) => {
      const src = await Bun.file(path).text();
      const { code } = await transformAsync(src, { filename: path, generate: "dom" });
      return { contents: code, loader: path.endsWith("tsx") ? "ts" : "js" };
    });
  },
});

export default solid();
