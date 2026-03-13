import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value;
          },
          set() {},
          remove() {},
        },
      }
    );

    // Optional: verify user is authenticated
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch auth names for fallback
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const adminSupabase = serviceRoleKey 
      ? createServerClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          serviceRoleKey,
          {
            cookies: {
              get: () => undefined,
              set: () => {},
              remove: () => {},
            }
          }
        )
      : null;

    // Use adminSupabase if available to bypass RLS, otherwise fallback to user's supabase client
    const dataClient = adminSupabase || supabase;

    // Fetch products with LEFT JOIN to dealer_profiles
    console.log('Fetching products for farmer...');
    const { data: products, error } = await dataClient
      .from('products')
      .select(`
        *,
        dealer_profiles!profile_id (
          business_name,
          full_name,
          phone_number,
          address,
          latitude,
          longitude
        )
      `)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching products:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!products || products.length === 0) {
      return NextResponse.json({ products: [] })
    }

    // Get all unique IDs to fetch profiles for
    const profileIds = Array.from(new Set(products.map(p => p.profile_id).filter(Boolean))) as string[];
    const userIds = Array.from(new Set(products.map(p => p.dealer_id).filter(Boolean))) as string[];

    // Fetch all relevant dealer profiles using separate queries for reliability
    let profiles: any[] = [];
    
    const [profilesById, profilesByUserId] = await Promise.all([
      profileIds.length > 0 
        ? dataClient.from('dealer_profiles').select('id, user_id, full_name, business_name, phone_number, email, latitude, longitude, address').in('id', profileIds)
        : Promise.resolve({ data: [] }),
      userIds.length > 0 
        ? dataClient.from('dealer_profiles').select('id, user_id, full_name, business_name, phone_number, email, latitude, longitude, address').in('user_id', userIds)
        : Promise.resolve({ data: [] })
    ]);

    if (profilesById.data) {
      profiles = [...profiles, ...profilesById.data];
    }
    if (profilesByUserId.data) {
      profiles = [...profiles, ...profilesByUserId.data];
    }

    // Remove duplicates if any
    const uniqueProfiles = Array.from(new Map(profiles.map(p => [p.id, p])).values());
    const profileMap = new Map();
    const userProfileMap = new Map();
    
    uniqueProfiles.forEach(p => {
      profileMap.set(p.id, p);
      userProfileMap.set(p.user_id, p);
    });

    const nameMap = new Map();
    if (adminSupabase) {
      for (const userId of userIds) {
        try {
          const { data: { user: authUser } } = await (adminSupabase as any).auth.admin.getUserById(userId);
          if (authUser?.user_metadata?.full_name) {
            nameMap.set(userId, authUser.user_metadata.full_name);
          }
        } catch (e) {}
      }
    }
    
    const transformedProducts = products.map(product => {
      const profile = (product.profile_id ? profileMap.get(product.profile_id) : null) || userProfileMap.get(product.dealer_id);
      
      const dealerId = profile?.user_id || product.dealer_id;
      
      // SHOP DETAILS FROM DEALER_PROFILE
      const shopName = profile?.business_name || profile?.full_name || (nameMap.get(dealerId) || 'Agro-Dealer');
      const shopAddress = profile?.address || (product.shops && product.shops.length > 0 ? product.shops[0] : 'Main Shop');
      const shopPhone = profile?.phone_number || '';
      const shopEmail = profile?.email || '';

      // DYNAMIC COORDINATES: Prioritize profile coordinates if set
      let latitude = profile?.latitude !== null && profile?.latitude !== undefined ? Number(profile.latitude) : null;
      let longitude = profile?.longitude !== null && profile?.longitude !== undefined ? Number(profile.longitude) : null;

      // Only use defaults if profile doesn't have valid coordinates
      if (latitude === null || isNaN(latitude) || longitude === null || isNaN(longitude)) {
        const addr = shopAddress.toLowerCase();
        if (addr.includes('nakuru') || addr.includes('kenyatta avenue')) {
          latitude = -0.2833;
          longitude = 35.8733;
        } else if (addr.includes('westlands')) {
          latitude = -1.2675;
          longitude = 36.8089;
        } else if (addr.includes('nairobi') || addr.includes('cbd')) {
          latitude = -1.286389;
          longitude = 36.817223;
        } else if (addr.includes('mombasa')) {
          latitude = -4.0435;
          longitude = 39.6682;
        } else if (addr.includes('eldoret')) {
          latitude = 0.5143;
          longitude = 35.2698;
        } else if (addr.includes('kisumu')) {
          latitude = -0.0917;
          longitude = 34.7680;
        }
      }
        
      return {
        ...product,
        dealer_user_id: dealerId,
        supplier_name: shopName,
        contact_phone: shopPhone,
        contact_location: shopAddress, 
        contact_email: shopEmail, 
        latitude: latitude,
        longitude: longitude
      }
    });

    return NextResponse.json({ products: transformedProducts })
    
  } catch (error) {
    console.error('Server error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
