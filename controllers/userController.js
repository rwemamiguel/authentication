const db=require('../config/conn');
const bcrypt=require('bcrypt');
const path=require('path');
function registerUser(req,res){
    const {username, password} = req.body;
    const sqlCheck='SELECT * FROM developers WHERE username=?';
    db.query(sqlCheck,[username],(err,results)=>{
        if(err) return res.status(500).json({error: "database error: "+err.message});
        if(results.length>0){
            return res.status(400).json({error:'Username already exists'});
        }
        saveUser();
    });

    function saveUser(){
        const saltRounds=10;
        bcrypt.hash(password,saltRounds,(err,hashedPassword)=>{
            if(err) return res.status(500).json({error:'Error hashing password'});
            const sql='INSERT INTO developers (username,password) VALUES (?,?)';
            db.query(sql,[username,hashedPassword],(err,result)=>{
                if(err) return res.status(500).json({error: "database error: "+err.message});
                console.log('User registered successfully',req.body);
                res.json({message: 'Registration successful'});
            });
        });
    }
}

function dashboard(req,res){
    if (!req.user&&!req.isAuthenticated()){
        console.log('user not authenticated')
        return res.redirect('/login');
    }
    console.log('user authenticated')
    res.sendFile(path.join(__dirname,'../views/dashboard.html'));
}

function updateUser(){

}

module.exports={registerUser, dashboard, updateUser};






