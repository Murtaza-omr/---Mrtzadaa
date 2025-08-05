
import { Text, View, TextInput, Alert, ScrollView } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import Button from '../../components/Button';
import { commonStyles, buttonStyles, colors } from '../../styles/commonStyles';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert('خطأ', 'يرجى ملء جميع الحقول');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert('خطأ', 'يرجى إدخال بريد إلكتروني صحيح');
      return;
    }

    if (password.length < 6) {
      Alert.alert('خطأ', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('خطأ', 'كلمة المرور وتأكيد كلمة المرور غير متطابقتين');
      return;
    }

    setIsLoading(true);

    try {
      // Get existing users
      const users = await AsyncStorage.getItem('users');
      const userList = users ? JSON.parse(users) : [];

      // Check if user already exists
      const existingUser = userList.find((u: any) => u.email === email);
      if (existingUser) {
        Alert.alert('خطأ', 'هذا البريد الإلكتروني مسجل مسبقاً');
        setIsLoading(false);
        return;
      }

      // Create new user
      const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password,
        createdAt: new Date().toISOString(),
        esimCount: 0
      };

      userList.push(newUser);
      await AsyncStorage.setItem('users', JSON.stringify(userList));
      await AsyncStorage.setItem('currentUser', JSON.stringify(newUser));

      Alert.alert('تم إنشاء الحساب', 'تم إنشاء حسابك بنجاح!', [
        { text: 'موافق', onPress: () => router.push('/dashboard') }
      ]);
    } catch (error) {
      console.error('Registration error:', error);
      Alert.alert('خطأ', 'حدث خطأ أثناء إنشاء الحساب');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={commonStyles.container} contentContainerStyle={commonStyles.scrollContainer}>
      {/* Header */}
      <View style={commonStyles.section}>
        <Text style={commonStyles.title}>📝 إنشاء حساب جديد</Text>
        <Text style={commonStyles.subtitle}>انضم إلى منصة أسطورة الشرائح</Text>
      </View>

      {/* Registration Form */}
      <View style={commonStyles.card}>
        <Text style={commonStyles.inputLabel}>الاسم الكامل</Text>
        <TextInput
          style={commonStyles.input}
          value={name}
          onChangeText={setName}
          placeholder="أدخل اسمك الكامل"
          placeholderTextColor={colors.grey}
        />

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
          placeholder="أدخل كلمة المرور (6 أحرف على الأقل)"
          placeholderTextColor={colors.grey}
          secureTextEntry
        />

        <Text style={commonStyles.inputLabel}>تأكيد كلمة المرور</Text>
        <TextInput
          style={commonStyles.input}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="أعد إدخال كلمة المرور"
          placeholderTextColor={colors.grey}
          secureTextEntry
        />

        <Button
          text={isLoading ? "جاري إنشاء الحساب..." : "إنشاء الحساب"}
          onPress={handleRegister}
          style={[buttonStyles.primary, { marginTop: 16 }]}
        />
      </View>

      {/* Navigation */}
      <View style={commonStyles.buttonContainer}>
        <Text style={commonStyles.textSecondary}>لديك حساب بالفعل؟</Text>
        <Button
          text="تسجيل الدخول"
          onPress={() => router.push('/auth/login')}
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
