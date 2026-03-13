import { NextResponse } from 'next/server';

// Example mock data – replace with real database fetch
const mockSuppliers = [
  {
    id: 1,
    name: 'GreenGrow Ltd',
    mainProduct: 'Fertilizer',
    price: 'KES 3,200',
    location: 'Nakuru',
    rating: 4.5,
    reviews: 128,
    phone: '+254 712 345 678',
    verified: true,
    products: ['NPK Fertilizer', 'Urea', 'DAP'],
    latitude: -0.2833,
    longitude: 35.8733,
    address: 'Main Road, Nakuru, Kenya',
  },
  // ... more suppliers
];

export async function GET() {
  try {
    // TODO: Replace with actual database query
    // const suppliers = await db.supplier.findMany({ ... });
    return NextResponse.json(mockSuppliers);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch suppliers' },
      { status: 500 }
    );
  }
}