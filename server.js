const express = require("express");
const path = require("path");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const session = require("express-session");
const passportConfig = require("./config/passport");
const db=require("./config/conn");
const app = express();
const cookieParser = require("cookie-parser");
app.use(cookieParser()); 
app.use(express.static(path.join(__dirname, "public")));
const port = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET ,
    resave: false,
    saveUninitialized: false,
  })
);

passportConfig(passport);
app.use(passport.initialize());
app.use(passport.session());
app.get('/register', (req, res) => {
  res.redirect('/register.html'); 
});
app.use((req, res, next) => {
  console.log("Incoming cookies:", req.cookies);
  next();
});

app.get('/login', (req, res) => {
  res.redirect('/login.html');
});
const route = require("./routes/route");
app.use("/", route);

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
