import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config/api";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";

// Icons
import {
  Bell,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Check,
} from "lucide-react-native";

export default function NotificationsScreen() {
  const { user, token } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${API_URL}/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
    }, [user])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotifications();
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch(`${API_URL}/notifications/read-all`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        Alert.alert("Sukses", "Semua notifikasi telah ditandai dibaca.");
        fetchNotifications();
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Gagal", "Gagal memperbarui status notifikasi.");
    }
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle2 size={24} color="#16a34a" />;
      case "message":
        return <MessageSquare size={24} color="#2563eb" />;
      case "review":
        return <Clock size={24} color="#ca8a04" />;
      default:
        return <AlertTriangle size={24} color="#ef4444" />;
    }
  };

  const getNotifBgColor = (type: string) => {
    switch (type) {
      case "success":
        return "#f0fdf4";
      case "message":
        return "#eff6ff";
      case "review":
        return "#fef9c3";
      default:
        return "#fef2f2";
    }
  };

  const handleNotificationClick = (item: any) => {
    if (item.type === "message" && item.senderId) {
      navigation.navigate("ChatRoom", {
        partnerId: item.senderId,
        partnerName: item.senderName || "Admin",
      });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerLabel}>Pemberitahuan</Text>
          <Text style={styles.headerTitle}>Notifikasi</Text>
        </View>
        <TouchableOpacity
          style={styles.markReadButton}
          onPress={handleMarkAllRead}
        >
          <Check size={16} color="#475569" />
          <Text style={styles.markReadButtonText}>Tandai Dibaca</Text>
        </TouchableOpacity>
      </View>

      {/* Notifications List */}
      {loading ? (
        <ActivityIndicator size="large" color="#0f172a" style={{ flex: 1 }} />
      ) : notifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Bell size={44} color="#94a3b8" style={{ marginBottom: 12 }} />
          <Text style={styles.emptyText}>Belum ada notifikasi baru.</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={({ item }) => {
            const isMessage = item.type === "message";
            const unread = !item.read;

            return (
              <TouchableOpacity
                style={[
                  styles.notifCard,
                  unread && styles.unreadNotifCard,
                  isMessage && styles.messageCard,
                ]}
                disabled={!isMessage}
                onPress={() => handleNotificationClick(item)}
              >
                <View
                  style={[
                    styles.iconWrapper,
                    { backgroundColor: getNotifBgColor(item.type) },
                  ]}
                >
                  {getNotifIcon(item.type)}
                </View>

                <View style={styles.notifContent}>
                  <View style={styles.notifHeader}>
                    <Text style={styles.notifTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.notifTime}>{item.time || "Baru saja"}</Text>
                  </View>
                  <Text style={styles.notifDesc}>{item.description}</Text>

                  {isMessage && (
                    <View style={styles.replyBadge}>
                      <Text style={styles.replyBadgeText}>
                        Klik untuk Membalas
                      </Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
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
  markReadButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 4,
  },
  markReadButtonText: {
    color: "#475569",
    fontSize: 11,
    fontWeight: "700",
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
  notifCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 12,
  },
  unreadNotifCard: {
    borderColor: "#cbd5e1",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  messageCard: {
    borderColor: "#bfdbfe", // blue-200 for messages
  },
  iconWrapper: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  notifContent: {
    flex: 1,
  },
  notifHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0f172a",
    flex: 1,
    marginRight: 8,
  },
  notifTime: {
    fontSize: 10,
    color: "#94a3b8",
    fontWeight: "600",
  },
  notifDesc: {
    fontSize: 13,
    color: "#64748b",
    lineHeight: 18,
    fontWeight: "500",
  },
  replyBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#eff6ff",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 8,
  },
  replyBadgeText: {
    fontSize: 10,
    color: "#2563eb",
    fontWeight: "800",
  },
});
