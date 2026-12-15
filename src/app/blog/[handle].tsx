import { useLocalSearchParams } from 'expo-router';

import { ArticleScreen } from '@/components/ArticleScreen';

// /blog/<handle>. `/blog/preview` is the data model's Preview URL for the Visual Editor.
export default function Article() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  return <ArticleScreen handle={handle} />;
}
