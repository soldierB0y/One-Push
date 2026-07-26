import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import database from '@/services/DatabaseService';
import { TransactionType } from '@/types/Transaction';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { format } from 'date-fns';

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

export default function AddExpenseScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDateChange = (event: any, selectedDate: any) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleAddExpense = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Por favor ingresa una cantidad válida');
      return;
    }

    try {
      setLoading(true);
      await database.addTransaction({
        type: TransactionType.EXPENSE,
        amount: parseFloat(amount),
        category,
        description,
        date: date.toISOString(),
      });
      Alert.alert('Éxito', 'Gasto agregado correctamente');
      router.push('/transactions');
    } catch (error) {
      console.error('Error adding expense:', error);
      Alert.alert('Error', 'No se pudo agregar el gasto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#F44336" />
        </TouchableOpacity>
        <ThemedText type="title">Agregar Gasto</ThemedText>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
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
              style={[styles.input, { color: colorScheme === 'dark' ? '#FFF' : '#000' }]}
              placeholder="0.00"
              placeholderTextColor={colorScheme === 'dark' ? '#666' : '#999'}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
              editable={!loading}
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
              enabled={!loading}
              style={styles.picker}
            >
              {EXPENSE_CATEGORIES.map(cat => (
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
              placeholder="Añade notas sobre este gasto..."
              placeholderTextColor={colorScheme === 'dark' ? '#666' : '#999'}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              editable={!loading}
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
            disabled={loading}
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
          disabled={loading}
        >
          <ThemedText style={styles.cancelButtonText}>Cancelar</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.submitButton, loading && styles.buttonDisabled]}
          onPress={handleAddExpense}
          disabled={loading}
        >
          <ThemedText style={styles.submitButtonText}>
            {loading ? 'Guardando...' : 'Agregar Gasto'}
          </ThemedText>
        </TouchableOpacity>
      </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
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
