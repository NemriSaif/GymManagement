import React, { useState, FC } from 'react';
import { View, Text, StyleSheet, TextInput, TextInputProps, ViewStyle, TextStyle } from 'react-native';
import { COLORS, SIZES } from '../constants';

interface InputProps extends TextInputProps {
  id: string;
  onInputChanged: (id: string, text: string) => void;
  errorText?: string;
}

const Input: FC<InputProps> = ({ id, onInputChanged, errorText, ...props }) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const onChangeText = (text: string) => {
    onInputChanged(id, text);
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.inputContainer,
          {
            borderColor: isFocused ? COLORS.primary : COLORS.greyscale300,
            backgroundColor: isFocused ? COLORS.tansparentPrimary : COLORS.white,
          },
        ]}
      >
        <TextInput
          {...props}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={styles.input}
          placeholderTextColor="#BCBCBC"
          autoCapitalize="none"
        />
      </View>
      {errorText && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{errorText}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  } as ViewStyle,
  inputContainer: {
    width: '100%',
    paddingHorizontal: SIZES.padding,
    paddingVertical: SIZES.padding2,
    borderRadius: 12,
    borderWidth: 1,
    marginVertical: 5,
    flexDirection: 'row',
    height: 52,
    alignItems: 'center',
  } as ViewStyle,
  input: {
    color: COLORS.black,
    flex: 1,
    fontFamily: 'System',
    fontSize: 14,
    paddingTop: 0,
  } as TextStyle,
  errorContainer: {
    marginVertical: 4,
  } as ViewStyle,
  errorText: {
    color: 'red',
    fontSize: 12,
  } as TextStyle,
});

export default Input;
