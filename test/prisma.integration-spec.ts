import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('PrismaService (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates and reads a user', async () => {
    const created = await prisma.user.create({
      data: { email: 'alice@example.com', name: 'Alice' },
    });

    const found = await prisma.user.findUnique({
      where: { email: 'alice@example.com' },
    });

    expect(found).toEqual({
      id: created.id,
      email: 'alice@example.com',
      name: 'Alice',
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
  });

  it('rejects a duplicated email', async () => {
    await prisma.user.create({ data: { email: 'bob@example.com' } });

    await expect(
      prisma.user.create({ data: { email: 'bob@example.com' } }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });
});
