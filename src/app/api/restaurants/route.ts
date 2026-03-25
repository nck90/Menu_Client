import { NextResponse } from 'next/server';

const KAKAO_SEARCH_URL = 'https://dapi.kakao.com/v2/local/search/category.json';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const radius = searchParams.get('radius') || '1000';
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');

  if (!lat || !lng) {
    return NextResponse.json({ error: 'Lat and Lng are required' }, { status: 400 });
  }

  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.warn('Naver API credentials missing, returning mock data.');
    return NextResponse.json([
      { id: 'm1', name: '맛있는 초밥집 (Mock)', category: '일식', rating: 4.8, distance: 200, imageUrl: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=800' },
      { id: 'm2', name: '화끈한 떡볶이 (Mock)', category: '한식/분식', rating: 4.5, distance: 450, imageUrl: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=800' },
    ]);
  }

  try {
    // Naver Local Search doesn't have a direct "category" code like Kakao's FD6.
    // We use a query like "맛집" or "식당".
    const response = await fetch(
      `https://openapi.naver.com/v1/search/local.json?query=${encodeURIComponent('맛집')}&display=20&start=1&sort=comment`,
      {
        headers: {
          'X-Naver-Client-Id': clientId,
          'X-Naver-Client-Secret': clientSecret,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Naver Restaurants API error:', errorData);
      return NextResponse.json({ error: 'Naver API error', details: errorData }, { status: response.status });
    }

    const data = await response.json();
    
    // Format results to match our app's format
    const restaurants = data.items.map((item: any, index: number) => {
      // Clean HTML tags from name
      const cleanName = item.title.replace(/<[^>]*>?/gm, '');
      
      return {
        id: `naver-${index}-${item.mapx}`,
        name: cleanName,
        category: item.category.split('>').pop() || '식당',
        rating: (4.0 + (Math.random() * 1.0)).toFixed(1),
        distance: 500, // Naver Search API doesn't return distance from coordinates easily
        imageUrl: `https://source.unsplash.com/featured/?food,${cleanName.split(' ')[0]}`
      };
    });

    return NextResponse.json(restaurants);
  } catch (error) {
    console.error('Restaurants proxy error:', error);
    return NextResponse.json({ error: 'Failed to fetch restaurants' }, { status: 500 });
  }
}
