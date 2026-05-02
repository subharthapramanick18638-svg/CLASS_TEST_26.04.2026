const jwt=require('jsonwebtoken');

const AuthCheck=async(req,res,next)=>{
    const token=req?.body?.token || req?.query?.token || req?.headers['x-access-token'] || req?.headers['authorization'];

    if(!token){
        return res.status(400).json({status:false,message:'token is required for authentication'})
    }
    try{
        const decoded=jwt.verify(token,process.env.JWT_SECRET || 'SECRET');
        req.user=decoded;
        console.log('After login user',req.user)

    }catch(error){
        res.status(400).json({status:false,message:'Invalid token'})
    }
    return next();
}

module.exports=AuthCheck