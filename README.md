# Mafez Spa — Asesorías Financieras Contables

Sitio web corporativo oficial de **Mafez Spa** (RUT `78.027.157-4`), liderada por su Socio Director **Felipe Rivas Poblete**.

## Características principales
- **Áreas de Práctica:** Contabilidad Corporativa (IFRS PyME), Estrategia Tributaria SII (14 A, 14 D3, 14 D8), Dirección Financiera / CFO Externo y Gestión Laboral (Previred + LRE).
- **Simulador Interactivo en UF y Calculadora F29:** Cotización dinámica de planes mensuales con conversión a CLP y proyección de flujo mensual de IVA/PPM/Retenciones.
- **Integración Serverless con Supabase (`/api/diagnostico`):** Almacena automáticamente las solicitudes de diagnóstico ejecutivo en PostgreSQL (Supabase) además de habilitar contacto inmediato vía correo (`frivas@mafez.cl`) y WhatsApp (`+569 3946 0601`).

## Despliegue 24/7 (GitHub + Vercel + Supabase)
1. **Supabase:** En el proyecto de Supabase, abrir **SQL Editor**, pegar el contenido de `supabase/schema.sql` y presionar **Run**.
2. **Vercel:** Importar este repositorio de GitHub en Vercel (`Framework Preset: Other`, sin comando de build).
3. **Conectar Supabase a Vercel:** En el proyecto de Vercel ir a **Storage -> Connect Store -> Supabase** (o definir `SUPABASE_URL` y `SUPABASE_ANON_KEY` en *Settings -> Environment Variables*) y hacer *Redeploy*.

## Desarrollo local
```bash
npm start
# Abre http://localhost:4173
```

