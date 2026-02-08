# OnePush - Gestor de Gastos Personales

Una aplicación móvil desarrollada con **React Native** y **Expo** para administrar tus ingresos y gastos de manera sencilla y eficiente.

## Características Principales

### 📊 Pantalla de Inicio
- Dashboard con resumen del balance total
- Estadísticas rápidas: Total de ingresos, gastos y número de transacciones
- Acceso rápido a las acciones principales (agregar ingreso/gasto)
- Últimas transacciones registradas
- Botón para acceder a análisis detallados

### 💰 Gestión de Transacciones
- **Agregar Ingresos**: Registra tus ganancias con categorías como Salario, Freelance, Venta, etc.
- **Agregar Gastos**: Controla tus gastos en categorías como Alimentación, Transporte, Salud, etc.
- **Editar Transacciones**: Modifica detalles de transacciones existentes
- **Eliminar Transacciones**: Elimina transacciones con confirmación
- **Selector de Fecha**: Elige la fecha de cada transacción
- **Descripción Opcional**: Agrega notas sobre cada transacción

### 📈 Análisis y Gráficas
- **Gráfica de Barras**: Visualiza ingresos vs gastos de los últimos 6 meses
- **Gráfica de Pastel**: Análisis de gastos por categoría
- **Estadísticas Generales**: 
  - Total de ingresos
  - Total de gastos
  - Balance neto
  - Promedio de gastos mensual
- **Desglose de Gastos**: Tabla detallada con cantidad y porcentaje por categoría

### 💾 Almacenamiento Local
- Los datos se guardan localmente en el teléfono utilizando **SQLite**
- No requiere conexión a internet
- Todos tus datos privados permanecen en tu dispositivo

## Instalación y Configuración

### Requisitos Previos
- Node.js (v14 o superior)
- npm o yarn
- Expo CLI (opcional, puede ejecutarse sin instalación global)

### Pasos de Instalación

1. **Clonar o navegar al directorio del proyecto**
```bash
cd OnePush
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Iniciar la aplicación**
```bash
npm start
```

4. **Seleccionar plataforma**
   - Para **Android**: Presiona `a`
   - Para **iOS**: Presiona `i`
   - Para **Web**: Presiona `w`

## Tecnología Utilizada

- **React Native**: Framework para desarrollo móvil
- **Expo**: Plataforma para crear aplicaciones React Native
- **TypeScript**: Tipado estático para mayor seguridad
- **SQLite** (expo-sqlite): Base de datos local
- **react-native-chart-kit**: Gráficas y visualizaciones
- **date-fns**: Manejo de fechas
- **@react-native-picker/picker**: Selectores de opciones
- **@react-native-community/datetimepicker**: Selector de fecha

## Estructura del Proyecto

```
OnePush/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx                    # Pantalla de inicio
│   │   ├── analytics.tsx                 # Pantalla de análisis
│   │   ├── transactions/
│   │   │   ├── index.tsx                 # Lista de transacciones
│   │   │   ├── add-income.tsx           # Agregar ingreso
│   │   │   ├── add-expense.tsx          # Agregar gasto
│   │   │   ├── edit.tsx                 # Editar transacción
│   │   │   └── _layout.tsx
│   │   └── _layout.tsx
│   ├── _layout.tsx
│   └── modal.tsx
├── components/                           # Componentes reutilizables
├── constants/                            # Constantes y temas
├── hooks/                                # Hooks personalizados
├── services/
│   ├── DatabaseService.ts               # Servicio de SQLite
│   └── AnalyticsService.ts              # Servicio de análisis
├── types/
│   └── Transaction.ts                    # Tipos TypeScript
└── package.json
```

## Uso de la Aplicación

### Agregar un Ingreso
1. Abre la app y ve a la pestaña "Inicio" o "Transacciones"
2. Presiona el botón **"Agregar Ingreso"**
3. Completa:
   - Cantidad
   - Categoría
   - Descripción (opcional)
   - Fecha
4. Presiona **"Agregar Ingreso"**

### Agregar un Gasto
1. Presiona el botón **"Agregar Gasto"**
2. Completa los campos (igual que ingreso)
3. Presiona **"Agregar Gasto"**

### Editar una Transacción
1. Ve a la pestaña **"Transacciones"**
2. Presiona sobre la transacción que deseas editar
3. Modifica los datos necesarios
4. Presiona **"Guardar Cambios"**

### Eliminar una Transacción
1. Ve a la pestaña **"Transacciones"**
2. Presiona el ícono de **papelera** en la transacción
3. Confirma la eliminación

### Ver Análisis
1. Presiona la pestaña **"Análisis"** o el botón **"Ver Análisis Detallado"** desde inicio
2. Visualiza:
   - Estadísticas generales en tarjetas
   - Gráfica de barras de últimos 6 meses
   - Gráfica de pastel de gastos por categoría
   - Tabla con desglose detallado

## Categorías Disponibles

### Ingresos
- Salario
- Freelance
- Venta
- Devolución
- Bono
- Inversión
- Regalo
- Otros

### Gastos
- Alimentación
- Transporte
- Salud
- Entretenimiento
- Compras
- Servicios
- Educación
- Otros

## Scripts Disponibles

```bash
# Iniciar la app en desarrollo
npm start

# Ejecutar en Android
npm run android

# Ejecutar en iOS
npm run ios

# Ejecutar en Web
npm run web

# Validar código (lint)
npm run lint

# Resetear el proyecto
npm run reset-project
```

## Notas de Desarrollo

- El código está completamente tipado con TypeScript
- Se utilizan hooks de React para la gestión de estado
- Las transacciones se guardan automáticamente en SQLite
- La UI se adapta a modo oscuro/claro según las preferencias del sistema
- Todos los datos se almacenan localmente sin necesidad de internet

## Futuras Mejoras

- Exportar datos a CSV o PDF
- Búsqueda y filtrado avanzado de transacciones
- Presupuestos y metas de gastos
- Notificaciones de límites de gastos
- Sincronización en la nube (opcional)
- Búsqueda por fecha rango

## Licencia

Este proyecto está disponible para uso personal y educativo.

## Soporte

Para reportar problemas o sugerencias, por favor contacta al desarrollador.

---

**¡Disfruta controlando tus finanzas personales!** 💪
