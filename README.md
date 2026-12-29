# Wakanda · Plataforma familiar

Plataforma privada para la familia: módulos de familia, trabajo, estudio, recreación y más.

## Diseño

Interfaz minimalista y oscura, con tipografía Inter, bordes finos y sin efectos decorativos. Hay dos temas que solo cambian la paleta y se eligen desde el selector de la barra superior (o en el login); la elección se recuerda en el navegador:

- **Wakanda** (por defecto): grises fríos con acento púrpura.
- **Iron Man**: grises cálidos con acento rojo y detalles dorados.

Cómo funcionan los temas:

- Cada tema define variables CSS en `src/index.css` (`:root` / `[data-theme='ironman']`); Tailwind lee los colores de esas variables, así que las clases (`bg-kimoyo-600`, `text-vibranium-200`…) cambian solas con el tema. `onyx` = fondos, `vibranium` = texto y bordes, `kimoyo` = acento, `ember` = acento secundario.
- La lista de temas y el contexto de React están en `src/app/shared/theme/index.js`. Para agregar un tema: define sus variables en `src/index.css` y añádelo a `themes`.
- Clases reutilizables (`panel`, `panel-hover`, `heading`, `label`, `btn-primary`, `btn-ghost`, `input-dark`): `src/index.css`.
- Catálogo de módulos (menú lateral + panel de inicio): `src/app/shared/modules.js`. Para agregar un módulo, añade una entrada; con `status: 'activo'` y `path` apunta a sus páginas, con `status: 'pronto'` muestra la página "En construcción".

## Acceso

Los módulos de la familia exigen iniciar sesión con una cuenta autorizada. Quien administra (`ADMIN_EMAILS`) siempre entra, y desde `/acceso` da o quita acceso a los demás. Los clientes solo usan `/pagar/…`, `/pago/resultado` y `/mis-pagos`.

- El repositorio es público: no escribas correos de la familia en él. La lista se guarda en Firestore.
- El bloqueo de pantalla no protege datos por sí solo. Cuando un módulo guarde información real, debe leerla desde una función que compruebe `family.has(correo)`, igual que hacen los cobros.

## Cobros

Cobros a clientes con Wompi: panel en `/cobros`, link de pago por correo y página `/mis-pagos` para los clientes. Cómo funciona y cómo activarlo: [docs/cobros.md](docs/cobros.md).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.<br />
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.<br />
You will also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.<br />
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.<br />
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.<br />
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (Webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).
