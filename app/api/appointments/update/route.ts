import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: NextRequest) {
  try {
    const { id, status } = await request.json();

    if (!id || !status) {
      return NextResponse.json(
        { error: 'Missing appointment ID or status parameter.' },
        { status: 400 }
      );
    }

    const normalizedStatus = String(status).toLowerCase().trim();

    // 1. If service role key is provided in env, use it to bypass RLS securely on the server
    const serviceRoleKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

    if (serviceRoleKey) {
      const adminClient = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        serviceRoleKey
      );

      const { data, error } = await adminClient
        .from('appointments')
        .update({
          status: normalizedStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      if (!data || data.length === 0) {
        return NextResponse.json(
          { error: 'Appointment not found in database.' },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, appointment: data[0] });
    }

    // 2. Otherwise, use standard server client with user cookies / publishable key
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
            } catch {
              // Server component / route handler cookie context
            }
          },
        },
      }
    );

    const { data, error } = await supabase
      .from('appointments')
      .update({
        status: normalizedStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // If PostgREST returns 0 rows updated, RLS prevented the update
    if (!data || data.length === 0) {
      return NextResponse.json(
        {
          error:
            'PostgreSQL Row-Level Security (RLS) prevented updating this appointment (0 rows modified). Please ensure an UPDATE policy is created on the appointments table in Supabase.',
          rlsBlocked: true,
        },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, appointment: data[0] });
  } catch (err: unknown) {
    console.error('Appointment update API error:', err);
    const message =
      err instanceof Error ? err.message : 'An unexpected error occurred.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
