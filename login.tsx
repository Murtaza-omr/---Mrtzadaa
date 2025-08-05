
import { Text, View, TextInput, Alert, ScrollView } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import Button from '../../components/Button';
import { commonStyles, buttonStyles, colors } from '../../styles/commonStyles';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('خطأ', 'يرجى ملء جميع الحقول');
      return;
    }

    setIsLoading(true);
    
    try {
      // Simple local authentication (in a real app, this would be server-side)
      const users = await AsyncStorage.getItem('users');
      const userList = users ? JSON.parse(users) : [];
      
      const user = userList.find((u: any) => u.email === email && u.password === password);
      
      if (user) {
        await AsyncStorage.setItem('currentUser', JSON.stringify(user));
        Alert.alert('نجح تسجيل الدخول', 'مرحباً بك في منصة أسطورة الشرائح', [
          { text: 'موافق', onPress: () => router.push('/dashboard') }
        ]);
      } else {
        Alert.alert('خطأ', 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('خطأ', 'حدث خطأ أثناء تسجيل الدخول');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={commonStyles.container} contentContainerStyle={commonStyles.scrollContainer}>
      {/* Header */}
      <View style={commonStyles.section}>
        <Text style={commonStyles.title}>🔐 تسجيل الدخول</Text>
        <Text style={commonStyles.subtitle}>ادخل إلى حسابك في منصة أسطورة الشرائح</Text>
      </View>

      {/* Login Form */}
      <View style={commonStyles.card}>
        <Text style={commonStyles.inputLabel}>البريد الإلكتروني</Text>
        <TextInput
          style={commonStyles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="أدخل بريدك الإلكتروني"
          placeholderTextColor={colors.grey}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={commonStyles.inputLabel}>كلمة المرور</Text>
        <TextInput
          style={commonStyles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="أدخل كلمة المرور"
          placeholderTextColor={colors.grey}
          secureTextEntry
        />

        <Button
          text={isLoading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
          onPress={handleLogin}
          style={[buttonStyles.primary, { marginTop: 16 }]}
        />
      </View>

      {/* Navigation */}
      <View style={commonStyles.buttonContainer}>
        <Text style={commonStyles.textSecondary}>ليس لديك حساب؟</Text>
        <Button
          text="إنشاء حساب جديد"
          onPress={() => router.push('/auth/register')}
          style={buttonStyles.secondary}
        />
        <Button
          text="العودة للرئيسية"
          onPress={() => router.back()}
          style={[buttonStyles.secondary, { backgroundColor: colors.backgroundAlt }]}
        />
      </View>
    </ScrollView>
  );
}
