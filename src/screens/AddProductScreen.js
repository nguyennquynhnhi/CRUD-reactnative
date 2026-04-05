import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { addDoc, collection } from 'firebase/firestore';
import { useState } from 'react';
import {
    ActivityIndicator, Alert,
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    Text, TextInput, TouchableOpacity
} from 'react-native';
import { uploadImageToCloudinary } from '../services/cloudinaryConfig';
import { db } from '../services/firebaseConfig';


export default function AddProductScreen({ navigation }) {

    const [tensp, setTensp] = useState('');
    const [loaisp, setLoaisp] = useState('');
    const [gia, setGia] = useState('');
    const [imageUri, setImageUri] = useState(null);
    
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    // Hàm chọn ảnh từ thư viện
    const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
    });

    if (!result.canceled) {
        // Ép kiểu base64 thành định dạng chuẩn để Cloudinary đọc được
        const base64Format = `data:image/jpeg;base64,${result.assets[0].base64}`;
        setImageUri(base64Format);
        }
    };

    // Hàm xử lý lưu sản phẩm
    const handleSaveProduct = async () => {
    if (!tensp.trim()) return setErrorMsg('Tên sản phẩm không được rỗng!');
    if (!loaisp.trim()) return setErrorMsg('Vui lòng nhập loại sản phẩm!');
    if (!gia || isNaN(gia) || Number(gia) <= 0) return setErrorMsg('Giá phải là số và lớn hơn 0!');
    if (!imageUri) return setErrorMsg('Vui lòng chọn hình ảnh!');

    setLoading(true);
    setErrorMsg('');

    try {
        // Biến imageUri hiện tại đã mang chuỗi Base64
        const imageUrl = await uploadImageToCloudinary(imageUri);

        // Lưu vào Firestore
        await addDoc(collection(db, 'products'), {
            tensp: tensp.trim(),
            loaisp: loaisp.trim(),
            gia: Number(gia),
            hinhanh: imageUrl
        });

        if (Platform.OS === 'web') {
            window.alert('Thêm sản phẩm thành công!');
        } else {
            Alert.alert('Thành công', 'Đã thêm sản phẩm!');
        }
        
        navigation.goBack();
        } catch (error) {
        setErrorMsg('Có lỗi xảy ra khi lưu sản phẩm. Xem Console.');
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
            <Text style={styles.title}>Thêm Sản Phẩm Mới</Text>

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

            <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.image} />
                ) : (
                <Text style={styles.imagePickerText}>+ Chọn hình ảnh</Text>
                )}
            </TouchableOpacity>

            <TextInput
                style={styles.input}
                placeholder="Tên sản phẩm"
                value={tensp}
                onChangeText={setTensp}
            />

            <TextInput
                style={styles.input}
                placeholder="Loại sản phẩm"
                value={loaisp}
                onChangeText={setLoaisp}
            />

            <TextInput
                style={styles.input}
                placeholder="Giá sản phẩm (VNĐ)"
                value={gia}
                onChangeText={setGia}
                keyboardType="numeric"
            />

            <TouchableOpacity 
                style={styles.button} 
                onPress={handleSaveProduct}
                disabled={loading}
            >
                {loading ? (
                <ActivityIndicator color="#fff" />
                ) : (
                <Text style={styles.buttonText}>Lưu Sản Phẩm</Text>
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
    },
    imagePickerText: {
        color: '#666',
        fontSize: 16,
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    button: {
        backgroundColor: '#28a745',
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