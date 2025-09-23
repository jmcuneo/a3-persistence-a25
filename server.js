// Set up MongoDB connection.
const mongoose = require('mongoose');
const uri = `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}/?retryWrites=true&w=majority&appName=Cluster0`;

// Set up Mongoose models.
const User = mongoose.model('User', new mongoose.Schema(
    {
        githubId: { type: String, unique: true },
        name: { type: String },
        username: { type: String, unique: true },

        links: [new mongoose.Schema({
            text: { type: String },
            url: { type: String },
        })]
    })
);

// Set up PassportJS authentication.
const passport = require('passport');
const session = require('express-session');
const GitHubStrategy = require('passport-github2');

const strategy = new GitHubStrategy({
        clientID: process.env.GH_CLIENT_ID,
        clientSecret: process.env.GH_CLIENT_SECRET,
        callbackURL: `${process.env.BASE_URL}/login/github/callback`
    },
    async (accessToken, refreshToken, profile, done) => {
        let user = await User.findOne({ githubId: profile.id });
        if (user) return done(null, user);

        // Create the user when they didn't exist already.
        user = await User.create({
            githubId: profile.id,
            name: profile.displayName,
            username: profile.username,
            links: [
                {
                    text: 'GitHub Profile',
                    url: `https://www.github.com/${profile.username}`,
                }
            ]
        });

        done(null, user);
    }
);

passport.use(strategy);

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (userId, done) => {
    const user = await User.findById(userId);
    done(null, user);
});

// Set up Express API.
const express = require('express');
const bodyParser = require('body-parser');
const path = require("node:path");
const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(express.static('views'));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

app.use(passport.initialize());
app.use(passport.session());

// Getting, creating, updating, and deleting link routes.
app.get('/tree/:username', (req, res) => res.sendFile(path.join(__dirname, 'views/tree.html')));
app.get('/api/tree/:username', async (req, res) => {
    const user = await User.findOne({ username: { '$regex': req.params.username, $options: 'i' }});
    if (!user) {
        res.sendStatus(404);
        return;
    }

    const isOwner = user.username === req.user?.username;

    res.send({
        name: user.name,
        username: user.username,
        isOwner: isOwner,
        links: user.links.map((l) => ({
            id: isOwner ? l.id : null,
            text: l.text,
            url: l.url,
        }))
    });
});

app.post('/api/links', async (req, res) => {
    if (!req.isAuthenticated()) {
        res.sendStatus(401);
        return;
    }

    const filter = { username: { '$regex': req.user.username, $options: 'i' } };
    const user = await User.findOne(filter);
    if (!user) {
        res.sendStatus(404);
        return;
    }

    if (req.body.action === 'create') {
        user.links.push({text: req.body.text, url: req.body.url});
    } else if (req.body.action === 'update') {
        const link = user.links.find(x => x.id === req.body.id);
        if (link) {
            link.text = req.body.text;
            link.url = req.body.url;
        }
    } else if (req.body.action === 'remove') {
        user.links = user.links.filter(x => x.id !== req.body.id);
    }

    await User.updateOne(filter, { links: user.links });

    res.redirect(`/tree/${req.user.username}`);
});

// Authentication routes.
app.get('/login/github', passport.authenticate('github', { scope: [ 'user:email' ] }));
app.get('/login/github/callback', passport.authenticate('github', { failureRedirect: '/login' }), (req, res) => res.redirect(`/tree/${req.user.username}`));
app.get('/logout', (req, res) => {
    req.logout(() => res.redirect('/'));
});

app.get('/user', (req, res) => {
    res.send({
        isLoggedIn: req.isAuthenticated(),
    });
});

// Start the server once the database connects.
mongoose.connect(uri)
    .then(() => app.listen(process.env.PORT || 3000))
    .catch((err) => console.dir(err));
