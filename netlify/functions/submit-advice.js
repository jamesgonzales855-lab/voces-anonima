// Netlify Function to submit advice entries
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const MODERATION = process.env.MODERATION || 'moderated';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };
  try {
    const body = JSON.parse(event.body || '{}');
    const text = (body.text || '').trim();
    const type = (body.type || 'advice').trim();
    const honeypot = (body.website || '').trim();
    if (honeypot) return { statusCode: 400, body: JSON.stringify({ message: 'Spam detected' }) };
    if (!text || text.length < 3) return { statusCode: 400, body: JSON.stringify({ message: 'Texto demasiado corto' }) };
    if (text.length > 5000) return { statusCode: 400, body: JSON.stringify({ message: 'Texto demasiado largo' }) };

    const published = MODERATION === 'auto';

    const { data, error } = await supabase
      .from('posts')
      .insert([{ type: 'advice', text, published }])
      .select()
      .single();

    if (error) throw error;

    return {
      statusCode: 201,
      body: JSON.stringify({ message: published ? 'Consejo enviado y publicado.' : 'Consejo enviado y está en revisión.', published }),
    };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ message: 'Error en el servidor' }) };
  }
};
