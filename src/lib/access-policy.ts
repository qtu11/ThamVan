export function isApiPath(path: string) {
  return /^\/api(\/|$)/.test(path);
}
export function isPublicPath(path: string) {
  return (
    /^\/(?:(?:vi|en|zh)(?:\/(?:auth\/(?:login|register)|explore|journey|lens|quest|profile|passes|group|welcome|privacy|terms|places\/[\w-]+))?)?\/?$/.test(
      path,
    ) ||
    /^\/api\/(places|tiles|route|account|auth\/callback|companion|lens|community|group)(\/|$)/.test(
      path,
    ) ||
    path === '/auth/google/callback' ||
    path === '/manifest.webmanifest'
  );
}
export function loginRedirectPath(path: string, query: string, preferred?: string) {
  const locale =
    [path.split('/')[1], preferred].find((s) => s && ['vi', 'en', 'zh'].includes(s)) || 'vi';
  return '/' + locale + '/auth/login?next=' + encodeURIComponent(path + query);
}
