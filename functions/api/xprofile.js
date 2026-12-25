// Proxies public X profile stats from FxTwitter (free, no key); api.fxtwitter.com sends no CORS headers.
export async function onRequestGet({ request }) {
  const handle = (new URL(request.url).searchParams.get('handle') || '').replace(/^@/, '').trim()
  if (!/^[A-Za-z0-9_]{1,15}$/.test(handle)) return Response.json({ error: 'bad_handle' }, { status: 400 })
  let upstream
  try { upstream = await fetch(`https://api.fxtwitter.com/${encodeURIComponent(handle)}`, { headers: { 'User-Agent': 'RashedPortfolio/1.0' } }) }
  catch { return Response.json({ error: 'upstream_unreachable' }, { status: 502 }) }
  if (!upstream.ok) return Response.json({ error: 'upstream' }, { status: 502 })
  const u = (await upstream.json()).user
  if (!u?.screen_name) return Response.json({ error: 'not_found' }, { status: 404 })
  return Response.json({ handle: u.screen_name, name: u.name || u.screen_name, bio: u.description || '', followers: u.followers ?? 0, following: u.following ?? 0, tweets: u.tweets ?? 0, verified: Boolean(u.verification?.verified) }, { headers: { 'Cache-Control': 'public, max-age=3600' } })
}
