/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);
		const key = url.pathname.slice(1);
		console.log(`Request method: ${request.method}`);
		if (request) {
			switch (request.method) {
				case "PUT":
					await env.MY_BUCKET.put(key, request.body);
					return new Response(`Put ${key} successfully!`);

				default:
					return new Response(`${request.method} is not alloweddddd.`, {
						status: 405,
						headers: {
							Allow: "PUT",
						},
					});
			}
		}
		switch (url.pathname) {
			case '/message':
				return new Response('Hello, World!');
			case '/random':
				return new Response(crypto.randomUUID());
			default:
				return new Response('Not Found', { status: 404 });
		}
	},
};



