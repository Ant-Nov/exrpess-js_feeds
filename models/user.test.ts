// Models
import { User } from "./user.ts";

const validUser = { name: 'Username', email: 'email@gc.com', password: 'adsflk345345d' };

describe('User model', () => {
  it('creates model with the following fields: name, email, password, status and posts', () => {
    const userDoc = new User(validUser).toJSON();

    expect('name' in userDoc).to.be.true;
    expect('email' in userDoc).to.be.true;
    expect('password' in userDoc).to.be.true;
    expect('status' in userDoc).to.be.true;
    expect('posts' in userDoc).to.be.true;
  });

  it('fails when name field is not passed or empty', async () => {
    const userDoc = new User({...validUser, name: ''});

    await expect(userDoc.validate()).rejects.toMatchObject({
      errors: {
        name: {
          kind: 'required',
          path: 'name'
        }
      }
    })
  });

  it('doesn\'t fail when all required fields are passed', async () => {
    const userDoc = new User(validUser);

    await expect(userDoc.validate()).resolves.toBeUndefined();
  });

  it('status field has the "New" value by default', async () => {
    const userDoc = new User(validUser).toJSON();

    expect(userDoc.status).toBe('New');
  });

  it('fails to create a user whith an existing email in DB', async () => {
    const user1 = new User(validUser);
    const user2 = new User(validUser);
    
    await user1.save();

    await expect(user2.save()).rejects.toMatchObject({
      code: 11000,
      keyValue: { email: validUser.email },
    })
  });
});