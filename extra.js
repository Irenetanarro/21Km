/* Contenido fijo: rutinas guiadas y guías rápidas. */
(function () {
  const lr = (n, s, h) => [[n + ' · pierna derecha', s, h], [n + ' · pierna izquierda', s, h]];
  const side = (n, s, h) => [[n + ' · lado derecho', s, h], [n + ' · lado izquierdo', s, h]];
  const R = [];

  R.push({ id: 'warm', key: 'warm', n: 'Calentamiento', when: 'Antes de correr', desc: 'Sube el pulso y suelta cadera y tobillos. Hazlo justo antes de salir; en días de calidad, no te lo saltes.',
    steps: [
      ['Caminar rápido o trote muy suave', 120, 'Empieza despacio y sube un poco el ritmo. Respira con calma.'],
      ['Balanceo de pierna adelante y atrás', 40, 'Apóyate en una pared. 10 balanceos con cada pierna, sin forzar el recorrido.'],
      ['Balanceo lateral de pierna', 40, 'De frente a la pared, 10 balanceos de lado a lado con cada pierna.'],
      ['Zancada caminando con giro', 50, 'Paso largo, baja la cadera y gira el tronco hacia la pierna de delante. 8 por lado.'],
      ['Elevación de rodillas', 30, 'Marcha o trote en el sitio subiendo las rodillas. Brazos como al correr.'],
      ['Talones al glúteo', 30, 'Trote en el sitio llevando los talones hacia el glúteo.'],
      ['Rebotes sobre la punta del pie', 30, 'Saltitos suaves, ligeros y silenciosos.'],
      ['Dos progresivos de 15 segundos', 40, 'Acelera poco a poco hasta ritmo de carrera y vuelve a caminar. En días suaves puedes saltarlo.']
    ] });

  R.push({ id: 'stretch', key: 'stretch', n: 'Estiramientos después de correr', when: 'Al terminar la sesión', desc: 'Estiramientos de 30 segundos en piernas y caderas. Suaves, sin dolor y sin rebotes.',
    steps: [].concat(
      lr('Gemelo en la pared', 30, 'Pierna de atrás estirada, talón en el suelo y cadera hacia la pared.'),
      lr('Sóleo (rodilla doblada)', 30, 'Igual que el anterior, pero con la rodilla de atrás doblada y el talón pegado al suelo.'),
      lr('Cuádriceps de pie', 30, 'Lleva el talón al glúteo con la mano. Rodillas juntas y abdomen firme.'),
      lr('Isquiotibiales', 30, 'Talón apoyado en un escalón o banco, espalda recta e inclínate desde la cadera.'),
      lr('Flexor de cadera', 30, 'Zancada con la rodilla de atrás en el suelo. Aprieta ese glúteo y empuja la cadera hacia delante.'),
      lr('Glúteo en figura de cuatro', 30, 'Tumbada boca arriba, tobillo sobre la rodilla contraria y tira del muslo hacia el pecho.'),
      [['Mariposa para aductores', 30, 'Sentada con las plantas de los pies juntas; deja caer las rodillas sin empujarlas.'], ['Respiración profunda', 30, 'Tumbada, 5 respiraciones lentas. Con eso terminas.']]
    ) });

  R.push({ id: 'mob', key: 'mob', n: 'Movilidad de caderas y tobillos', when: 'Días de descanso o por la tarde', desc: 'Siete minutos para llegar mejor a la siguiente sesión. Ideal martes, viernes y domingo.',
    steps: [].concat(
      [['Gato y camello', 40, 'A cuatro apoyos, redondea y arquea la espalda lentamente.']],
      lr('Círculos de tobillo', 30, 'Sentada, dibuja círculos grandes con el pie, mitad en cada sentido.'),
      [['Sentadilla profunda con apoyo', 40, 'Agárrate a un poste o a una mesa, baja todo lo que puedas con los talones en el suelo.']],
      side('Cadera 90/90', 30, 'Sentada con las dos rodillas dobladas a 90°. Inclínate sobre la pierna de delante con la espalda larga.'),
      side('Rotación de tronco a cuatro apoyos', 30, 'Mano detrás de la cabeza, gira el codo hacia el techo y vuelve.'),
      lr('Flexor de cadera en zancada', 30, 'Rodilla de atrás apoyada, pelvis ligeramente hacia delante.'),
      [['Postura del niño', 40, 'Sentada sobre los talones con los brazos estirados al frente. Respira hacia la espalda.']],
      side('Torsión tumbada', 30, 'Boca arriba, lleva las rodillas hacia un lado y mira hacia el contrario.')
    ) });

  R.push({ id: 'foam', key: 'foam', n: 'Automasaje con rodillo y pelota', when: 'Tras sesiones duras, por la tarde', desc: 'Rodillo de espuma y una pelota de tenis o de masaje. Presión tolerable: nunca dolor agudo, y no lo pases por huesos ni articulaciones.',
    steps: [].concat(
      lr('Gemelo sobre el rodillo', 45, 'Rodillo bajo la pantorrilla; sube y baja despacio y, si encuentras un punto tenso, quédate 10 segundos.'),
      lr('Isquiotibiales', 45, 'Rodillo bajo el muslo trasero, mueve desde la rodilla hasta el glúteo sin pasar por la articulación.'),
      lr('Cuádriceps', 45, 'Boca abajo con el rodillo bajo el muslo; apóyate en los antebrazos.'),
      lr('Glúteo', 45, 'Sentada sobre el rodillo con el tobillo sobre la rodilla contraria; inclínate hacia ese lado.'),
      lr('Planta del pie con pelota', 45, 'De pie o sentada, rueda la pelota bajo el pie con presión suave.')
    ) });

  R.push({ id: 'sleep', key: 'sleepr', n: 'Rutina para dormir', when: 'Antes de acostarte', desc: 'Cinco minutos para bajar pulsaciones antes de dormir.',
    steps: [].concat(
      [['Respiración 4-6', 60, 'Tumbada con una mano en el abdomen: inspira 4 segundos y suelta el aire 6.'], ['Postura del niño', 60, 'Frente apoyada, brazos relajados, respiración lenta.']],
      side('Torsión tumbada', 30, 'Rodillas hacia un lado, mirada hacia el otro, hombros en el suelo.'),
      [['Piernas en la pared', 90, 'Tumbada con las piernas apoyadas en la pared. Ayuda a soltar las piernas después de correr.']]
    ) });

  const G = [
    { id: 'salir', n: 'Antes de salir a correr', sub: 'Lista de 8 cosas', blocks: [
      { ul: ['Zapatillas bien atadas y calcetines sin costuras.', 'Ropa según el tiempo: ten un poco de frío al salir; a los 10 minutos estarás bien.', 'Reloj cargado y móvil con batería.', 'Agua si sales más de 60 minutos.', 'Gel o dátiles si la sesión pasa de 75 minutos.', 'Gorra y crema solar si hay sol; vaselina en las zonas de roce.', 'Un baño antes de empezar.', 'Calentamiento de 6 minutos (en Rutinas).'] }] },
    { id: 'despues', n: 'Después de correr', sub: 'Primera hora', blocks: [
      { ul: ['Camina 5 minutos para bajar pulsaciones.', 'Estiramientos de 7 minutos (en Rutinas).', 'Come en la hora siguiente, con proteína e hidratos: yogur con avena, tostadas con huevo o bocadillo de pavo.', 'Bebe agua; la orina tiene que quedar clara.', 'Ropa seca y a anotar la sesión en la app.'] }] },
    { id: 'saltar', n: 'Si te saltas una sesión', sub: 'Sin compensar', blocks: [
      { p: 'No recuperes kilómetros perdidos: seguir con el plan es mejor que cargar de más.' },
      { ul: ['Una sesión suave perdida: sigue con la siguiente.', 'Sesión de calidad perdida: puedes hacerla al día siguiente solo si no es dos días antes de la tirada larga; si no, sáltala.', 'Tirada larga perdida: no la repitas más tarde en la semana. Si fue por una molestia, retoma con la tirada de la semana anterior.', 'Más de 7 días sin correr: vuelve con la semana anterior a la parada y sube desde ahí.', 'Fiebre, tos con pecho cargado o malestar general: no corras hasta estar 24-48 horas bien.'] }] },
    { id: 'dolor', n: 'Dolor: ¿sigo o paro?', sub: 'Semáforo', blocks: [
      { h: 'Verde: sigue con normalidad', ul: ['Agujetas en ambos lados, que mejoran al calentar.', 'Cansancio general sin dolor localizado.'] },
      { h: 'Amarillo: baja la carga', ul: ['Dolor de 3-5 sobre 10 en un solo punto (tendón, rodilla, talón, tibia).', 'Una molestia que te cambia la forma de pisar.', 'Qué hacer: cambia la sesión por un paseo o descanso 2-3 días y prueba de nuevo con un trote suave de 20 minutos. Si no mejora, consulta a un fisioterapeuta.'] },
      { h: 'Rojo: para y consulta', ul: ['Dolor agudo, cojera, hinchazón o hematoma.', 'Dolor que te despierta por la noche.', 'Dolor punzante y localizado en un hueso (tibia, pie).', 'Mareo, dolor en el pecho o falta de aire anormal: para y busca atención médica.'] }] },
    { id: 'larga', n: 'Tirada larga: cómo hacerla', sub: 'Sábado', blocks: [
      { ul: ['La víspera, cena con hidratos (arroz, pasta, patata) y duerme bien.', 'Desayuno 2-3 horas antes: tostadas con miel, plátano y quark, y sin excesos de fibra o grasa.', 'Ritmo de conversación: tienes que poder hablar.', 'Pasados 75-80 minutos: 30-45 g de hidratos por hora (un gel, 3-4 dátiles o un plátano) con un sorbo de agua cada 15 minutos.', 'No estrenes nada: ropa, gel y zapatillas se prueban en la tirada, no el día de la carrera.', 'Al terminar: yogur con avena y fruta en la primera hora.'] }] },
    { id: 'clima', n: 'Calor y frío', sub: 'Ajustar según el tiempo', blocks: [
      { h: 'Calor (más de 25 °C)', ul: ['Corre al amanecer o por la noche.', 'Baja el ritmo 15-30 segundos por kilómetro y guíate por el esfuerzo.', 'Bebe antes y después; en más de 45 minutos, lleva agua.', 'Gorra y ropa ligera y clara.'] },
      { h: 'Frío', ul: ['Capas finas en lugar de una gruesa.', 'Calienta en casa antes de salir.', 'Si hay hielo, cambia la sesión por cinta o paseo.'] }] },
    { id: 'semana-carrera', n: 'Semana de la carrera', sub: '13-19 de septiembre', blocks: [
      { ul: ['Todo suave y corto. No pruebes nada nuevo.', 'Dieta sin déficit toda la semana.', 'Viernes y sábado: más hidratos (arroz, pasta, patata) y menos fibra y grasa.', 'Prepara ropa, dorsal, gel, zapatillas y reloj el sábado por la tarde.', 'Cena temprano y duerme 8 horas. Dos noches antes es la que más cuenta.', 'Mira la ruta, el aparcamiento o el transporte y la hora de llegada.'] }] },
    { id: 'dia-carrera', n: 'Mañana de la carrera', sub: 'Hora por hora', blocks: [
      { ul: ['3 horas antes (hacia las 06:30, con salida a las 09:30): desayuno de carrera, el que ensayaste (≈ 1 g de hidratos por kg de peso).', '90 minutos antes: llega a la salida, recoge el dorsal si falta y bebe a sorbos.', '45 minutos antes: baño y consigna.', '25 minutos antes: 5 minutos de trote muy suave y 2 progresivos.', '10 minutos antes: entra en tu cajón.', 'Primeros 3 km: más lento de lo que te apetece.', 'Km 10-12: gel con agua (si vas a tardar más de 1 h 40).', 'Último tercio: aguanta el ritmo y sube en los últimos 2 km.', 'Meta: camina 10 minutos, bebe, come y abrígate.'] }] },
    { id: 'cph', n: 'Correr en Copenhague', sub: 'Luz, frío, viento y la carrera', blocks: [
      { h: 'Luz (aproximada)', ul: ['Enero: amanece hacia las 08:30 y anochece hacia las 16:00.', 'Febrero: 07:30 a 17:15.', 'Marzo: 06:30 a 18:15 (cambio de hora el último domingo).', 'Abril: 06:00 a 20:15.', 'Mayo y junio: amanece hacia las 05:00 y anochece hacia las 21:15-22:00.', 'Septiembre: 06:50 a 19:15.', 'En la pestaña Hoy ves la hora exacta de cada día.'] },
      { h: 'En invierno', ul: ['Saliendo al amanecer (hacia las 08:30 en enero) tendrás luz suficiente; si sales antes o corres por la tarde, es de noche: elige zonas iluminadas.', 'Chaleco reflectante o frontal, y rutas con luz: parques con farolas, el paseo de los lagos o el puerto.', 'Capas finas, gorro, guantes y algo cortavientos. Las temperaturas rondan 0-3 °C, con humedad y viento.', 'Con hielo o nieve en el suelo, cambia la sesión por cinta o paseo. No merece la pena arriesgar una caída.', 'Con poca luz solar, habla con tu médico por si te conviene vitamina D.'] },
      { h: 'Viento', ul: ['Sal con el viento en contra y vuelve con el viento a favor.', 'Con viento fuerte, guíate por el esfuerzo y no por el ritmo.'] },
      { h: 'Primavera y verano', ul: ['Entre 8 y 20 °C se corre muy bien. Es la época de las tiradas largas.', 'Con muchas horas de luz, puedes correr por la tarde-noche sin problema.'] },
      { h: 'El día de la carrera', ul: ['Media Maratón de Copenhague: domingo 19 de septiembre de 2027, salida a las 09:30.', 'Hay unos 45.000 corredores: llega con tiempo a la zona de salida y ve a tu cajón con margen.', 'En septiembre suele hacer unos 10-17 °C: ropa ligera y un cortavientos o bolsa de basura para esperar la salida.'] }] },
    { id: 'sueno', n: 'Dormir bien', sub: '7-8 horas', blocks: [
      { ul: ['Hora fija de acostarte y de levantarte.', 'Pantallas fuera 30 minutos antes.', 'Cena 2-3 horas antes de dormir.', 'Cafeína solo por la mañana.', 'Habitación fresca y oscura.', 'Si dormiste menos de 6 horas, cambia la sesión de calidad por una suave.'] }] },
    { id: 'pilates', n: 'Pilates con tu app de Alo', sub: 'Qué clase hacer cada semana', blocks: [
      { h: 'Cuándo', ul: ['Martes: una clase de 30 a 50 minutos, a las 19:00 (o más tarde si sales tarde del trabajo).', 'Domingo (opcional): una clase tranquila de 30-40 minutos, el día después de la tirada larga.', 'Desde la semana 36, las dos últimas antes de la carrera, se quita para llegar fresca.'] },
      { h: 'Cómo está elegido', ul: ['Todas son de Bianca Wise, nivel Moderate o Intermediate y sin material: solo esterilla (una de ellas pide una toalla).', 'Semanas 1-8: clases de 31-37 minutos para empezar suave.', 'Semanas 9-22: clases algo más largas (hasta 50 min) y más exigentes de core y glúteos.', 'Semanas 23-35, en la parte dura del entrenamiento: vuelves a clases de 31-39 minutos para no acumular fatiga.', 'Semanas fáciles (4, 8, 12…): clases tranquilas y cortas.'] },
      { h: 'Tus clases en Alo', ul: ['Bodyweight Full-Body Flow · 32 min · Moderate (ya la hiciste en septiembre)', 'Day 1: Wake Up & Glow · 37 min', 'Day 5: Full Body Glow · 34 min', 'Powerhouse · 34 min · core', 'Obliques Sweat & Sculpt · 36 min · cintura y oblicuos', 'Towel Flow Pilates Sculpt · 31 min · con toalla', 'Connect to Center · 39 min · tranquila', 'Day 3: Balance & Lengthen Pilates Flow · 50 min', 'Studio Style Dynamic Flow · 47 min', '45 Studio Strong Flow · 44 min'] },
      { h: 'Cómo encontrarlas', p: 'En Alo ve a Browse › Classes y busca el título, o usa tu filtro: Pilates, 30-60 minutos, Moderate e Intermediate. El material lo he deducido de las miniaturas: si al abrir una clase pide algo que no tienes, elige otra de la lista.' },
      { h: 'Importante', p: 'No sustituye a una sesión de correr ni suma carga de entrenamiento: es un complemento. Si un martes vas justa de tiempo o de energía, lo marcas como no hecho y no pasa nada. Si la clase del martes se nota al correr el miércoles, baja a una de 30 minutos.' }] },
    { id: 'skincare', n: 'Skincare de mañana y noche', sub: 'Tu rutina y cómo introducirla', blocks: [
      { h: 'Mañana', ul: ['Limpieza: agua tibia, o Etude SoonJung Whip Cleanser si te levantas con grasa.', '147: solo si notas tirantez, y solo en las zonas secas.', 'Relief Sun SPF50+: dos dedos para cara y cuello. Espera unos minutos.', 'Maquillaje.'] },
      { h: 'Noche', ul: ['Beauty of Joseon Radiance Cleansing Balm: masajea con la cara y las manos secas 30 a 60 segundos, añade agua hasta que se vuelva lechoso y aclara.', 'Etude Whip Cleanser: 30 segundos, aclara y seca sin frotar.', 'Salicílico, solo lunes y jueves: capa fina en nariz, frente y barbilla, con la piel bien seca. Evita ojos y labios.', '147: en las zonas secas. Nada en nariz, frente ni barbilla.'] },
      { h: 'Cómo empezar', ul: ['Semana 1 (desde el 1 de enero): añade el Etude.', 'Semana 2 (desde el 8 de enero): añade el bálsamo.', 'Semana 3 (desde el 15 de enero): empieza con el salicílico, que en la app arranca el lunes 18. Si ya lo usabas sin problemas, no lo pares.', 'Tras 2 semanas de salicílico sin picor ni descamación (desde el 1 de febrero): sube a lunes, miércoles y viernes. En la app los miércoles y viernes salen como opcionales: úsalos solo si no has notado nada.', 'Tras 6 a 8 semanas de salicílico: valora los puntos negros con una foto de antes (18 de enero) y otra de después (1 de marzo, o 15 de marzo si no lo ves claro).'] },
      { h: 'Si algo va mal', p: 'Si hay picor, escozor o descamación, pausa el salicílico unos días y vuelve más espaciado. Si la irritación no se va o va a más, consúltalo con un dermatólogo. El protector solar de la mañana no se salta nunca, y menos con salicílico.' },
      { h: 'Con las carreras', p: 'De mañana, la rutina va después de correr y ducharte, antes de vestirte para el trabajo. De noche, después de cenar. Si corres con maquillaje o protector, límpiate bien al volver.' }] },
    { id: 'zapas', n: 'Zapatillas', sub: 'Cuándo cambiarlas', blocks: [
      { ul: ['Duran aproximadamente 600-800 km.', 'Si puedes, alterna dos pares.', 'Cámbialas si notas la espuma aplastada, desgaste de la suela o molestias nuevas.', 'Estrena el par nuevo al menos 3 tiradas largas antes de la carrera.'] }] }
  ];

  window.X = { routines: R, guides: G };
})();
