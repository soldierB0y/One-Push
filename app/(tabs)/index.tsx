import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import database from '@/services/DatabaseService';
import analyticsService from '@/services/AnalyticsService';
import { Transaction, TransactionType } from '@/types/Transaction';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    transactionCount: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [recurringProcessed, setRecurringProcessed] = useState(0);

  // Initialize database
  useEffect(() => {
    const initDB = async () => {
      try {
        await database.initialize();
        setInitialized(true);
        await processRecurringExpenses();
        await loadData();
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
        loadData();
      }
    }, [initialized])
  );

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await database.getAllTransactions();
      setStats(analyticsService.getGeneralStats(data));
      setRecentTransactions(data.slice(0, 3));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const processRecurringExpenses = async () => {
    try {
      const dueExpenses = await database.getDueRecurringExpenses();
      if (dueExpenses.length === 0) return;

      const today = new Date().toISOString();
      let count = 0;

      for (const expense of dueExpenses) {
        await database.addTransaction({
          type: TransactionType.EXPENSE,
          amount: expense.amount,
          category: expense.category,
          description: expense.description || `Gasto recurrente: ${expense.category}`,
          date: today,
        });
        count++;
      }

      if (count > 0) {
        setRecurringProcessed(count);
      }
    } catch (error) {
      console.error('Error processing recurring expenses:', error);
    }
  };

  if (!initialized) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Cargando...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <ThemedText type="title" style={styles.greeting}>
              Bienvenido
            </ThemedText>
            <ThemedText style={styles.subtitle}>
              {format(new Date(), 'EEEE, d MMMM', { locale: es })}
            </ThemedText>
          </View>
          <View
            style={[
              styles.avatarPlaceholder,
              {
                backgroundColor: colorScheme === 'dark' ? '#333' : '#E0E0E0',
              },
            ]}
          >
            <Ionicons name="person" size={24} color="#666" />
          </View>
        </View>

        {/* Balance Card */}
        <View
          style={[
            styles.balanceCard,
            {
              backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#FAFAFA',
            },
          ]}
        >
          <View>
            <ThemedText style={styles.balanceLabel}>Balance Total</ThemedText>
            <ThemedText
              type="title"
              style={[
                styles.balanceAmount,
                {
                  color: stats.balance >= 0 ? '#4CAF50' : '#F44336',
                },
              ]}
            >
              ${stats.balance.toFixed(2)}
            </ThemedText>
          </View>
          <View
            style={[
              styles.balanceIcon,
              {
                backgroundColor: stats.balance >= 0 ? '#4CAF50' : '#F44336',
              },
            ]}
          >
            <Ionicons
              name={stats.balance >= 0 ? 'trending-up' : 'trending-down'}
              size={28}
              color="white"
            />
          </View>
        </View>

        {/* Recurring Expenses Processed Indicator */}
        {recurringProcessed > 0 && (
          <View
            style={[
              styles.recurringBanner,
              {
                backgroundColor: colorScheme === 'dark' ? '#1B3A1B' : '#E8F5E9',
              },
            ]}
          >
            <Ionicons name="repeat" size={20} color="#4CAF50" />
            <ThemedText style={styles.recurringBannerText}>
              {recurringProcessed} gasto{recurringProcessed !== 1 ? 's' : ''} recurrente{recurringProcessed !== 1 ? 's' : ''} registrado{recurringProcessed !== 1 ? 's' : ''} hoy
            </ThemedText>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            Acciones Rápidas
          </ThemedText>
          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={[
                styles.actionCard,
                styles.incomeAction,
                {
                  borderColor: colorScheme === 'dark' ? '#333' : '#E0E0E0',
                },
              ]}
              onPress={() => router.push('/transactions/add-income')}
            >
              <Ionicons name="arrow-down-circle" size={32} color="#4CAF50" />
              <ThemedText type="defaultSemiBold">Agregar Ingreso</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.actionCard,
                styles.expenseAction,
                {
                  borderColor: colorScheme === 'dark' ? '#333' : '#E0E0E0',
                },
              ]}
              onPress={() => router.push('/transactions/add-expense')}
            >
              <Ionicons name="arrow-up-circle" size={32} color="#F44336" />
              <ThemedText type="defaultSemiBold">Agregar Gasto</ThemedText>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.section}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            Resumen
          </ThemedText>
          <View style={styles.statsGrid}>
            <View
              style={[
                styles.statItem,
                {
                  backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
                },
              ]}
            >
              <Ionicons name="arrow-down-circle" size={24} color="#4CAF50" />
              <ThemedText type="defaultSemiBold" style={styles.statValue}>
                ${stats.totalIncome.toFixed(2)}
              </ThemedText>
              <ThemedText style={styles.statLabel}>Ingresos</ThemedText>
            </View>

            <View
              style={[
                styles.statItem,
                {
                  backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
                },
              ]}
            >
              <Ionicons name="arrow-up-circle" size={24} color="#F44336" />
              <ThemedText type="defaultSemiBold" style={styles.statValue}>
                ${stats.totalExpense.toFixed(2)}
              </ThemedText>
              <ThemedText style={styles.statLabel}>Gastos</ThemedText>
            </View>

            <View
              style={[
                styles.statItem,
                {
                  backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
                },
              ]}
            >
              <Ionicons name="receipt" size={24} color="#2196F3" />
              <ThemedText type="defaultSemiBold" style={styles.statValue}>
                {stats.transactionCount}
              </ThemedText>
              <ThemedText style={styles.statLabel}>Transacciones</ThemedText>
            </View>
          </View>
        </View>

        {/* Recent Transactions */}
        {recentTransactions.length > 0 && (
          <View style={styles.section}>
            <View style={styles.recentHeader}>
              <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
                Transacciones Recientes
              </ThemedText>
              <TouchableOpacity onPress={() => router.push('/transactions')}>
                <ThemedText style={{ color: '#2196F3', fontWeight: '600' }}>
                  Ver todas
                </ThemedText>
              </TouchableOpacity>
            </View>

            {recentTransactions.map((transaction, index) => {
              const isIncome = transaction.type === 'income';
              const color = isIncome ? '#4CAF50' : '#F44336';
              const date = format(parseISO(transaction.date), 'dd MMM yyyy', {
                locale: es,
              });

              return (
                <View
                  key={index}
                  style={[
                    styles.transactionItem,
                    {
                      backgroundColor:
                        colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
                    },
                  ]}
                >
                  <View style={styles.transactionLeft}>
                    <View
                      style={[
                        styles.transactionIcon,
                        {
                          backgroundColor: color + '20',
                        },
                      ]}
                    >
                      <Ionicons
                        name={
                          isIncome
                            ? 'arrow-down-circle'
                            : 'arrow-up-circle'
                        }
                        size={20}
                        color={color}
                      />
                    </View>
                    <View>
                      <ThemedText type="defaultSemiBold">
                        {transaction.category}
                      </ThemedText>
                      <ThemedText
                        style={{
                          fontSize: 12,
                          opacity: 0.6,
                        }}
                      >
                        {date}
                      </ThemedText>
                    </View>
                  </View>
                  <ThemedText
                    type="defaultSemiBold"
                    style={{
                      color: color,
                    }}
                  >
                    {isIncome ? '+' : '-'}${transaction.amount.toFixed(2)}
                  </ThemedText>
                </View>
              );
            })}
          </View>
        )}

        {/* Analyze Button */}
        <View style={styles.analyzeSection}>
          <TouchableOpacity
            style={styles.analyzeButton}
            onPress={() => router.push('/analytics')}
          >
            <Ionicons name="bar-chart" size={24} color="white" />
            <ThemedText style={styles.analyzeButtonText}>
              Ver Análisis Detallado
            </ThemedText>
          </TouchableOpacity>
        </View>

        <View style={{ height: 20 }} />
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  greeting: {
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.6,
    textTransform: 'capitalize',
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 12,
    opacity: 0.6,
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 28,
  },
  balanceIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 12,
  },
  actionGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  incomeAction: {
    borderColor: '#4CAF50',
  },
  expenseAction: {
    borderColor: '#F44336',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statItem: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 14,
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    opacity: 0.6,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  transactionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  analyzeSection: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  analyzeButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  analyzeButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  recurringBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    gap: 10,
  },
  recurringBannerText: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
});

