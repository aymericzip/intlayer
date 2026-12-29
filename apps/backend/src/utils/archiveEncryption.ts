import {
  createCipheriv,
  createDecipheriv,
  hkdfSync,
  randomBytes,
} from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const INITIALIZATION_VECTOR_LENGTH = 12;
const AUTHENTICATION_TAG_LENGTH = 16;

/** Key of the archives, derived so the auth secret itself is never reused. */
const getArchiveKey = (): Buffer => {
  const secret = process.env.BETTER_AUTH_SECRET;

  if (!secret) throw new Error('BETTER_AUTH_SECRET is not set');

  return Buffer.from(
    hkdfSync('sha256', secret, '', 'intlayer-organization-archive', KEY_LENGTH)
  );
};

/**
 * Encrypts an archive with a key derived from `BETTER_AUTH_SECRET`: once that
 * secret is replaced, the archive can only be read with the former one.
 *
 * @param content - Content to encrypt.
 * @returns The initialization vector, authentication tag and encrypted content.
 */
export const encryptArchive = (content: Buffer): Buffer => {
  const initializationVector = randomBytes(INITIALIZATION_VECTOR_LENGTH);
  const cipher = createCipheriv(
    ALGORITHM,
    getArchiveKey(),
    initializationVector
  );
  const encryptedContent = Buffer.concat([
    cipher.update(content),
    cipher.final(),
  ]);

  return Buffer.concat([
    initializationVector,
    cipher.getAuthTag(),
    encryptedContent,
  ]);
};

/**
 * Reads an archive written by {@link encryptArchive}.
 *
 * @param archive - Encrypted archive.
 * @returns The content.
 * @throws When the archive was altered, or encrypted with another secret.
 */
export const decryptArchive = (archive: Buffer): Buffer => {
  const contentStart = INITIALIZATION_VECTOR_LENGTH + AUTHENTICATION_TAG_LENGTH;
  const decipher = createDecipheriv(
    ALGORITHM,
    getArchiveKey(),
    archive.subarray(0, INITIALIZATION_VECTOR_LENGTH),
    { authTagLength: AUTHENTICATION_TAG_LENGTH }
  );
  decipher.setAuthTag(
    archive.subarray(INITIALIZATION_VECTOR_LENGTH, contentStart)
  );

  return Buffer.concat([
    decipher.update(archive.subarray(contentStart)),
    decipher.final(),
  ]);
};
