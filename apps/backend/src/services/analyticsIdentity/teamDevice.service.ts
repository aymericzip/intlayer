import { AnalyticsTeamDeviceModel } from '@schemas/analyticsTeamDevice.schema';
import { hashAnalyticsIdentifier } from '@utils/crypto/analyticsIdentifier';
import {
  getRateLimitKeyFromIp,
  getRequestClientIp,
} from '@utils/getRequestClientIp';
import type { FastifyRequest } from 'fastify';
import type { Types } from 'mongoose';

/** Hashes a device is recognized with. */
type DeviceHashes = {
  /** Network address and browser: known from any request. */
  networkHash: string;
  /** The same, with the traits of the device read by the SDK. */
  deviceHash: string;
};

/**
 * Hashes of the device sending a request, `null` without an address or a
 * browser to tell it by.
 *
 * @param request - Request of the device.
 * @param deviceSignature - Traits of the device, when the SDK read them.
 */
export const getDeviceHashes = (
  request: FastifyRequest,
  deviceSignature = ''
): DeviceHashes | null => {
  const clientIp = getRequestClientIp(request);
  const userAgent = request.headers['user-agent'];

  if (clientIp === 'unknown' || !userAgent) return null;

  // IPv6 devices rotate their address inside the /64 of their network
  const network = getRateLimitKeyFromIp(clientIp);

  return {
    networkHash: hashAnalyticsIdentifier('network', network, userAgent),
    deviceHash: hashAnalyticsIdentifier(
      'device',
      network,
      userAgent,
      deviceSignature
    ),
  };
};

/**
 * Remembers the device a member opened Studio with, so that their visits of
 * the sites of their projects are recognized.
 *
 * @param userId - The member.
 * @param deviceHashes - Hashes of the device.
 */
export const registerTeamDevice = async (
  userId: Types.ObjectId | string,
  { networkHash, deviceHash }: DeviceHashes
): Promise<void> => {
  await AnalyticsTeamDeviceModel.updateOne(
    { userId, deviceHash },
    { $set: { networkHash, lastSeenAt: new Date() } },
    { upsert: true }
  );
};

/**
 * Members whose device matches: by its traits when the SDK read them, which
 * tells apart the visitors sharing a network, else by its network and browser.
 *
 * @param deviceHashes - Hashes of the device.
 * @param hasDeviceSignature - Whether the SDK read the traits of the device.
 */
export const findDeviceMembers = async (
  { networkHash, deviceHash }: DeviceHashes,
  hasDeviceSignature: boolean
): Promise<string[]> => {
  const devices = await AnalyticsTeamDeviceModel.find(
    { networkHash, ...(hasDeviceSignature && { deviceHash }) },
    { userId: 1 }
  ).lean<{ userId: Types.ObjectId }[]>();

  return [...new Set(devices.map(({ userId }) => String(userId)))];
};
