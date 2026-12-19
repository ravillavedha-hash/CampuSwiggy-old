const FALLBACK_IMAGES = [
  'https://images.pexels.com/photos/825661/pexels-photo-825661.jpeg?auto=compress&cs=tinysrgb&w=700',
  'https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg?auto=compress&cs=tinysrgb&w=700',
  'https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=700',
  'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=700',
  'https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=700'
];

export function resolveSwiggyImage(url?: string, index = 0): string {
  const fallback = FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
  if (!url) return fallback;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/${url.replace(/^\/+/, '')}`;
}

export async function fetchSwiggyAuthStatus(): Promise<{
  authenticated: boolean;
  expiresAt?: number | null;
}> {
  const res = await fetch('/api/auth/status', { credentials: 'include' });
  if (!res.ok) throw new Error('Backend unavailable');
  return res.json();
}

export function openSwiggyAuthPopup(): Promise<boolean> {
  return new Promise((resolve) => {
    const popup = window.open(
      '/api/auth/login',
      'swiggy-mcp-oauth',
      'width=480,height=720,scrollbars=yes,resizable=yes'
    );

    if (!popup) {
      window.location.href = '/api/auth/login';
      resolve(false);
      return;
    }

    let settled = false;
    const cleanup = () => {
      window.removeEventListener('message', onMessage);
      window.clearInterval(pollTimer);
    };

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(ok);
    };

    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === 'SWIGGY_AUTH_COMPLETE') {
        finish(Boolean(event.data.ok));
      }
    };

    window.addEventListener('message', onMessage);

    const pollTimer = window.setInterval(async () => {
      if (popup.closed) {
        try {
          const status = await fetchSwiggyAuthStatus();
          finish(Boolean(status.authenticated));
        } catch {
          finish(false);
        }
      }
    }, 600);
  });
}

export async function logoutSwiggy(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
}

export async function searchSwiggyRestaurants(query: string) {
  const res = await fetch(
    `/api/swiggy/restaurants?query=${encodeURIComponent(query)}`,
    { credentials: 'include' }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err: any = new Error(data.error || 'Failed to search Swiggy restaurants');
    err.needsAuth = Boolean(data.needsAuth);
    throw err;
  }

  const restaurants = (data.restaurants || []).map((r: any, idx: number) => ({
    id: `rest:${r.id || r.name || idx}`,
    restaurantId: r.id,
    isRestaurantCard: true,
    restaurant: r.areaName ? `${r.name} • ${r.areaName}` : r.name,
    restaurantName: r.name,
    item: (r.cuisines || []).slice(0, 3).join(', ') || 'Swiggy Restaurant',
    cuisine: r.costForTwo || 'Live on Swiggy',
    rating: r.avgRating ? String(r.avgRating) : '4.2',
    time:
      r.deliveryTimeRange ||
      (r.deliveryTimeMinutes ? `${r.deliveryTimeMinutes} mins` : '25–35 mins'),
    price: 0,
    isVeg: Boolean(r.veg),
    partner: false,
    offerTag: r.offer || (r.availabilityStatus && r.availabilityStatus !== 'OPEN' ? r.availabilityStatus : 'SWIGGY MCP'),
    availabilityStatus: r.availabilityStatus || 'OPEN',
    image: resolveSwiggyImage(r.imageUrl, idx),
    fallback: FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length]
  }));

  const dishes = (data.dishes || []).map((d: any, idx: number) => ({
    id: `dish:${d.restaurantId || 'r'}:${d.id || idx}`,
    restaurantId: d.restaurantId,
    isRestaurantCard: false,
    restaurant: d.restaurantName || 'Swiggy Kitchen',
    item: d.name,
    cuisine: d.category || 'Recommended Dish',
    rating: d.restaurantRating ? String(d.restaurantRating) : '4.3',
    time: d.deliveryTimeMinutes ? `${d.deliveryTimeMinutes} mins` : '25–30 mins',
    price: Math.round(Number(d.price) || 0),
    isVeg: d.isVeg !== false,
    partner: false,
    offerTag: d.inStock === false ? 'OUT OF STOCK' : 'SWIGGY LIVE',
    image: resolveSwiggyImage(d.imageUrl, idx),
    fallback: FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length]
  }));

  return { restaurants, dishes };
}

export async function fetchSwiggyMenu(restaurant: any) {
  const res = await fetch(
    `/api/swiggy/menu?restaurantId=${encodeURIComponent(restaurant.restaurantId)}`,
    { credentials: 'include' }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err: any = new Error(data.error || 'Failed to load restaurant menu');
    err.needsAuth = Boolean(data.needsAuth);
    throw err;
  }

  const restName = data.restaurant?.name || restaurant.restaurantName || restaurant.restaurant;
  const restTime =
    data.restaurant?.slaString ||
    (data.restaurant?.deliveryTime ? `${data.restaurant.deliveryTime} mins` : restaurant.time);
  const restRating = data.restaurant?.avgRatingString || (data.restaurant?.avgRating ? String(data.restaurant.avgRating) : restaurant.rating);

  const flattened: any[] = [];
  const pushCategoryItems = (cat: any) => {
    if (!cat) return;
    if (Array.isArray(cat.items)) {
      for (const item of cat.items) {
        const idx = flattened.length;
        flattened.push({
          id: `mcp:${restaurant.restaurantId}:${item.id || idx}`,
          restaurantId: restaurant.restaurantId,
          isRestaurantCard: false,
          restaurant: restName,
          item: item.name,
          cuisine: cat.title || 'Menu',
          rating: item.rating ? String(item.rating) : restRating,
          time: restTime,
          price: Math.round(Number(item.price) || 0),
          isVeg: item.isVeg !== false,
          partner: false,
          offerTag: item.isBestseller
            ? 'BESTSELLER'
            : item.inStock === 0
            ? 'OUT OF STOCK'
            : cat.title?.slice(0, 18)?.toUpperCase() || 'MENU ITEM',
          image: resolveSwiggyImage(item.imageUrl || data.restaurant?.imageUrl, idx),
          fallback: FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length]
        });
      }
    }
    if (Array.isArray(cat.subcategories)) {
      for (const sub of cat.subcategories) {
        pushCategoryItems(sub);
      }
    }
  };

  for (const cat of data.categories || []) {
    pushCategoryItems(cat);
  }

  return {
    restaurantName: restName,
    items: flattened
  };
}
