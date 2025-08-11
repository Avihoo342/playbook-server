import request from 'supertest';
import { describe, it, expect, beforeEach } from 'vitest';
import { app } from '../src/index';
import db from '../src/db';

let token = '';
let playbookId = '';
const testUser = { email: 'test@example.com', password: 'password123' };

beforeEach(async () => {
  await db.playbook.deleteMany({});
  await db.user.deleteMany({});

  await request(app).post('/auth/register').send(testUser);
  const login = await request(app).post('/auth/login').send(testUser);
  token = login.body.token;

  // Create a playbook
  await request(app)
    .post('/playbooks')
    .set('Authorization', `Bearer ${token}`)
    .send({
      name: 'Test Book',
      trigger: 'Login Attempt',
      actions: ['Notify Admin']
    });

  const allPlaybooks = await request(app)
    .get('/playbooks')
    .set('Authorization', `Bearer ${token}`);
  playbookId = allPlaybooks.body.playbooks[0].id;
});

describe('Auth & Playbooks API', () => {
  it('should register a new user', async () => {
    const newUser = { email: 'new@example.com', password: 'newpass' };
    const res = await request(app).post('/auth/register').send(newUser);
    expect(res.statusCode).toBe(201);
  });

  it('should login and receive a token', async () => {
    const res = await request(app).post('/auth/login').send(testUser);
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('should fail login with wrong password', async () => {
    const res = await request(app).post('/auth/login').send({
      email: testUser.email,
      password: 'wrong'
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Invalid email or password');
  });

  it('should create a new playbook', async () => {
    const res = await request(app)
      .post('/playbooks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'New Book',
        trigger: 'Malware Detected',
        actions: ['Block IP']
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe('Playbook created');
  });

  it('should reject playbook with invalid trigger', async () => {
    const res = await request(app)
      .post('/playbooks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Invalid Book',
        trigger: 'Fake Trigger',
        actions: ['Notify Admin']
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Invalid trigger');
  });

  it('should return user playbooks', async () => {
    const res = await request(app)
      .get('/playbooks')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.playbooks)).toBe(true);
    expect(res.body.playbooks.length).toBeGreaterThanOrEqual(1);
  });

  it('should update a playbook', async () => {
    const res = await request(app)
      .put(`/playbooks/${playbookId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Updated Book',
        trigger: 'Phishing Alert',
        actions: ['Block IP']
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Playbook updated');
  });

  it('should delete a playbook', async () => {
    const res = await request(app)
      .delete(`/playbooks/${playbookId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Playbook deleted');
  });

  it('should simulate matching playbooks', async () => {
    const res = await request(app)
      .post('/simulateTrigger')
      .set('Authorization', `Bearer ${token}`)
      .send({ trigger: 'Login Attempt' });

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.matches)).toBe(true);
    expect(res.body.matches.length).toBe(1);
    expect(res.body.matches[0].name).toBe('Test Book');
  });

  it('should reject simulation with invalid trigger', async () => {
    const res = await request(app)
      .post('/simulateTrigger')
      .set('Authorization', `Bearer ${token}`)
      .send({ trigger: 'NotReal' });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Invalid trigger');
  });

  it('should reject unauthorized access to playbooks', async () => {
    const res = await request(app).get('/playbooks');
    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBe('Missing token');
  });
});
