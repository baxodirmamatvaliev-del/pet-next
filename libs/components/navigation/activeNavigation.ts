type NavigationQuery = Record<string, string | string[] | undefined>;

/** Match the catalog's short URLs and its serialized filter URLs. */
export function desktopNavigationActive(
	pathname: string,
	query: NavigationQuery,
): number {
	if (pathname.startsWith('/product')) {
		let sort = query.sort;
		if (typeof query.input === 'string') {
			try {
				const input: unknown = JSON.parse(query.input);
				if (input && typeof input === 'object' && !Array.isArray(input)) {
					const filter = input as {
						sort?: unknown;
						search?: { categoryList?: unknown };
					};
					sort = typeof filter.sort === 'string' ? filter.sort : undefined;
				} else {
					return 0;
				}
			} catch {
				// Invalid filter URLs retain the catalog's default navigation state.
				return 0;
			}
		}
		if (sort === 'productSold') return 2;
		if (sort === 'createdAt') return 1;
		return 0;
	}
	if (pathname.startsWith('/pet')) return 3;
	if (pathname === '/cs') return 4;
	return -1;
}
