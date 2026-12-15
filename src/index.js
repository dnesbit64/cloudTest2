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
		try {
			if (request.method === "OPTIONS") {
				return new Response(null, { headers: corsHeaders });
			}

			const url = new URL(request.url);
			const key = decodeURIComponent(url.pathname.slice(1));

			switch (request.method) {
				case "PUT":
					if (!env.MY_BUCKET) {
						throw new Error("MY_BUCKET binding is missing in wrangler.jsonc!");
					}
					if (!key) {
						throw new Error("Filename is missing in the URL!");
					}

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
						case "/list":
							// 1. Fetch object metadata from R2 (returns up to 1,000 items by default)
							const listed = await env.MY_BUCKET.list();

							// 2. Extract just the filenames (keys) and sizes
							//each item on the list is object containing file
							const files = listed.objects.map((obj) => ({
								name: obj.key,
								size: obj.size,
								uploaded: obj.uploaded,
							}));

							// 3. Return the array as JSON
							return Response.json(files, { headers: corsHeaders });
						default:
						//return new Response("Not Found", { status: 404, headers: corsHeaders });
						if (!key) {
							return new Response("Filename is missing in the URL!", {
								status: 400,
								headers: corsHeaders,
							});
						}

						// 1. Look up the file in R2 by its key (filename)
						const object = await env.MY_BUCKET.get(key);

						// 2. Return 404 if the file doesn't exist in the bucket
						if (object === null) {
							return new Response("Object Not Found", {
								status: 404,
								headers: corsHeaders,
							});
						}

						// 3. Copy the saved metadata (like Content-Type: image/jpeg) into the response headers
						const headers = new Headers(corsHeaders);

						// Read contentType directly instead of calling writeHttpMetadata()
						if (object.httpMetadata?.contentType) {
							headers.set("Content-Type", object.httpMetadata.contentType);
						}

						headers.set("etag", object.httpEtag);
						headers.set("Content-Disposition", `attachment; filename="${encodeURIComponent(key)}"`);

						return new Response(object.body, { headers });
						// Use code with caution.

						// headers.set("etag", object.httpEtag);

						// 4. Stream the file bytes back to the browser
						// return new Response(object.body, { headers });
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
		} catch (err) {
			return new Response(`Worker Error: ${err.message}`, {
				status: 500,
				headers: corsHeaders,
			});
		}
	},
};
