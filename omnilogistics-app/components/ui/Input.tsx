import React, { useState, useCallback, useRef } from 'react';
import {
    View,
    TextInput as RNTextInput,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInputProps as RNTextInputProps,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { BorderRadius, Spacing } from '../../constants/typography';

interface InputProps extends RNTextInputProps {
    label?: string;
    error?: string;
    icon?: React.ReactNode;
    isPassword?: boolean;
}

const InputComponent = React.forwardRef<RNTextInput, InputProps>(({
    label,
    error,
    icon,
    isPassword = false,
    style,
    onFocus: onFocusProp,
    onBlur: onBlurProp,
    ...props
}, ref) => {
    const [showPassword, setShowPassword] = useState(false);

    // Referencia al contenedor para cambiar el color NATIVAMENTE sin re-renderizar
    const containerRef = useRef<View>(null);

    const handleFocus = useCallback((e: any) => {
        // Hablamos directo con Android/iOS para pintar el borde azul SIN recargar React
        containerRef.current?.setNativeProps({
            style: { borderColor: Colors.primary }
        });
        onFocusProp?.(e);
    }, [onFocusProp]);

    const handleBlur = useCallback((e: any) => {
        // Devolvemos el color original
        containerRef.current?.setNativeProps({
            style: { borderColor: error ? Colors.error : Colors.border }
        });
        onBlurProp?.(e);
    }, [onBlurProp, error]);

    const togglePassword = useCallback(() => {
        setShowPassword(prev => !prev);
    }, []);

    return (
        <View style={styles.container}>
            {label && <Text style={styles.label}>{label}</Text>}
            <View
                ref={containerRef}
                style={[
                    styles.inputContainer,
                    error ? styles.inputError : undefined,
                ]}
            >
                {icon && <View style={styles.icon}>{icon}</View>}
                <RNTextInput
                    ref={ref}
                    style={[styles.input, style]}
                    placeholderTextColor={Colors.textMuted}
                    secureTextEntry={isPassword && !showPassword}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    autoCorrect={false}
                    spellCheck={false}
                    autoComplete="off"
                    {...props}
                />
                {isPassword && (
                    <TouchableOpacity
                        onPress={togglePassword}
                        style={styles.eyeButton}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        {showPassword ? (
                            <EyeOff size={20} color={Colors.textMuted} />
                        ) : (
                            <Eye size={20} color={Colors.textMuted} />
                        )}
                    </TouchableOpacity>
                )}
            </View>
            {error && <Text style={styles.error}>{error}</Text>}
        </View>
    );
});

export const Input = InputComponent;

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.lg,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: Colors.textPrimary,
        marginBottom: Spacing.sm,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.sm,
        borderWidth: 1.5,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.md,
        height: 48,
    },
    inputError: {
        borderColor: Colors.error,
    },
    icon: {
        marginRight: Spacing.sm,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: Colors.textPrimary,
        paddingVertical: 0,
    },
    eyeButton: {
        padding: Spacing.xs,
        marginLeft: Spacing.sm,
    },
    error: {
        fontSize: 12,
        color: Colors.error,
        marginTop: Spacing.xs,
    },
});