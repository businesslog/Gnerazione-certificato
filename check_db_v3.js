const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY || process.env.SUPABASE_SERVICE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    console.log('Checking Supabase connection...');
    try {
        const { data, error } = await supabase
            .from('certificates')
            .select('*')
            .limit(5);

        if (error) {
            console.error('Database Error:', error);
        } else {
            console.log('Success! Found', data.length, 'certificates.');
            console.log('Sample data:', JSON.stringify(data, null, 2));
        }
    } catch (e) {
        console.error('Exception:', e.message);
    }
}

check();
