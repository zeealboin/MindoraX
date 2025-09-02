import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, Pressable } from 'react-native';
import { colors } from '../theme/colors';
import { Heart, Bookmark, MoreHorizontal } from 'lucide-react-native';

interface FeedPostProps {
  user: {
    name: string;
    username: string;
    avatar: any;
    location?: string;
  };
  video: {
    url: string;
    thumbnail: any;
  };
  likes: number;
  comments: number;
  shares: number;
  caption?: string;
}

export default function FeedPost({ user, video, likes, comments, shares, caption }: FeedPostProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(likes);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.userRow}>
          <Image source={user.avatar} style={styles.avatar} />
          <View>
            <Text style={styles.username}>{user.name} <Text style={{ color: colors.primary }}>✓</Text></Text>
            {user.location ? <Text style={styles.location}>{user.location}</Text> : null}
          </View>
        </View>
        <Pressable style={styles.iconBtn}>
          <MoreHorizontal size={18} color={colors.foreground} />
        </Pressable>
      </View>

      <View style={styles.mediaBox}>
        <Image source={video.thumbnail} style={styles.media} resizeMode="cover" />
      </View>

      <View style={styles.actions}>
        <View style={styles.actionLeft}>
          <Pressable
            onPress={() => {
              setIsLiked((prev) => !prev);
              setLikeCount((prev) => (isLiked ? prev - 1 : prev + 1));
            }}
            style={styles.iconBtn}
          >
            <Heart size={24} color={isLiked ? colors.likeActive : colors.likeInactive} fill={isLiked ? colors.likeActive : 'transparent'} />
          </Pressable>
        </View>
        <Pressable style={styles.iconBtn}>
          <Bookmark size={24} color={colors.likeInactive} />
        </Pressable>
      </View>

      <View style={styles.meta}>
        <Text style={styles.metaText}>
          Liked by <Text style={styles.bold}>kriibooo</Text> and <Text style={styles.bold}>{likeCount.toLocaleString()} others</Text>
        </Text>
        {caption ? (
          <Text style={styles.caption}><Text style={styles.bold}>{user.username}</Text> {caption}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 8,
  },
  username: {
    fontWeight: '600',
    color: colors.foreground,
  },
  location: {
    fontSize: 12,
    color: colors.subtleText,
  },
  iconBtn: {
    padding: 6,
  },
  mediaBox: {
    backgroundColor: colors.muted,
    aspectRatio: 4 / 5,
  },
  media: {
    width: '100%',
    height: '100%',
  },
  actions: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  meta: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  metaText: {
    color: colors.foreground,
    marginBottom: 4,
  },
  bold: {
    fontWeight: '600',
  },
  caption: {
    color: colors.foreground,
  },
});


