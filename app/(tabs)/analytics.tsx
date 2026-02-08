import React, { useState, useCallback, useEffect } from 'react';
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
import { Transaction } from '@/types/Transaction';
import {
  BarChart,
  PieChart,
  ChartConfig,
} from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

export default function AnalyticsScreen() {
  const colorScheme = useColorScheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Initialize database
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

  // Reload data when screen is focused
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

  if (!initialized) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Cargando datos...</ThemedText>
      </ThemedView>
    );
  }

  // Calculate analytics
  const stats = analyticsService.getGeneralStats(transactions);
  const last6Months = analyticsService.getLast6MonthsData(transactions);
  const categoryBreakdown = analyticsService.getCategoryBreakdown(transactions);
  const avgMonthlyExpense = analyticsService.getMonthlyAverageExpense(transactions);

  // Prepare chart data
  const chartConfig: ChartConfig = {
    backgroundGradientFrom: colorScheme === 'dark' ? '#1E1E1E' : '#FFFFFF',
    backgroundGradientTo: colorScheme === 'dark' ? '#1E1E1E' : '#FFFFFF',
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
    decimalPlaces: 0,
  };

  // Bar chart data
  const barChartData = {
    labels: last6Months.map(d => d.month),
    datasets: [
      {
        label: 'Ingresos',
        data: last6Months.map(d => d.income),
        color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
        barPercentage: 0.4,
      },
      {
        label: 'Gastos',
        data: last6Months.map(d => d.expense),
        color: (opacity = 1) => `rgba(244, 67, 54, ${opacity})`,
        barPercentage: 0.4,
      },
    ],
  };

  // Pie chart data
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

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          Análisis
        </ThemedText>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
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
        {transactions.length > 0 ? (
          <>
            {/* Bar Chart */}
            <View style={styles.chartSection}>
              <ThemedText type="defaultSemiBold" style={styles.chartTitle}>
                Últimos 6 Meses
              </ThemedText>
              <View style={styles.chartContainer}>
                <BarChart
                  data={barChartData}
                  width={screenWidth - 40}
                  height={300}
                  chartConfig={chartConfig}
                  verticalLabelRotation={0}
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
                    center={[screenWidth / 4, 0]}
                    absolute
                  />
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
              Agrega transacciones para ver análisis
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
