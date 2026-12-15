import { isEditing } from '@builder.io/sdk-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { ArticleCard } from '@/components/ArticleCard';
import { fetchArticles, type BlogArticle } from '@/lib/builder';
import { colors } from '@/lib/theme';

export interface ArticleListProps {
  heading?: string;
  limit?: number;
}

// Registered Builder component: lists the latest `blog-article` entries.
export function ArticleList({ heading, limit = 3 }: ArticleListProps) {
  const [articles, setArticles] = useState<BlogArticle[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchArticles(limit)
      .then((a) => !cancelled && setArticles(a))
      .catch(() => !cancelled && setArticles([]));
    return () => {
      cancelled = true;
    };
  }, [limit]);

  return (
    <View>
      {heading ? (
        <Text style={{ margin: 16, marginBottom: 0, fontSize: 22, fontWeight: '800', color: colors.text }}>
          {heading}
        </Text>
      ) : null}
      {!articles ? <ActivityIndicator style={{ margin: 24 }} /> : null}
      {articles?.map((a) => <ArticleCard key={a.id} article={a} />)}
      {articles && articles.length === 0 ? (
        <Text style={{ margin: 16, color: colors.muted }}>
          {isEditing() ? 'No published blog articles yet.' : 'No articles yet.'}
        </Text>
      ) : null}
    </View>
  );
}
