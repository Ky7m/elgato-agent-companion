import commonjs from "@rollup/plugin-commonjs";
import nodeResolve from "@rollup/plugin-node-resolve";
import terser from "@rollup/plugin-terser";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import url from "node:url";

const isWatching = !!process.env.ROLLUP_WATCH;
const sdPlugin = "com.ifesenko.agent-companion.sdPlugin";
const compiled = "build/plugin";

/** @type {import('rollup').RollupOptions} */
export default {
	input: `${compiled}/plugin.js`,
	output: {
		file: `${sdPlugin}/bin/plugin.js`,
		sourcemap: isWatching,
		sourcemapPathTransform: (relativeSourcePath, sourcemapPath) =>
			url.pathToFileURL(path.resolve(path.dirname(sourcemapPath), relativeSourcePath)).href,
	},
	watch: { exclude: `${compiled}/**` },
	plugins: [
		{
			name: "compile-typescript",
			buildStart() {
				this.addWatchFile(path.resolve("src"));
				this.addWatchFile("tsconfig.json");
				this.addWatchFile(`${sdPlugin}/manifest.json`);
				execFileSync("tsc", isWatching ? ["--sourceMap", "--inlineSources"] : [], { stdio: "inherit" });
			},
			load(id) {
				if (isWatching && id.startsWith(`${path.resolve(compiled)}${path.sep}`)) {
					return { code: readFileSync(id, "utf8"), map: readFileSync(`${id}.map`, "utf8") };
				}
			},
		},
		nodeResolve({
			browser: false,
			exportConditions: ["node"],
			preferBuiltins: true,
		}),
		commonjs(),
		!isWatching && terser(),
		{
			name: "emit-module-package-file",
			generateBundle() {
				this.emitFile({ fileName: "package.json", source: `{ "type": "module" }`, type: "asset" });
			},
		},
	],
};
