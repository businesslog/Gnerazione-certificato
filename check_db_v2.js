const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Load from environment variables
const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY || process.env.SUPABASE_SERVICE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDb() {
    console.log('Checking Supabase connection...');
    console.log('URL:', supabaseUrl);
    
    try {
        const { data, count, error } = await supabase.from('certificates').select('*', { count: 'exact', head: true });
        if (error) {
            console.error('Error fetching certificates:', error.message);
            if (error.message.includes('relation "public.certificates" does not exist')) {
                console.log('TABLE "certificates" DOES NOT EXIST!');
            }
        } else {
            console.log('Table "certificates" exists. Row count:', count);
        }
    } catch (e) {
        console.error('Critical failure:', e.message);
    }
}

checkDb();
