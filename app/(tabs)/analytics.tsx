import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import database from '@/services/DatabaseService';
import analyticsService from '@/services/AnalyticsService';
import { Transaction, TransactionType } from '@/types/Transaction';
import { Picker } from '@react-native-picker/picker';
import { format, parseISO, startOfYear, subMonths, startOfMonth, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  BarChart,
  PieChart,
  ChartConfig,
} from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

type TimeRange = '1m' | '3m' | '6m' | 'year' | 'all';

const TIME_RANGES: { label: string; value: TimeRange }[] = [
  { label: 'Último mes', value: '1m' },
  { label: 'Últimos 3 meses', value: '3m' },
  { label: 'Últimos 6 meses', value: '6m' },
  { label: 'Este año', value: 'year' },
  { label: 'Todo', value: 'all' },
];

function getDateRange(range: TimeRange): Date {
  const now = new Date();
  switch (range) {
    case '1m':
      return subMonths(startOfMonth(now), 0);
    case '3m':
      return subMonths(startOfMonth(now), 2);
    case '6m':
      return subMonths(startOfMonth(now), 5);
    case 'year':
      return startOfYear(now);
    case 'all':
      return new Date(2000, 0, 1);
  }
}

function getMonthsInRange(range: TimeRange): { key: string; label: string }[] {
  const now = new Date();
  const months: { key: string; label: string }[] = [];

  if (range === 'all') {
    const years = new Set<number>();
    for (let y = now.getFullYear(); y >= now.getFullYear() - 5; y--) {
      years.add(y);
    }
    for (const y of years) {
      for (let m = 0; m < 12; m++) {
        const d = new Date(y, m);
        months.push({
          key: format(d, 'yyyy-MM'),
          label: format(d, 'MMM yy', { locale: es }),
        });
      }
    }
    return months.slice(-24);
  }

  const startDate = getDateRange(range);
  const current = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth(), 1);

  while (current <= end) {
    months.push({
      key: format(current, 'yyyy-MM'),
      label: format(current, 'MMM', { locale: es }),
    });
    current.setMonth(current.getMonth() + 1);
  }

  return months;
}

export default function AnalyticsScreen() {
  const colorScheme = useColorScheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('6m');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    const initDB = async () => {
      try {
        await database.initialize();
        setInitialized(true);
        await loadTransactions();
      } catch (error) {
        console.error('Failed to initialize database:', error);
      }
    };
    initDB();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (initialized) {
        loadTransactions();
      }
    }, [initialized])
  );

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const data = await database.getAllTransactions();
      setTransactions(data);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = useMemo(() => {
    const cats = new Set<string>();
    transactions.forEach((t) => cats.add(t.category));
    return Array.from(cats).sort();
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const startDate = getDateRange(timeRange);
    return transactions.filter((t) => {
      const date = parseISO(t.date);
      if (date < startDate) return false;
      if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;
      return true;
    });
  }, [transactions, timeRange, selectedCategory]);

  const stats = analyticsService.getGeneralStats(filteredTransactions);
  const categoryBreakdown = analyticsService.getCategoryBreakdown(filteredTransactions);
  const avgMonthlyExpense = analyticsService.getMonthlyAverageExpense(filteredTransactions);

  const monthsInRange = useMemo(() => getMonthsInRange(timeRange), [timeRange]);

  const barData = useMemo(() => {
    const data: { [key: string]: { income: number; expense: number } } = {};
    monthsInRange.forEach((m) => {
      data[m.key] = { income: 0, expense: 0 };
    });

    filteredTransactions.forEach((t) => {
      const monthKey = format(parseISO(t.date), 'yyyy-MM');
      if (data[monthKey]) {
        if (t.type === TransactionType.INCOME) {
          data[monthKey].income += t.amount;
        } else {
          data[monthKey].expense += t.amount;
        }
      }
    });

    return {
      labels: monthsInRange.map((m) => m.label),
      datasets: [
        {
          label: 'Ingresos',
          data: monthsInRange.map((m) => data[m.key].income),
          color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
          barPercentage: 0.4,
        },
        {
          label: 'Gastos',
          data: monthsInRange.map((m) => data[m.key].expense),
          color: (opacity = 1) => `rgba(244, 67, 54, ${opacity})`,
          barPercentage: 0.4,
        },
      ],
    };
  }, [filteredTransactions, monthsInRange]);

  if (!initialized) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Cargando datos...</ThemedText>
      </ThemedView>
    );
  }

  const chartConfig: ChartConfig = {
    backgroundGradientFrom: colorScheme === 'dark' ? '#1E1E1E' : '#FFFFFF',
    backgroundGradientTo: colorScheme === 'dark' ? '#1E1E1E' : '#FFFFFF',
    color: (opacity = 1) => colorScheme === 'dark' ? `rgba(255, 255, 255, ${opacity})` : `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => colorScheme === 'dark' ? `rgba(255, 255, 255, ${opacity})` : `rgba(0, 0, 0, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
    decimalPlaces: 0,
  };

  const pieChartData = categoryBreakdown.slice(0, 5).map((item, index) => {
    const colors = [
      '#FF6B6B',
      '#4ECDC4',
      '#45B7D1',
      '#FFA07A',
      '#98D8C8',
    ];
    return {
      name: item.category,
      amount: item.total,
      color: colors[index % colors.length],
      legendFontColor: colorScheme === 'dark' ? '#FFF' : '#000',
      legendFontSize: 12,
    };
  });

  const pieChartDataFormatted =
    pieChartData.length > 0
      ? pieChartData
      : [
          {
            name: 'Sin datos',
            amount: 1,
            color: '#DDD',
            legendFontColor: colorScheme === 'dark' ? '#FFF' : '#000',
            legendFontSize: 12,
          },
        ];

  const barChartTitle = TIME_RANGES.find((r) => r.value === timeRange)?.label ?? 'Ingresos vs Gastos';

  const pickerBg = colorScheme === 'dark' ? '#1E1E1E' : '#F9F9F9';
  const pickerBorder = colorScheme === 'dark' ? '#333' : '#DDD';

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          Análisis
        </ThemedText>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Filters */}
        <View style={styles.filtersRow}>
          <View style={[styles.filterPickerWrapper, { borderColor: pickerBorder, backgroundColor: pickerBg }]}>
            <Picker
              selectedValue={timeRange}
              onValueChange={(value) => setTimeRange(value as TimeRange)}
              style={styles.filterPicker}
            >
              {TIME_RANGES.map((r) => (
                <Picker.Item key={r.value} label={r.label} value={r.value} />
              ))}
            </Picker>
          </View>

          <View style={[styles.filterPickerWrapper, { borderColor: pickerBorder, backgroundColor: pickerBg }]}>
            <Picker
              selectedValue={selectedCategory}
              onValueChange={(value) => setSelectedCategory(value)}
              style={styles.filterPicker}
            >
              <Picker.Item label="Todas las categorías" value="all" />
              {categories.map((cat) => (
                <Picker.Item key={cat} label={cat} value={cat} />
              ))}
            </Picker>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
              },
            ]}
          >
            <View style={styles.statCardIcon}>
              <Ionicons name="arrow-down-circle" size={24} color="#4CAF50" />
            </View>
            <View style={styles.statCardContent}>
              <ThemedText type="defaultSemiBold" style={styles.statLabel}>
                Total Ingresos
              </ThemedText>
              <ThemedText
                type="defaultSemiBold"
                style={[styles.statValue, { color: '#4CAF50' }]}
              >
                ${stats.totalIncome.toFixed(2)}
              </ThemedText>
            </View>
          </View>

          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
              },
            ]}
          >
            <View style={styles.statCardIcon}>
              <Ionicons name="arrow-up-circle" size={24} color="#F44336" />
            </View>
            <View style={styles.statCardContent}>
              <ThemedText type="defaultSemiBold" style={styles.statLabel}>
                Total Gastos
              </ThemedText>
              <ThemedText
                type="defaultSemiBold"
                style={[styles.statValue, { color: '#F44336' }]}
              >
                ${stats.totalExpense.toFixed(2)}
              </ThemedText>
            </View>
          </View>

          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
              },
            ]}
          >
            <View style={styles.statCardIcon}>
              <Ionicons
                name={stats.balance >= 0 ? 'trending-up' : 'trending-down'}
                size={24}
                color={stats.balance >= 0 ? '#4CAF50' : '#F44336'}
              />
            </View>
            <View style={styles.statCardContent}>
              <ThemedText type="defaultSemiBold" style={styles.statLabel}>
                Balance
              </ThemedText>
              <ThemedText
                type="defaultSemiBold"
                style={[
                  styles.statValue,
                  {
                    color: stats.balance >= 0 ? '#4CAF50' : '#F44336',
                  },
                ]}
              >
                ${stats.balance.toFixed(2)}
              </ThemedText>
            </View>
          </View>

          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
              },
            ]}
          >
            <View style={styles.statCardIcon}>
              <Ionicons name="calendar" size={24} color="#FF9800" />
            </View>
            <View style={styles.statCardContent}>
              <ThemedText type="defaultSemiBold" style={styles.statLabel}>
                Prom. Mensual
              </ThemedText>
              <ThemedText
                type="defaultSemiBold"
                style={[styles.statValue, { color: '#FF9800' }]}
              >
                ${avgMonthlyExpense.toFixed(2)}
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Charts Section */}
        {filteredTransactions.length > 0 ? (
          <>
            {/* Bar Chart */}
            <View style={styles.chartSection}>
              <ThemedText type="defaultSemiBold" style={styles.chartTitle}>
                {barChartTitle}
              </ThemedText>
              <View style={styles.chartContainer}>
                <BarChart
                  data={barData}
                  width={screenWidth - 40}
                  height={300}
                  chartConfig={chartConfig}
                  verticalLabelRotation={monthsInRange.length > 6 ? 45 : 0}
                />
              </View>
            </View>

            {/* Pie Chart */}
            {categoryBreakdown.length > 0 && (
              <View style={styles.chartSection}>
                <ThemedText type="defaultSemiBold" style={styles.chartTitle}>
                  Gastos por Categoría
                </ThemedText>
                <View style={styles.chartContainer}>
                  <PieChart
                    data={pieChartDataFormatted}
                    width={screenWidth - 40}
                    height={220}
                    chartConfig={chartConfig}
                    accessor={'amount'}
                    backgroundColor={'transparent'}
                    paddingLeft={'15'}
                    hasLegend={false}
                    absolute
                  />
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 8, gap: 12 }}>
                  {pieChartDataFormatted.map((item, index) => (
                    <View key={index} style={{ flexDirection: 'row', alignItems: 'center', marginRight: 8, marginBottom: 4 }}>
                      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: item.color, marginRight: 6 }} />
                      <ThemedText style={{ fontSize: 12 }}>
                        {item.name} (${item.amount.toFixed(2)})
                      </ThemedText>
                    </View>
                  ))}
                </View>

                {/* Category Breakdown Table */}
                <View style={styles.tableSection}>
                  <ThemedText
                    type="defaultSemiBold"
                    style={styles.tableSectionTitle}
                  >
                    Desglose de Gastos
                  </ThemedText>
                  {categoryBreakdown.map((item, index) => (
                    <View
                      key={index}
                      style={[
                        styles.tableRow,
                        {
                          backgroundColor:
                            colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
                        },
                      ]}
                    >
                      <ThemedText style={styles.categoryName}>
                        {item.category}
                      </ThemedText>
                      <View style={styles.categoryStats}>
                        <ThemedText
                          type="defaultSemiBold"
                          style={styles.categoryAmount}
                        >
                          ${item.total.toFixed(2)}
                        </ThemedText>
                        <ThemedText style={styles.categoryPercentage}>
                          {item.percentage.toFixed(1)}%
                        </ThemedText>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons
              name="bar-chart-outline"
              size={48}
              color={colorScheme === 'dark' ? '#666' : '#CCC'}
            />
            <ThemedText style={styles.emptyText}>
              No hay datos para los filtros seleccionados
            </ThemedText>
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    marginBottom: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  filterPickerWrapper: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
    minHeight: 48,
  },
  filterPicker: {
    height: 48,
    fontSize: 16,
  },
  statsContainer: {
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 12,
  },
  statCardIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
  },
  statCardContent: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.6,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
  },
  chartSection: {
    marginBottom: 32,
  },
  chartTitle: {
    fontSize: 16,
    marginBottom: 12,
  },
  chartContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  tableSection: {
    gap: 8,
  },
  tableSectionTitle: {
    fontSize: 14,
    marginBottom: 10,
  },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  categoryName: {
    fontSize: 14,
  },
  categoryStats: {
    alignItems: 'flex-end',
  },
  categoryAmount: {
    fontSize: 14,
    color: '#F44336',
  },
  categoryPercentage: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    opacity: 0.6,
  },
});
