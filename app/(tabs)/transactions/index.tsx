import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import database from '@/services/DatabaseService';
import { Transaction, TransactionType } from '@/types/Transaction';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

export default function TransactionsScreen() {
  const router = useRouter();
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
        Alert.alert('Error', 'No se pudo inicializar la base de datos');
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
      Alert.alert('Error', 'No se pudieron cargar las transacciones');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTransaction = (id: string) => {
    Alert.alert(
      'Eliminar transacción',
      '¿Estás seguro de que deseas eliminar esta transacción?',
      [
        { text: 'Cancelar', onPress: () => {}, style: 'cancel' },
        {
          text: 'Eliminar',
          onPress: async () => {
            try {
              await database.deleteTransaction(id);
              await loadTransactions();
              Alert.alert('Éxito', 'Transacción eliminada correctamente');
            } catch (error) {
              console.error('Error deleting transaction:', error);
              Alert.alert('Error', 'No se pudo eliminar la transacción');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const renderTransactionItem = ({ item }: { item: Transaction }) => {
    const isIncome = item.type === TransactionType.INCOME;
    const color = isIncome ? '#4CAF50' : '#F44336';
    const date = format(parseISO(item.date), 'dd MMM yyyy', { locale: es });

    return (
      <TouchableOpacity
        style={[
          styles.transactionItem,
          { backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5' },
        ]}
        onPress={() =>
          router.push({
            pathname: '/transactions/edit',
            params: { id: item.id },
          })
        }
      >
        <View style={styles.transactionLeft}>
          <View
            style={[
              styles.categoryIcon,
              {
                backgroundColor: color + '20',
              },
            ]}
          >
            <Ionicons
              name={isIncome ? 'arrow-down-circle' : 'arrow-up-circle'}
              size={24}
              color={color}
            />
          </View>
          <View style={styles.transactionInfo}>
            <ThemedText type="defaultSemiBold">{item.category}</ThemedText>
            <ThemedText
              type="default"
              style={{
                fontSize: 12,
                opacity: 0.6,
              }}
            >
              {item.description || 'Sin descripción'} • {date}
            </ThemedText>
          </View>
        </View>
        <View style={styles.transactionRight}>
          <ThemedText
            type="defaultSemiBold"
            style={{
              color: color,
              fontSize: 16,
            }}
          >
            {isIncome ? '+' : '-'}${item.amount.toFixed(2)}
          </ThemedText>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteTransaction(item.id)}
          >
            <Ionicons name="trash-outline" size={16} color="#F44336" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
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
      <View style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          Transacciones
        </ThemedText>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.incomeButton]}
          onPress={() => router.push('/transactions/add-income')}
        >
          <Ionicons name="arrow-down-circle" size={24} color="white" />
          <ThemedText style={styles.buttonText}>Agregar Ingreso</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.expenseButton]}
          onPress={() => router.push('/transactions/add-expense')}
        >
          <Ionicons name="arrow-up-circle" size={24} color="white" />
          <ThemedText style={styles.buttonText}>Agregar Gasto</ThemedText>
        </TouchableOpacity>
      </View>

      <View style={styles.listContainer}>
        {transactions.length === 0 ? (
          <ThemedView style={styles.emptyState}>
            <Ionicons
              name="receipt-outline"
              size={48}
              color={colorScheme === 'dark' ? '#666' : '#CCC'}
            />
            <ThemedText style={styles.emptyText}>
              No hay transacciones aún
            </ThemedText>
          </ThemedView>
        ) : (
          <FlatList
            data={transactions}
            renderItem={renderTransactionItem}
            keyExtractor={item => item.id}
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={loadTransactions} />
            }
            scrollEnabled={false}
          />
        )}
      </View>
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
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  incomeButton: {
    backgroundColor: '#4CAF50',
  },
  expenseButton: {
    backgroundColor: '#F44336',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 8,
    borderRadius: 8,
  },
  transactionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transactionInfo: {
    flex: 1,
  },
  transactionRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
  deleteButton: {
    padding: 4,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    opacity: 0.6,
  },
});
