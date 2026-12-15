import { isEditing, isPreviewing, subscribeToEditor } from '@builder.io/sdk-react-native';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Text, View } from 'react-native';

import { formatDate } from '@/components/ArticleCard';
import { ARTICLE_MODEL, BUILDER_API_KEY, fetchArticle, toArticle, type BlogArticle } from '@/lib/builder';
import { colors } from '@/lib/theme';

// Renders one `blog-article` entry. This is the screen the model's Preview URL points at
// (/blog/preview): in the Visual Editor the entry comes from the editor via the preview
// query params, and `subscribeToEditor` streams unsaved field edits into `article` live.
export function ArticleScreen({ handle }: { handle: string }) {
  const [state, setState] = useState<{ handle: string; article: BlogArticle | null } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchArticle(handle)
      .then((article) => !cancelled && setState({ handle, article }))
      .catch(() => !cancelled && setState({ handle, article: null }));

    // Live updates: only the Visual Editor sends these messages.
    const unsubscribe = subscribeToEditor({
      model: ARTICLE_MODEL,
      apiKey: BUILDER_API_KEY,
      callback: (updated) => setState({ handle, article: toArticle(updated) }),
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [handle]);

  if (!state || state.handle !== handle) return <ActivityIndicator style={{ flex: 1 }} />;
  const { article } = state;

  if (!article) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
        <Text style={{ color: colors.text }}>
          {isEditing() || isPreviewing()
            ? 'Waiting for the Visual Editor to send an article…'
            : `No "${ARTICLE_MODEL}" entry found for "${handle}".`}
        </Text>
        <Link href="/blog" style={{ marginTop: 12, color: colors.primary, fontWeight: '600' }}>
          ← All articles
        </Link>
      </View>
    );
  }

  const paragraphs = (article.body ?? '').split(/\n{2,}/).filter(Boolean);
  return (
    <ScrollView style={{ flex: 1 }}>
      {article.heroImage ? (
        <Image source={{ uri: article.heroImage }} style={{ width: '100%', height: 220 }} resizeMode="cover" />
      ) : null}
      <View style={{ padding: 20 }}>
        <Link href="/blog" style={{ color: colors.primary, fontWeight: '600', marginBottom: 12 }}>
          ← All articles
        </Link>
        <Text style={{ fontSize: 28, fontWeight: '800', color: colors.text }}>{article.title}</Text>
        <Text style={{ marginTop: 4, marginBottom: 16, color: colors.muted }}>
          {[article.author, formatDate(article.publishedDate)].filter(Boolean).join(' · ')}
        </Text>
        {paragraphs.map((p, i) => (
          <Text key={i} style={{ fontSize: 16, lineHeight: 24, color: colors.text, marginBottom: 12 }}>
            {p}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}
