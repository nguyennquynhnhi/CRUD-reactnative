import { collection, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { db } from '../services/firebaseConfig';

export default function StatsScreen() {
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalValue: 0,
        categoryCount: {}
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Lắng nghe dữ liệu Real-time
        const unsubscribe = onSnapshot(collection(db, 'products'), (snapshot) => {
        let totalP = 0;
        let totalV = 0;
        let catCount = {};

        snapshot.forEach((doc) => {
            const data = doc.data();
            totalP += 1;
            totalV += data.gia || 0;

            const cat = data.loaisp || 'Khác';
            catCount[cat] = (catCount[cat] || 0) + 1;
        });

        setStats({
            totalProducts: totalP,
            totalValue: totalV,
            categoryCount: catCount
        });
        setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    if (loading) {
        return (
        <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#007BFF" />
        </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
        <Text style={styles.headerTitle}>Thống Kê Tổng Quan</Text>

        {/* Card: Tổng sản phẩm */}
        <View style={styles.card}>
            <Text style={styles.cardLabel}>Tổng số sản phẩm</Text>
            <Text style={styles.cardValue}>{stats.totalProducts}</Text>
        </View>

        {/* Card: Tổng giá trị */}
        <View style={styles.card}>
            <Text style={styles.cardLabel}>Tổng giá trị tồn kho</Text>
            <Text style={[styles.cardValue, { color: '#28a745' }]}>
            {stats.totalValue.toLocaleString('vi-VN')} VNĐ
            </Text>
        </View>

        {/* List: Phân loại */}
        <Text style={styles.subHeader}>Số lượng theo phân loại:</Text>
        <View style={styles.listContainer}>
            {Object.keys(stats.categoryCount).map((key) => (
            <View key={key} style={styles.listItem}>
                <Text style={styles.listKey}>{key}</Text>
                <Text style={styles.listValue}>{stats.categoryCount[key]} SP</Text>
            </View>
            ))}
            {Object.keys(stats.categoryCount).length === 0 && (
            <Text style={styles.emptyText}>Chưa có dữ liệu</Text>
            )}
        </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f7fa',
        padding: 20,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 20,
        textAlign: 'center',
        marginTop: 20,
    },
    card: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 12,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 3,
        alignItems: 'center',
    },
    cardLabel: {
        fontSize: 16,
        color: '#666',
        marginBottom: 8,
    },
    cardValue: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#007BFF',
    },
    subHeader: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginTop: 15,
        marginBottom: 10,
    },
    listContainer: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 15,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 3,
    },
    listItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    listKey: {
        fontSize: 16,
        color: '#444',
    },
    listValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#007BFF',
    },
    emptyText: {
        textAlign: 'center',
        color: '#999',
        fontStyle: 'italic',
        paddingTop: 10,
    }
});