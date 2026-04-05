import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { collection, onSnapshot } from 'firebase/firestore';
import { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { auth, db } from '../services/firebaseConfig';
import { useAppStore } from '../store/useAppStore';

export default function HomeScreen({ navigation }) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // States cho Tìm kiếm, Lọc, Sắp xếp
    const [searchQuery, setSearchQuery] = useState('');
    const [filterPrice, setFilterPrice] = useState('all');
    const [sortType, setSortType] = useState('nameAsc');

    const logoutStore = useAppStore((state) => state.logout); // Lấy action logout từ Zustand

    // 1. Lắng nghe dữ liệu Real-time từ Firestore
    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, 'products'), (snapshot) => {
        const data = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        setProducts(data);
        setLoading(false);
        }, (error) => {
        console.error("Lỗi fetch data: ", error);
        setLoading(false);
        });

        // Cleanup function
        return () => unsubscribe();
    }, []);

    // 1. Hàm xử lý Đăng xuất
    const handleLogout = async () => {
        try {
        await signOut(auth); // Thoát Firebase
        logoutStore();       // Xóa User trong Zustand -> Tự động về màn Login
        } catch (error) {
        console.error("Lỗi đăng xuất:", error);
        }
    };

    // 2. Cập nhật Logic Tìm kiếm đa trường (Tên + Loại)
    const processedProducts = useMemo(() => {
        let result = [...products];

        if (searchQuery) {
        const query = searchQuery.toLowerCase();
        result = result.filter(item => 
            item.tensp.toLowerCase().includes(query) || 
            item.loaisp.toLowerCase().includes(query) // Thêm điều kiện tìm theo loại
        );
        }

        // Lọc theo khoảng giá
        if (filterPrice !== 'all') {
        result = result.filter(item => {
            if (filterPrice === 'under100') return item.gia < 100000;
            if (filterPrice === '100to500') return item.gia >= 100000 && item.gia <= 500000;
            if (filterPrice === 'over500') return item.gia > 500000;
            return true;
            });
        }

        // Sắp xếp
        result.sort((a, b) => {
        if (sortType === 'nameAsc') return a.tensp.localeCompare(b.tensp);
        if (sortType === 'priceAsc') return a.gia - b.gia;
        if (sortType === 'priceDesc') return b.gia - a.gia;
        return 0;
        });

        return result;
    }, [products, searchQuery, filterPrice, sortType]);

    // 3. Component render từng Item
    const renderItem = ({ item }) => (
        <TouchableOpacity 
        style={styles.card}
        onPress={() => navigation.navigate('ProductDetail', { product: item })}
        >
        <Image source={{ uri: item.hinhanh }} style={styles.productImage} />
        <View style={styles.cardInfo}>
            <Text style={styles.productName} numberOfLines={1}>{item.tensp}</Text>
            <Text style={styles.productType}>{item.loaisp}</Text>
            <Text style={styles.productPrice}>{item.gia.toLocaleString('vi-VN')} VNĐ</Text>
        </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
        <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#007BFF" />
        </View>
        );
    }

    return (
        <View style={styles.container}>
        {/* Header Bar mới */}
        <View style={styles.header}>
            <Text style={styles.headerTitle}>Sản Phẩm</Text>
            <TouchableOpacity onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={26} color="#d9534f" />
            </TouchableOpacity>
        </View>
        {/* Thanh Tìm kiếm */}
        <TextInput
        style={styles.searchInput}
        placeholder="Tìm kiếm sản phẩm..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        />

        {/* Nút Sắp xếp giá */}
        <View style={styles.controlsContainer}>
        <TouchableOpacity
            style={styles.controlBtn}
            onPress={() => setSortType(prev => prev === 'priceAsc' ? 'priceDesc' : 'priceAsc')}
        >
            <Text style={styles.controlText}>
            Giá: {sortType === 'priceAsc' ? '↑ Tăng dần' : '↓ Giảm dần'}
            </Text>
        </TouchableOpacity>
        </View>

        {/* Filter chips lọc theo khoảng giá */}
        <View style={styles.filterRow}>
        {[
            { label: 'Tất cả',      value: 'all' },
            { label: '< 100k',      value: 'under100' },
            { label: '100k–500k',   value: '100to500' },
            { label: '> 500k',      value: 'over500' },
        ].map((option) => (
            <TouchableOpacity
            key={option.value}
            style={[
                styles.filterChip,
                filterPrice === option.value && styles.filterChipActive,
            ]}
            onPress={() => setFilterPrice(option.value)}
            >
            <Text
                style={[
                styles.filterChipText,
                filterPrice === option.value && styles.filterChipTextActive,
                ]}
            >
                {option.label}
            </Text>
            </TouchableOpacity>
        ))}
        </View>

        {/* Danh sách Sản phẩm */}
        <FlatList
            data={processedProducts}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={<Text style={styles.emptyText}>Không tìm thấy sản phẩm nào.</Text>}
        />

        {/* Nút Thêm sản phẩm (Floating Action Button) */}
        <TouchableOpacity 
            style={styles.fab}
            onPress={() => navigation.navigate('AddProduct')}
        >
            <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 50 : 20,
        paddingBottom: 10,
        backgroundColor: '#fff',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
    },
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchInput: {
        backgroundColor: '#fff',
        padding: 12,
        margin: 15,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    controlsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        marginBottom: 10,
    },
    controlBtn: {
        backgroundColor: '#e0e0e0',
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 20,
    },
    controlText: {
        fontSize: 14,
        color: '#333',
        fontWeight: '500',
    },
    listContainer: {
        padding: 15,
        paddingBottom: 80, // Chừa khoảng trống cho FAB
    },
    card: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 10,
        marginBottom: 15,
        overflow: 'hidden',
        elevation: 3, // Bóng cho Android
        shadowColor: '#000', // Bóng cho iOS/Web
        shadowOpacity: 0.1,
        shadowRadius: 5,
    },
    productImage: {
        width: 100,
        height: 100,
        resizeMode: 'cover',
    },
    cardInfo: {
        flex: 1,
        padding: 10,
        justifyContent: 'center',
    },
    productName: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    productType: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
    },
    productPrice: {
        fontSize: 16,
        color: '#d9534f',
        fontWeight: 'bold',
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 50,
        color: '#888',
        fontSize: 16,
    },
    fab: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        backgroundColor: '#007BFF',
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    fabText: {
        color: '#fff',
        fontSize: 30,
        fontWeight: 'bold',
        lineHeight: 32, // Căn giữa dấu + tốt hơn trên một số thiết bị
    },
    filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    marginBottom: 10,
    gap: 8,
    },
    filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#fff',
    },
    filterChipActive: {
    backgroundColor: '#007BFF',
    borderColor: '#007BFF',
    },
    filterChipText: {
    fontSize: 13,
    color: '#555',
    fontWeight: '500',
    },
    filterChipTextActive: {
    color: '#fff',
    fontWeight: '600',
    },
});