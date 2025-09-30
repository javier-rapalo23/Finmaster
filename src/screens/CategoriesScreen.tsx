import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import {
  Appbar,
  Card,
  Text,
  FAB,
  List,
  Modal,
  Portal,
  TextInput,
  Button,
  useTheme,
  Avatar,
  IconButton,
  Chip,
  SegmentedButtons,
} from 'react-native-paper';
import withObservables from '@nozbe/with-observables';
import { Q } from '@nozbe/watermelondb';
import { database } from '../database';
import Category from '../database/models/Category';
import { CategoryService } from '../database/services';

interface CategoriesScreenProps {
  categories: Category[];
  navigation?: any;
}

const CategoriesScreen: React.FC<CategoriesScreenProps> = ({ categories, navigation }) => {
  const theme = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  
  // Estados del formulario
  const [formData, setFormData] = useState({
    name: '',
    type: 'expense' as 'income' | 'expense',
    color: '#FF6B6B',
    icon: 'help-circle',
  });

  // Tipos de categoría
  const categoryTypes = [
    { value: 'expense', label: 'Gasto' },
    { value: 'income', label: 'Ingreso' },
  ];

  // Iconos disponibles
  const availableIcons = [
    'food', 'car', 'movie', 'lightbulb', 'medical-bag', 'school', 
    'shopping', 'home', 'plane', 'gift', 'gamepad-variant', 'dumbbell',
    'bus', 'gas-station', 'restaurant', 'coffee', 'pizza', 'hamburger',
    'cash', 'credit-card', 'bank', 'trending-up', 'chart-line', 'wallet',
    'phone', 'wifi', 'water', 'flash', 'fire', 'leaf',
    'heart', 'hospital-box', 'pill', 'tooth', 'glasses', 'bandage',
    'book', 'pencil', 'library', 'calculator', 'laptop', 'desktop-mac',
    'tshirt-crew', 'shoe-formal', 'watch', 'diamond-stone', 'ring', 'necklace',
    'brush', 'scissors', 'content-cut', 'palette', 'music', 'microphone',
    'help-circle', 'star', 'heart', 'thumb-up', 'emoticon-happy', 'face-man'
  ];

  // Colores disponibles
  const availableColors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57', '#FF9FF3',
    '#54A0FF', '#5F27CD', '#FF7675', '#74B9FF', '#A29BFE', '#6C5CE7',
    '#FD79A8', '#FDCB6E', '#E17055', '#00B894', '#00CEC9', '#0984E3',
    '#6C5CE7', '#A29BFE', '#74B9FF', '#81ECEC', '#00CEC9', '#55A3FF'
  ];

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'expense',
      color: '#FF6B6B',
      icon: 'help-circle',
    });
    setEditingCategory(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (category: Category) => {
    setFormData({
      name: category.name,
      type: category.type as 'income' | 'expense',
      color: category.color,
      icon: category.icon,
    });
    setEditingCategory(category);
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    // Validaciones
    if (!formData.name.trim()) {
      Alert.alert('Error', 'El nombre es requerido');
      return;
    }

    try {
      if (editingCategory) {
        // Actualizar categoría existente
        await database.write(async () => {
          await editingCategory.update(category => {
            category.name = formData.name.trim();
            category.type = formData.type;
            category.color = formData.color;
            category.icon = formData.icon;
          });
        });
        Alert.alert('Éxito', 'Categoría actualizada correctamente');
      } else {
        // Crear nueva categoría
        await CategoryService.create({
          name: formData.name.trim(),
          type: formData.type,
          color: formData.color,
          icon: formData.icon,
        });
        Alert.alert('Éxito', 'Categoría creada correctamente');
      }

      setModalVisible(false);
      resetForm();
    } catch (error) {
      console.error('Error guardando categoría:', error);
      Alert.alert('Error', 'No se pudo guardar la categoría');
    }
  };

  const handleDelete = async (category: Category) => {
    Alert.alert(
      'Confirmar eliminación',
      `¿Estás seguro de que quieres eliminar "${category.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await database.write(async () => {
                await category.update(cat => {
                  cat.isActive = false;
                });
              });
              Alert.alert('Éxito', 'Categoría eliminada correctamente');
            } catch (error) {
              console.error('Error eliminando categoría:', error);
              Alert.alert('Error', 'No se pudo eliminar la categoría');
            }
          },
        },
      ]
    );
  };

  // Agrupar categorías por tipo
  const expenseCategories = categories.filter(cat => cat.type === 'expense');
  const incomeCategories = categories.filter(cat => cat.type === 'income');

  const getTypeInfo = (type: string) => {
    switch (type) {
      case 'expense':
        return { label: 'Gasto', color: theme.colors.error };
      case 'income':
        return { label: 'Ingreso', color: theme.colors.primary };
      default:
        return { label: 'Desconocido', color: theme.colors.outline };
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
        <Appbar.BackAction onPress={() => navigation?.goBack()} />
        <Appbar.Content title="Gestión de Categorías" />
      </Appbar.Header>

      <ScrollView style={styles.content}>
        {/* Categorías de Gastos */}
        <Card style={styles.sectionCard} mode="outlined">
          <Card.Content>
            <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.error }]}>
              💸 Categorías de Gastos ({expenseCategories.length})
            </Text>
            {expenseCategories.map((category) => {
              const typeInfo = getTypeInfo(category.type);
              return (
                <List.Item
                  key={category.id}
                  title={category.name}
                  description={typeInfo.label}
                  left={() => (
                    <Avatar.Icon
                      size={40}
                      icon={category.icon}
                      style={[styles.categoryIcon, { backgroundColor: category.color }]}
                    />
                  )}
                  right={() => (
                    <View style={styles.categoryActions}>
                      <IconButton
                        icon="pencil"
                        size={20}
                        onPress={() => openEditModal(category)}
                      />
                      <IconButton
                        icon="delete"
                        size={20}
                        iconColor={theme.colors.error}
                        onPress={() => handleDelete(category)}
                      />
                    </View>
                  )}
                />
              );
            })}
          </Card.Content>
        </Card>

        {/* Categorías de Ingresos */}
        <Card style={styles.sectionCard} mode="outlined">
          <Card.Content>
            <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.primary }]}>
              💰 Categorías de Ingresos ({incomeCategories.length})
            </Text>
            {incomeCategories.map((category) => {
              const typeInfo = getTypeInfo(category.type);
              return (
                <List.Item
                  key={category.id}
                  title={category.name}
                  description={typeInfo.label}
                  left={() => (
                    <Avatar.Icon
                      size={40}
                      icon={category.icon}
                      style={[styles.categoryIcon, { backgroundColor: category.color }]}
                    />
                  )}
                  right={() => (
                    <View style={styles.categoryActions}>
                      <IconButton
                        icon="pencil"
                        size={20}
                        onPress={() => openEditModal(category)}
                      />
                      <IconButton
                        icon="delete"
                        size={20}
                        iconColor={theme.colors.error}
                        onPress={() => handleDelete(category)}
                      />
                    </View>
                  )}
                />
              );
            })}
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Modal para agregar/editar categoría */}
      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <ScrollView>
            <Text variant="headlineSmall" style={styles.modalTitle}>
              {editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}
            </Text>

            {/* Nombre */}
            <TextInput
              label="Nombre de la categoría"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              mode="outlined"
              style={styles.input}
              left={<TextInput.Icon icon="tag" />}
            />

            {/* Tipo */}
            <Text variant="titleMedium" style={styles.sectionLabel}>
              Tipo de categoría
            </Text>
            <SegmentedButtons
              value={formData.type}
              onValueChange={(value) => setFormData({ ...formData, type: value as 'income' | 'expense' })}
              buttons={categoryTypes}
              style={styles.input}
            />

            {/* Color */}
            <Text variant="titleMedium" style={styles.sectionLabel}>
              Color
            </Text>
            <View style={styles.colorGrid}>
              {availableColors.map((color) => (
                <Chip
                  key={color}
                  selected={formData.color === color}
                  onPress={() => setFormData({ ...formData, color })}
                  style={[
                    styles.colorChip,
                    { backgroundColor: color },
                    formData.color === color && styles.selectedColorChip
                  ]}
                  mode={formData.color === color ? 'flat' : 'outlined'}
                >
                  {' '}
                </Chip>
              ))}
            </View>

            {/* Icono */}
            <Text variant="titleMedium" style={styles.sectionLabel}>
              Icono
            </Text>
            <View style={styles.iconGrid}>
              {availableIcons.map((icon) => (
                <IconButton
                  key={icon}
                  icon={icon}
                  size={24}
                  mode={formData.icon === icon ? 'contained' : 'outlined'}
                  onPress={() => setFormData({ ...formData, icon })}
                  style={[
                    styles.iconButton,
                    formData.icon === icon && { backgroundColor: formData.color }
                  ]}
                />
              ))}
            </View>

            {/* Botones */}
            <View style={styles.modalButtons}>
              <Button
                mode="outlined"
                onPress={() => setModalVisible(false)}
                style={styles.button}
              >
                Cancelar
              </Button>
              <Button
                mode="contained"
                onPress={handleSubmit}
                style={styles.button}
              >
                {editingCategory ? 'Actualizar' : 'Crear'}
              </Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>

      {/* FAB para agregar nueva categoría */}
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={openAddModal}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionCard: {
    marginBottom: 16,
  },
  sectionTitle: {
    marginBottom: 16,
    fontWeight: 'bold',
  },
  categoryIcon: {
    marginRight: 8,
  },
  categoryActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modal: {
    margin: 20,
    padding: 20,
    borderRadius: 8,
    maxHeight: '90%',
  },
  modalTitle: {
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: 'bold',
  },
  input: {
    marginBottom: 16,
  },
  sectionLabel: {
    marginBottom: 12,
    fontWeight: 'bold',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  colorChip: {
    width: 40,
    height: 40,
  },
  selectedColorChip: {
    borderWidth: 3,
    borderColor: '#000',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  iconButton: {
    margin: 2,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 16,
  },
  button: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
});

// HOC para observar cambios en la base de datos
const enhance = withObservables([], () => ({
  categories: database.get<Category>('categories').query(Q.where('is_active', true)).observe(),
}));

export default enhance(CategoriesScreen);