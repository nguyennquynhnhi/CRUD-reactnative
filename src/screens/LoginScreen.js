import { signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { auth } from '../services/firebaseConfig';
import { useAppStore } from '../store/useAppStore';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const setUser = useAppStore((state) => state.setUser);

    const handleLogin = async () => {
        if (!email || !password) {
            setErrorMsg('Vui lòng nhập đầy đủ email và mật khẩu!');
            return;
        }

        setLoading(true);
        setErrorMsg('');

        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            setUser(userCredential.user);
        } catch (error) {
            let message = 'Đăng nhập thất bại. Vui lòng thử lại.';
            if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
                message = 'Sai mật khẩu hoặc tài khoản không tồn tại.';
            } else if (error.code === 'auth/invalid-email') {
                message = 'Định dạng email không hợp lệ.';
            }
            setErrorMsg(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            {/* Header Section */}
            <View style={styles.headerSection}>
                <View style={styles.logoContainer}>
                    <Text style={styles.logoIcon}>🛍️</Text>
                </View>
                <Text style={styles.appName}>CRUD App</Text>
                <Text style={styles.welcomeText}>Chào mừng quay lại!</Text>
                <Text style={styles.subText}>Đăng nhập để tiếp tục quản lý sản phẩm</Text>
            </View>

            {/* Form Section */}
            <View style={styles.formCard}>

                {errorMsg ? (
                    <View style={styles.errorBox}>
                        <Text style={styles.errorIcon}>⚠️</Text>
                        <Text style={styles.errorText}>{errorMsg}</Text>
                    </View>
                ) : null}

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Email</Text>
                    <View style={styles.inputWrapper}>
                        <Text style={styles.inputIcon}>📧</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Nhập email của bạn"
                            placeholderTextColor="#aaa"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Mật khẩu</Text>
                    <View style={styles.inputWrapper}>
                        <Text style={styles.inputIcon}>🔒</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Nhập mật khẩu"
                            placeholderTextColor="#aaa"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={handleLogin}
                    disabled={loading}
                    activeOpacity={0.85}
                >
                    {loading ? (
                        <View style={styles.loadingRow}>
                            <ActivityIndicator color="#fff" size="small" />
                            <Text style={styles.buttonText}>  Đang đăng nhập...</Text>
                        </View>
                    ) : (
                        <Text style={styles.buttonText}>Đăng Nhập</Text>
                    )}
                </TouchableOpacity>

            </View>

            {/* Footer */}
            <Text style={styles.footerText}>© 2025 CRUD App · All rights reserved</Text>

        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#EEF2FF',
        justifyContent: 'center',
        padding: 24,
    },

    // Header
    headerSection: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoContainer: {
        width: 72,
        height: 72,
        backgroundColor: '#4F46E5',
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#4F46E5',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 8,
    },
    logoIcon: {
        fontSize: 34,
    },
    appName: {
        fontSize: 26,
        fontWeight: '800',
        color: '#1E1B4B',
        letterSpacing: 0.5,
    },
    welcomeText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#4F46E5',
        marginTop: 6,
    },
    subText: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 4,
        textAlign: 'center',
    },

    // Form Card
    formCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 5,
    },

    // Error
    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FCA5A5',
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
    },
    errorIcon: {
        fontSize: 16,
        marginRight: 8,
    },
    errorText: {
        color: '#DC2626',
        fontSize: 13,
        flex: 1,
    },

    // Input
    inputGroup: {
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 6,
        marginLeft: 2,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderWidth: 1.5,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        paddingHorizontal: 14,
    },
    inputIcon: {
        fontSize: 16,
        marginRight: 10,
    },
    input: {
        flex: 1,
        paddingVertical: 14,
        fontSize: 15,
        color: '#111827',
    },

    // Button
    button: {
        backgroundColor: '#4F46E5',
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
        shadowColor: '#4F46E5',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    buttonDisabled: {
        backgroundColor: '#A5B4FC',
        elevation: 0,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    loadingRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    // Footer
    footerText: {
        textAlign: 'center',
        color: '#9CA3AF',
        fontSize: 12,
        marginTop: 28,
    },
});