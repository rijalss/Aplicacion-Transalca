import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

const CustomAlert = ({ visible, title = '', message = '', buttons = [] }) => {
  const { theme } = useTheme();

  const getIconInfo = (type) => {
    switch (type.toLowerCase()) {
      case 'éxito':
      case 'compra registrada':
        return { name: 'checkmark-circle-outline', color: '#16A34A' };
      case 'error':
        return { name: 'close-circle-outline', color: '#DC2626' };
      case 'advertencia':
      case 'confirmar':
        return { name: 'alert-circle-outline', color: '#D97706' };
      default:
        return { name: 'information-circle-outline', color: theme.colors.primary };
    }
  };

  if (!visible) return null;

  const icon = getIconInfo(title);

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={() => {
        const closeButton =
          buttons.find((b) => b.style === 'cancel') || (buttons.length > 0 ? buttons[0] : null);
        closeButton?.onPress?.();
      }}
    >
      <View style={styles.centeredView}>
        <View
          style={[
            styles.modalView,
            { backgroundColor: theme.colors.card, borderColor: theme.colors.border },
          ]}
        >
          <View style={styles.header}>
            <Ionicons name={icon.name} size={28} color={icon.color} style={styles.icon} />
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>{title}</Text>
          </View>
          <Text style={[styles.modalText, { color: theme.colors.textSecondary }]}>{message}</Text>
          <View style={styles.buttonContainer}>
            {buttons.map((button, index) => {
              const isCancel = button.style === 'cancel';
              const isDestructive = button.style === 'destructive';
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.button,
                    { flex: 1, marginLeft: index > 0 ? 8 : 0 },
                    isDestructive
                      ? { backgroundColor: '#DC2626' }
                      : isCancel
                      ? {
                          backgroundColor: theme.colors.background,
                          borderWidth: 1,
                          borderColor: theme.colors.border,
                        }
                      : { backgroundColor: theme.colors.primary },
                  ]}
                  onPress={button.onPress}
                >
                  <Text
                    style={[
                      styles.textStyle,
                      isCancel ? { color: theme.colors.text } : { color: '#FFFFFF' },
                    ]}
                  >
                    {button.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalView: {
    margin: 20,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '90%',
    maxWidth: 400,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 14,
  },
  icon: {
    marginRight: 10,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '700',
    flex: 1,
  },
  modalText: {
    marginBottom: 22,
    textAlign: 'left',
    fontSize: 15,
    lineHeight: 21,
    width: '100%',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textStyle: {
    fontWeight: '700',
    textAlign: 'center',
    fontSize: 15,
  },
});

export default CustomAlert;
