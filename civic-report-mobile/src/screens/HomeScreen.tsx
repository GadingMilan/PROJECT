import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { API_URL, BASE_URL } from "../config/api";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";

// Icons
import {
  TrendingUp,
  CheckCircle2,
  Clock3,
  MapPinned,
  ChevronRight,
  Plus,
} from "lucide-react-native";

// Helper: fix image URLs containing localhost so they work on mobile devices
const fixImageUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;
  // Replace http://localhost:5000 with the actual BASE_URL
  return url.replace(/http:\/\/localhost:5000/g, BASE_URL)
            .replace(/http:\/\/127\.0\.0\.1:5000/g, BASE_URL);
};

export default function HomeScreen() {
  const { user, token } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [stats, setStats] = useState({ active: 0, resolved: 0, pending: 0 });
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboardData = async () => {
    if (!user) return;
    try {
      // Fetch Stats
      const statsRes = await fetch(
        `${API_URL}/reports/stats?citizenId=${user.id}`
      );
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      // Fetch Recent Reports
      const reportsRes = await fetch(`${API_URL}/reports?citizenId=${user.id}`);
      if (reportsRes.ok) {
        const reportsData = await reportsRes.json();
        setReports(reportsData.slice(0, 4)); // Show top 4 reports
      }
    } catch (e) {
      console.error("Failed to load dashboard data", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [user])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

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
        return "#22c55e"; // green-500
      case "Pending":
        return "#eab308"; // yellow-500
      case "Rejected":
        return "#ef4444"; // red-500
      default:
        return "#64748b";
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Welcome Section */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Selamat datang,</Text>
            <Text style={styles.nameText}>{user?.name || "Warga"}</Text>
          </View>
          {fixImageUrl(user?.avatar) ? (
            <Image source={{ uri: fixImageUrl(user?.avatar)! }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarChar}>
                {user?.name?.charAt(0) || "W"}
              </Text>
            </View>
          )}
        </View>

        {/* Quick Hero Alert / Banner */}
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>Ada Fasilitas Publik Rusak?</Text>
          <Text style={styles.heroDesc}>
            Laporkan jalan berlubang, lampu jalan mati, sampah menumpuk, atau kerusakan fasilitas umum lainnya sekarang juga!
          </Text>
          <TouchableOpacity
            style={styles.heroButton}
            onPress={() => navigation.navigate("Main", { screen: "MyReports" } as any)}
          >
            <Text style={styles.heroButtonText}>Laporkan Kerusakan</Text>
            <Plus size={16} color="#0f172a" />
          </TouchableOpacity>
        </View>

        {/* Stats Grid */}
        <Text style={styles.sectionTitle}>Statistik Laporan Anda</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: "#eff6ff" }]}>
              <TrendingUp size={22} color="#2563eb" />
            </View>
            <Text style={styles.statNumber}>{stats.active}</Text>
            <Text style={styles.statLabel}>Laporan Aktif</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: "#f0fdf4" }]}>
              <CheckCircle2 size={22} color="#16a34a" />
            </View>
            <Text style={styles.statNumber}>{stats.resolved}</Text>
            <Text style={styles.statLabel}>Selesai</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: "#fef9c3" }]}>
              <Clock3 size={22} color="#ca8a04" />
            </View>
            <Text style={styles.statNumber}>{stats.pending}</Text>
            <Text style={styles.statLabel}>Tertunda</Text>
          </View>
        </View>

        {/* Recent Reports */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Laporan Terbaru</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate("Main", { screen: "MyReports" } as any)}
          >
            <Text style={styles.seeAllLink}>Lihat Semua</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#0f172a" style={{ marginTop: 24 }} />
        ) : reports.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Belum ada laporan yang diajukan.</Text>
          </View>
        ) : (
          reports.map((report) => (
            <TouchableOpacity
              key={report.id}
              style={styles.reportCard}
              onPress={() =>
                navigation.navigate("ReportDetail", { reportId: report.id })
              }
            >
              {fixImageUrl(report.image) ? (
                <Image source={{ uri: fixImageUrl(report.image)! }} style={styles.reportImage} />
              ) : (
                <View style={styles.reportImagePlaceholder}>
                  <MapPinned size={32} color="#94a3b8" />
                </View>
              )}

              <View style={styles.reportInfo}>
                <View style={styles.reportHeader}>
                  <Text style={styles.reportCategory}>
                    {report.category === "Infrastructure" ? "Infrastruktur" : report.category}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: `${getStatusColor(report.status)}15` },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(report.status) },
                      ]}
                    >
                      {getStatusLabel(report.status)}
                    </Text>
                  </View>
                </View>

                <Text style={styles.reportTitle} numberOfLines={1}>
                  {report.title}
                </Text>
                <Text style={styles.reportDesc} numberOfLines={2}>
                  {report.description}
                </Text>

                <View style={styles.reportFooter}>
                  <Text style={styles.reportLocation} numberOfLines={1}>
                    📍 {report.location}
                  </Text>
                  <ChevronRight size={16} color="#94a3b8" />
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  welcomeText: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "600",
  },
  nameText: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0f172a",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#0f172a",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarChar: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  heroCard: {
    backgroundColor: "#0f172a",
    borderRadius: 28,
    padding: 24,
    marginBottom: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 6,
  },
  heroTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "900",
  },
  heroDesc: {
    color: "#cbd5e1",
    fontSize: 13,
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 20,
  },
  heroButton: {
    backgroundColor: "#fff",
    borderRadius: 14,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 16,
  },
  heroButtonText: {
    color: "#0f172a",
    fontSize: 13,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 12,
  },
  seeAllLink: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "700",
  },
  statsGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  statIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "900",
    color: "#0f172a",
  },
  statLabel: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "600",
    marginTop: 2,
  },
  emptyContainer: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#cbd5e1",
    borderRadius: 20,
    padding: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    color: "#64748b",
    fontSize: 13,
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
    height: 124,
  },
  reportImage: {
    width: 100,
    height: "100%",
  },
  reportImagePlaceholder: {
    width: 100,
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
    fontSize: 11,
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
  reportDesc: {
    fontSize: 11,
    color: "#64748b",
    lineHeight: 14,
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
});
