import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { COLORS, images } from '../../constants';
import { newsService, NewsItem } from '../../services/content';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function NewsDetailScreen() {
  const { dark, colors } = useTheme();
  const { id } = useLocalSearchParams();
  const [newsItem, setNewsItem] = useState<NewsItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [relatedNews, setRelatedNews] = useState<NewsItem[]>([]);

  useEffect(() => {
    if (id) {
      loadNewsDetail();
    }
  }, [id]);

  const loadNewsDetail = async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await newsService.getAllNews();

      if (result.success && result.data) {
        const newsArray = Array.isArray(result.data) 
          ? result.data 
          : (result.data as any)?.courses || [];
        const foundNews = newsArray.find((item: NewsItem) => item.id === id);
        if (foundNews) {
          setNewsItem(foundNews);
          
          // Get related news (exclude current item, limit to 3)
          const related = newsArray
            .filter((item: NewsItem) => item.id !== id)
            .slice(0, 3);
          setRelatedNews(related);
        } else {
          setError('News item not found');
        }
      } else if (Array.isArray(result)) {
        const foundNews = result.find((item: NewsItem) => item.id === id);
        if (foundNews) {
          setNewsItem(foundNews);
          
          const related = result
            .filter((item: NewsItem) => item.id !== id)
            .slice(0, 3);
          setRelatedNews(related);
        } else {
          setError('News item not found');
        }
      } else {
        setError('Failed to load news details');
      }
    } catch (err) {
      console.error('Error loading news detail:', err);
      setError('Failed to load news details');
    } finally {
      setLoading(false);
    }
  };

  const getImageForNews = (item: NewsItem) => {
    if (item.banner_url) {
      return { uri: item.banner_url };
    }
    const newsImages = [images.main1, images.main2, images.main3, images.main4, images.main5, images.main6, images.main7];
    return newsImages[0];
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    return formatDate(dateString);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${newsItem?.title}\n\n${newsItem?.content}`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const navigateToNews = (newsId: string) => {
    router.push(`/news/${newsId}`);
  };


  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4A90E2" />
          <Text style={[styles.loadingText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Loading news...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !newsItem) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={dark ? COLORS.gray3 : COLORS.gray} />
          <Text style={[styles.errorText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            {error || 'News item not found'}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={loadNewsDetail}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Image with Overlay */}
        <View style={styles.heroContainer}>
          <Image
            source={getImageForNews(newsItem)}
            resizeMode="cover"
            style={styles.heroImage}
          />
          
          {/* Floating Back Button */}
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.heroGradient}
          >
            <View style={styles.heroContent}>
              <View style={styles.heroBadge}>
                <Ionicons name="newspaper-outline" size={14} color="#FFFFFF" />
                <Text style={styles.heroBadgeText}>NEWS</Text>
              </View>
              <Text style={styles.heroTitle} numberOfLines={3}>
                {newsItem.title}
              </Text>
              <View style={styles.heroMeta}>
                <Ionicons name="calendar-outline" size={16} color="#FFFFFF" />
                <Text style={styles.heroMetaText}>{formatDate(newsItem.created_at)}</Text>
                <Text style={styles.heroMetaDot}>•</Text>
                <Text style={styles.heroMetaText}>{formatRelativeTime(newsItem.created_at)}</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Action Buttons */}
        <View style={[styles.actionsContainer, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
          <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
            <Ionicons name="share-social-outline" size={24} color="#4A90E2" />
            <Text style={[styles.actionText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>Share</Text>
          </TouchableOpacity>
          <View style={[styles.actionDivider, { backgroundColor: dark ? COLORS.dark3 : '#E8ECF4' }]} />
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="bookmark-outline" size={24} color="#4A90E2" />
            <Text style={[styles.actionText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>Save</Text>
          </TouchableOpacity>
        </View>

        {/* Content Card */}
        <View style={[styles.contentCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
          <Text style={[styles.contentLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            FULL STORY
          </Text>
          <Text style={[styles.contentText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            {newsItem.content}
          </Text>
        </View>

        {/* Related News */}
        {relatedNews.length > 0 && (
          <View style={styles.relatedSection}>
            <View style={styles.relatedHeader}>
              <Text style={[styles.relatedTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                Related News
              </Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)')}>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            </View>

            {relatedNews.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.relatedCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}
                onPress={() => navigateToNews(item.id)}
              >
                <Image
                  source={getImageForNews(item)}
                  style={styles.relatedImage}
                  resizeMode="cover"
                />
                <View style={styles.relatedContent}>
                  <Text
                    style={[styles.relatedCardTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}
                    numberOfLines={2}
                  >
                    {item.title}
                  </Text>
                  <View style={styles.relatedMeta}>
                    <Ionicons name="calendar-outline" size={12} color={dark ? COLORS.gray3 : COLORS.gray} />
                    <Text style={[styles.relatedMetaText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                      {formatDate(item.created_at)}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroContainer: {
    width: width,
    height: 380,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '70%',
    justifyContent: 'flex-end',
  },
  heroContent: {
    padding: 24,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4A90E2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 12,
    gap: 6,
  },
  heroBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
    lineHeight: 36,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroMetaText: {
    color: '#FFFFFF',
    fontSize: 14,
    opacity: 0.9,
  },
  heroMetaDot: {
    color: '#FFFFFF',
    fontSize: 14,
    opacity: 0.5,
  },
  actionsContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  actionDivider: {
    width: 1,
    height: '100%',
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  contentCard: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  contentLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 12,
  },
  contentText: {
    fontSize: 16,
    lineHeight: 26,
  },
  relatedSection: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  relatedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  relatedTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  seeAllText: {
    color: '#4A90E2',
    fontSize: 15,
    fontWeight: '600',
  },
  relatedCard: {
    flexDirection: 'row',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  relatedImage: {
    width: 100,
    height: 100,
  },
  relatedContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  relatedCardTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
    lineHeight: 20,
  },
  relatedMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  relatedMetaText: {
    fontSize: 12,
  },
});