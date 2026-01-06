// Admin endpoint: list pending posts (requires x-admin-key header)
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

  try {
    const { data, error } = await supabase
      .from('posts')
      .select('id, type, text, created_at')
      .eq('published', false)
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) throw error;
    return { statusCode: 200, body: JSON.stringify({ data }) };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ message: 'Error en el servidor' }) };
  }
};
