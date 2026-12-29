interface Context {
  request: Request & { cf?: { country?: string; regionCode?: string } };
}

/** Cloudflare Pages Function: the visitor's approximate location, from their IP address. */
export function onRequestGet({ request }: Context): Response {
  const { country = null, regionCode = null } = request.cf ?? {};
  return Response.json({ country, regionCode }, { headers: { "Cache-Control": "no-store" } });
}
