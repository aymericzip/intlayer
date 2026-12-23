import { type Dictionary, t } from 'intlayer';

const relatedPostsContent = {
  key: 'related-posts',
  fill: true,
  importMode: 'dynamic',
  content: {
    lastPosts: t({
      en: 'Last Posts',
      ar: 'آخر المقالات',
      de: 'Letzte Beiträge',
      'en-GB': 'Last Posts',
      es: 'Últimos artículos',
      fr: 'Derniers articles',
      'he-IL': 'פוסטים אחרונים',
      hi: 'नवीनतम पोस्ट',
      id: 'Postingan Terbaru',
      it: 'Ultimi articoli',
      ja: '最新の投稿',
      ko: '최근 게시물',
      pl: 'Ostatnie posty',
      pt: 'Últimos artigos',
      ru: 'Последние сообщения',
      tr: 'Son Gönderiler',
      uk: 'Останні публікації',
      vi: 'Bài viết mới nhất',
      zh: '最新文章',
    }),

    relatedPosts: t({
      en: 'Related Posts',
      ar: 'مقالات ذات صلة',
      de: 'Ähnliche Beiträge',
      'en-GB': 'Related Posts',
      es: 'Artículos relacionados',
      fr: 'Articles similaires',
      'he-IL': 'פוסטים קשורים',
      hi: 'संबंधित पोस्ट',
      id: 'Postingan Terkait',
      it: 'Articoli correlati',
      ja: '関連記事',
      ko: '관련 게시물',
      pl: 'Powiązane posty',
      pt: 'Artigos relacionados',
      ru: 'Похожие сообщения',
      tr: 'İlgili Gönderiler',
      uk: 'Схожі публікації',
      vi: 'Bài viết liên quan',
      zh: '相关文章',
    }),
  },
} satisfies Dictionary;

export default relatedPostsContent;
