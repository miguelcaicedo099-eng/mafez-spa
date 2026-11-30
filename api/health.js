/**
 * Mafez Spa — Endpoint de monitoreo y estado del servicio (/api/health)
 * Ejecutado automáticamente por Vercel Cron para verificar disponibilidad de Supabase.
 * No expone datos de clientes ni credenciales.
 */

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        service: 'mafez-spa',
        database: 'not_configured',
        checkedAt: new Date().toISOString()
      })
    );
    return;
  }

  try {
    const endpoint = `${supabaseUrl.replace(/\/+$/, '')}/rest/v1/solicitudes_diagnostico?select=id&limit=1`;
    const sbRes = await fetch(endpoint, {
      method: 'HEAD',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`
      }
    });

    res.statusCode = sbRes.ok ? 200 : 503;
    res.end(
      JSON.stringify({
        ok: sbRes.ok,
        service: 'mafez-spa',
        database: sbRes.ok ? 'active' : `status_${sbRes.status}`,
        checkedAt: new Date().toISOString()
      })
    );
  } catch (err) {
    console.error('Error en /api/health:', err);
    res.statusCode = 503;
    res.end(
      JSON.stringify({
        ok: false,
        service: 'mafez-spa',
        database: 'unreachable',
        checkedAt: new Date().toISOString()
      })
    );
  }
};
