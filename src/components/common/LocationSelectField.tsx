import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, FlatList, StyleSheet } from 'react-native';
import { ChevronDown, X, Search } from 'lucide-react-native';
import { CustomerColors, Spacing, FontSizes, BorderRadius } from '../../styles/theme';
import { useTheme } from '../../context/ThemeContext';

export function LocationSelectField({
  label, value, placeholder, options, disabled, onSelect, style, inputStyle,
}: {
  label: string;
  value: string;
  placeholder: string;
  options: { key: string; label: string }[];
  disabled?: boolean;
  onSelect: (key: string, label: string) => void;
  /** Ignored: the field is always pick-from-list (kept so existing callers compile). */
  editable?: boolean;
  style?: any;
  inputStyle?: any;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const { isDark } = useTheme();

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      o =>
        o.label.toLowerCase().includes(q) ||
        o.key.toLowerCase().includes(q) ||
        String((o as any).canonicalName || '').toLowerCase().includes(q),
    );
  }, [options, search]);

  const closePicker = () => {
    setOpen(false);
    setSearch('');
  };

  const selectedOption = options.find(
    o => o.key === value || o.label === value || (o as any).canonicalName === value,
  );
  const displayLabel = selectedOption ? selectedOption.label : value;

  return (
    <View style={[{ marginBottom: Spacing.sm }, style]}>
      {label ? (
        <Text style={[styles.label, isDark && { color: '#9CA3AF' }]}>{label}</Text>
      ) : null}
        <TouchableOpacity
          style={[
            styles.input,
            styles.selectInput,
            {
              backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
              borderColor: isDark ? '#374151' : CustomerColors.steelBorder,
            },
            disabled && (isDark ? styles.selectDisabledDark : styles.selectDisabled),
            inputStyle,
          ]}
          onPress={() => !disabled && setOpen(true)}
          disabled={disabled}
        >
          <Text
            style={[
              styles.selectValue,
              { color: isDark ? '#F9FAFB' : CustomerColors.black },
              !displayLabel && styles.selectPlaceholder,
            ]}
            numberOfLines={1}
          >
            {displayLabel || placeholder}
          </Text>
          <ChevronDown size={16} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
        </TouchableOpacity>

      <Modal visible={open} transparent animationType="slide" onRequestClose={closePicker}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={closePicker}>
          <View
            style={[
              styles.modalSheet,
              isDark && {
                backgroundColor: '#111827',
                borderTopColor: '#1F2937',
                borderTopWidth: 1,
              },
            ]}
            onStartShouldSetResponder={() => true}
          >
            <View
              style={[
                styles.modalHeader,
                isDark && { borderBottomColor: '#1F2937' },
              ]}
            >
              <Text style={[styles.modalTitle, isDark && { color: '#F9FAFB' }]}>
                {label || 'Select'}
              </Text>
              <TouchableOpacity onPress={closePicker}>
                <X size={20} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
              </TouchableOpacity>
            </View>
            {options.length > 8 && (
              <View
                style={[
                  styles.searchBox,
                  isDark && { backgroundColor: '#1F2937', borderColor: '#374151' },
                ]}
              >
                <Search size={16} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
                <TextInput
                  style={[styles.searchInput, { color: isDark ? '#F9FAFB' : CustomerColors.black }]}
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search"
                  placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                  autoCorrect={false}
                />
              </View>
            )}
            <FlatList
              data={filteredOptions}
              keyboardShouldPersistTaps="handled"
              keyExtractor={item => item.key}
              style={{ maxHeight: 400 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.modalItem,
                    isDark && { borderBottomColor: '#1F2937' },
                  ]}
                  onPress={() => { onSelect(item.key, item.label); closePicker(); }}
                >
                  <Text
                    style={[
                      styles.modalItemText,
                      isDark && { color: '#F9FAFB' },
                      (item.key === value || item.label === value || (item as any).canonicalName === value) && styles.modalItemTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={[styles.modalEmpty, isDark && { color: '#6B7280' }]}>
                  No options found
                </Text>
              }
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

import { lookupPincodeForCity } from '../../utils/pincodeLookup';

// Small helper: normalizes a saved state name/code and looks it up in the
// country-state-city list, and does the pincode auto-fill lookup.
export const normalizeLoc = (s: string) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

// Pass the chosen state so the pincode comes from that state (see utils/pincodeLookup.ts)
export function lookupPincode(cityName: string, stateNameOrCode?: string): Promise<string | null> {
  return lookupPincodeForCity(cityName, stateNameOrCode);
}

const styles = StyleSheet.create({
  label: { fontSize: FontSizes.xs, fontWeight: '700', color: CustomerColors.textSecondary, textTransform: 'uppercase', marginBottom: Spacing.xs },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: CustomerColors.steelBorder, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: 10, fontSize: FontSizes.sm, color: CustomerColors.black },
  selectInput: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  selectDisabled: { backgroundColor: '#F3F4F6', borderColor: CustomerColors.steelBorder, opacity: 0.6 },
  selectDisabledDark: { backgroundColor: '#111827', borderColor: '#374151', opacity: 0.6 },
  selectValue: { fontSize: FontSizes.sm, color: CustomerColors.black, flex: 1 },
  selectPlaceholder: { fontSize: FontSizes.sm, color: '#9CA3AF', flex: 1 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#fff', borderTopLeftRadius: BorderRadius.lg, borderTopRightRadius: BorderRadius.lg, maxHeight: '70%', paddingBottom: Spacing.lg },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
  modalTitle: { fontSize: FontSizes.base, fontWeight: '800', color: CustomerColors.black },
  modalItem: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
  modalItemText: { fontSize: FontSizes.sm, color: CustomerColors.black },
  modalItemTextActive: { color: CustomerColors.teal700, fontWeight: '700' },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginHorizontal: Spacing.lg, marginTop: Spacing.sm, marginBottom: Spacing.xs, paddingHorizontal: Spacing.md, borderWidth: 1, borderColor: CustomerColors.steelBorder, borderRadius: BorderRadius.md, backgroundColor: '#FFFFFF' },
  searchInput: { flex: 1, fontSize: FontSizes.sm, paddingVertical: 8 },
  modalEmpty: { textAlign: 'center', color: '#9CA3AF', fontSize: FontSizes.sm, paddingVertical: Spacing.lg },
});