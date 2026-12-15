import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { ArticleCard } from '@/components/ArticleCard';
import { fetchArticleById, type BlogArticle } from '@/lib/builder';

// Builder `reference` inputs arrive as { "@type": "@builder.io/core:Reference", id, model }.
export interface FeaturedArticleProps {
  article?: { id?: string };
}

// Registered Builder component: renders one `blog-article` picked with a reference input.
export function FeaturedArticle({ article }: FeaturedArticleProps) {
  const id = article?.id;
  const [result, setResult] = useState<{ id: string; article: BlogArticle | null } | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    fetchArticleById(id)
      .then((a) => !cancelled && setResult({ id, article: a }))
      .catch(() => !cancelled && setResult({ id, article: null }));
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!id) return <View />;
  if (result?.id !== id) return <ActivityIndicator style={{ margin: 24 }} />;
  return result.article ? <ArticleCard article={result.article} /> : <View />;
}
