import { logger } from '@logger';
import * as userService from '@services/user.service';
import { type AppError, ErrorHandler } from '@utils/errors';
import { mapUserToAPI } from '@utils/mapper/user';
import { hasPermission } from '@utils/permissions';
import { formatResponse, type ResponseData } from '@utils/responseData';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { t } from 'fastify-intlayer';
import type { EmailsList, UserAPI } from '@/types/user.types';

export type NewsletterSubscriptionBody = {
  email: string;
  emailList: EmailsList | EmailsList[];
};
export type NewsletterSubscriptionResult = ResponseData<UserAPI>;

/**
 * Subscribes a user to the newsletter.
 * If the user doesn't exist, creates a new user.
 * If the user exists, updates their newsletter subscription to true.
 */
export const subscribeToNewsletter = async (
  request: FastifyRequest<{ Body: NewsletterSubscriptionBody }>,
  reply: FastifyReply
): Promise<void> => {
  const { roles } = request.session || {};
  const { email, emailList } = request.body;

  if (!email) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'USER_DATA_NOT_FOUND'
    );
  }

  const emailLists = Array.isArray(emailList) ? emailList : [emailList];

  // Create new user with newsletter subscription enabled
  const emailsListObject = Object.fromEntries(
    emailLists.map((list) => [list, true])
  ) as Record<EmailsList, boolean>;

  try {
    // Check if user exists
    let user = await userService.getUserByEmail(email);

    if (!user) {
      user = await userService.createUser({
        email,
        emailsList: emailsListObject,
      });

      logger.info(`New user created and subscribed to newsletter: ${email}`);
    } else {
      if (
        !hasPermission(
          roles || [],
          'user:write'
        )({
          ...request.session,
          targetUsers: [user],
        })
      ) {
        return ErrorHandler.handleGenericErrorResponse(
          reply,
          'PERMISSION_DENIED'
        );
      }

      // Update existing user's newsletter subscription
      user = await userService.updateUserById(user.id, {
        emailsList: { ...user.emailsList, ...emailsListObject },
      });

      logger.info(`User subscribed to newsletter: ${email}`);
    }

    const formattedUser = mapUserToAPI(user);

    const responseData = formatResponse<UserAPI>({
      message: t({
        en: 'Subscribed to the newsletter',
        'en-GB': 'Subscribed to the newsletter',
        fr: 'Abonnement à la newsletter confirmé',
        es: 'Suscripción al boletín confirmada',
        ru: 'Вы подписались на рассылку',
        ja: 'ニュースレターを購読しました',
        ko: '뉴스레터를 구독했습니다',
        zh: '已订阅通讯',
        de: 'Zum Newsletter angemeldet',
        ar: 'تم الاشتراك في النشرة الإخبارية',
        it: 'Iscrizione alla newsletter confermata',
        pt: 'Inscrição na newsletter confirmada',
        hi: 'न्यूज़लेटर की सदस्यता ली गई',
        tr: 'Bültene abone olundu',
        pl: 'Zasubskrybowano newsletter',
        id: 'Anda berlangganan buletin',
        vi: 'Đã đăng ký nhận bản tin',
        uk: 'Ви підписалися на розсилку',
        'he-IL': 'נרשמתם לניוזלטר',
      }),
      data: formattedUser,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

export type NewsletterUnsubscriptionBody = {
  userId: string;
  emailList: EmailsList | EmailsList[];
};

/**
 * Unsubscribes a user from the newsletter.
 * Only works if the user exists.
 */
export const unsubscribeFromNewsletter = async (
  request: FastifyRequest<{ Body: NewsletterUnsubscriptionBody }>,
  reply: FastifyReply
): Promise<void> => {
  const { userId, emailList } = request.body;
  const { roles } = request.session || {};

  if (!userId) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'USER_DATA_NOT_FOUND'
    );
  }

  try {
    // Check if user exists
    const user = await userService.getUserById(userId);

    if (!user) {
      return ErrorHandler.handleGenericErrorResponse(reply, 'USER_NOT_FOUND');
    }

    if (
      !hasPermission(
        roles || [],
        'user:write'
      )({
        ...request.session,
        targetUsers: [user],
      })
    ) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'PERMISSION_DENIED'
      );
    }

    const emailLists = Array.isArray(emailList) ? emailList : [emailList];

    // Create new user with newsletter subscription enabled
    const emailsListObject = Object.fromEntries(
      emailLists.map((list) => [list, false])
    ) as Record<EmailsList, boolean>;

    // Update user's newsletter subscription to false
    const updatedUser = await userService.updateUserById(user.id, {
      emailsList: { ...user.emailsList, ...emailsListObject },
    });

    logger.info(`User unsubscribed from newsletter: ${updatedUser.email}`);

    const formattedUser = mapUserToAPI(updatedUser);

    const responseData = formatResponse<UserAPI>({
      message: t({
        en: 'Unsubscribed from the newsletter',
        'en-GB': 'Unsubscribed from the newsletter',
        fr: 'Désabonnement de la newsletter confirmé',
        es: 'Suscripción al boletín cancelada',
        ru: 'Вы отписались от рассылки',
        ja: 'ニュースレターの購読を解除しました',
        ko: '뉴스레터 구독을 해지했습니다',
        zh: '已取消订阅通讯',
        de: 'Vom Newsletter abgemeldet',
        ar: 'تم إلغاء الاشتراك في النشرة الإخبارية',
        it: 'Disiscrizione dalla newsletter confermata',
        pt: 'Inscrição na newsletter cancelada',
        hi: 'न्यूज़लेटर की सदस्यता समाप्त की गई',
        tr: 'Bülten aboneliğinden çıkıldı',
        pl: 'Wypisano się z newslettera',
        id: 'Langganan buletin dibatalkan',
        vi: 'Đã hủy đăng ký nhận bản tin',
        uk: 'Ви відписалися від розсилки',
        'he-IL': 'ההרשמה לניוזלטר בוטלה',
      }),
      data: formattedUser,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Gets the newsletter subscription status for a user.
 */
export const getNewsletterStatus = async (
  _request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  const email = _request.session?.user?.email;
  const { roles } = _request.session || {};

  if (!email) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'USER_DATA_NOT_FOUND'
    );
  }

  try {
    const user = await userService.getUserByEmail(email);

    if (!user) {
      return ErrorHandler.handleGenericErrorResponse(reply, 'USER_NOT_FOUND');
    }

    if (
      !hasPermission(
        roles || [],
        'user:read'
      )({
        ..._request.session,
        targetUsers: [user],
      })
    ) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'PERMISSION_DENIED'
      );
    }

    const formattedUser = mapUserToAPI(user);

    const responseData = formatResponse<UserAPI>({
      message: t({
        en: 'Newsletter subscription status retrieved',
        'en-GB': 'Newsletter subscription status retrieved',
        fr: "Statut d'abonnement à la newsletter récupéré",
        es: 'Estado de suscripción al boletín obtenido',
        ru: 'Статус подписки на рассылку получен',
        ja: 'ニュースレターの購読ステータスが取得されました',
        ko: '뉴스레터 구독 상태가 조회되었습니다',
        zh: '通讯订阅状态已检索',
        de: 'Status des Newsletter-Abonnements abgerufen',
        ar: 'تم استرداد حالة الاشتراك في النشرة الإخبارية',
        it: 'Stato iscrizione newsletter recuperato',
        pt: 'Status da inscrição na newsletter recuperado',
        hi: 'न्यूज़लेटर सदस्यता स्थिति प्राप्त की गई',
        tr: 'Bülten abonelik durumu alındı',
        pl: 'Pobrano status subskrypcji newslettera',
        id: 'Status langganan buletin diambil',
        vi: 'Đã truy xuất trạng thái đăng ký nhận bản tin',
        uk: 'Статус підписки на розсилку отримано',
        'he-IL': 'סטטוס ההרשמה לניוזלטר אוחזר',
      }),
      data: formattedUser,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
