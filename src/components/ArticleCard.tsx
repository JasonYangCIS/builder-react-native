import { Link } from 'expo-router';
import { Image, Pressable, Text, View } from 'react-native';

import type { BlogArticle } from '@/lib/builder';
import { colors } from '@/lib/theme';

export function formatDate(ms?: number) {
  return ms ? new Date(ms).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '';
}

// Teaser card for a `blog-article` entry; links to /blog/<handle>.
export function ArticleCard({ article }: { article: BlogArticle }) {
  return (
    <Link href={{ pathname: '/blog/[handle]', params: { handle: article.handle } }} asChild>
      <Pressable
        style={{
          margin: 16,
          borderRadius: 12,
          overflow: 'hidden',
          backgroundColor: colors.white,
          borderWidth: 1,
          borderColor: colors.surface,
        }}>
        {article.hero?.image ? (
          <Image
            source={{ uri: article.hero.image }}
            style={{ width: '100%', height: 160 }}
            resizeMode="cover"
          />
        ) : null}
        <View style={{ padding: 16 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text }}>
            {article.title}
          </Text>
          <Text style={{ marginTop: 2, fontSize: 12, color: colors.muted }}>
            {[article.author, formatDate(article.publishedDate)].filter(Boolean).join(' · ')}
          </Text>
          {article.summary ? (
            <Text style={{ marginTop: 8, color: colors.muted }}>{article.summary}</Text>
          ) : null}
        </View>
      </Pressable>
    </Link>
  );
}
