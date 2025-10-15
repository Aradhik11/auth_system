const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Wallet = require('../src/models/Wallet');
const Transaction = require('../src/models/Transaction');

let userToken, userId;

beforeAll(async () => {
  await mongoose.connect('mongodb://localhost:27017/wallet_test');
});

beforeEach(async () => {
  await User.deleteMany({});
  await Wallet.deleteMany({});
  await Transaction.deleteMany({});

  const res = await request(app)
    .post('/auth/register')
    .send({
      email: 'test@example.com',
      password: 'password123'
    });

  userToken = res.body.token;
  userId = res.body.userId;
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('Wallet Endpoints', () => {
  describe('POST /wallet/fund', () => {
    it('should fund user wallet', async () => {
      const res = await request(app)
        .post('/wallet/fund')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ amount: 100 });

      expect(res.statusCode).toBe(200);
      expect(res.body.balance).toBe(100);
    });

    it('should reject negative amount', async () => {
      const res = await request(app)
        .post('/wallet/fund')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ amount: -50 });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('POST /wallet/transfer', () => {
    let recipientToken;

    beforeEach(async () => {
      const recipient = await request(app)
        .post('/auth/register')
        .send({
          email: 'recipient@example.com',
          password: 'password123'
        });
      recipientToken = recipient.body.token;

      await request(app)
        .post('/wallet/fund')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ amount: 200 });
    });

    it('should transfer funds between users', async () => {
      const res = await request(app)
        .post('/wallet/transfer')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          toEmail: 'recipient@example.com',
          amount: 50
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.balance).toBe(150);
    });

    it('should reject transfer with insufficient funds', async () => {
      const res = await request(app)
        .post('/wallet/transfer')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          toEmail: 'recipient@example.com',
          amount: 300
        });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('POST /wallet/withdraw', () => {
    beforeEach(async () => {
      await request(app)
        .post('/wallet/fund')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ amount: 100 });
    });

    it('should withdraw funds', async () => {
      const res = await request(app)
        .post('/wallet/withdraw')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ amount: 30 });

      expect(res.statusCode).toBe(200);
      expect(res.body.balance).toBe(70);
    });

    it('should reject withdrawal with insufficient funds', async () => {
      const res = await request(app)
        .post('/wallet/withdraw')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ amount: 150 });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /wallet/balance', () => {
    it('should get wallet balance', async () => {
      const res = await request(app)
        .get('/wallet/balance')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('balance');
    });
  });
});