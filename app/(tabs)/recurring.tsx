import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Modal,
  Alert,
  Switch,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import database from '@/services/DatabaseService';
import { RecurringExpense, RecurringFrequency } from '@/types/Transaction';
import { Picker } from '@react-native-picker/picker';

const EXPENSE_CATEGORIES = [
  'Alimentación',
  'Transporte',
  'Salud',
  'Entretenimiento',
  'Compras',
  'Servicios',
  'Educación',
  'Otros',
];

const FREQUENCIES: { label: string; value: RecurringFrequency }[] = [
  { label: 'Diario', value: 'daily' },
  { label: 'Semanal', value: 'weekly' },
  { label: 'Mensual', value: 'monthly' },
  { label: 'Anual', value: 'yearly' },
];

const WEEKDAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const FREQUENCY_ICONS: Record<RecurringFrequency, string> = {
  daily: 'calendar',
  weekly: 'calendar-outline',
  monthly: 'calendar',
  yearly: 'calendar',
};

const FREQUENCY_LABELS: Record<RecurringFrequency, string> = {
  daily: 'Diario',
  weekly: 'Semanal',
  monthly: 'Mensual',
  yearly: 'Anual',
};

export default function RecurringScreen() {
  const colorScheme = useColorScheme();
  const [expenses, setExpenses] = useState<RecurringExpense[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const [formCategory, setFormCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [formAmount, setFormAmount] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formFrequency, setFormFrequency] = useState<RecurringFrequency>('monthly');
  const [formDayOfMonth, setFormDayOfMonth] = useState('1');
  const [formDayOfWeek, setFormDayOfWeek] = useState('1');

  useEffect(() => {
    const initDB = async () => {
      try {
        await database.initialize();
        setInitialized(true);
        await loadExpenses();
      } catch (error) {
        console.error('Failed to initialize database:', error);
      }
    };
    initDB();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (initialized) {
        loadExpenses();
      }
    }, [initialized])
  );

  const loadExpenses = async () => {
    try {
      setLoading(true);
      const data = await database.getAllRecurringExpenses();
      setExpenses(data);
    } catch (error) {
      console.error('Error loading recurring expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormCategory(EXPENSE_CATEGORIES[0]);
    setFormAmount('');
    setFormDescription('');
    setFormFrequency('monthly');
    setFormDayOfMonth('1');
    setFormDayOfWeek('1');
  };

  const handleAdd = async () => {
    if (!formAmount || parseFloat(formAmount) <= 0) {
      Alert.alert('Error', 'Por favor ingresa una cantidad válida');
      return;
    }

    if (formFrequency === 'monthly' && (!formDayOfMonth || parseInt(formDayOfMonth) < 1 || parseInt(formDayOfMonth) > 31)) {
      Alert.alert('Error', 'El día del mes debe ser entre 1 y 31');
      return;
    }

    try {
      setLoading(true);
      await database.addRecurringExpense({
        category: formCategory,
        amount: parseFloat(formAmount),
        description: formDescription,
        frequency: formFrequency,
        dayOfMonth: formFrequency === 'monthly' ? parseInt(formDayOfMonth) : undefined,
        dayOfWeek: formFrequency === 'weekly' ? parseInt(formDayOfWeek) : undefined,
      });
      resetForm();
      setModalVisible(false);
      await loadExpenses();
    } catch (error) {
      console.error('Error adding recurring expense:', error);
      Alert.alert('Error', 'No se pudo agregar el gasto recurrente');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await database.toggleRecurringExpense(id);
      await loadExpenses();
    } catch (error) {
      console.error('Error toggling recurring expense:', error);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Eliminar Gasto Recurrente',
      '¿Estás seguro de que deseas eliminar este gasto recurrente?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await database.deleteRecurringExpense(id);
              await loadExpenses();
            } catch (error) {
              console.error('Error deleting recurring expense:', error);
            }
          },
        },
      ]
    );
  };

  const getFrequencyDetail = (item: RecurringExpense): string => {
    if (item.frequency === 'weekly' && item.dayOfWeek !== undefined) {
      return `${WEEKDAYS[item.dayOfWeek]}`;
    }
    if (item.frequency === 'monthly' && item.dayOfMonth !== undefined) {
      return `Día ${item.dayOfMonth}`;
    }
    return '';
  };

  const renderItem = ({ item }: { item: RecurringExpense }) => (
    <View
      style={[
        styles.expenseItem,
        {
          backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F5F5F5',
          opacity: item.isActive ? 1 : 0.5,
        },
      ]}
    >
      <View style={styles.expenseLeft}>
        <View style={[styles.expenseIcon, { backgroundColor: '#F4433620' }]}>
          <Ionicons name="repeat" size={20} color="#F44336" />
        </View>
        <View style={styles.expenseInfo}>
          <ThemedText type="defaultSemiBold">{item.category}</ThemedText>
          {item.description ? (
            <ThemedText style={styles.description}>{item.description}</ThemedText>
          ) : null}
          <View style={styles.frequencyRow}>
            <Ionicons
              name={FREQUENCY_ICONS[item.frequency] as any}
              size={12}
              color="#2196F3"
            />
            <ThemedText style={styles.frequencyText}>
              {FREQUENCY_LABELS[item.frequency]}
              {getFrequencyDetail(item) ? ` · ${getFrequencyDetail(item)}` : ''}
            </ThemedText>
          </View>
        </View>
      </View>
      <View style={styles.expenseRight}>
        <ThemedText type="defaultSemiBold" style={styles.amount}>
          -${item.amount.toFixed(2)}
        </ThemedText>
        <View style={styles.controlsRow}>
          <Switch
            value={item.isActive}
            onValueChange={() => handleToggle(item.id)}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
            thumbColor={item.isActive ? '#FFF' : '#f4f3f4'}
          />
          <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={18} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (!initialized) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Cargando...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <ThemedText type="title">Gastos Frecuentes</ThemedText>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            resetForm();
            setModalVisible(true);
          }}
        >
          <Ionicons name="add" size={28} color="white" />
        </TouchableOpacity>
      </View>

      {/* List */}
      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="repeat" size={48} color="#CCC" />
            <ThemedText style={styles.emptyText}>
              No hay gastos frecuentes
            </ThemedText>
            <ThemedText style={styles.emptySubtext}>
              Toca + para agregar uno
            </ThemedText>
          </View>
        }
      />

      {/* Add Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <ThemedView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Ionicons name="close" size={24} color="#F44336" />
            </TouchableOpacity>
            <ThemedText type="defaultSemiBold">Agregar Gasto Frecuente</ThemedText>
            <View style={{ width: 24 }} />
          </View>

          <FlatList
            data={[{}]}
            keyExtractor={() => 'form'}
            renderItem={() => (
              <View style={styles.form}>
                {/* Amount */}
                <View style={styles.section}>
                  <ThemedText type="defaultSemiBold" style={styles.label}>
                    Monto
                  </ThemedText>
                  <View
                    style={[
                      styles.inputContainer,
                      {
                        borderColor: colorScheme === 'dark' ? '#333' : '#DDD',
                        backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F9F9F9',
                      },
                    ]}
                  >
                    <ThemedText style={styles.currencySymbol}>$</ThemedText>
                    <TextInput
                      style={[styles.input, { color: colorScheme === 'dark' ? '#FFF' : '#000' }]}
                      placeholder="0.00"
                      placeholderTextColor={colorScheme === 'dark' ? '#666' : '#999'}
                      keyboardType="decimal-pad"
                      value={formAmount}
                      onChangeText={setFormAmount}
                    />
                  </View>
                </View>

                {/* Category */}
                <View style={styles.section}>
                  <ThemedText type="defaultSemiBold" style={styles.label}>
                    Categoría
                  </ThemedText>
                  <View
                    style={[
                      styles.pickerContainer,
                      {
                        borderColor: colorScheme === 'dark' ? '#333' : '#DDD',
                        backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F9F9F9',
                      },
                    ]}
                  >
                    <Picker
                      selectedValue={formCategory}
                      onValueChange={setFormCategory}
                      style={styles.picker}
                    >
                      {EXPENSE_CATEGORIES.map((cat) => (
                        <Picker.Item key={cat} label={cat} value={cat} />
                      ))}
                    </Picker>
                  </View>
                </View>

                {/* Description */}
                <View style={styles.section}>
                  <ThemedText type="defaultSemiBold" style={styles.label}>
                    Descripción (Opcional)
                  </ThemedText>
                  <View
                    style={[
                      styles.inputContainer,
                      styles.descriptionInput,
                      {
                        borderColor: colorScheme === 'dark' ? '#333' : '#DDD',
                        backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F9F9F9',
                      },
                    ]}
                  >
                    <TextInput
                      style={[styles.input, { flex: 1, color: colorScheme === 'dark' ? '#FFF' : '#000' }]}
                      placeholder="Añade notas..."
                      placeholderTextColor={colorScheme === 'dark' ? '#666' : '#999'}
                      value={formDescription}
                      onChangeText={setFormDescription}
                      multiline
                      numberOfLines={3}
                    />
                  </View>
                </View>

                {/* Frequency */}
                <View style={styles.section}>
                  <ThemedText type="defaultSemiBold" style={styles.label}>
                    Frecuencia
                  </ThemedText>
                  <View
                    style={[
                      styles.pickerContainer,
                      {
                        borderColor: colorScheme === 'dark' ? '#333' : '#DDD',
                        backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F9F9F9',
                      },
                    ]}
                  >
                    <Picker
                      selectedValue={formFrequency}
                      onValueChange={(val: RecurringFrequency) => setFormFrequency(val)}
                      style={styles.picker}
                    >
                      {FREQUENCIES.map((f) => (
                        <Picker.Item key={f.value} label={f.label} value={f.value} />
                      ))}
                    </Picker>
                  </View>
                </View>

                {/* Day of Month - only for monthly */}
                {formFrequency === 'monthly' && (
                  <View style={styles.section}>
                    <ThemedText type="defaultSemiBold" style={styles.label}>
                      Día del Mes (1-31)
                    </ThemedText>
                    <View
                      style={[
                        styles.inputContainer,
                        {
                          borderColor: colorScheme === 'dark' ? '#333' : '#DDD',
                          backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F9F9F9',
                        },
                      ]}
                    >
                      <TextInput
                        style={[styles.input, { color: colorScheme === 'dark' ? '#FFF' : '#000' }]}
                        placeholder="1"
                        placeholderTextColor={colorScheme === 'dark' ? '#666' : '#999'}
                        keyboardType="number-pad"
                        value={formDayOfMonth}
                        onChangeText={setFormDayOfMonth}
                      />
                    </View>
                  </View>
                )}

                {/* Day of Week - only for weekly */}
                {formFrequency === 'weekly' && (
                  <View style={styles.section}>
                    <ThemedText type="defaultSemiBold" style={styles.label}>
                      Día de la Semana
                    </ThemedText>
                    <View
                      style={[
                        styles.pickerContainer,
                        {
                          borderColor: colorScheme === 'dark' ? '#333' : '#DDD',
                          backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F9F9F9',
                        },
                      ]}
                    >
                      <Picker
                        selectedValue={formDayOfWeek}
                        onValueChange={setFormDayOfWeek}
                        style={styles.picker}
                      >
                        {WEEKDAYS.map((day, index) => (
                          <Picker.Item key={index} label={day} value={String(index)} />
                        ))}
                      </Picker>
                    </View>
                  </View>
                )}
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 100 }}
          />

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => setModalVisible(false)}
            >
              <ThemedText style={styles.cancelButtonText}>Cancelar</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.submitButton, loading && styles.buttonDisabled]}
              onPress={handleAdd}
              disabled={loading}
            >
              <ThemedText style={styles.submitButtonText}>
                {loading ? 'Guardando...' : 'Agregar'}
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  addButton: {
    backgroundColor: '#F44336',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  expenseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 10,
  },
  expenseLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  expenseIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expenseInfo: {
    flex: 1,
  },
  description: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 2,
  },
  frequencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  frequencyText: {
    fontSize: 12,
    color: '#2196F3',
  },
  expenseRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
  amount: {
    color: '#F44336',
    fontSize: 16,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  deleteBtn: {
    padding: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    opacity: 0.5,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.4,
  },
  // Modal
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  form: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 8,
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  descriptionInput: {
    alignItems: 'flex-start',
    paddingTop: 10,
    paddingBottom: 10,
    minHeight: 80,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#DDD',
  },
  cancelButtonText: {
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#F44336',
  },
  submitButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
