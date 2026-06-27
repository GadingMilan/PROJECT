import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { API_URL, BASE_URL } from "../config/api";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";

// Icons
import {
  User,
  Mail,
  Phone,
  MapPin,
  Camera,
  LogOut,
  Save,
} from "lucide-react-native";

// Helper: fix image URLs containing localhost so they work on mobile devices
const fixImageUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;
  return url.replace(/http:\/\/localhost:5000/g, BASE_URL)
            .replace(/http:\/\/127\.0\.0\.1:5000/g, BASE_URL);
};

export default function ProfileScreen() {
  const { user, token, logout, updateUser } = useAuth();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || "");
      setAddress(user.address || "");
      setAvatarUri(user.avatar || null);
    }
  }, [user]);

  const handlePickAvatar = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Izin Ditolak", "Aplikasi butuh izin akses galeri foto.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const pickedUri = result.assets[0].uri;
        setAvatarUri(pickedUri);
        await handleUploadAvatar(pickedUri);
      }
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Gagal mengambil foto profil.");
    }
  };

  const handleUploadAvatar = async (uri: string) => {
    try {
      setUploadingAvatar(true);
      const fileName = uri.split("/").pop() || "avatar.jpg";
      const match = /\.(\w+)$/.exec(fileName);
      const type = match ? `image/${match[1]}` : `image/jpeg`;

      const formData = new FormData();
      formData.append("avatar", {
        uri: Platform.OS === "ios" ? uri.replace("file://", "") : uri,
        name: fileName,
        type,
      } as any);

      const res = await fetch(`${API_URL}/auth/upload-avatar`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        Alert.alert("Gagal", data.message || "Gagal mengunggah foto profil.");
        return;
      }

      if (user) {
        await updateUser({
          ...user,
          avatar: data.user.avatar,
        });
      }
      Alert.alert("Sukses", "Foto profil berhasil diperbarui!");
    } catch (e) {
      console.error(e);
      Alert.alert("Error Upload", "Gagal mengunggah foto ke server.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Nama lengkap tidak boleh kosong!");
      return;
    }

    try {
      setSaving(true);
      const res = await fetch(`${API_URL}/auth/update-profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: user?.email,
          name,
          phone,
          address,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        Alert.alert("Gagal", data.message || "Gagal memperbarui profil.");
        return;
      }

      await updateUser(data.user);
      Alert.alert("Sukses", "Profil Anda berhasil disimpan!");
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Gagal menghubungkan ke server.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Keluar Akun", "Apakah Anda yakin ingin keluar dari aplikasi?", [
      { text: "Batal", style: "cancel" },
      { text: "Keluar", style: "destructive", onPress: () => logout() },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerLabel}>Pengaturan Akun</Text>
          <Text style={styles.headerTitle}>Profil Saya</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={18} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            {fixImageUrl(avatarUri) ? (
              <Image source={{ uri: fixImageUrl(avatarUri)! }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarChar}>
                  {user?.name?.charAt(0) || "U"}
                </Text>
              </View>
            )}

            {uploadingAvatar ? (
              <View style={styles.uploadingOverlay}>
                <ActivityIndicator color="#fff" size="small" />
              </View>
            ) : (
              <TouchableOpacity
                style={styles.cameraBtn}
                onPress={handlePickAvatar}
              >
                <Camera size={16} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.roleBadge}>Warga Resmi</Text>
        </View>

        {/* Form */}
        <View style={styles.formCard}>
          {/* Name */}
          <Text style={styles.label}>Nama Lengkap</Text>
          <View style={styles.inputWrapper}>
            <User size={18} color="#94a3b8" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Nama Lengkap Anda"
              placeholderTextColor="#94a3b8"
            />
          </View>

          {/* Email (Disabled) */}
          <Text style={styles.label}>Alamat Email</Text>
          <View style={[styles.inputWrapper, styles.disabledWrapper]}>
            <Mail size={18} color="#94a3b8" style={styles.inputIcon} />
            <TextInput
              style={[styles.input, styles.disabledInput]}
              value={user?.email || ""}
              editable={false}
            />
          </View>

          {/* Phone */}
          <Text style={styles.label}>Nomor Telepon</Text>
          <View style={styles.inputWrapper}>
            <Phone size={18} color="#94a3b8" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="Nomor Telepon Warga"
              placeholderTextColor="#94a3b8"
              keyboardType="phone-pad"
            />
          </View>

          {/* Address */}
          <Text style={styles.label}>Alamat Rumah</Text>
          <View style={styles.inputWrapper}>
            <MapPin size={18} color="#94a3b8" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={address}
              onChangeText={setAddress}
              placeholder="Alamat Lengkap Warga"
              placeholderTextColor="#94a3b8"
            />
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleSaveProfile}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View style={styles.saveBtnContent}>
                <Save size={18} color="#fff" />
                <Text style={styles.saveBtnText}>Simpan Profil</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#0f172a",
  },
  logoutBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#fef2f2",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#fee2e2",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  avatarSection: {
    alignItems: "center",
    marginBottom: 28,
  },
  avatarContainer: {
    position: "relative",
    width: 100,
    height: 100,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "#fff",
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#0f172a",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
  },
  avatarChar: {
    color: "#fff",
    fontSize: 36,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  uploadingOverlay: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.6)",
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  cameraBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#0f172a",
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  roleBadge: {
    fontSize: 10,
    fontWeight: "800",
    backgroundColor: "#f1f5f9",
    color: "#475569",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    textTransform: "uppercase",
    marginTop: 12,
  },
  formCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    backgroundColor: "#f8fafc",
    marginBottom: 16,
  },
  disabledWrapper: {
    backgroundColor: "#f1f5f9",
    borderColor: "#e2e8f0",
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: "#0f172a",
    fontWeight: "500",
  },
  disabledInput: {
    color: "#64748b",
  },
  saveBtn: {
    backgroundColor: "#0f172a",
    borderRadius: 14,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  saveBtnContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
});
