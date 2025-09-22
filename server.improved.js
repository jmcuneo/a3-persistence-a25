require("dotenv").config()
const { MongoClient, ObjectId } = require("mongodb")
const path = require("path")
const express = require("express")
const session = require("express-session")
const passport = require("passport")
const GitHubStrategy = require("passport-github2").Strategy
const app = express()
const PORT = process.env.PORT || 3000
const client = new MongoClient(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
let db, Goals, Users
async function initMongo() {
  try {
    await client.connect()
    db = client.db("bucketlist")
    Goals = db.collection("goals")
    Users = db.collection("users")
    await Users.createIndex({ email: 1 }, { unique: true, sparse: true }).catch(() => {})
    await Users.createIndex({ githubId: 1 }, { unique: true, sparse: true }).catch(() => {})
    await Goals.createIndex({ userId: 1 }).catch(() => {})
    await Users.updateOne(
      { email: "bob@gmail.com" },
      { $setOnInsert: { email: "bob@gmail.com", password: "123", name: "Bob Billy", provider: "local" } },
      { upsert: true }
    )
    await Users.updateOne(
      { email: "joe@gmail.com" },
      { $setOnInsert: { email: "joe@gmail.com", password: "456", name: "Joe Rice", provider: "local" } },
      { upsert: true }
    )

    console.log("Yay!!! Connected to MongoDB Atlas")
  } catch (err) {
    console.error("Oh no!!! MongoDB connection failed:", err)
    process.exit(1)
  }
}

const getUserSafe = (u) => {
  if (!u) return null
  const { password, ...safe } = u
  return safe
}
const toClient = ({ _id, ...rest }) => ({ ...rest, _id: String(_id) })

function deriveFields(base) {
  const currentY = new Date().getFullYear()
  const complete = Number(base.date) - currentY
  let save = null
  if (complete > 0) {
    save = Math.ceil(Number(base.cost) / (complete * 12))
  } else {
    save = 0
  }
  return { complete, save }
}

app.use(express.json())
app.use(express.urlencoded({ extended: false }))
app.use(
  session({
    secret: process.env.SESSION_SECRET || "randomstuffforsecretidk",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 },
  })
)
passport.serializeUser((user, done) => {
  done(null, user._id.toString())
})
passport.deserializeUser(async (id, done) => {
  try {
    const u = await Users.findOne({ _id: new ObjectId(id) })
    done(null, u || false)
  } catch (e) {
    done(e)
  }
})

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        callbackURL: `${process.env.OAUTH_BASE_URL || "http://localhost:3000"}/auth/github/callback`,
        scope: ["user:email"],
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const githubId = profile.id
          let user = await Users.findOne({ githubId })
          if (!user) {
            const primaryEmail =
              (Array.isArray(profile.emails) && profile.emails.find((e) => e.verified)?.value) ||
              (Array.isArray(profile.emails) && profile.emails[0]?.value) ||
              null
            if (primaryEmail) {
              user = await Users.findOne({ email: primaryEmail })
            }
            if (user) {
              await Users.updateOne(
                { _id: user._id },
                {
                  $set: {
                    githubId,
                    provider: "github",
                    avatar: profile.photos?.[0]?.value || null,
                    name: user.name || profile.displayName || profile.username,
                  },
                }
              )
              user = await Users.findOne({ _id: user._id })
            } else {
              const doc = {
                provider: "github",
                githubId,
                email: primaryEmail,
                name: profile.displayName || profile.username || "GitHub User",
                avatar: profile.photos?.[0]?.value || null,
                createdAt: new Date(),
              }
              const { insertedId } = await Users.insertOne(doc)
              user = await Users.findOne({ _id: insertedId })
            }
          }
          return done(null, user)
        } catch (e) {
          return done(e)
        }
      }
    )
  )
}

app.use(passport.initialize())
app.use(passport.session())
app.use(express.static(path.join(__dirname, "public")))
const requireAuth = (req, res, next) => {
  if (req.user?._id) {
    req.session.userId = req.user._id.toString()
    return next()
  }
  if (!req.session.userId) return res.status(401).json({ error: "NO NO NO! Not authenticated" })
  next()
}
app.get("/login", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"))
})
app.post("/login", async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: "Email and password required" })
  const user = await Users.findOne({ email, password, provider: { $in: [null, "local"] } })
  if (user) {
    req.session.userId = user._id.toString()
    req.login(user, (err) => {
      if (err) console.error("Passport login error for local:", err)
      return res.json({
        ok: true,
        created: false,
        user: getUserSafe({ ...user, id: user._id.toString() })
      })
    })
    return
  }
  const emailExisting = await Users.findOne({ email })
  if (emailExisting) {
    return res.status(401).json({ error: "Invalid password!" })
  }
  const guessName = () => {
    const base = String(email).split("@")[0] || "User"
    return base
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase())
  }
  const newUser = {email, password, name: guessName(), provider: "local", createdAt: new Date()}
  const { insertedId } = await Users.insertOne(newUser)
  const createdUser = await Users.findOne({ _id: insertedId })
  req.session.userId = createdUser._id.toString()
  req.login(createdUser, (err) => {
    if (err) console.error("Passport login error!!!", err)
    return res.json({
      ok: true,
      created: true,
      message: "Account created and you are now logged in! Yay!",
      user: getUserSafe({ ...createdUser, id: createdUser._id.toString() })
    })
  })
})
app.get(
  "/auth/github",
  (req, res, next) => {
    if (!passport._strategy("github")) {
      return res.status(500).send("GitHub OAuth is not configured!!!!")
    }
    next()
  },
  passport.authenticate("github", { scope: ["user:email"] })
)
app.get(
  "/auth/github/callback",
  passport.authenticate("github", { failureRedirect: "/login" }),
  (req, res) => {
    if (req.user?._id) req.session.userId = req.user._id.toString()
    res.redirect("/")
  }
)
app.post("/logout", (req, res, next) => {
  req.logout(function (err) {
    if (err) return next(err)
    req.session.destroy(() => res.json({ ok: true }))
  })
})
app.get("/api/me", async (req, res) => {
  const id = req.user?._id?.toString() || req.session.userId
  if (!id) return res.status(401).json({ error: "Not authenticated" })
  const user = await Users.findOne({ _id: new ObjectId(id) })
  if (!user) return res.status(401).json({ error: "Not authenticated" })
  res.json(getUserSafe({ ...user, id }))
})
app.get("/", (req, res) => {
  const authed = req.user?._id || req.session.userId
  if (!authed) return res.redirect("/login")
  res.sendFile(path.join(__dirname, "public", "index.html"))
})
app.get("/api/appdata", requireAuth, async (req, res) => {
  const rows = await Goals.find({ userId: req.session.userId }).sort({ id: 1 }).toArray()
  res.json(rows.map(toClient))
})
app.post("/submit", requireAuth, async (req, res) => {
  let { goal = "", cost, date, category = "", priority = "" } = req.body
  goal = String(goal).trim()
  cost = Number(cost)
  date = Number(date)
  if (!goal || Number.isNaN(cost) || Number.isNaN(date)) {
    return res.status(400).json({ error: "Required: goal (string), cost (number), date (number)" })
  }
  const derived = deriveFields({ cost, date })
  const last = await Goals.find({ userId: req.session.userId }).sort({ id: -1 }).limit(1).toArray()
  const nextId = last.length ? last[0].id + 1 : 1
  const doc = {userId: req.session.userId, id: nextId, goal, cost, date, category, priority, ...derived,
  }
  await Goals.insertOne(doc)
  const mine = await Goals.find({ userId: req.session.userId }).sort({ id: 1 }).toArray()
  res.json({ ok: true, data: mine.map(toClient), created: toClient(doc) })
})
app.post("/update", requireAuth, async (req, res) => {
  const raw = req.body.id
  const selector = { userId: req.session.userId }
  if (Number.isFinite(Number(raw))) {
    selector.id = Number(raw)
  } else {
    try {
      selector._id = new ObjectId(String(raw))
    } catch {
      return res.status(400).json({ error: "Invalid id" })
    }
  }
  const current = await Goals.findOne(selector)
  if (!current) return res.status(404).json({ error: "Row not found" })
  const goal = req.body.goal !== undefined ? String(req.body.goal).trim() : current.goal
  const cost = req.body.cost !== undefined ? Number(req.body.cost) : current.cost
  const date = req.body.date !== undefined ? Number(req.body.date) : current.date
  const category = req.body.category !== undefined ? String(req.body.category) : current.category ?? ""
  const priority = req.body.priority !== undefined ? String(req.body.priority) : current.priority ?? ""
  if (Number.isNaN(cost) || Number.isNaN(date)) {
    return res.status(400).json({ error: "Invalid cost/date" })
  }
  const derived = deriveFields({ cost, date })
  await Goals.updateOne(selector, { $set: { goal, cost, date, category, priority, ...derived } })
  const updated = await Goals.findOne(selector)
  const mine = await Goals.find({ userId: req.session.userId }).sort({ id: 1, _id: 1 }).toArray()
  res.json({ ok: true, data: mine.map(toClient), updated: updated ? toClient(updated) : null })
})
app.post("/delete", requireAuth, async (req, res) => {
  const raw = req.body.id
  const selector = { userId: req.session.userId }
  if (Number.isFinite(Number(raw))) {
    selector.id = Number(raw)
  } else {
    try {
      selector._id = new ObjectId(String(raw))
    } catch {
      return res.status(400).json({ error: "Invalid id" })
    }
  }
  const result = await Goals.deleteOne(selector)
  if (result.deletedCount === 0) return res.status(404).json({ error: "Row not found" })
  const mine = await Goals.find({ userId: req.session.userId }).sort({ id: 1, _id: 1 }).toArray()
  res.json({ ok: true, data: mine.map(toClient) })
})
app.use((_req, res) => {
  res.status(404).send("404 Error: File Not Found")
})
async function start() {
  try {
    await initMongo();
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Express server on 0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error("Oh no!! failed to initialize Mongo!!!!", err);
    process.exit(1);
  }
}
start();
