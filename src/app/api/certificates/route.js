import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(req) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        let query = supabase.from('certificates').select('*');
        
        if (id) {
            query = query.eq('certificate_id', id).maybeSingle();
        } else {
            query = query.order('created_at', { ascending: false });
        }

        const { data, error } = await query;
        if (error) throw error;

        return NextResponse.json(data);
    } catch (error) {
        console.error('Fetch certificates error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
