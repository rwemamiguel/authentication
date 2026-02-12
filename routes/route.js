const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const secretKey = process.env.JWT_SECRET;
const passport = require("passport");
const path = require("path");
const cookieParser = require("cookie-parser"); 
const { registerUser, dashboard, updateUser } = require("../controllers/userController");

// middleware to parse cookies
router.use(cookieParser());

// Serve pages
router.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/register.html"));
});

router.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/login.html"));
});
router.get(
  "/auth/google/callback",
  passport.authenticate("google",
    {scope: ["profile", "email"]},
    { session: false }),
  (req, res) => {
    const jwt = require("jsonwebtoken");

    const token = jwt.sign(
      { id: req.user.id, name: req.user.name },
      "superSecretKey",
      { expiresIn: "1h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "Strict",
    });

    res.redirect("/dashboard");
  }
);

// Login with JWT token
router.post("/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.status(401).json({ error: info.message || "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      secretKey,
      { expiresIn: "1h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // true on HTTPS
      sameSite: "Strict",
    });

    return res.redirect("/dashboard");
  })(req, res, next);
});

// JWT authentication middleware
const authenticationToken = (req, res, next) => {
  console.log("Cookies object:", req.cookies);
  const token = req.cookies.token;
  if (!token) return res.redirect("/login");

  jwt.verify(token, secretKey, (err, user) => {
    if (err) {
      console.log("Token verification error:", err);
      return res.redirect("/login");
    }
    req.user = user;
    next();
  });
};

// Routes
router.post("/register", registerUser);
router.get("/dashboard", authenticationToken, dashboard);

module.exports = router;
