import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import session from 'express-session';
import passport from 'passport';
import { Strategy as GitHubStrategy } from 'passport-github2';
import mainRoutes from './routes/main.js'; 
import todoRoutes from './routes/todos.js';
import resultsRoutes from './routes/results.js';

dotenv.config();
const app = express();

// ----- Connect Mongoose -----
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("MondoGB Connected! Yippee"))
  .catch(err => console.error(err));

// ----- Middleware -----
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// session middleware (needed for passport)
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false
}));

// ----- Passport setup -----
app.use(passport.initialize());
app.use(passport.session());

function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  res.redirect('/auth/github');  // force login if not authenticated
}


passport.use(new GitHubStrategy({
  clientID: process.env.GITHUB_CLIENT_ID,
  clientSecret: process.env.GITHUB_CLIENT_SECRET,
  callbackURL: "http://localhost:3000/auth/github/callback"
}, (accessToken, refreshToken, profile, done) => {
  return done(null, profile);
}));

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

app.use('/todos', ensureAuthenticated, todoRoutes);

// GitHub OAuth routes
app.get('/auth/github',
  passport.authenticate('github', { scope: ['user:email'], prompt: 'login' })
);

app.get('/test', (req, res) => {
  res.send('<h1>Test route works!</h1>');
});


app.get('/auth/github/callback',
  passport.authenticate('github', { failureRedirect: '/' }),
  (req, res) => {
    res.redirect('/profile'); // redirect after login
  }
);

app.use('/', mainRoutes);


console.log("GitHub Client ID:", process.env.GITHUB_CLIENT_ID);

// Logout route
app.get('/logout', (req, res, next) => {
  req.logout(err => {
    if (err) { return next(err); }
    req.session.destroy(() => {   // destroy session completely
      res.redirect('/auth/github');  // force back to login
    });
  });
});

app.use('/results', ensureAuthenticated, resultsRoutes);

app.get('/profile', (req, res) => {
  if (!req.user) {
    return res.redirect('/');
  }
  res.send(`<h1>Hello, ${req.user.username}!</h1><p><a href="/logout">Logout</a></p>`);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
