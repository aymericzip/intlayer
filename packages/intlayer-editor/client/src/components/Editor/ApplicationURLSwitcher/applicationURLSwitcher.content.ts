import { type Dictionary, t } from 'intlayer';

const applicationURLSwitcherContent = {
  key: 'application-url-switcher',
  content: {
    triggerLabel: t({
      en: 'Click to select an application URL',
      'en-GB': 'Click to select an application URL',
      fr: "Cliquez pour sélectionner une URL de l'application",
      es: 'Haga clic para seleccionar una URL de la aplicación',
      de: 'Klicken Sie, um eine Anwendungs-URL auszuwählen',
      ja: 'アプリケーション URL を選択するにはクリックしてください',
      ko: '애플리케이션 URL을 선택하려면 클릭하세요',
      zh: '点击选择应用 URL',
      it: "Clicca per selezionare un URL dell'applicazione",
      pt: 'Clique para selecionar uma URL do aplicativo',
      hi: 'एप्लिकेशन URL चुनने के लिए क्लिक करें',
      ar: 'انقر لتحديد عنوان URL للتطبيق',
      'he-IL': 'לחצו לבחירת כתובת אפליקציה',
      ru: 'Нажмите, чтобы выбрать URL приложения',
    }),
    listLabel: t({
      en: 'Switch application',
      'en-GB': 'Switch application',
      fr: "Changer d'application",
      es: 'Cambiar de aplicación',
      de: 'Anwendung wechseln',
      ja: 'アプリケーションを切り替える',
      ko: '애플리케이션 전환',
      zh: '切换应用',
      it: 'Cambia applicazione',
      pt: 'Trocar de aplicativo',
      hi: 'एप्लिकेशन बदलें',
      ar: 'تبديل التطبيق',
      'he-IL': 'החלפת אפליקציה',
      ru: 'Сменить приложение',
    }),
  },
} satisfies Dictionary;

export default applicationURLSwitcherContent;
