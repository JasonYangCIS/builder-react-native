import { ScrollView } from 'react-native';

import { ArticleList } from '@/components/ArticleList';

export default function Blog() {
  return (
    <ScrollView style={{ flex: 1 }}>
      <ArticleList heading="Blog" limit={50} />
    </ScrollView>
  );
}
