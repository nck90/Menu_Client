import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');

  if (!lat || !lng) {
    return NextResponse.json({ error: 'Missing coordinates' }, { status: 400 });
  }

  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: 'Naver API credentials missing' }, { status: 500 });
  }

  try {
    const response = await fetch(
      `https://naveropenapi.apigw.ntruss.com/map-reversegeocode/v2/gc?coords=${lng},${lat}&output=json&orders=admcode`,
      {
        headers: {
          'X-NCP-APIGW-API-KEY-ID': clientId,
          'X-NCP-APIGW-API-KEY': clientSecret,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Naver Geocode API error:', errorData);
      return NextResponse.json({ error: 'Naver API error', details: errorData }, { status: response.status });
    }

    const data = await response.json();
    
    // Naver response to Kakao-like structure for frontend compatibility
    // Kakao expected: { documents: [{ address_name: '...', region_type: 'H' }] }
    const addressName = data.results?.[0]?.region?.area2?.name || '알 수 없는 지역';
    const area3 = data.results?.[0]?.region?.area3?.name || '';
    
    const formattedData = {
      documents: [
        {
          address_name: `${addressName} ${area3}`.trim(),
          region_type: 'H'
        }
      ]
    };

    return NextResponse.json(formattedData);
  } catch (error) {
    console.error('Geocode proxy error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
