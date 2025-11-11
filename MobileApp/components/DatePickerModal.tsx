import React, { FC, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View, Platform } from 'react-native';
import { COLORS } from '../constants';

const error = console.error;
console.error = (...args) => {
  if (/defaultProps/.test(args[0])) return;
  error(...args);
};

// Simple web-compatible date picker
const WebDatePicker: FC<{
  selectedDate: string;
  onDateChange: (date: string) => void;
  minimumDate?: string;
}> = ({ selectedDate, onDateChange, minimumDate }) => {
  const handleDateChange = (event: any) => {
    onDateChange(event.target.value);
  };

  return (
    <View style={styles.webDatePicker}>
      <Text style={styles.webDateLabel}>Select Date:</Text>
      <input
        type="date"
        value={selectedDate}
        min={minimumDate}
        onChange={handleDateChange}
        style={{
          padding: 10,
          borderRadius: 5,
          border: '1px solid #ccc',
          fontSize: 16,
          width: '100%',
          maxWidth: 300,
        }}
      />
    </View>
  );
};

// Try to import the native date picker, fallback to web version
let DatePicker: any = null;
if (Platform.OS !== 'web') {
  try {
    DatePicker = require('react-native-modern-datepicker').default;
  } catch (e) {
    // Fallback to web version
  }
}

interface DatePickerModalProps {
  open: boolean;
  startDate: string;
  selectedDate: string;
  onClose: () => void;
  onChangeStartDate: (date: string) => void;
}

const DatePickerModal: FC<DatePickerModalProps> = ({
  open,
  startDate,
  selectedDate,
  onClose,
  onChangeStartDate,
}) => {
  const [selectedStartDate, setSelectedStartDate] = useState(selectedDate);

  const handleDateChange = (date: string) => {
    setSelectedStartDate(date);
    onChangeStartDate(date);
  };

  const handleOnPressStartDate = () => {
    onClose();
  };

  const modalVisible = open;

  return (
    <Modal animationType="slide" transparent={true} visible={modalVisible}>
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
          {Platform.OS === 'web' ? (
            <WebDatePicker
              selectedDate={selectedStartDate}
              onDateChange={handleDateChange}
              minimumDate={startDate}
            />
          ) : DatePicker ? (
            <DatePicker
              mode="datepicker"
              locale="en"
              isGregorian={true}
              minimumDate={startDate}
              selected={selectedStartDate}
              onDateChange={handleDateChange}
              onSelectedChange={(date) => setSelectedStartDate(date)}
              options={{
                backgroundColor: COLORS.primary,
                textHeaderColor: COLORS.white,
                textDefaultColor: '#FFFFFF',
                selectedTextColor: COLORS.primary,
                mainColor: COLORS.white,
                textSecondaryColor: '#FFFFFF',
                borderColor: COLORS.primary,
              }}
            />
          ) : (
            <WebDatePicker
              selectedDate={selectedStartDate}
              onDateChange={handleDateChange}
              minimumDate={startDate}
            />
          )}
          <TouchableOpacity onPress={handleOnPressStartDate} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalView: {
    margin: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    padding: 35,
    width: '90%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  webDatePicker: {
    alignItems: 'center',
    width: '100%',
  },
  webDateLabel: {
    color: COLORS.white,
    fontSize: 16,
    marginBottom: 10,
    fontWeight: 'bold',
  },
  closeButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: COLORS.white,
    borderRadius: 5,
  },
  closeButtonText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default DatePickerModal;