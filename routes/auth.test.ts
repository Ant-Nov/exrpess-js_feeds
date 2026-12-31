// Libs
import request from 'supertest';

// App
import { app } from '../app.ts';

// Models
import { User } from '../models/user.ts';

const validSignupbody = {
  email: 'somet@gal.com',
  password: 'asdfask345345ksdfj',
  name: 'Okay buddy',
};

describe('Auth routes', () => {
  it('POST /auth/signup throws 400 with email error', async () => {
    const res = await request(app).post('/auth/signup').send({...validSignupbody, email: ''});

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('Invalid email');
  });

  it('POST /auth/signup creates a user and return 200 response', async () => {
    const res = await request(app).post('/auth/signup').send(validSignupbody);

    const newUser = await User.findOne({ email: validSignupbody.email });

    expect(newUser?.name).toBe(validSignupbody.name);
    expect(res.status).toBe(200);
    expect(res.body.message).toContain('User has been successfully created.');
  });
});