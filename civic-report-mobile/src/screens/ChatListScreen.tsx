import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config/api";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";
import { MessageCircle, ChevronRight, User } from "lucide-react-native";

export default function ChatListScreen() {
  const { user, token } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchConversations = async () => {
    try {
      const res = await fetch(`${API_URL}/messages/conversations`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } catch (e) {
      console.error("Failed to fetch conversations", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchConversations();
    }, [user])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchConversations();
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerLabel}>Pesan Masuk</Text>
          <Text style={styles.headerTitle}>Obrolan Warga</Text>
        </View>
      </View>

      {/* List */}
      {loading ? (
        <ActivityIndicator size="large" color="#0f172a" style={{ flex: 1 }} />
      ) : conversations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MessageCircle size={44} color="#94a3b8" style={{ marginBottom: 12 }} />
          <Text style={styles.emptyText}>Belum ada chat aktif.</Text>
          <Text style={styles.emptySubText}>
            Hubungi admin atau tunggu tanggapan pada laporan Anda untuk memulai obrolan.
          </Text>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.chatCard}
              onPress={() =>
                navigation.navigate("ChatRoom", {
                  partnerId: item.id,
                  partnerName: item.name,
                })
              }
            >
              {item.avatar ? (
                <Image source={{ uri: item.avatar }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarChar}>
                    {item.name?.charAt(0) || "A"}
                  </Text>
                </View>
              )}

              <View style={styles.chatInfo}>
                <View style={styles.chatHeader}>
                  <Text style={styles.chatName}>{item.name}</Text>
                  <Text style={styles.chatRole}>
                    {item.role === "admin"
                      ? "Admin"
                      : item.role === "superadmin"
                      ? "Super Admin"
                      : "Warga"}
                  </Text>
                </View>
                <Text style={styles.chatDesc} numberOfLines={1}>
                  Ruang obrolan langsung untuk menindaklanjuti laporan.
                </Text>
              </View>

              <ChevronRight size={18} color="#cbd5e1" />
            </TouchableOpacity>
          )}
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
    fontSize: 15,
    color: "#0f172a",
    fontWeight: "800",
    marginBottom: 6,
  },
  emptySubText: {
    fontSize: 12,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 18,
  },
  chatCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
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
    backgroundColor: "#e2e8f0",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarChar: {
    color: "#475569",
    fontSize: 18,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  chatInfo: {
    flex: 1,
    marginLeft: 16,
    marginRight: 8,
  },
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  chatName: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0f172a",
  },
  chatRole: {
    fontSize: 9,
    fontWeight: "800",
    backgroundColor: "#f1f5f9",
    color: "#475569",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    textTransform: "uppercase",
  },
  chatDesc: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
});
