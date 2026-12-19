import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  S3Client,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { extensionForMimeType } from "@/lib/audio/codecs";

export function isLocalTmpStorageEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.STORAGE_MODE === "local_tmp"
  );
}

function getLocalTmpRoot(): string {
  return path.resolve(process.cwd(), ".tmp-storage");
}

function getLocalSigningSecret(): string {
  return (
    process.env.LOCAL_S3_SIGNING_SECRET?.trim() ||
    "dev-local-s3-signing-secret-default"
  );
}

export function signLocalStorageKey(s3Key: string, expUnix: number): string {
  return crypto
    .createHmac("sha256", getLocalSigningSecret())
    .update(`${s3Key}:${expUnix}`)
    .digest("hex");
}

export function verifyLocalStorageSignature(
  s3Key: string,
  expUnix: number,
  sig: string
): boolean {
  if (!Number.isFinite(expUnix) || expUnix < Math.floor(Date.now() / 1000)) {
    return false;
  }
  const expected = signLocalStorageKey(s3Key, expUnix);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(sig, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function resolveSafeLocalPath(s3Key: string): string {
  const root = getLocalTmpRoot();
  const normalized = path.normalize(s3Key).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.resolve(root, normalized);
  if (!fullPath.startsWith(root)) {
    throw new Error("Ruta S3 local inválida.");
  }
  return fullPath;
}

let cachedS3Client: S3Client | null = null;

export function resolveS3Config() {
  const region =
    process.env.S3_REGION?.trim() ||
    process.env.AWS_S3_REGION?.trim() ||
    "us-east-1";
  const accessKeyId =
    process.env.S3_ACCESS_KEY_ID?.trim() ||
    process.env.AWS_S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey =
    process.env.S3_SECRET_ACCESS_KEY?.trim() ||
    process.env.AWS_S3_SECRET_ACCESS_KEY?.trim();
  const bucket =
    process.env.S3_BUCKET?.trim() || process.env.AWS_S3_BUCKET?.trim();

  return { region, accessKeyId, secretAccessKey, bucket };
}

function getS3Client(): S3Client {
  if (!cachedS3Client) {
    const { region, accessKeyId, secretAccessKey } = resolveS3Config();

    cachedS3Client = new S3Client({
      region,
      ...(accessKeyId && secretAccessKey
        ? { credentials: { accessKeyId, secretAccessKey } }
        : {}),
    });
  }
  return cachedS3Client;
}

function getS3Bucket(): string {
  const { bucket } = resolveS3Config();
  if (!bucket) {
    throw new Error("S3_BUCKET (o AWS_S3_BUCKET) no está configurado.");
  }
  return bucket;
}

export function buildChunkS3Key(input: {
  userId: string;
  recordingId: string;
  seq: number;
  mimeType: string;
}): string {
  const ext = extensionForMimeType(input.mimeType);
  const paddedSeq = String(input.seq).padStart(5, "0");
  return `chunks/${input.userId}/${input.recordingId}/chunk-${paddedSeq}.${ext}`;
}

export async function createPresignedChunkPutUrl(input: {
  s3Key: string;
  mimeType: string;
  expiresInSeconds?: number;
}): Promise<{ uploadUrl: string; expiresIn: number; storageMode: "s3" | "local_tmp" }> {
  const expiresIn = input.expiresInSeconds ?? 300;

  if (isLocalTmpStorageEnabled()) {
    const exp = Math.floor(Date.now() / 1000) + expiresIn;
    const sig = signLocalStorageKey(input.s3Key, exp);
    const encodedPath = input.s3Key
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/");
    return {
      uploadUrl: `/api/dev/local-s3/${encodedPath}?exp=${exp}&sig=${sig}`,
      expiresIn,
      storageMode: "local_tmp",
    };
  }

  const client = getS3Client();
  const bucket = getS3Bucket();
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: input.s3Key,
    ContentType: input.mimeType,
  });

  const uploadUrl = await getSignedUrl(client, command, { expiresIn });
  return { uploadUrl, expiresIn, storageMode: "s3" };
}

export async function writeLocalTmpChunk(
  s3Key: string,
  buffer: Buffer
): Promise<void> {
  if (!isLocalTmpStorageEnabled()) {
    throw new Error("STORAGE_MODE=local_tmp no está habilitado.");
  }
  const target = resolveSafeLocalPath(s3Key);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, buffer);
}

export async function getChunkObject(s3Key: string): Promise<Buffer> {
  if (isLocalTmpStorageEnabled()) {
    const target = resolveSafeLocalPath(s3Key);
    return await fs.readFile(target);
  }

  const client = getS3Client();
  const bucket = getS3Bucket();
  const res = await client.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: s3Key,
    })
  );

  if (!res.Body) {
    throw new Error(`Objeto S3 vacío o inexistente: ${s3Key}`);
  }

  const bytes = await res.Body.transformToByteArray();
  return Buffer.from(bytes);
}

export async function deleteChunkObject(s3Key: string): Promise<void> {
  if (isLocalTmpStorageEnabled()) {
    const target = resolveSafeLocalPath(s3Key);
    await fs.unlink(target).catch(() => undefined);
    return;
  }

  const client = getS3Client();
  const bucket = getS3Bucket();
  await client.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: s3Key,
    })
  );
}
