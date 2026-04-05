import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { doc, updateDoc } from 'firebase/firestore';
import { useState } from 'react';
import {
    ActivityIndicator, Alert, Image, Platform, ScrollView,
    StyleSheet, Text, TextInput, TouchableOpacity
} from 'react-native';
import { uploadImageToCloudinary } from '../services/cloudinaryConfig';
import { db } from '../services/firebaseConfig';

export default function EditProductScreen({ route, navigation }) {
    // Lấy dữ liệu sản phẩm cũ được truyền từ màn ProductDetail
    const { product } = route.params;

    // Khởi tạo state bằng dữ liệu cũ
    const [tensp, setTensp] = useState(product.tensp);
    const [loaisp, setLoaisp] = useState(product.loaisp);
    const [gia, setGia] = useState(product.gia.toString());
    
    // currentImage dùng để hiển thị UI, newImageBase64 dùng để lưu ảnh mới (nếu có)
    const [currentImage, setCurrentImage] = useState(product.hinhanh);
    const [newImageBase64, setNewImageBase64] = useState(null);

    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    // 1. Hàm chọn ảnh mới
    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
        });

        if (!result.canceled) {
        const base64Format = `data:image/jpeg;base64,${result.assets[0].base64}`;
        setNewImageBase64(base64Format);
        setCurrentImage(base64Format); // Đổi ảnh hiển thị trên UI thành ảnh mới
        }
    };

    // 2. Hàm xử lý Cập nhật
    const handleUpdateProduct = async () => {
        // Validation
        if (!tensp.trim()) return setErrorMsg('Tên sản phẩm không được rỗng!');
        if (!loaisp.trim()) return setErrorMsg('Vui lòng nhập loại sản phẩm!');
        if (!gia || isNaN(gia) || Number(gia) <= 0) return setErrorMsg('Giá phải hợp lệ!');

        setLoading(true);
        setErrorMsg('');

        try {
        let finalImageUrl = product.hinhanh; // Mặc định dùng ảnh cũ

        // Nếu có chọn ảnh mới thì mới gọi API upload Cloudinary
        if (newImageBase64) {
            finalImageUrl = await uploadImageToCloudinary(newImageBase64);
        }

        // Cập nhật Document trên Firestore
        const productRef = doc(db, 'products', product.id);
        await updateDoc(productRef, {
            tensp: tensp.trim(),
            loaisp: loaisp.trim(),
            gia: Number(gia),
            hinhanh: finalImageUrl
        });

        if (Platform.OS === 'web') {
            window.alert('Cập nhật thành công!');
        } else {
            Alert.alert('Thành công', 'Đã cập nhật sản phẩm!');
        }

        navigation.navigate('MainTabs', { screen: 'Home' });
        } catch (error) {
        setErrorMsg('Lỗi cập nhật. Vui lòng xem Console.');
        console.error(error);
        } finally {
        setLoading(false);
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
            <Text style={styles.title}>Chỉnh Sửa Sản Phẩm</Text>

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

            <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                <Image source={{ uri: currentImage }} style={styles.image} />
                <Text style={styles.overlayText}>Chạm để đổi ảnh</Text>
            </TouchableOpacity>

            <Text style={styles.label}>Tên sản phẩm:</Text>
            <TextInput
                style={styles.input}
                value={tensp}
                onChangeText={setTensp}
            />

            <Text style={styles.label}>Loại sản phẩm:</Text>
            <TextInput
                style={styles.input}
                value={loaisp}
                onChangeText={setLoaisp}
            />

            <Text style={styles.label}>Giá sản phẩm (VNĐ):</Text>
            <TextInput
                style={styles.input}
                value={gia}
                onChangeText={setGia}
                keyboardType="numeric"
            />

            <TouchableOpacity 
                style={styles.button} 
                onPress={handleUpdateProduct}
                disabled={loading}
            >
                {loading ? (
                <ActivityIndicator color="#fff" />
                ) : (
                <Text style={styles.buttonText}>Cập Nhật</Text>
                )}
            </TouchableOpacity>
            
            <TouchableOpacity 
                style={[styles.button, styles.cancelButton]} 
                onPress={() => navigation.goBack()}
                disabled={loading}
            >
                <Text style={styles.cancelButtonText}>Hủy</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        backgroundColor: '#fff',
        flexGrow: 1,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
    label: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 5,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 15,
        borderRadius: 8,
        marginBottom: 15,
    },
    imagePicker: {
        height: 200,
        backgroundColor: '#f0f0f0',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        overflow: 'hidden',
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    overlayText: {
        position: 'absolute',
        bottom: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        color: '#fff',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
        fontSize: 12,
    },
    button: {
        backgroundColor: '#007BFF',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 10,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    cancelButton: {
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#ddd',
    },
    cancelButtonText: {
        color: '#333',
        fontSize: 16,
        fontWeight: 'bold',
    },
    errorText: {
        color: 'red',
        marginBottom: 15,
        textAlign: 'center',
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