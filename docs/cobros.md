# Cobros con Wompi

## Cómo funciona

- **Panel `/cobros`** (solo los correos de `ADMIN_EMAILS`): clientes, cobros mensuales, cobros únicos, reenviar o copiar el link, anular.
- **Correo con link**: lleva a `/pagar/<código>`, donde el cliente paga sin iniciar sesión.
- **`/mis-pagos`**: el cliente entra solo con Google y ve sus pagos pendientes y su historial. Las cuentas que pueden entrar se escriben en cada cliente, desde `/cobros`; quitar una le cierra el paso. A los clientes creados antes de tener esa lista los identifica el correo de sus cobros, hasta que los edites.
- **Cobro mensual**: cada día a las 8:00 a. m. (hora de Colombia) se crean los cobros que tocan y quedan en «Cobros por revisar»; a los correos de `ADMIN_EMAILS` les llega un aviso. Ahí se escriben los consumos del mes y se aprueba: solo entonces el cliente recibe el correo y ve el cobro. Sin aprobación no se envía nada. La fecha límite se propone 5 días después de aprobar. Los consumos de cada cobro aprobado aparecen en el del mes siguiente, sin valor. No se debita automáticamente: cada mes el cliente paga desde el link.
- **Consumos variables**: un cobro, único o mensual, puede sumar líneas al valor fijo (Google Cloud, un dominio…). El cliente ve cada línea en el correo, la página de pago y la cuenta de cobro, y paga el total. Los valores se escriben a mano.
- **Cuenta de cobro**: PDF con la marca, los datos de quien cobra y del cliente, el detalle y el valor en letras. El cliente lo descarga desde `/mis-pagos`, entrando con Google con una cuenta autorizada; el link de pago solo lo lleva allá, porque el documento muestra datos personales de quien cobra. Quien administra lo descarga desde la lista de `/cobros`. El botón de los clientes aparece cuando llenas **Mis datos** en `/cobros` (se guardan en Firestore, nunca en el repositorio). El número es consecutivo y se asigna la primera vez que alguien genera el documento. No es una factura electrónica. El diseño está en `functions/lib/document.js`.
- **Confirmación**: un cobro queda pagado cuando la API de Wompi confirma la transacción, no por lo que diga el navegador. Si alguien paga dos veces, aparece en «Pagos por revisar»; la devolución se hace en Wompi.

El servidor son Cloud Functions (`functions/`) y los datos están en Firestore, sin acceso directo desde el navegador (`firestore.rules`).

El panel vive junto a los módulos de la familia, que exigen una cuenta autorizada desde `/acceso`. Los clientes no pueden abrirlos.

## Activarlo (una sola vez)

1. **Firebase** ([consola](https://console.firebase.google.com/project/wakanda-815df)):
   - Pasa el proyecto al plan **Blaze**; Cloud Functions lo exige. Conviene crear una alerta de presupuesto.
   - *Firestore Database*: crea la base de datos en modo producción.
   - *Authentication > Método de acceso*: activa **Google** y **Correo electrónico**, con la opción **Vínculo del correo electrónico** (la usa la familia; los clientes entran solo con Google).
   - *Configuración del proyecto > Tus apps*: si no hay una app web, crea una y vincúlala a Firebase Hosting.
2. **Correo**: con Gmail, activa la verificación en dos pasos y crea una [contraseña de aplicación](https://myaccount.google.com/apppasswords). El valor de `SMTP_URL` es `smtps://TU_CORREO:CONTRASEÑA@smtp.gmail.com:465`, con la `@` de tu correo escrita como `%40` y la contraseña sin espacios.
3. **Wompi** ([comercios.wompi.co](https://comercios.wompi.co)): en la sección de desarrolladores copia las llaves pública y privada, el secreto de integridad y el de eventos. Empieza con las de **prueba** (`pub_test_…`).
4. **Publicar**, desde tu computador y en la carpeta del repositorio, con Node 22 o superior:

   ```sh
   npm install -g firebase-tools
   firebase login
   npm --prefix functions ci
   firebase deploy --only functions,firestore
   ```

   La primera vez pide cada valor. Los secretos quedan en Google Secret Manager y los demás en `functions/.env.wakanda-815df`, que git ignora. **No los subas al repositorio, que es público.**
5. **Eventos de Wompi**: en el panel de Wompi registra como URL de eventos `https://us-central1-wakanda-815df.cloudfunctions.net/wompiEvents`.
6. Entra a `/cobros`, crea un cliente con tu propio correo y haz un pago de prueba.

La página se publica sola al fusionar en `main`; las funciones se publican con el comando del paso 4.

### Pasar a pagos reales

Cambia `WOMPI_PUBLIC_KEY` en `functions/.env.wakanda-815df` por la llave `pub_prod_…`, actualiza los tres secretos y vuelve a publicar. Registra también la URL de eventos en el ambiente de producción de Wompi.

```sh
firebase functions:secrets:set WOMPI_PRIVATE_KEY
firebase functions:secrets:set WOMPI_INTEGRITY_SECRET
firebase functions:secrets:set WOMPI_EVENTS_SECRET
firebase deploy --only functions
```

Anula antes los cobros de prueba que sigan pendientes.

## Correos

El diseño está en `functions/lib/email.js` y el logo que llevan adjunto, en `functions/assets/logo.png` (copia de `public/logo192.png`). El remitente sale como «Pagos a Jonnathan»; para usar otro nombre, escribe `MAIL_FROM` con el formato `Nombre <correo>`. Los cambios se ven al publicar las funciones.

## Dominio para los clientes

Los clientes entran por `https://payments.jonnathan.dev`, que les muestra solo sus pagos. Es la misma página de Firebase Hosting: quien administra y la familia llegan a sus módulos por cualquier dirección. La de la familia es `https://wakanda.jonnathan.dev`, donde el inicio de sesión no menciona pagos (el enlace por correo se ofrece ahí y en `https://wakanda-815df.web.app`), y los links de pago enviados con esa dirección siguen funcionando.

1. **Firebase Hosting**: en [Hosting](https://console.firebase.google.com/project/wakanda-815df/hosting/sites), *Agregar dominio personalizado*, escribe `payments.jonnathan.dev`. No marques la redirección a otro dominio.
2. **DNS**: en [Squarespace](https://account.squarespace.com/domains), abre `jonnathan.dev` > *DNS* > *DNS Settings* > *Custom Records* > *Add record* y agrega los registros que muestre Firebase. En *Name* va solo `payments`. No cambies los demás registros del dominio.
3. **Authentication**: en [Configuración > Dominios autorizados](https://console.firebase.google.com/project/wakanda-815df/authentication/settings), agrega `payments.jonnathan.dev`. Sin esto, los clientes no pueden iniciar sesión.
4. Espera a que `https://payments.jonnathan.dev` abra sin avisos de seguridad. El certificado puede tardar hasta 24 horas.
5. **Links nuevos**: en `functions/.env.wakanda-815df` deja `APP_URL=https://payments.jonnathan.dev` y publica con `firebase deploy --only functions`. Hazlo al final: desde ese momento los correos y el regreso desde Wompi usan esa dirección.

Para usar otro nombre se repiten estos pasos; en el código solo aparece como valor por defecto de `APP_URL` (`functions/index.js`). Cualquier dominio que no sea de Firebase ni empiece por `wakanda.` se trata como sitio de clientes (`src/app/shared/site.js`).

## Pruebas

Requieren Java 25 para el emulador de Firestore:

```sh
firebase emulators:exec --project demo-wakanda --only firestore "npm --prefix functions test"
```

Para usar la página con emuladores, arranca `firebase emulators:start --project demo-wakanda` y `REACT_APP_FIREBASE_EMULATORS=true npm start`.
