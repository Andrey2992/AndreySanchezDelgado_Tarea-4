# Andrey Sánchez Delgado — Tarea 4

## Descripción

Este proyecto contiene las pruebas unitarias de la clase `Sync`, luego se uso **MSTest**, en el proyecto `PAW.Tasks.Tests`, agregado dentro de la solución `PAW.sln`.

La clase `Sync` se encuentra en `PAW.Tasks` e incluye los métodos `Execute`, `ExecuteEval` y `ExecuteItems`.

Como complemento, agregué un **frontend en PAW.Web** para que la presentación fuera más atractiva y permitiera probar el ejemplo desde el navegador, lo que le agregue en si fue  un formulario, una consola de resultados y animaciones con GSAP, asi mismo, profe las pruebas unitarias se ejecutan desde el Explorador de pruebas de Visual Studio.

## Abrir la solución

1. Clona o descarga este repositorio. Si descargas un ZIP, extráelo primero.
2. Abre Visual Studio y selecciona **Abrir un proyecto o una solución**.
3. Selecciona el archivo **PAW.sln** de la carpeta del proyecto.
4. Espera a que se restauren los paquetes NuGet. Si hace falta, haz clic derecho sobre la solución y selecciona **Restaurar paquetes NuGet**.

## Correr las pruebas de la tarea

1. Ve a **Prueba → Explorador de pruebas**.
2. Pulsa **Ejecutar todas las pruebas**.
3. Deben aparecer **15 pruebas aprobadas en verde**.

El archivo de las pruebas es **PAW.Tasks.Tests/SyncTests.cs**. Se comprueban el formato y el orden de los resultados, los identificadores, los casos sin iteraciones y el comportamiento de los tres métodos. La prueba del límite de `ExecuteEval` realiza 100000001 iteraciones y tarda varios segundos.

## Ejecutar Sync en consola

1. En el Explorador de soluciones, haz clic derecho en **PAW.Tasks**.
2. Selecciona **Establecer como proyecto de inicio**.
3. Presiona **Ctrl + F5**.

Se muestran líneas como `AAA - Second 1` y los resultados de los tres métodos. Las líneas de las tareas concurrentes pueden aparecer intercaladas.

## Ver el ejemplo en el navegador

1. Establece **PAW.Web** como proyecto de inicio.
2. Selecciona el perfil **http** junto al botón verde de ejecutar.
3. Presiona **Ctrl + F5**.
4. Entra a **http://localhost:5252/Sync**.
5. Escribe **3** en cantidad, **AAA** como identificador y pulsa **Ejecutar ejemplo**.

El resultado esperado es:

```text
AAA - Second 1
AAA - Second 2
AAA - Second 3
```

El formulario llama al método `ExecuteItems` original. El modo asíncrono usa `await` y el modo síncrono espera directamente a que la tarea termine. Ambos muestran la salida al finalizar. La animación de la portada es una ilustración del flujo de tareas.

Si aparece **address already in use**, cierra la otra ejecución de PAW.Web antes de iniciarla de nuevo. Cerrar únicamente la pestaña del navegador no detiene el servidor.

## Probar PAW.API

1. Establece **PAW.API** como proyecto de inicio y selecciona **http**.
2. Ejecuta con **Ctrl + F5** y abre **http://localhost:5146/swagger**.
3. En la sección **Sync**, prueba `GET /api/sync/items` con `count=3` e `identifier=AAA`.

La respuesta debe contener las tres cadenas del ejemplo anterior. `GET /api/sync/execute` ejecuta el método que escribe en la consola del servidor y devuelve una confirmación.

## Alcance de la tarea

Las pruebas de `Sync`, la consola y el laboratorio web funcionan sin una base de datos. El módulo **Productos**, conservado de las prácticas anteriores, requiere su propia base de datos SQL Server y la configuración correspondiente; no es necesario para comprobar la Tarea 4.

