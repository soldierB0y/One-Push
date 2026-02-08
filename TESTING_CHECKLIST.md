# ✅ Testing Checklist - OnePush Expense Manager

## Instrucciones
Utiliza esta lista para verificar que todas las características funcionan correctamente.

---

## 📱 Pantalla de Inicio (Dashboard)

### Pantalla Carga Correctamente
- [ ] La pantalla se abre sin errores
- [ ] Se muestra el balance total
- [ ] Se muestran las estadísticas (ingresos, gastos, transacciones)

### Botones de Acción Rápida
- [ ] Botón "Agregar Ingreso" es visible y clickeable
- [ ] Botón "Agregar Gasto" es visible y clickeable
- [ ] Las últimas transacciones se muestran (si existen)
- [ ] Botón "Ver Análisis Detallado" abre la pantalla de análisis

---

## 💰 Agregar Ingresos

### Abrir Modal de Ingreso
- [ ] Presionar "Agregar Ingreso" abre un modal
- [ ] Se cierra al presionar atrás/cancelar

### Llenar Formulario
- [ ] Campo de cantidad acepta números
- [ ] Selector de categoría funciona
- [ ] Campo de descripción es opcional
- [ ] Selector de fecha abre calendario

### Validación
- [ ] No permite cantidad vacía
- [ ] No permite cantidad negativa o cero
- [ ] Categoría tiene opciones predefinidas

### Guardar Transacción
- [ ] Presionar "Agregar Ingreso" guarda el ingreso
- [ ] Se muestra confirmación (Alert)
- [ ] Se vuelve a la pantalla anterior
- [ ] La transacción aparece en la lista

---

## 💸 Agregar Gastos

### Abrir Modal de Gasto
- [ ] Presionar "Agregar Gasto" abre un modal
- [ ] Se cierra al presionar atrás/cancelar

### Llenar Formulario
- [ ] Campo de cantidad acepta números
- [ ] Selector de categoría funciona
- [ ] Campo de descripción es opcional
- [ ] Selector de fecha abre calendario

### Categorías Correctas
- [ ] Tiene categorías de gastos diferentes a ingresos
- [ ] Categorías incluyen: Alimentación, Transporte, Salud, etc.

### Guardar Transacción
- [ ] Presionar "Agregar Gasto" guarda el gasto
- [ ] Se muestra confirmación (Alert)
- [ ] Se vuelve a la pantalla anterior
- [ ] La transacción aparece en la lista

---

## 📝 Pantalla de Transacciones

### Listar Transacciones
- [ ] Se muestran todas las transacciones agregadas
- [ ] Están ordenadas por fecha (más recientes primero)
- [ ] Se muestra:
  - [ ] Categoría
  - [ ] Monto
  - [ ] Fecha
  - [ ] Descripción (si existe)
  - [ ] Ícono de tipo (ingreso/gasto)

### Colores Correctos
- [ ] Ingresos muestran en verde
- [ ] Gastos muestran en rojo

### Editar Transacción
- [ ] Presionar transacción abre modal de edición
- [ ] Se cargan los datos existentes
- [ ] Se pueden modificar campos
- [ ] Presionar "Guardar Cambios" actualiza la transacción
- [ ] Se muestra confirmación de actualización

### Eliminar Transacción
- [ ] Presionar ícono de papelera abre confirmación
- [ ] Presionar "Eliminar" en confirmación elimina la transacción
- [ ] La transacción desaparece de la lista
- [ ] Se muestra confirmación de eliminación

### Actualizar Lista
- [ ] Pull to refresh actualiza la lista
- [ ] Si no hay transacciones, se muestra mensaje vacío

---

## 📊 Pantalla de Análisis

### Cargar Datos
- [ ] La pantalla carga sin errores
- [ ] Se muestran estadísticas

### Tarjetas de Estadísticas
- [ ] Muestra "Total Ingresos" correctamente
- [ ] Muestra "Total Gastos" correctamente
- [ ] Muestra "Balance" (ingresos - gastos)
- [ ] Muestra "Promedio Mensual" de gastos

### Gráfica de Barras
- [ ] Se renderiza la gráfica (últimos 6 meses)
- [ ] Muestra barras para ingresos (verde)
- [ ] Muestra barras para gastos (rojo)
- [ ] Etiquetas de meses son correctas
- [ ] Los valores son exactos

### Gráfica de Pastel
- [ ] Se renderiza la gráfica de gastos por categoría
- [ ] Se muestran colores diferentes por categoría
- [ ] Los porcentajes son correctos
- [ ] Se muestra leyenda con categorías

### Tabla de Desglose
- [ ] Se muestra tabla con:
  - [ ] Nombre de categoría
  - [ ] Monto total
  - [ ] Porcentaje
- [ ] Está ordenada por monto (mayor a menor)
- [ ] Los valores coinciden con la gráfica

### Sin Datos
- [ ] Si no hay datos, se muestra mensaje apropiado
- [ ] Se sugiere agregar transacciones

---

## 🌙 Features Especiales

### Tema Oscuro/Claro
- [ ] La app se adapta al tema del sistema
- [ ] Colores son legibles en ambos modos
- [ ] Las gráficas se adaptan al tema

### Navegación
- [ ] Bottom tabs permiten cambiar entre pantallas
- [ ] Los tabs muestran nombres y íconos correctos
- [ ] Presionar tab cambia de pantalla

### Modales
- [ ] Los modales se abren y cierran correctamente
- [ ] El fondo se oscurece (dimmed)
- [ ] Se pueden cerrar con botón atrás

---

## 💾 Almacenamiento Local

### Persistencia de Datos
- [ ] Agregar transacción y cerrar app
- [ ] Reabrir app
- [ ] La transacción sigue ahí (se guardó en SQLite)

### Actualización de Datos
- [ ] Editar transacción persiste los cambios
- [ ] Eliminar transacción persiste la eliminación
- [ ] Estadísticas se actualizan correctamente

---

## 🎨 Interfaz y UX

### Diseño Responsivo
- [ ] La app se ve bien en diferentes tamaños
- [ ] Los elementos están bien distribuidos
- [ ] El texto es legible

### Retroalimentación Visual
- [ ] Los botones responden al presionar
- [ ] Los campos de input funcionan
- [ ] Los selectores funcionan correctamente

### Validaciones y Errores
- [ ] Mostrar error si cantidad está vacía
- [ ] Mostrar error si cantidad es negativa
- [ ] Mostrar confirmación antes de eliminar
- [ ] Mostrar confirmación después de guardar

---

## ⚡ Rendimiento

### Carga de Pantallas
- [ ] Las pantallas cargan rápidamente
- [ ] No hay lag o congelación
- [ ] Las gráficas se renderizan suavemente

### Cantidad de Datos
- [ ] La app funciona bien con 10 transacciones
- [ ] La app funciona bien con 100 transacciones
- [ ] The app funciona bien con 1000+ transacciones

---

## 🐛 Casos Especiales

### Transacciones Duplicadas
- [ ] Agregar dos ingresos iguales crea dos entradas
- [ ] Se pueden diferenciar por ID aunque sean iguales

### Ediciones de Tipo
- [ ] ¿Se puede cambiar un ingreso a gasto? (Si/No - Verificar diseño)
  - Respuesta: No, es una transacción existente que no cambia de tipo

### Fechas Futuras
- [ ] El calendario no permite seleccionar fechas futuras
- [ ] Si intentas ingresar uno, se rechaza o ajusta

### Descripciones Largas
- [ ] Las descripciones muy largas no rompen la interfaz
- [ ] Se ajustan o truncan apropiadamente

---

## 📋 Formato de Fechas

### Fechas en Transacciones
- [ ] Se muestran en formato dd/MMM/yyyy correlato
- [ ] Ej: "15 ene 2024"

### Calendarios
- [ ] El selector de fecha está en el idioma correcto
- [ ] Las fechas se formatean correctamente

---

## 📈 Cálculos Correctos

### Suma de Ingresos
- [ ] Total de ingresos es la suma correcta

### Suma de Gastos
- [ ] Total de gastos es la suma correcta

### Balance
- [ ] Balance = Ingresos - Gastos

### Promedio Mensual
- [ ] Se calcula correctamente
- [ ] Fórmula: Total de gastos / número de meses diferentes

### Porcentajes en Pastel
- [ ] Suma de todos los porcentajes = 100%
- [ ] Cada porcentaje es: (Gasto categoría / Total gastos) * 100

---

## ✅ Final Verification

Cuando hayas completado todos los tests:

- [ ] ¿La app es funcional? **SÍ / NO**
- [ ] ¿Todos los datos se guardan? **SÍ / NO**
- [ ] ¿Las gráficas son precisas? **SÍ / NO**
- [ ] ¿La interfaz es intuitiva? **SÍ / NO**
- [ ] ¿El rendimiento es bueno? **SÍ / NO**

**Resultado Final: ✅ APROBADO / ❌ NECESITA AJUSTES**

---

## 📝 Notas para Testing

Usa este espacio para anotar cualquier problema encontrado:

```
Problema 1: _________________________________
Solución: ___________________________________

Problema 2: _________________________________
Solución: ___________________________________

Problema 3: _________________________________
Solución: ___________________________________
```

---

## 🎯 Conclusión

Si todos los items están marcados con ✅, la aplicación está lista para producción.

Si hay ❌, revisa los problemas y realiza los ajustes necesarios.

**¡Gracias por testear OnePush!** 🎉
