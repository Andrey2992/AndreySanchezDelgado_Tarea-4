# Tarea 4: pruebas unitarias de Sync

## Código de clase verificado con las capturas

`PAW.Tasks/Sync.cs` reproduce los tres métodos legibles en las capturas aportadas de la grabación: la clase pública `Sync`, el espacio de nombres `PAW.Tasks`, las firmas, los bucles, el uso de `await Task.Run`, la colección devuelta y el formato de salida.

- `Execute(int secs, string identifier)`: escribe una línea por iteración, desde `identifier - Second 1`.
- `ExecuteEval(decimal secs, string identifier)`: usa un contador decimal y escribe cuando `i % 100000000 == 0`.
- `ExecuteItems(int secs, string identifier)`: devuelve `Task<IEnumerable<string>>` con las líneas generadas.

El parámetro `secs` es el nombre usado por el profesor; los bucles no esperan segundos reales. Se conserva el comportamiento original: cero y cantidades negativas producen cero iteraciones; no se añadieron excepciones de validación a la clase.

## Estructura y entrega

La solución `PAW.sln` contiene `PAW.Tasks` (código del ejemplo) y el nuevo proyecto MSTest `PAW.Tasks.Tests`, que referencia a `PAW.Tasks`. Ambos usan .NET 8 y se abren en Visual Studio. La solución incluye PAW.API, PAW.Architecture, PAW.DataAccess, PAW.Models, PAW.Web, PAW.Tasks y PAW.Tasks.Tests.

El archivo de entrega de pruebas es **PAW.Tasks.Tests/SyncTests.cs**. Se incluye también una copia de ese archivo en la carpeta de resultados entregada con el ZIP. La transcripción indica que el profesor pide la clase de pruebas (02:16:08–02:16:12) y que el proyecto nuevo debe estar dentro de PAW (02:18:41).

## Cómo comprobar la tarea

1. Abrir `PAW.sln` en Visual Studio.
2. Entrar a **Prueba > Explorador de pruebas** y pulsar **Ejecutar todas las pruebas**.
3. Deben aparecer **15 casos aprobados**.
4. Abrir `SyncTests.cs` para revisar los resultados esperados y las aserciones.

Desde la carpeta de la solución también se puede ejecutar:

```powershell
dotnet test PAW.Tasks.Tests/PAW.Tasks.Tests.csproj
```

Las pruebas verifican los tres métodos, el formato exacto, el orden, el identificador, los casos sin iteraciones y el comportamiento decimal de ExecuteEval. Incluyen el límite real de 100000000: para 100000001 iteraciones, la salida debe ser `CCC - Second 1` y `CCC - Second 100000001`. Esa prueba es más lenta que las demás.

Para una ejecución rápida sin el caso de 100 millones:

```powershell
dotnet test PAW.Tasks.Tests/PAW.Tasks.Tests.csproj --filter "TestCategory!=LimiteExecuteEval"
```

Las pruebas de consola usan `[DoNotParallelize]` y restauran `Console.Out` en `finally` para evitar mezclar salidas. No se modificó Sync para poder probarlo.

## Demostración en consola y navegador

- Consola: iniciar `PAW.Tasks`, o ejecutar `dotnet run --project PAW.Tasks/PAW.Tasks.csproj`.
- PAW.Web: iniciar con el perfil `http` y abrir http://localhost:5252/Sync. Cantidad `3` e identificador `WEB` deben mostrar `WEB - Second 1`, `WEB - Second 2` y `WEB - Second 3`.
- PAW.API: iniciar con el perfil `http` y abrir http://localhost:5146/swagger. `GET /api/sync/items?count=3&identifier=API` devuelve las tres cadenas originales. `GET /api/sync/execute` ejecuta el método de consola; su salida se ve en la consola del servidor y el navegador recibe una confirmación.

En el laboratorio web, ambos modos llaman al ExecuteItems original. El modo asíncrono usa `await`; el modo de espera directa usa `GetAwaiter().GetResult()` como demostración de una espera bloqueante. Las entradas de Web/API se limitan a 0–100 elementos. Estas demostraciones son adicionales: la evidencia de la Tarea 4 está en MSTest.

La captura del ProductController muestra un momento intermedio del ejemplo con código incompleto. Se conserva la implementación funcional de los controladores de esta solución y se prueba directamente el Sync completo visible en las primeras dos capturas.

Referencia: [Introducción a C# y MSTest](https://learn.microsoft.com/es-mx/dotnet/core/testing/unit-testing-csharp-with-mstest).

## Diseño del frontend

PAW.Web incluye una portada renovada, navegación lateral y un laboratorio Sync adaptable a móvil. El formulario conserva la ejecución del servidor; la consola permite copiar los resultados y muestra los estados de error y de cero elementos.

Se aplicaron las recomendaciones de UI UX Pro Max (https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) y Emil Design Engineering (https://github.com/emilkowalski/skills). Los iconos Lucide, incluido Bridge, se guardan en wwwroot/icons junto con su licencia. No se necesita una conexión externa para cargar los iconos.

Verificación: compilación de PAW.Web sin errores, 15 casos MSTest aprobados y revisión del formulario, copia de resultados, estado vacío y navegación móvil en navegador.

### Tipografía y fondo

La interfaz usa General Sans de Fontshare mediante su API oficial (https://www.fontshare.com/fonts/general-sans), con fuentes del sistema como alternativa sin conexión. Se amplió la jerarquía tipográfica y se añadió un fondo ambiental con gradientes animados de movimiento lento. La preferencia prefers-reduced-motion desactiva ese movimiento. Verificado en navegador, también a 375 píxeles de ancho sin desbordamiento horizontal, y compilación sin errores.

### Movimiento con GSAP y Apple Design

Se aplicaron Apple Design y Emil Design Engineering junto con las skills oficiales gsap-core, gsap-timeline, gsap-scrolltrigger y gsap-performance. La portada incluye una visualización ilustrativa de tareas con selector síncrono/asíncrono, trazos en movimiento, capas flotantes y una respuesta de profundidad al cursor en escritorio. Las secciones aparecen al entrar en pantalla mediante ScrollTrigger.

El botón de la barra superior permite pausar el movimiento y recuerda la elección. La preferencia del sistema para reducir movimiento desactiva las animaciones. El fondo general conserva iluminación estática y el movimiento ambiental se concentra en la escena. GSAP 3.13.0 y ScrollTrigger están incluidos localmente en wwwroot/lib/gsap; las referencias de origen y licencia se encuentran en NOTICE.txt.

Verificación: compilación de PAW.Web correcta; comprobados en navegador el cambio de modo de la escena, pausa y reactivación, diseño adaptable y una ejecución de Sync con tres resultados. La escena de portada es una explicación visual; para ejecutar Sync se usa el laboratorio.
