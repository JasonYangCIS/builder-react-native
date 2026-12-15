import type { RegisteredComponent } from '@builder.io/sdk-react-native';

import { ArticleList } from '@/components/ArticleList';
import { FeaturedArticle } from '@/components/FeaturedArticle';
import { Hero } from '@/components/Hero';
import { ImageOverlay, OVERLAY_POSITIONS } from '@/components/ImageOverlay';
import { ProductCard } from '@/components/ProductCard';
import { Testimonial } from '@/components/Testimonial';

// Components listed here show up in the Builder Visual Editor.
export const customComponents: RegisteredComponent[] = [
  {
    component: Hero,
    name: 'Hero',
    inputs: [
      { name: 'title', type: 'text', defaultValue: 'Welcome to React Native' },
      { name: 'subtitle', type: 'text', defaultValue: 'Content powered by Builder.io' },
      { name: 'backgroundImage', type: 'file', allowedFileTypes: ['jpeg', 'jpg', 'png', 'webp'] },
      { name: 'buttonText', type: 'text', defaultValue: 'Learn more' },
      { name: 'buttonLink', type: 'url', defaultValue: 'https://www.builder.io' },
    ],
  },
  {
    component: ProductCard,
    name: 'Product Card',
    inputs: [
      { name: 'name', type: 'text', defaultValue: 'Sample Product' },
      { name: 'price', type: 'number', defaultValue: 29.99 },
      { name: 'description', type: 'longText', defaultValue: 'A great product you will love.' },
      { name: 'image', type: 'file', allowedFileTypes: ['jpeg', 'jpg', 'png', 'webp'] },
    ],
  },
  {
    component: Testimonial,
    name: 'Testimonial',
    inputs: [
      { name: 'quote', type: 'longText', defaultValue: 'This product changed how we ship.' },
      { name: 'author', type: 'text', defaultValue: 'Jane Doe' },
      { name: 'role', type: 'text', defaultValue: 'CTO, Acme' },
    ],
  },
  {
    component: ArticleList,
    name: 'Article List',
    inputs: [
      { name: 'heading', type: 'text', defaultValue: 'Latest articles' },
      { name: 'limit', type: 'number', defaultValue: 3 },
    ],
  },
  {
    component: FeaturedArticle,
    name: 'Featured Article',
    inputs: [{ name: 'article', type: 'reference', model: 'blog-article' }],
  },
  {
    component: ImageOverlay,
    name: 'Image Overlay',
    inputs: [
      { name: 'image', type: 'file', allowedFileTypes: ['jpeg', 'jpg', 'png', 'webp'] },
      { name: 'alt', type: 'text', helperText: 'Describes the image for screen readers' },
      { name: 'title', type: 'text', defaultValue: 'Overlay headline' },
      { name: 'subtitle', type: 'text' },
      {
        name: 'position',
        type: 'text',
        enum: [...OVERLAY_POSITIONS],
        defaultValue: 'bottom-left',
        helperText: 'Where the text sits on the image (rule-of-thirds grid)',
      },
      {
        name: 'scrimOpacity',
        type: 'number',
        defaultValue: 0.7,
        min: 0.6,
        max: 0.9,
        step: 0.05,
        helperText: 'Darkness behind the text. Min 0.6 keeps white text at WCAG AA contrast.',
      },
      { name: 'aspectRatio', type: 'number', defaultValue: 1.78, helperText: 'Width / height' },
    ],
  },
];
