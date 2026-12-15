import { isEditing, isPreviewing, subscribeToEditor } from '@builder.io/sdk-react-native';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, useWindowDimensions, View } from 'react-native';

import { formatDate } from '@/components/ArticleCard';
import { ImageOverlay } from '@/components/ImageOverlay';
import { ARTICLE_MODEL, BUILDER_API_KEY, fetchArticle, toArticle, type BlogArticle } from '@/lib/builder';
import { colors } from '@/lib/theme';

// Renders one `blog-article` entry. This is the screen the model's Preview URL points at
// (/blog/preview): in the Visual Editor the entry comes from the editor via the preview
// query params, and `subscribeToEditor` streams unsaved field edits into `article` live.
// `hero.aspectRatio` 'auto': 4:3 on phones, 16:9 on wider screens (tablet / desktop web).
const MOBILE_MAX_WIDTH = 768;
const FIXED_RATIOS: Record<string, number> = { '4:3': 4 / 3, '16:9': 16 / 9, '9:16': 9 / 16 };

export function ArticleScreen({ handle }: { handle: string }) {
  const { width } = useWindowDimensions();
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

  const hero = article.hero;
  const heroAspectRatio =
    (hero?.aspectRatio && FIXED_RATIOS[hero.aspectRatio]) || (width < MOBILE_MAX_WIDTH ? 4 / 3 : 16 / 9);
  const paragraphs = (article.body ?? '').split(/\n{2,}/).filter(Boolean);
  return (
    <ScrollView style={{ flex: 1 }}>
      {hero?.image ? (
        <ImageOverlay
          image={hero.image}
          alt={hero.alt}
          title={article.title}
          subtitle={article.summary}
          position={hero.textPosition}
          aspectRatio={heroAspectRatio}
        />
      ) : null}
      <View style={{ padding: 20 }}>
        <Link href="/blog" style={{ color: colors.primary, fontWeight: '600', marginBottom: 12 }}>
          ← All articles
        </Link>
        {hero?.image ? null : (
          <Text style={{ fontSize: 28, fontWeight: '800', color: colors.text }}>{article.title}</Text>
        )}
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
