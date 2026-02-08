# Especificaciones Técnicas - OnePush Expense Manager

## Arquitectura de Base de Datos

### Tabla: transactions
```sql
CREATE TABLE transactions (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,                    -- 'income' | 'expense'
  amount REAL NOT NULL,                  -- cantidad de la transacción
  category TEXT NOT NULL,                -- categoría seleccionada
  description TEXT,                      -- notas adicionales
  date TEXT NOT NULL,                    -- ISO 8601 format
  createdAt TEXT NOT NULL,               -- timestamp de creación
  updatedAt TEXT NOT NULL                -- timestamp de última actualización
);

-- Índices para mejor rendimiento
CREATE INDEX idx_transactions_date ON transactions(date);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_category ON transactions(category);
```

## Servicios Disponibles

### DatabaseService
Maneja todas las operaciones con SQLite.

**Métodos principales:**
- `initialize()`: Inicializa la base de datos
- `addTransaction(input)`: Agrega una nueva transacción
- `updateTransaction(id, input)`: Actualiza una transacción existente
- `deleteTransaction(id)`: Elimina una transacción
- `getTransaction(id)`: Obtiene una transacción por ID
- `getAllTransactions()`: Obtiene todas las transacciones ordenadas por fecha
- `getTransactionsByType(type)`: Filtra por tipo (ingreso/gasto)
- `getTransactionsByMonth(year, month)`: Obtiene transacciones de un mes específico
- `getTransactionsByCategory(category)`: Filtra por categoría
- `getAllCategories()`: Obtiene todas las categorías usadas
- `clearAllData()`: Limpia toda la base de datos

### AnalyticsService
Procesa datos y calcula estadísticas para análisis.

**Métodos disponibles:**
- `getMonthlyAnalytics(transactions, year, month)`: Resumen de un mes
- `getCategoryBreakdown(transactions, year?, month?)`: Desglose por categoría
- `getMonthlyAverageExpense(transactions)`: Promedio de gastos mensual
- `getLast6MonthsData(transactions)`: Datos de últimos 6 meses para gráficas
- `getGeneralStats(transactions)`: Estadísticas generales del usuario

## Tipos TypeScript

### TransactionType
```typescript
enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
}
```

### Transaction
```typescript
interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;              // ISO 8601
  createdAt: string;
  updatedAt: string;
}
```

### TransactionInput
```typescript
interface TransactionInput {
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
}
```

## Pantallas y Navegación

### Tab Navigator
```
(tabs)
├── index                    # HomeScreen - Dashboard
├── transactions             # TransactionsScreen - Gestión
│   ├── index               # Lista de transacciones
│   ├── add-income          # Formulario de ingreso
│   ├── add-expense         # Formulario de gasto
│   └── edit                # Edición de transacción
└── analytics               # AnalyticsScreen - Análisis
```

## Flujos de Pantalla

### Agregar Transacción
```
index/transactions 
  → [Click "Agregar Ingreso/Gasto"]
    → add-income/add-expense (Modal)
      → [Llenar formulario]
        → [Click "Agregar"]
          → Guardar en SQLite
          → Volver a transacciones
          → Refrescar lista
```

### Editar Transacción
```
transactions/index 
  → [Click en transacción]
    → edit (Modal)
      → Cargar datos existentes
      → [Modificar campos]
        → [Click "Guardar Cambios"]
          → Actualizar en SQLite
          → Volver a transacciones
```

### Ver Análisis
```
index o transactions 
  → [Click "Ver Análisis"]
    → analytics
      → Calcular estadísticas
      → Renderizar gráficas
      → Mostrar desglose
```

## Gestión de Estado

Se utilizan hooks de React nativos:
- `useState`: Para estado local de componentes
- `useEffect`: Para efectos secundarios (cargar datos)
- `useFocusEffect`: Para refrescar datos cuando la pantalla recibe foco
- `useRouter`: Para navegación
- `useLocalSearchParams`: Para parámetros de rutas

## Validaciones

### En Formularios
- Campo de cantidad: Debe ser número positivo > 0
- Campo de categoría: Selección obligatoria
- Campo de fecha: No puede ser en el futuro
- Descripción: Opcional

### En Base de Datos
- ID: UUID único generado automáticamente
- Tipo de transacción: Enum validado
- Fechas: Formato ISO 8601

## Soporte Multiidioma

Actualmente soporta:
- **Español** (es-ES): Interfaz completa en español
- Las fechas se formatean según locales
- Utiliza `date-fns` con locale de español

## Temas

La aplicación soporta:
- **Modo Claro**: Colores claros para ambientes bien iluminados
- **Modo Oscuro**: Colores oscuros para reducir fatiga visual
- Se adapta automáticamente a las preferencias del sistema

## Colores Principales

```
Ingresos:  #4CAF50 (Verde)
Gastos:    #F44336 (Rojo)
Primario:  #2196F3 (Azul)
Secundario: #FF9800 (Naranja)
```

## Rendimiento y Optimizaciones

- Índices en base de datos para consultas rápidas
- Refresh control en listas para actualización manual
- Lazy loading de transacciones
- Memoización de componentes donde sea necesario
- Aprovecha expo-sqlite para operaciones de BD eficientes

## Compatibilidad

- **Android**: 5.0+ (API 21+)
- **iOS**: 12.0+
- **Web**: Chrome, Firefox, Safari, Edge (moderno)

## Dependencias Críticas

```json
{
  "expo": "~54.0.33",
  "react-native": "0.81.5",
  "react": "19.1.0",
  "expo-sqlite": "~14.0.11",
  "react-native-chart-kit": "^6.12.0",
  "date-fns": "^3.0.0",
  "uuid": "^9.0.0"
}
```

## Seguridad

- No se almacenan credenciales
- Todos los datos son locales
- No hay comunicación con servidores externos
- Base de datos SQLite con acceso exclusivo a la app

## Testing

Para agregar pruebas unitarias:
- Usar Jest (ya configurado)
- Probar servicios de BD y análisis
- Validar cálculos de estadísticas

## Logs y Debugging

- Console.log para trazabilidad de errores
- Try-catch en operaciones críticas
- Alert para errores del usuario
- React DevTools disponible en desarrollo
