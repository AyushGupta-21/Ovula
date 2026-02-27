const rateLimit = require('express-rate-limit');
const authLimiter = rateLimit({
  windowMs:15*60*1000, max:15, standardHeaders:true, legacyHeaders:false,
  message:{success:false,data:null,message:'Too many requests, try again later'},
});
const aiLimiter = rateLimit({
  windowMs:60*60*1000, max:30,
  keyGenerator:(req)=>req.user?.id||req.ip,
  standardHeaders:true, legacyHeaders:false,
  message:{success:false,data:null,message:'AI rate limit reached. Try again in an hour.'},
});
module.exports = { authLimiter, aiLimiter };
