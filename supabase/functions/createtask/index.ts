import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

serve(async (req) => {
  try {
    const { application_id, task_type, due_at } = await req.json();

    if (!['call', 'email', 'review'].includes(task_type)) {
      return new Response(JSON.stringify({ error: 'Invalid task_type' }), { status: 400 });
    }

    if (new Date(due_at) <= new Date()) {
      return new Response(JSON.stringify({ error: 'due_at must be in the future' }), { status: 400 });
    }

    const { data, error } = await supabase.from('tasks').insert([{
      application_id,
      type: task_type,
      due_at,
      tenant_id: 'your-tenant-id' // replace or handle dynamically from JWT
    }]);

    if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });

    return new Response(JSON.stringify({ success: true, task_id: data[0].id }));
  } catch {
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500 });
  }
});
