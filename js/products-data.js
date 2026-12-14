/**
 * synBios Products Catalog Data & Mega-Menu Taxonomy
 * Source: plantilla_productos_por_especie_synbios.csv
 * Each item represents one product-species page (1 row = 1 page).
 */

window.SYNBIOS_CATALOG = (function () {
  const AMAX_PDFS = [
    {
      label: 'Hoja de Producto',
      file: 'Assets/Productos/PDF/A-MAX%20Ultra/AMAX_Ultra_HP.pdf',
      filename: 'AMAX_Ultra_HP.pdf',
    },
    {
      label: 'Hoja de Seguridad',
      file: 'Assets/Productos/PDF/A-MAX%20Ultra/A-Max-Ultra-HS.pdf',
      filename: 'A-Max-Ultra-HS.pdf',
    },
    {
      label: 'Hoja Técnica',
      file: 'Assets/Productos/PDF/A-MAX%20Ultra/A-Max-Ultra-HT.pdf',
      filename: 'A-Max-Ultra-HT.pdf',
    },
  ];

  const AMAX_COMMON = {
    producto: 'A-MAX Ultra',
    tipo_producto: 'Prebióticos',
    fabricante: 'Arm & Hammer',
    logo_producto: 'Assets/Productos/Logos%20productos/a-max-logo.png',
    logo_fabricante: 'Assets/Productos/Logos%20fabricantes/Arm%20%26%20hammer%20logo.png',
    documentos: AMAX_PDFS,
    presentaciones: 'Saco de 25 kg',
  };

  // Master lists for 3-column Mega-Menu Column 1 ordering
  const MENU_MASTER = {
    especies: [
      'Aves',
      'Borregos y Cabras',
      'Caballos',
      'Cerdos',
      'Conejos',
      'Forrajes',
      'Ganado de carne',
      'Ganado de leche',
      'Mascotas',
    ],
    tipos_producto: [
      'Desafíos',
      'Extractos Vegetales',
      'Forrajes',
      'Minerales Traza',
      'Nutrientes',
      'Prebióticos',
      'Probióticos',
    ],
    fabricantes: [
      'Arm & Hammer',
      'Berg-Schmidt',
      'Chemlock Nutrition',
      'Dohrmann',
      'DPI Global',
      'EW Nutrition',
      'Novonesis',
      'Passion AG',
      'Phodé',
      'Vetagro',
      'Zinpro',
    ],
  };

  const products = [
    {
      ...AMAX_COMMON,
      id_slug: 'a-max-ultra-aves',
      especie_pagina: 'Aves',
      subespecies: ['Todas las aves', 'Pavos'],
      banner_especie: 'Assets/Productos/Banner%20especies/banner_aves.jpg',
      banner_fallback: 'Assets/Home/banner_aves.png',
      banner_tone: 'light',
      descripcion_banner: 'Mejor digestibilidad',
      descripcion_lead: 'A-Max Ultra',
      descripcion_resto:
        ' es un prebiótico ultra-concentrado fabricado a base de cultivo de levadura que mejora la digestibilidad de nutrientes en aves.',
      unidad_dosificacion: 'kg/ton',
      uso_dosificacion: [
        { especie: 'Pollo de engorda', dosis: '0.75' },
        { especie: 'Ponedoras', dosis: '0.75' },
        { especie: 'Pavos', dosis: '0.75' },
      ],
    },
    {
      ...AMAX_COMMON,
      id_slug: 'a-max-ultra-borregos',
      grupo_especie: 'Borregos y Cabras',
      especie_pagina: 'Borregos',
      subespecies: ['Borregos'],
      banner_especie: 'Assets/Productos/Banner%20especies/banner_borregos.jpg',
      banner_fallback: '',
      banner_tone: 'dark',
      descripcion_banner: 'Digestibilidad de fibra y consumo de materia seca',
      descripcion_lead: 'A-Max Ultra',
      descripcion_resto:
        ' es un prebiótico ultra-concentrado fabricado a base de cultivo de levadura que favorece el crecimiento de las bacterias celulolíticas del rumen y mejora el consumo de alimento en borregos.',
      unidad_dosificacion: 'g/c/d',
      uso_dosificacion: [{ especie: 'Borregos', dosis: '4 g/c/d' }],
    },
    {
      ...AMAX_COMMON,
      id_slug: 'a-max-ultra-cabras',
      grupo_especie: 'Borregos y Cabras',
      especie_pagina: 'Cabras',
      subespecies: ['Cabras'],
      banner_especie: 'Assets/Productos/Banner%20especies/banner_cabras.jpg',
      banner_fallback: '',
      banner_tone: 'dark',
      descripcion_banner: 'Digestibilidad de fibra y consumo de materia seca',
      descripcion_lead: 'A-Max Ultra',
      descripcion_resto:
        ' es un prebiótico ultra-concentrado fabricado a base de cultivo de levadura que favorece el crecimiento de las bacterias celulolíticas del rumen y mejora el consumo de alimento en cabras.',
      unidad_dosificacion: 'g/c/d',
      uso_dosificacion: [{ especie: 'Cabras', dosis: '4 g/c/d' }],
    },
    {
      ...AMAX_COMMON,
      id_slug: 'a-max-ultra-caballos',
      especie_pagina: 'Caballos',
      subespecies: ['Todos los caballos', 'Potros', 'Mantenimiento'],
      banner_especie: 'Assets/Productos/Banner%20especies/banner_caballos.jpg',
      banner_fallback: '',
      banner_tone: 'dark',
      descripcion_banner: 'Mejor digestibilidad',
      descripcion_lead: 'A-Max Ultra',
      descripcion_resto:
        ' es un prebiótico ultra-concentrado fabricado a base de cultivo de levadura que impulsa el desempeño y mejora la eficiencia alimenticia en caballos.',
      unidad_dosificacion: 'g/c/d',
      uso_dosificacion: [
        { especie: 'Potros', dosis: '14 g/c/d' },
        { especie: 'Mantenimiento', dosis: '7 g/c/d' },
      ],
    },
    {
      ...AMAX_COMMON,
      id_slug: 'a-max-ultra-cerdos',
      especie_pagina: 'Cerdos',
      subespecies: ['Todos los cerdos'],
      banner_especie: 'Assets/Productos/Banner%20especies/banner_cerdos.jpg',
      banner_fallback: 'Assets/Home/banner_cerdos.png',
      banner_tone: 'light',
      descripcion_banner: 'Mejor digestibilidad',
      descripcion_lead: 'A-Max Ultra',
      descripcion_resto:
        ' es un prebiótico ultra-concentrado fabricado a base de cultivo de levadura que mejora la digestibilidad de nutrientes en cerdos.',
      unidad_dosificacion: 'kg/ton',
      uso_dosificacion: [
        { especie: 'Gestación / lactación', dosis: '1.25' },
        { especie: 'Lechones en maternidad', dosis: '2.50' },
        { especie: 'Crecimiento / finalización', dosis: '1.25' },
      ],
    },
    {
      ...AMAX_COMMON,
      id_slug: 'a-max-ultra-conejos',
      especie_pagina: 'Conejos',
      subespecies: ['Todos los conejos'],
      banner_especie: 'Assets/Productos/Banner%20especies/banner_conejos.jpg',
      banner_fallback: '',
      banner_tone: 'dark',
      descripcion_banner: 'Mejor digestibilidad',
      descripcion_lead: 'A-Max Ultra',
      descripcion_resto:
        ' es un prebiótico ultra-concentrado fabricado a base de cultivo de levadura que impulsa el desempeño y mejora la eficiencia alimenticia en conejos.',
      unidad_dosificacion: 'kg/ton',
      uso_dosificacion: [{ especie: 'Conejos', dosis: '2.00' }],
    },
    {
      ...AMAX_COMMON,
      id_slug: 'a-max-ultra-ganado-de-carne',
      especie_pagina: 'Ganado de carne',
      subespecies: ['Todo el ganado de carne'],
      banner_especie: 'Assets/Productos/Banner%20especies/banner_ganado-carne.jpg',
      banner_fallback: 'Assets/Home/banner_ganado-carne.png',
      banner_tone: 'light',
      descripcion_banner: 'Digestibilidad de fibra y consumo de materia seca',
      descripcion_lead: 'A-Max Ultra',
      descripcion_resto:
        ' es un prebiótico ultra-concentrado fabricado a base de cultivo de levadura que favorece el crecimiento de las bacterias celulolíticas del rumen y mejora el consumo de alimento en ganado de carne.',
      unidad_dosificacion: 'g/c/d',
      uso_dosificacion: [
        { especie: 'Becerros', dosis: '4 g/c/d' },
        { especie: 'En crecimiento', dosis: '7 g/c/d' },
        { especie: 'Vacas', dosis: '10 g/c/d' },
      ],
    },
    {
      ...AMAX_COMMON,
      id_slug: 'a-max-ultra-ganado-de-leche',
      especie_pagina: 'Ganado de leche',
      subespecies: ['Todo el ganado de leche'],
      banner_especie: 'Assets/Productos/Banner%20especies/banner_ganado-leche.jpg',
      banner_fallback: 'Assets/Home/banner_ganado-leche.png',
      banner_tone: 'dark',
      descripcion_banner: 'Digestibilidad de fibra y consumo de materia seca',
      descripcion_lead: 'A-Max Ultra',
      descripcion_resto:
        ' es un prebiótico ultra-concentrado fabricado a base de cultivo de levadura que favorece el crecimiento de las bacterias celulolíticas del rumen y mejora el consumo de alimento en ganado de leche.',
      unidad_dosificacion: 'g/c/d',
      uso_dosificacion: [
        { especie: 'Becerros', dosis: '4 g/c/d' },
        { especie: 'Vaquillas', dosis: '7 g/c/d' },
        { especie: 'Vacas secas antes de parto', dosis: '14 g/c/d' },
        { especie: 'Lactancia', dosis: '14 g/c/d' },
      ],
    },
    {
      ...AMAX_COMMON,
      id_slug: 'a-max-ultra-mascotas',
      especie_pagina: 'Mascotas',
      subespecies: ['Todas las mascotas'],
      banner_especie: 'Assets/Productos/Banner%20especies/banner_mascotas.jpg',
      banner_fallback: '',
      banner_tone: 'dark',
      descripcion_banner: 'Mejor digestibilidad',
      descripcion_lead: 'A-Max Ultra',
      descripcion_resto:
        ' es un prebiótico ultra-concentrado fabricado a base de cultivo de levadura que mejora la digestibilidad de nutrientes en mascotas.',
      unidad_dosificacion: 'kg/ton',
      uso_dosificacion: [{ especie: 'Mascotas', dosis: '5.00' }],
    },
  ];

  return {
    products,
    MENU_MASTER,
    getBySlug(slug) {
      return products.find((p) => p.id_slug === slug) || products[0];
    },
    getSiblingSpecies(productoName) {
      return products.filter((p) => p.producto === productoName);
    },
  };
})();
