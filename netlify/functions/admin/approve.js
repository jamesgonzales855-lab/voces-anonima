// Admin endpoint: approve a post by id (requires x-admin-key header)
// POST body: { id: <post id> }
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ADMIN_KEY = process.env.ADMIN_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

exports.handler = async (event) => {
  const adminKey = event.headers['x-admin-key'] || event.headers['X-Admin-Key'];
  if (!adminKey || adminKey !== ADMIN_KEY) return { statusCode: 401, body: JSON.stringify({ message: 'No autorizado' }) };

  if (event.httpMethod !== 'POST') return { statusCode: 405, body: JSON.stringify({ message: 'Method Not Allowed' }) };
  try {
    const body = JSON.parse(event.body || '{}');
    const id = body.id;
    if (!id) return { statusCode: 400, body: JSON.stringify({ message: 'Falta id' }) };

    const { data, error } = await supabase
      .from('posts')
      .update({ published: true })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return { statusCode: 200, body: JSON.stringify({ message: 'Aprobado', data }) };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ message: 'Error en el servidor' }) };
  }
};
