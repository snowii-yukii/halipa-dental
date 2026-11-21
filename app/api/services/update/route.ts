import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: NextRequest) {
  try {
    const { id, name, description, duration_minutes, price, is_active } =
      await request.json();

    if (!id) {
      return NextResponse.json(
        { error: 'Service ID is required.' },
        { status: 400 }
      );
    }

    const payload: Record<string, unknown> = {};

    if (name !== undefined) payload.name = String(name).trim();
    if (description !== undefined) payload.description = description ? String(description).trim() : null;
    if (duration_minutes !== undefined)
      payload.duration_minutes = duration_minutes ? Number(duration_minutes) : null;
    if (price !== undefined)
      payload.price = price !== null && price !== '' ? Number(price) : null;
    if (is_active !== undefined) payload.is_active = Boolean(is_active);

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
        .update(payload)
        .eq('id', id)
        .select();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      if (!data || data.length === 0) {
        return NextResponse.json(
          { error: 'Service not found in database.' },
          { status: 404 }
        );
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
      .update(payload)
      .eq('id', id)
      .select();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data || data.length === 0) {
      return NextResponse.json(
        {
          error:
            'PostgreSQL Row-Level Security (RLS) prevented updating this service (0 rows modified). Please ensure an UPDATE policy is created on the services table in Supabase.',
          rlsBlocked: true,
        },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, service: data[0] });
  } catch (err: unknown) {
    console.error('Update service API error:', err);
    const message =
      err instanceof Error ? err.message : 'An unexpected error occurred.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
