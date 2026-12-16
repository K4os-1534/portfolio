export function GET() {
  return new Response("The portfolio feed has been retired.\n", {
    status: 410,
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}

export function HEAD() {
  const { status, headers } = GET();
  return new Response(null, { status, headers });
}
