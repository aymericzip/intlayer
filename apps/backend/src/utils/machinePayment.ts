import { createHmac } from 'node:crypto';
import { getCheckoutQuote } from '@services/pricing/pricing.service';
import { isSelfHosted } from '@utils/isSelfHosted';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Method } from 'mppx';
import { Mppx, stripe } from 'mppx/server';
import type { Methods } from 'mppx/stripe';
import Stripe from 'stripe';

/**
 * Machine Payments Protocol (MPP) setup: lets an AI agent pay for an Intlayer
 * plan over HTTP 402, without the dashboard's Stripe Elements checkout.
 *
 * Only Stripe Shared Payment Tokens (cards) are enabled: each payment becomes
 * a regular PaymentIntent, which the existing Stripe webhook already knows how
 * to turn into an activated plan.
 *
 * @see https://mpp.dev
 * @see https://docs.stripe.com/payments/machine/mpp
 */

/** Price of a one-time plan purchase, read from Stripe. */
export type MachinePaymentPrice = {
  priceId: string;
  /** Display units (`"49.00"`), as MPP expects with `decimals`. */
  amount: string;
  currency: string;
  decimals: number;
};

/** Every currency Intlayer bills in has two decimals (EUR / USD). */
const CURRENCY_DECIMALS = 2;

let cachedMppx: MachinePaymentServer | undefined;

/**
 * Whether agent payments can run: never on a self-hosted instance (billing is
 * cloud-only), and only once Stripe is configured with a business profile
 * (`STRIPE_PROFILE_ID`, the MPP network id).
 */
export const isMachinePaymentEnabled = (): boolean =>
  !isSelfHosted() &&
  Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PROFILE_ID);

/**
 * HMAC key binding challenges to this server. Derived from the Stripe secret,
 * as in Stripe's MPP guide, unless `MPP_SECRET_KEY` overrides it.
 */
const getChallengeSecretKey = (): string =>
  process.env.MPP_SECRET_KEY ??
  createHmac('sha256', process.env.STRIPE_SECRET_KEY ?? '')
    .update('mpp-challenge-signing')
    .digest('base64');

/** Charge fields configured once on the server instead of per charge. */
type ConfiguredChargeDefaults = {
  decimals: number;
  networkId: string;
  paymentMethodTypes: string[];
};

/**
 * The configured MPP server. Written out because the inferred type references
 * mppx internals that cannot be named in declarations.
 */
export type MachinePaymentServer = Mppx.Mppx<
  readonly [Method.Server<typeof Methods.charge, ConfiguredChargeDefaults>]
>;

const createMppx = (): MachinePaymentServer =>
  Mppx.create({
    methods: [
      stripe.spt({
        client: new Stripe(process.env.STRIPE_SECRET_KEY ?? ''),
        networkId: process.env.STRIPE_PROFILE_ID ?? '',
        paymentMethodTypes: ['card'],
        decimals: CURRENCY_DECIMALS,
      }),
    ],
    secretKey: getChallengeSecretKey(),
    realm: new URL(process.env.BACKEND_URL!).host,
  }) as unknown as MachinePaymentServer;

/** Lazily created so a missing Stripe configuration never throws at boot. */
export const getMppx = (): MachinePaymentServer => {
  cachedMppx ??= createMppx();

  return cachedMppx;
};

/**
 * Current price of the lifetime plan, as on the pricing page.
 *
 * @throws GenericError `OFFER_NOT_AVAILABLE` once every license is sold.
 */
export const getLifetimePrice = async (): Promise<MachinePaymentPrice> => {
  const { offer } = await getCheckoutQuote(
    new Stripe(process.env.STRIPE_SECRET_KEY ?? ''),
    { plan: 'lifetime', period: 'lifetime' }
  );

  return {
    priceId: offer.priceId,
    amount: (offer.unitAmount / 10 ** CURRENCY_DECIMALS).toFixed(
      CURRENCY_DECIMALS
    ),
    currency: offer.currency,
    decimals: CURRENCY_DECIMALS,
  };
};

/**
 * Rebuilds the Fetch `Request` mppx reads (headers and URL only: the paid
 * routes take no body).
 */
export const toFetchRequest = (request: FastifyRequest): Request => {
  const headers = new Headers();

  for (const [name, value] of Object.entries(request.headers)) {
    if (value === undefined) continue;

    headers.set(name, Array.isArray(value) ? value.join(', ') : value);
  }

  const url = new URL(
    request.url,
    `${request.protocol}://${request.headers.host ?? 'localhost'}`
  );

  return new Request(url, { method: request.method, headers });
};

/** Sends a Fetch `Response` (402 challenge, receipt) through Fastify. */
export const sendFetchResponse = async (
  reply: FastifyReply,
  response: Response
): Promise<void> => {
  response.headers.forEach((value, name) => {
    reply.header(name, value);
  });

  reply.status(response.status).send(await response.text());
};
