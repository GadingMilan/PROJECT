import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import { useAuth } from "../context/AuthContext";
import { API_URL, BASE_URL } from "../config/api";
import { Heart, Send, MapPin, Clock, MessageSquare, Shield } from "lucide-react-native";

// Helper: fix image URLs containing localhost so they work on mobile devices
const fixImageUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;
  return url.replace(/http:\/\/localhost:5000/g, BASE_URL)
            .replace(/http:\/\/127\.0\.0\.1:5000/g, BASE_URL);
};

type Props = NativeStackScreenProps<RootStackParamList, "ReportDetail">;

export default function ReportDetailScreen({ route }: Props) {
  const { reportId } = route.params;
  const { user, token } = useAuth();

  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [commenting, setCommenting] = useState(false);

  const fetchReportDetails = async () => {
    try {
      const res = await fetch(`${API_URL}/reports/${reportId}`);
      if (res.ok) {
        const data = await res.json();
        setReport(data);

        // Fetch comments
        const commentsRes = await fetch(`${API_URL}/reports/${reportId}/comments`);
        if (commentsRes.ok) {
          const commentsData = await commentsRes.json();
          setComments(commentsData);
        }

        // Fetch likes
        const likesUrl = user 
          ? `${API_URL}/reports/${reportId}/likes?userId=${user.id}`
          : `${API_URL}/reports/${reportId}/likes`;
        const likesRes = await fetch(likesUrl);
        if (likesRes.ok) {
          const likesData = await likesRes.json();
          setLikesCount(likesData.likeCount || 0);
          setIsLiked(likesData.liked || false);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportDetails();
  }, [reportId]);

  const handleLike = async () => {
    if (!user) {
      Alert.alert("Perhatian", "Anda harus login untuk menyukai laporan ini.");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/reports/${reportId}/like`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (res.ok) {
        setIsLiked(!isLiked);
        setLikesCount((prev) => (isLiked ? prev - 1 : prev + 1));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendComment = async () => {
    if (!newComment.trim()) return;

    try {
      setCommenting(true);
      const res = await fetch(`${API_URL}/reports/${reportId}/comments`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: newComment }),
      });

      if (res.ok) {
        setNewComment("");
        // Reload comments
        const commentsRes = await fetch(
          `${API_URL}/reports/${reportId}/comments`
        );
        if (commentsRes.ok) {
          const commentsData = await commentsRes.json();
          setComments(commentsData);
        }
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Gagal", "Gagal mengirim komentar.");
    } finally {
      setCommenting(false);
    }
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
        return "#22c55e";
      case "Pending":
        return "#eab308";
      case "Rejected":
        return "#ef4444";
      default:
        return "#64748b";
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0f172a" />
      </View>
    );
  }

  if (!report) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Laporan tidak ditemukan.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Cover Image */}
        {fixImageUrl(report.image) ? (
          <Image source={{ uri: fixImageUrl(report.image)! }} style={styles.reportImage} />
        ) : (
          <View style={styles.reportImagePlaceholder}>
            <MapPin size={48} color="#94a3b8" />
            <Text style={styles.noImageText}>Tidak ada foto bukti</Text>
          </View>
        )}

        <View style={styles.content}>
          {/* Category & Status */}
          <View style={styles.metaHeader}>
            <Text style={styles.categoryText}>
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

          {/* Title */}
          <Text style={styles.titleText}>{report.title}</Text>

          {/* Date & Location */}
          <View style={styles.metaRow}>
            <Clock size={14} color="#64748b" />
            <Text style={styles.metaVal}>
              Diajukan pada: {new Date(report.createdAt).toLocaleDateString("id-ID")}
            </Text>
          </View>
          <View style={[styles.metaRow, { marginTop: 6 }]}>
            <MapPin size={14} color="#64748b" />
            <Text style={styles.metaVal}>Alamat: {report.location}</Text>
          </View>
          {report.latitude && report.longitude && (
            <View style={[styles.metaRow, { marginTop: 6, paddingLeft: 18 }]}>
              <Text style={styles.coordVal}>
                GPS: {report.latitude.toFixed(6)}, {report.longitude.toFixed(6)}
              </Text>
            </View>
          )}

          {/* Divider */}
          <View style={styles.divider} />

          {/* Reporter Details */}
          <View style={styles.reporterCard}>
            {fixImageUrl(report.citizenAvatar) ? (
              <Image source={{ uri: fixImageUrl(report.citizenAvatar)! }} style={styles.reporterAvatar} />
            ) : (
              <View style={styles.reporterAvatarPlaceholder}>
                <Text style={styles.reporterAvatarText}>
                  {report.citizenName?.charAt(0) || "U"}
                </Text>
              </View>
            )}
            <View>
              <Text style={styles.reporterName}>{report.citizenName}</Text>
              <Text style={styles.reporterRole}>Pelapor / Warga Kota</Text>
            </View>
          </View>

          {/* Description */}
          <Text style={styles.sectionTitle}>Deskripsi Pengaduan</Text>
          <Text style={styles.descriptionText}>{report.description}</Text>

          {/* Likes Bar */}
          <View style={styles.divider} />
          <View style={styles.interactionBar}>
            <TouchableOpacity style={styles.likeBtn} onPress={handleLike}>
              <Heart
                size={20}
                color={isLiked ? "#ef4444" : "#64748b"}
                fill={isLiked ? "#ef4444" : "transparent"}
              />
              <Text style={[styles.interactionText, isLiked && styles.likedText]}>
                {likesCount} Menyukai
              </Text>
            </TouchableOpacity>

            <View style={styles.commentBtn}>
              <MessageSquare size={20} color="#64748b" />
              <Text style={styles.interactionText}>
                {comments.length} Komentar
              </Text>
            </View>
          </View>
          <View style={styles.divider} />

          {/* Comments section */}
          <Text style={styles.sectionTitle}>Komentar Warga</Text>
          {comments.length === 0 ? (
            <Text style={styles.noComments}>Belum ada komentar untuk laporan ini.</Text>
          ) : (
            comments.map((comment) => (
              <View key={comment.id} style={styles.commentCard}>
                {fixImageUrl(comment.userAvatar) ? (
                  <Image source={{ uri: fixImageUrl(comment.userAvatar)! }} style={styles.commentAvatar} />
                ) : (
                  <View style={styles.commentAvatarPlaceholder}>
                    <Text style={styles.commentAvatarChar}>
                      {comment.userName?.charAt(0) || "W"}
                    </Text>
                  </View>
                )}
                <View style={styles.commentContent}>
                  <View style={styles.commentHeader}>
                    <Text style={styles.commentAuthor}>{comment.userName}</Text>
                    {comment.userRole === "admin" && (
                      <View style={styles.adminBadge}>
                        <Shield size={10} color="#2563eb" />
                        <Text style={styles.adminBadgeText}>Admin</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.commentText}>{comment.content}</Text>
                  <Text style={styles.commentTime}>
                    {new Date(comment.createdAt).toLocaleDateString("id-ID")}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Fixed Comment Form at Bottom */}
      <View style={styles.commentInputContainer}>
        <TextInput
          style={styles.commentInput}
          placeholder="Tulis tanggapan Anda..."
          placeholderTextColor="#94a3b8"
          value={newComment}
          onChangeText={setNewComment}
        />
        <TouchableOpacity
          style={styles.commentSendBtn}
          onPress={handleSendComment}
          disabled={commenting || !newComment.trim()}
        >
          {commenting ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Send size={18} color="#fff" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    color: "#64748b",
    fontSize: 14,
    fontWeight: "600",
  },
  scrollContent: {
    paddingBottom: 80, // Allow space for bottom comment bar
  },
  reportImage: {
    width: "100%",
    height: 240,
    resizeMode: "cover",
  },
  reportImagePlaceholder: {
    width: "100%",
    height: 200,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
  },
  noImageText: {
    color: "#94a3b8",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
  },
  content: {
    padding: 20,
  },
  metaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "800",
  },
  titleText: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0f172a",
    marginBottom: 16,
    lineHeight: 28,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaVal: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "500",
  },
  coordVal: {
    fontSize: 12,
    color: "#94a3b8",
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginVertical: 20,
  },
  reporterCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#f8fafc",
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  reporterAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  reporterAvatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#0f172a",
    justifyContent: "center",
    alignItems: "center",
  },
  reporterAvatarText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  reporterName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0f172a",
  },
  reporterRole: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "600",
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0f172a",
    marginTop: 12,
    marginBottom: 10,
  },
  descriptionText: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 22,
    fontWeight: "500",
  },
  interactionBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  likeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  commentBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  interactionText: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "700",
  },
  likedText: {
    color: "#ef4444",
  },
  noComments: {
    fontSize: 13,
    color: "#94a3b8",
    fontWeight: "500",
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 12,
  },
  commentCard: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
    alignItems: "flex-start",
  },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  commentAvatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#e2e8f0",
    justifyContent: "center",
    alignItems: "center",
  },
  commentAvatarChar: {
    color: "#475569",
    fontSize: 14,
    fontWeight: "700",
  },
  commentContent: {
    flex: 1,
    backgroundColor: "#f8fafc",
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  commentHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  commentAuthor: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0f172a",
  },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eff6ff",
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
    gap: 2,
  },
  adminBadgeText: {
    fontSize: 8,
    color: "#2563eb",
    fontWeight: "800",
  },
  commentText: {
    fontSize: 13,
    color: "#475569",
    lineHeight: 18,
    fontWeight: "500",
  },
  commentTime: {
    fontSize: 9,
    color: "#94a3b8",
    fontWeight: "600",
    marginTop: 6,
    textAlign: "right",
  },
  commentInputContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    padding: 12,
    paddingBottom: Platform.OS === "ios" ? 24 : 12,
    gap: 12,
  },
  commentInput: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 14,
    color: "#0f172a",
    backgroundColor: "#f8fafc",
  },
  commentSendBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#0f172a",
    justifyContent: "center",
    alignItems: "center",
  },
});
