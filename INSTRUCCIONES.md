# FerreMax con Supabase

## 1. Crear la base de datos

1. Abre tu proyecto en Supabase y entra a **SQL Editor**.
2. En una instalación nueva, ejecuta [database.sql](database.sql), [pedidos.sql](pedidos.sql) y [pagos_pedidos.sql](pagos_pedidos.sql), en ese orden y en consultas separadas. Si ya tienes las tablas de pedidos, ejecuta solo `pagos_pedidos.sql` para agregar el medio y resultado del pago simulado a cada pedido.
3. En los ajustes de **Data API**, verifica que esté habilitada y que el esquema `public` esté expuesto. El SQL concede los permisos de cada tabla y función.
4. Comprueba en **Table Editor** que `ferre_products` contiene 42 productos de catálogo y 8 próximos lanzamientos, y que `ferre_categories` contiene las 6 categorías originales.

## 2. Configurar la conexión y la autenticación

1. En el diálogo **Connect** de tu proyecto, copia la **Project URL** y la clave pública que empieza por `sb_publishable_`. Pega ambos valores en [config.js](config.js).

   ```js
   const SUPABASE_URL = 'https://TU-PROYECTO.supabase.co';
   const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_...';
   ```

2. Sirve la carpeta mediante Live Server, Docker/Nginx o tu servidor estático. Abre la URL HTTP de localhost para desarrollo o la URL HTTPS de tu sitio. El SDK oficial de Supabase JavaScript v2 se carga mediante CDN. El sitio se ejecuta con HTML, CSS y JavaScript directo.
3. En **Authentication → Providers**, habilita el registro por correo y contraseña y la confirmación por correo. En **Authentication → URL Configuration**, fija **Site URL** al sitio y agrega la URL exacta de `Login.html` a **Redirect URLs**. Incluye el puerto y la ruta que correspondan, por ejemplo `http://localhost:5500/Login.html` o `https://tu-dominio.pe/ferremax/Login.html`.
4. Registra una cuenta desde `Login.html`, confirma el correo y cierra la sesión si estaba abierta. En una nueva consulta del **SQL Editor**, sustituye el correo y ejecuta lo siguiente para dar de alta al primer administrador.

   ```sql
   update public.ferre_profiles as p
   set role = 'admin'
   from auth.users as u
   where p.id = u.id
     and lower(u.email) = lower('tu-correo@ejemplo.com')
     and u.email_confirmed_at is not null
   returning p.email, p.role;
   ```

5. Comprueba que la consulta devuelve una fila. Vuelve a iniciar sesión para abrir `Admin.html`. Desde allí puedes cambiar los roles de otras cuentas verificadas. Las nuevas cuentas reciben el rol cliente.

Con ambos valores de `config.js` vacíos, puedes abrir el modo de demostración local y respaldar datos históricos. Al configurar la conexión, las cuentas demo ceden el acceso a las cuentas verificadas en Supabase Auth. El archivo del navegador admite únicamente la clave publicable.

## 3. Respaldar e importar datos de localStorage

1. Para leer los datos históricos, abre la versión actualizada en **el mismo navegador, perfil, protocolo, host y puerto** que usabas. `localhost` y `127.0.0.1` son orígenes distintos. Si vas a cambiar de origen o usabas `file://`, primero deja ambas variables vacías y usa el panel local en el origen anterior para exportar un respaldo, siempre que el navegador siga dando acceso al almacenamiento de esa página.
2. En **Administración → Importar datos del navegador**, pulsa **Descargar respaldo local**. Guarda el JSON de forma privada. Incluye datos de contacto de clientes y autores, además de las imágenes y respuestas de reseñas. Los perfiles históricos se exportan con nombre, correo y fecha.
3. En la aplicación configurada, inicia sesión como administrador. En la misma sección, pulsa **Importar datos históricos**. Puedes usar el almacenamiento del navegador actual o seleccionar el JSON de respaldo. Contrasta el resultado con el catálogo, las reseñas y el panel de devoluciones. Repite por cada navegador que tenga datos propios.
4. La importación mantiene intacto el catálogo remoto y agrega los productos locales que difieren de los existentes. Si cambia el identificador de un producto, sus reseñas importadas usan la nueva relación cuando se puede establecer. Las reseñas duplicadas que entren en conflicto con una ya publicada quedan en `ferremax_private.legacy_records`. Los registros que el informe marque como **pendientes** siguen en el origen o en el respaldo. Corrige ese registro en una copia del respaldo y vuelve a importarlo. El catálogo se importa como un conjunto por origen y cada reseña y devolución se registra por separado, por lo que repetir una importación completada conserva el resultado.
5. Pide a cada usuario histórico que cree y confirme su cuenta con el mismo correo. Para recuperar el vínculo con sus reseñas, confirma las cuentas antes de importar. Si una cuenta todavía no existe o no está confirmada, la reseña se publica como histórica, con su nombre visible y sin vínculo de cuenta. Los hashes, las sesiones y los permisos antiguos no se transfieren. El correo de la reseña histórica permanece en el archivo privado de importación.
6. El carrito de invitado se guarda en el dispositivo. Al iniciar sesión por primera vez con ese carrito, se copia a la cuenta activa. Si el mismo identificador ya existe en la nube, se mantiene esa línea y la copia original queda guardada en el registro privado de importación. El carrito local se retira únicamente cuando Supabase confirma la copia. Al importar un JSON desde el panel, su carrito queda en el respaldo para evitar asignarlo a la cuenta del administrador. Para recuperar ese carrito en otro origen, abre el sitio con la sesión cerrada y coloca el arreglo `cart` del respaldo en la clave `ferremax_cart` del almacenamiento local del sitio. Luego inicia sesión en la cuenta que corresponda.

El formulario de contacto anterior no guardaba un historial. La pasarela anterior tampoco almacenaba comprobantes simulados. Ambas funciones empiezan a registrar nuevas operaciones al configurar la conexión.

## 4. Datos y permisos

| Datos | Invitado | Cliente con sesión | Administrador |
| --- | --- | --- | --- |
| Productos, categorías y próximos lanzamientos | Lee contenidos visibles | Lee contenidos visibles | Gestiona catálogo y categorías y restaura el catálogo inicial |
| Reseñas y respuestas | Lee contenido público | Publica una reseña por producto y puede editar o eliminar las propias mediante la capa de datos | Responde, edita respuestas y elimina reseñas |
| Contactos y devoluciones | Envía solicitudes | Envía y consulta las solicitudes asociadas a su cuenta | Lista, cambia el estado y elimina solicitudes |
| Carrito | Usa el almacenamiento del dispositivo | Guarda y modifica su propio carrito en Supabase | Usa su propio carrito |
| Compras simuladas | Genera un resumen ficticio | Genera resúmenes y puede consultar los propios mediante la capa de datos | Lista y elimina simulaciones |
| Perfiles y roles | Puede crear una cuenta de cliente | Lee su perfil | Lista usuarios, cambia roles y elimina cuentas ajenas |

El catálogo y los próximos lanzamientos residen en `ferre_products`. Las promociones se calculan en pantalla con el comportamiento original. Los precios se guardan en soles, las reseñas tienen una calificación de 0 a 5 y sus respuestas se vinculan a la reseña. Los perfiles se vinculan a `auth.users`. Las devoluciones conservan la referencia que escribe la persona, que puede ser un código externo. Las simulaciones guardan totales referenciales y líneas de productos. Los datos introducidos para simular tarjeta, CVV, vencimiento, operación de billetera, identidad y entrega permanecen fuera de esos registros. El botón de WhatsApp conserva su función de abrir la conversación en el navegador.

## 5. Probar la instalación

1. En una ventana privada, abre el catálogo, las ofertas y próximos productos. Envía una consulta de contacto y una devolución.
2. Entra como cliente, agrega productos, recarga y abre la pasarela. Publica una reseña con calificación de cero o con imagen. Comprueba que el catálogo muestra la calificación y que la sesión de cliente queda fuera del panel administrativo.
3. Completa una compra simulada con datos ficticios. Comprueba que el resumen se genera y que el carrito se vacía.
4. Como administrador, verifica las solicitudes y la simulación en el panel. Agrega, edita y elimina un producto de prueba, responde a la reseña y repite una importación para comprobar el informe.
5. Si falla la conexión, revisa la URL, la clave publicable, el acceso al CDN y que `database.sql` haya finalizado correctamente. Si falla la confirmación por correo, revisa el proveedor de correo y que `Login.html` figure en las URL de redirección.

## 6. Registrar, despachar y consultar pedidos

1. Como cliente, inicia sesión, agrega productos y abre la pasarela desde el carrito. **Hacer un pedido** es la opción inicial. Completa el nombre y teléfono. Para envío a domicilio, indica también la dirección y el distrito.
2. Elige **Tarjeta**, **Yape**, **Plin** o **Coordinar por WhatsApp**. Para la simulación, usa el botón que rellena los datos ficticios. Pulsa **Revisar pedido** para comprobar los precios vigentes y el costo de envío.
3. Pulsa **Simular pago y confirmar**. La aprobación registra un pedido como `FMX-1` con una referencia de prueba como `SIM-FMX-1`. Puedes probar un rechazo con el segundo botón de tarjeta o de billetera. En ese caso conservas el carrito y puedes volver a intentar. En **Coordinar por WhatsApp**, el botón **Confirmar pedido** registra la orden con el pago por coordinar.
4. Abre **Mis pedidos** desde la confirmación o el menú de tu cuenta. Ahí puedes ver los productos, los importes, el estado de entrega y el resultado simulado. La lista se actualiza al volver a la pestaña y también puedes pulsar **Actualizar**.
5. Como administrador, abre **Pedidos de la tienda** en `Admin.html`. Revisa el contacto, la entrega y el resultado simulado. Pulsa **Empezar preparación**. Cuando esté listo, marca **Despachado** para envíos o **Listo para retiro** para recogidas. Luego confirma la entrega.
6. Para comprobar los permisos, registra una segunda cuenta de cliente y abre **Mis pedidos**. Su historial solo muestra pedidos de esa cuenta. Entra como administrador para comprobar la lista completa.

Los pedidos confirmados se guardan en `ferre_orders` y `ferre_order_items`. Supabase guarda únicamente el medio, el resultado y la referencia ficticia del pago. El número de tarjeta, el CVV, el vencimiento y el código de billetera se usan en el navegador. **Práctica sin pedido y consultas** conserva la compra de demostración en `ferre_demo_orders` y las cotizaciones de carrito por WhatsApp.
