
import { Text, View, ScrollView, TextInput, Alert, Share } from 'react-native';
import { useState, useRef, useEffect } from 'react';
import Button from '../components/Button';
import { commonStyles, buttonStyles, colors } from '../styles/commonStyles';
import QRCode from 'react-native-qrcode-svg';
import ViewShot from 'react-native-view-shot';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ESIMData {
  smDpAddress: string;
  activationCode: string;
  confirmationCode: string;
}

interface User {
  id: string;
  name: string;
  email: string;
}

export default function MainScreen() {
  const [esimData, setEsimData] = useState<ESIMData>({
    smDpAddress: '',
    activationCode: '',
    confirmationCode: ''
  });
  const [generatedESIM, setGeneratedESIM] = useState<ESIMData | null>(null);
  const [isManualMode, setIsManualMode] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const viewShotRef = useRef<ViewShot>(null);

  useEffect(() => {
    checkCurrentUser();
  }, []);

  const checkCurrentUser = async () => {
    try {
      const userData = await AsyncStorage.getItem('currentUser');
      if (userData) {
        setCurrentUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error checking current user:', error);
    }
  };

  // Generate random values for eSIM
  const generateRandomESIM = async () => {
    const randomSMDP = `1$rsp-prod.oberthur.net$${Math.random().toString(36).substring(2, 15).toUpperCase()}`;
    const randomActivation = Math.random().toString(36).substring(2, 20).toUpperCase();
    const randomConfirmation = Math.random().toString(36).substring(2, 12).toUpperCase();
    
    const newESIM = {
      smDpAddress: randomSMDP,
      activationCode: randomActivation,
      confirmationCode: randomConfirmation
    };
    
    setGeneratedESIM(newESIM);
    await saveESIMRecord(newESIM);
    console.log('Generated random eSIM:', newESIM);
  };

  // Generate eSIM from manual input
  const generateManualESIM = async () => {
    if (!esimData.smDpAddress || !esimData.activationCode || !esimData.confirmationCode) {
      Alert.alert('خطأ', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }
    
    setGeneratedESIM(esimData);
    await saveESIMRecord(esimData);
    console.log('Generated manual eSIM:', esimData);
  };

  // Save eSIM record to storage
  const saveESIMRecord = async (esimData: ESIMData) => {
    try {
      // Save to global records
      const records = await AsyncStorage.getItem('esimRecords');
      const recordList = records ? JSON.parse(records) : [];
      
      const newRecord = {
        id: Date.now().toString(),
        userId: currentUser?.id || 'anonymous',
        ...esimData,
        createdAt: new Date().toISOString()
      };
      
      recordList.push(newRecord);
      await AsyncStorage.setItem('esimRecords', JSON.stringify(recordList));
      
      // Update user's eSIM count if logged in
      if (currentUser) {
        const users = await AsyncStorage.getItem('users');
        if (users) {
          const userList = JSON.parse(users);
          const userIndex = userList.findIndex((u: any) => u.id === currentUser.id);
          if (userIndex !== -1) {
            userList[userIndex].esimCount = (userList[userIndex].esimCount || 0) + 1;
            await AsyncStorage.setItem('users', JSON.stringify(userList));
            
            // Update current user data
            const updatedUser = { ...currentUser, esimCount: userList[userIndex].esimCount };
            await AsyncStorage.setItem('currentUser', JSON.stringify(updatedUser));
            setCurrentUser(updatedUser);
          }
        }
      }
    } catch (error) {
      console.error('Error saving eSIM record:', error);
    }
  };

  // Create QR code data
  const createQRData = (data: ESIMData) => {
    return `LPA:1$${data.smDpAddress}$${data.activationCode}$${data.confirmationCode}`;
  };

  // Copy all values to clipboard
  const copyAllValues = async () => {
    if (!generatedESIM) return;
    
    const textToCopy = `
عنوان SM-DP+: ${generatedESIM.smDpAddress}
رمز التفعيل: ${generatedESIM.activationCode}
رمز التأكيد: ${generatedESIM.confirmationCode}
    `.trim();
    
    await Clipboard.setStringAsync(textToCopy);
    Alert.alert('تم النسخ', 'تم نسخ جميع البيانات إلى الحافظة');
  };

  // Save card as image
  const saveCardAsImage = async () => {
    if (!viewShotRef.current) return;
    
    try {
      const uri = await viewShotRef.current.capture();
      await Share.share({
        url: uri,
        message: 'بطاقة eSIM من منصة أسطورة الشرائح'
      });
    } catch (error) {
      console.error('Error saving image:', error);
      Alert.alert('خطأ', 'حدث خطأ أثناء حفظ الصورة');
    }
  };

  return (
    <ScrollView style={commonStyles.container} contentContainerStyle={commonStyles.scrollContainer}>
      {/* Header */}
      <View style={commonStyles.section}>
        <Text style={commonStyles.title}>👑 منصة أسطورة الشرائح</Text>
        <Text style={commonStyles.subtitle}>eSIM Legend Platform</Text>
        <Text style={commonStyles.textSecondary}>
          المطور: مرتضى | إنستغرام: @hd34
        </Text>
        {currentUser && (
          <Text style={[commonStyles.textSecondary, { color: colors.success, marginTop: 8 }]}>
            مرحباً، {currentUser.name} 👋
          </Text>
        )}
      </View>

      {/* Mode Selection */}
      <View style={commonStyles.section}>
        <View style={commonStyles.row}>
          <Button
            text="توليد تلقائي"
            onPress={() => setIsManualMode(false)}
            style={[
              buttonStyles.secondary,
              { flex: 1, marginRight: 8 },
              !isManualMode && { backgroundColor: colors.primary }
            ]}
          />
          <Button
            text="إدخال يدوي"
            onPress={() => setIsManualMode(true)}
            style={[
              buttonStyles.secondary,
              { flex: 1, marginLeft: 8 },
              isManualMode && { backgroundColor: colors.primary }
            ]}
          />
        </View>
      </View>

      {/* Manual Input Form */}
      {isManualMode && (
        <View style={commonStyles.card}>
          <Text style={commonStyles.inputLabel}>عنوان SM-DP+</Text>
          <TextInput
            style={commonStyles.input}
            value={esimData.smDpAddress}
            onChangeText={(text) => setEsimData({...esimData, smDpAddress: text})}
            placeholder="أدخل عنوان SM-DP+"
            placeholderTextColor={colors.grey}
          />

          <Text style={commonStyles.inputLabel}>رمز التفعيل</Text>
          <TextInput
            style={commonStyles.input}
            value={esimData.activationCode}
            onChangeText={(text) => setEsimData({...esimData, activationCode: text})}
            placeholder="أدخل رمز التفعيل"
            placeholderTextColor={colors.grey}
          />

          <Text style={commonStyles.inputLabel}>رمز التأكيد</Text>
          <TextInput
            style={commonStyles.input}
            value={esimData.confirmationCode}
            onChangeText={(text) => setEsimData({...esimData, confirmationCode: text})}
            placeholder="أدخل رمز التأكيد"
            placeholderTextColor={colors.grey}
          />

          <Button
            text="إنشاء البطاقة"
            onPress={generateManualESIM}
            style={buttonStyles.primary}
          />
        </View>
      )}

      {/* Auto Generation Button */}
      {!isManualMode && (
        <View style={commonStyles.section}>
          <Button
            text="🎲 توليد بطاقة eSIM تلقائياً"
            onPress={generateRandomESIM}
            style={buttonStyles.primary}
          />
        </View>
      )}

      {/* Generated eSIM Card */}
      {generatedESIM && (
        <ViewShot ref={viewShotRef} options={{ format: "png", quality: 0.9 }}>
          <View style={commonStyles.esimCard}>
            <Text style={[commonStyles.title, { color: colors.text, marginBottom: 20 }]}>
              🏆 بطاقة eSIM
            </Text>

            {/* QR Code */}
            <View style={{ backgroundColor: 'white', padding: 20, borderRadius: 16, marginBottom: 20 }}>
              <QRCode
                value={createQRData(generatedESIM)}
                size={200}
                color="black"
                backgroundColor="white"
              />
            </View>

            <Text style={[commonStyles.textSecondary, { marginBottom: 20, fontSize: 16 }]}>
              امسح هذا الرمز لتفعيل شريحتك
            </Text>

            {/* eSIM Details */}
            <View style={{ width: '100%', gap: 12 }}>
              <View>
                <Text style={[commonStyles.inputLabel, { textAlign: 'center', color: colors.accent }]}>
                  عنوان SM-DP+
                </Text>
                <Text style={[commonStyles.text, { fontSize: 14, fontFamily: 'monospace' }]}>
                  {generatedESIM.smDpAddress}
                </Text>
              </View>

              <View>
                <Text style={[commonStyles.inputLabel, { textAlign: 'center', color: colors.accent }]}>
                  رمز التفعيل
                </Text>
                <Text style={[commonStyles.text, { fontSize: 14, fontFamily: 'monospace' }]}>
                  {generatedESIM.activationCode}
                </Text>
              </View>

              <View>
                <Text style={[commonStyles.inputLabel, { textAlign: 'center', color: colors.accent }]}>
                  رمز التأكيد
                </Text>
                <Text style={[commonStyles.text, { fontSize: 14, fontFamily: 'monospace' }]}>
                  {generatedESIM.confirmationCode}
                </Text>
              </View>
            </View>
          </View>
        </ViewShot>
      )}

      {/* Action Buttons */}
      {generatedESIM && (
        <View style={commonStyles.buttonContainer}>
          <Button
            text="📋 نسخ جميع البيانات"
            onPress={copyAllValues}
            style={buttonStyles.secondary}
          />
          <Button
            text="💾 حفظ البطاقة كصورة"
            onPress={saveCardAsImage}
            style={buttonStyles.secondary}
          />
          {currentUser ? (
            <Button
              text="📊 لوحة التحكم"
              onPress={() => router.push('/dashboard')}
              style={buttonStyles.primary}
            />
          ) : (
            <Button
              text="👤 تسجيل الدخول"
              onPress={() => router.push('/auth/login')}
              style={buttonStyles.primary}
            />
          )}
        </View>
      )}

      {/* Footer */}
      <View style={[commonStyles.section, { marginTop: 40 }]}>
        <Text style={commonStyles.textSecondary}>
          منصة أسطورة الشرائح - eSIM Legend Platform
        </Text>
        <Text style={[commonStyles.textSecondary, { fontSize: 12, marginTop: 8 }]}>
          تم التطوير بواسطة مرتضى | @hd34
        </Text>
      </View>
    </ScrollView>
  );
}
