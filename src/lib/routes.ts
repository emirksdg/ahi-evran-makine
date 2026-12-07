const appBase = import.meta.env.BASE_URL;

export function toAppPath(route: string, baseUrl = appBase): string {
  const normalizedRoute = route.startsWith('/') ? route : `/${route}`;
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

  return normalizedBase === '/'
    ? normalizedRoute
    : `${normalizedBase.slice(0, -1)}${normalizedRoute}`;
}

export function routeFromPathname(pathname: string, baseUrl = appBase): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  let route: string;

  if (normalizedBase === '/') {
    route = pathname || '/';
  } else if (pathname === normalizedBase.slice(0, -1)) {
    route = '/';
  } else if (pathname.startsWith(normalizedBase)) {
    route = `/${pathname.slice(normalizedBase.length)}` || '/';
  } else {
    route = pathname || '/';
  }

  return route.length > 1 ? route.replace(/\/+$/, '') : route;
}
