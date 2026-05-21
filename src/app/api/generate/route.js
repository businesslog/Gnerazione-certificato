import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { generateCertificatePdf } from '@/lib/pdf';
import { graphService } from '@/lib/graph';

export async function POST(req) {
    try {
        const { name, email, date, courseType, sendEmail } = await req.json();
        
        if (!name || !date) {
            return NextResponse.json({ error: 'Nome e Data sono obbligatori' }, { status: 400 });
        }

        // 1. Check for duplicates in Supabase
        const { data: existing } = await supabase
            .from('certificates')
            .select('certificate_id')
            .eq('name', name)
            .eq('date', date)
            .maybeSingle();

        if (existing) {
            return NextResponse.json({ 
                error: 'Un attestato per questa persona in questa data esiste già nel registro cloud.',
                existingId: existing.certificate_id 
            }, { status: 400 });
        }

        // 2. Generate Unique ID
        const randomId = Math.random().toString(36).substring(2, 8).toUpperCase();
        const yearMonth = new Date().toISOString().substring(0, 7).replace('-', '');
        const certificateId = `${yearMonth}-${randomId}`;

        // 3. Generate PDF Buffer
        const pdfBuffer = await generateCertificatePdf(name, date, courseType || 'DIPENDENTI', certificateId);

        // 4. Save to Supabase
        const { error: dbError } = await supabase
            .from('certificates')
            .insert([
                { 
                    certificate_id: certificateId, 
                    name: name, 
                    date: date, 
                    course_type: courseType || 'DIPENDENTI' 
                }
            ]);

        if (dbError) throw dbError;

        // 5. Send Email via Microsoft Graph
        if (sendEmail && email) {
            try {
                const subject = 'Il tuo Attestato di Formazione NIS2';
                const bodyText = `Gentile ${name},\n\nin allegato trovi l'attestato relativo al superamento del corso di formazione in data ${date}.\n\nCordiali saluti,\nIl Team della Formazione`;
                
                await graphService.sendCertificateEmail(email, subject, bodyText, pdfBuffer, `Attestato_${name.replace(/\s+/g, '_')}.pdf`);
            } catch (emailError) {
                console.error('Email Sending Failed:', emailError.message);
                // We don't block the response, but we might want to log this
            }
        }

        // 6. Return PDF as download
        return new Response(pdfBuffer, {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="Attestato_${name.replace(/\s+/g, '_')}.pdf"`,
            },
        });

    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
