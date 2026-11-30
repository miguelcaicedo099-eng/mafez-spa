/* ==========================================================================
   MAFEZ SpA — Interactividad, Simuladores Financieros y Formulario Ejecutivo
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const clpFormatter = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  });

  const ufFormatter = new Intl.NumberFormat('es-CL', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });

  /* ------------------------------------------------------------------------
     1. Menú de Navegación Móvil
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('navToggle');
  const primaryNav = document.getElementById('primaryNav');

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        primaryNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        primaryNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Ciclo Mensual Mafez (Tabs Metodología)
     ------------------------------------------------------------------------ */
  const cycleStepsData = [
    {
      window: 'HITO 01 · DÍAS 01 AL 05 DEL MES',
      title: 'Consolidación de remuneraciones, Previred y LRE',
      body: 'Emitimos liquidaciones del cierre anterior, validamos variaciones de asistencia, comisiones o licencias médicas, cargamos la nómina en Previred con holgura antes del vencimiento legal del día 13 y presentamos el Libro de Remuneraciones Electrónico.',
      deliverable: 'Nómina aprobada, comprobante LRE Dirección del Trabajo y cupón Previred listo para pago bancario.',
      benefit: 'Cero multas previsionales y contabilización exacta del costo empresa por centro de costo.'
    },
    {
      window: 'HITO 02 · DÍAS 06 AL 12 DEL MES',
      title: 'Conciliación bancaria multicuentas y registro contable',
      body: 'Cruzamos cartolas bancarias con el Registro de Compras y Ventas del SII, identificamos facturas pendientes de cobro o pago, contabilizamos gastos internacionales e importaciones y depuramos partidas abiertas.',
      deliverable: 'Cartolas conciliadas al 100% y reporte de documentos u observaciones pendientes.',
      benefit: 'Saldos contables fieles a la realidad de su banco, evitando descuadres acumulados a fin de año.'
    },
    {
      window: 'HITO 03 · DÍAS 13 AL 17 DEL MES',
      title: 'Pre-cierre tributario de IVA y proyección F29',
      body: 'Auditamos el crédito fiscal aprovechable, retenciones de boletas de honorarios, PPM e impuestos específicos. Le enviamos una pre-liquidación del Formulario 29 días antes del vencimiento del día 20.',
      deliverable: 'Resumen ejecutivo de F29 pre-aprobado por gerencia antes de su declaración definitiva en SII.',
      benefit: 'Planificación tranquila de tesorería sin sorpresas de última hora el día de vencimiento.'
    },
    {
      window: 'HITO 04 · DÍAS 22 AL 28 DEL MES',
      title: 'Estados financieros ejecutivos y comité de flujo de caja',
      body: 'Emitimos el Estado de Resultados operativo del período, analizamos márgenes reales frente al presupuesto y actualizamos la proyección móvil de flujo de caja para apoyar decisiones comerciales y de inversión.',
      deliverable: 'Reporte financiero ejecutivo, indicadores KPI y minuta de recomendaciones estratégicas.',
      benefit: 'Visibilidad clara para socios y directorio sobre rentabilidad real y capacidad de reinversión.'
    }
  ];

  const cycleTabs = document.querySelectorAll('.cycle-tab');
  const cycleDetailPanel = document.getElementById('cycleDetailPanel');
  const cycleWindow = document.getElementById('cycleWindow');
  const cycleTitle = document.getElementById('cycleTitle');
  const cycleBody = document.getElementById('cycleBody');
  const cycleDeliverable = document.getElementById('cycleDeliverable');
  const cycleBenefit = document.getElementById('cycleBenefit');

  cycleTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.step) || 0;
      const step = cycleStepsData[idx];
      if (!step) return;

      cycleTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });

      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      if (cycleDetailPanel) {
        cycleDetailPanel.setAttribute('aria-labelledby', tab.id);
      }
      cycleWindow.textContent = step.window;
      cycleTitle.textContent = step.title;
      cycleBody.textContent = step.body;
      cycleDeliverable.textContent = step.deliverable;
      cycleBenefit.textContent = step.benefit;
    });
  });

  /* ------------------------------------------------------------------------
     3. Selector de Herramientas (Cotizador UF vs Calculadora F29)
     ------------------------------------------------------------------------ */
  const toolButtons = document.querySelectorAll('.tool-switcher__btn');
  const toolCotizador = document.getElementById('toolCotizador');
  const toolF29 = document.getElementById('toolF29');

  toolButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTool = btn.dataset.tool;

      toolButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      if (targetTool === 'f29') {
        toolCotizador.hidden = true;
        toolF29.hidden = false;
      } else {
        toolF29.hidden = true;
        toolCotizador.hidden = false;
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Cotizador Interactivo en UF
     ------------------------------------------------------------------------ */
  let currentStage = 'pyme';
  const stageButtons = document.querySelectorAll('.seg-btn');
  const docsRange = document.getElementById('docsRange');
  const docsOutput = document.getElementById('docsOutput');
  const workersRange = document.getElementById('workersRange');
  const workersOutput = document.getElementById('workersOutput');
  const cfoToggle = document.getElementById('cfoToggle');
  const ufValueInput = document.getElementById('ufValueInput');

  const simPlanName = document.getElementById('simPlanName');
  const simPlanSummary = document.getElementById('simPlanSummary');
  const simUfTotal = document.getElementById('simUfTotal');
  const simClpEquivalent = document.getElementById('simClpEquivalent');
  const simBaseUf = document.getElementById('simBaseUf');
  const simPayrollUf = document.getElementById('simPayrollUf');
  const simCfoUf = document.getElementById('simCfoUf');
  const simDeliverablesList = document.getElementById('simDeliverablesList');
  const applySimulatorBtn = document.getElementById('applySimulatorBtn');

  let latestSimSnapshot = null;

  function calculateAdvisoryQuote() {
    const docs = Number(docsRange.value) || 10;
    const workers = Number(workersRange.value) || 0;
    const includeCfo = Boolean(cfoToggle.checked);
    const ufClp = Math.max(25000, Number(ufValueInput.value) || 38450);

    docsOutput.textContent = docs >= 300 ? '300+ docs / mes' : `${docs} docs / mes`;
    workersOutput.textContent =
      workers === 0
        ? 'Sin nómina'
        : workers === 1
          ? '1 trabajador'
          : workers >= 35
            ? '35+ trabajadores'
            : `${workers} trabajadores`;

    // Honorario base contable y tributario según etapa y volumen documental
    let baseStageUf = 2.5;
    if (currentStage === 'pyme') baseStageUf = 3.8;
    if (currentStage === 'consolidada') baseStageUf = 6.0;

    let extraDocsUf = 0;
    if (docs > 25) {
      extraDocsUf = ((docs - 25) / 25) * 0.45;
    }
    const baseAccountingUf = Math.round((baseStageUf + extraDocsUf) * 10) / 10;

    // Módulo laboral
    let payrollUf = 0;
    if (workers > 0) {
      const firstTier = Math.min(workers, 10) * 0.3;
      const secondTier = Math.max(0, workers - 10) * 0.22;
      payrollUf = Math.round((firstTier + secondTier) * 10) / 10;
    }

    // Módulo CFO Externo
    const cfoUf = includeCfo ? (currentStage === 'consolidada' ? 4.2 : 4.5) : 0;

    const totalUf = Math.round((baseAccountingUf + payrollUf + cfoUf) * 10) / 10;
    const totalClp = Math.round(totalUf * ufClp);

    // Determinar plan sugerido
    let planTitle = 'Plan Gestión Corporativa';
    let planDesc =
      'Ideal para SpA y PyMEs con operación comercial activa que requieren control contable, tributario y laboral.';
    let selectOptionValue = 'Plan Gestión Corporativa (Desde 5,0 UF/mes)';
    let deliverables = [
      'Pre-cierre de IVA (F29) el día 15 y conciliación bancaria mensual',
      'Contabilidad bajo estándar IFRS PyME y balance por centro de costo',
      workers > 0
        ? `Liquidaciones mensuales, Previred y LRE para ${workers} colaborador(es)`
        : 'Monitoreo societario sin costo fijo de nómina laboral'
    ];

    if (includeCfo || currentStage === 'consolidada' || totalUf >= 9.5) {
      planTitle = 'Plan Dirección Financiera CFO';
      planDesc =
        'Contabilidad integral más gerencia financiera externa con control de flujo de caja y comité ejecutivo mensual.';
      selectOptionValue = 'Plan Dirección Financiera CFO (Desde 10,5 UF/mes)';
      deliverables = [
        'Flujo de caja móvil proyectado a 13 semanas y control presupuestario',
        'Comité ejecutivo mensual con Felipe Rivas Poblete, Socio Director',
        'Planificación tributaria societaria, carpetas bancarias y LRE completo'
      ];
    } else if (currentStage === 'inicio' && docs <= 40 && workers <= 2) {
      planTitle = 'Plan Esencial SpA';
      planDesc =
        'Diseñado para sociedades recientes o servicios profesionales que buscan cumplimiento riguroso desde el inicio.';
      selectOptionValue = 'Plan Esencial SpA (Desde 2,5 UF/mes)';
      deliverables = [
        'Declaración mensual F29 con aviso anticipado el día 15',
        'Contabilidad régimen Pro PyME (14 D3 / 14 D8) y libros SII al día',
        'Soporte ejecutivo directo para consultas tributarias y laborales'
      ];
    }

    simPlanName.textContent = planTitle;
    simPlanSummary.textContent = planDesc;
    simUfTotal.textContent = ufFormatter.format(totalUf);
    simClpEquivalent.textContent = `Equivalente aprox.: ${clpFormatter.format(totalClp)} CLP + IVA`;
    simBaseUf.textContent = `${ufFormatter.format(baseAccountingUf)} UF`;
    simPayrollUf.textContent = payrollUf > 0 ? `${ufFormatter.format(payrollUf)} UF` : '0,0 UF';
    simCfoUf.textContent = cfoUf > 0 ? `${ufFormatter.format(cfoUf)} UF` : 'No incluido';

    simDeliverablesList.innerHTML = '';
    deliverables.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      simDeliverablesList.appendChild(li);
    });

    const stageLabelMap = {
      inicio: 'Inicio / Nueva SpA',
      pyme: 'PyME en Crecimiento',
      consolidada: 'Empresa Consolidada'
    };

    latestSimSnapshot = {
      planTitle,
      selectOptionValue,
      totalUf: ufFormatter.format(totalUf),
      totalClp: clpFormatter.format(totalClp),
      stageLabel: stageLabelMap[currentStage],
      docs,
      workers,
      includeCfo
    };
  }

  stageButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentStage = btn.dataset.stage || 'pyme';
      stageButtons.forEach((b) => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-checked', 'true');
      calculateAdvisoryQuote();
    });
  });

  [docsRange, workersRange, cfoToggle, ufValueInput].forEach((inputEl) => {
    if (inputEl) {
      inputEl.addEventListener('input', calculateAdvisoryQuote);
      inputEl.addEventListener('change', calculateAdvisoryQuote);
    }
  });

  calculateAdvisoryQuote();

  /* ------------------------------------------------------------------------
     5. Calculadora Ejecutiva F29 & Liquidez
     ------------------------------------------------------------------------ */
  const f29Sales = document.getElementById('f29Sales');
  const f29Purchases = document.getElementById('f29Purchases');
  const f29Honorarios = document.getElementById('f29Honorarios');
  const f29PpmRate = document.getElementById('f29PpmRate');

  const f29TotalPay = document.getElementById('f29TotalPay');
  const f29TaxStatus = document.getElementById('f29TaxStatus');
  const f29Debit = document.getElementById('f29Debit');
  const f29Credit = document.getElementById('f29Credit');
  const f29NetVat = document.getElementById('f29NetVat');
  const f29PpmAmount = document.getElementById('f29PpmAmount');
  const f29Retention = document.getElementById('f29Retention');
  const f29CashRemaining = document.getElementById('f29CashRemaining');

  function calculateF29Projection() {
    const sales = Math.max(0, Number(f29Sales.value) || 0);
    const purchases = Math.max(0, Number(f29Purchases.value) || 0);
    const honorarios = Math.max(0, Number(f29Honorarios.value) || 0);
    const ppmRate = Math.max(0, Number(f29PpmRate.value) || 0);

    const debit = Math.round(sales * 0.19);
    const credit = Math.round(purchases * 0.19);
    const vatBalance = debit - credit;
    const payableVat = Math.max(0, vatBalance);
    const ppm = Math.round(sales * (ppmRate / 100));
    const retention = Math.round(honorarios * 0.1525); // Tasa legal retención boletas honorarios 2026

    const totalF29 = payableVat + ppm + retention;

    // Flujo bruto cobrado (ventas + IVA) menos pagos a proveedores (compras + IVA), honorarios y F29
    const grossInflow = sales + debit;
    const supplierOutflow = purchases + credit;
    const netHonorariosPaidToProfessionals = honorarios - retention;
    const cashRemaining = grossInflow - supplierOutflow - netHonorariosPaidToProfessionals - totalF29;

    f29TotalPay.textContent = clpFormatter.format(totalF29);
    f29Debit.textContent = clpFormatter.format(debit);
    f29Credit.textContent = `-${clpFormatter.format(credit)}`;

    if (vatBalance >= 0) {
      f29NetVat.textContent = clpFormatter.format(vatBalance);
      f29TaxStatus.textContent = 'Total estimado a enterar en SII hasta el día 20';
    } else {
      f29NetVat.textContent = `Remanente a favor (${clpFormatter.format(Math.abs(vatBalance))})`;
      f29TaxStatus.textContent = 'Sin pago de IVA este mes (solo PPM y retenciones)';
    }

    f29PpmAmount.textContent = clpFormatter.format(ppm);
    f29Retention.textContent = clpFormatter.format(retention);
    f29CashRemaining.textContent = clpFormatter.format(cashRemaining);
  }

  [f29Sales, f29Purchases, f29Honorarios, f29PpmRate].forEach((el) => {
    if (el) {
      el.addEventListener('input', calculateF29Projection);
      el.addEventListener('change', calculateF29Projection);
    }
  });

  calculateF29Projection();

  /* ------------------------------------------------------------------------
     6. Conexión entre Simulador / Planes y Formulario de Diagnóstico
     ------------------------------------------------------------------------ */
  const serviceInterest = document.getElementById('serviceInterest');
  const clientMessage = document.getElementById('clientMessage');
  const clientName = document.getElementById('clientName');
  const prefillNotice = document.getElementById('prefillNotice');
  const prefillNoticeText = document.getElementById('prefillNoticeText');
  const clearPrefillBtn = document.getElementById('clearPrefillBtn');
  const contactSection = document.getElementById('contacto');

  function scrollToFormWithSelection(optionValue, badgeMessage, messageBody) {
    if (serviceInterest && optionValue) {
      serviceInterest.value = optionValue;
    }
    if (messageBody && clientMessage) {
      clientMessage.value = messageBody;
    }
    if (prefillNotice && prefillNoticeText) {
      prefillNoticeText.textContent = badgeMessage;
      prefillNotice.hidden = false;
    }
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => {
      if (clientName) clientName.focus({ preventScroll: true });
    }, 550);
  }

  if (applySimulatorBtn) {
    applySimulatorBtn.addEventListener('click', () => {
      if (!latestSimSnapshot) return;
      const summaryMsg =
        `Estimación simulada: ${latestSimSnapshot.planTitle} (~${latestSimSnapshot.totalUf} UF/mes + IVA). ` +
        `Etapa: ${latestSimSnapshot.stageLabel} | Documentos: ${latestSimSnapshot.docs}/mes | ` +
        `Nómina: ${latestSimSnapshot.workers} trabajador(es)` +
        (latestSimSnapshot.includeCfo ? ' | Incluye módulo CFO Externo.' : '.');

      scrollToFormWithSelection(
        latestSimSnapshot.selectOptionValue,
        `Simulación cargada: ${latestSimSnapshot.planTitle} (${latestSimSnapshot.totalUf} UF/mes)`,
        summaryMsg
      );
    });
  }

  document.querySelectorAll('.js-select-plan').forEach((btn) => {
    btn.addEventListener('click', () => {
      const selectedPlan = btn.dataset.plan || 'Diagnóstico Integral Contable y Financiero';
      scrollToFormWithSelection(
        selectedPlan,
        `Plan seleccionado: ${selectedPlan}`,
        clientMessage.value
      );
    });
  });

  if (clearPrefillBtn) {
    clearPrefillBtn.addEventListener('click', () => {
      prefillNotice.hidden = true;
      serviceInterest.value = 'Diagnóstico Integral Contable y Financiero';
      clientMessage.value = '';
    });
  }

  /* ------------------------------------------------------------------------
     7. Validación y Envío Ejecutivo del Formulario
     ------------------------------------------------------------------------ */
  const diagnosticForm = document.getElementById('diagnosticForm');
  const formError = document.getElementById('formError');
  const formSuccess = document.getElementById('formSuccess');
  const confirmName = document.getElementById('confirmName');
  const confirmCompany = document.getElementById('confirmCompany');
  const confirmSummary = document.getElementById('confirmSummary');
  const mailtoActionBtn = document.getElementById('mailtoActionBtn');
  const whatsappActionBtn = document.getElementById('whatsappActionBtn');
  const resetFormBtn = document.getElementById('resetFormBtn');

  if (diagnosticForm) {
    diagnosticForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formError.hidden = true;

      const nameVal = document.getElementById('clientName').value.trim();
      const companyVal = document.getElementById('companyName').value.trim();
      const emailVal = document.getElementById('clientEmail').value.trim();
      const phoneVal = document.getElementById('clientPhone').value.trim();
      const planVal = serviceInterest.value;
      const notesVal = clientMessage.value.trim() || 'Solicitud de reunión de diagnóstico inicial.';

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!nameVal || !companyVal || !emailVal || !phoneVal) {
        formError.textContent = 'Por favor complete su nombre, razón social, correo corporativo y teléfono.';
        formError.hidden = false;
        return;
      }

      if (!emailRegex.test(emailVal)) {
        formError.textContent = 'Por favor ingrese una dirección de correo electrónico válida.';
        formError.hidden = false;
        return;
      }

      const folio = `MFZ-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
      const summaryBlock = [
        `FOLIO ATENCIÓN : ${folio}`,
        `FIRMA ASESORA  : Mafez SpA · RUT 78.027.157-4`,
        `SOCIO DIRECTOR : Felipe Rivas Poblete`,
        `EMPRESA CLIENTE: ${companyVal}`,
        `CONTACTO       : ${nameVal}`,
        `CORREO / TEL   : ${emailVal} · ${phoneVal}`,
        `INTERÉS        : ${planVal}`,
        `DETALLE        : ${notesVal}`
      ].join('\n');

      confirmName.textContent = nameVal.split(' ')[0];
      confirmCompany.textContent = companyVal;
      confirmSummary.textContent = summaryBlock;

      const subject = encodeURIComponent(`Diagnóstico Mafez SpA — ${companyVal} (${folio})`);
      const body = encodeURIComponent(
        `Estimado Felipe Rivas Poblete (Mafez SpA),\n\nSolicito coordinar un diagnóstico inicial con los siguientes datos:\n\n${summaryBlock}\n\nSaludos cordiales,\n${nameVal}`
      );
      mailtoActionBtn.href = `mailto:frivas@mafez.cl?subject=${subject}&body=${body}`;

      const waText = encodeURIComponent(
        `Hola Felipe Rivas (Mafez SpA), solicito agendar diagnóstico inicial:\n*Empresa:* ${companyVal}\n*Contacto:* ${nameVal}\n*Interés:* ${planVal}\n*Folio:* ${folio}`
      );
      whatsappActionBtn.href = `https://wa.me/56939460601?text=${waText}`;

      diagnosticForm.hidden = true;
      formSuccess.hidden = false;

      // Respaldo automático en Supabase vía endpoint serverless (/api/diagnostico)
      const statusBadge = formSuccess.querySelector('.form-success__badge');
      fetch('/api/diagnostico', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          folio,
          empresa: companyVal,
          contacto: nameVal,
          correo: emailVal,
          telefono: phoneVal,
          plan_interes: planVal,
          detalle: notesVal
        })
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data && data.stored && statusBadge) {
            statusBadge.textContent = 'SOLICITUD GUARDADA EN NUBE · MAFEZ SpA';
          }
        })
        .catch(() => {
          // Si está sin conexión, mantiene respaldo directo por Correo y WhatsApp
        });
    });
  }

  if (resetFormBtn) {
    resetFormBtn.addEventListener('click', () => {
      diagnosticForm.reset();
      prefillNotice.hidden = true;
      formSuccess.hidden = true;
      diagnosticForm.hidden = false;
    });
  }
});
