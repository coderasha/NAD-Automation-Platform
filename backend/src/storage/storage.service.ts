import { CreateBucketCommand, GetObjectCommand, HeadBucketCommand, S3Client } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { Readable } from 'stream';

@Injectable()
export class StorageService implements OnModuleInit {
  private readonly client = new S3Client({
    region: 'us-east-1',
    endpoint: `${process.env.MINIO_USE_SSL === 'true' ? 'https' : 'http'}://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}`,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.MINIO_ACCESS_KEY ?? '',
      secretAccessKey: process.env.MINIO_SECRET_KEY ?? '',
    },
  });

  async onModuleInit() {
    await Promise.all([
      this.ensureBucket(process.env.MINIO_BUCKET_UPLOADS ?? 'nad-uploads'),
      this.ensureBucket(process.env.MINIO_BUCKET_GENERATED ?? 'nad-generated'),
      this.ensureBucket(process.env.MINIO_BUCKET_REPORTS ?? 'nad-reports'),
      this.ensureBucket(process.env.MINIO_BUCKET_LOGS ?? 'nad-logs'),
      this.ensureBucket(process.env.MINIO_BUCKET_SCREENSHOTS ?? 'nad-screenshots'),
    ]);
  }

  async uploadBuffer(bucket: string, key: string, buffer: Buffer, contentType: string) {
    const uploader = new Upload({
      client: this.client,
      params: { Bucket: bucket, Key: key, Body: buffer, ContentType: contentType },
    });
    await uploader.done();
    return key;
  }

  async downloadBuffer(bucket: string, key: string) {
    const object = await this.client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    const stream = object.Body as Readable;
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }

  private async ensureBucket(bucket: string) {
    try {
      await this.client.send(new HeadBucketCommand({ Bucket: bucket }));
    } catch {
      await this.client.send(new CreateBucketCommand({ Bucket: bucket }));
    }
  }
}
