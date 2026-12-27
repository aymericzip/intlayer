---
createdAt: 2025-02-07
updatedAt: 2026-12-25
priority: 5
title: Хук useDictionary, документація React Intlayer
description: "Використовуйте useDictionary у React, щоб обробити оголошений вами об'єкт словника з перекладами, переліченнями тощо."
keywords:
  - useDictionary
  - React
  - hook
  - intlayer
  - localization
  - i18n
  - dictionary
  - translation
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізація історії"
author: aymericzip
---

# Документація хука useDictionary

Хук `useDictionary` обробляє об’єкт, схожий на словник (з ключем і вмістом), та працює з перекладами, переліченнями тощо всередині нього. На відміну від `useIntlayer`, розрахованого на згенеровані оголошення словників, `useDictionary` гнучкіший і підходить для будь-якого об’єкта зі структурою словника.

## Використання

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## Опис

Хук виконує такі завдання:

1. **Визначення локалі**: Використовує поточну локаль із контексту `IntlayerProvider`.
2. **Обробка перекладів**: Розв’язує вміст за визначеною локаллю, обробляючи визначення `t()`, `enu()` тощо в об’єкті.
3. **Гнучкий вміст**: Працює безпосередньо з переданим об’єктом, тому підходить для об’єктів поза заздалегідь зібраними словниками. Результат мемоізується за `key` словника та локаллю, тож зміна лише `content` не спричиняє переобчислення.
