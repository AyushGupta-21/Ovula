const errorHandler = (err, req, res, _next) => {
  console.error('[Error]', err.message);
  if (err.code === 'P2002') return res.status(409).json({success:false,data:null,message:`${err.meta?.target?.[0]??'Field'} already exists`});
  if (err.code === 'P2025') return res.status(404).json({success:false,data:null,message:'Record not found'});
  if (err.name === 'JsonWebTokenError') return res.status(401).json({success:false,data:null,message:'Invalid token'});
  if (err.name === 'TokenExpiredError') return res.status(401).json({success:false,data:null,message:'Token expired'});
  const status = err.status || 500;
  return res.status(status).json({success:false,data:null,message:process.env.NODE_ENV==='production'?'Internal server error':err.message});
};
module.exports = { errorHandler };
