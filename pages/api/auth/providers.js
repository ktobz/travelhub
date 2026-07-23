export default function handler(req, res) {
  const isConfigured = (val) => val && val.length > 8 && !val.startsWith('your-');
  res.status(200).json({
    google: isConfigured(process.env.GOOGLE_CLIENT_ID) && isConfigured(process.env.GOOGLE_CLIENT_SECRET),
    github: isConfigured(process.env.GITHUB_CLIENT_ID) && isConfigured(process.env.GITHUB_CLIENT_SECRET),
    email: true,
  });
}
