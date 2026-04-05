import { Ionicons } from '@expo/vector-icons';
import { deleteDoc, doc } from 'firebase/firestore';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { db } from '../services/firebaseConfig';

export default function ProductDetailScreen({ route, navigation }) {
    // Nhận object product từ HomeScreen truyền qua tham số route
    const { product } = route.params;
    const [isDeleting, setIsDeleting] = useState(false);

    // 1. Thực thi lệnh xóa khỏi Firestore
    const executeDelete = async () => {
        setIsDeleting(true);
        try {
        await deleteDoc(doc(db, 'products', product.id));
        if (Platform.OS === 'web') {
            window.alert('Xóa thành công!');
        }
        // Xóa thành công -> Quay về Home
        navigation.goBack(); 
        } catch (error) {
        console.error("Lỗi xóa sản phẩm:", error);
        if (Platform.OS === 'web') {
            window.alert('Lỗi: Không thể xóa sản phẩm.');
        } else {
            Alert.alert("Lỗi", "Không thể xóa sản phẩm.");
        }
        setIsDeleting(false);
        }
    };

    // 2. Xác nhận trước khi xóa (Tách logic Web/Mobile)
    const handleDelete = () => {
        if (Platform.OS === 'web') {
        const confirmBox = window.confirm("Bạn có chắc muốn xóa sản phẩm này?");
        if (confirmBox) {
            executeDelete();
        }
        } else {
        Alert.alert(
            "Xác nhận xóa",
            "Bạn có chắc muốn xóa sản phẩm này không?",
            [
            { text: "Hủy", style: "cancel" },
            { text: "Xóa", style: "destructive", onPress: executeDelete }
            ]
        );
        }
    };

    return (
        <ScrollView style={styles.container}>
            {/* 2. Nút Back Custom (Nổi trên ảnh) */}
            <TouchableOpacity 
                style={styles.backButton} 
                onPress={() => navigation.goBack()}
            >
                <Ionicons name="arrow-back" size={24} color="#000" />
            </TouchableOpacity>

            <Image source={{ uri: product.hinhanh }} style={styles.image} />
            
            <View style={styles.infoContainer}>
                <Text style={styles.name}>{product.tensp}</Text>
                <Text style={styles.type}>Loại: {product.loaisp}</Text>
                <Text style={styles.price}>{product.gia.toLocaleString('vi-VN')} VNĐ</Text>
            </View>

            <View style={styles.actionContainer}>
                <TouchableOpacity 
                style={[styles.button, styles.editButton]}
                onPress={() => navigation.navigate('EditProduct', { product })}
                disabled={isDeleting}
                >
                <Text style={styles.buttonText}>Chỉnh sửa</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                style={[styles.button, styles.deleteButton]}
                onPress={handleDelete}
                disabled={isDeleting}
                >
                {isDeleting ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.buttonText}>Xóa sản phẩm</Text>
                )}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    image: {
        width: '100%',
        height: 350,
        resizeMode: 'cover',
    },
    infoContainer: {
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
    },
    type: {
        fontSize: 16,
        color: '#666',
        marginBottom: 10,
    },
    price: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#d9534f',
    },
    actionContainer: {
        flexDirection: 'row',
        padding: 20,
        justifyContent: 'space-between',
    },
    button: {
        flex: 1,
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginHorizontal: 5,
    },
    editButton: {
        backgroundColor: '#007BFF',
    },
    deleteButton: {
        backgroundColor: '#dc3545',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 20, // Xử lý Safe Area cơ bản
    left: 20,
    zIndex: 10, // Đảm bảo nút luôn nổi lên trên cùng
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    padding: 8,
    borderRadius: 20,
    },
});