const express=require('express')
const UserAuthController=require('../controller/UserAuthController');
const Authcheck=require('../middleware/Authcheck');
const router=express.Router();


router.post('/admin/register',UserAuthController.AdminRegister);
router.post('/user/login',UserAuthController.Userlogin);
router.post('/user/password',Authcheck,UserAuthController.ChangePassword);
router.get('/user/dashboard',Authcheck,UserAuthController.UserDashboard);




module.exports=router