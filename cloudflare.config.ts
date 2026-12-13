import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "holy-paper-4560",
		compatibilityDate: "2026-12-08",
		compatibilityFlags: [
			"global_fetch_strictly_public",
		],
		entrypoint: "src/index.js",
		observability: {
			enabled: true,
		},
	},
});
