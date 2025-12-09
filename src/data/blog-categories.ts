import { blogPosts } from './blog-posts';

export interface Category {
  id: string;
  name: string;
  count: number;
  icon?: string;
}

export const CATEGORIES: Category[] = [
  { id: 'all', name: 'Tüm Yazılar', count: blogPosts.length },
  { id: 'YouTube Seslendirme', name: 'YouTube Seslendirme', count: blogPosts.filter(p => p.category === 'YouTube Seslendirme').length, icon: '📹' },
  { id: 'Podcast', name: 'Podcast', count: blogPosts.filter(p => p.category === 'Podcast').length, icon: '🎙️' },
  { id: 'Teknoloji', name: 'Teknoloji', count: blogPosts.filter(p => p.category === 'Teknoloji').length, icon: '🤖' },
  { id: 'Shorts', name: 'Shorts', count: blogPosts.filter(p => p.category === 'Shorts').length, icon: '⚡' }
];