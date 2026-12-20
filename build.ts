import { solid } from "./solid-plugin";

const result = await Bun.build({
  entrypoints: ["./index.html"],
  outdir: "./dist",
  target: "browser",
  minify: true,
  conditions: ["browser"],
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [solid()],
});

if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}
console.log(`Built ${result.outputs.length} files into dist/`);
