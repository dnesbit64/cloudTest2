
import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.js" with { type: "cf-worker" };


export default defineConfig({
	worker: {
		name: "royal-bar-de28",
		compatibilityDate: "2026-12-08",
		compatibilityFlags: [
			"global_fetch_strictly_public",
		],
		entrypoint: "src/index.js",
		observability: {
			enabled: true,
		},
		env: {
			// Connects env.MY_BUCKET in src/index.js to your "storage1" R2 bucket
			MY_BUCKET: bindings.r2({ name: "storage1" }),
		},
	},
});
