// Contenido de la sección Servicios.
// Cada servicio abre con una pregunta para que el cliente se identifique con el problema,
// explica la solución en una frase y muestra lo que resuelve, cada punto con su propia pantalla.
// Lenguaje para personas sin conocimientos técnicos: concreto, sin tecnicismos.

export interface Resuelve {
  titulo: string;
  texto: string;
}

export interface Servicio {
  id: string;
  nombre: string;
  /** Nombre formal para Google (schema.org) */
  formal: string;
  color: string;
  pregunta: string;
  problema: string;
  solucion: [string, string];
  idealPara: string[];
  resuelve: Resuelve[];
  pasos?: [string, string][];
  cierre: string;
  boton: string;
}

export const pasosGenerales: [string, string][] = [
  ['Diagnóstico', 'Platicamos contigo y conocemos cómo trabajas hoy.'],
  ['Propuesta', 'Te decimos por escrito qué haremos, en cuánto tiempo y cuánto cuesta.'],
  ['Construcción', 'Te mostramos avances cada semana para que opines y ajustemos.'],
  ['Entrega', 'Capacitamos a tu equipo y seguimos al pendiente después.']
];

export const servicios: Servicio[] = [
  {
    id: 'sistemas',
    nombre: 'Sistemas de gestión',
    formal: 'Sistemas de gestión a la medida',
    color: '#b45309',
    pregunta: '¿Cierras el día sin saber cuánto vendiste ni qué te falta?',
    problema: 'Las ventas están en una libreta, el inventario en tu memoria y te enteras de que algo se acabó cuando un cliente lo pide.',
    solucion: ['Un sistema hecho a la medida de tu negocio.', 'Ventas, inventario y clientes en un solo lugar, desde la computadora o el celular.'],
    idealPara: ['Tiendas', 'Cafeterías', 'Ferreterías', 'Distribuidoras'],
    resuelve: [
      { titulo: 'Sabes cuánto vendiste, al momento', texto: 'Cada venta se registra al cobrar. Ves el total del día y lo que más se vende, sin hacer cuentas.' },
      { titulo: 'El inventario se cuenta solo', texto: 'Lo que vendes se descuenta en automático. Se acabó contar anaquel por anaquel.' },
      { titulo: 'Te avisa antes de quedarte sin nada', texto: 'Cuando un producto llega al mínimo, recibes un aviso para pedirlo a tiempo.' },
      { titulo: 'Cada quien con su acceso', texto: 'Tus empleados cobran; los precios y los reportes solo los ves tú.' }
    ],
    cierre: 'Cuéntanos cómo llevas hoy tus ventas y te mostramos cómo quedaría tu sistema.',
    boton: 'Cotizar mi sistema'
  },
  {
    id: 'sitios',
    nombre: 'Sitios web',
    formal: 'Sitios web profesionales',
    color: '#15803d',
    pregunta: '¿Contestas todo el día “¿qué venden?” y “¿cuánto cuesta?”?',
    problema: 'Te buscan en Google y no apareces, o te escriben por WhatsApp para preguntar lo mismo una y otra vez.',
    solucion: ['Un sitio web que atiende por ti.', 'Con tu menú o catálogo, que aparece en Google y te manda los pedidos ya armados.'],
    idealPara: ['Restaurantes', 'Tiendas', 'Consultorios', 'Servicios'],
    resuelve: [
      { titulo: 'Te encuentran en Google', texto: 'Cuando alguien busca lo que vendes en tu ciudad, apareces tú, con horario y ubicación.' },
      { titulo: 'Tu menú, siempre al día', texto: 'Productos, precios y horarios en un solo lugar. Cambias un precio y se actualiza al instante.' },
      { titulo: 'El pedido te llega armado', texto: 'Tu cliente elige y te manda por WhatsApp el pedido completo con el total. Tú solo confirmas.' },
      { titulo: 'Se ve bien en cualquier pantalla', texto: 'La mayoría de tus clientes llega desde el celular; tu sitio se acomoda solo a cada pantalla.' }
    ],
    cierre: 'Mándanos tu menú o catálogo y te decimos cómo se vería tu sitio.',
    boton: 'Cotizar mi sitio'
  },
  {
    id: 'citas',
    nombre: 'Citas y reservas',
    formal: 'Citas y reservas en línea',
    color: '#c026d3',
    pregunta: '¿Pierdes citas porque se te olvidó anotarlas?',
    problema: 'Agendas por mensaje o en una libreta, se te enciman dos personas a la misma hora y hay clientes que simplemente no llegan.',
    solucion: ['Una agenda en línea donde tus clientes reservan solos.', 'Eligen el día y la hora desde su celular, y tú ves tu agenda siempre ordenada.'],
    idealPara: ['Consultorios', 'Estéticas', 'Barberías', 'Talleres'],
    resuelve: [
      { titulo: 'Tus clientes reservan a cualquier hora', texto: 'Ven los horarios libres y apartan el suyo, aunque tu negocio esté cerrado.' },
      { titulo: 'Se acabaron las citas encimadas', texto: 'Un horario apartado deja de ofrecerse. Ves tu día completo de un vistazo.' },
      { titulo: 'Menos clientes que no llegan', texto: 'Antes de la cita reciben un recordatorio para confirmar o cambiar de hora.' },
      { titulo: 'Sabes quién viene y qué se hizo antes', texto: 'Cada cliente tiene su ficha, con sus visitas anteriores y tus notas.' }
    ],
    cierre: 'Cuéntanos cómo agendas hoy y te mostramos cómo quedaría tu agenda en línea.',
    boton: 'Cotizar mi agenda'
  },
  {
    id: 'apps',
    nombre: 'Aplicaciones móviles',
    formal: 'Aplicaciones móviles para iPhone y Android',
    color: '#2563eb',
    pregunta: '¿Tienes que llamar a tu equipo para saber si ya entregó?',
    problema: 'Tus repartidores o técnicos trabajan en la calle y te enteras de lo que pasó hasta que regresan, o hasta que un cliente reclama.',
    solucion: ['Una aplicación en el celular de tu equipo.', 'Registran lo que hacen desde donde estén y tú lo ves al momento.'],
    idealPara: ['Reparto a domicilio', 'Técnicos', 'Vendedores en ruta', 'Clientes frecuentes'],
    resuelve: [
      { titulo: 'Sabes cómo va cada entrega', texto: 'Ves en un mapa la ruta del día y qué pedidos ya se entregaron, sin hacer una sola llamada.' },
      { titulo: 'Cada entrega queda comprobada', texto: 'Al entregar, el repartidor toma una foto y el cliente firma en la pantalla. Se acabó el “yo sí lo dejé”.' },
      { titulo: 'Funciona aunque no haya señal', texto: 'Si se queda sin internet, la aplicación guarda todo y lo envía en cuanto vuelve la señal.' },
      { titulo: 'Tus clientes saben cuándo llega', texto: 'Les llega un aviso al celular cuando su pedido sale y cuando está por llegar.' }
    ],
    cierre: 'Cuéntanos qué hace tu equipo fuera del negocio y te decimos cómo sería su aplicación.',
    boton: 'Cotizar mi aplicación'
  },
  {
    id: 'excel',
    nombre: 'Migración de Excel',
    formal: 'Migración de Excel a un sistema',
    color: '#0d9488',
    pregunta: '¿Tu Excel tiene clientes repetidos y nadie encuentra nada?',
    problema: 'Cada quien tiene su propia copia del archivo, hay nombres escritos de tres formas distintas y basta un error para perder información.',
    solucion: ['Pasamos tu información de Excel a un sistema.', 'La limpiamos, la ordenamos y queda guardada en un solo lugar, con copia de seguridad.'],
    idealPara: ['Listas de clientes', 'Inventarios', 'Expedientes', 'Cobranza'],
    resuelve: [
      { titulo: 'Encuentras a cualquier cliente en segundos', texto: 'Escribes parte del nombre o del teléfono y aparece, con todo su historial.' },
      { titulo: 'Se acabaron los repetidos', texto: 'Antes de pasar la información, juntamos los registros duplicados y completamos los datos que faltan.' },
      { titulo: 'Todos ven la misma información', texto: 'Ya no hay “la versión buena” del archivo: cada cambio lo ve todo tu equipo al momento.' },
      { titulo: 'Tu información, respaldada', texto: 'Se guarda una copia todos los días. Si una computadora se descompone, no pierdes nada.' }
    ],
    cierre: 'Cuéntanos qué guardas hoy en Excel y te decimos cómo quedaría en un sistema.',
    boton: 'Cotizar mi migración'
  },
  {
    id: 'integraciones',
    nombre: 'Integraciones',
    formal: 'Integración de herramientas',
    color: '#7c3aed',
    pregunta: '¿Capturas la misma venta en tres lugares distintos?',
    problema: 'Cobras en la terminal, facturas en otra página, bajas el inventario a mano y luego avisas al cliente. Cada paso quita tiempo y es una oportunidad de equivocarse.',
    solucion: ['Conectamos las herramientas que ya usas.', 'Cuando pasa algo en una, las demás se actualizan solas, sin volver a capturar.'],
    idealPara: ['Tiendas en línea', 'Negocios que facturan', 'Varias sucursales', 'Citas y reservas'],
    resuelve: [
      { titulo: 'Una venta, todo al mismo tiempo', texto: 'Al cobrar, la factura, el inventario y el aviso al cliente se hacen solos.' },
      { titulo: 'La factura sale sola', texto: 'Si el cliente la pide, se genera y le llega a su correo sin que tengas que hacerla.' },
      { titulo: 'Tus cobros, siempre cuadrados', texto: 'Los pagos con tarjeta o transferencia se registran en tu sistema en cuanto entran.' },
      { titulo: 'Avisos automáticos a tus clientes', texto: 'Confirmación de pedido, recordatorio de cita o “tu pedido ya salió”, por WhatsApp o correo.' }
    ],
    cierre: 'Dinos qué herramientas usas hoy y te decimos cuáles podemos conectar.',
    boton: 'Cotizar mi integración'
  },
  {
    id: 'revision',
    nombre: 'Revisión de sistemas',
    formal: 'Revisión y auditoría de sistemas',
    color: '#e11d48',
    pregunta: '¿Tu sistema es lento, falla o ya nadie sabe cómo funciona?',
    problema: 'Las pantallas tardan en cargar, a veces se cae y quien lo hizo ya no está. No sabes si conviene arreglarlo o empezar de cero.',
    solucion: ['Revisamos tu sistema a fondo.', 'Te entregamos un informe claro: qué está mal, qué tan urgente es y qué conviene hacer.'],
    idealPara: ['Sistemas lentos', 'Sistemas sin dueño', 'Antes de invertir', 'Dudas de seguridad'],
    resuelve: [
      { titulo: 'Sabes en qué estado está', texto: 'Una calificación por área (velocidad, seguridad y respaldos), explicada sin tecnicismos.' },
      { titulo: 'Sabes qué arreglar primero', texto: 'Una lista ordenada por urgencia, para invertir primero en lo que más importa.' },
      { titulo: 'Tu información, protegida', texto: 'Revisamos quién puede entrar y qué puede ver, para que nadie llegue a donde no debe.' },
      { titulo: 'Decides con datos, no a ciegas', texto: 'Te decimos si conviene arreglar lo que tienes o empezar de nuevo, y por qué.' }
    ],
    pasos: [
      ['Plática', 'Nos cuentas qué falla y nos das acceso al sistema.'],
      ['Revisión', 'Analizamos el sistema por dentro, sin detener tu operación.'],
      ['Informe', 'Te explicamos los hallazgos en una reunión, con palabras claras.'],
      ['Corrección', 'Si lo decides, lo arreglamos nosotros, empezando por lo urgente.']
    ],
    cierre: 'Cuéntanos qué falla en tu sistema y te decimos por dónde empezar.',
    boton: 'Solicitar una revisión'
  },
  {
    id: 'mantenimiento',
    nombre: 'Mantenimiento y soporte',
    formal: 'Mantenimiento y soporte mensual',
    color: '#4f46e5',
    pregunta: '¿Tu sitio o sistema falla y no tienes a quién llamar?',
    problema: 'Quien lo hizo tarda en contestar o ya no está, los cambios pequeños se quedan pendientes y nadie revisa que todo siga funcionando.',
    solucion: ['Un pago mensual para que alguien cuide tu sitio o sistema.', 'Lo mantenemos funcionando, hacemos cambios y te atendemos cuando algo pasa.'],
    idealPara: ['Sitios web', 'Sistemas en uso', 'Tiendas en línea', 'Aplicaciones'],
    resuelve: [
      { titulo: 'Tienes a quién escribirle cuando algo falla', texto: 'Nos cuentas qué pasó, lo revisamos y te vamos avisando cómo va.' },
      { titulo: 'Los cambios pequeños no se quedan pendientes', texto: 'Un precio, un horario o una foto nueva: lo pides y ves en qué va cada solicitud.' },
      { titulo: 'Tu información se respalda', texto: 'Guardamos copias de tu información para poder recuperarla si algo sale mal.' },
      { titulo: 'Sabes qué se hizo cada mes', texto: 'Recibes un resumen claro de lo que se revisó, se corrigió y se cambió.' }
    ],
    pasos: [
      ['Revisión inicial', 'Conocemos tu sitio o sistema y vemos en qué estado está.'],
      ['Acuerdo', 'Definimos por escrito qué incluye tu plan y cuánto cuesta.'],
      ['Cuidado continuo', 'Revisamos, respaldamos y atendemos tus solicitudes.'],
      ['Resumen', 'Te contamos lo que se hizo y lo que conviene mejorar.']
    ],
    cierre: 'Dinos qué sitio o sistema tienes y te proponemos cómo cuidarlo.',
    boton: 'Cotizar mantenimiento'
  }
];
