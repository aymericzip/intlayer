import { type Dictionary, t } from 'intlayer';

const zoomableImageContent = {
  key: 'zoomable-image',
  content: {
    enlargeImage: t({
      en: 'Enlarge the image',
      ar: 'تكبير الصورة',
      de: 'Bild vergrößern',
      'en-GB': 'Enlarge the image',
      es: 'Ampliar la imagen',
      fr: "Agrandir l'image",
      'he-IL': 'הגדלת התמונה',
      hi: 'चित्र बड़ा करें',
      id: 'Perbesar gambar',
      it: "Ingrandisci l'immagine",
      ja: '画像を拡大',
      ko: '이미지 확대',
      pl: 'Powiększ obraz',
      pt: 'Ampliar a imagem',
      ru: 'Увеличить изображение',
      tr: 'Resmi büyüt',
      uk: 'Збільшити зображення',
      vi: 'Phóng to hình ảnh',
      zh: '放大图片',
    }),
  },
} satisfies Dictionary;

export default zoomableImageContent;
