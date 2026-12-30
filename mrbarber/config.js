/* ============================================================
   CONFIG: aquí se cambia todo lo del negocio (sin tocar lo demás)
   ============================================================ */

const NEGOCIO = {
  nombre: 'Mr Barber',
  giro: 'Barbería y estética',
  ciudad: 'Tapachula',

  /* WhatsApp donde llegan las citas y pedidos: código de país + número, sin + ni espacios */
  whatsapp: '529622581947',
  telefono: '962 258 1947',
  direccion: 'Décima Avenida Sur #137, Col. Hortalizas Japonesas, Tapachula (detrás de Bodega Aurrerá)',
  mapa: 'https://www.google.com/maps/search/?api=1&query=' +
        encodeURIComponent('Décima Avenida Sur 137, Hortalizas Japonesas, Tapachula, Chiapas'),

  /* Horario (hora en formato 24 h). paso = cada cuántos minutos se ofrece una cita */
  horario: { abre: 10, cierra: 21, paso: 30 },

  /* Tarjeta de fidelidad: meta = visita en la que el servicio es gratis */
  fidelidad: { meta: 10, premio: 'Corte clásico gratis' },

  /* PIN del personal para poner sellos y canjear premios */
  pin: '1234',

  /* true = muestra el aviso "vista de ejemplo" y el PIN de prueba. Poner false al entregar */
  demo: true,

  /* Link final de la página (para la vista previa al compartir) */
  urlPagina: 'https://menu-tap.github.io/mrbarber/'
};

/* Servicios y precios. desde:true muestra "desde $X" */
const SERVICIOS = [
  { grupo: 'Caballero', items: [
    { id: 'corte-clasico',  nombre: 'Corte clásico',          precio: 120 },
    { id: 'corte-moderno',  nombre: 'Corte moderno y fade',   precio: 150 },
    { id: 'barba',          nombre: 'Barba',                  precio: 90,  nota: 'Perfilado y toalla caliente' },
    { id: 'corte-barba',    nombre: 'Corte y barba',          precio: 210 },
    { id: 'facial',         nombre: 'Limpieza facial',        precio: 150 },
    { id: 'tinte-hombre',   nombre: 'Tinte y diseño de color', precio: 400, desde: true }
  ]},
  { grupo: 'Dama', items: [
    { id: 'corte-dama',     nombre: 'Corte',                  precio: 250 },
    { id: 'tinte-dama',     nombre: 'Tinte',                  precio: 600,  desde: true },
    { id: 'balayage',       nombre: 'Balayage',               precio: 1500, desde: true, nota: 'El precio depende del largo' },
    { id: 'tratamiento',    nombre: 'Tratamiento capilar',    precio: 450,  desde: true },
    { id: 'permanente',     nombre: 'Rizos permanentes',      precio: 900,  desde: true },
    { id: 'alisado',        nombre: 'Alisado',                precio: 900,  desde: true }
  ]}
];

/* Productos (quitar todo el arreglo si no venden: la pestaña Tienda se oculta sola).
   icono: 'tarro' | 'frasco' | 'tubo' */
const PRODUCTOS = [
  { id: 'pomada',   nombre: 'Pomada mate',              desc: 'Fijación fuerte, acabado natural',  precio: 140, icono: 'tarro' },
  { id: 'cera',     nombre: 'Cera de fijación',         desc: 'Brillo ligero, para peinados definidos', precio: 130, icono: 'tarro' },
  { id: 'aceite',   nombre: 'Aceite para barba',        desc: 'Suaviza y da brillo',               precio: 160, icono: 'frasco' },
  { id: 'shampoo',  nombre: 'Shampoo hidratante',       desc: 'Uso diario, 500 ml',                precio: 180, icono: 'tubo' },
  { id: 'mascarilla', nombre: 'Mascarilla de tratamiento', desc: 'Para cabello teñido o maltratado', precio: 220, icono: 'tarro' },
  { id: 'fijador',  nombre: 'Spray fijador',            desc: 'Fijación media, secado rápido',     precio: 120, icono: 'frasco' }
];
