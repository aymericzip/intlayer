import type {
  BlogCommentAdminItem,
  BlogCommentAPI,
  BlogCommentLike,
  BlogCommentPublicAPI,
  BlogCommentRoutes,
} from '@intlayer/backend-contract/blogComment';
import { logger } from '@logger';
import { BlogCommentModel } from '@schemas/blogComment.schema';
import * as blogCommentService from '@services/blogComment.service';
import { saveDeletedItem } from '@services/deletedItem.service';
import { readStoredDocuments } from '@services/deletedItemRestore.service';
import { sendEmail } from '@services/email.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import { type AppError, ErrorHandler } from '@utils/errors';
import {
  mapBlogCommentToAPI,
  mapBlogCommentToPublicAPI,
} from '@utils/mapper/blogComment';
import { formatPaginatedResponse, formatResponse } from '@utils/responseData';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { t } from 'fastify-intlayer';

/** Recipient of the internal moderation notifications. */
const ADMIN_NOTIFICATION_EMAIL = 'admin@intlayer.org';

/** True when the request comes from an Intlayer super admin. */
const isSuperAdmin = (request: FastifyRequest): boolean =>
  Boolean(request.session?.roles?.includes('admin'));

/**
 * Emails the Intlayer team about a new comment waiting for moderation.
 * Fire-and-forget: a mailer failure never fails the submission.
 */
const notifyAdminOfNewComment = (
  comment: BlogCommentAPI,
  parentAuthorName?: string
): void => {
  const moderationURL = new URL('/admin/blog-comments', process.env.STUDIO_URL);
  moderationURL.searchParams.set('status', 'pending');
  moderationURL.searchParams.set('blogSlug', comment.blogSlug);

  void sendEmail({
    type: 'blogCommentSubmitted',
    to: ADMIN_NOTIFICATION_EMAIL,
    blogSlug: comment.blogSlug,
    authorName: comment.authorName,
    authorEmail: comment.authorEmail,
    content: comment.content,
    parentAuthorName,
    postLink: `${process.env.WEBSITE_URL}/blog/${comment.blogSlug}`,
    moderationLink: moderationURL.toString(),
  }).catch((error) =>
    logger.error('Failed to send blog comment notification email', error)
  );
};

/**
 * Public — submits a comment or a reply (stored as "pending") and emails
 * the Intlayer team.
 */
export const submitBlogComment = async (
  request: ContractRequest<BlogCommentRoutes['submitBlogComment']>,
  reply: FastifyReply
): Promise<void> => {
  const { blogSlug, parentId, authorName, authorEmail, content } = request.body;

  if (!blogSlug.trim() || !authorName.trim() || !content.trim()) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'BLOG_COMMENT_INVALID_DATA'
    );
  }

  try {
    const parent = parentId
      ? await blogCommentService.getBlogCommentById(parentId)
      : undefined;

    const comment = mapBlogCommentToAPI(
      await blogCommentService.createBlogComment({
        blogSlug,
        parentId,
        authorName,
        authorEmail,
        content,
      })
    );

    notifyAdminOfNewComment(comment, parent?.authorName);

    const { authorEmail: _authorEmail, ...publicComment } = comment;

    const responseData = formatResponse<BlogCommentPublicAPI>({
      message: t({
        en: 'Comment submitted for review',
        'en-GB': 'Comment submitted for review',
        fr: 'Commentaire soumis pour modération',
        es: 'Comentario enviado para revisión',
        de: 'Kommentar zur Überprüfung eingereicht',
        ja: 'コメントが審査のために送信されました',
        ko: '댓글이 검토를 위해 제출되었습니다',
        zh: '评论已提交审核',
        ru: 'Комментарий отправлен на проверку',
        pt: 'Comentário enviado para revisão',
        it: 'Commento inviato per revisione',
        ar: 'تم إرسال التعليق للمراجعة',
        hi: 'टिप्पणी समीक्षा के लिए जमा की गई',
        tr: 'Yorum inceleme için gönderildi',
        pl: 'Komentarz przesłany do recenzji',
        id: 'Komentar dikirim untuk ditinjau',
        vi: 'Bình luận đã được gửi để xem xét',
        uk: 'Коментар надіслано на перевірку',
        'he-IL': 'התגובה נשלחה לבדיקה',
      }),
      data: publicComment,
    });

    return reply.status(201).send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Public — returns approved comments for a blog slug.
 */
export const getApprovedBlogComments = async (
  request: ContractRequest<BlogCommentRoutes['getApprovedBlogComments']>,
  reply: FastifyReply
): Promise<void> => {
  const { blogSlug } = request.params;

  try {
    const comments =
      await blogCommentService.getApprovedCommentsBySlug(blogSlug);

    const { visitorId } = request.query;
    const visitorHash = visitorId
      ? blogCommentService.hashVisitorId(visitorId)
      : undefined;

    const publicComments = comments.map((comment) =>
      mapBlogCommentToPublicAPI(comment, visitorHash)
    );

    const responseData = formatResponse<BlogCommentPublicAPI[]>({
      data: publicComments,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Admin — returns paginated comments with optional status/slug filters.
 */
export const getAdminBlogComments = async (
  request: ContractRequest<BlogCommentRoutes['getAdminBlogComments']>,
  reply: FastifyReply
): Promise<void> => {
  if (!isSuperAdmin(request)) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'PERMISSION_DENIED');
  }

  const { blogSlug, status } = request.query;
  const page = Math.max(1, Number(request.query.page) || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, Number(request.query.pageSize) || 20)
  );

  try {
    const result = await blogCommentService.findBlogComments({
      blogSlug,
      status,
      page,
      pageSize,
    });

    const parentIds = [
      ...new Set(
        result.data.flatMap((comment) =>
          comment.parentId ? [String(comment.parentId)] : []
        )
      ),
    ];
    const parentsById = new Map(
      (await blogCommentService.getBlogCommentsByIds(parentIds)).map(
        (parent) => [String(parent._id), parent]
      )
    );

    const items: BlogCommentAdminItem[] = result.data.map((comment) => {
      const parent = comment.parentId
        ? parentsById.get(String(comment.parentId))
        : undefined;

      return {
        ...mapBlogCommentToAPI(comment),
        parent: parent
          ? {
              id: String(parent._id),
              authorName: parent.authorName,
              content: parent.content,
              status: parent.status,
            }
          : null,
      };
    });

    const responseData = formatPaginatedResponse<BlogCommentAdminItem>({
      data: items,
      page,
      pageSize,
      totalPages: result.totalPages,
      totalItems: result.totalItems,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Admin — validates (`approved`) or hides (`rejected`) a comment. Hiding a
 * comment also hides its replies on the blog.
 */
export const updateBlogCommentStatus = async (
  request: ContractRequest<BlogCommentRoutes['updateBlogCommentStatus']>,
  reply: FastifyReply
): Promise<void> => {
  if (!isSuperAdmin(request)) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'PERMISSION_DENIED');
  }

  const { commentId } = request.params;
  const { status } = request.body;

  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'BLOG_COMMENT_INVALID_STATUS'
    );
  }

  try {
    const comment = await blogCommentService.updateBlogCommentStatus(
      commentId,
      status
    );

    const responseData = formatResponse<BlogCommentAPI>({
      message: t({
        en: `Comment ${status === 'approved' ? 'validated' : status === 'rejected' ? 'hidden' : 'pending'}`,
        'en-GB': `Comment ${status === 'approved' ? 'validated' : status === 'rejected' ? 'hidden' : 'pending'}`,
        fr: `Commentaire ${status === 'approved' ? 'approuvé' : status === 'rejected' ? 'rejeté' : 'en attente'}`,
        es: `Comentario ${status === 'approved' ? 'aprobado' : status === 'rejected' ? 'rechazado' : 'pendiente'}`,
        de: `Kommentar ${status === 'approved' ? 'genehmigt' : status === 'rejected' ? 'abgelehnt' : 'ausstehend'}`,
        ja: `コメントが${status === 'approved' ? '承認' : status === 'rejected' ? '拒否' : '保留'}されました`,
        ko: `댓글이 ${status === 'approved' ? '승인' : status === 'rejected' ? '거부' : '보류'}되었습니다`,
        zh: `评论已${status === 'approved' ? '批准' : status === 'rejected' ? '拒绝' : '待处理'}`,
        ru: `Комментарий ${status === 'approved' ? 'одобрен' : status === 'rejected' ? 'отклонён' : 'ожидает'}`,
        pt: `Comentário ${status === 'approved' ? 'aprovado' : status === 'rejected' ? 'rejeitado' : 'pendente'}`,
        it: `Commento ${status === 'approved' ? 'approvato' : status === 'rejected' ? 'rifiutato' : 'in attesa'}`,
        ar: `${status === 'approved' ? 'تمت الموافقة على' : status === 'rejected' ? 'تم رفض' : 'في انتظار'} التعليق`,
        hi: `टिप्पणी ${status === 'approved' ? 'स्वीकृत' : status === 'rejected' ? 'अस्वीकृत' : 'लंबित'} हुई`,
        tr: `Yorum ${status === 'approved' ? 'onaylandı' : status === 'rejected' ? 'reddedildi' : 'beklemede'}`,
        pl: `Komentarz ${status === 'approved' ? 'zatwierdzony' : status === 'rejected' ? 'odrzucony' : 'oczekujący'}`,
        id: `Komentar ${status === 'approved' ? 'disetujui' : status === 'rejected' ? 'ditolak' : 'tertunda'}`,
        vi: `Bình luận ${status === 'approved' ? 'đã được phê duyệt' : status === 'rejected' ? 'đã bị từ chối' : 'đang chờ xử lý'}`,
        uk: `Коментар ${status === 'approved' ? 'схвалено' : status === 'rejected' ? 'відхилено' : 'очікує'}`,
        'he-IL': `סטטוס התגובה: ${status}`,
      }),
      data: mapBlogCommentToAPI(comment),
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Public — likes an approved comment for the visitor, or removes the like.
 */
export const toggleBlogCommentLike = async (
  request: ContractRequest<BlogCommentRoutes['toggleBlogCommentLike']>,
  reply: FastifyReply
): Promise<void> => {
  const { commentId } = request.params;
  const { visitorId } = request.body;

  try {
    const likeState = await blogCommentService.toggleBlogCommentLike(
      commentId,
      blogCommentService.hashVisitorId(visitorId)
    );

    return reply.send(formatResponse<BlogCommentLike>({ data: likeState }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Admin — replies to a comment as the Intlayer team. The reply is published
 * right away, under the admin's display name.
 */
export const replyToBlogComment = async (
  request: ContractRequest<BlogCommentRoutes['replyToBlogComment']>,
  reply: FastifyReply
): Promise<void> => {
  const user = request.session?.user;

  if (!isSuperAdmin(request) || !user) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'PERMISSION_DENIED');
  }

  const { commentId } = request.params;
  const content = request.body.content.trim();

  if (!content) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'BLOG_COMMENT_INVALID_DATA'
    );
  }

  try {
    const parent = await blogCommentService.getBlogCommentById(commentId);

    // Replying to a pending comment validates it: the admin has read it.
    if (parent.status === 'pending') {
      await blogCommentService.updateBlogCommentStatus(commentId, 'approved');
    }

    const comment = await blogCommentService.createBlogComment({
      blogSlug: parent.blogSlug,
      parentId: commentId,
      authorName: user.name || 'Intlayer',
      authorEmail: user.email,
      content,
      status: 'approved',
      isAdminReply: true,
    });

    const responseData = formatResponse<BlogCommentAPI>({
      message: t({
        en: 'Reply published',
        'en-GB': 'Reply published',
        fr: 'Réponse publiée',
        es: 'Respuesta publicada',
        de: 'Antwort veröffentlicht',
        ja: '返信を公開しました',
        ko: '답글이 게시되었습니다',
        zh: '回复已发布',
        ru: 'Ответ опубликован',
        pt: 'Resposta publicada',
        it: 'Risposta pubblicata',
        ar: 'تم نشر الرد',
        hi: 'जवाब प्रकाशित किया गया',
        tr: 'Yanıt yayınlandı',
        pl: 'Odpowiedź opublikowana',
        id: 'Balasan dipublikasikan',
        vi: 'Đã đăng câu trả lời',
        uk: 'Відповідь опубліковано',
        'he-IL': 'התשובה פורסמה',
      }),
      data: mapBlogCommentToAPI(comment),
    });

    return reply.status(201).send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Admin — permanently deletes a comment and its replies.
 */
export const deleteBlogComment = async (
  request: ContractRequest<BlogCommentRoutes['deleteBlogComment']>,
  reply: FastifyReply
): Promise<void> => {
  if (!isSuperAdmin(request)) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'PERMISSION_DENIED');
  }

  const { commentId } = request.params;

  try {
    const commentIds = await blogCommentService.getThreadCommentIds(commentId);
    const undo = await saveDeletedItem(
      request.session,
      'blogComment',
      async () => {
        const comments = await readStoredDocuments(
          BlogCommentModel,
          commentIds
        );

        // The deleted comment first: the restoration checks its parent
        return comments.sort(
          (left, right) =>
            Number(String(right._id) === commentId) -
            Number(String(left._id) === commentId)
        );
      }
    );

    await blogCommentService.deleteBlogComments(commentIds);

    const responseData = formatResponse<null>({
      message: t({
        en: 'Comment deleted',
        'en-GB': 'Comment deleted',
        fr: 'Commentaire supprimé',
        es: 'Comentario eliminado',
        de: 'Kommentar gelöscht',
        ja: 'コメントが削除されました',
        ko: '댓글이 삭제되었습니다',
        zh: '评论已删除',
        ru: 'Комментарий удалён',
        pt: 'Comentário excluído',
        it: 'Commento eliminato',
        ar: 'تم حذف التعليق',
        hi: 'टिप्पणी हटाई गई',
        tr: 'Yorum silindi',
        pl: 'Komentarz usunięty',
        id: 'Komentar dihapus',
        vi: 'Bình luận đã bị xóa',
        uk: 'Коментар видалено',
        'he-IL': 'התגובה נמחקה',
      }),
      data: null,
      undo,
    });

    return reply.send(responseData);
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
