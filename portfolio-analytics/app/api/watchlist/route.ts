import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const watchlist = await prisma.watchlist.findMany({
      orderBy: { addedAt: 'desc' }
    });
    return NextResponse.json(watchlist);
  } catch (error) {
    console.error('Failed to fetch watchlist', error);
    return NextResponse.json({ error: 'Failed to fetch watchlist' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { ticker } = await request.json();
    if (!ticker) {
      return NextResponse.json({ error: 'Ticker is required' }, { status: 400 });
    }

    const newItem = await prisma.watchlist.create({
      data: { ticker: ticker.toUpperCase() }
    });
    
    return NextResponse.json(newItem);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Asset already in watchlist' }, { status: 409 });
    }
    console.error('Failed to add to watchlist', error);
    return NextResponse.json({ error: 'Failed to add to watchlist' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ticker = searchParams.get('ticker');
    
    if (!ticker) {
      return NextResponse.json({ error: 'Ticker is required' }, { status: 400 });
    }

    await prisma.watchlist.delete({
      where: { ticker: ticker.toUpperCase() }
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to remove from watchlist', error);
    return NextResponse.json({ error: 'Failed to remove from watchlist' }, { status: 500 });
  }
}
