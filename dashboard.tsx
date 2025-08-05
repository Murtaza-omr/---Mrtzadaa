
import { Text, View, ScrollView, Alert, FlatList } from 'react-native';
import { useState, useEffect } from 'react';
import { router } from 'expo-router';
import Button from '../components/Button';
import { commonStyles, buttonStyles, colors } from '../styles/commonStyles';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  id: string;
  name: string;
  email: string;
  esimCount: number;
  createdAt: string;
}

interface ESIMRecord {
  id: string;
  userId: string;
  smDpAddress: string;
  activationCode: string;
  confirmationCode: string;
  createdAt: string;
}

export default function DashboardScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [esimRecords, setEsimRecords] = useState<ESIMRecord[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalESIMs: 0,
    todayESIMs: 0,
    monthESIMs: 0
  });

  useEffect(() => {
    loadUserData();
    loadStats();
  }, []);

  const loadUserData = async () => {
    try {
      const currentUserData = await AsyncStorage.getItem('currentUser');
      if (currentUserData) {
        const userData = JSON.parse(currentUserData);
        setUser(userData);
        
        // Load user's eSIM records
        const records = await AsyncStorage.getItem('esimRecords');
        if (records) {
          const allRecords = JSON.parse(records);
          const userRecords = allRecords.filter((record: ESIMRecord) => record.userId === userData.id);
          setEsimRecords(userRecords);
        }
      } else {
        router.replace('/auth/login');
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadStats = async () => {
    try {
      const users = await AsyncStorage.getItem('users');
      const records = await AsyncStorage.getItem('esimRecords');
      
      const userList = users ? JSON.parse(users) : [];
      const recordList = records ? JSON.parse(records) : [];
      
      const today = new Date().toDateString();
      const thisMonth = new Date().getMonth();
      const thisYear = new Date().getFullYear();
      
      const todayRecords = recordList.filter((record: ESIMRecord) => 
        new Date(record.createdAt).toDateString() === today
      );
      
      const monthRecords = recordList.filter((record: ESIMRecord) => {
        const recordDate = new Date(record.createdAt);
        return recordDate.getMonth() === thisMonth && recordDate.getFullYear() === thisYear;
      });
      
      setStats({
        totalUsers: userList.length,
        totalESIMs: recordList.length,
        todayESIMs: todayRecords.length,
        monthESIMs: monthRecords.length
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'تسجيل الخروج',
      'هل أنت متأكد من تسجيل الخروج؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تسجيل الخروج',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('currentUser');
            router.replace('/');
          }
        }
      ]
    );
  };

  const deleteESIMRecord = async (recordId: string) => {
    Alert.alert(
      'حذف البطاقة',
      'هل أنت متأكد من حذف هذه البطاقة؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            try {
              const records = await AsyncStorage.getItem('esimRecords');
              if (records) {
                const recordList = JSON.parse(records);
                const updatedRecords = recordList.filter((record: ESIMRecord) => record.id !== recordId);
                await AsyncStorage.setItem('esimRecords', JSON.stringify(updatedRecords));
                
                // Update local state
                setEsimRecords(prev => prev.filter(record => record.id !== recordId));
                
                Alert.alert('تم الحذف', 'تم حذف البطاقة بنجاح');
              }
            } catch (error) {
              console.error('Error deleting record:', error);
              Alert.alert('خطأ', 'حدث خطأ أثناء حذف البطاقة');
            }
          }
        }
      ]
    );
  };

  const renderESIMRecord = ({ item }: { item: ESIMRecord }) => (
    <View style={commonStyles.card}>
      <View style={commonStyles.row}>
        <View style={{ flex: 1 }}>
          <Text style={[commonStyles.text, { fontSize: 14, fontWeight: '600' }]}>
            {item.smDpAddress.substring(0, 30)}...
          </Text>
          <Text style={[commonStyles.textSecondary, { fontSize: 12 }]}>
            رمز التفعيل: {item.activationCode}
          </Text>
          <Text style={[commonStyles.textSecondary, { fontSize: 12 }]}>
            تاريخ الإنشاء: {new Date(item.createdAt).toLocaleDateString('ar-SA')}
          </Text>
        </View>
        <Button
          text="حذف"
          onPress={() => deleteESIMRecord(item.id)}
          style={[buttonStyles.small, { backgroundColor: colors.error }]}
        />
      </View>
    </View>
  );

  if (!user) {
    return (
      <View style={[commonStyles.container, commonStyles.content]}>
        <Text style={commonStyles.text}>جاري التحميل...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={commonStyles.container} contentContainerStyle={commonStyles.scrollContainer}>
      {/* Header */}
      <View style={commonStyles.section}>
        <Text style={commonStyles.title}>👤 لوحة التحكم</Text>
        <Text style={commonStyles.subtitle}>مرحباً، {user.name}</Text>
      </View>

      {/* User Stats */}
      <View style={commonStyles.card}>
        <Text style={[commonStyles.text, { fontSize: 18, fontWeight: '600', marginBottom: 16 }]}>
          إحصائياتك الشخصية
        </Text>
        <View style={commonStyles.row}>
          <View style={{ alignItems: 'center', flex: 1 }}>
            <Text style={[commonStyles.title, { fontSize: 24, color: colors.primary }]}>
              {esimRecords.length}
            </Text>
            <Text style={commonStyles.textSecondary}>البطاقات المُنشأة</Text>
          </View>
          <View style={{ alignItems: 'center', flex: 1 }}>
            <Text style={[commonStyles.title, { fontSize: 24, color: colors.secondary }]}>
              {new Date(user.createdAt).toLocaleDateString('ar-SA')}
            </Text>
            <Text style={commonStyles.textSecondary}>تاريخ التسجيل</Text>
          </View>
        </View>
      </View>

      {/* Platform Stats */}
      <View style={commonStyles.card}>
        <Text style={[commonStyles.text, { fontSize: 18, fontWeight: '600', marginBottom: 16 }]}>
          📊 إحصائيات المنصة
        </Text>
        <View style={{ gap: 12 }}>
          <View style={commonStyles.row}>
            <Text style={commonStyles.text}>إجمالي المستخدمين:</Text>
            <Text style={[commonStyles.text, { color: colors.primary, fontWeight: '600' }]}>
              {stats.totalUsers}
            </Text>
          </View>
          <View style={commonStyles.row}>
            <Text style={commonStyles.text}>إجمالي البطاقات:</Text>
            <Text style={[commonStyles.text, { color: colors.secondary, fontWeight: '600' }]}>
              {stats.totalESIMs}
            </Text>
          </View>
          <View style={commonStyles.row}>
            <Text style={commonStyles.text}>البطاقات اليوم:</Text>
            <Text style={[commonStyles.text, { color: colors.success, fontWeight: '600' }]}>
              {stats.todayESIMs}
            </Text>
          </View>
          <View style={commonStyles.row}>
            <Text style={commonStyles.text}>البطاقات هذا الشهر:</Text>
            <Text style={[commonStyles.text, { color: colors.accent, fontWeight: '600' }]}>
              {stats.monthESIMs}
            </Text>
          </View>
        </View>
      </View>

      {/* eSIM Records */}
      <View style={commonStyles.section}>
        <Text style={[commonStyles.text, { fontSize: 18, fontWeight: '600', marginBottom: 16 }]}>
          📱 بطاقاتك السابقة
        </Text>
        {esimRecords.length > 0 ? (
          <FlatList
            data={esimRecords}
            renderItem={renderESIMRecord}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        ) : (
          <View style={commonStyles.card}>
            <Text style={commonStyles.textSecondary}>لم تقم بإنشاء أي بطاقات بعد</Text>
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={commonStyles.buttonContainer}>
        <Button
          text="🏠 العودة للرئيسية"
          onPress={() => router.push('/')}
          style={buttonStyles.primary}
        />
        <Button
          text="🚪 تسجيل الخروج"
          onPress={handleLogout}
          style={[buttonStyles.secondary, { backgroundColor: colors.error }]}
        />
      </View>
    </ScrollView>
  );
}
