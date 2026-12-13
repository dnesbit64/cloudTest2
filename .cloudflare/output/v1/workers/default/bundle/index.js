// src/index.js
var index_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const key = url.pathname.slice(1);
    if (request.method === "PUT") {
      await env.MY_BUCKET.put(key, request.body);
      return new Response(`Put ${key} successfully!`);
    }
    const object = await env.MY_BUCKET.get(key);
    if (object === null) {
      console.log("going to switch case");
    } else {
      return new Response(object.body);
    }
    switch (url.pathname) {
      case "/message":
        return new Response("Hello, World!");
      case "/random":
        return new Response(crypto.randomUUID());
      default:
        return new Response("Not Found", { status: 404 });
    }
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map
