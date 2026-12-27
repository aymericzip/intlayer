## What

GitHub App of Intlayer. Stateless Fastify service, the only one holding the private key of the app.

- Gives the backend tokens limited to one repository, which do not depend on the account of a member.
- Opens a pull request adding the `intlayer-fill` and `intlayer-test` workflows.

It never runs the code of a repository: `fill` and `test` run in the GitHub Actions of the customer.

## Commands

```sh
bun run dev          # watch mode, port 3110
bun run build        # tsdown build → dist/
bun run test
bun run typecheck
```

## Routes

| Route                       | Caller  | Authentication                           |
| --------------------------- | ------- | ---------------------------------------- |
| `POST /webhooks/github`     | GitHub  | `X-Hub-Signature-256`                    |
| `POST /installation-tokens` | Backend | `Authorization: Bearer <SERVICE_SECRET>` |
| `GET /health`               | Hosting | None                                     |

## Rules

- **`/installation-tokens` does not check who asks.** The app can write to the repositories of every customer, and a client chooses the `repository` of its project. The backend must prove the access first: `linkGitHubApp` checks that the user can push to the repository and stores a `githubAppLink`, `getGitHubAppToken` requires it (`apps/backend/src/services/githubApp.service.ts`).
- Never log a token, a private key or the body of a webhook.
- The setup pull request is proposed once: a closed one is a refusal.
- The workflows come from `getCIPipelines` of `@intlayer/engine/cli`, shared with `intlayer init ci`. `resolveWorkflowContext` follows the rules of `resolveCIPipelinesContext`, from the file list instead of a checkout: change both together.
- Tests replace `fetch` with `src/__tests__/fakeGitHub.ts`.
