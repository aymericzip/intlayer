import {
  deleteBlogComment,
  getAdminBlogComments,
  getApprovedBlogComments,
  replyToBlogComment,
  submitBlogComment,
  updateBlogCommentStatus,
} from '@controllers/blogComment.controller';
import { blogCommentContract } from '@intlayer/backend-contract/blogComment';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import { blogCommentSubmissionLimiter } from '@utils/rateLimiter';
import type { FastifyInstance } from 'fastify';

export const blogCommentRoute = blogCommentContract.prefix;

export const blogCommentRouter = async (fastify: FastifyInstance) => {
  registerContractRoutes(fastify, blogCommentContract, {
    submitBlogComment: {
      handler: submitBlogComment,
      options: { config: { rateLimit: blogCommentSubmissionLimiter } },
    },
    getAdminBlogComments,
    getApprovedBlogComments,
    updateBlogCommentStatus,
    replyToBlogComment,
    deleteBlogComment,
  });
};
