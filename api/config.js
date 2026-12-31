export default async function handler(req,res){
  if(req.method!=='GET') return res.status(405).json({error:'Method not allowed'});
  const enabled=process.env.SAY_MARVEL_CMS_ENABLED==='true';
  return res.status(200).json({
    backend:enabled?'neon':'disabled',
    cmsEnabled:enabled,
    databaseConfigured:enabled&&!!(process.env.DATABASE_URL||process.env.NEON_DATABASE_URL),
    storageConfigured:enabled&&!!(process.env.NEON_STORAGE_ENDPOINT&&process.env.NEON_STORAGE_BUCKET&&process.env.NEON_STORAGE_ACCESS_KEY_ID&&process.env.NEON_STORAGE_SECRET_ACCESS_KEY),
    storageEndpoint:enabled?process.env.NEON_STORAGE_ENDPOINT||null:null,
    storageBucket:enabled?process.env.NEON_STORAGE_BUCKET||null:null
  });
}
