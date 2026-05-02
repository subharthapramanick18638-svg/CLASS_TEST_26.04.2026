require("dotenv").config();
const express=require('express');
const DbConnection= require('./app/config/dbConfig')
const path=require('path')



const app=express();
DbConnection();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const UserAuthRoute=require('./app/routes/UserAuthRoute');
app.use('/api',UserAuthRoute);




const PORT=2016

app.listen(PORT,()=>{
    console.log(`server is running port ${PORT}`)
});