// Public endpoint to retrieve published posts.
// Query params: limit, offset
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY; // optional: use anon key for read-only access

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY || '');

exports.handler = async (event) => {
  try {
    const q = event.queryStringParameters || {};
    const limit = Math.min(parseInt(q.limit || '10', 10), 100);
    const offset = Math.max(parseInt(q.offset || '0', 10), 0);

    const { data, error } = await supabase
      .from('posts')
      .select('id, type, text, created_at')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return {
      statusCode: 200,
      body: JSON.stringify({ data }),
      headers: { 'Content-Type': 'application/json' },
    };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ message: 'Error en el servidor' }) };
  }
};
