import express from 'express';
import URL from '../models/url.js';
const router = express.Router();

router.get("/", async(req, res, next) => {
    try{
        if(!req.user) 
        return res.redirect('/api/user/login');
        const allurls=await URL.find({createdby:req.user._id}).select("redirectURL shortID visitHistory");
        return res.json({
        urls: allurls
        });
    }
    catch(err){
        next(err);
    }
});

export default router;