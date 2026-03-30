import express from 'express';
import {handleGenerateShortUrl,handleRedirect,handleGetAnalytics} from '../controllers/url.js'

const router = express.Router();

router.post("/generate", handleGenerateShortUrl);
router.get("/redirect/:id", handleRedirect);
router.get("/analytics/:id", handleGetAnalytics);   

export default router;