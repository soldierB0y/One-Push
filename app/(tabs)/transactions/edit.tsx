import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import database from '@/services/DatabaseService';
import { Transaction, TransactionType } from '@/types/Transaction';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { format, parseISO } from 'date-fns';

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

const INCOME_CATEGORIES = [
  'Salario',
  'Freelance',
  'Venta',
  'Devolución',
  'Bono',
  'Inversión',
  'Regalo',
  'Otros',
];

export default function EditTransactionScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadTransaction = async () => {
      try {
        if (!id) throw new Error('No transaction ID provided');
        const data = await database.getTransaction(id as string);
        if (!data) {
          Alert.alert('Error', 'Transacción no encontrada');
          router.back();
          return;
        }
        setTransaction(data);
        setAmount(data.amount.toString());
        setCategory(data.category);
        setDescription(data.description || '');
        setDate(parseISO(data.date));
      } catch (error) {
        console.error('Error loading transaction:', error);
        Alert.alert('Error', 'No se pudo cargar la transacción');
      } finally {
        setLoading(false);
      }
    };
    loadTransaction();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleDateChange = (event: any, selectedDate: any) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleUpdateTransaction = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Por favor ingresa una cantidad válida');
      return;
    }

    try {
      setSaving(true);
      await database.updateTransaction(id as string, {
        amount: parseFloat(amount),
        category,
        description,
        date: date.toISOString(),
        type: transaction!.type,
      });
      Alert.alert('Éxito', 'Transacción actualizada correctamente');
      router.back();
    } catch (error) {
      console.error('Error updating transaction:', error);
      Alert.alert('Error', 'No se pudo actualizar la transacción');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  if (!transaction) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Transacción no encontrada</ThemedText>
      </ThemedView>
    );
  }

  const isIncome = transaction.type === TransactionType.INCOME;
  const categories = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const headerColor = isIncome ? '#4CAF50' : '#F44336';

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { borderBottomColor: headerColor }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={headerColor} />
        </TouchableOpacity>
        <ThemedText type="title">Editar Transacción</ThemedText>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
        {/* Type Badge */}
        <View style={styles.section}>
          <View
            style={[
              styles.typeBadge,
              {
                backgroundColor: isIncome ? '#4CAF50' : '#F44336',
              },
            ]}
          >
            <Ionicons
              name={isIncome ? 'arrow-down-circle' : 'arrow-up-circle'}
              size={20}
              color="white"
            />
            <ThemedText style={styles.typeBadgeText}>
              {isIncome ? 'Ingreso' : 'Gasto'}
            </ThemedText>
          </View>
        </View>

        {/* Amount */}
        <View style={styles.section}>
          <ThemedText type="defaultSemiBold" style={styles.label}>
            Cantidad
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
              style={[
                styles.input,
                {
                  color: colorScheme === 'dark' ? '#FFF' : '#000',
                },
              ]}
              placeholder="0.00"
              placeholderTextColor={colorScheme === 'dark' ? '#666' : '#999'}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
              editable={!saving}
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
              selectedValue={category}
              onValueChange={setCategory}
              enabled={!saving}
              style={[
                styles.picker,
                {
                  color: colorScheme === 'dark' ? '#FFF' : '#000',
                },
              ]}
            >
              {categories.map(cat => (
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
              style={[
                styles.input,
                { flex: 1 },
                {
                  color: colorScheme === 'dark' ? '#FFF' : '#000',
                },
              ]}
              placeholder="Añade notas..."
              placeholderTextColor={colorScheme === 'dark' ? '#666' : '#999'}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              editable={!saving}
            />
          </View>
        </View>

        {/* Date */}
        <View style={styles.section}>
          <ThemedText type="defaultSemiBold" style={styles.label}>
            Fecha
          </ThemedText>
          <TouchableOpacity
            style={[
              styles.dateButton,
              {
                borderColor: colorScheme === 'dark' ? '#333' : '#DDD',
                backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#F9F9F9',
              },
            ]}
            onPress={() => setShowDatePicker(true)}
            disabled={saving}
          >
            <Ionicons
              name="calendar"
              size={20}
              color={colorScheme === 'dark' ? '#999' : '#666'}
            />
            <ThemedText style={{ flex: 1, marginLeft: 12 }}>
              {format(date, 'dd/MM/yyyy')}
            </ThemedText>
          </TouchableOpacity>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={() => router.back()}
          disabled={saving}
        >
          <ThemedText style={styles.cancelButtonText}>Cancelar</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.submitButton, saving && styles.buttonDisabled]}
          onPress={handleUpdateTransaction}
          disabled={saving}
        >
          <ThemedText style={styles.submitButtonText}>
            {saving ? 'Guardando...' : 'Guardar Cambios'}
          </ThemedText>
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 2,
  },
  backButton: {
    padding: 8,
  },
  form: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  section: {
    marginBottom: 24,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  typeBadgeText: {
    color: 'white',
    fontWeight: 'bold',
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
    minHeight: 100,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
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
    backgroundColor: '#2196F3',
  },
  submitButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
