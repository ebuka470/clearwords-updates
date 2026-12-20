// Stage 2 preview currently stores learner progress at account level.
// Family-profile routing is deliberately rejected until ownership checks
// can be performed against the production account service.
export function resolveProfile(req, res, next) {
  const profileId = req.headers['x-profile-id'];
  if (profileId) {
    return res.status(501).json({
      error: 'Family learner profiles are not enabled in this Stage 2 preview yet'
    });
  }
  req.profileId = null;
  next();
}
export default resolveProfile;
