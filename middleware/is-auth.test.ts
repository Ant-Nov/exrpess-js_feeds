// Libs
import jwt from 'jsonwebtoken';

// Middleware
import { isAuth } from "./is-auth.ts";

const DEFAULT_REQ =  { headers: { authorization: '' }, userId: null };

describe('isAuth middleware', () => {
  let req = DEFAULT_REQ;

  const next = vi.fn();
  
  const res = {
    status: (code) => {
      return res;
    },
    json: (options) => {},
  };

  beforeEach(() => {
    req = DEFAULT_REQ;
  });

  it('throws error 401 with "Not authenticated" if authorization header is falsy', () => {
    
    const statusSpy = vi.spyOn(res, 'status');
    const jsonSpy = vi.spyOn(res, 'json');
    
    isAuth(req, res, next);

    expect(statusSpy).toHaveBeenCalledExactlyOnceWith(401);
    expect(jsonSpy).toHaveBeenCalledExactlyOnceWith({ message: "Not authenticated." });
  });
  
  it('throws error 401 with "Not authenticated" if authorization header doesn\'t have token after the Bearer word', () => {
    req.headers.authorization = 'Bearer ';

    const statusSpy = vi.spyOn(res, 'status');
    const jsonSpy = vi.spyOn(res, 'json');
    
    isAuth(req, res, next);

    expect(statusSpy).toHaveBeenCalledExactlyOnceWith(401);
    expect(jsonSpy).toHaveBeenCalledExactlyOnceWith({ message: "Not authenticated." });
  });

  it('sets userId and calls next if token is valid', () => {
    req.headers.authorization = 'Bearer asdfasdf';

    vi.spyOn(jwt, 'verify').mockReturnValue({ userId: 67 });

    isAuth(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(req.userId).toBe(67);
  });

  it('throws 401 error with a token validation error', () => {
    const statusSpy = vi.spyOn(res, 'status');
    const jsonSpy = vi.spyOn(res, 'json');

    req.headers.authorization = 'Bearer asdfasdf';

    vi.spyOn(jwt, 'verify').mockThrowOnce({ message: 'invalid token' });

    isAuth(req, res, next);

    expect(statusSpy).toHaveBeenCalledExactlyOnceWith(401);
    expect(jsonSpy).toHaveBeenCalledExactlyOnceWith({ message: "invalid token" });
  });
})