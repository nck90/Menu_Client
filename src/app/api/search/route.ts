import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query');

  if (!query) {
    return NextResponse.json({ error: 'Query is required' }, { status: 400 });
  }

  // Note: Naver Search API usually uses Developer keys (X-Naver-Client-Id)
  // NCP keys (X-NCP-APIGW-API-KEY-ID) might not work here.
  // I'll assume for now these are for the Search API or NCP's equivalent if available.
  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: 'Naver API credentials missing' }, { status: 500 });
  }

  try {
    const response = await fetch(
      `https://openapi.naver.com/v1/search/local.json?query=${encodeURIComponent(query)}&display=10`,
      {
        headers: {
          'X-Naver-Client-Id': clientId,
          'X-Naver-Client-Secret': clientSecret,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Naver Search API error:', errorData);
      return NextResponse.json({ error: 'Naver API error', details: errorData }, { status: response.status });
    }

    const data = await response.json();
    
    // Map Naver structure to Kakao-like structure for frontend
    const formattedData = {
      documents: (data.items || []).map((item: any) => ({
        place_name: item.title.replace(/<[^>]*>?/gm, ''), // Remove HTML tags
        x: (parseInt(item.mapx) / 10000000).toString(), // Naver mapx/mapy conversion if needed
        y: (parseInt(item.mapy) / 10000000).toString(),
        address_name: item.address,
        category_name: item.category
      }))
    };

    return NextResponse.json(formattedData);
  } catch (error) {
    console.error('Search proxy error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
