import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Image,
  Modal,
  Alert,
  ActivityIndicator,
  ScrollView,
  Platform,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { API_URL, BASE_URL } from "../config/api";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";

// Icons
import {
  Search,
  Plus,
  X,
  Camera,
  Image as ImageIcon,
  MapPin,
  Clock,
  Eye,
  Check,
} from "lucide-react-native";

// Helper: fix image URLs containing localhost so they work on mobile devices
const fixImageUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;
  return url.replace(/http:\/\/localhost:5000/g, BASE_URL)
            .replace(/http:\/\/127\.0\.0\.1:5000/g, BASE_URL);
};

export default function MyReportsScreen() {
  const { user, token } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form fields
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Infrastructure");
  const [description, setDescription] = useState("");
  const [locationText, setLocationText] = useState("");
  const [latitude, setLatitude] = useState(-6.2);
  const [longitude, setLongitude] = useState(106.816666);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [gpsLoading, setGpsLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchReports = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/reports?citizenId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setReports(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchReports();
    }, [user])
  );

  const handleGetLocation = async () => {
    try {
      setGpsLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Izin Ditolak",
          "Aplikasi membutuhkan izin lokasi untuk mengambil koordinat."
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setLatitude(location.coords.latitude);
      setLongitude(location.coords.longitude);

      // Attempt reverse geocoding
      const geocodes = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (geocodes && geocodes.length > 0) {
        const geo = geocodes[0];
        const formattedAddress = [geo.street, geo.district, geo.city]
          .filter(Boolean)
          .join(", ");
        setLocationText(formattedAddress || `Jalan Dekat ${geo.city || ""}`);
      }

      Alert.alert(
        "Lokasi Diperoleh",
        `Koordinat: ${location.coords.latitude.toFixed(6)}, ${location.coords.longitude.toFixed(6)}`
      );
    } catch (err) {
      console.error(err);
      Alert.alert("Gagal Lokasi", "Gagal mendapatkan koordinat GPS.");
    } finally {
      setGpsLoading(false);
    }
  };

  const handlePickImage = async (useCamera: boolean) => {
    try {
      let result;
      if (useCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Izin Kamera", "Izin akses kamera dibutuhkan.");
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          quality: 0.8,
        });
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Izin Galeri", "Izin akses galeri dibutuhkan.");
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          allowsEditing: true,
          quality: 0.8,
        });
      }

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const pickedUri = result.assets[0].uri;
        setImageUri(pickedUri);
        // Upload immediately
        await handleUploadImage(pickedUri);
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Gagal Foto", "Gagal mengambil gambar.");
    }
  };

  const handleUploadImage = async (uri: string) => {
    try {
      setUploading(true);
      const fileName = uri.split("/").pop() || "report.jpg";
      const match = /\.(\w+)$/.exec(fileName);
      const type = match ? `image/${match[1]}` : `image/jpeg`;

      const formData = new FormData();
      formData.append("image", {
        uri: Platform.OS === "ios" ? uri.replace("file://", "") : uri,
        name: fileName,
        type,
      } as any);

      const res = await fetch(`${API_URL}/reports/upload-image`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        Alert.alert("Upload Gagal", data.message || "Gagal mengupload gambar.");
        return;
      }

      setImageUrl(data.imageUrl);
      Alert.alert("Sukses", "Gambar berhasil di-upload ke server!");
    } catch (e) {
      console.error(e);
      Alert.alert("Error Upload", "Gagal menghubungi server upload.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !locationText.trim()) {
      Alert.alert("Kesalahan", "Mohon isi judul, deskripsi, dan lokasi!");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`${API_URL}/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          category,
          description,
          location: locationText,
          latitude,
          longitude,
          image: imageUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        Alert.alert("Error", data.message || "Gagal membuat laporan.");
        return;
      }

      Alert.alert("Sukses", "Laporan berhasil diajukan dan sedang ditinjau.");
      setIsModalOpen(false);

      // Reset
      setTitle("");
      setCategory("Infrastructure");
      setDescription("");
      setLocationText("");
      setImageUri(null);
      setImageUrl("");

      fetchReports();
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Koneksi terputus saat menyimpan laporan.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredReports = reports.filter((r) =>
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "Approved":
        return "Disetujui";
      case "Pending":
        return "Tertunda";
      case "Rejected":
        return "Ditolak";
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved":
        return "#22c55e";
      case "Pending":
        return "#eab308";
      case "Rejected":
        return "#ef4444";
      default:
        return "#64748b";
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerLabel}>Laporan Sipil</Text>
          <Text style={styles.headerTitle}>Laporan Saya</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setIsModalOpen(true)}
        >
          <Plus size={20} color="#fff" />
          <Text style={styles.addButtonText}>Baru</Text>
        </TouchableOpacity>
      </View>

      {/* Search Input */}
      <View style={styles.searchBar}>
        <Search size={18} color="#94a3b8" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari laporan saya..."
          placeholderTextColor="#94a3b8"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* List reports */}
      {loading ? (
        <ActivityIndicator size="large" color="#0f172a" style={{ flex: 1 }} />
      ) : filteredReports.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Tidak ada laporan ditemukan.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredReports}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.reportCard}
              onPress={() =>
                navigation.navigate("ReportDetail", { reportId: item.id })
              }
            >
              {fixImageUrl(item.image) ? (
                <Image source={{ uri: fixImageUrl(item.image)! }} style={styles.reportImage} />
              ) : (
                <View style={styles.reportImagePlaceholder}>
                  <MapPin size={32} color="#94a3b8" />
                </View>
              )}

              <View style={styles.reportInfo}>
                <View style={styles.reportHeader}>
                  <Text style={styles.reportCategory}>
                    {item.category === "Infrastructure" ? "Infrastruktur" : item.category}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: `${getStatusColor(item.status)}15` },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(item.status) },
                      ]}
                    >
                      {getStatusLabel(item.status)}
                    </Text>
                  </View>
                </View>

                <Text style={styles.reportTitle} numberOfLines={1}>
                  {item.title}
                </Text>

                <View style={styles.reportFooter}>
                  <Text style={styles.reportLocation} numberOfLines={1}>
                    📍 {item.location}
                  </Text>
                  <Text style={styles.reportDate}>
                    {new Date(item.createdAt).toLocaleDateString("id-ID")}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      {/* CREATE REPORT MODAL */}
      <Modal visible={isModalOpen} animationType="slide" transparent={false}>
        <SafeAreaView style={styles.modalContainer}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Buat Laporan Baru</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setIsModalOpen(false)}
            >
              <X size={22} color="#0f172a" />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.modalForm}
            showsVerticalScrollIndicator={false}
          >
            {/* Title */}
            <Text style={styles.label}>Judul Laporan</Text>
            <TextInput
              style={styles.formInput}
              placeholder="Contoh: Lampu jalan mati di Jalan Sudirman"
              placeholderTextColor="#94a3b8"
              value={title}
              onChangeText={setTitle}
            />

            {/* Category */}
            <Text style={styles.label}>Kategori</Text>
            <View style={styles.categoryRow}>
              {[
                { key: "Infrastructure", label: "Infrastruktur" },
                { key: "Public Safety", label: "Keamanan" },
                { key: "Sanitation", label: "Sanitasi" },
                { key: "Transportation", label: "Transportasi" },
                { key: "Utilities", label: "Utilitas" },
                { key: "Disaster / Emergency", label: "Darurat" },
                { key: "Urgent Cases", label: "Mendesak" },
              ].map((cat) => {
                const active = category === cat.key;
                return (
                  <TouchableOpacity
                    key={cat.key}
                    style={[
                      styles.categoryChip,
                      active && styles.categoryChipActive,
                    ]}
                    onPress={() => setCategory(cat.key)}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        active && styles.categoryChipTextActive,
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Description */}
            <Text style={styles.label}>Deskripsi Kerusakan</Text>
            <TextInput
              style={[styles.formInput, styles.textArea]}
              placeholder="Ceritakan kendala infrastruktur secara detail..."
              placeholderTextColor="#94a3b8"
              multiline
              numberOfLines={4}
              value={description}
              onChangeText={setDescription}
            />

            {/* Location */}
            <Text style={styles.label}>Lokasi / Alamat</Text>
            <View style={styles.locationContainer}>
              <TextInput
                style={[styles.formInput, { flex: 1, marginBottom: 0 }]}
                placeholder="Alamat atau patokan lokasi..."
                placeholderTextColor="#94a3b8"
                value={locationText}
                onChangeText={setLocationText}
              />
              <TouchableOpacity
                style={styles.gpsButton}
                onPress={handleGetLocation}
                disabled={gpsLoading}
              >
                {gpsLoading ? (
                  <ActivityIndicator color="#0f172a" size="small" />
                ) : (
                  <MapPin size={20} color="#0f172a" />
                )}
              </TouchableOpacity>
            </View>

            {/* Image Picker */}
            <Text style={styles.label}>Foto Bukti</Text>
            <View style={styles.imageSelectorContainer}>
              {imageUri ? (
                <View style={styles.previewImageContainer}>
                  <Image source={{ uri: imageUri }} style={styles.previewImage} />
                  {uploading && (
                    <View style={styles.imageUploadingOverlay}>
                      <ActivityIndicator color="#fff" />
                      <Text style={styles.imageUploadingText}>Uploading...</Text>
                    </View>
                  )}
                </View>
              ) : (
                <View style={styles.noImagePlaceholder}>
                  <ImageIcon size={36} color="#94a3b8" />
                  <Text style={styles.noImageText}>Belum ada foto terpilih</Text>
                </View>
              )}

              <View style={styles.imageButtonRow}>
                <TouchableOpacity
                  style={styles.imageBtn}
                  onPress={() => handlePickImage(true)}
                  disabled={uploading}
                >
                  <Camera size={16} color="#0f172a" />
                  <Text style={styles.imageBtnText}>Kamera</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.imageBtn}
                  onPress={() => handlePickImage(false)}
                  disabled={uploading}
                >
                  <ImageIcon size={16} color="#0f172a" />
                  <Text style={styles.imageBtnText}>Galeri</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Submit */}
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSubmit}
              disabled={submitting || uploading}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitBtnText}>Ajukan Pengaduan</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
    paddingBottom: 8,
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
  addButton: {
    backgroundColor: "#0f172a",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 6,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    marginHorizontal: 20,
    marginVertical: 12,
    paddingHorizontal: 16,
    height: 48,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0f172a",
    fontWeight: "500",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyText: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "600",
  },
  reportCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    overflow: "hidden",
    marginBottom: 16,
    flexDirection: "row",
    height: 110,
  },
  reportImage: {
    width: 90,
    height: "100%",
  },
  reportImagePlaceholder: {
    width: 90,
    height: "100%",
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
  },
  reportInfo: {
    flex: 1,
    padding: 12,
    justifyContent: "space-between",
  },
  reportHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reportCategory: {
    fontSize: 10,
    fontWeight: "700",
    color: "#94a3b8",
    textTransform: "uppercase",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },
  reportTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0f172a",
  },
  reportFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reportLocation: {
    fontSize: 11,
    color: "#94a3b8",
    fontWeight: "500",
    flex: 1,
  },
  reportDate: {
    fontSize: 10,
    color: "#64748b",
    fontWeight: "600",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0f172a",
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
  },
  modalForm: {
    padding: 20,
    paddingBottom: 40,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 8,
  },
  formInput: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 48,
    fontSize: 14,
    color: "#0f172a",
    backgroundColor: "#f8fafc",
    marginBottom: 20,
  },
  textArea: {
    height: 100,
    paddingTop: 12,
    textAlignVertical: "top",
  },
  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#f1f5f9",
  },
  categoryChipActive: {
    backgroundColor: "#0f172a",
  },
  categoryChipText: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "600",
  },
  categoryChipTextActive: {
    color: "#fff",
  },
  locationContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 20,
  },
  gpsButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
  },
  imageSelectorContainer: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 20,
    padding: 16,
    backgroundColor: "#f8fafc",
    marginBottom: 24,
  },
  noImagePlaceholder: {
    height: 120,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#cbd5e1",
  },
  noImageText: {
    fontSize: 12,
    color: "#94a3b8",
    fontWeight: "600",
    marginTop: 8,
  },
  previewImageContainer: {
    height: 160,
    borderRadius: 16,
    overflow: "hidden",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  imageUploadingOverlay: {
  position: "absolute",
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,

  backgroundColor: "rgba(0,0,0,0.5)",
  justifyContent: "center",
  alignItems: "center",
},
  imageUploadingText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
  },
  imageButtonRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
  },
  imageBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  imageBtnText: {
    fontSize: 12,
    color: "#0f172a",
    fontWeight: "700",
  },
  submitBtn: {
    backgroundColor: "#0f172a",
    borderRadius: 16,
    height: 52,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
});
