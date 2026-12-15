export const revalidate = 86400;
type Params = { params: Promise<{ z: string; x: string; y: string }> };
export async function GET(_req: Request, { params }: Params) {
  const { z, x, y } = await params;
  if (![z, x, y].every((k) => /^\d{1,5}$/.test(k)) || +z < 9 || +z > 14)
    return new Response(null, { status: 400 });
  const unit = 2 ** +z;
  const lng = ((+x + 0.5) / unit) * 360 - 180,
    lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (+y + 0.5)) / unit))) * 180) / Math.PI;
  if (lat < 9.5 || lat > 12 || lng < 105.5 || lng > 108) return new Response(null, { status: 204 });
  try {
    const value = await fetch(
      'https://tiles.openfreemap.org/planet/latest/' + z + '/' + x + '/' + y + '.pbf',
      { next: { revalidate: 86400 }, signal: AbortSignal.timeout(14000), redirect: 'error' },
    );
    if (!value.ok) throw Error();
    return new Response(await value.arrayBuffer(), {
      headers: {
        'Content-Type': 'application/vnd.mapbox-vector-tile',
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
