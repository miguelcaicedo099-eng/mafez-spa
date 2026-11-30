/**
 * Mafez Spa — Vercel Serverless Function (/api/diagnostico)
 * Registra solicitudes de diagnóstico directamente en Supabase (PostgreSQL REST API).
 */

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Método no permitido' }));
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { folio, empresa, contacto, correo, telefono, plan_interes, detalle } = body;

    if (!folio || !empresa || !contacto || !correo || !telefono) {
      res.statusCode = 400;
      res.end(JSON.stringify({ ok: false, error: 'Faltan campos obligatorios' }));
      return;
    }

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
          stored: false,
          folio,
          mode: 'sin_variables_supabase'
        })
      );
      return;
    }

    const endpoint = `${supabaseUrl.replace(/\/+$/, '')}/rest/v1/solicitudes_diagnostico`;

    const sbResponse = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({
        folio: String(folio).slice(0, 40),
        empresa: String(empresa).slice(0, 180),
        contacto: String(contacto).slice(0, 140),
        correo: String(correo).slice(0, 160),
        telefono: String(telefono).slice(0, 60),
        plan_interes: String(plan_interes || 'Diagnóstico Integral Contable y Financiero').slice(0, 180),
        detalle: String(detalle || '').slice(0, 2000),
        origen: 'web-mafez-spa'
      })
    });

    if (!sbResponse.ok) {
      const errText = await sbResponse.text();
      console.error('Supabase insert error:', sbResponse.status, errText);
      res.statusCode = 200;
      res.end(
        JSON.stringify({
          ok: true,
          stored: false,
          folio,
          warning: 'Solicitud generada; pendiente sincronización de tabla en Supabase.'
        })
      );
      return;
    }

    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, stored: true, folio }));
  } catch (err) {
    console.error('Error en /api/diagnostico:', err);
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, stored: false }));
  }
};

