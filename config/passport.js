const localStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const bcrypt = require('bcrypt');
const db = require('./conn');
const passport = require('passport');
function passportConfig(passport){
    passport.use(
        new localStrategy(function(username,password,done){
            const sql = 'SELECT * FROM developers WHERE username = ?';
            db.query(sql,[username],(err,result)=>{
                if(err){
                    console.log('failed to find user');
                    return done("failed to find user"+err.message);
                }
                if(result.length===0)
                    return done(null,false,{message:'No user found'});

                    const user = result[0];
                    bcrypt.compare(password,user.password,(err,isMatch)=>{
                        if(err) return done(err);
                        if(!isMatch){
                            return done(null,false,{message:'incorrect Password'});
                        }
                        return done(null,user);
                    });
            });
        }) 
    );
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID  ,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/auth/google/callback",
    },
    function (accessToken, refreshToken, profile, done) {
      const user = {
        id: profile.id,
        name: profile.displayName,
        email: profile.emails ? profile.emails[0].value : null,
        accessToken: accessToken,
      };

      return done(null, user);
    }
  )
);  
}
passport.serializeUser(function(user,done){
    done(null,user.username);
});
passport.deserializeUser(function(username,done){
    const sql = 'SELECT * FROM developers WHERE username = ?';
    db.query(sql,[username],(err,result)=>{
        if(err) return done(err);
        return done(null,result[0]);
    });
})
module.exports = passportConfig;                       


                        
