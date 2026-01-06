// Netlify Function (Node 18+ CommonJS)
// Requires: npm install @supabase/supabase-js
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const MODERATION = process.env.MODERATION || 'moderated'; // 'moderated' or 'auto'

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };
  try {
    const body = JSON.parse(event.body || '{}');
    const text = (body.text || '').trim();
    const honeypot = (body.website || '').trim();
    if (honeypot) return { statusCode: 400, body: JSON.stringify({ message: 'Spam detected' }) };
    if (!text || text.length < 5) return { statusCode: 400, body: JSON.stringify({ message: 'Texto demasiado corto' }) };
    if (text.length > 10000) return { statusCode: 400, body: JSON.stringify({ message: 'Texto demasiado largo' }) };

    const published = MODERATION === 'auto';

    const { data, error } = await supabase
      .from('posts')
      .insert([{ type: 'story', text, published }])
      .select()
      .single();

    if (error) throw error;

    return {
      statusCode: 201,
      body: JSON.stringify({ message: published ? 'Publicación enviada y publicada.' : 'Publicación enviada y está en revisión.', published }),
    };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ message: 'Error en el servidor' }) };
  }
};
