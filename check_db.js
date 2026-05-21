const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDb() {
    console.log('Checking Supabase connection...');
    console.log('URL:', supabaseUrl);
    
    try {
        const { data, error } = await supabase.from('certificates').select('count', { count: 'exact', head: true });
        if (error) {
            console.error('Error fetching certificates:', error.message);
            if (error.message.includes('relation "public.certificates" does not exist')) {
                console.log('TABLE "certificates" DOES NOT EXIST!');
            }
        } else {
            console.log('Table "certificates" exists. Row count:', data);
        }
        
        // Try to list tables (might not work with anon key depending on schema access)
        const { data: tables, error: tableError } = await supabase.from('information_schema.tables').select('table_name').eq('table_schema', 'public');
        if (tableError) {
            console.log('Could not list tables (standard for anon key).');
        } else {
            console.log('Public tables:', tables.map(t => t.table_name));
        }

    } catch (e) {
        console.error('Critical failure:', e.message);
    }
}

checkDb();
