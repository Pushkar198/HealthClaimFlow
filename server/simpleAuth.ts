import type { Express, RequestHandler } from "express";
import session from "express-session";
import connectPg from "connect-pg-simple";

// Simple authentication for admin login
export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: true,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  
  return session({
    secret: process.env.SESSION_SECRET || 'claim-buddy-secret',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // Set to true in production with HTTPS
      maxAge: sessionTtl,
    },
  });
}

export async function setupSimpleAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());

  // Login endpoint
  app.post('/api/auth/login', (req, res) => {
    const { username, password, role } = req.body;
    
    // Hardcoded admin credentials
    if (username === 'admin' && password === '1234') {
      (req.session as any).user = {
        id: 'admin',
        username: 'admin',
        role: 'admin',
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@claimbuddy.com'
      };
      return res.json({ 
        success: true, 
        user: (req.session as any).user 
      });
    }
    
    // For other roles, we'll implement later
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  });

  // Logout endpoint
  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ success: false, message: 'Could not log out' });
      }
      res.json({ success: true });
    });
  });

  // Get current user
  app.get('/api/auth/user', (req, res) => {
    const user = (req.session as any)?.user;
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ message: "Unauthorized" });
    }
  });
}

export const isAuthenticated: RequestHandler = (req, res, next) => {
  const user = (req.session as any)?.user;
  if (user) {
    (req as any).user = user;
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
};

export const requireRole = (role: string): RequestHandler => {
  return (req, res, next) => {
    const user = (req.session as any)?.user;
    if (user && user.role === role) {
      (req as any).user = user;
      return next();
    }
    res.status(403).json({ message: "Forbidden" });
  };
};