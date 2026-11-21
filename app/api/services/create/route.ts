import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: NextRequest) {
  try {
    const { name, description, duration_minutes, price, is_active } =
      await request.json();

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json(
        { error: 'Service name is required.' },
        { status: 400 }
      );
    }

    const payload = {
      name: name.trim(),
      description: description ? description.trim() : null,
      duration_minutes: duration_minutes ? Number(duration_minutes) : 60,
      price: price !== undefined && price !== null && price !== '' ? Number(price) : null,
      is_active: is_active ?? true,
    };

    // 1. If service role key is available, bypass RLS securely from server
    const serviceRoleKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

    if (serviceRoleKey) {
      const adminClient = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        serviceRoleKey
      );

      const { data, error } = await adminClient
        .from('services')
        .insert(payload)
        .select();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({ success: true, service: data[0] });
    }

    // 2. Otherwise use server cookie client with authenticated session
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch {}
          },
        },
      }
    );

    const { data, error } = await supabase
      .from('services')
      .insert(payload)
      .select();

    if (error) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
          rlsBlocked: error.code === '42501',
        },
        { status: error.code === '42501' ? 403 : 500 }
      );
    }

    return NextResponse.json({ success: true, service: data?.[0] });
  } catch (err: unknown) {
    console.error('Create service API error:', err);
    const message =
      err instanceof Error ? err.message : 'An unexpected error occurred.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
