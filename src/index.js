/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

// export default {
// 	async fetch(request, env, ctx) {
// 		const url = new URL(request.url);
// 		const key = url.pathname.slice(1);
// 		console.log(`Request method: ${request.method}`);
// 		switch (request.method) {
// 			case "PUT":
// 				await env.MY_BUCKET.put(key, request.body);
// 				return new Response(`Put ${key} successfully!`);
// 			case "GET":
// 				switch (url.pathname) {
// 					case '/message':
// 						return new Response('Hello, World!');
// 					case '/random':
// 						return new Response(crypto.randomUUID());
// 					default:
// 						return new Response('Not Found', { status: 404 });
// 				};

// 			default:
// 				return new Response(`${request.method} is not allowed.`, {
// 					status: 405,
// 					headers: {
// 						Allow: "PUT",
// 					},
// 				});
// 		}

		
// 	},
// };


const corsHeaders = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
	"Access-Control-Allow-Headers": "Content-Type",
};

export default {
	async fetch(request, env, ctx) {
		// Handle browser CORS preflight check
		if (request.method === "OPTIONS") {
			return new Response(null, { headers: corsHeaders });
		}

		const url = new URL(request.url);
		const key = url.pathname.slice(1);
		console.log(`Request method: ${request.method}`);

		switch (request.method) {
			case "PUT":
				await env.MY_BUCKET.put(key, request.body, {
					httpMetadata: { contentType: request.headers.get("Content-Type") },
				});
				return new Response(`Put ${key} successfully!`, {
					headers: corsHeaders,
				});
			case "GET":
				switch (url.pathname) {
					case "/message":
						return new Response("Hello, World!", { headers: corsHeaders });
					case "/random":
						return new Response(crypto.randomUUID(), { headers: corsHeaders });
					default:
						return new Response("Not Found", { status: 404, headers: corsHeaders });
				}
			default:
				return new Response(`${request.method} is not allowed.`, {
					status: 405,
					headers: {
						...corsHeaders,
						Allow: "PUT, GET, OPTIONS",
					},
				});
		}
	},
};

